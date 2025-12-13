import { detect } from "./apriltag";
import { resolveTag } from "./cards";
import { AnimalIdentifier, AnimalPosition, CardType } from "./enums";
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

    Object.values(thisFrameWood).forEach((animal) => {
        let bestMatch: { tree: TreeInstanceData & CardFacingData; coefficient: number } | null = null;
        for (const tree of Object.values(thisFrameTrees)) {
            const dx = tree.facing!.center.x - animal.facing!.center.x;
            const dy = tree.facing!.center.y - animal.facing!.center.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            distance = distance * (100 / ((Math.abs(tree.facing!.center.x - tree.facing!.center.y) + Math.abs(tree.facing!.center.x - tree.facing!.center.y)) / 2));
            const angleToTree = Math.atan2(dy, dx);
            const angleDiff = Math.abs(((animal.facing!.facingAngle - angleToTree + Math.PI) % (2 * Math.PI)) - Math.PI);

            console.log("Animal", animal.id, "to Tree", tree.id, "-> Distance:", distance.toFixed(2), "AngleDiff:", angleDiff.toFixed(2));

            if (angleDiff > Math.PI / 2) {
                continue;
            }
            if ((animal.position === AnimalPosition.Left && dx < 0) || (animal.position === AnimalPosition.Right && dx > 0)) {
                continue;
            }
            if ((animal.position === AnimalPosition.Above && dy < 0) || (animal.position === AnimalPosition.Below && dy > 0)) {
                continue;
            }

            const coefficient = (1 / (distance + 1)) * (Math.max(0, Math.PI - angleDiff) / Math.PI);
            if (!bestMatch || coefficient > bestMatch.coefficient) {
                bestMatch = { tree, coefficient };
            }
        }

        if (bestMatch != null) {
            if (isAnimalTrackedElsewhere(animal.id, stores.currentWood)) {
                console.warn(`Animal tag ${animal.id} already assigned to another wood. Skipping duplicate scan.`);
                return;
            }
            const existingCard = stores.gameState.players[stores.currentWood][animal.id];
            if (
                !existingCard ||
                bestMatch.coefficient > (existingCard as any).treeMatchCoefficient
            ) {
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
        }
    });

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
