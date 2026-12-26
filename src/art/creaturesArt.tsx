import React from 'react';

/** Shared ambient woodland fireflies */
function Fireflies({ color = '#ffe89c', count = 5 }: { color?: string; count?: number }) {
  const spots = [
    [28, 34, 2.2],
    [164, 28, 1.8],
    [148, 92, 2.5],
    [42, 108, 1.9],
    [116, 44, 1.6],
    [82, 24, 2.0],
    [176, 122, 1.7],
  ];
  return (
    <g>
      {spots.slice(0, count).map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r * 3.2} fill={color} opacity="0.22" />
          <circle cx={cx} cy={cy} r={r} fill={color} opacity="0.9" />
        </g>
      ))}
    </g>
  );
}

/** Shared mossy ground mound & storybook ferns */
function MossyGround({ dark = '#1f4429', mid = '#3a6e3e', light = '#639b56' }: { dark?: string; mid?: string; light?: string }) {
  return (
    <g>
      <path d="M-8 128 Q50 110 105 122 T210 118 L210 170 L-8 170 Z" fill={dark} />
      <path d="M-8 136 Q60 120 120 132 T210 128 L210 170 L-8 170 Z" fill={mid} />
      <path d="M-6 144 Q45 134 95 142 Q150 132 208 144 L208 170 L-6 170 Z" fill={light} opacity="0.4" />
      <path d="M12 152 Q18 132 32 126 Q24 140 24 152 Z" fill={mid} stroke="#1d331d" strokeWidth="1" />
      <path d="M178 150 Q170 128 156 124 Q166 138 168 150 Z" fill={mid} stroke="#1d331d" strokeWidth="1" />
    </g>
  );
}

/** Shared distant pine/oak tree silhouettes */
function DistantTrees({ color = '#224632', opacity = 0.7 }: { color?: string; opacity?: number }) {
  return (
    <g fill={color} opacity={opacity}>
      <rect x="14" y="10" width="16" height="126" rx="4" />
      <rect x="58" y="0" width="12" height="130" rx="4" />
      <rect x="132" y="0" width="13" height="132" rx="4" />
      <rect x="172" y="8" width="18" height="128" rx="4" />
      <ellipse cx="22" cy="18" rx="34" ry="26" />
      <ellipse cx="178" cy="14" rx="38" ry="28" />
    </g>
  );
}

/** Shared diagonal forest sunbeams */
function Sunbeams({ color = '#fff0b3', opacity = 0.16 }: { color?: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <polygon points="35,0 78,0 132,160 72,160" fill={color} />
      <polygon points="108,0 138,0 185,160 148,160" fill={color} />
    </g>
  );
}

export function renderCreatureArt(templateId: string, p: string): React.ReactNode {
  switch (templateId) {
    case 'spooky-spiders':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b3a33" />
              <stop offset="55%" stopColor="#2f5a44" />
              <stop offset="100%" stopColor="#1a2f24" />
            </linearGradient>
            <radialGradient id={`${p}-glow`} cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#c9efaa" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1b3a33" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-glow)`} />
          <DistantTrees color="#183127" />
          {/* Branch */}
          <path d="M-8 22 Q70 32 135 16 Q175 10 210 24 L210 38 Q170 22 132 30 Q68 46 -8 34 Z" fill="#4f3321" stroke="#26160c" strokeWidth="2" />
          {/* Golden dewdrop webs */}
          <g stroke="#e9f5dc" strokeWidth="1" opacity="0.55" fill="none">
            <path d="M18 32 Q65 78 182 26" />
            <path d="M36 32 Q95 95 162 24" />
            <line x1="60" y1="30" x2="60" y2="86" />
            <line x1="108" y1="24" x2="108" y2="68" />
            <line x1="146" y1="20" x2="146" y2="98" />
            <path d="M14 54 Q64 82 128 50" />
            <path d="M88 60 Q140 88 186 58" />
          </g>
          {/* Dewdrops */}
          <circle cx="44" cy="48" r="2.6" fill="#fffde2" opacity="0.85" />
          <circle cx="130" cy="46" r="2.2" fill="#e8ffe0" opacity="0.8" />
          <circle cx="164" cy="68" r="2.8" fill="#fffde2" opacity="0.8" />
          {/* Three whimsical wide-eyed spiders */}
          {[
            { x: 60, y: 92, s: 1.0, body: '#2e2236', hi: '#5a4369' },
            { x: 108, y: 74, s: 1.25, body: '#242b29', hi: '#4c5f58' },
            { x: 146, y: 102, s: 0.9, body: '#3a241e', hi: '#6e4738' },
          ].map((sp, i) => (
            <g key={i} transform={`translate(${sp.x},${sp.y}) scale(${sp.s})`}>
              {/* Legs */}
              <g stroke="#1b1414" strokeWidth="2.4" fill="none" strokeLinecap="round">
                <path d="M-8 -4 Q-20 -16 -26 -2" />
                <path d="M-9 2 Q-22 -6 -28 8" />
                <path d="M-8 7 Q-20 4 -24 18" />
                <path d="M8 -4 Q20 -16 26 -2" />
                <path d="M9 2 Q22 -6 28 8" />
                <path d="M8 7 Q20 4 24 18" />
              </g>
              {/* Abdomen & head */}
              <ellipse cx="0" cy="-6" rx="12" ry="11" fill={sp.body} stroke="#170f15" strokeWidth="1.8" />
              <ellipse cx="-3" cy="-9" rx="5" ry="4" fill={sp.hi} opacity="0.6" />
              <circle cx="0" cy="7" r="9" fill={sp.body} stroke="#170f15" strokeWidth="1.8" />
              {/* Goofy big eyes */}
              <circle cx="-4" cy="8" r="3.4" fill="#fff7d6" />
              <circle cx="4" cy="8" r="3.8" fill="#fff7d6" />
              <circle cx="-3.3" cy="8.4" r="1.7" fill="#1b1218" />
              <circle cx="3.2" cy="8.6" r="1.9" fill="#1b1218" />
              <circle cx="-3.9" cy="7.5" r="0.8" fill="#fff" />
              <circle cx="2.6" cy="7.7" r="0.9" fill="#fff" />
              {/* Little cheeky fangs */}
              <path d="M-2.5 14 L-1 17 L0 14.5 L1 17 L2.5 14" fill="#f7eed0" stroke="#1b1218" strokeWidth="0.6" />
            </g>
          ))}
          <MossyGround />
          <Fireflies color="#d9ff9e" count={4} />
        </g>
      );

    case 'crazy-bat':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#26254a" />
              <stop offset="55%" stopColor="#463868" />
              <stop offset="100%" stopColor="#243a2e" />
            </linearGradient>
            <radialGradient id={`${p}-moon`} cx="68%" cy="28%" r="36%">
              <stop offset="0%" stopColor="#fff4c4" />
              <stop offset="50%" stopColor="#e8d08e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#463868" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-moon)`} />
          <circle cx="138" cy="40" r="22" fill="#fff2be" opacity="0.92" />
          <DistantTrees color="#1f2536" opacity={0.85} />
          {/* Hanging branch */}
          <path d="M-6 26 Q85 16 206 30 L206 40 Q90 28 -6 36 Z" fill="#462d1e" stroke="#22130a" strokeWidth="2" />
          {/* Whimsical upside-down bat */}
          <g transform="translate(100,82) rotate(12)">
            {/* Wings */}
            <path d="M-12 -10 Q-56 -32 -78 2 Q-64 6 -56 18 Q-44 6 -34 20 Q-22 10 -12 18 Z" fill="#4a314c" stroke="#1e121f" strokeWidth="2" />
            <path d="M12 -10 Q56 -32 78 2 Q64 6 56 18 Q44 6 34 20 Q22 10 12 18 Z" fill="#4a314c" stroke="#1e121f" strokeWidth="2" />
            {/* Wing highlights */}
            <path d="M-18 -4 Q-48 -14 -64 2" stroke="#7d5882" strokeWidth="2" fill="none" opacity="0.7" />
            <path d="M18 -4 Q48 -14 64 2" stroke="#7d5882" strokeWidth="2" fill="none" opacity="0.7" />
            {/* Fuzzy body */}
            <ellipse cx="0" cy="-2" rx="22" ry="26" fill="#684361" stroke="#22131f" strokeWidth="2.2" />
            <ellipse cx="0" cy="-2" rx="13" ry="16" fill="#9a7290" opacity="0.5" />
            {/* Big goofy ears */}
            <path d="M-14 -20 L-24 -44 L-4 -25 Z" fill="#5e3a58" stroke="#22131f" strokeWidth="2" />
            <path d="M-13 -22 L-19 -37 L-7 -26 Z" fill="#d98c9f" />
            <path d="M14 -20 L24 -44 L4 -25 Z" fill="#5e3a58" stroke="#22131f" strokeWidth="2" />
            <path d="M13 -22 L19 -37 L7 -26 Z" fill="#d98c9f" />
            {/* Crazy asymmetric eyes */}
            <circle cx="-8" cy="-8" r="7.5" fill="#fff8d9" stroke="#1f121f" strokeWidth="1.5" />
            <circle cx="9" cy="-9" r="9.5" fill="#fff8d9" stroke="#1f121f" strokeWidth="1.5" />
            <circle cx="-6" cy="-6" r="3" fill="#1a1220" />
            <circle cx="11" cy="-11" r="3.4" fill="#1a1220" />
            <circle cx="-7" cy="-7" r="1.2" fill="#fff" />
            <circle cx="10" cy="-12" r="1.3" fill="#fff" />
            {/* Grin with silly fangs */}
            <path d="M-10 8 Q0 18 12 7" fill="#2c1622" stroke="#1c0d16" strokeWidth="1.6" />
            <polygon points="-6,9 -3,16 -1,9.5" fill="#fff8e3" />
            <polygon points="5,8.5 8,16 10,8" fill="#fff8e3" />
            {/* Pink snout */}
            <ellipse cx="1" cy="2" rx="4.5" ry="3" fill="#d98c9f" stroke="#22131f" strokeWidth="1" />
          </g>
          {/* Dizzy stars */}
          <path d="M52 44 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe77d" />
          <path d="M150 68 l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#ffe77d" />
          <MossyGround dark="#192e25" mid="#2c4c37" light="#487551" />
          <Fireflies color="#ffd885" count={5} />
        </g>
      );

    case 'fire-ants':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#355233" />
              <stop offset="60%" stopColor="#5d6e35" />
              <stop offset="100%" stopColor="#2a2417" />
            </linearGradient>
            <radialGradient id={`${p}-heat`} cx="50%" cy="68%" r="50%">
              <stop offset="0%" stopColor="#ff9f3b" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ff551a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#ffdc94" opacity={0.22} />
          <rect width="200" height="160" fill={`url(#${p}-heat)`} />
          <DistantTrees color="#2a3d22" />
          {/* Mossy fallen log */}
          <path d="M-10 112 Q95 92 210 108 L210 144 Q100 130 -10 148 Z" fill="#6b4428" stroke="#2d190c" strokeWidth="2.5" />
          <path d="M14 114 Q50 104 90 110" stroke="#99643d" strokeWidth="3" fill="none" opacity="0.6" />
          <path d="M110 106 Q150 102 192 110" stroke="#4f8241" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
          {/* Three marching ember ants carrying glowing sparks */}
          {[
            { x: 46, y: 100, s: 0.95 },
            { x: 104, y: 92, s: 1.15 },
            { x: 158, y: 98, s: 0.92 },
          ].map((ant, i) => (
            <g key={i} transform={`translate(${ant.x},${ant.y}) scale(${ant.s})`}>
              {/* Glowing ember above head */}
              <circle cx="14" cy="-22" r="10" fill="#ff9e2b" opacity="0.35" />
              <path d="M14 -30 Q20 -22 14 -14 Q8 -22 14 -30 Z" fill="#ffcf40" stroke="#d94414" strokeWidth="1.2" />
              <circle cx="14" cy="-20" r="3" fill="#fff7bd" />
              {/* Legs */}
              <g stroke="#2a0f08" strokeWidth="2" fill="none" strokeLinecap="round">
                <path d="M-10 6 L-16 18" />
                <path d="M-2 7 L-6 18" />
                <path d="M6 6 L10 18" />
              </g>
              {/* Abdomen, thorax, head */}
              <ellipse cx="-16" cy="-1" rx="11" ry="8" fill="#b82416" stroke="#2d0f08" strokeWidth="1.8" />
              <ellipse cx="-18" cy="-4" rx="5" ry="2.5" fill="#ff823d" opacity="0.7" />
              <ellipse cx="-2" cy="2" rx="7" ry="5.5" fill="#d4351c" stroke="#2d0f08" strokeWidth="1.8" />
              <circle cx="10" cy="-2" r="7.5" fill="#e0431d" stroke="#2d0f08" strokeWidth="1.8" />
              {/* Antennae */}
              <path d="M14 -8 Q18 -15 24 -14" stroke="#2d0f08" strokeWidth="1.5" fill="none" />
              <path d="M11 -9 Q12 -16 6 -16" stroke="#2d0f08" strokeWidth="1.5" fill="none" />
              {/* Angry cute eyes */}
              <circle cx="12" cy="-2" r="2.6" fill="#fff4c4" />
              <circle cx="12.8" cy="-2" r="1.2" fill="#230b05" />
              <path d="M9 -5 L15 -3.5" stroke="#230b05" strokeWidth="1.4" />
            </g>
          ))}
          <Fireflies color="#ffae3d" count={6} />
          <MossyGround dark="#261f14" mid="#3d4f28" light="#678038" />
        </g>
      );

    case 'giggling-goblin':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2f6642" />
              <stop offset="60%" stopColor="#4f8b52" />
              <stop offset="100%" stopColor="#234529" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams opacity={0.22} />
          <DistantTrees color="#254c33" />
          {/* Goblin peeking cheekily behind a giant toadstool */}
          <g transform="translate(116,74)">
            {/* Pointed ears */}
            <path d="M-24 -6 L-56 -20 L-22 10 Z" fill="#639b43" stroke="#243a19" strokeWidth="2.2" />
            <path d="M22 -6 L56 -18 L20 12 Z" fill="#639b43" stroke="#243a19" strokeWidth="2.2" />
            <path d="M-28 -2 L-45 -11 L-24 5 Z" fill="#9bc269" />
            <path d="M26 -2 L44 -10 L23 6 Z" fill="#9bc269" />
            {/* Head */}
            <ellipse cx="0" cy="4" rx="28" ry="26" fill="#73b14c" stroke="#243a19" strokeWidth="2.4" />
            {/* Wild spiky hair */}
            <path d="M-22 -14 L-16 -32 L-4 -20 L6 -34 L14 -18 L24 -28 L20 -10 Z" fill="#3a291b" stroke="#1e140c" strokeWidth="1.6" />
            {/* Cheeky giggling eyes */}
            <ellipse cx="-10" cy="-2" rx="6" ry="7" fill="#fff9d6" stroke="#243a19" strokeWidth="1.5" />
            <ellipse cx="10" cy="-2" rx="6" ry="7" fill="#fff9d6" stroke="#243a19" strokeWidth="1.5" />
            <circle cx="-8" cy="-1" r="2.8" fill="#1e2412" />
            <circle cx="8" cy="-1" r="2.8" fill="#1e2412" />
            <path d="M-16 -10 Q-10 -15 -4 -10" stroke="#243a19" strokeWidth="2" fill="none" />
            <path d="M4 -10 Q10 -15 16 -10" stroke="#243a19" strokeWidth="2" fill="none" />
            {/* Big nose */}
            <ellipse cx="0" cy="8" rx="7" ry="5.5" fill="#85c458" stroke="#243a19" strokeWidth="1.8" />
            {/* Giggling grin */}
            <path d="M-15 16 Q0 28 15 16 Q0 20 -15 16 Z" fill="#3d1e1e" stroke="#243a19" strokeWidth="1.6" />
            <path d="M-9 18 L-6 21 L-2 18.5 L2 21 L6 18.5 L9 18" fill="#fff8e0" />
            {/* Hand clutching mushroom cap */}
            <ellipse cx="-26" cy="24" rx="8" ry="6" fill="#73b14c" stroke="#243a19" strokeWidth="1.8" />
          </g>
          {/* Giant storybook red toadstool in foreground left */}
          <g transform="translate(60,118)">
            <rect x="-11" y="-12" width="22" height="44" rx="6" fill="#f2e4c4" stroke="#3a291a" strokeWidth="2" />
            <path d="M-46 -6 Q-44 -48 0 -48 Q44 -48 46 -6 Q0 6 -46 -6 Z" fill="#c93a2b" stroke="#3d140e" strokeWidth="2.4" />
            <ellipse cx="-18" cy="-26" rx="8" ry="6" fill="#fff3d6" opacity="0.92" />
            <ellipse cx="12" cy="-32" rx="9" ry="7" fill="#fff3d6" opacity="0.92" />
            <ellipse cx="26" cy="-16" rx="6" ry="5" fill="#fff3d6" opacity="0.92" />
            <ellipse cx="-28" cy="-14" rx="5" ry="4" fill="#fff3d6" opacity="0.92" />
          </g>
          <MossyGround />
          <Fireflies color="#f7ee9e" count={4} />
        </g>
      );

    case 'wasps-nest':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3c6e46" />
              <stop offset="60%" stopColor="#6c9a55" />
              <stop offset="100%" stopColor="#2e4c2a" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#fff0ab" opacity={0.28} />
          <DistantTrees color="#2e5435" />
          {/* Gnarled oak branch */}
          <path d="M-10 20 Q90 36 210 18 L210 34 Q90 54 -10 36 Z" fill="#5e3c23" stroke="#28160a" strokeWidth="2.2" />
          {/* Papery golden wasps' nest */}
          <g transform="translate(100,80)">
            <ellipse cx="0" cy="0" rx="38" ry="44" fill="#d9b26a" stroke="#473014" strokeWidth="2.4" />
            <ellipse cx="-10" cy="-10" rx="18" ry="24" fill="#f0d594" opacity="0.55" />
            {/* Swirled paper layers */}
            <path d="M-32 -14 Q0 -4 32 -14" stroke="#997034" strokeWidth="2.2" fill="none" />
            <path d="M-36 0 Q0 12 36 0" stroke="#997034" strokeWidth="2.4" fill="none" />
            <path d="M-32 15 Q0 26 32 15" stroke="#997034" strokeWidth="2.2" fill="none" />
            <path d="M-24 28 Q0 36 24 28" stroke="#997034" strokeWidth="2" fill="none" />
            {/* Dark entrance hole */}
            <ellipse cx="4" cy="18" rx="10" ry="12" fill="#3a230e" stroke="#66441c" strokeWidth="2" />
          </g>
          {/* Buzzing striped wasps */}
          {[
            { x: 46, y: 66, r: -18 },
            { x: 152, y: 54, r: 22 },
            { x: 158, y: 108, r: -12 },
            { x: 44, y: 112, r: 16 },
          ].map((w, i) => (
            <g key={i} transform={`translate(${w.x},${w.y}) rotate(${w.r})`}>
              {/* Translucent wings */}
              <ellipse cx="-2" cy="-9" rx="10" ry="4.5" fill="#fffbe6" opacity="0.72" transform="rotate(-24)" />
              <ellipse cx="4" cy="-8" rx="8" ry="3.8" fill="#fffbe6" opacity="0.65" transform="rotate(18)" />
              {/* Body with stripes */}
              <ellipse cx="0" cy="0" rx="11" ry="6" fill="#f7c839" stroke="#281a08" strokeWidth="1.6" />
              <line x1="-4" y1="-5.5" x2="-4" y2="5.5" stroke="#281a08" strokeWidth="2.4" />
              <line x1="2" y1="-5.5" x2="2" y2="5.5" stroke="#281a08" strokeWidth="2.4" />
              <circle cx="11" cy="-1" r="4.5" fill="#281a08" />
              <circle cx="12.2" cy="-2" r="1.4" fill="#fff" />
              {/* Stinger */}
              <path d="M-11 0 L-16 1" stroke="#281a08" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          ))}
          <MossyGround />
        </g>
      );

    case 'gooey-glob':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4437" />
              <stop offset="65%" stopColor="#2e6045" />
              <stop offset="100%" stopColor="#1a3326" />
            </linearGradient>
            <radialGradient id={`${p}-slime`} cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#d7ff78" />
              <stop offset="50%" stopColor="#65d44b" />
              <stop offset="100%" stopColor="#228238" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#b8ffab" opacity={0.18} />
          <DistantTrees color="#18382c" />
          {/* Forest pebbles */}
          <ellipse cx="42" cy="132" rx="22" ry="11" fill="#70786c" stroke="#2c3329" strokeWidth="2" />
          <ellipse cx="158" cy="130" rx="26" ry="13" fill="#636c60" stroke="#2c3329" strokeWidth="2" />
          {/* Translucent emerald-lime Gooey Glob */}
          <path
            d="M36 128 Q26 88 58 64 Q80 34 114 48 Q146 38 158 76 Q178 104 162 128 Q130 140 96 134 Q62 142 36 128 Z"
            fill={`url(#${p}-slime)`}
            stroke="#1a4f23"
            strokeWidth="2.8"
            opacity="0.95"
          />
          {/* Glossy highlights & floating bubbles inside */}
          <ellipse cx="76" cy="64" rx="18" ry="8" fill="#f0ffd1" opacity="0.58" transform="rotate(-22 76 64)" />
          <circle cx="132" cy="96" r="7" fill="#cfffb0" opacity="0.5" />
          <circle cx="56" cy="108" r="5" fill="#cfffb0" opacity="0.55" />
          <circle cx="118" cy="116" r="4" fill="#e8ffd4" opacity="0.6" />
          {/* Silly crooked floating eyes */}
          <circle cx="80" cy="88" r="11" fill="#fffbe0" stroke="#1b4d24" strokeWidth="2" />
          <circle cx="118" cy="82" r="14" fill="#fffbe0" stroke="#1b4d24" strokeWidth="2" />
          <circle cx="83" cy="90" r="4.5" fill="#132e1a" />
          <circle cx="115" cy="84" r="5.2" fill="#132e1a" />
          <circle cx="81" cy="88" r="1.8" fill="#fff" />
          <circle cx="113" cy="82" r="2.1" fill="#fff" />
          {/* Derpy wobble mouth */}
          <path d="M84 108 Q100 120 116 106" stroke="#15421f" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Dripping slime blobs */}
          <path d="M138 128 Q140 144 132 142 Q128 140 130 128" fill="#52c43d" stroke="#1a4f23" strokeWidth="1.5" />
          <Fireflies color="#c7ff8c" count={5} />
          <MossyGround />
        </g>
      );

    case 'pack-of-wolves':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c2a44" />
              <stop offset="55%" stopColor="#355070" />
              <stop offset="100%" stopColor="#1d2f2b" />
            </linearGradient>
            <radialGradient id={`${p}-moon`} cx="50%" cy="22%" r="42%">
              <stop offset="0%" stopColor="#eaf2ff" />
              <stop offset="45%" stopColor="#94b5d6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#1c2a44" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-moon)`} />
          <circle cx="100" cy="34" r="24" fill="#eef4ff" opacity="0.92" />
          <DistantTrees color="#182736" opacity={0.8} />
          {/* Three silver-gray timber wolves */}
          {[
            { x: 52, y: 100, s: 0.85, fill: '#7f8c99' },
            { x: 148, y: 102, s: 0.85, fill: '#6c7985' },
            { x: 100, y: 88, s: 1.15, fill: '#99a6b3' },
          ].map((wf, i) => (
            <g key={i} transform={`translate(${wf.x},${wf.y}) scale(${wf.s})`}>
              {/* Fur ruff & shoulders */}
              <path d="M-28 42 Q-26 8 -14 0 Q0 -6 14 0 Q26 8 28 42 Z" fill={wf.fill} stroke="#1d2630" strokeWidth="2.2" />
              {/* Pointy ears */}
              <path d="M-16 -18 L-24 -40 L-6 -24 Z" fill={wf.fill} stroke="#1d2630" strokeWidth="2" />
              <path d="M16 -18 L24 -40 L6 -24 Z" fill={wf.fill} stroke="#1d2630" strokeWidth="2" />
              <path d="M-15 -21 L-20 -34 L-9 -24 Z" fill="#cfd8e0" />
              <path d="M15 -21 L20 -34 L9 -24 Z" fill="#cfd8e0" />
              {/* Head */}
              <path d="M-22 -8 Q-20 -26 0 -26 Q20 -26 22 -8 Q18 12 0 18 Q-18 12 -22 -8 Z" fill={wf.fill} stroke="#1d2630" strokeWidth="2.2" />
              {/* White cheek mask */}
              <path d="M-16 -4 Q0 6 16 -4 Q12 12 0 16 Q-12 12 -16 -4 Z" fill="#dce5ed" opacity="0.88" />
              {/* Amber eyes */}
              <ellipse cx="-8" cy="-8" rx="4.2" ry="2.8" fill="#ffd95a" stroke="#1d2630" strokeWidth="1" />
              <ellipse cx="8" cy="-8" rx="4.2" ry="2.8" fill="#ffd95a" stroke="#1d2630" strokeWidth="1" />
              <circle cx="-8" cy="-8" r="1.4" fill="#1b1815" />
              <circle cx="8" cy="-8" r="1.4" fill="#1b1815" />
              {/* Snout & nose */}
              <ellipse cx="0" cy="4" rx="5.5" ry="4" fill="#1b222a" />
              <ellipse cx="-1.5" cy="2.8" rx="1.8" ry="1" fill="#6f8091" />
            </g>
          ))}
          <MossyGround dark="#1b2b2c" mid="#2f4742" light="#4d6e61" />
          <Fireflies color="#cce6ff" count={4} />
        </g>
      );

    case 'wild-boar':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b4f2b" />
              <stop offset="55%" stopColor="#9c7a44" />
              <stop offset="100%" stopColor="#3c4a26" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#ffe49e" opacity={0.28} />
          <DistantTrees color="#4a3820" />
          {/* Dust clouds */}
          <circle cx="152" cy="118" r="18" fill="#d9be89" opacity="0.55" />
          <circle cx="172" cy="112" r="12" fill="#e8d2a0" opacity="0.45" />
          {/* Charging brown boar */}
          <g transform="translate(98,88)">
            {/* Back legs */}
            <path d="M26 24 L36 48 L24 48 L16 26 Z" fill="#4f2f1c" stroke="#24140a" strokeWidth="2" />
            {/* Body */}
            <ellipse cx="14" cy="4" rx="46" ry="32" fill="#6e4126" stroke="#24140a" strokeWidth="2.6" />
            {/* Spiky dorsal bristle crest */}
            <path d="M-24 -22 L-16 -38 L-4 -26 L6 -40 L18 -26 L30 -34 L36 -18" fill="#3a2012" stroke="#1f1108" strokeWidth="2" />
            {/* Front legs */}
            <path d="M-12 24 L-18 50 L-6 50 L0 26 Z" fill="#59331d" stroke="#24140a" strokeWidth="2" />
            {/* Head */}
            <ellipse cx="-26" cy="4" rx="24" ry="22" fill="#7d4a2c" stroke="#24140a" strokeWidth="2.4" />
            {/* Snout */}
            <ellipse cx="-52" cy="12" rx="11" ry="9" fill="#c47f6e" stroke="#24140a" strokeWidth="2" />
            <circle cx="-55" cy="12" r="2" fill="#3a1814" />
            <circle cx="-48" cy="12" r="2" fill="#3a1814" />
            {/* Big curved tusks */}
            <path d="M-44 18 Q-58 14 -60 -4 Q-48 8 -40 14 Z" fill="#fff5d6" stroke="#3a2414" strokeWidth="1.6" />
            {/* Determined goofy eye */}
            <circle cx="-30" cy="-2" r="5" fill="#fff5d1" stroke="#24140a" strokeWidth="1.4" />
            <circle cx="-31" cy="-2" r="2.2" fill="#1c0d06" />
            <path d="M-38 -9 L-23 -6" stroke="#24140a" strokeWidth="2.6" strokeLinecap="round" />
            {/* Ear */}
            <path d="M-14 -14 L-6 -30 L-2 -12 Z" fill="#633a21" stroke="#24140a" strokeWidth="2" />
            {/* Tail */}
            <path d="M58 0 Q72 -8 68 8" stroke="#3a2012" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
          {/* Flying autumn leaves */}
          <ellipse cx="38" cy="44" rx="7" ry="4" fill="#d96726" transform="rotate(-35 38 44)" />
          <ellipse cx="164" cy="48" rx="6" ry="3.5" fill="#e8a430" transform="rotate(28 164 48)" />
          <MossyGround dark="#33301b" mid="#4d5c2b" light="#7d8739" />
        </g>
      );

    case 'hungry-bear':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#356841" />
              <stop offset="60%" stopColor="#5e8d51" />
              <stop offset="100%" stopColor="#28462a" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams opacity={0.25} />
          <DistantTrees color="#284d31" />
          {/* Big lovable-fierce brown bear */}
          <g transform="translate(86,88)">
            {/* Ears */}
            <circle cx="-26" cy="-36" r="12" fill="#6b4226" stroke="#28160a" strokeWidth="2.4" />
            <circle cx="26" cy="-36" r="12" fill="#6b4226" stroke="#28160a" strokeWidth="2.4" />
            <circle cx="-26" cy="-36" r="6.5" fill="#9c6b45" />
            <circle cx="26" cy="-36" r="6.5" fill="#9c6b45" />
            {/* Body */}
            <ellipse cx="0" cy="30" rx="44" ry="42" fill="#6b4226" stroke="#28160a" strokeWidth="2.6" />
            <ellipse cx="0" cy="36" rx="26" ry="28" fill="#8f5c39" opacity="0.7" />
            {/* Head */}
            <ellipse cx="0" cy="-12" rx="34" ry="30" fill="#784a2a" stroke="#28160a" strokeWidth="2.6" />
            {/* Muzzle */}
            <ellipse cx="0" cy="-2" rx="17" ry="13" fill="#c7976b" stroke="#28160a" strokeWidth="2" />
            <ellipse cx="0" cy="-8" rx="7" ry="5" fill="#261409" />
            {/* Happy licking tongue */}
            <path d="M-8 2 Q0 10 8 2" stroke="#261409" strokeWidth="2" fill="none" />
            <path d="M2 4 Q10 14 4 16 Q-1 14 2 4 Z" fill="#e06666" stroke="#261409" strokeWidth="1" />
            {/* Eyes */}
            <circle cx="-13" cy="-20" r="4.5" fill="#fff7da" stroke="#261409" strokeWidth="1.2" />
            <circle cx="13" cy="-20" r="4.5" fill="#fff7da" stroke="#261409" strokeWidth="1.2" />
            <circle cx="-12" cy="-20" r="2.2" fill="#1d0f05" />
            <circle cx="12" cy="-20" r="2.2" fill="#1d0f05" />
            {/* Raised paw reaching for honey */}
            <ellipse cx="38" cy="14" rx="14" ry="18" fill="#6b4226" stroke="#28160a" strokeWidth="2.4" transform="rotate(-24 38 14)" />
          </g>
          {/* Tree stump with dripping golden honeycomb */}
          <g transform="translate(154,116)">
            <rect x="-20" y="-8" width="40" height="36" rx="4" fill="#5e3a21" stroke="#26150a" strokeWidth="2.2" />
            <ellipse cx="0" cy="-8" rx="22" ry="8" fill="#a8794d" stroke="#26150a" strokeWidth="2" />
            <path d="M-12 -14 Q0 -30 14 -14 Q12 -2 0 -2 Q-12 -2 -12 -14 Z" fill="#f7b928" stroke="#6e4308" strokeWidth="2" />
            <path d="M-4 -4 Q-4 10 -8 10 Q-10 10 -9 -4 Z" fill="#ffce47" />
          </g>
          <MossyGround />
        </g>
      );

    case 'fierce-jaguar':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1f4d36" />
              <stop offset="60%" stopColor="#3d7347" />
              <stop offset="100%" stopColor="#1b3324" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#ffeb9e" opacity={0.22} />
          <DistantTrees color="#183d29" />
          {/* Mossy log perch */}
          <path d="M-10 116 Q95 96 210 118 L210 146 Q95 124 -10 144 Z" fill="#593a24" stroke="#24150a" strokeWidth="2.4" />
          {/* Sleek golden spotted jaguar */}
          <g transform="translate(100,82)">
            {/* Long curled tail */}
            <path d="M40 8 Q72 4 68 -24" stroke="#d99a30" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M40 8 Q72 4 68 -24" stroke="#3a230b" strokeWidth="10" fill="none" strokeDasharray="3 11" strokeLinecap="round" />
            {/* Crouching body */}
            <path d="M-32 10 Q-10 -22 36 -8 Q54 4 46 24 L-36 24 Z" fill="#e6a738" stroke="#301e0a" strokeWidth="2.4" />
            {/* Paws */}
            <ellipse cx="-26" cy="24" rx="14" ry="8" fill="#d99a30" stroke="#301e0a" strokeWidth="2" />
            <ellipse cx="28" cy="26" rx="14" ry="8" fill="#d99a30" stroke="#301e0a" strokeWidth="2" />
            {/* Rosette spots */}
            <g fill="#3a230b" opacity="0.78">
              <circle cx="0" cy="-2" r="4" />
              <circle cx="14" cy="6" r="4.5" />
              <circle cx="28" cy="0" r="3.8" />
              <circle cx="12" cy="-8" r="3.2" />
              <circle cx="-12" cy="8" r="3.6" />
              <circle cx="26" cy="14" r="3" />
            </g>
            {/* Head */}
            <circle cx="-40" cy="-6" r="21" fill="#e6a738" stroke="#301e0a" strokeWidth="2.4" />
            <circle cx="-54" cy="-22" r="7" fill="#d99a30" stroke="#301e0a" strokeWidth="2" />
            <circle cx="-26" cy="-22" r="7" fill="#d99a30" stroke="#301e0a" strokeWidth="2" />
            {/* Snout */}
            <ellipse cx="-44" cy="2" rx="11" ry="8" fill="#fae2aa" stroke="#301e0a" strokeWidth="1.4" />
            <polygon points="-48,-2 -40,-2 -44,4" fill="#2b1710" />
            {/* Fierce emerald eyes */}
            <ellipse cx="-48" cy="-8" rx="4.5" ry="3" fill="#9eff7d" stroke="#241508" strokeWidth="1.2" />
            <ellipse cx="-33" cy="-8" rx="4.5" ry="3" fill="#9eff7d" stroke="#241508" strokeWidth="1.2" />
            <line x1="-48" y1="-10.5" x2="-48" y2="-5.5" stroke="#181208" strokeWidth="1.6" />
            <line x1="-33" y1="-10.5" x2="-33" y2="-5.5" stroke="#181208" strokeWidth="1.6" />
          </g>
          <MossyGround />
        </g>
      );

    case 'secret-shadow':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#141326" />
              <stop offset="60%" stopColor="#262048" />
              <stop offset="100%" stopColor="#121824" />
            </linearGradient>
            <radialGradient id={`${p}-aura`} cx="50%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#7252b8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#141326" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-aura)`} />
          <DistantTrees color="#0d0d1d" opacity={0.95} />
          {/* Wispy shadow spirit */}
          <g transform="translate(100,82)">
            <path
              d="M-38 56 Q-46 18 -34 -18 Q-20 -54 2 -52 Q28 -52 38 -16 Q48 20 38 58 Q24 44 12 58 Q0 42 -12 58 Q-26 42 -38 56 Z"
              fill="#120f24"
              stroke="#6c52ad"
              strokeWidth="2"
              opacity="0.96"
            />
            <path
              d="M-24 22 Q-26 -14 0 -30 Q26 -14 24 22"
              stroke="#8c6bd6"
              strokeWidth="1.5"
              fill="none"
              opacity="0.35"
            />
            {/* Glowing amber eyes */}
            <circle cx="-13" cy="-12" r="9" fill="#ffb82b" opacity="0.28" />
            <circle cx="13" cy="-12" r="9" fill="#ffb82b" opacity="0.28" />
            <ellipse cx="-13" cy="-12" rx="6.5" ry="4.5" fill="#ffd95a" />
            <ellipse cx="13" cy="-12" rx="6.5" ry="4.5" fill="#ffd95a" />
            <circle cx="-13" cy="-12" r="2.2" fill="#3a1f05" />
            <circle cx="13" cy="-12" r="2.2" fill="#3a1f05" />
            {/* Wispy tendrils */}
            <path d="M-32 4 Q-58 -6 -62 -24" stroke="#2d2452" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M32 4 Q58 -6 62 -24" stroke="#2d2452" strokeWidth="7" strokeLinecap="round" fill="none" />
          </g>
          <Fireflies color="#c3a6ff" count={6} />
          <MossyGround dark="#101322" mid="#1e243a" light="#363c5e" />
        </g>
      );

    case 'grumpy-troll':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c4a3d" />
              <stop offset="65%" stopColor="#4c6b54" />
              <stop offset="100%" stopColor="#233b4a" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          {/* Wooden bridge arch behind troll */}
          <path d="M-10 38 Q100 10 210 38 L210 56 Q100 28 -10 56 Z" fill="#6b4426" stroke="#2a180a" strokeWidth="2.4" />
          {/* Water stream */}
          <path d="M-6 130 Q50 120 100 132 T206 126 L206 164 L-6 164 Z" fill="#2d6785" />
          <path d="M18 142 Q60 136 96 144" stroke="#85c4e0" strokeWidth="2" fill="none" opacity="0.6" />
          {/* Grumpy moss-bearded troll */}
          <g transform="translate(100,90)">
            {/* Wooden club */}
            <path d="M38 30 L58 -24 L68 -20 L48 34 Z" fill="#704322" stroke="#2a170a" strokeWidth="2.2" />
            {/* Hulking shoulders */}
            <ellipse cx="0" cy="24" rx="46" ry="34" fill="#6e7c6d" stroke="#262e26" strokeWidth="2.6" />
            {/* Mossy patches on shoulders */}
            <path d="M-34 2 Q-20 -10 -12 4" fill="#4f8241" />
            <path d="M14 2 Q28 -10 36 4" fill="#4f8241" />
            {/* Head */}
            <ellipse cx="0" cy="-14" rx="28" ry="24" fill="#7d8d7b" stroke="#262e26" strokeWidth="2.6" />
            {/* Mossy beard */}
            <path d="M-24 -2 Q-28 24 0 32 Q28 24 24 -2 Q10 10 -24 -2 Z" fill="#4f7c42" stroke="#243b1e" strokeWidth="2" />
            {/* Big grumpy nose */}
            <ellipse cx="0" cy="-8" rx="10" ry="8" fill="#8f9e8c" stroke="#262e26" strokeWidth="2" />
            {/* Heavy scowl brow & eyes */}
            <circle cx="-11" cy="-18" r="4.5" fill="#fff6cf" stroke="#262e26" strokeWidth="1.2" />
            <circle cx="11" cy="-18" r="4.5" fill="#fff6cf" stroke="#262e26" strokeWidth="1.2" />
            <circle cx="-11" cy="-18" r="2" fill="#1d211d" />
            <circle cx="11" cy="-18" r="2" fill="#1d211d" />
            <path d="M-20 -26 L-2 -20 L2 -20 L20 -26" stroke="#2f4a27" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            {/* Frown */}
            <path d="M-10 4 Q0 -3 10 4" stroke="#222a22" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'gigantic-python':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e402d" />
              <stop offset="60%" stopColor="#356642" />
              <stop offset="100%" stopColor="#182e20" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#e3ffa6" opacity={0.18} />
          {/* Ancient gnarled tree trunk */}
          <rect x="76" y="0" width="48" height="150" fill="#593a23" stroke="#26170b" strokeWidth="2.6" />
          {/* Giant coiled emerald-and-gold python */}
          <path
            d="M44 126 C24 96, 174 114, 158 84 C142 54, 34 78, 52 46 C66 24, 128 28, 124 52"
            stroke="#2a8a4b"
            strokeWidth="22"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M44 126 C24 96, 174 114, 158 84 C142 54, 34 78, 52 46 C66 24, 128 28, 124 52"
            stroke="#163b22"
            strokeWidth="22"
            fill="none"
            strokeDasharray="1 18"
            strokeLinecap="round"
            opacity="0.4"
          />
          {/* Gold diamond scales */}
          <path
            d="M44 126 C24 96, 174 114, 158 84 C142 54, 34 78, 52 46 C66 24, 128 28, 124 52"
            stroke="#e8c34a"
            strokeWidth="8"
            fill="none"
            strokeDasharray="6 14"
            strokeLinecap="round"
          />
          {/* Snake head */}
          <g transform="translate(124,58) rotate(24)">
            <ellipse cx="0" cy="0" rx="22" ry="15" fill="#2e9954" stroke="#163320" strokeWidth="2.4" />
            <ellipse cx="2" cy="-5" rx="11" ry="6" fill="#52c472" opacity="0.6" />
            {/* Forked tongue */}
            <path d="M22 2 L38 2 L44 -4 M38 2 L44 8" stroke="#d93232" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            {/* Glowing yellow eye */}
            <circle cx="8" cy="-4" r="5" fill="#ffe852" stroke="#163320" strokeWidth="1.2" />
            <line x1="8" y1="-8" x2="8" y2="0" stroke="#1a1208" strokeWidth="1.8" />
          </g>
          <MossyGround />
          <Fireflies color="#d9ff8f" count={4} />
        </g>
      );

    case 'angry-ogre':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35523b" />
              <stop offset="55%" stopColor="#5e6b3d" />
              <stop offset="100%" stopColor="#26331e" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <Sunbeams color="#ffdc94" opacity={0.22} />
          <DistantTrees color="#2a3d27" />
          {/* Burly bellowing ogre */}
          <g transform="translate(96,88)">
            {/* Giant knobby wooden club raised */}
            <path d="M40 24 L66 -44 Q78 -48 80 -34 L52 32 Z" fill="#6b4020" stroke="#241307" strokeWidth="2.5" />
            {/* Massive torso */}
            <ellipse cx="0" cy="24" rx="50" ry="44" fill="#6b8250" stroke="#222e19" strokeWidth="2.8" />
            {/* Leather loincloth strap */}
            <path d="M-36 -6 L34 44 L22 52 L-44 2 Z" fill="#6e4425" stroke="#281609" strokeWidth="2" />
            {/* Head */}
            <ellipse cx="-2" cy="-22" rx="28" ry="26" fill="#78915a" stroke="#222e19" strokeWidth="2.6" />
            {/* Pointy ears */}
            <path d="M-28 -26 L-44 -34 L-28 -14 Z" fill="#78915a" stroke="#222e19" strokeWidth="2" />
            <path d="M24 -26 L40 -34 L24 -14 Z" fill="#78915a" stroke="#222e19" strokeWidth="2" />
            {/* Bellowing mouth with tusks */}
            <ellipse cx="-2" cy="-10" rx="16" ry="12" fill="#3a1919" stroke="#1e0d0d" strokeWidth="2" />
            <polygon points="-12,-3 -8,-14 -4,-3" fill="#fff6d6" />
            <polygon points="8,-3 4,-14 0,-3" fill="#fff6d6" />
            {/* Angry eyes */}
            <circle cx="-12" cy="-28" r="4.5" fill="#fff5cf" stroke="#1f2916" strokeWidth="1.2" />
            <circle cx="8" cy="-28" r="4.5" fill="#fff5cf" stroke="#1f2916" strokeWidth="1.2" />
            <circle cx="-12" cy="-28" r="2" fill="#171710" />
            <circle cx="8" cy="-28" r="2" fill="#171710" />
            <path d="M-20 -36 L-3 -31 L16 -36" stroke="#222e19" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
          <MossyGround dark="#262e19" mid="#3d5228" light="#68803c" />
        </g>
      );

    case 'blue-dragon':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f2547" />
              <stop offset="55%" stopColor="#1f538a" />
              <stop offset="100%" stopColor="#122e4a" />
            </linearGradient>
            <radialGradient id={`${p}-frost`} cx="24%" cy="54%" r="48%">
              <stop offset="0%" stopColor="#b8f4ff" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#3cc0ff" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0f2547" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${p}-scale`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5cc4ff" />
              <stop offset="55%" stopColor="#1d6db8" />
              <stop offset="100%" stopColor="#103666" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-frost)`} />
          {/* Distant snowy crags */}
          <polygon points="-10,130 42,62 94,130" fill="#18385e" />
          <polygon points="120,130 168,54 214,130" fill="#163357" />
          {/* Frost-spark breath */}
          <g className="dw-twinkle">
            <path d="M58 76 Q32 68 8 82 Q30 92 58 84 Z" fill="#a8f0ff" opacity="0.8" />
            <circle cx="22" cy="70" r="3" fill="#fff" />
            <circle cx="38" cy="96" r="2.2" fill="#b8f7ff" />
            <circle cx="14" cy="90" r="2" fill="#fff" />
          </g>
          {/* Majestic sapphire-blue dragon */}
          <g transform="translate(106,86)">
            {/* Great dragon wings */}
            <path d="M0 -8 Q-20 -66 -68 -52 Q-48 -28 -54 -6 Q-28 -18 -8 0 Z" fill="#1d5b9e" stroke="#0d2342" strokeWidth="2.4" />
            <path d="M10 -10 Q48 -72 88 -42 Q64 -20 72 8 Q44 -8 18 6 Z" fill="#256db5" stroke="#0d2342" strokeWidth="2.4" />
            {/* Inner wing glow */}
            <path d="M14 -10 Q46 -56 76 -36 Q56 -16 62 0" fill="#52b8ff" opacity="0.32" />
            {/* Coiled tail */}
            <path d="M16 32 Q62 42 74 14 Q78 2 66 4" stroke={`url(#${p}-scale)`} strokeWidth="14" fill="none" strokeLinecap="round" />
            {/* Body & cream belly plates */}
            <ellipse cx="4" cy="18" rx="34" ry="30" fill={`url(#${p}-scale)`} stroke="#0d2342" strokeWidth="2.6" />
            <path d="M-16 8 Q-4 28 14 40 Q-14 42 -22 22 Z" fill="#bce6ff" opacity="0.78" />
            {/* Proud neck & dragon head */}
            <path d="M-8 0 Q-22 -26 -42 -20 Q-32 4 -12 10 Z" fill={`url(#${p}-scale)`} stroke="#0d2342" strokeWidth="2.4" />
            <ellipse cx="-42" cy="-16" rx="20" ry="13" fill="#3a9ae6" stroke="#0d2342" strokeWidth="2.4" />
            {/* Curved golden-ivory horns */}
            <path d="M-30 -26 Q-14 -48 -6 -40" stroke="#e8f7ff" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M-40 -26 Q-28 -50 -20 -44" stroke="#b8e4ff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {/* Fierce golden eye */}
            <ellipse cx="-42" cy="-18" rx="4.5" ry="3.2" fill="#ffe866" stroke="#0d2342" strokeWidth="1" />
            <line x1="-42" y1="-21" x2="-42" y2="-15" stroke="#101824" strokeWidth="1.6" />
          </g>
          {/* Mossy cliff perch */}
          <path d="M-8 122 Q86 112 208 128 L208 164 L-8 164 Z" fill="#1e3d4f" stroke="#0e2230" strokeWidth="2" />
          <path d="M12 126 Q72 118 142 128" stroke="#47877a" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          <Fireflies color="#9ef0ff" count={6} />
        </g>
      );

    case 'orange-dragon':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#421810" />
              <stop offset="50%" stopColor="#9c3c16" />
              <stop offset="100%" stopColor="#2e2414" />
            </linearGradient>
            <radialGradient id={`${p}-fire`} cx="26%" cy="46%" r="52%">
              <stop offset="0%" stopColor="#ffe86b" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#ff7b1a" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#421810" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${p}-body`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffab3b" />
              <stop offset="55%" stopColor="#e05819" />
              <stop offset="100%" stopColor="#85220e" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-fire)`} />
          {/* Forest canopy silhouette */}
          <path d="M-8 134 Q36 108 78 124 Q124 102 164 122 Q188 112 208 126 L208 164 L-8 164 Z" fill="#212d1a" />
          {/* Roaring golden flame plume */}
          <g className="dw-twinkle">
            <path d="M56 76 Q26 52 4 70 Q24 88 56 84 Z" fill="#ff7315" opacity="0.85" />
            <path d="M54 78 Q32 62 16 74 Q32 82 54 82 Z" fill="#ffe866" />
          </g>
          {/* Magnificent fiery-orange dragon */}
          <g transform="translate(106,86)">
            {/* Great spread amber wings */}
            <path d="M-4 -8 Q-28 -72 -78 -48 Q-54 -24 -62 4 Q-32 -12 -6 4 Z" fill="#b83812" stroke="#3d1006" strokeWidth="2.4" />
            <path d="M12 -10 Q54 -76 92 -42 Q66 -18 76 12 Q46 -6 18 6 Z" fill="#d94e18" stroke="#3d1006" strokeWidth="2.4" />
            <path d="M16 -10 Q48 -58 80 -34 Q58 -14 66 2" fill="#ffc44d" opacity="0.38" />
            {/* Flame-tipped tail */}
            <path d="M18 32 Q66 42 78 10" stroke={`url(#${p}-body)`} strokeWidth="15" fill="none" strokeLinecap="round" />
            <path d="M78 14 Q90 2 80 -10 Q72 2 78 14 Z" fill="#ffcf40" stroke="#9c2408" strokeWidth="1.2" />
            {/* Body & golden belly plates */}
            <ellipse cx="4" cy="18" rx="36" ry="32" fill={`url(#${p}-body)`} stroke="#3d1006" strokeWidth="2.6" />
            <path d="M-16 6 Q-4 28 16 42 Q-14 44 -24 22 Z" fill="#ffe38a" opacity="0.88" />
            {/* Neck & fierce head */}
            <path d="M-10 0 Q-24 -26 -46 -20 Q-34 6 -12 10 Z" fill={`url(#${p}-body)`} stroke="#3d1006" strokeWidth="2.4" />
            <ellipse cx="-44" cy="-16" rx="21" ry="14" fill="#ff7f24" stroke="#3d1006" strokeWidth="2.4" />
            {/* Crown horns */}
            <path d="M-32 -26 Q-14 -50 -4 -42" stroke="#ffe085" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M-42 -26 Q-30 -52 -20 -46" stroke="#ffbd59" strokeWidth="3.8" fill="none" strokeLinecap="round" />
            {/* Glowing eye */}
            <ellipse cx="-44" cy="-18" rx="4.8" ry="3.4" fill="#fff7a8" stroke="#3d1006" strokeWidth="1" />
            <line x1="-44" y1="-21" x2="-44" y2="-15" stroke="#240b03" strokeWidth="1.8" />
          </g>
          <Fireflies color="#ffd452" count={7} />
        </g>
      );

    default:
      return (
        <g>
          <rect width="200" height="160" fill="#2d5a3d" />
          <MossyGround />
        </g>
      );
  }
}
