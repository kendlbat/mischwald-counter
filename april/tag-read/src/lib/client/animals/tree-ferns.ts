import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Baumfarn
export class TreeFerns<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.TreeFerns> {
    identifier = AnimalIdentifier.TreeFerns as AnimalIdentifier.TreeFerns;
    germanName = "Baumfarn";
    species = new Set([AnimalSpecies.Plant]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 6 * animals.filter(animal => animal.species.has(AnimalSpecies.Amphibian)).length;
    }
}
