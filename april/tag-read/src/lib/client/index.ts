import { startWebcam } from "./webcam";

import { downloadGame, uploadGame } from "./saveload";
import { stores } from "./stores";
import { computeAndRenderWoods } from "./scoring";

const MIN_WOODS = 2;
const MAX_WOODS = 5;

const woodSelect = document.querySelector<HTMLSelectElement>("#active-wood-select");
const renameForm = document.querySelector<HTMLFormElement>("#rename-wood-form");
const renameInput = document.querySelector<HTMLInputElement>("#rename-wood-input");
const addWoodButton = document.querySelector<HTMLButtonElement>("#add-wood-button");
const removeWoodButton = document.querySelector<HTMLButtonElement>("#remove-wood-button");

initializeWoodManager();

document.querySelector("#upload-game")!.addEventListener("click", async () => {
    const uploaded = await uploadGame();
    if (uploaded) {
        alert("Game state uploaded successfully.");
        stores.gameState = uploaded;
        stores.currentWood = Object.keys(uploaded.players)[0] || "Wood 1";
        ensureWoodBounds();
        refreshWoodControls();
        void computeAndRenderWoods(stores.gameState);
    } else {
        alert("Game state upload canceled or failed.");
    }
});

document.querySelector("#download-game")!.addEventListener("click", async () => {
    await downloadGame(stores.gameState);
});

startWebcam();

window.addEventListener("beforeunload", (event) => {
    if (Object.values(stores.gameState.players).some(cards => Object.keys(cards).length > 0)) {
        event.preventDefault();
        event.returnValue = "You have unsaved changes. Are you sure you want to reload?";
    }
});

function initializeWoodManager() {
    ensureWoodBounds();
    refreshWoodControls();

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
        postWoodUpdate();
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
        postWoodUpdate();
    });

    void computeAndRenderWoods(stores.gameState);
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
    stores.currentWood = name;
    refreshWoodControls();
    void computeAndRenderWoods(stores.gameState);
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
    postWoodUpdate();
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

function postWoodUpdate() {
    refreshWoodControls();
    void computeAndRenderWoods(stores.gameState);
}