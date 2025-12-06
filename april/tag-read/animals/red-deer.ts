import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Rothirsch
export class RedDeer<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.RedDeer> {
    identifier = AnimalIdentifier.RedDeer as AnimalIdentifier.RedDeer;
    species = new Set([AnimalSpecies.Hooved, AnimalSpecies.Deer]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return trees.length + animals.filter(animal => animal.species.has(AnimalSpecies.Plant)).length;
    }
}