import { AnimalPosition, AnimalIdentifier, AnimalSpecies } from "../enums";
import { AnimalBaseClass } from "./base";

// Mopsfledermaus
export class BarbastelleBat<P extends AnimalPosition.Left | AnimalPosition.Right> extends AnimalBaseClass<P, AnimalIdentifier.BarbastelleBat> {
    identifier = AnimalIdentifier.BarbastelleBat as AnimalIdentifier.BarbastelleBat;
    germanName = "Mopsfledermaus";
    species = new Set([AnimalSpecies.Bat]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return new Set(animals.filter(animal => animal.species.has(AnimalSpecies.Bat)).map(animal => animal.identifier)).size >= 3 ? 5 : 0;
    }
}
