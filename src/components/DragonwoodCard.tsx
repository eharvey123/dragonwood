import React from 'react';
import { Eye, Sparkles, Zap } from 'lucide-react';
import type { AttackType, DragonwoodCard as DragonwoodCardType } from '../../shared/types.ts';
import { CardArt } from '../art/CardArt.tsx';
import { AttackIcon, VpShieldBadge } from './SuitIcon.tsx';

interface Props {
  card: DragonwoodCardType;
  selected?: boolean;
  /** Attack types currently satisfied by the player's selected Adventurer cards */
  highlightedAttacks?: AttackType[];
  /** Best odds percentage per attack type if previewing */
  oddsByAttack?: Partial<Record<AttackType, number>>;
  onClick?: () => void;
  onInspect?: (card: DragonwoodCardType) => void;
  size?: 'compact' | 'normal' | 'large';
  className?: string;
}

const ATTACK_STYLES: Record<AttackType, { label: string; bg: string; active: string }> = {
  strike: {
    label: 'Strike',
    bg: 'bg-[#7d251d]/90 border-[#d97764]/60 text-[#fff0e6]',
    active: 'bg-[#c9382a] border-[#ffe38a] text-white shadow-[0_0_10px_rgba(255,212,110,0.8)]',
  },
  stomp: {
    label: 'Stomp',
    bg: 'bg-[#2a5430]/90 border-[#7fc486]/60 text-[#ecffef]',
    active: 'bg-[#358541] border-[#ffe38a] text-white shadow-[0_0_10px_rgba(255,212,110,0.8)]',
  },
  scream: {
    label: 'Scream',
    bg: 'bg-[#254978]/90 border-[#7db4f0]/60 text-[#eaf4ff]',
    active: 'bg-[#2c6cb8] border-[#ffe38a] text-white shadow-[0_0_10px_rgba(255,212,110,0.8)]',
  },
};

export const DragonwoodCard: React.FC<Props> = ({
  card,
  selected = false,
  highlightedAttacks = [],
  oddsByAttack,
  onClick,
  onInspect,
  size = 'normal',
  className = '',
}) => {
  const isCreature = card.kind === 'creature';
  const isEnhancement = card.kind === 'enhancement';
  const isOrangeDragon = card.templateId === 'orange-dragon';
  const isBlueDragon = card.templateId === 'blue-dragon';

  const frameStyle = isOrangeDragon
    ? 'bg-gradient-to-b from-[#9e3512] via-[#591a08] to-[#3b1106] border-[#ffbf59]'
    : isBlueDragon
      ? 'bg-gradient-to-b from-[#1a5596] via-[#10335c] to-[#0a203b] border-[#80e1ff]'
      : isCreature
        ? 'bg-gradient-to-b from-[#2f7044] via-[#1e4d2d] to-[#14331d] border-[#8ac995]'
        : isEnhancement
          ? 'bg-gradient-to-b from-[#693f94] via-[#462666] to-[#2d1742] border-[#c49ef0]'
          : 'bg-gradient-to-b from-[#c46a25] via-[#8f4211] to-[#5e2908] border-[#f5c073]';

  const auraClass = isOrangeDragon
    ? 'dw-aura-orange-dragon'
    : isBlueDragon
      ? 'dw-aura-blue-dragon'
      : '';

  const widthClass =
    size === 'compact'
      ? 'w-[126px]'
      : size === 'large'
        ? 'w-[260px]'
        : 'w-[154px] xl:w-[172px]';

  const heightClass =
    size === 'compact'
      ? 'h-[196px]'
      : size === 'large'
        ? ''
        : 'h-[234px] xl:h-[256px]';

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`relative group rounded-xl border-2 p-1.5 flex flex-col justify-between select-none transition-all duration-150 ${widthClass} ${heightClass} ${frameStyle} ${auraClass} ${
        onClick ? 'cursor-pointer hover:-translate-y-1.5 hover:brightness-105' : ''
      } ${
        selected
          ? 'ring-3 ring-[#ffe478] -translate-y-2 shadow-[0_0_24px_rgba(255,224,110,0.65),0_14px_26px_rgba(0,0,0,0.7)]'
          : 'shadow-[0_10px_22px_rgba(0,0,0,0.55)]'
      } ${className}`}
    >
      {/* Inner ornate gold hairline */}
      <div className="pointer-events-none absolute inset-1 rounded-[9px] border border-[#f5d27a]/35" />

      {/* Top header ribbon */}
      <div className="relative z-10 flex items-center justify-between gap-1 px-0.5 pb-1 min-h-[28px] shrink-0">
        <div
          className={`font-title font-bold text-[#faf1d9] leading-[1.08] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] ${
            size === 'large' ? 'text-sm' : 'text-[10px] xl:text-[11px]'
          }`}
        >
          {card.name}
        </div>
        {isCreature ? (
          <VpShieldBadge vp={card.vp} size={size === 'large' ? 'lg' : 'sm'} />
        ) : isEnhancement ? (
          <span
            className={`shrink-0 inline-flex items-center gap-0.5 px-1 py-0.5 rounded-full text-[8px] font-title font-bold uppercase tracking-tight border ${
              card.isOneTime
                ? 'bg-[#ffd859]/25 border-[#ffe182] text-[#fff2ba]'
                : 'bg-[#d9b3ff]/25 border-[#dfc2ff] text-[#f5ebff]'
            }`}
          >
            {card.isOneTime ? <Zap className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
            {card.isOneTime ? '1×' : 'Perm'}
          </span>
        ) : (
          <span className="shrink-0 px-1 py-0.5 rounded-full text-[8px] font-title font-bold uppercase bg-[#ffe099]/25 border border-[#ffda85] text-[#fff2cf]">
            Event
          </span>
        )}
      </div>

      {/* Artwork frame */}
      <div
        className={`relative rounded-lg overflow-hidden border border-[#f5d27a]/55 bg-[#111c15] flex-1 min-h-0 ${
          size === 'large' ? 'min-h-[195px]' : ''
        }`}
      >
        <CardArt templateId={card.templateId} className="w-full h-full" />
        {card.isDragon && (
          <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/60 border border-[#ffd86b]/70 text-[8px] font-title font-bold uppercase tracking-widest text-[#ffe899]">
            Dragon
          </div>
        )}
        {/* Concise overlaid parchment ribbon for Enhancements/Events in compact/normal view */}
        {(isEnhancement || card.kind === 'event') && size !== 'large' && (
          <div className="absolute inset-x-0 bottom-0 px-1.5 py-1 bg-[#f6ecd6]/94 border-t border-[#9e742c]/70 text-[#26180b] text-center leading-tight text-[9.5px] font-semibold">
            {card.description}
          </div>
        )}
        {onInspect && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(card);
            }}
            title="Inspect card"
            className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded-full bg-black/65 hover:bg-black/85 text-[#f6ecd6] border border-[#f5d27a]/50"
          >
            <Eye className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Effect / flavor band for large inspect view */}
      {size === 'large' && (
        <div className="mt-1.5 px-2 py-1.5 rounded bg-[#f6ecd6]/92 border border-[#9e742c]/60 text-[#26180b] text-center leading-tight text-sm shrink-0">
          <span className={isEnhancement || card.kind === 'event' ? 'font-semibold' : 'italic'}>
            {card.description}
          </span>
        </div>
      )}

      {/* Bottom Capture Threshold Strip */}
      {card.thresholds && (
        <div className="mt-1.5 grid grid-cols-3 gap-1 shrink-0">
          {(['strike', 'stomp', 'scream'] as AttackType[]).map((atk) => {
            const st = ATTACK_STYLES[atk];
            const isHighlighted = highlightedAttacks.includes(atk);
            const odds = oddsByAttack?.[atk];
            return (
              <div
                key={atk}
                className={`rounded-md border px-0.5 py-1 flex flex-col items-center justify-center transition-all ${
                  isHighlighted ? st.active : st.bg
                }`}
                title={`${st.label}: roll ${card.thresholds![atk]} or higher`}
              >
                <div className="flex items-center gap-0.5 text-[8px] font-title uppercase tracking-tight opacity-90">
                  <AttackIcon type={atk} className="w-2.5 h-2.5" />
                  <span className={size === 'compact' ? 'hidden' : 'inline'}>{st.label}</span>
                </div>
                <div
                  className={`font-title font-extrabold leading-none mt-0.5 ${
                    size === 'large' ? 'text-base' : 'text-sm'
                  }`}
                >
                  {card.thresholds![atk]}
                </div>
                {odds !== undefined && isHighlighted && (
                  <div className="text-[8px] font-bold leading-none mt-0.5 text-[#fff4ba]">
                    {Math.round(odds * 100)}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
