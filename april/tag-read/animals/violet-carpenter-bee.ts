import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Holzbiene
export class VioletCarpenterBee<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.VioletCarpenterBee> {
    identifier = AnimalIdentifier.VioletCarpenterBee as AnimalIdentifier.VioletCarpenterBee;
    species = new Set([AnimalSpecies.Insect]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return 0; // This is truly the most evil of them all
        // Special Scoring is implemented in:
        // - Beech (TODO)
        // - Chestnut (TODO)
        // - Linden (TODO)
        // - Great Spotted Woodpecker & Moss (TODO)
    }
}