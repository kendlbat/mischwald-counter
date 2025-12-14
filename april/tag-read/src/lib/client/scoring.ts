import type { resolveTag } from "./cards";
import { CardType, AnimalPosition, AnimalIdentifier, TreeSpecies } from "./enums";
import { stores } from "./stores";
import { TheGreatDecoyTree } from "./trees";
import { scheduleGameStateSave } from "./persistence";

type PlayerScoreData = {
    treeScore: number;
    animalsVerticalSplitScore: number;
    animalsHorizontalSplitScore: number;
    caveScore: number;
    trees: TreeInstanceData[];
    animals: AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];
};

type ScoresByPlayer = Record<string, PlayerScoreData>;

export async function computeAndRenderWoods(state: GameState) {
    const crossWoodData: {
        mostLindens: {
            player: string | undefined;
            count: number;
        },
        mostTrees: {
            player: string | undefined;
            count: number;
        }
    } = {
        mostLindens: {
            player: undefined,
            count: 0
        },
        mostTrees: {
            player: undefined,
            count: 0
        }
    };

    const scores: ScoresByPlayer = {};

    const woodDisplay = document.getElementById("wood-display-container");
    if (woodDisplay) {
        woodDisplay.replaceChildren();
    }

    for (const [player, cards] of Object.entries(state.players)) {

        console.log("Computing wood for player:", player);
        console.log("Current cards:", cards);

        const allTrees = Object.values(cards).filter(card => card.type === CardType.Tree) as TreeInstanceData[];
        const rawTrees = allTrees.filter(tree => !tree.isShrub);

        const animals = Object.values(cards).filter(card => card.type === CardType.Animal) as AnimalInstanceData<AnimalPosition, AnimalIdentifier>[];
        const decoyTrees = Object.values(animals)
            .filter(animal => animal.identifier === AnimalIdentifier.VioletCarpenterBee)
            .map(bee => new TheGreatDecoyTree(rawTrees.find(tree => tree.id === bee.treeId)?.species, 10000 + bee.id));
        const scoringTrees = [...rawTrees, ...decoyTrees];
        const animalsVerticalSplit = animals.filter(animal => new Set([AnimalPosition.Left, AnimalPosition.Right]).has(animal.position));
        const animalsHorizontalSplit = animals.filter(animal => new Set([AnimalPosition.Above, AnimalPosition.Below]).has(animal.position));

        const treeScore = scoringTrees.reduce((sum, tree) => sum + tree.scoringFunction(scoringTrees, animals, tree.id), 0);
        const scoreableAnimals = (list: typeof animals) => list.reduce((sum, animal) => {
            if (animal.treeId == null) {
                return sum;
            }
            const tree = rawTrees.find(entry => entry.id === animal.treeId);
            if (!tree || tree.isShrub) {
                return sum;
            }
            return sum + animal.scoringFunction(animal.treeId, scoringTrees, animals, animal.id);
        }, 0);
        const animalsVerticalSplitScore = scoreableAnimals(animalsVerticalSplit);
        const animalsHorizontalSplitScore = scoreableAnimals(animalsHorizontalSplit);

        const lindenCount = rawTrees.filter(tree => tree.species === TreeSpecies.Linden).length;
        if (lindenCount > crossWoodData.mostLindens.count) {
            crossWoodData.mostLindens.count = lindenCount;
            crossWoodData.mostLindens.player = player;
        }

        const treeCount = rawTrees.length;
        if (treeCount > crossWoodData.mostTrees.count) {
            crossWoodData.mostTrees.count = treeCount;
            crossWoodData.mostTrees.player = player;
        }

        // console.log("Current wood: ", cards);

        scores[player] = {
            treeScore,
            animalsVerticalSplitScore,
            animalsHorizontalSplitScore,
            caveScore: state.caveScores[player] || 0,
            trees: rawTrees,
            animals
        };

        if (woodDisplay) {
            drawWood(woodDisplay, player, cards);
        }
    }

    const lindenLeader = crossWoodData.mostLindens.player;
    if (lindenLeader && scores[lindenLeader]) {
        scores[lindenLeader].treeScore += scores[lindenLeader].trees.filter(tree => tree.species === TreeSpecies.Linden).length * 2;
    }

    const treeLeader = crossWoodData.mostTrees.player;
    if (treeLeader && scores[treeLeader]) {
        scores[treeLeader].treeScore += scores[treeLeader].animals.filter(animal => animal.identifier === AnimalIdentifier.GreatSpottedWoodpecker).length * 10;
    }

    // console.log("Final Scores: ", scores);

    const scoreboardRoot = document.getElementById("scoreboard-container");
    if (scoreboardRoot) {
        scoreboardRoot.replaceChildren();
        renderScoreboard(scoreboardRoot, scores, crossWoodData);
    }

}

type SlotKey = "left" | "right" | "above" | "below";

type AnimalSlotEntry = {
    tagId: number;
    card: AnimalInstanceData<AnimalPosition, AnimalIdentifier>;
};

const bilingualLabel = (english: string, german: string) => `${english} / ${german}`;

type TreeGroup = {
    treeTagId: number;
    tree: TreeInstanceData;
    slots: Record<SlotKey, AnimalSlotEntry[]>;
};

const SLOT_LABELS: Record<SlotKey, string> = {
    above: bilingualLabel("Above", "Oben"),
    below: bilingualLabel("Below", "Unten"),
    left: bilingualLabel("Left", "Links"),
    right: bilingualLabel("Right", "Rechts")
};

function drawWood(
    root: HTMLElement,
    player: string,
    cards: { [tagId: number]: ReturnType<typeof resolveTag> }
) {
    const playerSection = document.createElement("section");
    playerSection.className = "wood-player";

    const header = document.createElement("header");
    header.className = "wood-player-header";

    const titleWrap = document.createElement("div");
    titleWrap.className = "wood-player-title";

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = bilingualLabel("Wood", "Wald");

    const title = document.createElement("h3");
    title.className = "section-title";
    title.textContent = player;

    titleWrap.append(eyebrow, title);

    const pill = document.createElement("span");
    pill.className = "player-pill";
    const treeCount = Object.values(cards)
        .filter(card => card.type === CardType.Tree)
        .filter(card => !(card as TreeInstanceData).isShrub).length;
    const animalCount = Object.values(cards).filter(card => card.type === CardType.Animal).length;
    pill.textContent = `${treeCount} tree${treeCount === 1 ? "" : "s"} • ${animalCount} animal${animalCount === 1 ? "" : "s"}`;

    header.append(titleWrap, pill);
    playerSection.append(header);

    const treeGroups = buildWoodViewModel(cards);

    if (treeGroups.length > 0) {
        const grid = document.createElement("div");
        grid.className = "tree-grid";
        treeGroups.forEach(group => grid.append(createTreeTile(player, group)));
        playerSection.append(grid);
    } else {
        const emptyState = document.createElement("p");
        emptyState.className = "wood-empty";
        emptyState.textContent = bilingualLabel(
            "No trees detected for this wood yet.",
            "Noch keine Bäume für diesen Wald erkannt."
        );
        playerSection.append(emptyState);
    }


    root.append(playerSection);
}

const buildWoodViewModel = (cards: { [tagId: number]: ReturnType<typeof resolveTag> }) => {
    const treeMap = new Map<number, TreeGroup>();

    Object.entries(cards).forEach(([tagId, card]) => {
        if (card.type !== CardType.Tree) {
            return;
        }
        const tree = card as TreeInstanceData;
        treeMap.set(tree.id, {
            treeTagId: Number(tagId),
            tree,
            slots: createEmptySlots()
        });
    });

    Object.entries(cards).forEach(([tagId, card]) => {
        if (card.type !== CardType.Animal) {
            return;
        }
        const animal = card as AnimalInstanceData<AnimalPosition, AnimalIdentifier>;
        const targetGroup = animal.treeId != null ? treeMap.get(animal.treeId) : undefined;
        const slotEntry: AnimalSlotEntry = { tagId: Number(tagId), card: animal };

        if (targetGroup) {
            const slotKey = animal.position as SlotKey;
            targetGroup.slots[slotKey]?.push(slotEntry);
        } else {
            console.warn("Animal detected without associated tree", animal);
        }
    });

    const treeGroups = Array.from(treeMap.values()).sort((a, b) => a.treeTagId - b.treeTagId);
    return treeGroups;
};

const createEmptySlots = (): Record<SlotKey, AnimalSlotEntry[]> => ({
    left: [],
    right: [],
    above: [],
    below: []
});

const createTreeTile = (player: string, group: TreeGroup) => {
    const tile = document.createElement("article");
    tile.className = "tree-tile";

    const header = document.createElement("header");
    header.className = "tree-tile-header";

    const titleStack = document.createElement("div");
    titleStack.className = "tree-title-stack";

    const speciesLabel = formatTreeSpeciesLabel(group.tree.species);

    const title = document.createElement("h4");
    title.className = "tree-title";
    title.textContent = speciesLabel.english;

    const titleGerman = document.createElement("span");
    titleGerman.className = "tree-title-german";
    titleGerman.textContent = speciesLabel.german;

    titleStack.append(title, titleGerman);

    const tagBadge = document.createElement("span");
    tagBadge.className = "tree-tag";
    if (group.tree.isShrub) {
        tagBadge.textContent = bilingualLabel("Shrub (no tag)", "Strauch (ohne Tag)");
    } else {
        tagBadge.textContent = `Tag #${group.treeTagId}`;
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "tree-remove-button";
    removeBtn.textContent = group.tree.isShrub
        ? "Remove shrub / Strauch entfernen"
        : "Remove tree / Baum entfernen";
    removeBtn.addEventListener("click", () => removeCard(player, group.treeTagId));

    header.append(titleStack, tagBadge, removeBtn);

    const grid = document.createElement("div");
    grid.className = "tree-slot-grid";

    grid.append(
        createSlotElement(player, "above", group.slots.above),
        createSlotElement(player, "left", group.slots.left),
        createTreeCore(group.tree),
        createSlotElement(player, "right", group.slots.right),
        createSlotElement(player, "below", group.slots.below)
    );

    tile.append(header, grid);
    return tile;
};

const createTreeCore = (tree: TreeInstanceData) => {
    const center = document.createElement("div");
    center.className = "tree-slot tree-slot--center";

    const label = formatTreeSpeciesLabel(tree.species);

    const species = document.createElement("div");
    species.className = "tree-core-title";

    const englishLine = document.createElement("span");
    englishLine.textContent = label.english;

    const germanLine = document.createElement("span");
    germanLine.className = "tree-core-title-secondary";
    germanLine.textContent = label.german;

    species.append(englishLine, germanLine);

    const subtitle = document.createElement("span");
    subtitle.className = "tree-core-subtitle";
    subtitle.textContent = tree.isShrub ? bilingualLabel("Shrub", "Strauch") : bilingualLabel("Tree", "Baum");

    center.append(species, subtitle);
    return center;
};

const createSlotElement = (player: string, slot: SlotKey, entries: AnimalSlotEntry[]) => {
    const slotEl = document.createElement("div");
    slotEl.className = `tree-slot tree-slot--${slot}`;

    const label = document.createElement("p");
    label.className = "slot-label";
    label.textContent = SLOT_LABELS[slot];

    const stack = document.createElement("div");
    stack.className = "slot-stack";

    if (entries.length === 0) {
        const empty = document.createElement("p");
        empty.className = "slot-empty";
        empty.textContent = bilingualLabel("No cards", "Keine Karten");
        stack.append(empty);
    } else {
        entries
            .sort((a, b) => a.tagId - b.tagId)
            .forEach(entry => stack.append(createAnimalChip(player, entry, slot)));
    }

    slotEl.append(label, stack);
    return slotEl;
};

const createAnimalChip = (player: string, entry: AnimalSlotEntry, slot?: SlotKey) => {
    const chip = document.createElement("div");
    chip.className = `animal-chip${slot ? ` animal-chip--${slot}` : ""}`;

    const topRow = document.createElement("div");
    topRow.className = "animal-chip-header";

    const nameStack = document.createElement("div");
    nameStack.className = "animal-chip-name-stack";

    const name = document.createElement("span");
    name.className = "animal-chip-name";
    name.textContent = formatLabel(entry.card.identifier);

    const germanName = document.createElement("span");
    germanName.className = "animal-chip-german";
    germanName.textContent = entry.card.germanName;

    nameStack.append(name, germanName);

    topRow.append(nameStack);

    const meta = document.createElement("div");
    meta.className = "animal-chip-meta";

    const tagInfo = document.createElement("span");
    tagInfo.textContent = `Tag #${entry.tagId}`;

    const speciesInfo = document.createElement("span");
    speciesInfo.className = "animal-chip-species";
    speciesInfo.textContent = formatTreeSpeciesInline(entry.card.treeSpecies);

    meta.append(tagInfo, speciesInfo);

    const actions = document.createElement("div");
    actions.className = "animal-chip-actions";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "animal-chip-remove";
    const removeLabelEnglish = `Remove ${formatLabel(entry.card.identifier)}`;
    const removeLabelGerman = `Entferne ${entry.card.germanName}`;
    removeBtn.setAttribute("aria-label", bilingualLabel(removeLabelEnglish, removeLabelGerman));
    removeBtn.innerHTML = "&times;";
    removeBtn.addEventListener("click", () => removeCard(player, entry.tagId));

    actions.append(removeBtn);

    const contentColumn = document.createElement("div");
    contentColumn.className = "animal-chip-content";
    contentColumn.append(topRow, meta);

    const chipRow = document.createElement("div");
    chipRow.className = "animal-chip-row";
    chipRow.append(contentColumn, actions);

    chip.append(chipRow);
    return chip;
};

type ScoreboardEntry = {
    player: string;
    total: number;
    breakdown: { label: string; value: number }[];
    badges: string[];
};

const renderScoreboard = (
    root: HTMLElement,
    scores: ScoresByPlayer,
    crossWoodData: {
        mostLindens: { player: string | undefined; count: number };
        mostTrees: { player: string | undefined; count: number };
    }
) => {
    const entries: ScoreboardEntry[] = Object.entries(scores).map(([player, score]) => ({
        player,
        total: score.treeScore + score.animalsVerticalSplitScore + score.animalsHorizontalSplitScore + score.caveScore,
        breakdown: [
            { label: bilingualLabel("Trees", "Bäume"), value: score.treeScore },
            { label: bilingualLabel("Left/Right animals", "Horizontale Tiere"), value: score.animalsVerticalSplitScore },
            { label: bilingualLabel("Above/Below animals", "Vertikale Tiere"), value: score.animalsHorizontalSplitScore },
            { label: bilingualLabel("Cave", "Höhle"), value: score.caveScore }
        ],
        badges: [
            ...(player === crossWoodData.mostLindens.player ? [bilingualLabel("Most Lindens", "Meiste Linden")] : []),
            ...(player === crossWoodData.mostTrees.player ? [bilingualLabel("Most Trees", "Die meisten Bäume")] : [])
        ]
    }));

    if (entries.length === 0) {
        const empty = document.createElement("p");
        empty.className = "scoreboard-empty";
        empty.textContent = bilingualLabel(
            "No scores yet; capture some cards to populate the board.",
            "Noch keine Wertung; erfasse Karten, um das Board zu füllen."
        );
        root.append(empty);
        return;
    }

    entries.sort((a, b) => b.total - a.total || a.player.localeCompare(b.player));
    entries.forEach(entry => root.append(createScoreboardEntry(entry)));
};

const createScoreboardEntry = (entry: ScoreboardEntry) => {
    const card = document.createElement("article");
    card.className = "scoreboard-card";

    const header = document.createElement("div");
    header.className = "scoreboard-card-header";

    const title = document.createElement("h3");
    title.className = "scoreboard-card-title";
    title.textContent = entry.player;

    const total = document.createElement("span");
    total.className = "scoreboard-total";
    total.textContent = formatScoreValue(entry.total);

    header.append(title, total);

    if (entry.badges.length > 0) {
        const badgeRow = document.createElement("div");
        badgeRow.className = "scoreboard-badges";
        entry.badges.forEach(badge => badgeRow.append(createScoreBadge(badge)));
        header.append(badgeRow);
    }

    const breakdown = document.createElement("div");
    breakdown.className = "scoreboard-breakdown";
    entry.breakdown.forEach(part => {
        const row = document.createElement("div");
        row.className = "scoreboard-breakdown-row";

        const label = document.createElement("span");
        label.className = "scoreboard-breakdown-label";
        label.textContent = part.label;

        const value = document.createElement("span");
        value.className = "scoreboard-breakdown-value";
        value.textContent = formatScoreValue(part.value);

        row.append(label, value);
        breakdown.append(row);
    });

    card.append(header, breakdown);
    return card;
};

const createScoreBadge = (text: string) => {
    const badge = document.createElement("span");
    badge.className = "scoreboard-badge";
    badge.textContent = text;
    return badge;
};

const formatScoreValue = (value: number) => {
    return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
};

const formatLabel = (value?: string | AnimalPosition | TreeSpecies) => {
    if (!value) {
        return "";
    }
    return value
        .toString()
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const treeSpeciesGermanNames: Record<TreeSpecies, string> = {
    [TreeSpecies.Acorn]: "Ahorn",
    [TreeSpecies.Birch]: "Birke",
    [TreeSpecies.Beech]: "Buche",
    [TreeSpecies.DouglasFir]: "Douglasie",
    [TreeSpecies.Oak]: "Eiche",
    [TreeSpecies.Chestnut]: "Kastanie",
    [TreeSpecies.Linden]: "Linde",
    [TreeSpecies.Fir]: "Tanne",
    [TreeSpecies.Shrub]: "Strauch"
};

const formatTreeSpeciesLabel = (species?: TreeSpecies) => {
    const english = species ? formatLabel(species) : "";
    const german = species ? treeSpeciesGermanNames[species] ?? english : "";
    return { english, german };
};

const formatTreeSpeciesInline = (species?: TreeSpecies) => {
    const label = formatTreeSpeciesLabel(species);
    if (!label.english && !label.german) {
        return "";
    }
    return bilingualLabel(label.english || label.german, label.german || label.english);
};

const removeCard = (player: string, tagId: number) => {
    const playerCards = stores.gameState.players[player];
    if (!playerCards) {
        return;
    }
    if (tagId in playerCards) {
        delete playerCards[tagId];
        void computeAndRenderWoods(stores.gameState);
        scheduleGameStateSave();
    }
};