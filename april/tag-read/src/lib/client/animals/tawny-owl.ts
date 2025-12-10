import { AnimalIdentifier, AnimalPosition, AnimalSpecies } from "../enums.ts";
import { AnimalBaseClass } from "./base.js";

// Waldkauz
export class TawnyOwl<P extends AnimalPosition.Above> extends AnimalBaseClass<P, AnimalIdentifier.TawnyOwl> {
    identifier = AnimalIdentifier.TawnyOwl as AnimalIdentifier.TawnyOwl;
    germanName = "Waldkauz";
    species = new Set([AnimalSpecies.Bird]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        return 5;
    }
}
