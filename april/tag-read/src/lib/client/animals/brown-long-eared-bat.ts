import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Braunes Langohr
export class BrownLongEaredBat<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.BrownLongEaredBat> {
    identifier = AnimalIdentifier.BrownLongEaredBat as AnimalIdentifier.BrownLongEaredBat;
    germanName = "Braunes Langohr";
    species = new Set([AnimalSpecies.Bat]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return new Set(animals.filter(animal => animal.species.has(AnimalSpecies.Bat)).map(animal => animal.identifier)).size >= 3 ? 5 : 0;
    }
}
