import createDetector from "./apriltag-js-standalone/html/apriltag_wasm";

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

    console.log(setFamilyFn("tagStandard52h13"));

    return detector;
}

export { initializeApriltag };