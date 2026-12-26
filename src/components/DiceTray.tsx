import React from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import type { LastRollResult, PendingAction } from '../../shared/types.ts';
import { getAttackLabel } from '../../shared/rules.ts';

interface Props {
  lastRoll: LastRollResult | null;
  pendingReroll: Extract<PendingAction, { type: 'reroll_decision' }> | null;
  viewerId: string;
  onRerollDie: (dieIndex: number | null) => void;
}

/** Pip positions for Dragonwood custom die faces 1, 2, 3, 4 */
const PIP_LAYOUT: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
};

const GemstoneDie: React.FC<{
  value: number;
  index: number;
  clickable?: boolean;
  wasRerolled?: boolean;
  onClick?: () => void;
}> = ({ value, index, clickable = false, wasRerolled = false, onClick }) => {
  const pips = PIP_LAYOUT[value] ?? PIP_LAYOUT[1];
  return (
    <button
      type="button"
      disabled={!clickable}
      onClick={onClick}
      className={`relative w-11 h-11 rounded-xl border-2 flex items-center justify-center dw-die-tumble transition-transform ${
        clickable
          ? 'cursor-pointer border-[#ffe478] bg-gradient-to-br from-[#6a3cb0] to-[#341a63] hover:scale-110 shadow-[0_0_16px_rgba(255,228,120,0.75)]'
          : wasRerolled
            ? 'border-[#7ee8fa] bg-gradient-to-br from-[#2b7a99] to-[#133b52] shadow-[0_0_12px_rgba(126,232,250,0.65)]'
            : 'border-[#e8bf68] bg-gradient-to-br from-[#b8322a] to-[#631410] shadow-[0_4px_12px_rgba(0,0,0,0.55)]'
      }`}
      style={{ animationDelay: `${index * 65}ms` }}
      title={clickable ? `Click to reroll die (${value})` : `Rolled ${value}`}
    >
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        {pips.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="10.5" fill="#fff6d9" />
        ))}
      </svg>
      <span className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#1a2b20] border border-[#e8bf68] text-[9px] font-title font-bold text-[#f6ecd6] flex items-center justify-center">
        {value}
      </span>
    </button>
  );
};

export const DiceTray: React.FC<Props> = ({
  lastRoll,
  pendingReroll,
  viewerId,
  onRerollDie,
}) => {
  if (!lastRoll && !pendingReroll) {
    return (
      <div className="flex items-center justify-center gap-2 text-[#f6ecd6]/60 text-sm italic py-1.5">
        <Dices className="w-4 h-4 text-[#c9963b]/80" />
        <span>Custom Dragonwood Dice: 1 · 2 · 2 · 3 · 3 · 4</span>
      </div>
    );
  }

  const isMyReroll = Boolean(pendingReroll && pendingReroll.playerId === viewerId);
  const dice = pendingReroll ? pendingReroll.dice : lastRoll!.dice;
  const diceSum = dice.reduce((a, b) => a + b, 0);
  const bonus = pendingReroll ? pendingReroll.bonus : lastRoll!.bonus;
  const total = diceSum + bonus;
  const target = pendingReroll ? pendingReroll.targetNumber : lastRoll!.targetNumber;
  const success = !pendingReroll && lastRoll!.success;
  const rollKey = pendingReroll ? `reroll-${dice.join('-')}` : `roll-${lastRoll!.id}`;

  return (
    <div
      key={rollKey}
      className={`dw-wood-bar rounded-xl px-3.5 py-1.5 flex flex-wrap items-center justify-center gap-3 max-w-full shrink-0 ${
        pendingReroll
          ? 'border-[#c49ef0] shadow-[0_0_24px_rgba(164,123,200,0.45)]'
          : success
            ? 'border-[#75d98c]/80'
            : 'border-[#e06b63]/80'
      }`}
    >
      <div className="text-center sm:text-left">
        <div className="text-[11px] font-title uppercase tracking-wider text-[#f5d27a]">
          {lastRoll ? `${lastRoll.playerName} · ${getAttackLabel(lastRoll.attackType)}` : 'Charmed Cloak'}
        </div>
        <div className="text-xs text-[#f6ecd6]/85">
          {lastRoll ? `vs ${lastRoll.targetCard.name} (${target})` : `Target ${target}`}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {dice.map((d, i) => (
          <GemstoneDie
            key={`${rollKey}-${i}`}
            value={d}
            index={i}
            clickable={isMyReroll}
            wasRerolled={!pendingReroll && lastRoll?.rerolledIndex === i}
            onClick={isMyReroll ? () => onRerollDie(i) : undefined}
          />
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="px-2.5 py-1 rounded-lg bg-black/35 border border-[#f5d27a]/30 text-center">
          <div className="text-[10px] uppercase tracking-wider text-[#f6ecd6]/65 font-title">
            {bonus > 0 ? `${diceSum} + ${bonus}` : 'Sum'}
          </div>
          <div className="text-lg font-title font-extrabold text-[#fff2c2] leading-none">
            {total}
          </div>
        </div>

        {pendingReroll ? (
          isMyReroll ? (
            <div className="flex flex-col sm:flex-row items-center gap-1.5">
              <span className="text-xs text-[#e3c7ff] font-semibold flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" />
                Pick a die to reroll
              </span>
              <button
                type="button"
                onClick={() => onRerollDie(null)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-title text-[#f6ecd6] cursor-pointer"
              >
                Keep
              </button>
            </div>
          ) : (
            <span className="text-xs text-[#e3c7ff] font-semibold italic">
              Deciding reroll…
            </span>
          )
        ) : (
          <span
            className={`px-2.5 py-1 rounded-lg font-title font-bold text-xs uppercase tracking-wider border ${
              success
                ? 'bg-[#2a6e3f]/90 border-[#8be8a1] text-[#e6ffea]'
                : 'bg-[#7d241e]/90 border-[#f08b82] text-[#ffe9e7]'
            }`}
          >
            {success ? 'Captured!' : 'Missed'}
          </span>
        )}
      </div>
    </div>
  );
};
