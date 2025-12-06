import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Damhirsch
export class FallowDeer<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.FallowDeer> {
    identifier = AnimalIdentifier.FallowDeer as AnimalIdentifier.FallowDeer;
    species = new Set([AnimalSpecies.Hooved, AnimalSpecies.Deer]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return 3 * animals.filter(animal => animal.species.has(AnimalSpecies.Hooved)).length;
    }
}