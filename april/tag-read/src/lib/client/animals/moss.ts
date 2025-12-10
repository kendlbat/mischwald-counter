import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Moos
export class Moss<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.Moss> {
    identifier = AnimalIdentifier.Moss as AnimalIdentifier.Moss;
    germanName = "Moos";
    species = new Set([AnimalSpecies.Plant]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return trees.length >= 10 ? 10 : 0;
    }
}
