import type {
  AdventurerCard,
  AttackType,
  DragonwoodCard,
  PlayerState,
  ScoreRow,
} from './types.ts';

export const DIE_FACES: readonly number[] = [1, 2, 2, 3, 3, 4] as const;
export const HAND_LIMIT = 9;
export const LANDSCAPE_SIZE = 5;
export const MAX_DICE = 6;

export type Rng = () => number;

export function rollDragonwoodDie(rng: Rng = Math.random): number {
  const idx = Math.floor(rng() * DIE_FACES.length);
  return DIE_FACES[Math.min(DIE_FACES.length - 1, Math.max(0, idx))];
}

export function rollDragonwoodDice(count: number, rng: Rng = Math.random): number[] {
  const clamped = Math.max(1, Math.min(MAX_DICE, count));
  const dice: number[] = [];
  for (let i = 0; i < clamped; i += 1) {
    dice.push(rollDragonwoodDie(rng));
  }
  return dice;
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getRemovedDragonwoodCount(playerCount: number): number {
  if (playerCount <= 2) return 12;
  if (playerCount === 3) return 10;
  return 8;
}

/**
 * Determines which attack types (strike, stomp, scream) are valid for the given Adventurer cards.
 * - Must be 1..6 suit cards (no Lucky Ladybugs).
 * - 1 card can perform any attack type.
 * - Strike: consecutive distinct numerical values.
 * - Stomp: all identical numerical values.
 * - Scream: all identical suits.
 */
export function getValidAttackTypes(cards: readonly AdventurerCard[]): AttackType[] {
  if (cards.length < 1 || cards.length > MAX_DICE) {
    return [];
  }
  const suitCards: Extract<AdventurerCard, { kind: 'suit' }>[] = [];
  for (const c of cards) {
    if (c.kind !== 'suit') return [];
    suitCards.push(c);
  }
  if (suitCards.length === 1) {
    return ['strike', 'stomp', 'scream'];
  }

  const valid: AttackType[] = [];

  // Strike: consecutive distinct values
  const sortedValues = suitCards.map((c) => c.value).sort((a, b) => a - b);
  let isStrike = true;
  for (let i = 1; i < sortedValues.length; i += 1) {
    if (sortedValues[i] !== sortedValues[i - 1] + 1) {
      isStrike = false;
      break;
    }
  }
  if (isStrike) valid.push('strike');

  // Stomp: same value
  const firstValue = suitCards[0].value;
  if (suitCards.every((c) => c.value === firstValue)) {
    valid.push('stomp');
  }

  // Scream: same suit
  const firstSuit = suitCards[0].suit;
  if (suitCards.every((c) => c.suit === firstSuit)) {
    valid.push('scream');
  }

  return valid;
}

export interface CaptureModifiers {
  bonus: number;
  extraDice: number;
  hasReroll: boolean;
  bonusSources: Array<{ name: string; label: string }>;
}

export function computeCaptureBonus(
  enhancements: readonly DragonwoodCard[],
  attackType: AttackType,
  selectedOneTimeIds: readonly string[] = []
): CaptureModifiers {
  let bonus = 0;
  let extraDice = 0;
  let hasReroll = false;
  const bonusSources: Array<{ name: string; label: string }> = [];
  const selectedSet = new Set(selectedOneTimeIds);

  for (const enh of enhancements) {
    if (enh.kind !== 'enhancement' || !enh.enhancementEffect) continue;
    if (enh.isOneTime && !selectedSet.has(enh.id)) continue;

    switch (enh.enhancementEffect) {
      case 'strike_plus_2':
        if (attackType === 'strike') {
          bonus += 2;
          bonusSources.push({ name: enh.name, label: '+2' });
        }
        break;
      case 'stomp_plus_2':
        if (attackType === 'stomp') {
          bonus += 2;
          bonusSources.push({ name: enh.name, label: '+2' });
        }
        break;
      case 'scream_plus_2':
        if (attackType === 'scream') {
          bonus += 2;
          bonusSources.push({ name: enh.name, label: '+2' });
        }
        break;
      case 'all_plus_1':
        bonus += 1;
        bonusSources.push({ name: enh.name, label: '+1' });
        break;
      case 'all_plus_2':
        bonus += 2;
        bonusSources.push({ name: enh.name, label: '+2' });
        break;
      case 'reroll_once':
        hasReroll = true;
        break;
      case 'onetime_plus_4':
        bonus += 4;
        bonusSources.push({ name: enh.name, label: '+4' });
        break;
      case 'onetime_extra_die':
        extraDice += 1;
        bonusSources.push({ name: enh.name, label: '+1 die' });
        break;
    }
  }

  return { bonus, extraDice, hasReroll, bonusSources };
}

// Single die face counts for [1, 2, 2, 3, 3, 4]
const SINGLE_DIE_DIST: Array<{ face: number; prob: number }> = [
  { face: 1, prob: 1 / 6 },
  { face: 2, prob: 2 / 6 },
  { face: 3, prob: 2 / 6 },
  { face: 4, prob: 1 / 6 },
];

/**
 * Exact probability (0..1) that rolling `diceCount` Dragonwood dice [1,2,2,3,3,4]
 * plus `bonus` meets or exceeds `target`.
 * When `hasReroll` is true (Charmed Cloak), computes the exact probability with optimal
 * single-die reroll (rerolling the lowest die whenever initial sum + bonus < target).
 */
export function computeWinProbability(
  diceCount: number,
  bonus: number,
  target: number,
  hasReroll = false
): number {
  const n = Math.max(1, Math.min(MAX_DICE, diceCount));
  const needed = target - bonus;
  if (needed <= n) return 1;
  if (needed > n * 4 + (hasReroll ? 0 : 0)) {
    // Even if you roll all 4s, max sum is 4*n.
    return 0;
  }

  if (!hasReroll) {
    let dist = new Map<number, number>([[0, 1]]);
    for (let d = 0; d < n; d += 1) {
      const next = new Map<number, number>();
      for (const [sum, p] of dist) {
        for (const { face, prob } of SINGLE_DIE_DIST) {
          const ns = sum + face;
          next.set(ns, (next.get(ns) ?? 0) + p * prob);
        }
      }
      dist = next;
    }
    let win = 0;
    for (const [sum, p] of dist) {
      if (sum >= needed) win += p;
    }
    return Math.min(1, Math.max(0, win));
  }

  // Exact DP tracking (sum, minFace) for optimal single-die reroll
  // State key encodes sum * 8 + minFace
  let dist = new Map<number, number>([[0 * 8 + 5, 1]]);
  for (let d = 0; d < n; d += 1) {
    const next = new Map<number, number>();
    for (const [key, p] of dist) {
      const sum = Math.floor(key / 8);
      const minFace = key % 8;
      for (const { face, prob } of SINGLE_DIE_DIST) {
        const ns = sum + face;
        const nm = face < minFace ? face : minFace;
        const nk = ns * 8 + nm;
        next.set(nk, (next.get(nk) ?? 0) + p * prob);
      }
    }
    dist = next;
  }

  let win = 0;
  for (const [key, p] of dist) {
    const sum = Math.floor(key / 8);
    const minFace = key % 8;
    if (sum >= needed) {
      win += p;
    } else {
      const baseWithoutMin = sum - minFace;
      let rerollWin = 0;
      for (const { face, prob } of SINGLE_DIE_DIST) {
        if (baseWithoutMin + face >= needed) {
          rerollWin += prob;
        }
      }
      win += p * rerollWin;
    }
  }
  return Math.min(1, Math.max(0, win));
}

export function computeFinalScores(players: readonly PlayerState[]): ScoreRow[] {
  const rows: Omit<ScoreRow, 'mostCreaturesBonus' | 'totalVp' | 'rank'>[] =
    players.map((p) => {
      const creatureVp = p.capturedCreatures.reduce((acc, c) => acc + c.vp, 0);
      const creatureCount = p.capturedCreatures.length;
      const dragonsSlain = p.capturedCreatures.filter((c) => c.isDragon).length;
      return {
        playerId: p.id,
        playerName: p.name,
        avatar: p.avatar,
        isBot: p.isBot,
        creatureVp,
        creatureCount,
        dragonsSlain,
        capturedCreatures: p.capturedCreatures,
      };
    });

  const maxCreatures = Math.max(0, ...rows.map((r) => r.creatureCount));
  const leaders = rows.filter((r) => r.creatureCount === maxCreatures && maxCreatures > 0);
  const bonusForLeader = leaders.length === 1 ? 3 : leaders.length > 1 ? 2 : 0;

  const scored: ScoreRow[] = rows.map((r) => {
    const mostCreaturesBonus =
      maxCreatures > 0 && r.creatureCount === maxCreatures ? bonusForLeader : 0;
    return {
      ...r,
      mostCreaturesBonus,
      totalVp: r.creatureVp + mostCreaturesBonus,
      rank: 1,
    };
  });

  scored.sort((a, b) => {
    if (b.totalVp !== a.totalVp) return b.totalVp - a.totalVp;
    if (b.creatureCount !== a.creatureCount) return b.creatureCount - a.creatureCount;
    return b.dragonsSlain - a.dragonsSlain;
  });

  // Assign competition ranks (ties on totalVp & creatureCount share rank)
  for (let i = 0; i < scored.length; i += 1) {
    if (
      i > 0 &&
      scored[i].totalVp === scored[i - 1].totalVp &&
      scored[i].creatureCount === scored[i - 1].creatureCount
    ) {
      scored[i].rank = scored[i - 1].rank;
    } else {
      scored[i].rank = i + 1;
    }
  }

  return scored;
}

export function getAttackLabel(attackType: AttackType): string {
  switch (attackType) {
    case 'strike':
      return 'Strike';
    case 'stomp':
      return 'Stomp';
    case 'scream':
      return 'Scream';
  }
}
