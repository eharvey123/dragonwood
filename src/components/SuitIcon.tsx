import React from 'react';
import { Footprints, Megaphone, Shield, Swords } from 'lucide-react';
import type { AttackType, AvatarId, Suit } from '../../shared/types.ts';
import { SUIT_META } from '../../shared/cards.ts';

export const SuitIcon: React.FC<{
  suit: Suit;
  className?: string;
  colorOverride?: string;
}> = ({ suit, className = 'w-5 h-5', colorOverride }) => {
  const fill = colorOverride || SUIT_META[suit].color;
  switch (suit) {
    case 'green': // Oak Leaf
      return (
        <svg viewBox="0 0 24 24" className={className} fill={fill} aria-hidden="true">
          <path d="M12 2C9 5 6 7 6 11c0 3 2 5 5 6v4a1 1 0 0 0 2 0v-4c3-1 5-3 5-6 0-4-3-6-6-9z" />
          <path d="M12 6v10M12 10l-3-2M12 13l3-2" stroke="#f6ecd6" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.65" />
        </svg>
      );
    case 'red': // Flame Crest
      return (
        <svg viewBox="0 0 24 24" className={className} fill={fill} aria-hidden="true">
          <path d="M12 2c2 3.5 6 6.5 6 11.5A6 6 0 0 1 6 13.5c0-3 1.5-5.5 3.5-7.5 0 2 1 3 2 3-1-2.5-.5-5 .5-7z" />
          <path d="M12 19a2.8 2.8 0 0 0 2.5-3.5c-.5-1.5-1.8-2.5-2.5-4-.7 1.5-2 2.5-2.5 4A2.8 2.8 0 0 0 12 19z" fill="#ffe29a" opacity="0.78" />
        </svg>
      );
    case 'orange': // Woodland Sun
      return (
        <svg viewBox="0 0 24 24" className={className} fill={fill} aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <g stroke={fill} strokeWidth="2.1" strokeLinecap="round">
            <line x1="12" y1="2.2" x2="12" y2="5" />
            <line x1="12" y1="19" x2="12" y2="21.8" />
            <line x1="2.2" y1="12" x2="5" y2="12" />
            <line x1="19" y1="12" x2="21.8" y2="12" />
            <line x1="5.1" y1="5.1" x2="7.1" y2="7.1" />
            <line x1="16.9" y1="16.9" x2="18.9" y2="18.9" />
            <line x1="18.9" y1="5.1" x2="16.9" y2="7.1" />
            <line x1="7.1" y1="16.9" x2="5.1" y2="18.9" />
          </g>
        </svg>
      );
    case 'purple': // Crescent Moon
      return (
        <svg viewBox="0 0 24 24" className={className} fill={fill} aria-hidden="true">
          <path d="M16.5 3.5a8.5 8.5 0 1 0 4 13.8A7 7 0 0 1 11.5 6.8a7 7 0 0 1 5-3.3z" />
          <circle cx="17.5" cy="7.5" r="1.4" fill="#ffe899" />
        </svg>
      );
    case 'blue': // Azure Wave / Droplet
      return (
        <svg viewBox="0 0 24 24" className={className} fill={fill} aria-hidden="true">
          <path d="M12 2.5C12 2.5 5 10.5 5 15a7 7 0 0 0 14 0c0-4.5-7-12.5-7-12.5z" />
          <path d="M8.8 14.5a3.2 3.2 0 0 0 3.2 3.2" stroke="#d9f0ff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.8" />
        </svg>
      );
  }
};

export const AttackIcon: React.FC<{
  type: AttackType;
  className?: string;
}> = ({ type, className = 'w-4 h-4' }) => {
  switch (type) {
    case 'strike':
      return <Swords className={className} />;
    case 'stomp':
      return <Footprints className={className} />;
    case 'scream':
      return <Megaphone className={className} />;
  }
};

export const VpShieldBadge: React.FC<{
  vp: number;
  size?: 'sm' | 'md' | 'lg';
}> = ({ vp, size = 'md' }) => {
  const dims =
    size === 'sm'
      ? 'w-7 h-7 text-xs'
      : size === 'lg'
        ? 'w-11 h-11 text-lg'
        : 'w-8 h-8 text-sm';
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${dims}`}
      title={`${vp} Victory Point${vp === 1 ? '' : 's'}`}
    >
      <Shield
        className="w-full h-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]"
        fill="#eab342"
        stroke="#4f3309"
        strokeWidth={2}
      />
      <span className="absolute inset-0 flex items-center justify-center font-title font-extrabold text-[#241606] leading-none pt-0.5">
        {vp}
      </span>
    </div>
  );
};

export const AVATAR_META: Record<
  AvatarId,
  { label: string; glyph: string; bg: string; ring: string }
> = {
  ranger: { label: 'Ranger', glyph: '🏹', bg: '#225435', ring: '#78c98e' },
  knight: { label: 'Knight', glyph: '🛡️', bg: '#6e2320', ring: '#e8958a' },
  mage: { label: 'Mage', glyph: '🔮', bg: '#462a6b', ring: '#c09ae8' },
  bard: { label: 'Bard', glyph: '🎵', bg: '#8a5317', ring: '#f2c174' },
  druid: { label: 'Druid', glyph: '🌿', bg: '#1e574d', ring: '#7ed4c2' },
  alchemist: { label: 'Alchemist', glyph: '⚗️', bg: '#1e4a73', ring: '#88c3f2' },
};

export const AvatarBadge: React.FC<{
  avatar: AvatarId;
  size?: 'sm' | 'md' | 'lg';
}> = ({ avatar, size = 'md' }) => {
  const meta = AVATAR_META[avatar] || AVATAR_META.ranger;
  const dims =
    size === 'sm'
      ? 'w-7 h-7 text-sm'
      : size === 'lg'
        ? 'w-12 h-12 text-2xl'
        : 'w-9 h-9 text-lg';
  return (
    <div
      className={`rounded-full inline-flex items-center justify-center shrink-0 border-2 shadow-md ${dims}`}
      style={{ backgroundColor: meta.bg, borderColor: meta.ring }}
      title={meta.label}
    >
      <span role="img" aria-label={meta.label}>
        {meta.glyph}
      </span>
    </div>
  );
};
