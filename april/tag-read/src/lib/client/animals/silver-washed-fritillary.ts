import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass, ButterflyBaseClass } from "./base.js";

// Kaisermantel
export class SilverWashedFritillary extends ButterflyBaseClass<AnimalIdentifier.SilverWashedFritillary> {
    identifier = AnimalIdentifier.SilverWashedFritillary as AnimalIdentifier.SilverWashedFritillary;
    germanName = "Kaisermantel";
}
