import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Fliegenpilz
export class FlyAgaric<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.FlyAgaric> {
    identifier = AnimalIdentifier.FlyAgaric as AnimalIdentifier.FlyAgaric;
    germanName = "Fliegenpilz";
    species = new Set([AnimalSpecies.Fungus]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 0;
    }
}
