import React from 'react';
import { Layers, Sparkles, X, Zap } from 'lucide-react';
import type {
  AdventurerCard,
  AttackType,
  DragonwoodCard,
} from '../../shared/types.ts';
import {
  computeCaptureBonus,
  computeWinProbability,
  getAttackLabel,
  getValidAttackTypes,
  MAX_DICE,
} from '../../shared/rules.ts';
import { AttackIcon } from './SuitIcon.tsx';

interface Props {
  isMyTurn: boolean;
  isBlockedByPending: boolean;
  currentTurnName: string;
  handCount: number;
  selectedCards: AdventurerCard[];
  selectedTarget: DragonwoodCard | null;
  ownedEnhancements: DragonwoodCard[];
  selectedOneTimeIds: string[];
  onToggleOneTime: (id: string) => void;
  onCapture: (attackType: AttackType) => void;
  onReload: () => void;
  onClearSelection: () => void;
}

export const CaptureBar: React.FC<Props> = ({
  isMyTurn,
  isBlockedByPending,
  currentTurnName,
  handCount,
  selectedCards,
  selectedTarget,
  ownedEnhancements,
  selectedOneTimeIds,
  onToggleOneTime,
  onCapture,
  onReload,
  onClearSelection,
}) => {
  const validAttacks = getValidAttackTypes(selectedCards);
  const oneTimeItems = ownedEnhancements.filter((e) => e.isOneTime);

  if (!isMyTurn) {
    return (
      <div className="dw-wood-bar rounded-xl px-4 py-2 flex items-center justify-center gap-2 text-sm text-[#f6ecd6]/85">
        <Sparkles className="w-4 h-4 text-[#f5d27a]" />
        <span>
          Waiting for <strong className="text-[#ffe28a]">{currentTurnName}</strong> to act…
        </span>
      </div>
    );
  }

  if (isBlockedByPending) {
    return null;
  }

  return (
    <div className="dw-wood-bar rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5">
      {/* Left: Reload + clear + guidance */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onReload}
          className="dw-btn-emerald px-3.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
          title="Draw 1 Adventurer card (9-card hand limit)"
        >
          <Layers className="w-3.5 h-3.5" />
          Reload (+1 Card)
        </button>

        {(selectedCards.length > 0 || selectedTarget) && (
          <button
            type="button"
            onClick={onClearSelection}
            className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-[#f6ecd6]/85 inline-flex items-center gap-1 cursor-pointer"
            title="Clear selection"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}

        <div className="text-xs text-[#f6ecd6]/85 hidden md:block">
          {!selectedTarget && selectedCards.length === 0 && (
            <span>
              Select a <strong className="text-[#ffe28a]">Landscape card</strong> &amp; Adventurer cards to Capture, or Reload.
              {handCount >= 9 && (
                <strong className="text-[#ff9c8a] ml-1">Hand full (9/9)!</strong>
              )}
            </span>
          )}
          {selectedTarget && selectedCards.length === 0 && (
            <span>
              Now select Adventurer cards to attack{' '}
              <strong className="text-[#ffe28a]">{selectedTarget.name}</strong>.
            </span>
          )}
          {!selectedTarget && selectedCards.length > 0 && validAttacks.length > 0 && (
            <span>
              Valid: <strong className="text-[#ffe28a]">{validAttacks.map(getAttackLabel).join(' / ')}</strong> — click a Landscape target!
            </span>
          )}
          {selectedCards.length > 0 && validAttacks.length === 0 && (
            <span className="text-[#ff9c8a] font-semibold">
              Not a valid set — need a run (Strike), matching #s (Stomp), or same suit (Scream).
            </span>
          )}
        </div>
      </div>

      {/* Right: One-time enhancement toggles & Attack buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {oneTimeItems.length > 0 && selectedTarget && validAttacks.length > 0 && (
          <div className="flex items-center gap-1.5 pr-1 border-r border-white/15">
            {oneTimeItems.map((ot) => {
              const active = selectedOneTimeIds.includes(ot.id);
              return (
                <button
                  key={ot.id}
                  type="button"
                  onClick={() => onToggleOneTime(ot.id)}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-title font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#c9963b] border-[#fff0b8] text-[#1c1005] shadow-[0_0_12px_rgba(255,216,107,0.65)]'
                      : 'bg-[#54317a]/70 border-[#c49ef0]/60 text-[#f2e8ff] hover:bg-[#693f94]'
                  }`}
                  title={ot.description}
                >
                  <Zap className="w-3 h-3" />
                  {ot.templateId === 'lightning-bolt' ? '+4 Bolt' : '+1 Die'}
                </button>
              );
            })}
          </div>
        )}

        {selectedTarget?.thresholds && validAttacks.length > 0 && (
          <div className="flex items-center gap-1.5">
            {validAttacks.map((atk) => {
              const targetNum = selectedTarget.thresholds![atk];
              const mods = computeCaptureBonus(
                ownedEnhancements,
                atk,
                selectedOneTimeIds
              );
              const diceCount = Math.min(MAX_DICE, selectedCards.length + mods.extraDice);
              const prob = computeWinProbability(
                diceCount,
                mods.bonus,
                targetNum,
                mods.hasReroll
              );
              const pct = Math.round(prob * 100);
              const pctColor =
                pct >= 75
                  ? 'text-[#9bffb0]'
                  : pct >= 45
                    ? 'text-[#ffe478]'
                    : 'text-[#ff9c8a]';

              return (
                <button
                  key={atk}
                  type="button"
                  onClick={() => onCapture(atk)}
                  className="dw-btn-gold px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <AttackIcon type={atk} className="w-3.5 h-3.5" />
                  <span>{getAttackLabel(atk)}</span>
                  <span className="text-[10px] opacity-80">
                    ({diceCount}d{mods.bonus > 0 ? `+${mods.bonus}` : ''} vs {targetNum})
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-bold ${pctColor}`}
                  >
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
