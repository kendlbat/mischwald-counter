import { detect, initializeApriltag } from "./apriltag";
import { resolveTag } from "./cards";
import { AnimalIdentifier, AnimalPosition, CardType } from "./enums";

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
                            if (card.type === CardType.Tree) {
                                const tree = card as TreeInstanceData
                                console.log("Detected tree: ", tree.species);
                            } else {
                                const animalCard = card as AnimalInstanceData<AnimalPosition, AnimalIdentifier>;
                                console.log("Detected animal: ", animalCard.identifier, " at position ", animalCard.position);
                            }

                        });

                    }
                    requestAnimationFrame(processFrame);
                }
                processFrame();
            });
        })
        .catch((err) => {
            console.error("Error accessing webcam: ", err);
        });
}
