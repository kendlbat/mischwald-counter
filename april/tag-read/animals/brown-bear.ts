import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

export class BrownBear<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.BrownBear> {
    identifier = AnimalIdentifier.BrownBear as AnimalIdentifier.BrownBear;
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return 0;
    }
}