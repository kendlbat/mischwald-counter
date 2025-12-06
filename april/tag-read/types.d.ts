export enum AnimalSpecies {
    /* "amphibian"
    | "tree" // this is somewhat weird
    | "bat"
    | "deer"
    | "insect"
    | "hooved"
    | "plant"
    | "mammal"
    | "fungus"
    | "butterfly"
    | "bird" */

    Amphibian = "amphibian",
    Tree = "tree",
    Bat = "bat",
    Deer = "deer",
    Insect = "insect",
    Hooved = "hooved",
    Plant = "plant",
    Mammal = "mammal",
    Fungus = "fungus",
    Butterfly = "butterfly",
    Bird = "bird"
}

export enum AnimalIdentifier {
    BarbastelleBat = "barbastelle-bat",
    BechsteinsBat = "bechsteins-bat",
    BeechMarten = "beech-marten",
    BrownBear = "brown-bear",
    BrownLongEaredBat = "brown-long-eared-bat",
    EuropeanBadger = "european-badger",
    EuropeanFatDormouse = "european-fat-dormouse",
    EuropeanHare = "european-hare",
    FallowDeer = "fallow-deer",
    Gnat = "gnat",
    GreaterHorseshoeBat = "greater-horseshoe-bat",
    Lynx = "lynx",
    Squeaker = "squeaker",
    Raccoon = "raccoon",
    RedDeer = "red-deer",
    RedFox = "red-fox",
    RoeDeer = "roe-deer",
    VioletCarpenterBee = "violet-carpenter-bee",
    WildBoar = "wild-boar",
    Wolf = "wolf",
}

export enum TreeSpecies {
    Acorn = "acorn", // Ahorn
    Birch = "birch", // Birke
    Beech = "beech", // Buche
    DouglasFir = "douglas-fir", // Douglasie
    Oak = "oak", // Eiche
    Chestnut = "chestnut", // Kastanie
    Linden = "linden", // Linde
    Fir = "fir" // Tanne
}

export enum CardType {
    Tree = "tree",
    Animal = "animal"
}

export enum AnimalPosition {
    Left = "left",
    Right = "right",
    Above = "above",
    Below = "below"
}

export enum SplitCardDirection {
    Horizontal = "horizontal",
    Vertical = "vertical"
}

interface HasId {
    id: number;
}

interface TreeBaseData extends PlayingCard<CardType.Tree> {
    species: TreeSpecies;
    scoringFunction: (trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number) => number;
}

interface TreeInstanceData extends TreeBaseData, HasId { }

interface PlayingCard<T extends CardType> {
    type: T;
}

interface SplitCardBaseData<D extends SplitCardDirection> extends PlayingCard<CardType.Animal> {
    direction: D;
    first: AnimalBaseData<D extends SplitCardDirection.Horizontal ? AnimalPosition.Left : AnimalPosition.Above, AnimalIdentifier>;
    second: AnimalBaseData<D extends SplitCardDirection.Horizontal ? AnimalPosition.Right : AnimalPosition.Below, AnimalIdentifier>;
}

interface AnimalBaseData<P extends AnimalPosition, I extends AnimalIdentifier> {
    identifier: I;
    species: Set<AnimalSpecies>;
    position: P;
    scoringFunction: (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number) => number;
}

interface AnimalInstanceData<P extends AnimalPosition, I extends AnimalIdentifier> extends AnimalBaseData<P, I>, HasId {
    treeSpecies: TreeSpecies;
    treeId: number;
}