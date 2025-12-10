import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Fuchs
export class RedFox<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.RedFox> {
    identifier = AnimalIdentifier.RedFox as AnimalIdentifier.RedFox;
    germanName = "Fuchs";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        // Same as EuropeanHare but x2
        return 2 * animals.filter(animal => animal.identifier === AnimalIdentifier.EuropeanHare).length;
    }
}
