import { AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, TreeInstanceData } from "../types";
import { AnimalBaseClass } from "./base";

// Wildschwein
export class WildBoar<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.WildBoar> {
    identifier = AnimalIdentifier.WildBoar as AnimalIdentifier.WildBoar;
    species = new Set([AnimalSpecies.Hooved]);

    scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number {
        return animals.findIndex(animal => animal.identifier === AnimalIdentifier.Squeaker) !== -1 ? 10 : 0;
    }
}