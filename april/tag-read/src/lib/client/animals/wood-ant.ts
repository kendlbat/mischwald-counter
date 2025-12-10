import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Waldameise
export class WoodAnt<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.WoodAnt> {
    identifier = AnimalIdentifier.WoodAnt as AnimalIdentifier.WoodAnt;
    germanName = "Waldameise";
    species = new Set([AnimalSpecies.Insect]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 2 * animals.filter(animal => animal.position === AnimalPosition.Below).length;
    }
}
