import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Walderdbeeren
export class WildStrawberries<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.WildStrawberries> {
    identifier = AnimalIdentifier.WildStrawberries as AnimalIdentifier.WildStrawberries;
    germanName = "Walderdbeeren";
    species = new Set([AnimalSpecies.Plant]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return new Set(
            trees.map(tree => tree.species)
        ).size >= 8 ? 10 : 0;
    }
}
