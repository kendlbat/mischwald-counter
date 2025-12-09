import { cards, type resolveTag } from "./cards"
import { CardType } from "./enums";

type RawGameState = {
    players: { [playerName: string]: { [tagId: number]: ReturnType<typeof resolveTag> } }
};

type SignedGameState = RawGameState & {
    _appId: string,
    version: number,
    signature: string,
    saveTime: string
};

const currentVersion = 1;
const secret = "kendlbat";
const _appId = "https://mischwald.kendlbat.dev/";

export async function serializeGame(state:
    RawGameState
): Promise<string> {
    // Sign the game using sha256 hash of JSON stringified state + "secret" (this is client side just to protect against basic tampering)
    const proto: SignedGameState = {
        ...state,
        _appId: _appId,
        version: currentVersion,
        saveTime: new Date().toISOString(),
        signature: ""
    };


    const ordered = Object.keys(proto).sort().reduce(
        (obj: Record<string, any>, key) => {
            // @ts-ignore
            obj[key] = proto[key];
            return obj;
        },
        {}
    );

    const jsonString = JSON.stringify(ordered, Object.keys(ordered).sort());

    const msgBuffer = new TextEncoder().encode(jsonString + secret);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    ordered.signature = hashHex;

    return JSON.stringify(ordered);
}

async function checkGameValidity(proto: SignedGameState): Promise<SignedGameState | null> {
    if (typeof proto !== 'object' || proto === null) return null;
    if (Array.isArray(proto)) return null;

    // Check signature
    const signature = proto.signature;
    const version = proto.version;
    if (typeof signature !== 'string' || typeof version !== 'number' || version !== currentVersion) return null;
    const protoCopy = { ...proto, signature: "" };
    const jsonString = JSON.stringify(protoCopy, Object.keys(protoCopy).sort());
    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jsonString + secret));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    if (hashHex !== signature) return null;

    if (!proto._appId || proto._appId !== _appId) return null;

    if (Object.values(proto.players).some(playerCards => {
        if (typeof playerCards !== 'object' || playerCards === null) return true;
        if (Array.isArray(playerCards)) return true;
        if (Object.values(playerCards).some(card => {
            if (typeof card !== 'object' || card === null) return true;
            if (Array.isArray(card)) return true;
            return false;
        })) return true;
        return false;
    })) return null;

    for (const playerName in proto.players) {
        const cards = proto.players[playerName];
        const tagIds = new Set<number>();
        for (const tagIdStr in cards) {
            const tagId = Number(tagIdStr);
            if (isNaN(tagId) || tagIds.has(tagId)) {
                return null; // Invalid tagId or duplicate found
            }
            tagIds.add(tagId);
        }
    }

    // TODO: Further validation of card positioning (one per side except for specials etc.)

    return proto as SignedGameState;
}

export async function deserializeGame(serialized: string): Promise<RawGameState> {
    const proto = await checkGameValidity(JSON.parse(serialized));
    if (proto === null) {
        throw new Error("Invalid game state");
    }

    return {
        players: Object.fromEntries(
            Object.entries(proto.players).map(([playerName, playerCards]) => [
                playerName,
                Object.fromEntries(
                    Object.entries(playerCards).map(([tagIdStr, cardData]) => {
                        const tagId = Number(tagIdStr);
                        let resolvedCard: ReturnType<typeof resolveTag>;
                        if (cardData.type === CardType.Tree) {
                            resolvedCard = {
                                ...cardData,
                                scoringFunction: (cards[tagId] as TreeInstanceData).scoringFunction
                            } as ReturnType<typeof resolveTag>;
                        } else if (cardData.type === CardType.Animal) {
                            if (tagId >= 1000) {
                                resolvedCard = {
                                    ...cardData,
                                    scoringFunction: (cards[tagId - 1000] as SplitCardBaseData<any>).second.scoringFunction
                                } as ReturnType<typeof resolveTag>;
                            } else {
                                resolvedCard = {
                                    ...cardData,
                                    scoringFunction: (cards[tagId] as SplitCardBaseData<any>).first.scoringFunction
                                } as ReturnType<typeof resolveTag>;
                            }
                        } else {
                            throw new Error(`Unknown card type: ${cardData.type}`);
                        }
                        return [tagId, resolvedCard];
                    })
                )
            ])
        )
    };
}