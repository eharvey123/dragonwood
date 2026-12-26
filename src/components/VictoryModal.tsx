import React from 'react';
import { Crown, RotateCcw, Home, Trophy } from 'lucide-react';
import type { ClientGameView, DragonwoodCard as DragonwoodCardType } from '../../shared/types.ts';
import { AvatarBadge } from './SuitIcon.tsx';
import { CardArt } from '../art/CardArt.tsx';

interface Props {
  game: ClientGameView;
  isHost: boolean;
  onPlayAgain: () => void;
  onReturnLobby: () => void;
  onInspectCard: (card: DragonwoodCardType) => void;
}

export const VictoryModal: React.FC<Props> = ({
  game,
  isHost,
  onPlayAgain,
  onReturnLobby,
  onInspectCard,
}) => {
  const scores = game.scores;
  if (!scores || scores.length === 0) return null;

  const winners = scores.filter((s) => s.rank === 1);
  const titleText =
    winners.length === 1
      ? `${winners[0].playerName} Claims Victory!`
      : `Tie Between ${winners.map((w) => w.playerName).join(' & ')}!`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="dw-parchment rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 text-[#241606] shadow-2xl dw-card-in">
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#e8b848] border-2 border-[#593a09] shadow-lg mb-2">
            <Crown className="w-8 h-8 text-[#2a1704]" />
          </div>
          <div className="font-title text-xs uppercase tracking-[0.22em] text-[#7a4f0f] font-bold">
            {game.endReason === 'both_dragons'
              ? 'Both Dragons Have Fallen'
              : 'The Adventurer Deck Is Exhausted'}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1f1306] mt-1">
            {titleText}
          </h2>
        </div>

        {/* Scoring table */}
        <div className="overflow-x-auto rounded-xl border border-[#9e742c]/60 bg-[#fff9eb]/80 mb-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#244d31] text-[#f6ecd6] font-title text-xs uppercase tracking-wider">
                <th className="py-2.5 px-3 text-left">Rank</th>
                <th className="py-2.5 px-3 text-left">Adventurer</th>
                <th className="py-2.5 px-3 text-center">Creatures</th>
                <th className="py-2.5 px-3 text-center">Creature VP</th>
                <th className="py-2.5 px-3 text-center">Bonus</th>
                <th className="py-2.5 px-3 text-center">Total VP</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((row) => (
                <tr
                  key={row.playerId}
                  className={`border-t border-[#9e742c]/25 ${
                    row.rank === 1 ? 'bg-[#ffe899]/40 font-semibold' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 font-title font-bold">
                    {row.rank === 1 ? (
                      <span className="inline-flex items-center gap-1 text-[#8f5e0c]">
                        <Trophy className="w-4 h-4" /> #{row.rank}
                      </span>
                    ) : (
                      `#${row.rank}`
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <AvatarBadge avatar={row.avatar} size="sm" />
                      <span className="font-title font-bold text-[#241606]">
                        {row.playerName}
                      </span>
                      {row.dragonsSlain > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#9e3512] text-[#ffe9b8] font-title font-bold uppercase">
                          {row.dragonsSlain} Dragon{row.dragonsSlain > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-center">{row.creatureCount}</td>
                  <td className="py-2.5 px-3 text-center">{row.creatureVp}</td>
                  <td className="py-2.5 px-3 text-center text-[#1e6336] font-bold">
                    {row.mostCreaturesBonus > 0 ? `+${row.mostCreaturesBonus}` : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-center font-title text-lg font-extrabold text-[#241606]">
                    {row.totalVp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Trophy gallery */}
        <div className="space-y-3 mb-6">
          <div className="font-title text-xs uppercase tracking-wider font-bold text-[#5c3e18]">
            Captured Trophies
          </div>
          {scores.map((row) => (
            <div key={row.playerId} className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-title font-bold w-28 truncate text-[#382510]">
                {row.playerName}:
              </span>
              {row.capturedCreatures.length === 0 ? (
                <span className="text-xs italic text-[#6e5231]">None</span>
              ) : (
                row.capturedCreatures.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onInspectCard(c)}
                    title={`${c.name} (${c.vp} VP)`}
                    className={`w-10 h-10 rounded-lg overflow-hidden border-2 cursor-pointer hover:scale-110 transition-transform shadow ${
                      c.isDragon ? 'border-[#ffae3d]' : 'border-[#2f7044]'
                    }`}
                  >
                    <CardArt templateId={c.templateId} className="w-full h-full" />
                  </button>
                ))
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {isHost ? (
            <>
              <button
                type="button"
                onClick={onPlayAgain}
                className="dw-btn-gold px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Play Again
              </button>
              <button
                type="button"
                onClick={onReturnLobby}
                className="dw-btn-emerald px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" /> Back to Table
              </button>
            </>
          ) : (
            <p className="text-sm italic text-[#5e4120]">
              Waiting for the host to start another quest…
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
