import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Buntspecht
export class GreatSpottedWoodpecker<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.GreatSpottedWoodpecker> {
    identifier = AnimalIdentifier.GreatSpottedWoodpecker as AnimalIdentifier.GreatSpottedWoodpecker;
    germanName = "Buntspecht";
    species = new Set([AnimalSpecies.Bird]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        // TODO: Add scoring (depends on whether this wood has the most trees)
        return 0;
    }
}
