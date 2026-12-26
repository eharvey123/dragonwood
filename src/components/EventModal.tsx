import React, { useEffect, useState } from 'react';
import { CloudLightning, Sun, Wind, AlertTriangle, X } from 'lucide-react';
import type {
  ActiveEventBanner,
  PendingAction,
  PublicPlayerState,
} from '../../shared/types.ts';
import { CardArt } from '../art/CardArt.tsx';

interface Props {
  activeEvent: ActiveEventBanner | null;
  pendingAction: PendingAction | null;
  players: PublicPlayerState[];
  viewerId: string;
}

export const EventBanner: React.FC<Props> = ({
  activeEvent,
  pendingAction,
  players,
  viewerId,
}) => {
  const [dismissedId, setDismissedId] = useState<number | null>(null);

  useEffect(() => {
    if (!activeEvent) return;
    setDismissedId(null);
    // Auto-dismiss non-interactive event banners after 5.5s
    const isInteractive =
      pendingAction?.type === 'event_thunder' ||
      pendingAction?.type === 'event_wind';
    if (isInteractive) return;
    const t = setTimeout(() => setDismissedId(activeEvent.id), 5500);
    return () => clearTimeout(t);
  }, [activeEvent?.id, pendingAction?.type]);

  const isInteractiveEvent =
    pendingAction?.type === 'event_thunder' ||
    pendingAction?.type === 'event_wind';

  const show =
    activeEvent && (isInteractiveEvent || dismissedId !== activeEvent.id);
  if (!show || !activeEvent) return null;

  const Icon =
    activeEvent.card.eventEffect === 'sunny_day'
      ? Sun
      : activeEvent.card.eventEffect === 'thunder_storm'
        ? CloudLightning
        : activeEvent.card.eventEffect === 'wind_storm'
          ? Wind
          : AlertTriangle;

  const stillWaitingNames = isInteractiveEvent
    ? pendingAction.playerIds
        .filter((id) => !pendingAction.choices[id])
        .map((id) => players.find((p) => p.id === id)?.name || 'Player')
    : [];

  const viewerNeedsChoice =
    isInteractiveEvent &&
    pendingAction.playerIds.includes(viewerId) &&
    !pendingAction.choices[viewerId];

  return (
    <div className="dw-parchment rounded-xl p-2.5 flex items-center gap-3 max-w-xl mx-auto dw-card-in">
      <div className="w-16 h-14 rounded-lg overflow-hidden border-2 border-[#b5581d] shrink-0 shadow">
        <CardArt templateId={activeEvent.card.templateId} className="w-full h-full" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 text-[#8f3f0e] font-title font-bold text-xs uppercase tracking-wider">
          <Icon className="w-3.5 h-3.5" />
          <span>Event: {activeEvent.card.name}</span>
        </div>
        <div className="text-sm font-semibold text-[#2a1a0d] leading-snug">
          {activeEvent.summary}
        </div>
        {isInteractiveEvent && (
          <div className="text-xs mt-0.5 text-[#6e3510] font-semibold">
            {viewerNeedsChoice
              ? pendingAction.type === 'event_thunder'
                ? 'Click a card in your hand below to discard it!'
                : 'Click a card in your hand below to pass it left!'
              : `Waiting on: ${stillWaitingNames.join(', ')}`}
          </div>
        )}
      </div>
      {!isInteractiveEvent && (
        <button
          type="button"
          onClick={() => setDismissedId(activeEvent.id)}
          className="p-1 rounded-full hover:bg-black/10 text-[#4f341c] cursor-pointer"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
