import type { resolveTag } from "./cards";
import { CardType, AnimalPosition, AnimalIdentifier } from "./enums";

export function drawWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }) {
    const trees = Object.values(cards).filter(card => card.type === CardType.Tree) as TreeInstanceData[];
    const animals = Object.values(cards).filter(card => card.type === CardType.Animal) as AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];

    const treeScore = trees.reduce((sum, tree) => sum + tree.scoringFunction(trees, animals, tree.id), 0);
    const animalScore = animals.reduce((sum, animal) => sum + animal.scoringFunction(animal.treeId, trees, animals, animal.id), 0);

    console.log("Current wood: ", cards);
    document.getElementById("wood-display")!!.innerText = JSON.stringify(cards, null, 2) + `\nCurrent Points: ${treeScore + animalScore}`;
}