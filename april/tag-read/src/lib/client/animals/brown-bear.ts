import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

export class BrownBear<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.BrownBear> {
    identifier = AnimalIdentifier.BrownBear as AnimalIdentifier.BrownBear;
    germanName = "Braunbär";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 0;
    }
}