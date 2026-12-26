import React from 'react';
import { Crown, Dices, Sparkles, X } from 'lucide-react';
import { AttackIcon } from './SuitIcon.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="dw-parchment rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/10 text-[#3d2812] cursor-pointer"
          aria-label="Close rules"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="font-display text-2xl font-bold text-[#241606] tracking-wide mb-1">
          Adventurer’s Guide
        </h2>
        <p className="text-sm italic text-[#5e4120] mb-4">
          Dragonwood: A Game of Dice and Daring (2–4 Players)
        </p>

        <div className="space-y-4 text-[15px] leading-relaxed text-[#2b1d0e]">
          <section>
            <h3 className="font-title font-bold text-sm uppercase tracking-wider text-[#1e5231] mb-1">
              On Your Turn, Choose One Action
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Reload:</strong> Draw 1 Adventurer card (9-card hand limit). Spot a{' '}
                <strong>Lucky Ladybug</strong>? It’s immediately discarded and you draw 2 more!
              </li>
              <li>
                <strong>Capture:</strong> Pick 1 Landscape card (Creature or Enhancement) and play 1–6 Adventurer cards matching an attack below.
              </li>
            </ul>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl p-3 bg-[#7d251d]/10 border border-[#7d251d]/30">
              <div className="flex items-center gap-1.5 font-title font-bold text-xs uppercase text-[#7d251d]">
                <AttackIcon type="strike" className="w-4 h-4" /> Strike (Run)
              </div>
              <p className="text-xs mt-1">
                Cards in sequential numerical order of any color.
                <br />
                <span className="italic">Example: 3 · 4 · 5 · 6</span>
              </p>
            </div>
            <div className="rounded-xl p-3 bg-[#2a5430]/10 border border-[#2a5430]/30">
              <div className="flex items-center gap-1.5 font-title font-bold text-xs uppercase text-[#2a5430]">
                <AttackIcon type="stomp" className="w-4 h-4" /> Stomp (Set)
              </div>
              <p className="text-xs mt-1">
                Cards sharing the exact same number, any colors.
                <br />
                <span className="italic">Example: 8 · 8 · 8</span>
              </p>
            </div>
            <div className="rounded-xl p-3 bg-[#254978]/10 border border-[#254978]/30">
              <div className="flex items-center gap-1.5 font-title font-bold text-xs uppercase text-[#254978]">
                <AttackIcon type="scream" className="w-4 h-4" /> Scream (Suit)
              </div>
              <p className="text-xs mt-1">
                Cards sharing the same color suit, any numbers.
                <br />
                <span className="italic">Example: Leaf 2 · 6 · 11</span>
              </p>
            </div>
          </section>

          <section className="rounded-xl p-3 bg-[#c9963b]/15 border border-[#c9963b]/40">
            <div className="flex items-center gap-1.5 font-title font-bold text-xs uppercase text-[#70490c] mb-1">
              <Dices className="w-4 h-4" /> Rolling the Dice
            </div>
            <p className="text-sm">
              Roll <strong>1 custom die per card played</strong> (faces: <strong>1, 2, 2, 3, 3, 4</strong>; avg 2.5 per die, max 6 dice).
              Add your Enhancement bonuses!
            </p>
            <ul className="list-disc pl-5 mt-1 text-sm space-y-0.5">
              <li>
                <strong>Success (Total ≥ Target):</strong> Discard the played Adventurer cards and claim the Landscape card!
              </li>
              <li>
                <strong>Failure (Total &lt; Target):</strong> Keep your played cards, but discard <strong>1 card</strong> from your hand.
              </li>
              <li>
                <em>Note:</em> Any single card may be played as a 1-die Strike, Stomp, or Scream.
              </li>
            </ul>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <h3 className="flex items-center gap-1 font-title font-bold text-xs uppercase tracking-wider text-[#54317a] mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Card Types
              </h3>
              <ul className="list-disc pl-4 text-sm space-y-0.5">
                <li><strong>Creatures (Green):</strong> Worth Victory Points.</li>
                <li><strong>Enhancements (Purple):</strong> Permanent or 1-use powers!</li>
                <li><strong>Events (Orange):</strong> Trigger immediately when revealed.</li>
              </ul>
            </div>
            <div>
              <h3 className="flex items-center gap-1 font-title font-bold text-xs uppercase tracking-wider text-[#8c3d0e] mb-1">
                <Crown className="w-3.5 h-3.5" /> Ending &amp; Scoring
              </h3>
              <ul className="list-disc pl-4 text-sm space-y-0.5">
                <li>Ends when <strong>both Dragons</strong> are defeated, OR after one final turn when the Adventurer deck runs out twice.</li>
                <li><strong>Most Creatures Bonus:</strong> +3 VP (+2 each if tied).</li>
              </ul>
            </div>
          </section>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="dw-btn-emerald px-5 py-2 rounded-xl text-xs cursor-pointer"
          >
            Back to the Woods
          </button>
        </div>
      </div>
    </div>
  );
};
