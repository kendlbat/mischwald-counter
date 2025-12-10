import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass, ButterflyBaseClass } from "./base.js";

// Trauermantel
export class CamberwellBeauty extends ButterflyBaseClass<AnimalIdentifier.CamberwellBeauty> {
    identifier = AnimalIdentifier.CamberwellBeauty as AnimalIdentifier.CamberwellBeauty;
    germanName = "Trauermantel";
}
