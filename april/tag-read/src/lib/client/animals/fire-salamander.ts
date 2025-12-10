import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Feuersalamander
export class FireSalamander<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.FireSalamander> {
    identifier = AnimalIdentifier.FireSalamander as AnimalIdentifier.FireSalamander;
    germanName = "Feuersalamander";
    species = new Set([AnimalSpecies.Amphibian]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        const scoreTable = [0, 5, 15, 25, 25];
        const firstSalamander = animals.find(animal => animal.identifier === AnimalIdentifier.FireSalamander);

        // Only score first butterfly as set
        if (firstSalamander && firstSalamander.id !== id) {
            return 0;
        }

        return scoreTable[animals.filter(animal => animal.identifier === AnimalIdentifier.FireSalamander).length];
    }
}
