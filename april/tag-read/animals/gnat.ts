import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Stechmücke
export class Gnat<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.Gnat> {
    identifier = AnimalIdentifier.Gnat as AnimalIdentifier.Gnat;
    species = new Set([AnimalSpecies.Insect]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return animals.filter(animal => animal.species.has(AnimalSpecies.Bat)).length;
    }
}