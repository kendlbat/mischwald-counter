import { AnimalBaseData, AnimalIdentifier, AnimalInstanceData, AnimalPosition, AnimalSpecies, CardType, TreeInstanceData, TreeSpecies } from "../types";

export abstract class AnimalBaseClass<P extends AnimalPosition, I extends AnimalIdentifier> implements AnimalBaseData<I> {
    type = CardType.Animal as CardType.Animal;
    abstract species: Set<AnimalSpecies>;
    abstract scoringFunction(treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number): number;
    abstract identifier: I;

    position: P;
    id: number;
    treeSpecies: TreeSpecies;
    constructor(id: number, position: P, treeSpecies: TreeSpecies) {
        this.id = id;
        this.position = position;
        this.treeSpecies = treeSpecies;
    }
}