import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData, TreeSpecies } from "../types";
import { AnimalBaseClass } from "./base";

// Reh
export class RoeDeer<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.RoeDeer> {
    identifier = AnimalIdentifier.RoeDeer as AnimalIdentifier.RoeDeer;
    species = new Set([AnimalSpecies.Hooved, AnimalSpecies.Deer]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return trees.filter(tree => tree.species === this.treeSpecies).length + animals.filter(animal => animal.treeSpecies === this.treeSpecies).length;
    }
}