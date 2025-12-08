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
import { Goshawk } from "./animals/goshawk";
import { Moss } from "./animals/moss";
import { GreatSpottedWoodpecker } from "./animals/great-spotted-woodpecker";
import { WoodAnt } from "./animals/wood-ant";
import { Chaffinch } from "./animals/chaffinch";
import { TawnyOwl } from "./animals/tawny-owl";
import { StagBeetle } from "./animals/stag-beetle";
import { SilverWashedFritillary } from "./animals/silver-washed-fritillary";
import { FireSalamander } from "./animals/fire-salamander";
import { PurpleEmperor } from "./animals/purple-emperor";
import { PondTurtle } from "./animals/pond-turtle";
import { CamberwellBeauty } from "./animals/camberwell-beauty";
import { LargeTortoiseshell } from "./animals/large-tortoiseshell";
import { Bullfinch } from "./animals/bullfinch";
import { TreeFrog } from "./animals/tree-frog";
import { CommonToad } from "./animals/common-toad";
import { EurasianJay } from "./animals/eurasian-jay";
import { TreeFerns } from "./animals/tree-ferns";
import { WildStrawberries } from "./animals/wild-strawberries";
import { Blackberries } from "./animals/blackberries";
import { Fireflies } from "./animals/fireflies";
import { Hedgehog } from "./animals/hedgehog";
import { PeacockButterfly } from "./animals/peacock-butterfly";
import { RedSquirrel } from "./animals/red-squirrel";
import { Chanterelle } from "./animals/chanterelle";
import { Mole } from "./animals/mole";
import { FlyAgaric } from "./animals/fly-agaric";
import { PennyBun } from "./animals/penny-bun";
import { ParasolMushroom } from "./animals/parasol-mushroom";

export function resolveTag(tagId: number): TreeInstanceData | AnimalBaseData<AnimalPosition, AnimalIdentifier> & HasId {
    const isSecondHalf = tagId >= 1000;
    const cardId = isSecondHalf ? tagId - 1000 : tagId;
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

    // ANIMALS BASE GAME - VERTICAL SPLIT
    70: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(70, AnimalPosition.Left, TreeSpecies.Linden),
        second: new EuropeanBadger(1070, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    71: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(71, AnimalPosition.Left, TreeSpecies.Oak),
        second: new GreaterHorseshoeBat(1071, AnimalPosition.Right, TreeSpecies.Linden)
    },

    72: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(72, AnimalPosition.Left, TreeSpecies.Fir),
        second: new RedFox(1072, AnimalPosition.Right, TreeSpecies.Oak)
    },

    73: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Raccoon(73, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new EuropeanHare(1073, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    74: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new WildBoar(74, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new EuropeanHare(1074, AnimalPosition.Right, TreeSpecies.Fir)
    },

    75: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BrownLongEaredBat(75, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new EuropeanHare(1075, AnimalPosition.Right, TreeSpecies.Linden)
    },

    76: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Raccoon(76, AnimalPosition.Left, TreeSpecies.Fir),
        second: new RoeDeer(1076, AnimalPosition.Right, TreeSpecies.Beech)
    },

    77: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BrownLongEaredBat(77, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new EuropeanBadger(1077, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    78: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BarbastelleBat(78, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new WildBoar(1078, AnimalPosition.Right, TreeSpecies.Oak)
    },

    79: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BrownBear(79, AnimalPosition.Left, TreeSpecies.Linden),
        second: new Raccoon(1079, AnimalPosition.Right, TreeSpecies.Fir)
    },

    80: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BeechMarten(80, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new BrownBear(1080, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    81: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedDeer(81, AnimalPosition.Left, TreeSpecies.Linden),
        second: new BrownBear(1081, AnimalPosition.Right, TreeSpecies.Beech)
    },

    82: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BarbastelleBat(82, AnimalPosition.Left, TreeSpecies.Beech),
        second: new BeechMarten(1082, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    83: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Lynx(83, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new EuropeanHare(1083, AnimalPosition.Right, TreeSpecies.Birch)
    },

    84: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new WildBoar(84, AnimalPosition.Left, TreeSpecies.Birch),
        second: new BeechMarten(1084, AnimalPosition.Right, TreeSpecies.Oak)
    },

    85: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanBadger(85, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new Gnat(1085, AnimalPosition.Right, TreeSpecies.Oak)
    },

    86: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedFox(86, AnimalPosition.Left, TreeSpecies.Linden),
        second: new VioletCarpenterBee(1086, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    87: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new WildBoar(87, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new RoeDeer(1087, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    88: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new FallowDeer(88, AnimalPosition.Left, TreeSpecies.Linden),
        second: new WildBoar(1088, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    89: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new FallowDeer(89, AnimalPosition.Left, TreeSpecies.Linden),
        second: new RoeDeer(1089, AnimalPosition.Right, TreeSpecies.Birch)
    },

    90: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedDeer(89, AnimalPosition.Left, TreeSpecies.Fir),
        second: new FallowDeer(1089, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    91: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new VioletCarpenterBee(91, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new Lynx(1091, AnimalPosition.Right, TreeSpecies.Beech)
    },

    92: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanFatDormouse(92, AnimalPosition.Left, TreeSpecies.Beech),
        second: new BarbastelleBat(1092, AnimalPosition.Right, TreeSpecies.Oak)
    },

    93: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new GreaterHorseshoeBat(93, AnimalPosition.Left, TreeSpecies.Beech),
        second: new EuropeanFatDormouse(1093, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    94: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedFox(94, AnimalPosition.Left, TreeSpecies.Linden),
        second: new Wolf(1094, AnimalPosition.Right, TreeSpecies.Fir)
    },

    95: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanFatDormouse(95, AnimalPosition.Left, TreeSpecies.Fir),
        second: new BrownLongEaredBat(1095, AnimalPosition.Right, TreeSpecies.Beech)
    },

    96: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BechsteinsBat(96, AnimalPosition.Left, TreeSpecies.Beech),
        second: new EuropeanFatDormouse(1096, AnimalPosition.Right, TreeSpecies.Oak)
    },

    97: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Gnat(97, AnimalPosition.Left, TreeSpecies.Birch),
        second: new VioletCarpenterBee(1097, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    98: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Wolf(98, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new Gnat(1098, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    99: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RoeDeer(99, AnimalPosition.Left, TreeSpecies.Linden),
        second: new Squeaker(1099, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    100: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BechsteinsBat(100, AnimalPosition.Left, TreeSpecies.Oak),
        second: new Wolf(1100, AnimalPosition.Right, TreeSpecies.Fir)
    },

    101: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RoeDeer(101, AnimalPosition.Left, TreeSpecies.Fir),
        second: new Lynx(1101, AnimalPosition.Right, TreeSpecies.Linden)
    },

    102: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new BeechMarten(102, AnimalPosition.Left, TreeSpecies.Beech),
        second: new BechsteinsBat(1102, AnimalPosition.Right, TreeSpecies.Birch)
    },

    103: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(103, AnimalPosition.Left, TreeSpecies.Beech),
        second: new RedDeer(1103, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    104: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Wolf(104, AnimalPosition.Left, TreeSpecies.Acorn),
        second: new GreaterHorseshoeBat(1104, AnimalPosition.Right, TreeSpecies.Linden)
    },

    105: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Squeaker(105, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new RedDeer(1105, AnimalPosition.Right, TreeSpecies.Oak)
    },

    106: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new RedFox(106, AnimalPosition.Left, TreeSpecies.Beech),
        second: new Squeaker(1106, AnimalPosition.Right, TreeSpecies.Oak)
    },

    107: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Lynx(107, AnimalPosition.Left, TreeSpecies.DouglasFir),
        second: new Raccoon(1107, AnimalPosition.Right, TreeSpecies.Birch)
    },

    108: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Squeaker(108, AnimalPosition.Left, TreeSpecies.Oak),
        second: new Lynx(1108, AnimalPosition.Right, TreeSpecies.Fir)
    },

    109: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(109, AnimalPosition.Left, TreeSpecies.Birch),
        second: new BeechMarten(1109, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    110: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new Lynx(110, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new RedFox(1110, AnimalPosition.Right, TreeSpecies.DouglasFir)
    },

    111: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanHare(111, AnimalPosition.Left, TreeSpecies.Birch),
        second: new RedDeer(1111, AnimalPosition.Right, TreeSpecies.Chestnut)
    },

    112: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new VioletCarpenterBee(112, AnimalPosition.Left, TreeSpecies.Fir),
        second: new EuropeanHare(1112, AnimalPosition.Right, TreeSpecies.Acorn)
    },

    113: {
        type: CardType.Animal,
        direction: SplitCardDirection.Vertical,
        first: new EuropeanBadger(113, AnimalPosition.Left, TreeSpecies.Chestnut),
        second: new FallowDeer(1113, AnimalPosition.Right, TreeSpecies.Birch)
    },

    // ANIMALS BASE GAME - HORIZONTAL SPLIT

    114: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Goshawk(114, AnimalPosition.Above, TreeSpecies.DouglasFir),
        second: new Moss(1114, AnimalPosition.Below, TreeSpecies.Linden)
    },

    115: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new GreatSpottedWoodpecker(115, AnimalPosition.Above, TreeSpecies.Linden),
        second: new WoodAnt(1115, AnimalPosition.Below, TreeSpecies.Birch)
    },

    116: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Chaffinch(116, AnimalPosition.Above, TreeSpecies.Birch),
        second: new WoodAnt(1116, AnimalPosition.Below, TreeSpecies.Beech)
    },

    117: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new TawnyOwl(117, AnimalPosition.Above, TreeSpecies.Beech),
        second: new StagBeetle(1117, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    118: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new SilverWashedFritillary(118, AnimalPosition.Above, TreeSpecies.Oak),
        second: new FireSalamander(1118, AnimalPosition.Below, TreeSpecies.Chestnut)
    },

    119: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PurpleEmperor(119, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new PondTurtle(1119, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    120: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new CamberwellBeauty(120, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new PondTurtle(1120, AnimalPosition.Below, TreeSpecies.Birch)
    },

    121: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new LargeTortoiseshell(121, AnimalPosition.Above, TreeSpecies.Fir),
        second: new FireSalamander(1121, AnimalPosition.Below, TreeSpecies.DouglasFir)
    },

    122: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Bullfinch(122, AnimalPosition.Above, TreeSpecies.DouglasFir),
        second: new TreeFrog(1122, AnimalPosition.Below, TreeSpecies.Linden)
    },

    123: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Chaffinch(123, AnimalPosition.Above, TreeSpecies.Acorn),
        second: new StagBeetle(1123, AnimalPosition.Below, TreeSpecies.Birch)
    },

    124: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Goshawk(124, AnimalPosition.Above, TreeSpecies.Fir),
        second: new WoodAnt(1124, AnimalPosition.Below, TreeSpecies.Beech)
    },

    125: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new GreatSpottedWoodpecker(125, AnimalPosition.Above, TreeSpecies.Linden),
        second: new CommonToad(1125, AnimalPosition.Below, TreeSpecies.Oak)
    },

    126: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new EurasianJay(126, AnimalPosition.Above, TreeSpecies.Birch),
        second: new TreeFerns(1126, AnimalPosition.Below, TreeSpecies.Chestnut)
    },

    127: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new TawnyOwl(127, AnimalPosition.Above, TreeSpecies.Beech),
        second: new WildStrawberries(1127, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    128: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PurpleEmperor(128, AnimalPosition.Above, TreeSpecies.Oak),
        second: new Blackberries(1128, AnimalPosition.Below, TreeSpecies.Fir)
    },

    129: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PurpleEmperor(129, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new Moss(1129, AnimalPosition.Below, TreeSpecies.DouglasFir)
    },

    130: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new CamberwellBeauty(130, AnimalPosition.Above, TreeSpecies.Acorn),
        second: new Fireflies(1130, AnimalPosition.Below, TreeSpecies.Linden)
    },

    131: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new LargeTortoiseshell(131, AnimalPosition.Above, TreeSpecies.Fir),
        second: new Blackberries(1131, AnimalPosition.Below, TreeSpecies.Birch)
    },

    132: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Bullfinch(132, AnimalPosition.Above, TreeSpecies.DouglasFir),
        second: new Hedgehog(1132, AnimalPosition.Below, TreeSpecies.Beech)
    },

    133: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PeacockButterfly(133, AnimalPosition.Above, TreeSpecies.Fir),
        second: new Hedgehog(1133, AnimalPosition.Below, TreeSpecies.Oak)
    },

    134: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new RedSquirrel(134, AnimalPosition.Above, TreeSpecies.DouglasFir),
        second: new CommonToad(1134, AnimalPosition.Below, TreeSpecies.Chestnut)
    },

    135: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new RedSquirrel(135, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new Fireflies(1135, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    136: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Chaffinch(136, AnimalPosition.Above, TreeSpecies.Beech),
        second: new CommonToad(1136, AnimalPosition.Below, TreeSpecies.Fir)
    },

    137: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new EurasianJay(137, AnimalPosition.Above, TreeSpecies.Birch),
        second: new Fireflies(1137, AnimalPosition.Below, TreeSpecies.DouglasFir)
    },

    138: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new SilverWashedFritillary(138, AnimalPosition.Above, TreeSpecies.Beech),
        second: new Moss(1138, AnimalPosition.Below, TreeSpecies.Linden)
    },

    139: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PeacockButterfly(139, AnimalPosition.Above, TreeSpecies.Oak),
        second: new Chanterelle(1139, AnimalPosition.Below, TreeSpecies.Fir)
    },

    140: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PeacockButterfly(140, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new Fireflies(1140, AnimalPosition.Below, TreeSpecies.Beech)
    },

    141: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new LargeTortoiseshell(141, AnimalPosition.Above, TreeSpecies.Acorn),
        second: new Mole(1141, AnimalPosition.Below, TreeSpecies.Oak)
    },

    142: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Goshawk(142, AnimalPosition.Above, TreeSpecies.Fir),
        second: new Hedgehog(1142, AnimalPosition.Below, TreeSpecies.Chestnut)
    },

    143: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new GreatSpottedWoodpecker(143, AnimalPosition.Above, TreeSpecies.DouglasFir),
        second: new WildStrawberries(1143, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    144: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new EurasianJay(144, AnimalPosition.Above, TreeSpecies.Acorn),
        second: new FlyAgaric(1144, AnimalPosition.Below, TreeSpecies.Fir)
    },

    145: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new TawnyOwl(145, AnimalPosition.Above, TreeSpecies.Birch),
        second: new PennyBun(1145, AnimalPosition.Below, TreeSpecies.DouglasFir)
    },

    146: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new RedSquirrel(146, AnimalPosition.Above, TreeSpecies.Beech),
        second: new FireSalamander(1146, AnimalPosition.Below, TreeSpecies.Linden)
    },

    147: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PurpleEmperor(147, AnimalPosition.Above, TreeSpecies.Birch),
        second: new TreeFrog(1147, AnimalPosition.Below, TreeSpecies.Oak)
    },

    148: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PeacockButterfly(148, AnimalPosition.Above, TreeSpecies.Linden),
        second: new CommonToad(1148, AnimalPosition.Below, TreeSpecies.Beech)
    },

    149: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new CamberwellBeauty(149, AnimalPosition.Above, TreeSpecies.Birch),
        second: new TreeFrog(1149, AnimalPosition.Below, TreeSpecies.Oak)
    },

    150: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Bullfinch(150, AnimalPosition.Above, TreeSpecies.DouglasFir),
        second: new ParasolMushroom(1150, AnimalPosition.Below, TreeSpecies.Chestnut)
    },

    151: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Goshawk(151, AnimalPosition.Above, TreeSpecies.Oak),
        second: new CommonToad(1151, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    152: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new EurasianJay(152, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new TreeFerns(1152, AnimalPosition.Below, TreeSpecies.Fir)
    },

    153: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new TawnyOwl(153, AnimalPosition.Above, TreeSpecies.Acorn),
        second: new CommonToad(1153, AnimalPosition.Below, TreeSpecies.DouglasFir)
    },

    154: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Bullfinch(154, AnimalPosition.Above, TreeSpecies.Fir),
        second: new TreeFerns(1154, AnimalPosition.Below, TreeSpecies.Linden)
    },

    155: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new RedSquirrel(155, AnimalPosition.Above, TreeSpecies.Oak),
        second: new WildStrawberries(1155, AnimalPosition.Below, TreeSpecies.Birch)
    },

    156: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new SilverWashedFritillary(156, AnimalPosition.Above, TreeSpecies.Oak),
        second: new Blackberries(1156, AnimalPosition.Below, TreeSpecies.Beech)
    },

    157: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new PurpleEmperor(157, AnimalPosition.Above, TreeSpecies.Linden),
        second: new FlyAgaric(1157, AnimalPosition.Below, TreeSpecies.Oak)
    },

    158: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new CamberwellBeauty(158, AnimalPosition.Above, TreeSpecies.Chestnut),
        second: new Chanterelle(1158, AnimalPosition.Below, TreeSpecies.Birch)
    },

    159: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new LargeTortoiseshell(159, AnimalPosition.Above, TreeSpecies.Beech),
        second: new Mole(1159, AnimalPosition.Below, TreeSpecies.Acorn)
    },

    160: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new Chaffinch(160, AnimalPosition.Above, TreeSpecies.Acorn),
        second: new ParasolMushroom(1160, AnimalPosition.Below, TreeSpecies.Fir)
    },

    161: {
        type: CardType.Animal,
        direction: SplitCardDirection.Horizontal,
        first: new GreatSpottedWoodpecker(161, AnimalPosition.Above, TreeSpecies.Linden),
        second: new PennyBun(1161, AnimalPosition.Below, TreeSpecies.DouglasFir)
    }
}
