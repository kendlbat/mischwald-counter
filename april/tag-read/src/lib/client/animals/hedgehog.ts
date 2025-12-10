import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Igel
export class Hedgehog<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.Hedgehog> {
    identifier = AnimalIdentifier.Hedgehog as AnimalIdentifier.Hedgehog;
    germanName = "Igel";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 2 * animals.filter(animal => animal.species.has(AnimalSpecies.Butterfly)).length;
    }
}
