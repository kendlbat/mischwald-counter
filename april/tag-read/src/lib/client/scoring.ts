import type { resolveTag } from "./cards";
import { CardType, AnimalPosition, AnimalIdentifier, SplitCardDirection, TreeSpecies } from "./enums";
import { deserializeGame, serializeGame } from "./saveload";
import { TheGreatDecoyTree } from "./trees";

export async function computeAndRenderWoods(state: GameState) {
    const crossWoodData: {
        mostLindens: {
            player: string | undefined;
            count: number;
        },
        mostTrees: {
            player: string | undefined;
            count: number;
        }
    } = {
        mostLindens: {
            player: undefined,
            count: 0
        },
        mostTrees: {
            player: undefined,
            count: 0
        }
    };

    const scores: {
        [player: string]: {
            treeScore: number;
            animalsVerticalSplitScore: number;
            animalsHorizontalSplitScore: number;
            caveScore: number;
            trees: TreeInstanceData[];
            animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];
        }
    } = {};

    for (const [player, cards] of Object.entries(state.players)) {
        const rawTrees = Object.values(cards).filter(card => card.type === CardType.Tree) as TreeInstanceData[];

        const animals = Object.values(cards).filter(card => card.type === CardType.Animal) as AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];
        const trees = [...rawTrees, ...Object.values(animals).filter(animal => animal.identifier === AnimalIdentifier.VioletCarpenterBee).map(bee => {
            return new TheGreatDecoyTree(bee.treeSpecies, 10000 + bee.id);
        })]
        const animalsVerticalSplit = animals.filter(animal => new Set([AnimalPosition.Left, AnimalPosition.Right]).has(animal.position));
        const animalsHorizontalSplit = animals.filter(animal => new Set([AnimalPosition.Above, AnimalPosition.Below]).has(animal.position));

        const treeScore = trees.reduce((sum, tree) => sum + tree.scoringFunction(trees, animals, tree.id), 0);
        const animalsVerticalSplitScore = animalsVerticalSplit.reduce((sum, animal) => sum + animal.scoringFunction(animal.treeId, trees, animals, animal.id), 0);
        const animalsHorizontalSplitScore = animalsHorizontalSplit.reduce((sum, animal) => sum + animal.scoringFunction(animal.treeId, trees, animals, animal.id), 0);

        const lindenCount = trees.filter(tree => tree.species === TreeSpecies.Linden).length;
        if (lindenCount > crossWoodData.mostLindens.count) {
            crossWoodData.mostLindens.count = lindenCount;
            crossWoodData.mostLindens.player = player;
        }

        const treeCount = trees.length;
        if (treeCount > crossWoodData.mostTrees.count) {
            crossWoodData.mostTrees.count = treeCount;
            crossWoodData.mostTrees.player = player;
        }

        // console.log("Current wood: ", cards);

        scores[player] = {
            treeScore,
            animalsVerticalSplitScore,
            animalsHorizontalSplitScore,
            caveScore: state.caveScores[player] || 0,
            trees,
            animals
        };

        drawWood(cards, treeScore, animalsVerticalSplitScore, animalsHorizontalSplitScore);
    }

    scores[crossWoodData.mostLindens.player || ""]!.treeScore += scores[crossWoodData.mostLindens.player || ""]!.trees.filter(tree => tree.species === TreeSpecies.Linden).length * 2;
    scores[crossWoodData.mostTrees.player || ""]!.treeScore += scores[crossWoodData.mostTrees.player || ""]!.animals.filter(animal => animal.identifier === AnimalIdentifier.GreatSpottedWoodpecker).length * 10;

    console.log("Final Scores: ", scores);

}

function drawWood(cards: { [tagId: number]: ReturnType<typeof resolveTag> }, treeScore: number, verticalSplitScore: number, horizontalSplitScore: number) {
    document.getElementById("wood-display-container")!!.innerText = JSON.stringify(cards, null, 2);
}