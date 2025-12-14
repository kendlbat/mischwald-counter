import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Feldhase
export class EuropeanHare<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.EuropeanHare> {
    identifier = AnimalIdentifier.EuropeanHare as AnimalIdentifier.EuropeanHare;
    germanName = "Feldhase";
    species = new Set([AnimalSpecies.Mammal]);
    maxAnimalsPerTreeSide = 9999;

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return animals.filter(animal => animal.identifier === AnimalIdentifier.EuropeanHare).length;
    }
}
