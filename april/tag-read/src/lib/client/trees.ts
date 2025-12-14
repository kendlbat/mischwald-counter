import { CardType, TreeSpecies, AnimalPosition, AnimalIdentifier } from "./enums";

abstract class TreeBaseClass implements TreeBaseData, TreeInstanceData {
    type = CardType.Tree as CardType.Tree;
    abstract species?: TreeSpecies;
    abstract scoringFunction(trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number;
    abstract germanName: string;

    id: number;
    constructor(id: number) {
        this.id = id;
    }
}

// Special tree for scoring the Violet Carpenter Bee (Holzbiene)
export class TheGreatDecoyTree extends TreeBaseClass {
    constructor(species: TreeSpecies | undefined, id: number) {
        super(id);
        this.species = species;
    }

    species?: TreeSpecies;
    germanName = "<Platzhalterbaum>";

    scoringFunction = () => {
        return 0;
    };
}


export class Acorn extends TreeBaseClass {
    species = TreeSpecies.Acorn;
    germanName = "Ahorn";
    scoringFunction = (trees: TreeInstanceData[]) => {
        return trees.length;
    }
}

export class Birch extends TreeBaseClass {
    species = TreeSpecies.Birch;
    germanName = "Birke";
    scoringFunction = () => {
        return 1;
    }
}

export class Beech extends TreeBaseClass {
    species = TreeSpecies.Beech;
    germanName = "Buche";
    scoringFunction = (trees: TreeInstanceData[]) => {
        return (trees.filter(tree => tree.species === TreeSpecies.Beech).length) >= 4 ? 5 : 0;
    }
}

export class DouglasFir extends TreeBaseClass {
    species = TreeSpecies.DouglasFir;
    germanName = "Douglasie";
    scoringFunction = () => {
        return 5;
    }
}

export class Oak extends TreeBaseClass {
    species = TreeSpecies.Oak;
    germanName = "Eiche";
    scoringFunction = (trees: TreeInstanceData[]) => {
        return new Set(trees.map(tree => tree.species)).size >= 8 ? 10 : 0;
    }
}

export class Chestnut extends TreeBaseClass {
    species = TreeSpecies.Chestnut;
    germanName = "Kastanie";
    scoringFunction = (trees: TreeInstanceData[], _: any, id: number) => {
        const firstChestnut = trees.find(tree => tree.species === TreeSpecies.Chestnut);
        // Only return score if this is the first chestnut in the list
        if (firstChestnut && firstChestnut.id !== id) {
            return 0;
        }

        return Math.pow(Math.min(7, trees.filter(tree => tree.species === TreeSpecies.Chestnut).length), 2);
    }
}

export class Linden extends TreeBaseClass {
    species = TreeSpecies.Linden;
    germanName = "Linde";
    scoringFunction = (trees: TreeInstanceData[]) => {
        return 1;
    }
}

export class Fir extends TreeBaseClass {
    species = TreeSpecies.Fir;
    germanName = "Tanne";
    scoringFunction = (trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number) => {
        return animals.filter(animal => animal.treeId === id).length * 2;
    }
}

// TODO: Holzbiene & Meiste Linden