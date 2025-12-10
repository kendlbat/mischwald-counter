import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Eichhörnchen
export class RedSquirrel<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.RedSquirrel> {
    identifier = AnimalIdentifier.RedSquirrel as AnimalIdentifier.RedSquirrel;
    germanName = "Eichhörnchen";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return trees.find(tree => tree.id === treeId)?.species === TreeSpecies.Oak ? 5 : 0;
    }
}
