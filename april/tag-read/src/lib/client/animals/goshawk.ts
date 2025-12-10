import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Habicht
export class Goshawk<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.Goshawk> {
    identifier = AnimalIdentifier.Goshawk as AnimalIdentifier.Goshawk;
    germanName = "Habicht";
    species = new Set([AnimalSpecies.Bird]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 3 * animals.filter(animal => animal.species.has(AnimalSpecies.Bird)).length;
    }
}
