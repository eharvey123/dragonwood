import React, { useMemo, useState } from 'react';
import {
  ArrowDown01,
  BookOpen,
  Flame,
  LogOut,
  Palette,
  ScrollText,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type {
  AdventurerCard as AdventurerCardType,
  AttackType,
  ClientGameView,
  DragonwoodCard as DragonwoodCardType,
} from '../../shared/types.ts';
import {
  computeCaptureBonus,
  computeWinProbability,
  getValidAttackTypes,
  HAND_LIMIT,
  MAX_DICE,
} from '../../shared/rules.ts';
import { SUITS } from '../../shared/cards.ts';
import { DragonwoodCard } from './DragonwoodCard.tsx';
import { AdventurerCard, CardBack } from './AdventurerCard.tsx';
import { OpponentSeat } from './OpponentSeat.tsx';
import { DiceTray } from './DiceTray.tsx';
import { CaptureBar } from './CaptureBar.tsx';
import { EventBanner } from './EventModal.tsx';
import { AvatarBadge, VpShieldBadge } from './SuitIcon.tsx';
import { RulesModal } from './RulesModal.tsx';
import { VictoryModal } from './VictoryModal.tsx';
import { sound } from '../utils/sound.ts';

interface Props {
  game: ClientGameView;
  roomCode: string;
  isHost: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onReload: () => void;
  onCapture: (
    targetCardId: string,
    cardIds: string[],
    attackType: AttackType,
    oneTimeIds: string[]
  ) => void;
  onRerollDie: (dieIndex: number | null) => void;
  onPendingCard: (cardId: string) => void;
  onPlayAgain: () => void;
  onReturnLobby: () => void;
  onLeaveRoom: () => void;
}

export const GameTable: React.FC<Props> = ({
  game,
  roomCode,
  isHost,
  muted,
  onToggleMute,
  onReload,
  onCapture,
  onRerollDie,
  onPendingCard,
  onPlayAgain,
  onReturnLobby,
  onLeaveRoom,
}) => {
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [selectedOneTimeIds, setSelectedOneTimeIds] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<'number' | 'suit'>('suit');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [trophiesOpen, setTrophiesOpen] = useState(false);
  const [inspectedCard, setInspectedCard] = useState<DragonwoodCardType | null>(null);

  const me = game.players.find((p) => p.id === game.viewerId) ?? game.players[0];
  const myIndex = game.players.findIndex((p) => p.id === me.id);
  // Rotate opponents clockwise starting left of viewer
  const opponents = useMemo(() => {
    const list = [];
    for (let offset = 1; offset < game.players.length; offset += 1) {
      list.push(game.players[(myIndex + offset) % game.players.length]);
    }
    return list;
  }, [game.players, myIndex]);

  const currentPlayer = game.players[game.currentPlayerIndex];
  const isMyTurn = currentPlayer.id === me.id && game.phase === 'playing';
  const pending = game.pendingAction;

  // Determine whether viewer must pick a card for a pending discard/pass
  const pendingCardPrompt = useMemo(() => {
    if (!pending) return null;
    if (pending.type === 'discard_fail' && pending.playerId === me.id) {
      return `Capture missed against ${pending.targetName}! Click 1 card in your hand to discard.`;
    }
    if (pending.type === 'discard_limit' && pending.playerIds.includes(me.id)) {
      const over = (me.hand?.length ?? me.handCount) - HAND_LIMIT;
      return `Hand limit (${HAND_LIMIT}) exceeded! Click ${over} card${over === 1 ? '' : 's'} to discard.`;
    }
    if (
      pending.type === 'event_thunder' &&
      pending.playerIds.includes(me.id) &&
      !pending.choices[me.id]
    ) {
      return 'Thunder Storm! Click 1 card in your hand to discard.';
    }
    if (
      pending.type === 'event_wind' &&
      pending.playerIds.includes(me.id) &&
      !pending.choices[me.id]
    ) {
      return 'Wind Storm! Click 1 card in your hand to pass to the left.';
    }
    return null;
  }, [pending, me]);

  const myHandSorted = useMemo(() => {
    const raw = (me.hand ?? []).slice();
    if (sortMode === 'number') {
      raw.sort((a, b) => {
        if (a.kind !== 'suit' || b.kind !== 'suit') return 0;
        if (a.value !== b.value) return a.value - b.value;
        return SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit);
      });
    } else {
      raw.sort((a, b) => {
        if (a.kind !== 'suit' || b.kind !== 'suit') return 0;
        if (a.suit !== b.suit) return SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit);
        return a.value - b.value;
      });
    }
    return raw;
  }, [me.hand, sortMode]);

  // Filter out stale selections if cards left hand or target left landscape
  const validSelectedCardIds = selectedCardIds.filter((id) =>
    (me.hand ?? []).some((c) => c.id === id)
  );
  const selectedCards: AdventurerCardType[] = validSelectedCardIds
    .map((id) => (me.hand ?? []).find((c) => c.id === id)!)
    .filter(Boolean);
  const validTarget =
    game.landscape.find((c) => c.id === selectedTargetId) ?? null;
  const validOneTimeIds = selectedOneTimeIds.filter((id) =>
    me.enhancements.some((e) => e.id === id && e.isOneTime)
  );

  const validAttacks = useMemo(
    () => (isMyTurn && !pending ? getValidAttackTypes(selectedCards) : []),
    [isMyTurn, pending, selectedCards]
  );

  const handleToggleHandCard = (cardId: string) => {
    if (pendingCardPrompt) {
      sound.playCardClick();
      onPendingCard(cardId);
      setSelectedCardIds([]);
      setSelectedTargetId(null);
      return;
    }
    if (!isMyTurn || pending) return;
    sound.playCardClick();
    setSelectedCardIds((prev) =>
      prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : prev.length < MAX_DICE
          ? [...prev, cardId]
          : prev
    );
  };

  const handleToggleTarget = (card: DragonwoodCardType) => {
    if (!isMyTurn || pending) {
      setInspectedCard(card);
      return;
    }
    sound.playCardClick();
    setSelectedTargetId((prev) => (prev === card.id ? null : card.id));
  };

  const handleToggleOneTime = (id: string) => {
    sound.playCardClick();
    setSelectedOneTimeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExecuteCapture = (attackType: AttackType) => {
    if (!validTarget || validSelectedCardIds.length === 0) return;
    sound.playDiceRoll();
    onCapture(validTarget.id, validSelectedCardIds, attackType, validOneTimeIds);
    setSelectedCardIds([]);
    setSelectedTargetId(null);
    setSelectedOneTimeIds([]);
  };

  const handleReloadClick = () => {
    if (!isMyTurn || pending) return;
    sound.playCardDraw();
    onReload();
    setSelectedCardIds([]);
    setSelectedTargetId(null);
    setSelectedOneTimeIds([]);
  };

  const isWaitingForPlayer = (pid: string): boolean => {
    if (!pending) return false;
    if (pending.type === 'discard_fail' || pending.type === 'reroll_decision') {
      return pending.playerId === pid;
    }
    if (pending.type === 'discard_limit') {
      return pending.playerIds.includes(pid);
    }
    return pending.playerIds.includes(pid) && !pending.choices[pid];
  };

  const recentLogs = game.log.slice(-24).reverse();

  return (
    <div className="relative z-10 h-screen w-screen overflow-hidden flex flex-col">
      {/* Top Bar */}
      <header className="shrink-0 px-3 py-1.5 flex items-center justify-between gap-2 border-b border-[#c9963b]/30 bg-[#0b1811]/75 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <span className="font-display font-black text-base sm:text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#fff5cf] to-[#c99230]">
            DRAGONWOOD
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white/10 border border-[#f5d27a]/35 font-title text-[10px] font-bold tracking-widest text-[#f5d27a]">
            {roomCode}
          </span>
          {game.finalTurnsRemaining !== null ? (
            <span className="px-2 py-0.5 rounded-md bg-[#9e2f12] border border-[#ffbf59] font-title text-[10px] font-bold uppercase text-[#fff1c9] animate-pulse">
              Final Round ({game.finalTurnsRemaining} left)
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#2a5c39]/50 border border-[#78c98e]/40 text-[10px] font-title text-[#d4f5dd]">
              <Flame className="w-3 h-3 text-[#ffbe5c]" />
              {game.dragonsRemaining} Dragon{game.dragonsRemaining === 1 ? '' : 's'} Left
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLogOpen((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-title inline-flex items-center gap-1 border cursor-pointer transition-colors ${
              logOpen
                ? 'bg-[#c9963b]/30 border-[#f5d27a] text-[#fff2c2]'
                : 'bg-white/5 border-white/15 text-[#f6ecd6]/85 hover:bg-white/10'
            }`}
            title="Toggle Chronicle Log"
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Log</span>
          </button>
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-title bg-white/5 hover:bg-white/10 border border-white/15 text-[#f6ecd6]/85 inline-flex items-center gap-1 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#f5d27a]" />
            <span className="hidden sm:inline">Rules</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[#f6ecd6] cursor-pointer"
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-[#ff9c8a]" /> : <Volume2 className="w-3.5 h-3.5 text-[#f5d27a]" />}
          </button>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-900/50 border border-white/15 text-[#f6ecd6]/80 cursor-pointer"
            title="Leave Table"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Play Area */}
      <div className="flex-1 min-h-0 flex flex-col justify-between px-3 py-2 gap-2 relative overflow-hidden">
        {/* Opponents Row */}
        <section className="shrink-0 flex items-stretch justify-center gap-2.5 flex-wrap">
          {opponents.map((opp) => (
            <OpponentSeat
              key={opp.id}
              player={opp}
              isCurrentTurn={currentPlayer.id === opp.id && game.phase === 'playing'}
              isWaitingAction={isWaitingForPlayer(opp.id)}
              onInspectCard={setInspectedCard}
            />
          ))}
        </section>

        {/* Center Tabletop: Decks + 5-Card Landscape */}
        <section className="flex-1 min-h-0 flex flex-col items-center justify-evenly gap-1.5 overflow-y-auto pt-2 pb-1">
          {/* Event Banner if active */}
          <EventBanner
            activeEvent={game.activeEvent}
            pendingAction={pending}
            players={game.players}
            viewerId={me.id}
          />

          <div className="flex items-center justify-center gap-3 xl:gap-4 flex-wrap max-w-[1280px] w-full">
            {/* Decks column */}
            <div className="flex sm:flex-col items-center gap-2 shrink-0 pr-1 pt-1">
              {/* Dragonwood Deck */}
              <div className="relative flex flex-col items-center">
                <div className="relative">
                  <CardBack deck="dragonwood" className="w-[68px] h-[94px]" />
                  <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#133b23] border border-[#8ac995] font-title text-[10px] font-bold text-[#e6ffec] shadow">
                    {game.dragonwoodDeckCount}
                  </span>
                </div>
                <div className="mt-0.5 text-[9.5px] font-title uppercase tracking-wider text-[#bfe3c8]">
                  Wood{game.inDragonTerritory ? ' · 🐉' : ''}
                </div>
              </div>

              {/* Adventurer Deck (clickable to Reload!) */}
              <button
                type="button"
                onClick={handleReloadClick}
                disabled={!isMyTurn || Boolean(pending)}
                className={`relative flex flex-col items-center group transition-transform ${
                  isMyTurn && !pending
                    ? 'cursor-pointer hover:-translate-y-1'
                    : 'cursor-default opacity-85'
                }`}
                title={isMyTurn && !pending ? 'Click to Reload (+1 Adventurer card)' : 'Adventurer Deck'}
              >
                <div className="relative">
                  <CardBack deck="adventurer" className="w-[68px] h-[94px]" />
                  <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#691712] border border-[#f5c073] font-title text-[10px] font-bold text-[#fff3d9] shadow">
                    {game.adventurerDeckCount}
                  </span>
                  {isMyTurn && !pending && (
                    <span className="absolute inset-x-0 bottom-2 mx-auto w-fit px-1.5 py-0.5 rounded bg-black/75 border border-[#ffe478]/80 text-[9px] font-title font-bold text-[#ffe478] opacity-0 group-hover:opacity-100 transition-opacity">
                      +1 Card
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[9.5px] font-title uppercase tracking-wider text-[#f5d2b8]">
                  Deck · R{game.adventurerReshuffles}
                </div>
              </button>
            </div>

            {/* 5-Card Landscape */}
            <div className="flex items-stretch justify-center gap-2.5 xl:gap-3 flex-wrap">
              {game.landscape.map((card) => {
                const oddsByAttack: Partial<Record<AttackType, number>> = {};
                if (card.thresholds && validAttacks.length > 0) {
                  for (const atk of validAttacks) {
                    const mods = computeCaptureBonus(
                      me.enhancements,
                      atk,
                      validOneTimeIds
                    );
                    const diceCount = Math.min(
                      MAX_DICE,
                      selectedCards.length + mods.extraDice
                    );
                    oddsByAttack[atk] = computeWinProbability(
                      diceCount,
                      mods.bonus,
                      card.thresholds[atk],
                      mods.hasReroll
                    );
                  }
                }
                return (
                  <div key={card.id} className="dw-card-in">
                    <DragonwoodCard
                      card={card}
                      selected={validTarget?.id === card.id}
                      highlightedAttacks={validAttacks}
                      oddsByAttack={oddsByAttack}
                      onClick={() => handleToggleTarget(card)}
                      onInspect={setInspectedCard}
                    />
                  </div>
                );
              })}
              {game.landscape.length === 0 && (
                <div className="text-sm italic text-[#f6ecd6]/60 px-8 py-12">
                  The clearing is empty…
                </div>
              )}
            </div>
          </div>

          {/* Dice Tray */}
          <DiceTray
            lastRoll={game.lastRoll}
            pendingReroll={pending?.type === 'reroll_decision' ? pending : null}
            viewerId={me.id}
            onRerollDie={onRerollDie}
          />
        </section>

        {/* Bottom Player Console */}
        <section className="shrink-0 flex flex-col gap-1.5">
          {/* Pending Discard / Pass Alert Banner */}
          {pendingCardPrompt && (
            <div className="rounded-xl bg-[#7d241e]/92 border-2 border-[#ffb86b] px-4 py-2 text-center font-title text-xs sm:text-sm font-bold text-[#fff3d6] shadow-lg dw-turn-pulse">
              {pendingCardPrompt}
            </div>
          )}

          {/* Capture / Action Command Bar */}
          <CaptureBar
            isMyTurn={isMyTurn}
            isBlockedByPending={Boolean(pendingCardPrompt) || pending?.type === 'reroll_decision'}
            currentTurnName={currentPlayer.name}
            handCount={me.hand?.length ?? me.handCount}
            selectedCards={selectedCards}
            selectedTarget={validTarget}
            ownedEnhancements={me.enhancements}
            selectedOneTimeIds={validOneTimeIds}
            onToggleOneTime={handleToggleOneTime}
            onCapture={handleExecuteCapture}
            onReload={handleReloadClick}
            onClearSelection={() => {
              setSelectedCardIds([]);
              setSelectedTargetId(null);
              setSelectedOneTimeIds([]);
            }}
          />

          {/* Player Stats + Hand */}
          <div className="dw-wood-bar rounded-xl px-3 py-2 flex flex-col md:flex-row items-center gap-3">
            {/* Player identity, VP, Trophy button, Owned Enhancements */}
            <div className="flex md:flex-col items-center md:items-start justify-between w-full md:w-[190px] shrink-0 gap-1.5">
              <div className="flex items-center gap-2">
                <AvatarBadge avatar={me.avatar} size="md" />
                <div>
                  <div className="font-title font-bold text-xs sm:text-sm text-[#fff4d4] leading-tight">
                    {me.name} <span className="text-[#a8e0ba] text-[10px]">(You)</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <VpShieldBadge vp={me.creatureVp} size="sm" />
                    <button
                      type="button"
                      onClick={() => setTrophiesOpen(true)}
                      className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 border border-[#f5d27a]/35 text-[10px] font-title text-[#f6ecd6] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trophy className="w-3 h-3 text-[#f5d27a]" />
                      {me.creatureCount} Troph{me.creatureCount === 1 ? 'y' : 'ies'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Owned Enhancements */}
              <div className="flex items-center gap-1 flex-wrap">
                {me.enhancements.length === 0 ? (
                  <span className="text-[10px] italic text-[#f6ecd6]/45">No items yet</span>
                ) : (
                  me.enhancements.map((enh) => (
                    <button
                      key={enh.id}
                      type="button"
                      onClick={() => setInspectedCard(enh)}
                      title={`${enh.name}: ${enh.description}`}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-title font-bold inline-flex items-center gap-0.5 border cursor-pointer hover:brightness-125 ${
                        enh.isOneTime
                          ? 'bg-[#c9963b]/35 border-[#ffd86b] text-[#fff0ba]'
                          : 'bg-[#54317a]/85 border-[#c49ef0]/70 text-[#f3e8ff]'
                      }`}
                    >
                      {enh.isOneTime ? <Zap className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
                      {enh.name}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Player Hand */}
            <div className="flex-1 min-w-0 flex items-end justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 pt-2.5 px-1">
              {myHandSorted.map((card) => {
                const orderIdx = validSelectedCardIds.indexOf(card.id);
                return (
                  <AdventurerCard
                    key={card.id}
                    card={card}
                    selected={orderIdx !== -1}
                    selectionOrder={orderIdx !== -1 ? orderIdx + 1 : undefined}
                    dangerHighlight={Boolean(pendingCardPrompt)}
                    disabled={!pendingCardPrompt && (!isMyTurn || Boolean(pending))}
                    onClick={() => handleToggleHandCard(card.id)}
                  />
                );
              })}
              {myHandSorted.length === 0 && (
                <div className="text-sm italic text-[#f6ecd6]/55 py-8">
                  Your hand is empty — click Reload!
                </div>
              )}
            </div>

            {/* Sort & Hand Limit Meter */}
            <div className="flex md:flex-col items-center gap-1.5 shrink-0">
              <div
                className={`text-[11px] font-title font-bold px-2 py-0.5 rounded-md border ${
                  myHandSorted.length >= HAND_LIMIT
                    ? 'bg-[#8f241c] border-[#ffb085] text-[#fff0d4]'
                    : 'bg-black/30 border-white/15 text-[#f6ecd6]/85'
                }`}
              >
                {myHandSorted.length}/{HAND_LIMIT}
              </div>
              <button
                type="button"
                onClick={() => setSortMode((m) => (m === 'suit' ? 'number' : 'suit'))}
                className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-title text-[#f6ecd6] inline-flex items-center gap-1 cursor-pointer"
                title="Switch hand sort order"
              >
                {sortMode === 'suit' ? (
                  <>
                    <Palette className="w-3 h-3 text-[#f5d27a]" /> Suit
                  </>
                ) : (
                  <>
                    <ArrowDown01 className="w-3 h-3 text-[#f5d27a]" /> #
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Collapsible Chronicle Log Drawer */}
        {logOpen && (
          <aside className="fixed right-3 top-14 bottom-4 w-72 dw-parchment rounded-2xl p-4 z-40 flex flex-col dw-card-in">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-title font-bold text-sm uppercase tracking-wider text-[#2b1c0b] flex items-center gap-1.5">
                <ScrollText className="w-4 h-4" /> Chronicle
              </h3>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
                aria-label="Close chronicle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 text-xs leading-snug">
              {recentLogs.map((entry) => (
                <div
                  key={entry.id}
                  className={`p-2 rounded-lg border ${
                    entry.tone === 'dragon'
                      ? 'bg-[#9e3512]/15 border-[#9e3512]/40 font-semibold text-[#5e1d08]'
                      : entry.tone === 'success'
                        ? 'bg-[#2a6e3f]/15 border-[#2a6e3f]/35 text-[#174023]'
                        : entry.tone === 'fail'
                          ? 'bg-[#8f241c]/12 border-[#8f241c]/30 text-[#5c1611]'
                          : entry.tone === 'event'
                            ? 'bg-[#b5581d]/15 border-[#b5581d]/35 text-[#66310d]'
                            : entry.tone === 'ladybug'
                              ? 'bg-[#c9963b]/20 border-[#c9963b]/50 font-semibold text-[#5e3d06]'
                              : 'bg-white/50 border-[#9e742c]/25 text-[#332211]'
                  }`}
                >
                  {entry.text}
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Inspect Single Card Modal */}
      {inspectedCard && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectedCard(null)}
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setInspectedCard(null)}
              className="absolute -top-3 -right-3 z-20 p-1.5 rounded-full bg-[#241606] border border-[#f5d27a] text-[#f6ecd6] hover:scale-110 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <DragonwoodCard card={inspectedCard} size="large" />
          </div>
        </div>
      )}

      {/* My Trophies Modal */}
      {trophiesOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTrophiesOpen(false)}
        >
          <div
            className="dw-parchment rounded-2xl max-w-2xl w-full max-h-[82vh] overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-title font-bold text-lg text-[#241606] flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#c99228]" />
                Your Captured Creatures ({me.creatureVp} VP)
              </h3>
              <button
                type="button"
                onClick={() => setTrophiesOpen(false)}
                className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {me.capturedCreatures.length === 0 ? (
              <p className="italic text-[#6e5231] py-6 text-center">
                No creatures captured yet. Select cards from your hand to hunt!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5 justify-center">
                {me.capturedCreatures.map((c) => (
                  <DragonwoodCard
                    key={c.id}
                    card={c}
                    size="compact"
                    onClick={() => {
                      setTrophiesOpen(false);
                      setInspectedCard(c);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      {game.phase === 'ended' && (
        <VictoryModal
          game={game}
          isHost={isHost}
          onPlayAgain={onPlayAgain}
          onReturnLobby={onReturnLobby}
          onInspectCard={setInspectedCard}
        />
      )}
    </div>
  );
};
