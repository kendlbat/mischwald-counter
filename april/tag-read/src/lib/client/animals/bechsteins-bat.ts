import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Bechsteinfledermaus
export class BechsteinsBat<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.BechsteinsBat> {
    identifier = AnimalIdentifier.BechsteinsBat as AnimalIdentifier.BechsteinsBat;
    germanName = "Bechsteinfledermaus";
    species = new Set([AnimalSpecies.Bat]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return new Set(animals.filter(animal => animal.species.has(AnimalSpecies.Bat)).map(animal => animal.identifier)).size >= 3 ? 5 : 0;
    }
}
