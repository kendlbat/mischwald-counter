import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Siebenschläfer
export class EuropeanFatDormouse<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.EuropeanFatDormouse> {
    identifier = AnimalIdentifier.EuropeanFatDormouse as AnimalIdentifier.EuropeanFatDormouse;
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        const otherSide = this.position === AnimalPosition.Left ? AnimalPosition.Right : AnimalPosition.Left;
        return animals.findIndex(animal => animal.treeId === treeId && animal.position === otherSide && animal.species.has(AnimalSpecies.Bat)) !== -1 ? 15 : 0;
    }
}