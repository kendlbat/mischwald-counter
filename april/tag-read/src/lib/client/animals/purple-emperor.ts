import { AnimalIdentifier, AnimalPosition, AnimalSpecies, TreeSpecies } from "../enums.ts";
import { AnimalBaseClass, ButterflyBaseClass } from "./base.js";

// Schillerfalter
export class PurpleEmperor extends ButterflyBaseClass<AnimalIdentifier.PurpleEmperor> {
    identifier = AnimalIdentifier.PurpleEmperor as AnimalIdentifier.PurpleEmperor;
    germanName = "Schillerfalter";
}
