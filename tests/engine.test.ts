import { describe, expect, it } from 'vitest';
import { buildAdventurerDeck, buildDragonwoodDeck } from '../shared/cards.ts';
import {
  computeCaptureBonus,
  computeFinalScores,
  computeWinProbability,
  getValidAttackTypes,
  HAND_LIMIT,
} from '../shared/rules.ts';
import {
  actionAttemptCapture,
  actionReload,
  actionRerollDecision,
  actionResolvePendingCard,
  chooseBotAction,
  createInitialGameState,
  getWaitingPlayerIds,
  sanitizeGameStateForPlayer,
} from '../shared/engine.ts';
import type { AdventurerCard, DragonwoodCard, LobbySeat } from '../shared/types.ts';

function makeRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeSeats(count: number): LobbySeat[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    name: `Player ${i + 1}`,
    avatar: 'ranger',
    isBot: true,
    isHost: i === 0,
    connected: true,
  }));
}

function suit(suitColor: 'green' | 'red' | 'orange' | 'purple' | 'blue', value: number, id?: string): AdventurerCard {
  return { id: id ?? `${suitColor}-${value}`, kind: 'suit', suit: suitColor, value };
}

describe('Deck compositions', () => {
  it('builds exact 64-card Adventurer deck (5x12 + 4 Ladybugs)', () => {
    const deck = buildAdventurerDeck();
    expect(deck).toHaveLength(64);
    expect(deck.filter((c) => c.kind === 'suit')).toHaveLength(60);
    expect(deck.filter((c) => c.kind === 'ladybug')).toHaveLength(4);
  });

  it('builds exact 42-card Dragonwood deck (29 Creatures + 9 Enhancements + 4 Events)', () => {
    const deck = buildDragonwoodDeck();
    expect(deck).toHaveLength(42);
    expect(deck.filter((c) => c.kind === 'creature')).toHaveLength(29);
    expect(deck.filter((c) => c.kind === 'enhancement')).toHaveLength(9);
    expect(deck.filter((c) => c.kind === 'event')).toHaveLength(4);
    expect(deck.filter((c) => c.isDragon)).toHaveLength(2);
  });
});

describe('Setup rules', () => {
  for (const [playerCount, expectedRemoved] of [
    [2, 12],
    [3, 10],
    [4, 8],
  ] as const) {
    it(`sets up correctly for ${playerCount} players`, () => {
      const state = createInitialGameState(makeSeats(playerCount), makeRng(100 + playerCount));
      expect(state.removedCount).toBe(expectedRemoved);
      expect(state.landscape).toHaveLength(5);
      expect(state.landscape.every((c) => c.kind !== 'event')).toBe(true);
      expect(state.landscape.every((c) => !c.isDragon)).toBe(true);
      expect(state.dragonwoodDeck.length).toBe(42 - expectedRemoved - 5);

      // Both dragons must be in bottom half
      const dragonsInDeck = state.dragonwoodDeck
        .map((c, idx) => (c.isDragon ? idx : -1))
        .filter((idx) => idx !== -1);
      expect(dragonsInDeck).toHaveLength(2);
      const topHalfLen = state.dragonwoodDeck.length - Math.floor((42 - expectedRemoved) / 2) - 2;
      for (const idx of dragonsInDeck) {
        expect(idx).toBeGreaterThanOrEqual(Math.max(0, topHalfLen));
      }

      // 5 non-ladybug starting cards each
      for (const p of state.players) {
        expect(p.hand).toHaveLength(5);
        expect(p.hand.every((c) => c.kind === 'suit')).toBe(true);
      }
    });
  }
});

describe('Attack validation', () => {
  it('allows single suit card for all 3 attack types', () => {
    expect(getValidAttackTypes([suit('green', 5)])).toEqual(['strike', 'stomp', 'scream']);
  });

  it('rejects empty, >6 cards, or Ladybugs', () => {
    expect(getValidAttackTypes([])).toEqual([]);
    expect(getValidAttackTypes([{ id: 'lb', kind: 'ladybug' }])).toEqual([]);
    expect(
      getValidAttackTypes([
        suit('green', 1),
        suit('green', 2),
        suit('green', 3),
        suit('green', 4),
        suit('green', 5),
        suit('green', 6),
        suit('green', 7),
      ])
    ).toEqual([]);
  });

  it('detects Strike (run), Stomp (set), Scream (suit), and multi-valid hands', () => {
    expect(getValidAttackTypes([suit('red', 5), suit('blue', 3), suit('green', 4)])).toEqual(['strike']);
    expect(getValidAttackTypes([suit('red', 7), suit('blue', 7), suit('purple', 7)])).toEqual(['stomp']);
    expect(getValidAttackTypes([suit('orange', 1), suit('orange', 6), suit('orange', 12)])).toEqual(['scream']);
    // Same suit AND consecutive -> both Strike & Scream
    expect(getValidAttackTypes([suit('blue', 4), suit('blue', 5), suit('blue', 6)])).toEqual(['strike', 'scream']);
    // Duplicate in run -> invalid Strike
    expect(getValidAttackTypes([suit('red', 4), suit('blue', 4), suit('green', 5)])).toEqual([]);
  });
});

describe('Custom die probability math [1,2,2,3,3,4]', () => {
  it('matches exact analytical probabilities', () => {
    expect(computeWinProbability(1, 0, 1)).toBeCloseTo(1, 6);
    expect(computeWinProbability(1, 0, 4)).toBeCloseTo(1 / 6, 6);
    expect(computeWinProbability(1, 0, 3)).toBeCloseTo(3 / 6, 6);
    expect(computeWinProbability(1, 0, 5)).toBeCloseTo(0, 6);
    // 2 dice >= 8 -> only (4,4) -> 1/36
    expect(computeWinProbability(2, 0, 8)).toBeCloseTo(1 / 36, 6);
    // Bonus shifts target
    expect(computeWinProbability(1, 2, 4)).toBeCloseTo(5 / 6, 6);
    // Charmed Cloak reroll strictly improves chance for 1d vs 4: 1/6 + (5/6)*(1/6) = 11/36
    expect(computeWinProbability(1, 0, 4, true)).toBeCloseTo(11 / 36, 6);
  });
});

describe('Enhancements, reroll, failure, and events', () => {
  it('applies permanent & one-time enhancements properly', () => {
    const enhancements = buildDragonwoodDeck().filter((c) => c.kind === 'enhancement');
    const sword = enhancements.find((e) => e.templateId === 'silver-sword')!;
    const unicorn = enhancements.find((e) => e.templateId === 'magical-unicorn')!;
    const bolt = enhancements.find((e) => e.templateId === 'lightning-bolt')!;
    const bunny = enhancements.find((e) => e.templateId === 'friendly-bunny')!;

    const strikeMods = computeCaptureBonus([sword, unicorn, bolt, bunny], 'strike', [bolt.id, bunny.id]);
    expect(strikeMods.bonus).toBe(7); // 2 + 1 + 4
    expect(strikeMods.extraDice).toBe(1);

    const stompMods = computeCaptureBonus([sword, unicorn, bolt], 'stomp', []);
    expect(stompMods.bonus).toBe(1); // unicorn only
  });

  it('supports Charmed Cloak reroll flow and keeps played cards on failure', () => {
    const state = createInitialGameState(makeSeats(2), makeRng(7));
    const p1 = state.players[0];
    const deck = buildDragonwoodDeck();
    const cloak = deck.find((c) => c.templateId === 'charmed-cloak')!;
    const target: DragonwoodCard = {
      ...deck.find((c) => c.templateId === 'angry-ogre')!,
      id: 'test-ogre',
      thresholds: { strike: 10, stomp: 10, scream: 10 },
    };
    state.landscape[0] = target;
    p1.enhancements = [cloak];
    p1.hand = [suit('green', 1), suit('green', 2), suit('red', 9)];

    // rng always returns 0 -> rolls 1s, guaranteed miss
    actionAttemptCapture(
      state,
      p1.id,
      { targetCardId: target.id, cardIds: ['green-1', 'green-2'], attackType: 'strike', oneTimeIds: [] },
      () => 0
    );
    expect(state.pendingAction?.type).toBe('reroll_decision');

    // Reroll die 0 with high roll (4) -> 4 + 1 = 5 still < 10 -> fail & discard_fail
    actionRerollDecision(state, p1.id, 0, () => 0.99);
    expect(state.pendingAction?.type).toBe('discard_fail');
    // Hand still has all 3 cards before discard penalty
    expect(p1.hand).toHaveLength(3);

    actionResolvePendingCard(state, p1.id, 'red-9', () => 0.5);
    expect(p1.hand).toHaveLength(2);
    expect(state.pendingAction).toBeNull();
    expect(state.currentPlayerIndex).toBe(1);
  });

  it('resolves Sunny Day + Lucky Ladybug + 9-card limit', () => {
    const state = createInitialGameState(makeSeats(2), makeRng(1));
    const deck = buildDragonwoodDeck();
    const sunny = deck.find((c) => c.templateId === 'sunny-day')!;
    const crazyBat: DragonwoodCard = { ...deck.find((c) => c.templateId === 'crazy-bat')!, id: 'easy-bat' };
    state.landscape[0] = crazyBat;
    state.dragonwoodDeck = state.dragonwoodDeck.filter((c) => c.kind !== 'event');
    state.dragonwoodDeck.unshift(sunny);
    state.players[0].hand = [
      suit('green', 1),
      suit('green', 2),
      suit('green', 3),
      suit('green', 4),
      suit('green', 5),
      suit('green', 6),
      suit('green', 7),
      suit('green', 8),
      suit('green', 9),
    ];
    // Ensure a Ladybug is on top for P1's Sunny Day draw
    state.adventurerDeck.unshift({ id: 'test-lb', kind: 'ladybug' });

    // Capture easy bat with 1 card (guaranteed with high rng)
    actionAttemptCapture(
      state,
      state.players[0].id,
      { targetCardId: 'easy-bat', cardIds: ['green-9'], attackType: 'strike', oneTimeIds: [] },
      () => 0.99
    );
    // P1 went 9 -> 8 -> +1 ladybug (draws 2) +1 = 10 -> must discard down to 9!
    expect(state.players[0].hand.length).toBeGreaterThan(HAND_LIMIT);
    expect(state.pendingAction?.type).toBe('discard_limit');

    while (state.pendingAction?.type === 'discard_limit') {
      const pid = state.pendingAction.playerIds[0];
      const pl = state.players.find((p) => p.id === pid)!;
      actionResolvePendingCard(state, pid, pl.hand[0].id, makeRng(5));
    }
    expect(state.players[0].hand.length).toBeLessThanOrEqual(HAND_LIMIT);
  });

  it('resolves Quicksand, Thunder Storm, and Wind Storm events', () => {
    const deck = buildDragonwoodDeck();
    const sword = deck.find((c) => c.templateId === 'silver-sword')!;
    const quicksand = deck.find((c) => c.templateId === 'quicksand')!;
    const thunder = deck.find((c) => c.templateId === 'thunder-storm')!;
    const wind = deck.find((c) => c.templateId === 'wind-storm')!;
    const bat: DragonwoodCard = { ...deck.find((c) => c.templateId === 'crazy-bat')!, id: 'bat-q' };

    // Quicksand discards Enhancements in landscape
    const s1 = createInitialGameState(makeSeats(2), makeRng(11));
    s1.landscape[0] = bat;
    s1.landscape[1] = sword;
    s1.dragonwoodDeck = s1.dragonwoodDeck.filter((c) => c.kind !== 'event');
    s1.dragonwoodDeck.unshift(quicksand);
    actionAttemptCapture(
      s1,
      'p1',
      { targetCardId: 'bat-q', cardIds: [s1.players[0].hand[0].id], attackType: 'strike', oneTimeIds: [] },
      () => 0.99
    );
    expect(s1.landscape.some((c) => c.id === sword.id)).toBe(false);
    expect(s1.dragonwoodDiscard.some((c) => c.id === sword.id)).toBe(true);

    // Thunder Storm simultaneous discard
    const s2 = createInitialGameState(makeSeats(2), makeRng(12));
    s2.landscape[0] = { ...bat, id: 'bat-t' };
    s2.dragonwoodDeck = s2.dragonwoodDeck.filter((c) => c.kind !== 'event');
    s2.dragonwoodDeck.unshift(thunder);
    actionAttemptCapture(
      s2,
      'p1',
      { targetCardId: 'bat-t', cardIds: [s2.players[0].hand[0].id], attackType: 'strike', oneTimeIds: [] },
      () => 0.99
    );
    expect(s2.pendingAction?.type).toBe('event_thunder');
    actionResolvePendingCard(s2, 'p1', s2.players[0].hand[0].id, makeRng(1));
    expect(s2.pendingAction?.type).toBe('event_thunder');
    actionResolvePendingCard(s2, 'p2', s2.players[1].hand[0].id, makeRng(1));
    expect(s2.pendingAction).toBeNull();
    expect(s2.players[0].hand).toHaveLength(3);
    expect(s2.players[1].hand).toHaveLength(4);

    // Wind Storm simultaneous pass left
    const s3 = createInitialGameState(makeSeats(2), makeRng(13));
    s3.landscape[0] = { ...bat, id: 'bat-w' };
    s3.dragonwoodDeck = s3.dragonwoodDeck.filter((c) => c.kind !== 'event');
    s3.dragonwoodDeck.unshift(wind);
    actionAttemptCapture(
      s3,
      'p1',
      { targetCardId: 'bat-w', cardIds: [s3.players[0].hand[0].id], attackType: 'strike', oneTimeIds: [] },
      () => 0.99
    );
    expect(s3.pendingAction?.type).toBe('event_wind');
    const p1Card = s3.players[0].hand[0];
    const p2Card = s3.players[1].hand[0];
    actionResolvePendingCard(s3, 'p1', p1Card.id, makeRng(1));
    actionResolvePendingCard(s3, 'p2', p2Card.id, makeRng(1));
    expect(s3.players[1].hand.some((c) => c.id === p1Card.id)).toBe(true);
    expect(s3.players[0].hand.some((c) => c.id === p2Card.id)).toBe(true);
  });
});

describe('Final scoring & private state isolation', () => {
  it('awards +3 unique bonus and +2 tied bonus for Most Creatures', () => {
    const baseState = createInitialGameState(makeSeats(3), makeRng(2));
    const bat = buildDragonwoodDeck().find((c) => c.templateId === 'crazy-bat')!;
    const ogre = buildDragonwoodDeck().find((c) => c.templateId === 'angry-ogre')!;
    baseState.players[0].capturedCreatures = [bat, bat]; // 2 creatures, 2 VP
    baseState.players[1].capturedCreatures = [ogre]; // 1 creature, 5 VP
    baseState.players[2].capturedCreatures = [];
    const scoresUnique = computeFinalScores(baseState.players);
    expect(scoresUnique[0].playerId).toBe('p1');
    expect(scoresUnique[0].mostCreaturesBonus).toBe(3);
    expect(scoresUnique[0].totalVp).toBe(5); // tie on VP, p1 wins tie-breaker (2 vs 1 creature)

    baseState.players[1].capturedCreatures = [ogre, bat]; // tied at 2 creatures
    const scoresTied = computeFinalScores(baseState.players);
    expect(scoresTied.find((s) => s.playerId === 'p1')?.mostCreaturesBonus).toBe(2);
    expect(scoresTied.find((s) => s.playerId === 'p2')?.mostCreaturesBonus).toBe(2);
    expect(scoresTied.find((s) => s.playerId === 'p3')?.mostCreaturesBonus).toBe(0);
  });

  it('hides opponent hands in sanitizeGameStateForPlayer', () => {
    const state = createInitialGameState(makeSeats(4), makeRng(99));
    const view = sanitizeGameStateForPlayer(state, 'p1');
    expect(view.players.find((p) => p.id === 'p1')?.hand).toHaveLength(5);
    for (const oppId of ['p2', 'p3', 'p4']) {
      const opp = view.players.find((p) => p.id === oppId)!;
      expect(opp.hand).toBeUndefined();
      expect(opp.handCount).toBe(5);
    }
  });
});

describe('Full simulated 4-bot automated game', () => {
  it('completes cleanly with a valid winner and no invariant violations', () => {
    const rng = makeRng(2026);
    const state = createInitialGameState(makeSeats(4), rng);
    let steps = 0;

    while (state.phase === 'playing' && steps < 1000) {
      steps += 1;
      const waiting = getWaitingPlayerIds(state);
      expect(waiting.length).toBeGreaterThan(0);
      const actorId = waiting[0];
      const action = chooseBotAction(state, actorId);
      if (action.type === 'reload') {
        actionReload(state, actorId, rng);
      } else if (action.type === 'capture') {
        actionAttemptCapture(state, actorId, action.payload, rng);
      } else if (action.type === 'reroll') {
        actionRerollDecision(state, actorId, action.dieIndex, rng);
      } else {
        actionResolvePendingCard(state, actorId, action.cardId, rng);
      }
      if (state.phase === 'playing' && !state.pendingAction) {
        expect(state.players.every((p) => p.hand.length <= HAND_LIMIT)).toBe(true);
      }
    }

    expect(state.phase).toBe('ended');
    expect(state.scores).not.toBeNull();
    expect(state.scores).toHaveLength(4);
    expect(state.endReason === 'both_dragons' || state.endReason === 'deck_exhausted').toBe(true);
    expect(state.scores![0].rank).toBe(1);
    expect(state.scores![0].totalVp).toBeGreaterThanOrEqual(state.scores![3].totalVp);
  });
});
