import { serializeGame, deserializeGame } from "./saveload";
import { stores } from "./stores";

const STORAGE_KEY = "mischwald:autoSave";
const CURRENT_WOOD_KEY = "mischwald:currentWood";
const SAVE_DEBOUNCE_MS = 1000;
let saveTimer: number | null = null;

const supportsStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const withStorage = <T>(fn: (storage: Storage) => T): T | undefined => {
    if (!supportsStorage()) {
        return undefined;
    }
    try {
        const storage = window.localStorage;
        return fn(storage);
    } catch (error) {
        console.warn("Local storage unavailable", error);
        return undefined;
    }
};

export const saveGameStateToStorage = async (state: GameState) => {
    if (!supportsStorage()) {
        return;
    }
    try {
        const serialized = await serializeGame(state);
        withStorage((storage) => {
            storage.setItem(STORAGE_KEY, serialized);
            storage.setItem(CURRENT_WOOD_KEY, stores.currentWood);
        });
    } catch (error) {
        console.error("Failed to save game state", error);
    }
};

export const scheduleGameStateSave = () => {
    if (!supportsStorage()) {
        return;
    }
    if (saveTimer != null) {
        return;
    }
    saveTimer = window.setTimeout(() => {
        saveTimer = null;
        void saveGameStateToStorage(stores.gameState);
    }, SAVE_DEBOUNCE_MS);
};

export const loadGameStateFromStorage = async (): Promise<GameState | null> => {
    if (!supportsStorage()) {
        return null;
    }
    const serialized = withStorage((storage) => storage.getItem(STORAGE_KEY));
    if (!serialized) {
        return null;
    }
    try {
        return await deserializeGame(serialized);
    } catch (error) {
        console.warn("Failed to load saved game state", error);
        return null;
    }
};

export const clearSavedGameState = () => {
    if (!supportsStorage()) {
        return;
    }
    withStorage((storage) => {
        storage.removeItem(STORAGE_KEY);
        storage.removeItem(CURRENT_WOOD_KEY);
    });
};

export const loadStoredCurrentWood = () => {
    if (!supportsStorage()) {
        return null;
    }
    return withStorage((storage) => storage.getItem(CURRENT_WOOD_KEY)) ?? null;
};
