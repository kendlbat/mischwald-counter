import { startWebcam } from "./webcam";

import { deserializeGame, downloadGame, uploadGame } from "./saveload";
import { stores } from "./stores";
import { computeAndRenderWoods } from "./scoring";
import { loadGameStateFromStorage, saveGameStateToStorage, scheduleGameStateSave, clearSavedGameState, loadStoredCurrentWood } from "./persistence";

const MIN_WOODS = 2;
const MAX_WOODS = 5;
const MAX_CAVE_SCORE = 999;

const woodSelect = document.querySelector<HTMLSelectElement>("#active-wood-select");
const renameForm = document.querySelector<HTMLFormElement>("#rename-wood-form");
const renameInput = document.querySelector<HTMLInputElement>("#rename-wood-input");
const addWoodButton = document.querySelector<HTMLButtonElement>("#add-wood-button");
const removeWoodButton = document.querySelector<HTMLButtonElement>("#remove-wood-button");
const caveScoreContainer = document.querySelector<HTMLDivElement>("#cave-scores");
const cameraContainer = document.querySelector<HTMLDivElement>("#camera-container");
const resetGameButton = document.querySelector<HTMLButtonElement>("#reset-game");
const restartWebcamButton = document.querySelector<HTMLButtonElement>("#restart-webcam");
const startScanButton = document.createElement("button");
startScanButton.type = "button";
startScanButton.className = "primary-button";
startScanButton.textContent = "Start scanning / Scan starten";

let scannerCleanup: (() => void) | null = null;
let scannerActive = false;
let scannerPendingStart = false;
let scannerCancelOnStart = false;

const renderCameraPlaceholder = () => {
    if (!cameraContainer) {
        return;
    }
    cameraContainer.replaceChildren();
    const placeholder = document.createElement("div");
    placeholder.className = "camera-start-state";

    const message = document.createElement("p");
    message.textContent = "Scanner is inactive. Start scanning after selecting a wood. / Scanner ist inaktiv. Nach Waldwahl Scan starten.";

    placeholder.append(message, startScanButton);
    cameraContainer.append(placeholder);
};

const startScanning = async () => {
    if (scannerActive || scannerPendingStart || !cameraContainer) {
        return;
    }
    scannerPendingStart = true;
    scannerCancelOnStart = false;
    startScanButton.disabled = true;
    cameraContainer.replaceChildren();
    try {
        const cleanup = await startWebcam();
        scannerPendingStart = false;
        if (scannerCancelOnStart) {
            cleanup();
            scannerCancelOnStart = false;
            startScanButton.disabled = false;
            renderCameraPlaceholder();
            return;
        }
        scannerCleanup = cleanup;
        scannerActive = true;
    } catch (error) {
        scannerPendingStart = false;
        console.error("Unable to start scanner", error);
        startScanButton.disabled = false;
        renderCameraPlaceholder();
    }
};

const stopScanner = () => {
    if (scannerPendingStart) {
        scannerCancelOnStart = true;
    }
    if (scannerCleanup) {
        scannerCleanup();
        scannerCleanup = null;
    }
    scannerActive = false;
    scannerPendingStart = false;
    scannerCancelOnStart = false;
    startScanButton.disabled = false;
    renderCameraPlaceholder();
};

const resetScannerState = () => {
    stopScanner();
};

startScanButton.addEventListener("click", () => {
    void startScanning();
});

initializeWoodManager();

document.querySelector("#upload-game")!.addEventListener("click", async () => {
    const uploaded = await uploadGame();
    if (uploaded) {
        alert("Game state uploaded successfully.");
        stores.gameState = uploaded;
        stores.currentWood = Object.keys(uploaded.players)[0] || "Wood 1";
        resetScannerState();
        ensureWoodBounds();
        refreshWoodControls();
        void computeAndRenderWoods(stores.gameState);
        void saveGameStateToStorage(stores.gameState);
    } else {
        alert("Game state upload canceled or failed.");
    }
});

document.querySelector("#download-game")!.addEventListener("click", async () => {
    await downloadGame(stores.gameState);
});

resetGameButton?.addEventListener("click", () => {
    const confirmed = confirm("Reset all woods, scores, and scanned cards?");
    if (!confirmed) {
        return;
    }
    stores.gameState = { players: {}, caveScores: {} };
    stores.currentWood = "Wood 1";
    clearSavedGameState();
    resetScannerState();
    ensureWoodBounds();
    postWoodUpdate();
    void saveGameStateToStorage(stores.gameState);
});

restartWebcamButton?.addEventListener("click", () => {
    stopScanner();
    void startScanning();
});

function initializeWoodManager() {
    ensureWoodBounds();
    refreshWoodControls();
    renderCaveScores();
    renderCameraPlaceholder();

    woodSelect?.addEventListener("change", (event) => {
        const selected = (event.target as HTMLSelectElement).value;
        setCurrentWood(selected);
    });

    renameForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!renameInput) {
            return;
        }
        const desiredName = renameInput.value.trim();
        if (!desiredName || desiredName === stores.currentWood) {
            renameInput.value = stores.currentWood;
            return;
        }
        renameWood(desiredName);
    });

    addWoodButton?.addEventListener("click", () => {
        if (getWoodNames().length >= MAX_WOODS) {
            alert(`You can track at most ${MAX_WOODS} woods.`);
            return;
        }
        const name = generateWoodName();
        createWoodSlot(name);
        stores.currentWood = name;
        resetScannerState();
        postWoodUpdate();
        scheduleGameStateSave();
    });

    removeWoodButton?.addEventListener("click", () => {
        const names = getWoodNames();
        if (names.length <= MIN_WOODS) {
            alert(`You need at least ${MIN_WOODS} woods.`);
            return;
        }
        const current = stores.currentWood;
        if (!current || !(current in stores.gameState.players)) {
            return;
        }
        const confirmed = confirm(`Remove ${current}? This permanently deletes its scanned cards.`);
        if (!confirmed) {
            return;
        }
        delete stores.gameState.players[current];
        delete stores.gameState.caveScores[current];
        const remaining = getWoodNames();
        stores.currentWood = remaining[0];
        resetScannerState();
        postWoodUpdate();
        scheduleGameStateSave();
    });


    (async () => {
        const restored = await loadGameStateFromStorage();
        if (restored) {
            stores.gameState = restored;
            const storedCurrentWood = loadStoredCurrentWood();
            if (storedCurrentWood && storedCurrentWood in stores.gameState.players) {
                stores.currentWood = storedCurrentWood;
            } else {
                stores.currentWood = Object.keys(restored.players)[0] || "Wood 1";
            }
        } else {
            try {
                const sample = await fetch("/sample1.json").then(res => res.text());
                stores.gameState = await deserializeGame(sample);
                stores.currentWood = Object.keys(stores.gameState.players)[0] || "Wood 1";
                void saveGameStateToStorage(stores.gameState);
            } catch (error) {
                console.warn("Failed to load starter game state", error);
            }
        }
        ensureWoodBounds();
        postWoodUpdate();
    })();
}

function getWoodNames() {
    return Object.keys(stores.gameState.players);
}

function ensureWoodBounds() {
    if (getWoodNames().length === 0) {
        createWoodSlot("Wood 1");
    }
    while (getWoodNames().length < MIN_WOODS) {
        createWoodSlot(generateWoodName());
    }
    if (!stores.currentWood || !(stores.currentWood in stores.gameState.players)) {
        stores.currentWood = getWoodNames()[0];
        resetScannerState();
    }
}

function refreshWoodControls() {
    if (!woodSelect || !renameInput) {
        return;
    }
    woodSelect.replaceChildren();
    getWoodNames().forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        if (name === stores.currentWood) {
            option.selected = true;
        }
        woodSelect.append(option);
    });
    woodSelect.value = stores.currentWood;
    renameInput.value = stores.currentWood;

    const count = getWoodNames().length;
    if (addWoodButton) {
        addWoodButton.disabled = count >= MAX_WOODS;
    }
    if (removeWoodButton) {
        removeWoodButton.disabled = count <= MIN_WOODS;
    }
}

function setCurrentWood(name: string) {
    if (!(name in stores.gameState.players)) {
        return;
    }
    if (stores.currentWood === name) {
        return;
    }
    stores.currentWood = name;
    resetScannerState();
    refreshWoodControls();
    void computeAndRenderWoods(stores.gameState);
    scheduleGameStateSave();
}

function renameWood(newName: string) {
    if (newName in stores.gameState.players) {
        alert("Another wood already uses that name.");
        return;
    }
    const current = stores.currentWood;
    const currentCards = stores.gameState.players[current];
    const currentCave = stores.gameState.caveScores[current];
    delete stores.gameState.players[current];
    delete stores.gameState.caveScores[current];

    stores.gameState.players[newName] = currentCards;
    stores.gameState.caveScores[newName] = currentCave;
    stores.currentWood = newName;
    resetScannerState();
    postWoodUpdate();
    scheduleGameStateSave();
}

function generateWoodName() {
    let index = getWoodNames().length + 1;
    while (stores.gameState.players[`Wood ${index}`]) {
        index += 1;
    }
    return `Wood ${index}`;
}

function createWoodSlot(name: string) {
    if (!(name in stores.gameState.players)) {
        stores.gameState.players[name] = {};
    }
    if (!(name in stores.gameState.caveScores)) {
        stores.gameState.caveScores[name] = 0;
    }
}

function normalizeCaveScore(value: number) {
    if (!Number.isFinite(value)) {
        return 0;
    }
    const numeric = Math.round(value);
    return Math.min(MAX_CAVE_SCORE, Math.max(0, numeric));
};

const sanitizeCaveInputValue = (raw: string) => {
    return raw.replace(/\D/g, "").slice(0, 3);
};

function renderCaveScores() {
    if (!caveScoreContainer) {
        return;
    }
    caveScoreContainer.replaceChildren();
    getWoodNames().forEach((name) => {
        const gridCell = document.createElement("div");
        gridCell.className = "cave-field";

        const label = document.createElement("span");
        label.textContent = name;

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "numeric";
        input.pattern = "\\d{0,3}";
        input.autocomplete = "off";
        const currentScore = stores.gameState.caveScores[name] ?? 0;
        const safeScore = normalizeCaveScore(currentScore);
        if (safeScore !== currentScore) {
            stores.gameState.caveScores[name] = safeScore;
        }
        input.value = safeScore.toString();
        input.addEventListener("input", () => {
            const sanitized = sanitizeCaveInputValue(input.value);
            if (sanitized !== input.value) {
                input.value = sanitized;
            }
        });
        input.addEventListener("change", () => {
            const value = normalizeCaveScore(Number(input.value));
            input.value = value.toString();
            stores.gameState.caveScores[name] = value;
            void computeAndRenderWoods(stores.gameState);
            scheduleGameStateSave();
        });

        gridCell.append(label, input);
        caveScoreContainer.append(gridCell);
    });
};

function postWoodUpdate() {
    refreshWoodControls();
    renderCaveScores();
    void computeAndRenderWoods(stores.gameState);
}
