import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Erdkröte
export class CommonToad<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.CommonToad> {
    identifier = AnimalIdentifier.CommonToad as AnimalIdentifier.CommonToad;
    germanName = "Erdkröte";
    species = new Set([AnimalSpecies.Amphibian]);
    maxAnimalsPerTreeSide = 2;

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return animals.filter(animal => animal.treeId === treeId && animal.identifier === AnimalIdentifier.CommonToad && animal.position === AnimalPosition.Below).length === 2 ? 5 : 0;
    }
}
