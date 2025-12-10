import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Eichelhäher
export class EurasianJay<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.EurasianJay> {
    identifier = AnimalIdentifier.EurasianJay as AnimalIdentifier.EurasianJay;
    germanName = "Eichelhäher";
    species = new Set([AnimalSpecies.Bird]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 3;
    }
}
