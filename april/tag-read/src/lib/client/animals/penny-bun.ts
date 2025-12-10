import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Steinpilz
export class PennyBun<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.PennyBun> {
    identifier = AnimalIdentifier.PennyBun as AnimalIdentifier.PennyBun;
    germanName = "Steinpilz";
    species = new Set([AnimalSpecies.Fungus]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 0;
    }
}
