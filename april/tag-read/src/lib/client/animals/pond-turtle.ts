import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Sumpfschildkröte
export class PondTurtle<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.PondTurtle> {
    identifier = AnimalIdentifier.PondTurtle as AnimalIdentifier.PondTurtle;
    germanName = "Sumpfschildkröte";
    species = new Set([AnimalSpecies.Amphibian]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 5;
    }
}
