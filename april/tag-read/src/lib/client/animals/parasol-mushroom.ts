import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Parasol
export class ParasolMushroom<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.ParasolMushroom> {
    identifier = AnimalIdentifier.ParasolMushroom as AnimalIdentifier.ParasolMushroom;
    germanName = "Parasol";
    species = new Set([AnimalSpecies.Fungus]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 0;
    }
}
