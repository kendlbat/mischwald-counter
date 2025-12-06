import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

export class Lynx<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.Lynx> {
    identifier = AnimalIdentifier.Lynx as AnimalIdentifier.Lynx;
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return animals.findIndex(animal => animal.identifier === AnimalIdentifier.RoeDeer) !== -1 ? 10 : 0;
    }
}