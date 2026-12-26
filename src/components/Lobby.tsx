import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  Copy,
  Crown,
  Link2,
  Play,
  Plus,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AvatarId, RoomInfo } from '../../shared/types.ts';
import { AVATAR_META, AvatarBadge } from './SuitIcon.tsx';
import { DragonwoodCardBackArt, AdventurerCardBackArt } from '../art/CardArt.tsx';

interface Props {
  room: RoomInfo | null;
  playerId: string;
  initialName: string;
  initialAvatar: AvatarId;
  initialJoinCode: string;
  muted: boolean;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onCreateRoom: (name: string, avatar: AvatarId, quickBotCount?: number, autoStart?: boolean) => void;
  onJoinRoom: (code: string, name: string, avatar: AvatarId) => void;
  onAddBot: () => void;
  onRemoveSeat: (seatId: string) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
}

const AVATAR_LIST: AvatarId[] = [
  'ranger',
  'knight',
  'mage',
  'bard',
  'druid',
  'alchemist',
];

export const Lobby: React.FC<Props> = ({
  room,
  playerId,
  initialName,
  initialAvatar,
  initialJoinCode,
  muted,
  onToggleMute,
  onOpenRules,
  onCreateRoom,
  onJoinRoom,
  onAddBot,
  onRemoveSeat,
  onStartGame,
  onLeaveRoom,
}) => {
  const [name, setName] = useState(initialName || '');
  const [avatar, setAvatar] = useState<AvatarId>(initialAvatar || 'ranger');
  const [joinCode, setJoinCode] = useState(initialJoinCode || '');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const isHost = Boolean(room && room.hostId === playerId);
  const cleanName = name.trim() || 'Adventurer';

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyLink = () => {
    if (!room) return;
    const url = `${window.location.origin}/?room=${room.code}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Top right utility buttons */}
      <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenRules}
          className="dw-wood-bar px-3 py-1.5 rounded-lg text-xs font-title text-[#f6ecd6] inline-flex items-center gap-1.5 hover:brightness-125 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#f5d27a]" />
          Rules
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="dw-wood-bar p-2 rounded-lg text-[#f6ecd6] hover:brightness-125 cursor-pointer"
          title={muted ? 'Unmute audio' : 'Mute audio'}
        >
          {muted ? <VolumeX className="w-4 h-4 text-[#ff9c8a]" /> : <Volume2 className="w-4 h-4 text-[#f5d27a]" />}
        </button>
      </div>

      {/* Ornate title banner with fanned cards */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center -space-x-4 mb-3">
          <div className="w-12 h-16 rounded-lg overflow-hidden -rotate-12 border border-[#f5d27a]/60 shadow-xl">
            <AdventurerCardBackArt className="w-full h-full" />
          </div>
          <div className="w-14 h-20 rounded-lg overflow-hidden z-10 border border-[#f5d27a]/80 shadow-2xl">
            <DragonwoodCardBackArt className="w-full h-full" />
          </div>
          <div className="w-12 h-16 rounded-lg overflow-hidden rotate-12 border border-[#f5d27a]/60 shadow-xl">
            <AdventurerCardBackArt className="w-full h-full" />
          </div>
        </div>
        <h1 className="font-display text-4xl sm:text-6xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#fff5cf] via-[#f0c96e] to-[#b57e24] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
          DRAGONWOOD
        </h1>
        <p className="font-title text-xs sm:text-sm uppercase tracking-[0.28em] text-[#d9e5ce]/85 mt-1">
          A Game of Dice &amp; Daring · 2 to 4 Players
        </p>
      </div>

      {!room ? (
        <div className="dw-parchment rounded-2xl w-full max-w-xl p-6 sm:p-7 space-y-5">
          {/* Adventurer Identity */}
          <div className="space-y-3">
            <div>
              <label className="block font-title text-xs uppercase tracking-wider font-bold text-[#4a3113] mb-1">
                Your Adventurer Name
              </label>
              <input
                type="text"
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name…"
                className="w-full rounded-xl px-4 py-2.5 bg-[#fffaf0] border-2 border-[#a87e34]/70 text-[#241606] font-body text-lg font-semibold placeholder:text-[#9c8259] focus:outline-none focus:border-[#2d6e43] shadow-inner"
              />
            </div>

            <div>
              <span className="block font-title text-xs uppercase tracking-wider font-bold text-[#4a3113] mb-1.5">
                Choose Your Crest
              </span>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_LIST.map((av) => {
                  const active = avatar === av;
                  return (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setAvatar(av)}
                      className={`rounded-xl py-2 px-1 flex flex-col items-center gap-1 border-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#2a5c39]/15 border-[#2a5c39] shadow-md scale-105'
                          : 'bg-[#fffaf0]/60 border-[#a87e34]/35 hover:border-[#a87e34]'
                      }`}
                    >
                      <AvatarBadge avatar={av} size="sm" />
                      <span className="text-[9px] font-title font-bold text-[#3b260e] leading-none">
                        {AVATAR_META[av].label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="h-px bg-[#9e742c]/30" />

          {/* Create or Join Multiplayer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onCreateRoom(cleanName, avatar, 0, false)}
              className="dw-btn-gold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Create Multiplayer Table
            </button>

            <form
              className="flex gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (joinCode.trim().length > 0) {
                  onJoinRoom(joinCode.trim(), cleanName, avatar);
                }
              }}
            >
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="CODE"
                className="flex-1 min-w-0 rounded-xl px-3 py-2 bg-[#fffaf0] border-2 border-[#a87e34]/70 font-title font-bold text-sm uppercase tracking-widest text-center text-[#241606] focus:outline-none focus:border-[#2d6e43]"
              />
              <button
                type="submit"
                disabled={!joinCode.trim()}
                className="dw-btn-emerald px-4 py-2 rounded-xl text-xs cursor-pointer"
              >
                Join
              </button>
            </form>
          </div>

          {/* Quick Play Solo vs Bots */}
          <div className="rounded-xl bg-[#244d31]/10 border border-[#244d31]/25 p-3">
            <div className="flex items-center gap-1.5 font-title text-xs uppercase tracking-wider font-bold text-[#1e4d2d] mb-2">
              <Bot className="w-4 h-4" /> Quick Solo vs Woodland Bots
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: '2 Players', bots: 1 },
                { label: '3 Players', bots: 2 },
                { label: '4 Players', bots: 3 },
              ].map((opt) => (
                <button
                  key={opt.bots}
                  type="button"
                  onClick={() => onCreateRoom(cleanName, avatar, opt.bots, true)}
                  className="py-2 px-2 rounded-lg bg-[#fffaf0] hover:bg-[#f2e2ba] border border-[#9e742c]/60 text-xs font-title font-bold text-[#2b1c0b] transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Waiting Room */
        <div className="dw-parchment rounded-2xl w-full max-w-xl p-6 sm:p-7 space-y-5 dw-card-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-title text-[11px] uppercase tracking-widest text-[#704f18] font-bold">
                Table Code
              </div>
              <div className="font-display text-3xl font-black tracking-[0.2em] text-[#1f1306]">
                {room.code}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-lg bg-[#fffaf0] hover:bg-[#f2e2ba] border border-[#9e742c]/70 text-xs font-title font-bold text-[#2b1c0b] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[#1e6336]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg bg-[#fffaf0] hover:bg-[#f2e2ba] border border-[#9e742c]/70 text-xs font-title font-bold text-[#2b1c0b] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#1e6336]" /> : <Link2 className="w-3.5 h-3.5" />}
                {copiedLink ? 'Link Copied!' : 'Invite Link'}
              </button>
            </div>
          </div>

          {/* 4 Seats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {room.seats.map((seat) => (
              <div
                key={seat.id}
                className="rounded-xl p-3 bg-[#fffaf0]/90 border-2 border-[#a87e34]/55 flex items-center justify-between gap-2 shadow-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AvatarBadge avatar={seat.avatar} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-title font-bold text-xs text-[#241606] leading-tight">
                        {seat.name}
                      </span>
                      {seat.isHost && (
                        <span title="Host">
                          <Crown className="w-3.5 h-3.5 text-[#c99228] shrink-0" />
                        </span>
                      )}
                      {seat.isBot && (
                        <span title="Bot">
                          <Bot className="w-3.5 h-3.5 text-[#2d6e43] shrink-0" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6e5231]">
                      {seat.id === playerId
                        ? 'You'
                        : seat.isBot
                          ? 'Woodland Bot'
                          : seat.connected
                            ? 'Ready'
                            : 'Reconnecting…'}
                    </div>
                  </div>
                </div>
                {isHost && seat.id !== playerId && (
                  <button
                    type="button"
                    onClick={() => onRemoveSeat(seat.id)}
                    className="p-1.5 rounded-lg hover:bg-red-100 text-[#8f241c] cursor-pointer"
                    title="Remove seat"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}

            {/* Empty seats */}
            {Array.from({ length: Math.max(0, 4 - room.seats.length) }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="rounded-xl p-3 border-2 border-dashed border-[#9e742c]/40 bg-[#f6ecd6]/40 flex items-center justify-between gap-2"
              >
                <span className="text-sm italic text-[#735935]">Open Seat</span>
                {isHost && (
                  <button
                    type="button"
                    onClick={onAddBot}
                    className="px-2.5 py-1 rounded-lg bg-[#245c38]/15 hover:bg-[#245c38]/25 border border-[#245c38]/40 text-xs font-title font-bold text-[#1e4d2d] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Bot
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onLeaveRoom}
              className="text-xs font-title font-bold uppercase tracking-wider text-[#6e4520] hover:underline cursor-pointer"
            >
              Leave Table
            </button>

            {isHost ? (
              <button
                type="button"
                disabled={room.seats.length < 2}
                onClick={onStartGame}
                className="dw-btn-gold px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {room.seats.length < 2 ? 'Need 2+ Players' : 'Begin Quest!'}
              </button>
            ) : (
              <span className="text-sm italic text-[#5e4120]">
                Waiting for host to begin the quest…
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
