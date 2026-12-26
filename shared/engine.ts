import { buildAdventurerDeck, buildDragonwoodDeck } from './cards.ts';
import {
  computeCaptureBonus,
  computeFinalScores,
  computeWinProbability,
  getAttackLabel,
  getRemovedDragonwoodCount,
  getValidAttackTypes,
  HAND_LIMIT,
  LANDSCAPE_SIZE,
  MAX_DICE,
  rollDragonwoodDie,
  rollDragonwoodDice,
  shuffle,
  type Rng,
} from './rules.ts';
import type {
  AdventurerCard,
  AttackType,
  BotAction,
  CapturePayload,
  ClientGameView,
  DragonwoodCard,
  GameState,
  LobbySeat,
  LogEntry,
  PlayerState,
  PublicPlayerState,
} from './types.ts';

function pushLog(
  state: GameState,
  text: string,
  tone: LogEntry['tone'] = 'info'
): void {
  const entry: LogEntry = {
    id: state.nextSeq++,
    text,
    tone,
    timestamp: Date.now(),
  };
  state.log.push(entry);
  if (state.log.length > 60) {
    state.log.splice(0, state.log.length - 60);
  }
}

export function createInitialGameState(
  seats: readonly LobbySeat[],
  rng: Rng = Math.random
): GameState {
  if (seats.length < 2 || seats.length > 4) {
    throw new Error('Dragonwood supports 2 to 4 players.');
  }

  const allDragonwood = buildDragonwoodDeck();
  const dragons = allDragonwood.filter((c) => c.isDragon);
  const nonDragons = shuffle(
    allDragonwood.filter((c) => !c.isDragon),
    rng
  );

  const removedCount = getRemovedDragonwoodCount(seats.length);
  const keptNonDragons = nonDragons.slice(removedCount);

  // Place Dragons in the bottom half of the deck after dealing 5 non-Event Landscape cards.
  const halfPoint = Math.floor(keptNonDragons.length / 2);
  let topHalf = keptNonDragons.slice(0, keptNonDragons.length - halfPoint);
  const bottomHalf = keptNonDragons.slice(keptNonDragons.length - halfPoint);

  const landscape: DragonwoodCard[] = [];
  while (landscape.length < LANDSCAPE_SIZE && topHalf.length > 0) {
    const candidate = topHalf.shift()!;
    if (candidate.kind === 'event') {
      topHalf.push(candidate);
      topHalf = shuffle(topHalf, rng);
    } else {
      landscape.push(candidate);
    }
  }

  const dragonwoodDeck = [...topHalf, ...shuffle([...bottomHalf, ...dragons], rng)];

  // Prepare Adventurer deck & deal 5 non-Ladybug cards to each player
  let adventurerDeck = shuffle(buildAdventurerDeck(), rng);
  const setAsideLadybugs: AdventurerCard[] = [];

  const players: PlayerState[] = seats.map((seat) => ({
    id: seat.id,
    name: seat.name,
    avatar: seat.avatar,
    isBot: seat.isBot,
    connected: seat.connected,
    hand: [],
    capturedCreatures: [],
    enhancements: [],
  }));

  for (let round = 0; round < 5; round += 1) {
    for (const player of players) {
      while (adventurerDeck.length > 0) {
        const card = adventurerDeck.shift()!;
        if (card.kind === 'ladybug') {
          setAsideLadybugs.push(card);
        } else {
          player.hand.push(card);
          break;
        }
      }
    }
  }

  if (setAsideLadybugs.length > 0) {
    adventurerDeck = shuffle([...adventurerDeck, ...setAsideLadybugs], rng);
  }

  const state: GameState = {
    phase: 'playing',
    players,
    currentPlayerIndex: 0,
    adventurerDeck,
    adventurerDiscard: [],
    adventurerReshuffles: 0,
    dragonwoodDeck,
    dragonwoodDiscard: [],
    initialDragonwoodDeckSize: dragonwoodDeck.length,
    landscape,
    pendingAction: null,
    refillAfterPending: false,
    advanceTurnAfterPending: false,
    finalTurnsRemaining: null,
    endReason: null,
    lastRoll: null,
    activeEvent: null,
    log: [],
    nextSeq: 1,
    scores: null,
    removedCount,
    turnNumber: 1,
  };

  pushLog(
    state,
    `The quest begins! ${removedCount} Dragonwood cards were tucked back into the box. ${players[0].name} goes first.`,
    'info'
  );
  return state;
}

function getPlayer(state: GameState, playerId: string): PlayerState {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) throw new Error(`Unknown player: ${playerId}`);
  return player;
}

function assertCurrentPlayer(state: GameState, playerId: string): PlayerState {
  if (state.phase !== 'playing') throw new Error('Game is already over.');
  if (state.pendingAction) throw new Error('Resolve the pending action first.');
  const current = state.players[state.currentPlayerIndex];
  if (current.id !== playerId) throw new Error('It is not your turn.');
  return current;
}

function drawRawAdventurerCard(state: GameState, rng: Rng): AdventurerCard | null {
  if (state.adventurerDeck.length === 0) {
    if (state.adventurerDiscard.length === 0) {
      return null;
    }
    state.adventurerReshuffles += 1;
    state.adventurerDeck = shuffle(state.adventurerDiscard, rng);
    state.adventurerDiscard = [];
    if (state.adventurerReshuffles === 1) {
      pushLog(
        state,
        'The Adventurer deck ran out! The discard pile was shuffled into a new deck.',
        'event'
      );
    } else if (state.adventurerReshuffles >= 2) {
      if (state.finalTurnsRemaining === null) {
        state.finalTurnsRemaining = state.players.length;
        pushLog(
          state,
          'The Adventurer deck ran out a second time! Everyone gets one final turn!',
          'dragon'
        );
      }
    }
  }
  return state.adventurerDeck.shift() ?? null;
}

/**
 * Draws `count` usable Adventurer cards for a player.
 * Each Lucky Ladybug drawn is immediately discarded and grants +2 additional draws.
 */
function drawAdventurerCardsWithLadybugs(
  state: GameState,
  player: PlayerState,
  count: number,
  rng: Rng
): { drawnCount: number; ladybugsTriggered: number } {
  let remaining = count;
  let drawnCount = 0;
  let ladybugsTriggered = 0;
  let guard = 0;

  while (remaining > 0 && guard < 40) {
    guard += 1;
    const card = drawRawAdventurerCard(state, rng);
    if (!card) break;
    if (card.kind === 'ladybug') {
      ladybugsTriggered += 1;
      state.adventurerDiscard.push(card);
      remaining += 1; // replace ladybug + draw 1 bonus = +2 total draws
      pushLog(
        state,
        `Lucky Ladybug! ${player.name} spotted a ladybug and draws 2 more cards!`,
        'ladybug'
      );
    } else {
      player.hand.push(card);
      drawnCount += 1;
      remaining -= 1;
    }
  }

  return { drawnCount, ladybugsTriggered };
}

function endGame(
  state: GameState,
  reason: 'both_dragons' | 'deck_exhausted'
): void {
  state.phase = 'ended';
  state.endReason = reason;
  state.pendingAction = null;
  state.refillAfterPending = false;
  state.advanceTurnAfterPending = false;
  state.scores = computeFinalScores(state.players);
  const winner = state.scores[0];
  if (reason === 'both_dragons') {
    pushLog(
      state,
      `Both Dragons have fallen! ${winner.playerName} wins Dragonwood with ${winner.totalVp} Victory Points!`,
      'dragon'
    );
  } else {
    pushLog(
      state,
      `The quest concludes! ${winner.playerName} wins Dragonwood with ${winner.totalVp} Victory Points!`,
      'dragon'
    );
  }
}

function countDragonsRemaining(state: GameState): number {
  const inDeck = state.dragonwoodDeck.filter((c) => c.isDragon).length;
  const inLandscape = state.landscape.filter((c) => c.isDragon).length;
  return inDeck + inLandscape;
}

function advanceTurn(state: GameState): void {
  if (state.phase !== 'playing') return;

  if (state.finalTurnsRemaining !== null) {
    state.finalTurnsRemaining -= 1;
    if (state.finalTurnsRemaining <= 0) {
      endGame(state, 'deck_exhausted');
      return;
    }
  }

  state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
  state.turnNumber += 1;
}

function checkHandLimitOrAdvance(state: GameState): void {
  const overLimitIds = state.players
    .filter((p) => p.hand.length > HAND_LIMIT)
    .map((p) => p.id);

  if (overLimitIds.length > 0) {
    state.pendingAction = { type: 'discard_limit', playerIds: overLimitIds };
    return;
  }

  if (state.advanceTurnAfterPending) {
    state.advanceTurnAfterPending = false;
    advanceTurn(state);
  }
}

function refillLandscapeAndContinue(state: GameState, rng: Rng): void {
  while (state.landscape.length < LANDSCAPE_SIZE && state.dragonwoodDeck.length > 0) {
    const nextCard = state.dragonwoodDeck.shift()!;
    if (nextCard.kind === 'event') {
      state.dragonwoodDiscard.push(nextCard);
      const needsInteraction = triggerEventCard(state, nextCard, rng);
      if (needsInteraction) {
        state.refillAfterPending = true;
        return;
      }
      // Immediate events (Sunny Day, Quicksand) continue refilling —
      // except Sunny Day might trigger hand-limit discard before finishing refill.
      if (state.pendingAction) {
        state.refillAfterPending = true;
        return;
      }
    } else {
      state.landscape.push(nextCard);
      if (nextCard.isDragon) {
        pushLog(
          state,
          `A mighty ${nextCard.name} descends into the Landscape!`,
          'dragon'
        );
      }
    }
  }

  state.refillAfterPending = false;
  if (
    state.landscape.length === 0 &&
    state.dragonwoodDeck.length === 0 &&
    state.phase === 'playing'
  ) {
    endGame(state, 'deck_exhausted');
    return;
  }
  checkHandLimitOrAdvance(state);
}

/**
 * Triggers a Dragonwood Event card. Returns true if an interactive pendingAction was set.
 */
function triggerEventCard(
  state: GameState,
  card: DragonwoodCard,
  rng: Rng
): boolean {
  switch (card.eventEffect) {
    case 'sunny_day': {
      for (const p of state.players) {
        drawAdventurerCardsWithLadybugs(state, p, 2, rng);
      }
      const summary = 'Every player drew 2 Adventurer cards!';
      state.activeEvent = { id: state.nextSeq++, card, summary, timestamp: Date.now() };
      pushLog(state, `EVENT — Sunny Day: ${summary}`, 'event');
      const overLimit = state.players
        .filter((p) => p.hand.length > HAND_LIMIT)
        .map((p) => p.id);
      if (overLimit.length > 0) {
        state.pendingAction = { type: 'discard_limit', playerIds: overLimit };
        return true;
      }
      return false;
    }

    case 'quicksand': {
      const removed = state.landscape.filter((c) => c.kind === 'enhancement');
      state.landscape = state.landscape.filter((c) => c.kind !== 'enhancement');
      state.dragonwoodDiscard.push(...removed);
      const summary =
        removed.length > 0
          ? `Swallowed ${removed.map((c) => c.name).join(', ')}!`
          : 'No Enhancements were in the Landscape.';
      state.activeEvent = { id: state.nextSeq++, card, summary, timestamp: Date.now() };
      pushLog(state, `EVENT — Quicksand: ${summary}`, 'event');
      return false;
    }

    case 'thunder_storm': {
      const affected = state.players.filter((p) => p.hand.length > 0).map((p) => p.id);
      const summary =
        affected.length > 0
          ? 'Every player must discard 1 Adventurer card.'
          : 'No players had cards to discard.';
      state.activeEvent = { id: state.nextSeq++, card, summary, timestamp: Date.now() };
      pushLog(state, `EVENT — Thunder Storm: ${summary}`, 'event');
      if (affected.length > 0) {
        state.pendingAction = {
          type: 'event_thunder',
          playerIds: affected,
          choices: {},
        };
        return true;
      }
      return false;
    }

    case 'wind_storm': {
      const affected = state.players.filter((p) => p.hand.length > 0).map((p) => p.id);
      const summary =
        affected.length > 0
          ? 'Every player passes 1 Adventurer card to the left.'
          : 'No players had cards to pass.';
      state.activeEvent = { id: state.nextSeq++, card, summary, timestamp: Date.now() };
      pushLog(state, `EVENT — Wind Storm: ${summary}`, 'event');
      if (affected.length > 0) {
        state.pendingAction = {
          type: 'event_wind',
          playerIds: affected,
          choices: {},
        };
        return true;
      }
      return false;
    }

    default:
      return false;
  }
}

export function actionReload(
  state: GameState,
  playerId: string,
  rng: Rng = Math.random
): void {
  const player = assertCurrentPlayer(state, playerId);
  const { drawnCount, ladybugsTriggered } = drawAdventurerCardsWithLadybugs(
    state,
    player,
    1,
    rng
  );
  if (ladybugsTriggered === 0) {
    pushLog(state, `${player.name} reloaded (+${drawnCount} card).`, 'info');
  }
  state.advanceTurnAfterPending = true;
  state.refillAfterPending = false;
  if (
    state.landscape.length === 0 &&
    state.dragonwoodDeck.length === 0 &&
    state.phase === 'playing'
  ) {
    endGame(state, 'deck_exhausted');
    return;
  }
  checkHandLimitOrAdvance(state);
}

function finalizeCaptureOutcome(
  state: GameState,
  player: PlayerState,
  targetCard: DragonwoodCard,
  attackType: AttackType,
  playedCardIds: readonly string[],
  oneTimeIds: readonly string[],
  dice: readonly number[],
  bonus: number,
  targetNumber: number,
  rerolledIndex: number | undefined,
  rng: Rng
): void {
  const diceSum = dice.reduce((a, b) => a + b, 0);
  const total = diceSum + bonus;
  const success = total >= targetNumber;

  // Discard any one-time enhancements that were committed
  const usedOneTimeNames: string[] = [];
  if (oneTimeIds.length > 0) {
    const oneTimeSet = new Set(oneTimeIds);
    const keptEnhancements: DragonwoodCard[] = [];
    for (const enh of player.enhancements) {
      if (enh.isOneTime && oneTimeSet.has(enh.id)) {
        state.dragonwoodDiscard.push(enh);
        usedOneTimeNames.push(enh.name);
      } else {
        keptEnhancements.push(enh);
      }
    }
    player.enhancements = keptEnhancements;
  }

  state.lastRoll = {
    id: state.nextSeq++,
    playerId: player.id,
    playerName: player.name,
    targetCard,
    attackType,
    dice: [...dice],
    rerolledIndex,
    bonus,
    total,
    targetNumber,
    success,
    usedOneTimes: usedOneTimeNames,
    playedCount: playedCardIds.length,
    timestamp: Date.now(),
  };

  if (success) {
    // Discard played Adventurer cards
    const playedSet = new Set(playedCardIds);
    const removed: AdventurerCard[] = [];
    player.hand = player.hand.filter((c) => {
      if (playedSet.has(c.id)) {
        removed.push(c);
        return false;
      }
      return true;
    });
    state.adventurerDiscard.push(...removed);

    // Move target card from Landscape
    state.landscape = state.landscape.filter((c) => c.id !== targetCard.id);
    if (targetCard.kind === 'creature') {
      player.capturedCreatures.push(targetCard);
    } else if (targetCard.kind === 'enhancement') {
      player.enhancements.push(targetCard);
    }

    const bonusText = bonus > 0 ? ` + ${bonus}` : '';
    pushLog(
      state,
      `${player.name} captured ${targetCard.name} with ${getAttackLabel(attackType)} (${diceSum}${bonusText} = ${total} vs ${targetNumber})${targetCard.vp > 0 ? ` for +${targetCard.vp} VP!` : '!'}`,
      targetCard.isDragon ? 'dragon' : 'success'
    );

    if (countDragonsRemaining(state) === 0) {
      endGame(state, 'both_dragons');
      return;
    }

    state.advanceTurnAfterPending = true;
    refillLandscapeAndContinue(state, rng);
  } else {
    const bonusText = bonus > 0 ? ` + ${bonus}` : '';
    pushLog(
      state,
      `${player.name} missed ${targetCard.name} (${diceSum}${bonusText} = ${total} vs ${targetNumber}) and must discard 1 card.`,
      'fail'
    );

    if (player.hand.length > 0) {
      state.pendingAction = {
        type: 'discard_fail',
        playerId: player.id,
        targetName: targetCard.name,
      };
      state.refillAfterPending = false;
      state.advanceTurnAfterPending = true;
    } else {
      advanceTurn(state);
    }
  }
}

export function actionAttemptCapture(
  state: GameState,
  playerId: string,
  payload: CapturePayload,
  rng: Rng = Math.random
): void {
  const player = assertCurrentPlayer(state, playerId);
  const targetCard = state.landscape.find((c) => c.id === payload.targetCardId);
  if (!targetCard || !targetCard.thresholds) {
    throw new Error('Selected target is not a capturable Landscape card.');
  }

  const uniqueCardIds = Array.from(new Set(payload.cardIds));
  if (uniqueCardIds.length !== payload.cardIds.length) {
    throw new Error('Duplicate card selected.');
  }
  const playedCards = uniqueCardIds.map((id) => {
    const found = player.hand.find((c) => c.id === id);
    if (!found) throw new Error('You do not hold one of the selected cards.');
    return found;
  });

  const validTypes = getValidAttackTypes(playedCards);
  if (!validTypes.includes(payload.attackType)) {
    throw new Error(`Those cards cannot perform a ${payload.attackType}.`);
  }

  const uniqueOneTimeIds = Array.from(new Set(payload.oneTimeIds ?? []));
  for (const otId of uniqueOneTimeIds) {
    const found = player.enhancements.find((e) => e.id === otId && e.isOneTime);
    if (!found) {
      throw new Error('Invalid one-time Enhancement selected.');
    }
  }

  const mods = computeCaptureBonus(
    player.enhancements,
    payload.attackType,
    uniqueOneTimeIds
  );
  const diceCount = Math.min(MAX_DICE, playedCards.length + mods.extraDice);
  const dice = rollDragonwoodDice(diceCount, rng);
  const diceSum = dice.reduce((a, b) => a + b, 0);
  const total = diceSum + mods.bonus;
  const targetNumber = targetCard.thresholds[payload.attackType];

  // Charmed Cloak: offer a single-die reroll before locking in a failed attempt
  if (total < targetNumber && mods.hasReroll) {
    state.pendingAction = {
      type: 'reroll_decision',
      playerId: player.id,
      targetCardId: targetCard.id,
      attackType: payload.attackType,
      playedCardIds: uniqueCardIds,
      oneTimeIds: uniqueOneTimeIds,
      dice,
      bonus: mods.bonus,
      targetNumber,
    };
    state.lastRoll = {
      id: state.nextSeq++,
      playerId: player.id,
      playerName: player.name,
      targetCard,
      attackType: payload.attackType,
      dice: [...dice],
      bonus: mods.bonus,
      total,
      targetNumber,
      success: false,
      usedOneTimes: [],
      playedCount: uniqueCardIds.length,
      timestamp: Date.now(),
    };
    pushLog(
      state,
      `${player.name} rolled ${diceSum}${mods.bonus > 0 ? ` + ${mods.bonus}` : ''} = ${total} vs ${targetNumber} — deciding whether to reroll with Charmed Cloak!`,
      'info'
    );
    return;
  }

  finalizeCaptureOutcome(
    state,
    player,
    targetCard,
    payload.attackType,
    uniqueCardIds,
    uniqueOneTimeIds,
    dice,
    mods.bonus,
    targetNumber,
    undefined,
    rng
  );
}

export function actionRerollDecision(
  state: GameState,
  playerId: string,
  dieIndex: number | null,
  rng: Rng = Math.random
): void {
  if (state.phase !== 'playing') throw new Error('Game is already over.');
  const pending = state.pendingAction;
  if (!pending || pending.type !== 'reroll_decision') {
    throw new Error('No reroll decision is pending.');
  }
  if (pending.playerId !== playerId) {
    throw new Error('Not your reroll decision.');
  }

  const player = getPlayer(state, playerId);
  const targetCard = state.landscape.find((c) => c.id === pending.targetCardId);
  if (!targetCard) throw new Error('Target card missing from Landscape.');

  const dice = pending.dice.slice();
  let rerolledIndex: number | undefined;
  if (dieIndex !== null) {
    if (dieIndex < 0 || dieIndex >= dice.length) {
      throw new Error('Invalid die index.');
    }
    const oldVal = dice[dieIndex];
    dice[dieIndex] = rollDragonwoodDie(rng);
    rerolledIndex = dieIndex;
    pushLog(
      state,
      `${player.name} used Charmed Cloak to reroll a ${oldVal} → ${dice[dieIndex]}!`,
      'info'
    );
  }

  state.pendingAction = null;
  finalizeCaptureOutcome(
    state,
    player,
    targetCard,
    pending.attackType,
    pending.playedCardIds,
    pending.oneTimeIds,
    dice,
    pending.bonus,
    pending.targetNumber,
    rerolledIndex,
    rng
  );
}

function finishAfterPendingResolved(state: GameState, rng: Rng): void {
  state.pendingAction = null;
  if (state.refillAfterPending) {
    refillLandscapeAndContinue(state, rng);
  } else {
    checkHandLimitOrAdvance(state);
  }
}

export function actionResolvePendingCard(
  state: GameState,
  playerId: string,
  cardId: string,
  rng: Rng = Math.random
): void {
  if (state.phase !== 'playing') throw new Error('Game is already over.');
  const pending = state.pendingAction;
  if (!pending) throw new Error('No pending action to resolve.');

  const player = getPlayer(state, playerId);
  const cardIndex = player.hand.findIndex((c) => c.id === cardId);
  if (cardIndex === -1) throw new Error('Selected card is not in your hand.');

  if (pending.type === 'discard_fail') {
    if (pending.playerId !== playerId) throw new Error('Not your discard.');
    const [discarded] = player.hand.splice(cardIndex, 1);
    state.adventurerDiscard.push(discarded);
    finishAfterPendingResolved(state, rng);
    return;
  }

  if (pending.type === 'discard_limit') {
    if (!pending.playerIds.includes(playerId)) {
      throw new Error('You do not need to discard.');
    }
    const [discarded] = player.hand.splice(cardIndex, 1);
    state.adventurerDiscard.push(discarded);
    if (player.hand.length <= HAND_LIMIT) {
      pending.playerIds = pending.playerIds.filter((id) => id !== playerId);
    }
    if (pending.playerIds.length === 0) {
      finishAfterPendingResolved(state, rng);
    }
    return;
  }

  if (pending.type === 'event_thunder') {
    if (!pending.playerIds.includes(playerId) || pending.choices[playerId]) {
      throw new Error('You have already chosen or are not affected.');
    }
    pending.choices[playerId] = cardId;
    if (Object.keys(pending.choices).length >= pending.playerIds.length) {
      for (const pid of pending.playerIds) {
        const p = getPlayer(state, pid);
        const idx = p.hand.findIndex((c) => c.id === pending.choices[pid]);
        if (idx !== -1) {
          const [removed] = p.hand.splice(idx, 1);
          state.adventurerDiscard.push(removed);
        }
      }
      pushLog(
        state,
        'Thunder Storm passes — every player discarded 1 card.',
        'event'
      );
      finishAfterPendingResolved(state, rng);
    }
    return;
  }

  if (pending.type === 'event_wind') {
    if (!pending.playerIds.includes(playerId) || pending.choices[playerId]) {
      throw new Error('You have already chosen or are not affected.');
    }
    pending.choices[playerId] = cardId;
    if (Object.keys(pending.choices).length >= pending.playerIds.length) {
      // Remove all chosen cards simultaneously before distributing left (index + 1) % n
      const transfers: Array<{ recipientIndex: number; card: AdventurerCard }> = [];
      for (const pid of pending.playerIds) {
        const pIdx = state.players.findIndex((p) => p.id === pid);
        const p = state.players[pIdx];
        const cIdx = p.hand.findIndex((c) => c.id === pending.choices[pid]);
        if (cIdx !== -1) {
          const [removed] = p.hand.splice(cIdx, 1);
          transfers.push({
            recipientIndex: (pIdx + 1) % state.players.length,
            card: removed,
          });
        }
      }
      for (const t of transfers) {
        state.players[t.recipientIndex].hand.push(t.card);
      }
      pushLog(
        state,
        'Wind Storm settles — every player passed 1 card to the left!',
        'event'
      );
      finishAfterPendingResolved(state, rng);
    }
    return;
  }

  throw new Error('Pending action does not accept a card selection.');
}

/** Returns the bot IDs currently required to act (for server scheduling). */
export function getWaitingPlayerIds(state: GameState): string[] {
  if (state.phase !== 'playing') return [];
  const p = state.pendingAction;
  if (!p) {
    return [state.players[state.currentPlayerIndex].id];
  }
  switch (p.type) {
    case 'discard_fail':
    case 'reroll_decision':
      return [p.playerId];
    case 'discard_limit':
      return p.playerIds.slice();
    case 'event_thunder':
    case 'event_wind':
      return p.playerIds.filter((id) => !p.choices[id]);
  }
}

function pickWeakestCardForDiscard(hand: readonly AdventurerCard[]): string {
  const suitCards = hand.filter(
    (c): c is Extract<AdventurerCard, { kind: 'suit' }> => c.kind === 'suit'
  );
  if (suitCards.length === 0) return hand[0].id;

  const suitCounts = new Map<string, number>();
  const valCounts = new Map<number, number>();
  for (const c of suitCards) {
    suitCounts.set(c.suit, (suitCounts.get(c.suit) ?? 0) + 1);
    valCounts.set(c.value, (valCounts.get(c.value) ?? 0) + 1);
  }
  const valueSet = new Set(suitCards.map((c) => c.value));

  let worst = suitCards[0];
  let worstScore = Infinity;

  for (const c of suitCards) {
    let score = 0;
    score += ((suitCounts.get(c.suit) ?? 1) - 1) * 1.6;
    score += ((valCounts.get(c.value) ?? 1) - 1) * 2.4;
    if (valueSet.has(c.value - 1)) score += 1.1;
    if (valueSet.has(c.value + 1)) score += 1.1;
    // Slight preference to shed extreme isolated numbers
    if (c.value === 1 || c.value === 12) score -= 0.15;
    if (score < worstScore) {
      worstScore = score;
      worst = c;
    }
  }
  return worst.id;
}

function generateValidCombinations(
  hand: readonly AdventurerCard[]
): Array<{ cardIds: string[]; attackType: AttackType }> {
  const suitCards = hand.filter(
    (c): c is Extract<AdventurerCard, { kind: 'suit' }> => c.kind === 'suit'
  );
  const results: Array<{ cardIds: string[]; attackType: AttackType }> = [];
  const seen = new Set<string>();

  const add = (cards: readonly AdventurerCard[], attackType: AttackType) => {
    const ids = cards.map((c) => c.id).sort();
    const key = `${attackType}:${ids.join(',')}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push({ cardIds: ids, attackType });
    }
  };

  // 1-card plays (limit to 1 representative)
  if (suitCards.length > 0) {
    const first = [suitCards[0]];
    add(first, 'strike');
    add(first, 'stomp');
    add(first, 'scream');
  }

  // Stomp: groups of same value (up to 6)
  const byValue = new Map<number, Extract<AdventurerCard, { kind: 'suit' }>[]>();
  for (const c of suitCards) {
    const arr = byValue.get(c.value) ?? [];
    arr.push(c);
    byValue.set(c.value, arr);
  }
  for (const group of byValue.values()) {
    for (let len = 2; len <= Math.min(MAX_DICE, group.length); len += 1) {
      add(group.slice(0, len), 'stomp');
    }
  }

  // Scream: groups of same suit (up to 6)
  const bySuit = new Map<string, Extract<AdventurerCard, { kind: 'suit' }>[]>();
  for (const c of suitCards) {
    const arr = bySuit.get(c.suit) ?? [];
    arr.push(c);
    bySuit.set(c.suit, arr);
  }
  for (const group of bySuit.values()) {
    for (let len = 2; len <= Math.min(MAX_DICE, group.length); len += 1) {
      add(group.slice(0, len), 'scream');
    }
  }

  // Strike: consecutive runs of unique values (pick 1 card per value)
  const sortedUniqueVals = Array.from(byValue.keys()).sort((a, b) => a - b);
  for (let i = 0; i < sortedUniqueVals.length; i += 1) {
    const run: Extract<AdventurerCard, { kind: 'suit' }>[] = [
      byValue.get(sortedUniqueVals[i])![0],
    ];
    for (let j = i + 1; j < sortedUniqueVals.length && run.length < MAX_DICE; j += 1) {
      if (sortedUniqueVals[j] === sortedUniqueVals[j - 1] + 1) {
        run.push(byValue.get(sortedUniqueVals[j])![0]);
        add(run, 'strike');
      } else {
        break;
      }
    }
  }

  return results;
}

export function chooseBotAction(state: GameState, botId: string): BotAction {
  const player = getPlayer(state, botId);
  const pending = state.pendingAction;

  if (pending) {
    if (pending.type === 'reroll_decision') {
      let minIdx = 0;
      for (let i = 1; i < pending.dice.length; i += 1) {
        if (pending.dice[i] < pending.dice[minIdx]) minIdx = i;
      }
      return { type: 'reroll', dieIndex: minIdx };
    }
    return { type: 'pending_card', cardId: pickWeakestCardForDiscard(player.hand) };
  }

  if (player.hand.length === 0) {
    return { type: 'reload' };
  }

  const combos = generateValidCombinations(player.hand);
  const oneTimeItems = player.enhancements.filter((e) => e.isOneTime);
  const oneTimeSubsets: string[][] = [[]];
  for (const ot of oneTimeItems) {
    const len = oneTimeSubsets.length;
    for (let i = 0; i < len; i += 1) {
      oneTimeSubsets.push([...oneTimeSubsets[i], ot.id]);
    }
  }

  const isFinalRound = state.finalTurnsRemaining !== null;
  let bestScore = -Infinity;
  let bestPayload: CapturePayload | null = null;
  let bestProb = 0;
  let fallbackPayload: CapturePayload | null = null;
  let fallbackProb = -1;

  for (const target of state.landscape) {
    if (!target.thresholds) continue;
    const baseValue = target.kind === 'creature' ? target.vp + 0.6 : 3.2;
    const dragonBonus = target.isDragon ? 1.5 : 0;

    for (const combo of combos) {
      const targetNum = target.thresholds[combo.attackType];
      for (const otIds of oneTimeSubsets) {
        // Save one-time items unless fighting high value targets (>= 4 VP or Dragon)
        if (otIds.length > 0 && !(target.vp >= 4 || target.isDragon || isFinalRound)) {
          continue;
        }
        const mods = computeCaptureBonus(player.enhancements, combo.attackType, otIds);
        const diceCount = Math.min(MAX_DICE, combo.cardIds.length + mods.extraDice);
        const winProb = computeWinProbability(
          diceCount,
          mods.bonus,
          targetNum,
          mods.hasReroll
        );

        if (winProb > fallbackProb) {
          fallbackProb = winProb;
          fallbackPayload = {
            targetCardId: target.id,
            cardIds: combo.cardIds,
            attackType: combo.attackType,
            oneTimeIds: otIds,
          };
        }

        const oneTimeCost = otIds.length * 1.4;
        const cardEfficiencyCost = combo.cardIds.length * 0.25;
        const ev =
          winProb * (baseValue + dragonBonus) -
          (1 - winProb) * 1.1 -
          oneTimeCost -
          cardEfficiencyCost;

        if (ev > bestScore) {
          bestScore = ev;
          bestProb = winProb;
          bestPayload = {
            targetCardId: target.id,
            cardIds: combo.cardIds,
            attackType: combo.attackType,
            oneTimeIds: otIds,
          };
        }
      }
    }
  }

  const mustAttack = player.hand.length >= HAND_LIMIT;
  if (mustAttack) {
    if (bestPayload && bestProb >= 0.35) return { type: 'capture', payload: bestPayload };
    if (fallbackPayload) return { type: 'capture', payload: fallbackPayload };
  }

  const minProbThreshold = isFinalRound ? 0.35 : player.hand.length >= 7 ? 0.45 : 0.62;
  if (bestPayload && bestProb >= minProbThreshold && bestScore > 0.3) {
    return { type: 'capture', payload: bestPayload };
  }

  return { type: 'reload' };
}

export function sanitizeGameStateForPlayer(
  state: GameState,
  viewerId: string
): ClientGameView {
  const players: PublicPlayerState[] = state.players.map((p) => {
    const creatureVp = p.capturedCreatures.reduce((acc, c) => acc + c.vp, 0);
    const pub: PublicPlayerState = {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      isBot: p.isBot,
      connected: p.connected,
      handCount: p.hand.length,
      capturedCreatures: p.capturedCreatures,
      enhancements: p.enhancements,
      creatureVp,
      creatureCount: p.capturedCreatures.length,
    };
    if (p.id === viewerId) {
      pub.hand = p.hand;
    }
    return pub;
  });

  const dragonsRemaining = countDragonsRemaining(state);
  const inDragonTerritory =
    state.dragonwoodDeck.length <= Math.ceil(state.initialDragonwoodDeckSize / 2);

  return {
    phase: state.phase,
    viewerId,
    players,
    currentPlayerIndex: state.currentPlayerIndex,
    adventurerDeckCount: state.adventurerDeck.length,
    adventurerDiscardCount: state.adventurerDiscard.length,
    adventurerReshuffles: state.adventurerReshuffles,
    dragonwoodDeckCount: state.dragonwoodDeck.length,
    dragonwoodDiscardCount: state.dragonwoodDiscard.length,
    dragonsRemaining,
    inDragonTerritory,
    landscape: state.landscape,
    pendingAction: state.pendingAction,
    finalTurnsRemaining: state.finalTurnsRemaining,
    endReason: state.endReason,
    lastRoll: state.lastRoll,
    activeEvent: state.activeEvent,
    log: state.log,
    scores: state.scores,
    turnNumber: state.turnNumber,
  };
}
