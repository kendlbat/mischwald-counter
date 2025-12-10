import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Pfifferling
export class Chanterelle<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.Chanterelle> {
    identifier = AnimalIdentifier.Chanterelle as AnimalIdentifier.Chanterelle;
    germanName = "Pfifferling";
    species = new Set([AnimalSpecies.Fungus]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 0;
    }
}
