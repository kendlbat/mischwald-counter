import createDetector from "./apriltag-js-standalone/html/apriltag_wasm";
import { cards } from "./cards";
import { CardType } from "./enums";

let detector: Awaited<ReturnType<typeof createDetector>> | null = null;

export async function detect(imageData: ImageData) {
    if (!detector) {
        detector = await initializeApriltag();
    }

    // Convert ImageData to grayscale
    const width = imageData.width;
    const height = imageData.height;
    const grayData = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i++) {
        grayData[i] = 0.299 * imageData.data[i * 4] + 0.587 * imageData.data[i * 4 + 1] + 0.114 * imageData.data[i * 4 + 2];
    }

    const imgBuffer = detector._atagjs_set_img_buffer(
        width,
        height,
        width
    );

    // Copy grayscale data to WASM memory
    detector.HEAPU8.set(grayData, imgBuffer);

    const strJsonPtr = detector._atagjs_detect();

    // Parse results
    const strJsonLen = detector.getValue(strJsonPtr, 'i32');
    if (strJsonLen === 0) {
        return [];
    }

    const strJsonStrPtr = detector.getValue(strJsonPtr + 4, 'i32');
    const strJsonView = new Uint8Array(
        detector.HEAPU8.buffer,
        strJsonStrPtr,
        strJsonLen
    );

    let detectionsJson = '';
    for (let i = 0; i < strJsonLen; i++) {
        detectionsJson += String.fromCharCode(strJsonView[i]);
    }

    const detections = JSON.parse(detectionsJson);

    if (!Array.isArray(detections)) {
        throw new Error('Invalid detections format');
    }

    return detections;
}

async function initializeApriltag() {
    detector = await createDetector();

    detector._atagjs_init();

    const setFamilyFn = detector.cwrap('atagjs_set_family', 'number', [
        'string',
    ]);

    if (setFamilyFn("tagStandard52h13") !== 0) {
        throw new Error("Failed to set AprilTag family to tagStandard52h13");
    }

    Object.values(cards).forEach((card) => {
        if (card.type === CardType.Tree) {
            detector!!._atagjs_set_tag_size((card as TreeInstanceData).id, 0.009);
        } else {
            const splitCard = card as SplitCardBaseData<any>;
            detector!!._atagjs_set_tag_size(splitCard.first.id, 0.009);
            detector!!._atagjs_set_tag_size(splitCard.second.id + 10000, 0.009);
        }
    })

    return detector;
}

export { initializeApriltag };