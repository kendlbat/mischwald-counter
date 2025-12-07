import type { resolveTag } from "./cards";

export function drawWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }) {
    console.log("Current wood: ", cards);
    document.getElementById("wood-display")!!.innerText = JSON.stringify(cards, null, 2);
}