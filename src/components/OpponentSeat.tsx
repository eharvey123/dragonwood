import React from 'react';
import { Bot, Sparkles, WifiOff, Zap } from 'lucide-react';
import type { DragonwoodCard, PublicPlayerState } from '../../shared/types.ts';
import { AvatarBadge, VpShieldBadge } from './SuitIcon.tsx';
import { AdventurerCardBackArt } from '../art/CardArt.tsx';

interface Props {
  player: PublicPlayerState;
  isCurrentTurn: boolean;
  isWaitingAction: boolean;
  onInspectCard: (card: DragonwoodCard) => void;
}

export const OpponentSeat: React.FC<Props> = ({
  player,
  isCurrentTurn,
  isWaitingAction,
  onInspectCard,
}) => {
  const showCards = Math.min(player.handCount, 9);

  return (
    <div
      className={`dw-wood-bar rounded-xl px-3 py-2 flex flex-col gap-1.5 min-w-[185px] max-w-[260px] flex-1 transition-all ${
        isCurrentTurn || isWaitingAction
          ? 'dw-turn-pulse border-[#ffe478]'
          : 'border-[#c9963b]/35'
      }`}
    >
      {/* Top nameplate */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <AvatarBadge avatar={player.avatar} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="font-title font-bold text-xs text-[#faf1d9] truncate">
                {player.name}
              </span>
              {player.isBot && (
                <span title="AI Woodland Bot" className="text-[#a8e0ba]">
                  <Bot className="w-3 h-3 shrink-0" />
                </span>
              )}
              {!player.connected && !player.isBot && (
                <span title="Disconnected" className="text-[#ff8a80]">
                  <WifiOff className="w-3 h-3 shrink-0" />
                </span>
              )}
            </div>
            <div className="text-[10px] text-[#f6ecd6]/65 leading-none">
              {player.creatureCount} creature{player.creatureCount === 1 ? '' : 's'} · {player.handCount} card{player.handCount === 1 ? '' : 's'}
            </div>
          </div>
        </div>
        <VpShieldBadge vp={player.creatureVp} size="sm" />
      </div>

      {/* Fanned card backs + owned enhancement chips */}
      <div className="flex items-center justify-between gap-2 min-h-[28px]">
        <div className="flex items-center -space-x-2.5 pl-0.5">
          {Array.from({ length: showCards }).map((_, idx) => (
            <div
              key={idx}
              className="w-4 h-6 rounded-[3px] overflow-hidden border border-[#f5d27a]/40 shadow-sm"
            >
              <AdventurerCardBackArt className="w-full h-full" />
            </div>
          ))}
          {player.handCount === 0 && (
            <span className="text-[10px] italic text-[#f6ecd6]/45 pl-2">Empty hand</span>
          )}
        </div>

        <div className="flex items-center gap-1 flex-wrap justify-end">
          {player.enhancements.map((enh) => (
            <button
              key={enh.id}
              type="button"
              onClick={() => onInspectCard(enh)}
              title={`${enh.name}: ${enh.description}`}
              className={`px-1.5 py-0.5 rounded text-[9px] font-title font-bold inline-flex items-center gap-0.5 border cursor-pointer hover:brightness-125 ${
                enh.isOneTime
                  ? 'bg-[#c9963b]/35 border-[#ffd86b] text-[#fff0ba]'
                  : 'bg-[#54317a]/80 border-[#c49ef0]/70 text-[#f3e8ff]'
              }`}
            >
              {enh.isOneTime ? <Zap className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
              <span className="max-w-[54px] truncate">{enh.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
