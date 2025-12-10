import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass, ButterflyBaseClass } from "./base.js";

// Tagpfauenauge
export class PeacockButterfly extends ButterflyBaseClass<AnimalIdentifier.PeacockButterfly> {
    identifier = AnimalIdentifier.PeacockButterfly as AnimalIdentifier.PeacockButterfly;
    germanName = "Tagpfauenauge";
}
