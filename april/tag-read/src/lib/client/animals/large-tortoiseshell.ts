import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass, ButterflyBaseClass } from "./base.js";

// Großer Fuchs
export class LargeTortoiseshell extends ButterflyBaseClass<AnimalIdentifier.LargeTortoiseshell> {
    identifier = AnimalIdentifier.LargeTortoiseshell as AnimalIdentifier.LargeTortoiseshell;
    germanName = "Großer Fuchs";
}
