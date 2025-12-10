import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Dachs
export class EuropeanBadger<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.EuropeanBadger> {
    identifier = AnimalIdentifier.EuropeanBadger as AnimalIdentifier.EuropeanBadger;
    germanName = "Dachs";
    species = new Set([AnimalSpecies.Mammal]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 2;
    }
}
