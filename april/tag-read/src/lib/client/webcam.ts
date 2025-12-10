import { detect, initializeApriltag } from "./apriltag";
import { resolveTag } from "./cards";
import { AnimalIdentifier, AnimalPosition, CardType } from "./enums";
import { computeAndRenderWoods } from "./scoring";
import { stores } from "./stores";

type CardFacingData = { facing?: { center: { x: number; y: number }, facingAngle: number } };

export function startWebcam() {
    navigator.mediaDevices.getUserMedia({
        // Prefer rear camera if available
        video: { facingMode: { ideal: "environment" } }
    })
        .then((stream) => {
            const video = document.createElement('video');
            video.srcObject = stream;
            video.play();

            // Get ImageData from video frames and process with AprilTag detector
            const canvas = document.createElement('canvas');
            document.getElementById("camera-container")!.appendChild(canvas);
            const context = canvas.getContext('2d');

            video.addEventListener('loadeddata', () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                async function processFrame() {
                    context!!.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imageData = context!!.getImageData(0, 0, canvas.width, canvas.height);
                    const detections = await detect(imageData);
                    if (detections.length > 0) {
                        console.log('Detections: ', detections);
                        // Draw detections on canvas
                        context!!.strokeStyle = 'red';
                        context!!.lineWidth = 2;

                        let thisFrameTrees: {
                            [tagId: number]: TreeInstanceData & CardFacingData;
                        } = {};
                        let thisFrameWood: {
                            [tagId: number]: AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData;
                        } = {};
                        detections.forEach((detection) => {
                            context!!.beginPath();
                            context!!.moveTo(detection.corners[0].x, detection.corners[0].y);
                            for (let i = 1; i < 4; i++) {
                                context!!.lineTo(detection.corners[i].x, detection.corners[i].y);
                            }
                            context!!.closePath();
                            context!!.stroke();

                            const centerX = (detection.corners[0].x + detection.corners[1].x + detection.corners[2].x + detection.corners[3].x) / 4;
                            const centerY = (detection.corners[0].y + detection.corners[1].y + detection.corners[2].y + detection.corners[3].y) / 4;

                            const midX = (detection.corners[2].x + detection.corners[3].x) / 2;
                            const midY = (detection.corners[2].y + detection.corners[3].y) / 2;

                            context!!.beginPath();
                            context!!.moveTo(centerX, centerY);
                            context!!.lineTo(midX, midY);
                            context!!.stroke();

                            const card = resolveTag(detection.id);

                            let center = { x: centerX, y: centerY };
                            let facingAngle = Math.atan2(midY - centerY, midX - centerX);


                            if (card.type === CardType.Tree) {
                                const tree = card as TreeInstanceData;

                                // Skip if tree is not pointing upwards (within 30 degrees)
                                const upAngle = -Math.PI / 2;
                                // console.log(`Tree ${tree.id} facing angle: ${facingAngle.toFixed(2)}`);
                                if (Math.abs(facingAngle - upAngle) > Math.PI / 6) {
                                    return;
                                }

                                thisFrameTrees[detection.id] = { ...tree, facing: { center, facingAngle } };
                            } else {
                                const animalCard = card as AnimalBaseData<AnimalPosition, AnimalIdentifier> & HasId;

                                // Skip if animal is not generally pointing in the direction it is supposed to
                                let expectedAngleRange: [number, number];
                                switch (animalCard.position) {
                                    case AnimalPosition.Left:
                                        // Animal should point to the right
                                        expectedAngleRange = [-Math.PI / 4, Math.PI / 4];
                                        break;
                                    case AnimalPosition.Right:
                                        // Animal should point to the left
                                        expectedAngleRange = [3 * Math.PI / 4, -3 * Math.PI / 4];
                                        break;
                                    case AnimalPosition.Above:
                                        // Animal should point downwards
                                        expectedAngleRange = [Math.PI / 4, 3 * Math.PI / 4];
                                        break;
                                    case AnimalPosition.Below:
                                        // Animal should point upwards
                                        expectedAngleRange = [-3 * Math.PI / 4, -Math.PI / 4];
                                        break;
                                    default:
                                        return;
                                }

                                let angleInRange = false;
                                if (expectedAngleRange[0] < expectedAngleRange[1]) {
                                    angleInRange = (facingAngle >= expectedAngleRange[0] && facingAngle <= expectedAngleRange[1]);
                                } else {
                                    angleInRange = (facingAngle >= expectedAngleRange[0] || facingAngle <= expectedAngleRange[1]);
                                }
                                if (!angleInRange) {
                                    return;
                                }

                                thisFrameWood[detection.id] = { ...animalCard, facing: { center, facingAngle } };
                            }
                        });

                        // Check which cards are facing which trees
                        // This does some basic proximity checking but also uses the direction the animal is facing (based on the arrow we drew earlier)

                        Object.values(thisFrameWood).forEach(animal => {
                            let bestMatch: { tree: TreeInstanceData & CardFacingData, coefficient: number } | null = null;
                            for (const tree of Object.values(thisFrameTrees)) {
                                const dx = tree.facing!.center.x - animal.facing!.center.x;
                                const dy = tree.facing!.center.y - animal.facing!.center.y;
                                let distance = Math.sqrt(dx * dx + dy * dy);

                                // Compensate distance based on tag size (so holding the camera closer doesn't affect matching
                                distance = distance * (100 / ((Math.abs(tree.facing!.center.x - tree.facing!.center.y) + Math.abs(tree.facing!.center.x - tree.facing!.center.y)) / 2));
                                const angleToTree = Math.atan2(dy, dx);
                                const angleDiff = Math.abs(((animal.facing!.facingAngle - angleToTree + Math.PI) % (2 * Math.PI)) - Math.PI); // Smallest angle difference

                                console.log(`Animal ${animal.id} to Tree ${tree.id}: distance=${distance.toFixed(2)}, angleDiff=${angleDiff.toFixed(2)}`);

                                // If the animal is not generally facing the tree, skip
                                if (angleDiff > Math.PI / 2) {
                                    return;
                                }

                                // If the tree is to the left of a left-positioned animal or to the right of a right-positioned animal, skip
                                if ((animal.position === AnimalPosition.Left && dx < 0) ||
                                    (animal.position === AnimalPosition.Right && dx > 0)) {
                                    return;
                                }

                                // If the animal is below the tree and the animal is top-positioned or above the tree and the animal is bottom-positioned, skip
                                if ((animal.position === AnimalPosition.Above && dy > 0) ||
                                    (animal.position === AnimalPosition.Below && dy < 0)) {
                                    return;
                                }

                                // Simple coefficient: closer distance and smaller angle difference is better
                                const coefficient = (1 / (distance + 1)) * (Math.max(0, Math.PI - angleDiff) / Math.PI);
                                if (!bestMatch || coefficient > bestMatch.coefficient) {
                                    bestMatch = { tree, coefficient };
                                }

                                // TODO: Add more specialized occupancy tracking with multi-occupancy as optional card property
                            }

                            if (bestMatch != null) {
                                // Add it if the match is better that previous
                                if (!(animal.id in stores.gameState.players[stores.currentWood]!) || bestMatch.coefficient > (stores.gameState.players[stores.currentWood][animal.id] as any).treeMatchCoefficient) {
                                    delete animal.facing;
                                    stores.gameState.players[stores.currentWood][animal.id] = { ...animal, treeMatchCoefficient: bestMatch.coefficient, treeId: bestMatch.tree.id };
                                }

                            } else {
                                // No tree match
                            }

                        });

                        stores.gameState.players[stores.currentWood] = { ...stores.gameState.players[stores.currentWood], ...(Object.fromEntries(Object.entries(thisFrameTrees).map(([id, tree]) => [id, { ...tree, facing: undefined }]))) };
                        console.log("Current wood: ", stores.currentWood);
                        computeAndRenderWoods(stores.gameState);

                    }
                    setTimeout(() => {
                        requestAnimationFrame(processFrame);
                    }, 10);
                }
                processFrame();

            })

        }).catch((err) => {
            console.error("Error accessing webcam: ", err);
        });
}   
