import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Gimpel
export class Bullfinch<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.Bullfinch> {
    identifier = AnimalIdentifier.Bullfinch as AnimalIdentifier.Bullfinch;
    germanName = "Gimpel";
    species = new Set([AnimalSpecies.Bird]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 2 * animals.filter(animal => animal.species.has(AnimalSpecies.Insect)).length;
    }
}
