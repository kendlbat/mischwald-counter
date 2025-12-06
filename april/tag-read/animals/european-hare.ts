import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Feldhase
export class EuropeanHare<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.EuropeanHare> {
    identifier = AnimalIdentifier.EuropeanHare as AnimalIdentifier.EuropeanHare;
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return animals.filter(animal => animal.identifier === AnimalIdentifier.EuropeanHare).length;
    }
}