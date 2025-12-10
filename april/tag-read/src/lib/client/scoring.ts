import type { resolveTag } from "./cards";
import { CardType, AnimalPosition, AnimalIdentifier, SplitCardDirection } from "./enums";
import { deserializeGame, serializeGame } from "./saveload";
import { TheGreatDecoyTree } from "./trees";

export async function computeWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }) {
    const rawTrees = Object.values(cards).filter(card => card.type === CardType.Tree) as TreeInstanceData[];


    const animals = Object.values(cards).filter(card => card.type === CardType.Animal) as AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];
    const trees = [...rawTrees, ...Object.values(animals).filter(animal => animal.identifier === AnimalIdentifier.VioletCarpenterBee).map(bee => {
        return new TheGreatDecoyTree(bee.treeSpecies, 10000 + bee.id);
    })]
    const animalsVerticalSplit = animals.filter(animal => new Set([AnimalPosition.Left, AnimalPosition.Right]).has(animal.position));
    const animalsHorizontalSplit = animals.filter(animal => new Set([AnimalPosition.Above, AnimalPosition.Below]).has(animal.position));

    const treeScore = rawTrees.reduce((sum, tree) => sum + tree.scoringFunction(rawTrees, animals, tree.id), 0);
    const animalsVerticalSplitScore = animalsVerticalSplit.reduce((sum, animal) => sum + animal.scoringFunction(animal.treeId, rawTrees, animals, animal.id), 0);
    const animalsHorizontalSplitScore = animalsHorizontalSplit.reduce((sum, animal) => sum + animal.scoringFunction(animal.treeId, rawTrees, animals, animal.id), 0);

    // console.log("Current wood: ", cards);

    const serialized = await serializeGame({ players: { "Player1": cards } });
    console.log("Serialized game state: ", serialized);
    console.log("Deserialized game state: ", await deserializeGame(serialized));

    drawWood(cards, treeScore, animalsVerticalSplitScore, animalsHorizontalSplitScore);
}

function drawWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }, treeScore: number, verticalSplitScore: number, horizontalSplitScore: number) {
    document.getElementById("wood-display-container")!!.innerText = JSON.stringify(cards, null, 2) + `\nCurrent Points: ${treeScore + verticalSplitScore + horizontalSplitScore}`;
}