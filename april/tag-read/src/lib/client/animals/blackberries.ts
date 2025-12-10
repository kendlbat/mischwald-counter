import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Brombeeren
export class Blackberries<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.Blackberries> {
    identifier = AnimalIdentifier.Blackberries as AnimalIdentifier.Blackberries;
    germanName = "Brombeeren";
    species = new Set([AnimalSpecies.Plant]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 2 * animals.filter(animal => animal.species.has(AnimalSpecies.Plant)).length;
    }
}
