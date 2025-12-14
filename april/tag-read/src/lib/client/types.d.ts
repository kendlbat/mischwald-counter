interface HasId {
    id: number;
}

interface TreeBaseData extends PlayingCard<CardType.Tree> {
    species?: TreeSpecies;
    scoringFunction: (trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number) => number;
    germanName: string;
}

interface TreeInstanceData extends TreeBaseData, HasId {
    isShrub?: boolean;
}

interface PlayingCard<T extends CardType> {
    type: T;
}

interface SplitCardBaseData<D extends SplitCardDirection> extends PlayingCard<CardType.Animal> {
    direction: D;
    first: AnimalBaseData<D extends SplitCardDirection.Horizontal ? AnimalPosition.Left : AnimalPosition.Above, AnimalIdentifier>;
    second: AnimalBaseData<D extends SplitCardDirection.Horizontal ? AnimalPosition.Right : AnimalPosition.Below, AnimalIdentifier>;
}

interface AnimalBaseData<P extends AnimalPosition, I extends AnimalIdentifier> extends PlayingCard<CardType.Animal>, HasId {
    identifier: I;
    species: Set<AnimalSpecies>;
    position: P;
    treeSpecies: TreeSpecies;
    scoringFunction: (treeId: number, trees: TreeInstanceData[], animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[], id: number) => number;
    germanName: string;
    maxAnimalsPerTreeSide: number;
}

interface AnimalInstanceData<P extends AnimalPosition, I extends AnimalIdentifier> extends AnimalBaseData<P, I> {
    treeId?: number;
}

interface GameState {
    players: { [playerName: string]: { [tagId: number]: TreeInstanceData | AnimalInstanceData<AnimalPosition, AnimalIdentifier> & { treeMatchCoefficient: number } } },
    caveScores: { [playerName: string]: number }
};

interface SignedGameState extends GameState {
    _appId: string,
    version: number,
    signature: string,
    saveTime: string
};