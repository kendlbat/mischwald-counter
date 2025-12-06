import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

export class Wolf<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.Wolf> {
    identifier = AnimalIdentifier.Wolf as AnimalIdentifier.Wolf;
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return 5 * animals.filter(animal => animal.species.has(AnimalSpecies.Deer)).length;
    }
}