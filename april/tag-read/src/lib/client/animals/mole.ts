import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Maulwurf
export class Mole<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.Mole> {
    identifier = AnimalIdentifier.Mole as AnimalIdentifier.Mole;
    germanName = "Maulwurf";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 0;
    }
}
