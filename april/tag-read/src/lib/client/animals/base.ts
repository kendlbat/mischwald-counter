import { AnimalIdentifier, AnimalPosition, AnimalSpecies, CardType, TreeSpecies } from "../enums";


export abstract class AnimalBaseClass<P extends AnimalPosition, I extends AnimalIdentifier> implements AnimalBaseData<P, I> {
    type = CardType.Animal as CardType.Animal;
    abstract species: Set<AnimalSpecies>;
    abstract scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number;
    abstract identifier: I;
    abstract germanName: string;
    maxAnimalsPerTreeSide = 1;

    position: P;
    id: number;
    treeSpecies: TreeSpecies;
    constructor(id: number, position: P, treeSpecies: TreeSpecies) {
        this.id = id;
        this.position = position;
        this.treeSpecies = treeSpecies;
    }
}

export abstract class ButterflyBaseClass<I extends AnimalIdentifier> extends AnimalBaseClass<AnimalPosition.Above, I> {
    species = new Set([AnimalSpecies.Insect, AnimalSpecies.Butterfly]);

    scoringFunction = (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number => {
        const scoreTable = [0, 0, 3, 6, 12, 20, 35, 55, 80];
        const firstButterfly = animals.find(animal => animal.species.has(AnimalSpecies.Butterfly));

        // Only score first butterfly as set
        if (firstButterfly && firstButterfly.id !== id) {
            return 0;
        }

        return scoreTable[new Set(
            animals.filter(animal => animal.species.has(AnimalSpecies.Butterfly))
                .map(butterfly => butterfly.identifier)
        ).size];
    }
}