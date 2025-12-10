import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Glühwürmchen
export class Fireflies<P extends AnimalPosition.Below> extends AnimalBaseClass<P, AnimalIdentifier.Fireflies> {
    identifier = AnimalIdentifier.Fireflies as AnimalIdentifier.Fireflies;
    germanName = "Glühwürmchen";
    species = new Set([AnimalSpecies.Insect]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        const scoreTable = [0, 0, 10, 15, 20, 20];
        const firstFireflies = animals.find(animal => animal.identifier === AnimalIdentifier.Fireflies);

        // Only score first butterfly as set
        if (firstFireflies && firstFireflies.id !== id) {
            return 0;
        }

        return scoreTable[animals.filter(animal => animal.identifier === AnimalIdentifier.Fireflies).length];
    }
}
