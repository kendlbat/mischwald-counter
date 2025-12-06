import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Hufeisennase
export class GreaterHorseshoeBat<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.GreaterHorseshoeBat> {
    identifier = AnimalIdentifier.GreaterHorseshoeBat as AnimalIdentifier.GreaterHorseshoeBat;
    species = new Set([AnimalSpecies.Bat]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return new Set(animals.filter(animal => animal.species.has(AnimalSpecies.Bat)).map(animal => animal.identifier)).size >= 3 ? 5 : 0;
    }
}