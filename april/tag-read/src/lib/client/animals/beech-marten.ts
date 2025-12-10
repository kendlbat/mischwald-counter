import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Steinmarder
export class BeechMarten<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.BeechMarten> {
    identifier = AnimalIdentifier.BeechMarten as AnimalIdentifier.BeechMarten;
    germanName = "Steinmarder";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return trees.filter(tree => new Set(
            animals.filter(animal => animal.treeId === tree.id).map(animal => animal.position)
        ).size === 4).length
    }
}
