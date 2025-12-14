import { detect } from "./apriltag";
import { resolveTag } from "./cards";
import { AnimalIdentifier, AnimalPosition, CardType, TreeSpecies } from "./enums";
import { computeAndRenderWoods } from "./scoring";
import { stores } from "./stores";

type CardFacingData = { facing?: { center: { x: number; y: number }, facingAngle: number } };
type ApriltagDetectionResult = {
    id: number;
    corners: Array<{ x: number; y: number }>;
};

type OrientationState = {
    deviceRotation: number;
    manualRotation: number;
};

type FrameSource = HTMLVideoElement | ImageBitmap;
const ROTATION_STEP = 90;
const ROTATION_STORAGE_KEY = "mischwald:webcamRotation";
const SHRUB_LABEL_GERMAN = "Strauch";
const SHRUB_PAIR_DISTANCE_RATIO = 0.18;
const SHRUB_PAIR_DISTANCE_MIN = 120;
const DISTANCE_INFLUENCE = 0.35;
const SHRUB_TAG_OFFSET = 5000;
let shrubSequence = 0;
type PlayerCards = GameState["players"][string];

const doesPreferTouchInput = () => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    const hoverNone = window.matchMedia("(hover: none)").matches;
    const pointerCoarse = window.matchMedia("(pointer: coarse)").matches;
    return hoverNone || pointerCoarse;
};

const hasHighQualityStillCaptureSupport = () => {
    if (typeof window === "undefined" || typeof ImageCapture === "undefined") {
        return false;
    }
    const supportedConstraints = navigator.mediaDevices?.getSupportedConstraints?.();
    if (!supportedConstraints) {
        return false;
    }
    return Boolean(supportedConstraints.width || supportedConstraints.height || supportedConstraints.aspectRatio);
};

const shouldDisplayStillCaptureControl = () => doesPreferTouchInput() && hasHighQualityStillCaptureSupport();

type AudioContextConstructor = typeof AudioContext;

const getAudioContextConstructor = (): AudioContextConstructor | null => {
    if (typeof window === "undefined") {
        return null;
    }
    const withWebkit = window as typeof window & { webkitAudioContext?: AudioContextConstructor };
    return window.AudioContext ?? withWebkit.webkitAudioContext ?? null;
};

const createScanSuccessPlayer = () => {
    let context: AudioContext | null = null;
    return () => {
        const AudioContextCtor = getAudioContextConstructor();
        if (!AudioContextCtor) {
            return;
        }
        if (!context) {
            context = new AudioContextCtor();
        }
        if (context.state === "suspended") {
            void context.resume();
        }
        const now = context.currentTime;
        const duration = 0.25;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(880, now);

        oscillator.connect(gain).connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.05);
    };
};

const playScanSuccess = createScanSuccessPlayer();

const normalizeRotation = (value: number) => {
    const normalized = ((Math.round(value / ROTATION_STEP) * ROTATION_STEP) % 360 + 360) % 360;
    return normalized;
};

const getScreenOrientationAngle = () => {
    if (typeof window === "undefined") {
        return 0;
    }
    const screenOrientation = window.screen?.orientation;
    if (screenOrientation?.angle != null) {
        return normalizeRotation(screenOrientation.angle);
    }
    const fallback = (window as typeof window & { orientation?: number }).orientation;
    if (typeof fallback === "number") {
        return normalizeRotation(fallback);
    }
    return 0;
};

const deriveRotationFromDeviceOrientation = (event: DeviceOrientationEvent) => {
    const { beta, gamma } = event;
    if (beta == null || gamma == null) {
        return null;
    }
    const absBeta = Math.abs(beta);
    const absGamma = Math.abs(gamma);
    if (absBeta < 10 && absGamma < 10) {
        return null;
    }
    if (absGamma > absBeta) {
        return normalizeRotation(gamma > 0 ? 90 : 270);
    }
    return normalizeRotation(beta > 0 ? 0 : 180);
};

const setupOrientationDetection = (onChange: (rotation: number) => void) => {
    const screenOrientation = window.screen?.orientation;
    const notifyScreenRotation = () => onChange(getScreenOrientationAngle());
    screenOrientation?.addEventListener("change", notifyScreenRotation);
    window.addEventListener("orientationchange", notifyScreenRotation);

    let lastDeviceRotation: number | null = null;
    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
        if (screenOrientation) {
            return;
        }
        const rotation = deriveRotationFromDeviceOrientation(event);
        if (rotation != null && rotation !== lastDeviceRotation) {
            lastDeviceRotation = rotation;
            onChange(rotation);
        }
    };

    window.addEventListener("deviceorientation", handleDeviceOrientation);
    notifyScreenRotation();

    return () => {
        screenOrientation?.removeEventListener("change", notifyScreenRotation);
        window.removeEventListener("orientationchange", notifyScreenRotation);
        window.removeEventListener("deviceorientation", handleDeviceOrientation);
    };
};

const ensureCanvasMatchesVideo = (canvas: HTMLCanvasElement, video: HTMLVideoElement, rotation: number) => {
    const swapDimensions = Math.abs(rotation % 180) === 90;
    const targetWidth = swapDimensions ? video.videoHeight : video.videoWidth;
    const targetHeight = swapDimensions ? video.videoWidth : video.videoHeight;
    if (!targetWidth || !targetHeight) {
        return;
    }
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
    }
};

const renderFrame = (
    context: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    source: FrameSource,
    rotation: number
) => {
    const sourceWidth = "videoWidth" in source ? source.videoWidth : source.width;
    const sourceHeight = "videoHeight" in source ? source.videoHeight : source.height;
    const radians = (rotation * Math.PI) / 180;
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(radians);
    context.drawImage(source, -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight);
};

const createFloatingButton = (label: string, ariaLabel: string, onClick: () => void) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "webcam-control-button";
    button.ariaLabel = ariaLabel;
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
};

const createControlsOverlay = (
    rotateHandler: () => void
) => {
    const overlay = document.createElement("div");
    overlay.className = "webcam-controls";
    const rotateButton = createFloatingButton("↻", "Rotate preview", rotateHandler);
    overlay.append(rotateButton);
    return overlay;
};

const waitForLoadedMetadata = (video: HTMLVideoElement) =>
    new Promise<void>((resolve) => {
        if (video.readyState >= 1) {
            resolve();
            return;
        }
        video.addEventListener("loadedmetadata", () => resolve(), { once: true });
    });

const readStoredManualRotation = () => {
    if (typeof window === "undefined") {
        return 0;
    }
    try {
        const stored = window.localStorage?.getItem(ROTATION_STORAGE_KEY);
        if (stored == null) {
            return 0;
        }
        const parsed = Number.parseInt(stored, 10);
        return Number.isFinite(parsed) ? normalizeRotation(parsed) : 0;
    } catch {
        return 0;
    }
};

const persistManualRotation = (rotation: number) => {
    if (typeof window === "undefined") {
        return;
    }
    try {
        window.localStorage?.setItem(ROTATION_STORAGE_KEY, normalizeRotation(rotation).toString());
    } catch {
        // Ignore storage issues (private mode, etc.)
    }
};

export async function startWebcam(): Promise<() => void> {
    if (typeof window === "undefined") {
        return () => { };
    }
    const container = document.getElementById("camera-container");
    if (!container) {
        console.error("Camera container not found");
        return () => { };
    }

    container.replaceChildren();
    container.classList.add("camera-container");

    const canvas = document.createElement("canvas");
    canvas.className = "webcam-canvas";
    container.appendChild(canvas);

    const context = canvas.getContext("2d");
    if (!context) {
        console.error("Unable to acquire 2D context for webcam canvas");
        return () => { };
    }

    const orientationState: OrientationState = {
        deviceRotation: getScreenOrientationAngle(),
        manualRotation: readStoredManualRotation()
    };

    let cleanupOrientation: (() => void) | null = setupOrientationDetection((rotation) => {
        orientationState.deviceRotation = rotation;
    });

    const updateManualRotation = (delta: number) => {
        orientationState.manualRotation = normalizeRotation(orientationState.manualRotation + delta);
        persistManualRotation(orientationState.manualRotation);
    };

    const rotatePreview = () => updateManualRotation(ROTATION_STEP);

    const headerRotateButton = document.getElementById("rotate-camera");
    headerRotateButton?.addEventListener("click", rotatePreview);

    const controls = createControlsOverlay(rotatePreview);
    const displayCaptureControl = shouldDisplayStillCaptureControl();
    let captureButton: HTMLButtonElement | null = null;
    let captureInFlight = false;
    let stream: MediaStream | null = null;
    let cleanedUp = false;
    let video: HTMLVideoElement | null = null;
    let imageCapture: ImageCapture | null = null;

    const processDetectionsOnCanvas = async () => {
        try {
            const detections = await detect(context.getImageData(0, 0, canvas.width, canvas.height));
            if (detections.length > 0) {
                drawDetectionsAndUpdateState(context, detections);
            }
        } catch (error) {
            console.error("Error while processing detections", error);
        }
    };

    const captureStillImage = async () => {
        const button = captureButton;
        if (captureInFlight || !button || !video) {
            return;
        }
        captureInFlight = true;
        button.disabled = true;
        const effectiveRotation = normalizeRotation(orientationState.deviceRotation + orientationState.manualRotation);
        try {
            if (imageCapture && typeof createImageBitmap === "function") {
                const photoBlob = await imageCapture.takePhoto();
                const bitmap = await createImageBitmap(photoBlob);
                context.save();
                context.clearRect(0, 0, canvas.width, canvas.height);
                renderFrame(context, canvas, bitmap, effectiveRotation);
                context.restore();
                await processDetectionsOnCanvas();
                bitmap.close?.();
            } else {
                context.save();
                context.clearRect(0, 0, canvas.width, canvas.height);
                renderFrame(context, canvas, video, effectiveRotation);
                context.restore();
                await processDetectionsOnCanvas();
            }
        } catch (error) {
            console.error("Error capturing still image", error);
        } finally {
            captureInFlight = false;
            button.disabled = false;
        }
    };

    if (displayCaptureControl) {
        captureButton = createFloatingButton("📷", "Capture image / Bild erfassen", () => {
            void captureStillImage();
        });
        captureButton.title = "Capture image / Bild erfassen";
        controls.append(captureButton);
    }
    container.appendChild(controls);

    const cleanup = () => {
        if (cleanedUp) {
            return;
        }
        cleanedUp = true;
        cleanupOrientation?.();
        cleanupOrientation = null;
        headerRotateButton?.removeEventListener("click", rotatePreview);
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            stream = null;
        }
    };

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: "environment" } }
        });

        const videoTrack = stream.getVideoTracks()[0];
        if (displayCaptureControl && videoTrack && typeof ImageCapture !== "undefined") {
            imageCapture = new ImageCapture(videoTrack);
        }

        video = document.createElement("video");
        video.autoplay = true;
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;

        await waitForLoadedMetadata(video);
        await video.play();

        const processFrame = async () => {
            if (!video || !video.videoWidth || !video.videoHeight) {
                requestAnimationFrame(processFrame);
                return;
            }

            const effectiveRotation = normalizeRotation(orientationState.deviceRotation + orientationState.manualRotation);
            ensureCanvasMatchesVideo(canvas, video, effectiveRotation);

            context.save();
            context.clearRect(0, 0, canvas.width, canvas.height);
            renderFrame(context, canvas, video, effectiveRotation);
            context.restore();

            await processDetectionsOnCanvas();

            requestAnimationFrame(processFrame);
        };

        processFrame();

        window.addEventListener("pagehide", () => {
            cleanup();
        }, { once: true });

        return cleanup;
    } catch (error) {
        cleanup();
        console.error("Error accessing webcam:", error);
        return cleanup;
    }
}

const isAnimalTrackedElsewhere = (tagId: number, currentWood: string) => {
    return Object.entries(stores.gameState.players).some(([playerName, cards]) => {
        if (playerName === currentWood) {
            return false;
        }
        return tagId in cards;
    });
};

const drawDetectionsAndUpdateState = (
    context: CanvasRenderingContext2D,
    detections: ApriltagDetectionResult[]
) => {
    context.strokeStyle = "red";
    context.lineWidth = 2;

    const thisFrameTrees: { [tagId: number]: TreeInstanceData & CardFacingData } = {};
    const thisFrameWood: { [tagId: number]: AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData } = {};
    const currentWoodCards = stores.gameState.players[stores.currentWood];
    let newCardRegistered = false;

    detections.forEach((detection) => {
        context.beginPath();
        context.moveTo(detection.corners[0].x, detection.corners[0].y);
        for (let i = 1; i < 4; i++) {
            context.lineTo(detection.corners[i].x, detection.corners[i].y);
        }
        context.closePath();
        context.stroke();

        const centerX = (detection.corners[0].x + detection.corners[1].x + detection.corners[2].x + detection.corners[3].x) / 4;
        const centerY = (detection.corners[0].y + detection.corners[1].y + detection.corners[2].y + detection.corners[3].y) / 4;

        const midX = (detection.corners[2].x + detection.corners[3].x) / 2;
        const midY = (detection.corners[2].y + detection.corners[3].y) / 2;

        context.beginPath();
        context.moveTo(centerX, centerY);
        context.lineTo(midX, midY);
        context.stroke();

        const card = resolveTag(detection.id);
        const center = { x: centerX, y: centerY };
        const facingAngle = Math.atan2(midY - centerY, midX - centerX);

        if (card.type === CardType.Tree) {
            const tree = card as TreeInstanceData;
            const upAngle = -Math.PI / 2;
            if (Math.abs(facingAngle - upAngle) > Math.PI / 6) {
                return;
            }
            thisFrameTrees[detection.id] = { ...tree, facing: { center, facingAngle } };
            return;
        }

        const animalCard = card as AnimalBaseData<AnimalPosition, AnimalIdentifier> & HasId;
        const positionTargetAngles: Record<AnimalPosition, number> = {
            [AnimalPosition.Left]: 0,
            [AnimalPosition.Right]: Math.PI,
            [AnimalPosition.Above]: Math.PI / 2,
            [AnimalPosition.Below]: -Math.PI / 2
        };

        const targetAngle = positionTargetAngles[animalCard.position];
        if (targetAngle == null) {
            console.warn("Unknown animal position", animalCard.position);
            return;
        }

        const angleDifference = Math.atan2(
            Math.sin(facingAngle - targetAngle),
            Math.cos(facingAngle - targetAngle)
        );

        const MAX_ANGLE_DEVIATION = Math.PI / 4;
        if (Math.abs(angleDifference) > MAX_ANGLE_DEVIATION) {
            return;
        }

        thisFrameWood[detection.id] = { ...animalCard, facing: { center, facingAngle } };
    });

    const frameTrees = Object.values(thisFrameTrees);
    const animalsNeedingShrubs: (AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData)[] = [];

    Object.values(thisFrameWood).forEach((animal) => {
        const bestMatch = findBestTreeMatch(animal, frameTrees, currentWoodCards);
        if (!bestMatch) {
            if (isAnimalTrackedElsewhere(animal.id, stores.currentWood)) {
                console.warn(`Animal tag ${animal.id} already assigned to another wood. Skipping duplicate scan.`);
                return;
            }
            const existingCard = currentWoodCards[animal.id];
            if (!existingCard) {
                animalsNeedingShrubs.push(animal);
            }
            return;
        }

        if (isAnimalTrackedElsewhere(animal.id, stores.currentWood)) {
            console.warn(`Animal tag ${animal.id} already assigned to another wood. Skipping duplicate scan.`);
            return;
        }

        const existingCard = currentWoodCards[animal.id] as (AnimalInstanceData<AnimalPosition, AnimalIdentifier> & { treeMatchCoefficient?: number }) | undefined;
        if (
            !existingCard ||
            existingCard.treeId !== bestMatch.tree.id ||
            bestMatch.coefficient > (existingCard as any).treeMatchCoefficient
        ) {
            if (bestMatch.replaceTagId != null && bestMatch.replaceTagId !== animal.id) {
                delete currentWoodCards[bestMatch.replaceTagId];
                newCardRegistered = true;
            }
            delete animal.facing;
            stores.gameState.players[stores.currentWood][animal.id] = {
                ...animal,
                treeMatchCoefficient: bestMatch.coefficient,
                treeId: bestMatch.tree.id
            };
            if (!existingCard) {
                newCardRegistered = true;
            }
        }
    });

    if (animalsNeedingShrubs.length > 0) {
        const created = createShrubsForAnimals(animalsNeedingShrubs, context.canvas, currentWoodCards);
        if (created > 0) {
            newCardRegistered = true;
        }
    }

    Object.keys(thisFrameTrees).forEach((id) => {
        if (!(id in currentWoodCards)) {
            newCardRegistered = true;
        }
    });

    stores.gameState.players[stores.currentWood] = {
        ...stores.gameState.players[stores.currentWood],
        ...Object.fromEntries(
            Object.entries(thisFrameTrees).map(([id, tree]) => [id, { ...tree, facing: undefined }])
        )
    };

    computeAndRenderWoods(stores.gameState);
    if (newCardRegistered) {
        playScanSuccess();
    }
};

const OPPOSITE_POSITIONS: Record<AnimalPosition, AnimalPosition | null> = {
    [AnimalPosition.Left]: AnimalPosition.Right,
    [AnimalPosition.Right]: AnimalPosition.Left,
    [AnimalPosition.Above]: AnimalPosition.Below,
    [AnimalPosition.Below]: AnimalPosition.Above
};

const getNextShrubTagId = () => -(SHRUB_TAG_OFFSET + shrubSequence++);

const createShrubCard = (): TreeInstanceData => ({
    type: CardType.Tree as CardType.Tree,
    id: getNextShrubTagId(),
    species: TreeSpecies.Shrub,
    germanName: SHRUB_LABEL_GERMAN,
    scoringFunction: () => 0,
    isShrub: true
});

const getDistanceBetweenPoints = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    return Math.hypot(a.x - b.x, a.y - b.y);
};

const getShrubPairThreshold = (canvas: HTMLCanvasElement) => {
    const longestSide = Math.max(canvas.width, canvas.height);
    if (!Number.isFinite(longestSide) || longestSide === 0) {
        return SHRUB_PAIR_DISTANCE_MIN;
    }
    return Math.max(SHRUB_PAIR_DISTANCE_MIN, longestSide * SHRUB_PAIR_DISTANCE_RATIO);
};

const createShrubsForAnimals = (
    animals: (AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData)[],
    canvas: HTMLCanvasElement,
    playerCards: PlayerCards
) => {
    const threshold = getShrubPairThreshold(canvas);
    const groups = groupAnimalsForShrubs(animals, threshold);
    let created = 0;

    groups.forEach((group) => {
        if (group.length === 0) {
            return;
        }
        const shrub = createShrubCard();
        playerCards[shrub.id] = shrub;
        created++;

        group.forEach((animal) => {
            const cloned = { ...animal };
            delete cloned.facing;
            playerCards[animal.id] = {
                ...cloned,
                treeId: shrub.id,
                treeMatchCoefficient: 0
            };
            created++;
        });
    });

    return created;
};

const groupAnimalsForShrubs = (
    animals: (AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData)[],
    threshold: number
) => {
    const used = new Set<number>();
    const groups: (AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData)[][] = [];

    for (let i = 0; i < animals.length; i++) {
        if (used.has(i)) {
            continue;
        }
        used.add(i);
        const primary = animals[i];
        const counterpartPosition = OPPOSITE_POSITIONS[primary.position];
        if (!counterpartPosition || !primary.facing?.center) {
            groups.push([primary]);
            continue;
        }

        let bestMatchIndex: number | null = null;
        let bestDistance = Number.POSITIVE_INFINITY;

        for (let j = i + 1; j < animals.length; j++) {
            if (used.has(j)) {
                continue;
            }
            const candidate = animals[j];
            if (candidate.position !== counterpartPosition || !candidate.facing?.center) {
                continue;
            }
            const distance = getDistanceBetweenPoints(primary.facing.center, candidate.facing.center);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestMatchIndex = j;
            }
        }

        if (bestMatchIndex != null && bestDistance <= threshold) {
            used.add(bestMatchIndex);
            groups.push([primary, animals[bestMatchIndex]]);
        } else {
            groups.push([primary]);
        }
    }

    return groups;
};

type TreeSideOccupant = {
    tagId: number;
    card: AnimalInstanceData<AnimalPosition, AnimalIdentifier> & { treeMatchCoefficient?: number };
    coefficient: number;
};

type TreeMatchResult = {
    tree: TreeInstanceData & CardFacingData;
    coefficient: number;
    replaceTagId?: number;
};

type PlacementEvaluation = { allowed: boolean; replaceTagId?: number };

const getTreeSideOccupants = (
    playerCards: PlayerCards,
    treeId: number,
    animal: AnimalBaseData<AnimalPosition, AnimalIdentifier>
): TreeSideOccupant[] => {
    return Object.entries(playerCards)
        .filter(([, card]) => card.type === CardType.Animal)
        .map(([tagId, card]) => {
            const typed = card as AnimalInstanceData<AnimalPosition, AnimalIdentifier> & { treeMatchCoefficient?: number };
            return { tagId: Number(tagId), card: typed, coefficient: typed.treeMatchCoefficient ?? 0 };
        })
        .filter(entry =>
            entry.card.treeId === treeId &&
            entry.card.position === animal.position &&
            entry.card.identifier === animal.identifier &&
            entry.card.id !== animal.id
        );
};

const evaluatePlacementCapacity = (
    playerCards: PlayerCards,
    treeId: number,
    animal: AnimalBaseData<AnimalPosition, AnimalIdentifier>,
    candidateCoefficient: number
): PlacementEvaluation => {
    const limit = Math.max(1, animal.maxAnimalsPerTreeSide ?? 1);
    if (limit >= 9999) {
        return { allowed: true };
    }
    const occupants = getTreeSideOccupants(playerCards, treeId, animal);
    if (occupants.length < limit) {
        return { allowed: true };
    }
    const weakest = occupants.reduce<TreeSideOccupant | null>((current, entry) => {
        if (!current || entry.coefficient < current.coefficient) {
            return entry;
        }
        return current;
    }, null);
    if (weakest && candidateCoefficient > weakest.coefficient) {
        return { allowed: true, replaceTagId: weakest.tagId };
    }
    return { allowed: false };
};

const findBestTreeMatch = (
    animal: AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData,
    trees: (TreeInstanceData & CardFacingData)[],
    playerCards: PlayerCards
) => {
    if (!animal.facing?.center) {
        return null;
    }

    let bestMatch: TreeMatchResult | null = null;

    for (const tree of trees) {
        if (!tree.facing?.center) {
            continue;
        }

        const dx = tree.facing.center.x - animal.facing.center.x;
        const dy = tree.facing.center.y - animal.facing.center.y;
        const distance = getDistanceBetweenPoints(tree.facing.center, animal.facing.center);
        const angleToTree = Math.atan2(dy, dx);
        const angleDiff = Math.abs(((animal.facing.facingAngle - angleToTree + Math.PI) % (2 * Math.PI)) - Math.PI);

        if (angleDiff > Math.PI / 2) {
            continue;
        }
        if ((animal.position === AnimalPosition.Left && dx < 0) || (animal.position === AnimalPosition.Right && dx > 0)) {
            continue;
        }
        if ((animal.position === AnimalPosition.Above && dy < 0) || (animal.position === AnimalPosition.Below && dy > 0)) {
            continue;
        }

        const normalizedDistance = distance * DISTANCE_INFLUENCE;
        const coefficient = (1 / (normalizedDistance + 1)) * (Math.max(0, Math.PI - angleDiff) / Math.PI);
        const capacity = evaluatePlacementCapacity(playerCards, tree.id, animal, coefficient);
        if (!capacity.allowed) {
            continue;
        }
        const candidate: TreeMatchResult = { tree, coefficient, replaceTagId: capacity.replaceTagId };
        if (!bestMatch || coefficient > bestMatch.coefficient) {
            bestMatch = candidate;
        }
    }

    return bestMatch;
};
