import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Hirschkäfer
export class StagBeetle<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.StagBeetle> {
    identifier = AnimalIdentifier.StagBeetle as AnimalIdentifier.StagBeetle;
    germanName = "Hirschkäfer";
    species = new Set([AnimalSpecies.Insect]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return animals.filter(animal => animal.species.has(AnimalSpecies.Mammal)).length;
    }
}
