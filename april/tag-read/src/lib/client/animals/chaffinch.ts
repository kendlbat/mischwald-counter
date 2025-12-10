import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Buchfink
export class Chaffinch<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.Chaffinch> {
    identifier = AnimalIdentifier.Chaffinch as AnimalIdentifier.Chaffinch;
    germanName = "Buchfink";
    species = new Set([AnimalSpecies.Bird]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return trees.find(tree => tree.id === treeId)?.species === TreeSpecies.Beech ? 5 : 0;
    }
}
