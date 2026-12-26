export type Suit = 'green' | 'red' | 'orange' | 'purple' | 'blue';

export type AdventurerCard =
  | { id: string; kind: 'suit'; suit: Suit; value: number }
  | { id: string; kind: 'ladybug' };

export type AttackType = 'strike' | 'stomp' | 'scream';

export type DragonwoodCardKind = 'creature' | 'enhancement' | 'event';

export type EnhancementEffect =
  | 'strike_plus_2'
  | 'stomp_plus_2'
  | 'scream_plus_2'
  | 'all_plus_1'
  | 'all_plus_2'
  | 'reroll_once'
  | 'onetime_plus_4'
  | 'onetime_extra_die';

export type EventEffect =
  | 'sunny_day'
  | 'thunder_storm'
  | 'wind_storm'
  | 'quicksand';

export interface AttackThresholds {
  strike: number;
  stomp: number;
  scream: number;
}

export interface DragonwoodCard {
  id: string;
  templateId: string;
  name: string;
  kind: DragonwoodCardKind;
  art: string;
  vp: number;
  thresholds?: AttackThresholds;
  isDragon?: boolean;
  enhancementEffect?: EnhancementEffect;
  isOneTime?: boolean;
  eventEffect?: EventEffect;
  description: string;
}

export type AvatarId =
  | 'ranger'
  | 'knight'
  | 'mage'
  | 'bard'
  | 'druid'
  | 'alchemist';

export interface LobbySeat {
  id: string;
  name: string;
  avatar: AvatarId;
  isBot: boolean;
  isHost: boolean;
  connected: boolean;
}

export interface RoomInfo {
  code: string;
  phase: 'lobby' | 'playing' | 'ended';
  hostId: string;
  seats: LobbySeat[];
  maxPlayers: number;
}

export interface PlayerState {
  id: string;
  name: string;
  avatar: AvatarId;
  isBot: boolean;
  connected: boolean;
  hand: AdventurerCard[];
  capturedCreatures: DragonwoodCard[];
  enhancements: DragonwoodCard[];
}

export interface PublicPlayerState {
  id: string;
  name: string;
  avatar: AvatarId;
  isBot: boolean;
  connected: boolean;
  handCount: number;
  /** Only populated for the viewing player; omitted/empty for opponents */
  hand?: AdventurerCard[];
  capturedCreatures: DragonwoodCard[];
  enhancements: DragonwoodCard[];
  creatureVp: number;
  creatureCount: number;
}

export type PendingAction =
  | { type: 'discard_fail'; playerId: string; targetName: string }
  | { type: 'discard_limit'; playerIds: string[] }
  | {
      type: 'reroll_decision';
      playerId: string;
      targetCardId: string;
      attackType: AttackType;
      playedCardIds: string[];
      oneTimeIds: string[];
      dice: number[];
      bonus: number;
      targetNumber: number;
      rerolledIndex?: number;
    }
  | {
      type: 'event_thunder';
      playerIds: string[];
      choices: Record<string, string>;
    }
  | {
      type: 'event_wind';
      playerIds: string[];
      choices: Record<string, string>;
    };

export interface LastRollResult {
  id: number;
  playerId: string;
  playerName: string;
  targetCard: DragonwoodCard;
  attackType: AttackType;
  dice: number[];
  rerolledIndex?: number;
  bonus: number;
  total: number;
  targetNumber: number;
  success: boolean;
  usedOneTimes: string[];
  playedCount: number;
  timestamp: number;
}

export interface ActiveEventBanner {
  id: number;
  card: DragonwoodCard;
  summary: string;
  timestamp: number;
}

export interface LogEntry {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'fail' | 'event' | 'dragon' | 'ladybug';
  timestamp: number;
}

export interface ScoreRow {
  playerId: string;
  playerName: string;
  avatar: AvatarId;
  isBot: boolean;
  creatureVp: number;
  creatureCount: number;
  mostCreaturesBonus: number;
  totalVp: number;
  rank: number;
  dragonsSlain: number;
  capturedCreatures: DragonwoodCard[];
}

export interface GameState {
  phase: 'playing' | 'ended';
  players: PlayerState[];
  currentPlayerIndex: number;
  adventurerDeck: AdventurerCard[];
  adventurerDiscard: AdventurerCard[];
  adventurerReshuffles: number;
  dragonwoodDeck: DragonwoodCard[];
  dragonwoodDiscard: DragonwoodCard[];
  initialDragonwoodDeckSize: number;
  landscape: DragonwoodCard[];
  pendingAction: PendingAction | null;
  /** Used when an interactive event fires during a Landscape refill */
  refillAfterPending: boolean;
  /** Should current player's turn advance once pendingAction finishes? */
  advanceTurnAfterPending: boolean;
  finalTurnsRemaining: number | null;
  endReason: 'both_dragons' | 'deck_exhausted' | null;
  lastRoll: LastRollResult | null;
  activeEvent: ActiveEventBanner | null;
  log: LogEntry[];
  nextSeq: number;
  scores: ScoreRow[] | null;
  removedCount: number;
  turnNumber: number;
}

export interface ClientGameView {
  phase: 'playing' | 'ended';
  viewerId: string;
  players: PublicPlayerState[];
  currentPlayerIndex: number;
  adventurerDeckCount: number;
  adventurerDiscardCount: number;
  adventurerReshuffles: number;
  dragonwoodDeckCount: number;
  dragonwoodDiscardCount: number;
  dragonsRemaining: number;
  inDragonTerritory: boolean;
  landscape: DragonwoodCard[];
  pendingAction: PendingAction | null;
  finalTurnsRemaining: number | null;
  endReason: 'both_dragons' | 'deck_exhausted' | null;
  lastRoll: LastRollResult | null;
  activeEvent: ActiveEventBanner | null;
  log: LogEntry[];
  scores: ScoreRow[] | null;
  turnNumber: number;
}

export interface CapturePayload {
  targetCardId: string;
  cardIds: string[];
  attackType: AttackType;
  oneTimeIds: string[];
}

export type BotAction =
  | { type: 'reload' }
  | { type: 'capture'; payload: CapturePayload }
  | { type: 'reroll'; dieIndex: number | null }
  | { type: 'pending_card'; cardId: string };
