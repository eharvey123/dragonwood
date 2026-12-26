import React from 'react';
import type { AdventurerCard as AdventurerCardType } from '../../shared/types.ts';
import { SUIT_META } from '../../shared/cards.ts';
import {
  AdventurerCardBackArt,
  DragonwoodCardBackArt,
  LadybugArt,
} from '../art/CardArt.tsx';
import { SuitIcon } from './SuitIcon.tsx';

interface Props {
  card: AdventurerCardType;
  selected?: boolean;
  selectionOrder?: number;
  disabled?: boolean;
  dangerHighlight?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export const AdventurerCard: React.FC<Props> = ({
  card,
  selected = false,
  selectionOrder,
  disabled = false,
  dangerHighlight = false,
  onClick,
  size = 'md',
}) => {
  const dims =
    size === 'sm'
      ? 'w-[60px] h-[86px] p-1'
      : 'w-[74px] sm:w-[82px] h-[102px] sm:h-[110px] p-1.5';

  if (card.kind === 'ladybug') {
    return (
      <div
        className={`relative rounded-xl border-2 border-[#d96b27] bg-[#f7efd7] shadow-lg overflow-hidden ${dims}`}
      >
        <LadybugArt className="w-full h-full rounded-lg" />
      </div>
    );
  }

  const meta = SUIT_META[card.suit];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative rounded-xl border-2 flex flex-col justify-between select-none transition-all duration-150 focus:outline-none ${dims} ${
        disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
      } ${
        dangerHighlight
          ? 'ring-2 ring-[#ff7c6b] hover:-translate-y-3 hover:ring-[#ffd27a]'
          : selected
            ? 'ring-3 ring-[#ffe478] -translate-y-4 shadow-[0_0_20px_rgba(255,224,110,0.65),0_16px_22px_rgba(0,0,0,0.65)] z-20'
            : 'hover:-translate-y-2.5 hover:z-10 shadow-[0_8px_16px_rgba(0,0,0,0.5)]'
      }`}
      style={{
        background: `linear-gradient(155deg, #fff9ea 0%, ${meta.bg} 100%)`,
        borderColor: meta.color,
      }}
      title={`${meta.label} ${card.value}`}
    >
      {/* Inner delicate frame */}
      <div
        className="pointer-events-none absolute inset-[3px] rounded-[8px] border opacity-35"
        style={{ borderColor: meta.dark }}
      />

      {/* Top-left rank & suit */}
      <div className="relative z-10 flex items-start justify-between w-full leading-none">
        <div className="flex flex-col items-center">
          <span
            className={`font-title font-extrabold leading-none ${
              size === 'sm' ? 'text-sm' : 'text-lg sm:text-xl'
            }`}
            style={{ color: meta.dark }}
          >
            {card.value}
          </span>
          <SuitIcon
            suit={card.suit}
            className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'}
          />
        </div>
        {selectionOrder !== undefined && (
          <span className="w-5 h-5 rounded-full bg-[#e8b848] border border-[#3d2506] text-[#241606] text-[10px] font-title font-extrabold flex items-center justify-center shadow">
            {selectionOrder}
          </span>
        )}
      </div>

      {/* Central crest medallion */}
      <div className="relative z-10 flex-1 flex items-center justify-center">
        <div
          className={`rounded-full flex items-center justify-center border shadow-inner ${
            size === 'sm' ? 'w-8 h-8' : 'w-11 h-11'
          }`}
          style={{
            backgroundColor: '#fffdf5',
            borderColor: `${meta.color}88`,
          }}
        >
          <SuitIcon
            suit={card.suit}
            className={size === 'sm' ? 'w-5 h-5' : 'w-7 h-7'}
          />
        </div>
      </div>

      {/* Bottom-right upright rank for instant readability */}
      <div className="relative z-10 flex items-end justify-between w-full leading-none">
        <span
          className="text-[9px] font-title uppercase tracking-wider font-bold opacity-75"
          style={{ color: meta.dark }}
        >
          {meta.label}
        </span>
        <span
          className={`font-title font-extrabold leading-none ${
            size === 'sm' ? 'text-xs' : 'text-sm'
          }`}
          style={{ color: meta.dark }}
        >
          {card.value}
        </span>
      </div>
    </button>
  );
};

export const CardBack: React.FC<{
  deck: 'dragonwood' | 'adventurer';
  className?: string;
}> = ({ deck, className = 'w-[92px] h-[128px]' }) => (
  <div
    className={`rounded-xl overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.6)] border border-[#f5d27a]/45 ${className}`}
  >
    {deck === 'dragonwood' ? (
      <DragonwoodCardBackArt className="w-full h-full" />
    ) : (
      <AdventurerCardBackArt className="w-full h-full" />
    )}
  </div>
);
