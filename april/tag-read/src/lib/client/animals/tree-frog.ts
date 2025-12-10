import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Laubfrosch
export class TreeFrog<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.TreeFrog> {
    identifier = AnimalIdentifier.TreeFrog as AnimalIdentifier.TreeFrog;
    germanName = "Laubfrosch";
    species = new Set([AnimalSpecies.Amphibian]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 5 * animals.filter(animal => animal.identifier === AnimalIdentifier.Gnat).length;
    }
}
