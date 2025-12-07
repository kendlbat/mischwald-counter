import { detect, initializeApriltag } from "./apriltag";
import { resolveTag } from "./cards";
import { AnimalIdentifier, AnimalPosition, CardType } from "./enums";
import { drawWood } from "./ui";

type CardFacingData = { center: { x: number; y: number }, facingAngle: number };

let currentWood: {
    [tagId: number]: (AnimalInstanceData<AnimalPosition, AnimalIdentifier> & { treeMatchCoefficient: number }) | TreeInstanceData;
} = {};

export function startWebcam() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream) => {
            const video = document.createElement('video');
            video.srcObject = stream;
            video.play();

            // Get ImageData from video frames and process with AprilTag detector
            const canvas = document.createElement('canvas');
            document.body.appendChild(canvas);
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
                            [tagId: number]: TreeInstanceData & CardFacingData
                        } = {};
                        let thisFrameWood: {
                            [tagId: number]: AnimalBaseData<AnimalPosition, AnimalIdentifier> & CardFacingData & HasId;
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
                                thisFrameTrees[detection.id] = { ...tree, center, facingAngle };
                            } else {
                                const animalCard = card as AnimalBaseData<AnimalPosition, AnimalIdentifier> & HasId;
                                thisFrameWood[detection.id] = { ...animalCard, center, facingAngle };
                            }
                            drawWood(currentWood);
                        });

                        // Check which cards are facing which trees
                        // This does some basic proximity checking but also uses the direction the animal is facing (based on the arrow we drew earlier)

                        Object.values(thisFrameWood).forEach(animal => {
                            let bestMatch: { tree: TreeInstanceData & CardFacingData, coefficient: number } | null = null;
                            for (const tree of Object.values(thisFrameTrees)) {
                                const dx = tree.center.x - animal.center.x;
                                const dy = tree.center.y - animal.center.y;
                                const distance = Math.sqrt(dx * dx + dy * dy);
                                const angleToTree = Math.atan2(dy, dx);
                                const angleDiff = Math.abs(((animal.facingAngle - angleToTree + Math.PI) % (2 * Math.PI)) - Math.PI); // Smallest angle difference

                                // If the animal is not generally facing the tree, skip
                                if (angleDiff > Math.PI / 2) {
                                    return;
                                }

                                // Simple coefficient: closer distance and smaller angle difference is better
                                const coefficient = (1 / (distance + 1)) * (Math.max(0, Math.PI - angleDiff) / Math.PI);
                                if (!bestMatch || coefficient > bestMatch.coefficient) {
                                    bestMatch = { tree, coefficient };
                                }
                            }

                            if (bestMatch != null) {
                                // Add it if the match is better that previous
                                if (!(animal.id in currentWood) || bestMatch.coefficient > (currentWood[animal.id] as any).treeMatchCoefficient) {
                                    currentWood[animal.id] = { ...animal, treeMatchCoefficient: bestMatch.coefficient, treeId: bestMatch.tree.id, treeSpecies: bestMatch.tree.species };
                                }

                            } else {
                                // No tree match
                            }

                        });


                    }
                    setTimeout(() => {
                        requestAnimationFrame(processFrame);
                    }, 1000);
                }
                processFrame();

            })

        }).catch((err) => {
            console.error("Error accessing webcam: ", err);
        });
}   
