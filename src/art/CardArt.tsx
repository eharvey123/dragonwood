import React, { useId } from 'react';
import { renderCreatureArt } from './creaturesArt.tsx';
import { renderEnhancementOrEventArt } from './itemsAndEventsArt.tsx';

export const CardArt: React.FC<{
  templateId: string;
  className?: string;
}> = ({ templateId, className = 'w-full h-full' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const creature = renderCreatureArt(templateId, `cr-${uid}`);
  const isEnhOrEvt = [
    'silver-sword',
    'bucket-of-spinach',
    'ghost-disguise',
    'magical-unicorn',
    'charmed-cloak',
    'cloak-of-darkness',
    'friendly-bunny',
    'lightning-bolt',
    'sunny-day',
    'thunder-storm',
    'wind-storm',
    'quicksand',
  ].includes(templateId);

  return (
    <svg
      viewBox="0 0 200 160"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {isEnhOrEvt ? renderEnhancementOrEventArt(templateId, `ie-${uid}`) : creature}
      {/* Subtle storybook paper-edge vignette */}
      <defs>
        <radialGradient id={`vig-${uid}`} cx="50%" cy="46%" r="65%">
          <stop offset="68%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#140d07" stopOpacity="0.42" />
        </radialGradient>
      </defs>
      <rect width="200" height="160" fill={`url(#vig-${uid})`} />
    </svg>
  );
};

export const LadybugArt: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`lb-bg-${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fff3b8" />
          <stop offset="60%" stopColor="#a6d973" />
          <stop offset="100%" stopColor="#2e733b" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill={`url(#lb-bg-${uid})`} />
      {/* Four-leaf clover */}
      <g transform="translate(60,64)" fill="#2d8f47" stroke="#164723" strokeWidth="2">
        <circle cx="-18" cy="-16" r="18" />
        <circle cx="18" cy="-16" r="18" />
        <circle cx="-18" cy="14" r="18" />
        <circle cx="18" cy="14" r="18" />
        <path d="M-2 16 Q-8 38 -18 46" stroke="#1b542a" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      {/* Lucky Red-and-Black Ladybug */}
      <g transform="translate(60,58) rotate(-18)">
        <g stroke="#1a1210" strokeWidth="2.5" strokeLinecap="round">
          <line x1="-18" y1="-8" x2="-26" y2="-14" />
          <line x1="-20" y1="2" x2="-28" y2="2" />
          <line x1="-16" y1="12" x2="-24" y2="18" />
          <line x1="18" y1="-8" x2="26" y2="-14" />
          <line x1="20" y1="2" x2="28" y2="2" />
          <line x1="16" y1="12" x2="24" y2="18" />
        </g>
        <ellipse cx="0" cy="2" rx="22" ry="26" fill="#d92b24" stroke="#240f0e" strokeWidth="2.6" />
        <line x1="0" y1="-16" x2="0" y2="28" stroke="#1f110f" strokeWidth="2.4" />
        {/* Head */}
        <path d="M-12 -18 Q0 -34 12 -18 Z" fill="#1e1817" />
        <circle cx="-5" cy="-24" r="2.2" fill="#fff" />
        <circle cx="5" cy="-24" r="2.2" fill="#fff" />
        {/* Black spots */}
        <circle cx="-9" cy="-4" r="4.2" fill="#1e1817" />
        <circle cx="9" cy="-2" r="4" fill="#1e1817" />
        <circle cx="-8" cy="12" r="3.6" fill="#1e1817" />
        <circle cx="10" cy="13" r="4.4" fill="#1e1817" />
        {/* Glossy highlight */}
        <ellipse cx="-10" cy="-10" rx="4" ry="8" fill="#ffb8b0" opacity="0.55" transform="rotate(20 -10 -10)" />
      </g>
      <path d="M22 28 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff7b8" />
      <path d="M98 34 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff7b8" />
    </svg>
  );
};

export const DragonwoodCardBackArt: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 140 196" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`dwb-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e5c3a" />
          <stop offset="50%" stopColor="#123d26" />
          <stop offset="100%" stopColor="#0c2919" />
        </linearGradient>
        <linearGradient id={`dwg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fae08c" />
          <stop offset="50%" stopColor="#c9963b" />
          <stop offset="100%" stopColor="#855a1c" />
        </linearGradient>
      </defs>
      <rect width="140" height="196" rx="10" fill={`url(#dwb-${uid})`} />
      <rect x="6" y="6" width="128" height="184" rx="7" fill="none" stroke={`url(#dwg-${uid})`} strokeWidth="2.5" />
      <rect x="12" y="12" width="116" height="172" rx="5" fill="none" stroke={`url(#dwg-${uid})`} strokeWidth="1" opacity="0.65" />
      {/* Corner Celtic leaves */}
      {[
        [18, 18],
        [122, 18],
        [18, 178],
        [122, 178],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="5" fill={`url(#dwg-${uid})`} opacity="0.85" />
      ))}
      {/* Central coiled dragon medallion */}
      <circle cx="70" cy="98" r="42" fill="#0d2c1c" stroke={`url(#dwg-${uid})`} strokeWidth="3" />
      <circle cx="70" cy="98" r="35" fill="none" stroke={`url(#dwg-${uid})`} strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
      <path
        d="M52 118 Q36 92 58 72 Q82 54 92 80 Q98 100 76 106 Q58 110 60 92 Q62 78 74 82"
        stroke={`url(#dwg-${uid})`}
        strokeWidth="6.5"
        fill="none"
        strokeLinecap="round"
      />
      <polygon points="74,76 86,80 78,90" fill={`url(#dwg-${uid})`} />
      <text x="70" y="156" textAnchor="middle" fill={`url(#dwg-${uid})`} fontSize="10" fontFamily="Cinzel, serif" fontWeight="700" letterSpacing="2">
        DRAGONWOOD
      </text>
    </svg>
  );
};

export const AdventurerCardBackArt: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 140 196" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`advb-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8c2620" />
          <stop offset="50%" stopColor="#5e1612" />
          <stop offset="100%" stopColor="#3b0c09" />
        </linearGradient>
        <linearGradient id={`advg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fae08c" />
          <stop offset="50%" stopColor="#c9963b" />
          <stop offset="100%" stopColor="#855a1c" />
        </linearGradient>
      </defs>
      <rect width="140" height="196" rx="10" fill={`url(#advb-${uid})`} />
      <rect x="6" y="6" width="128" height="184" rx="7" fill="none" stroke={`url(#advg-${uid})`} strokeWidth="2.5" />
      <rect x="12" y="12" width="116" height="172" rx="5" fill="none" stroke={`url(#advg-${uid})`} strokeWidth="1" opacity="0.6" />
      {/* Compass rose & crossed swords emblem */}
      <circle cx="70" cy="98" r="38" fill="#420e0b" stroke={`url(#advg-${uid})`} strokeWidth="2.6" />
      <g stroke={`url(#advg-${uid})`} strokeWidth="4" strokeLinecap="round">
        <line x1="46" y1="74" x2="94" y2="122" />
        <line x1="94" y1="74" x2="46" y2="122" />
      </g>
      <polygon
        points="70,66 76,92 102,98 76,104 70,130 64,104 38,98 64,92"
        fill={`url(#advg-${uid})`}
      />
      <circle cx="70" cy="98" r="7" fill="#5e1612" stroke="#fae08c" strokeWidth="1.5" />
      <text x="70" y="158" textAnchor="middle" fill={`url(#advg-${uid})`} fontSize="9.5" fontFamily="Cinzel, serif" fontWeight="700" letterSpacing="2">
        ADVENTURER
      </text>
    </svg>
  );
};

export const ForestBackdropArt: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
    <svg
      viewBox="0 0 1440 900"
      className="w-full h-full object-cover"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="dw-clearing" cx="50%" cy="44%" r="65%">
          <stop offset="0%" stopColor="#26543a" />
          <stop offset="52%" stopColor="#122e1f" />
          <stop offset="100%" stopColor="#08140e" />
        </radialGradient>
        <radialGradient id="dw-lantern" cx="50%" cy="38%" r="36%">
          <stop offset="0%" stopColor="#f0c96e" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#122e1f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#dw-clearing)" />
      <rect width="1440" height="900" fill="url(#dw-lantern)" />
      {/* Subtle misty woodland trunks framing edges */}
      <g fill="#07120c" opacity="0.55">
        <rect x="-10" y="0" width="90" height="900" />
        <rect x="92" y="0" width="38" height="900" opacity="0.6" />
        <rect x="1360" y="0" width="95" height="900" />
        <rect x="1308" y="0" width="34" height="900" opacity="0.6" />
      </g>
      {/* Distant canopy silhouettes */}
      <path d="M0 120 Q180 40 360 110 T720 75 T1080 112 T1440 80 L1440 0 L0 0 Z" fill="#06120b" opacity="0.45" />
    </svg>
    {/* Animated golden woodland fireflies */}
    <div className="dw-firefly" style={{ left: '12%', top: '26%', animationDelay: '0s' }} />
    <div className="dw-firefly" style={{ left: '24%', top: '68%', animationDelay: '1.8s' }} />
    <div className="dw-firefly" style={{ left: '78%', top: '22%', animationDelay: '0.9s' }} />
    <div className="dw-firefly" style={{ left: '88%', top: '58%', animationDelay: '2.5s' }} />
    <div className="dw-firefly" style={{ left: '48%', top: '14%', animationDelay: '3.2s' }} />
    <div className="dw-firefly" style={{ left: '64%', top: '76%', animationDelay: '1.3s' }} />
    {/* Subtle vignette overlay */}
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(4,11,7,0.72)_100%)]" />
  </div>
);
