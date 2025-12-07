import * as TreeClass from "./trees";
import { BarbastelleBat } from "./animals/barbastelle-bat";
import { EuropeanHare } from "./animals/european-hare";
import { EuropeanBadger } from "./animals/european-badger";
import { GreaterHorseshoeBat } from "./animals/greater-horseshoe-bat";
import { RedFox } from "./animals/red-fox";
import { Raccoon } from "./animals/raccoon";
import { WildBoar } from "./animals/wild-boar";
import { BrownLongEaredBat } from "./animals/brown-long-eared-bat";
import { RoeDeer } from "./animals/roe-deer";
import { BrownBear } from "./animals/brown-bear";
import { BeechMarten } from "./animals/beech-marten";
import { RedDeer } from "./animals/red-deer";
import { Lynx } from "./animals/lynx";
import { Gnat } from "./animals/gnat";
import { VioletCarpenterBee } from "./animals/violet-carpenter-bee";
import { FallowDeer } from "./animals/fallow-deer";
import { EuropeanFatDormouse } from "./animals/european-fat-dormouse";
import { Wolf } from "./animals/wolf";
import { BechsteinsBat } from "./animals/bechsteins-bat";
import { Squeaker } from "./animals/squeaker";
import { CardType, SplitCardDirection, AnimalPosition, TreeSpecies, AnimalIdentifier } from "./enums";

export function resolveTag(tagId: number): TreeInstanceData | AnimalBaseData<AnimalPosition, AnimalIdentifier> & HasId {
    const isSecondHalf = tagId >= 10000;
    const cardId = isSecondHalf ? tagId - 10000 : tagId;
    const card = cards[cardId];
    if (!card) throw new Error(`Card with ID ${cardId} not found`);
    if (card.type === CardType.Animal) {
        if (isSecondHalf) {
            return (card as SplitCardBaseData<any>).second as AnimalBaseData<AnimalPosition, AnimalIdentifier>;
        } else {
            return (card as SplitCardBaseData<any>).first as AnimalBaseData<AnimalPosition, AnimalIdentifier> & HasId;
        }
    } else {
        console.log(card);
        return card as TreeInstanceData;
    }
}

export const cards: { [key: number]: TreeInstanceData | SplitCardBaseData<any> } = {
    // TREES BASE GAME
    1: new TreeClass.Linden(1),
    2: new TreeClass.Linden(2),
    3: new TreeClass.Linden(3),
    4: new TreeClass.Linden(4),
    5: new TreeClass.Linden(5),
    6: new TreeClass.Linden(6),
    7: new TreeClass.Linden(7),
    8: new TreeClass.Linden(8),
    9: new TreeClass.Linden(9),
    10: new TreeClass.Oak(10),
    11: new TreeClass.Oak(11),
    12: new TreeClass.Oak(12),
    13: new TreeClass.Oak(13),
    14: new TreeClass.Oak(14),
    15: new TreeClass.Oak(15),
    16: new TreeClass.Oak(16),
    17: new TreeClass.Fir(17),
    18: new TreeClass.Fir(18),
    19: new TreeClass.Fir(19),
    20: new TreeClass.Fir(20),
    21: new TreeClass.Fir(21),
    22: new TreeClass.Fir(22),
    23: new TreeClass.Birch(23),
    24: new TreeClass.Birch(24),
    25: new TreeClass.Birch(25),
    26: new TreeClass.Birch(26),
    27: new TreeClass.Birch(27),
    28: new TreeClass.Birch(28),
    29: new TreeClass.Birch(29),
    30: new TreeClass.Birch(30),
    31: new TreeClass.Birch(31),
    32: new TreeClass.Birch(32),
    33: new TreeClass.Beech(33),
    34: new TreeClass.Beech(34),
    35: new TreeClass.Beech(35),
    36: new TreeClass.Beech(36),
    37: new TreeClass.Beech(37),
    38: new TreeClass.Beech(38),
    39: new TreeClass.Beech(39),
    40: new TreeClass.Beech(40),
    41: new TreeClass.Beech(41),
    42: new TreeClass.Beech(42),
    43: new TreeClass.Acorn(43),
    44: new TreeClass.Acorn(44),
    45: new TreeClass.Acorn(45),
    46: new TreeClass.Acorn(46),
    47: new TreeClass.Acorn(47),
    48: new TreeClass.Acorn(48),
    49: new TreeClass.DouglasFir(49),
    50: new TreeClass.DouglasFir(50),
    51: new TreeClass.DouglasFir(51),
    52: new TreeClass.DouglasFir(52),
    53: new TreeClass.DouglasFir(53),
    54: new TreeClass.DouglasFir(54),
    55: new TreeClass.DouglasFir(55),
    56: new TreeClass.Chestnut(56),
    57: new TreeClass.Chestnut(57),
    58: new TreeClass.Chestnut(58),
    59: new TreeClass.Chestnut(59),
    60: new TreeClass.Chestnut(60),
    61: new TreeClass.Chestnut(61),
    62: new TreeClass.Chestnut(62),
    63: new TreeClass.Chestnut(63),
    64: new TreeClass.Chestnut(64),
    65: new TreeClass.Chestnut(65),
    66: new TreeClass.Chestnut(66),

    // ANIMALS BASE GAME
    70: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(70, AnimalPosition.Left, TreeSpecies.Linden),
        second: new EuropeanBadger(10070, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    71: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(71, AnimalPosition.Left, TreeSpecies.Oak),
        second: new GreaterHorseshoeBat(10071, AnimalPosition.Right, TreeSpecies.Linden)
    },

    72: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(72, AnimalPosition.Left, TreeSpecies.Fir),
        second: new RedFox(10072, AnimalPosition.Right, TreeSpecies.Oak)
    },

    73: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Raccoon(73, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new EuropeanHare(10073, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    74: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new WildBoar(74, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new EuropeanHare(10074, AnimalPosition.Right, TreeSpecies.Fir)
    },

    75: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BrownLongEaredBat(75, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new EuropeanHare(10075, AnimalPosition.Right, TreeSpecies.Linden)
    },

    76: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Raccoon(76, AnimalPosition.Left, TreeSpecies.Fir),
        second: new RoeDeer(10076, AnimalPosition.Right, TreeSpecies.Beech)
    },

    77: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BrownLongEaredBat(77, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new EuropeanBadger(10077, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    78: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BarbastelleBat(78, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new WildBoar(10078, AnimalPosition.Right, TreeSpecies.Oak)
    },

    79: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BrownBear(79, AnimalPosition.Left, TreeSpecies.Linden),
        second: new Raccoon(10079, AnimalPosition.Right, TreeSpecies.Fir)
    },

    80: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BeechMarten(80, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new BrownBear(10080, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    81: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedDeer(81, AnimalPosition.Left, TreeSpecies.Linden),
        second: new BrownBear(10081, AnimalPosition.Right, TreeSpecies.Beech)
    },

    82: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BarbastelleBat(82, AnimalPosition.Left, TreeSpecies.Beech),
        second: new BeechMarten(10082, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    83: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Lynx(83, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new EuropeanHare(10083, AnimalPosition.Right, TreeSpecies.Birch)
    },

    84: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new WildBoar(84, AnimalPosition.Left, TreeSpecies.Birch),
        second: new BeechMarten(10084, AnimalPosition.Right, TreeSpecies.Oak)
    },

    85: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanBadger(85, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new Gnat(10085, AnimalPosition.Right, TreeSpecies.Oak)
    },

    86: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedFox(86, AnimalPosition.Left, TreeSpecies.Linden),
        second: new VioletCarpenterBee(10086, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    87: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new WildBoar(87, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new RoeDeer(10087, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    88: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new FallowDeer(88, AnimalPosition.Left, TreeSpecies.Linden),
        second: new WildBoar(10088, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    89: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new FallowDeer(89, AnimalPosition.Left, TreeSpecies.Linden),
        second: new RoeDeer(10089, AnimalPosition.Right, TreeSpecies.Birch)
    },

    90: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedDeer(89, AnimalPosition.Left, TreeSpecies.Fir),
        second: new FallowDeer(10089, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    91: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new VioletCarpenterBee(91, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new Lynx(10091, AnimalPosition.Right, TreeSpecies.Beech)
    },

    92: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanFatDormouse(92, AnimalPosition.Left, TreeSpecies.Beech),
        second: new BarbastelleBat(10092, AnimalPosition.Right, TreeSpecies.Oak)
    },

    93: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new GreaterHorseshoeBat(93, AnimalPosition.Left, TreeSpecies.Beech),
        second: new EuropeanFatDormouse(10093, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    94: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedFox(94, AnimalPosition.Left, TreeSpecies.Linden),
        second: new Wolf(10094, AnimalPosition.Right, TreeSpecies.Fir)
    },

    95: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanFatDormouse(95, AnimalPosition.Left, TreeSpecies.Fir),
        second: new BrownLongEaredBat(10095, AnimalPosition.Right, TreeSpecies.Beech)
    },

    96: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BechsteinsBat(96, AnimalPosition.Left, TreeSpecies.Beech),
        second: new EuropeanFatDormouse(10096, AnimalPosition.Right, TreeSpecies.Oak)
    },

    97: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Gnat(97, AnimalPosition.Left, TreeSpecies.Birch),
        second: new VioletCarpenterBee(10097, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    98: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Wolf(98, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new Gnat(10098, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    99: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RoeDeer(99, AnimalPosition.Left, TreeSpecies.Linden),
        second: new Squeaker(10099, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    100: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BechsteinsBat(100, AnimalPosition.Left, TreeSpecies.Oak),
        second: new Wolf(10100, AnimalPosition.Right, TreeSpecies.Fir)
    },

    101: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RoeDeer(101, AnimalPosition.Left, TreeSpecies.Fir),
        second: new Lynx(10101, AnimalPosition.Right, TreeSpecies.Linden)
    },

    102: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BeechMarten(102, AnimalPosition.Left, TreeSpecies.Beech),
        second: new BechsteinsBat(10102, AnimalPosition.Right, TreeSpecies.Birch)
    },

    103: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(103, AnimalPosition.Left, TreeSpecies.Beech),
        second: new RedDeer(10103, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    104: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Wolf(104, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new GreaterHorseshoeBat(10104, AnimalPosition.Right, TreeSpecies.Linden)
    },

    105: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Squeaker(105, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new RedDeer(10105, AnimalPosition.Right, TreeSpecies.Oak)
    },

    106: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedFox(106, AnimalPosition.Left, TreeSpecies.Beech),
        second: new Squeaker(10106, AnimalPosition.Right, TreeSpecies.Oak)
    },

    107: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Lynx(107, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new Raccoon(10107, AnimalPosition.Right, TreeSpecies.Birch)
    },

    108: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Squeaker(108, AnimalPosition.Left, TreeSpecies.Oak),
        second: new Lynx(10108, AnimalPosition.Right, TreeSpecies.Fir)
    },

    109: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(109, AnimalPosition.Left, TreeSpecies.Birch),
        second: new BeechMarten(10109, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    110: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Lynx(110, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new RedFox(10110, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    111: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(111, AnimalPosition.Left, TreeSpecies.Birch),
        second: new RedDeer(10111, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    112: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new VioletCarpenterBee(112, AnimalPosition.Left, TreeSpecies.Fir),
        second: new EuropeanHare(10112, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    113: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanBadger(113, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new FallowDeer(10113, AnimalPosition.Right, TreeSpecies.Birch)
    },



    // TODO: Add horizontal split animals


}
