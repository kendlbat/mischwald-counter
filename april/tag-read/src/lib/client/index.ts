import { startWebcam } from "./webcam";

import { cards } from "./cards";
import { downloadGame, uploadGame } from "./saveload";
import { stores } from "./stores";
import { computeAndRenderWoods } from "./scoring";

document.querySelector("#upload-game")!.addEventListener("click", async () => {
    const uploaded = await uploadGame();
    if (uploaded) {
        alert("Game state uploaded successfully.");
        stores.gameState = uploaded;
        stores.currentWood = Object.keys(uploaded.players)[0] || "Player1";
        computeAndRenderWoods(stores.gameState);
    } else {
        alert("Game state upload canceled or failed.");
    }
});

document.querySelector("#download-game")!.addEventListener("click", async () => {
    await downloadGame(stores.gameState);
});

startWebcam();  