import type { resolveTag } from "./cards";
import { CardType, AnimalPosition, AnimalIdentifier } from "./enums";
import { deserializeGame, serializeGame } from "./saveload";

export async function computeWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }) {
    const trees = Object.values(cards).filter(card => card.type === CardType.Tree) as TreeInstanceData[];
    const animals = Object.values(cards).filter(card => card.type === CardType.Animal) as AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];

    const treeScore = trees.reduce((sum, tree) => sum + tree.scoringFunction(trees, animals, tree.id), 0);
    const animalScore = animals.reduce((sum, animal) => sum + animal.scoringFunction(animal.treeId, trees, animals, animal.id), 0);

    // console.log("Current wood: ", cards);

    const serialized = await serializeGame({ players: { Player1: cards } });
    console.log("Serialized game state: ", serialized);
    console.log("Deserialized game state: ", await deserializeGame(serialized));

    drawWood(cards, treeScore, animalScore);
}

function drawWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }, treeScore: number, animalScore: number) {
    document.getElementById("wood-display")!!.innerText = JSON.stringify(cards, null, 2) + `\nCurrent Points: ${treeScore + animalScore}`;
}