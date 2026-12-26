import React from 'react';

export function renderEnhancementOrEventArt(templateId: string, p: string): React.ReactNode {
  switch (templateId) {
    case 'silver-sword':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#261b47" />
              <stop offset="55%" stopColor="#463270" />
              <stop offset="100%" stopColor="#1e382d" />
            </linearGradient>
            <linearGradient id={`${p}-blade`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#c4d6e8" />
              <stop offset="100%" stopColor="#6c8299" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <polygon points="75,0 132,0 154,160 54,160" fill="#fff0b8" opacity="0.18" />
          {/* Mossy stone */}
          <path d="M40 138 Q56 96 100 94 Q146 96 162 138 Z" fill="#5e686b" stroke="#24292e" strokeWidth="2.4" />
          <path d="M54 118 Q100 100 148 118" stroke="#4f8c54" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
          {/* Gleaming silver longsword */}
          <g transform="translate(100,72) rotate(-14)">
            <circle cx="0" cy="-24" r="34" fill="#d9f2ff" opacity="0.22" />
            <polygon points="-7,48 7,48 5,-32 0,-52 -5,-32" fill={`url(#${p}-blade)`} stroke="#23303d" strokeWidth="2" />
            <line x1="0" y1="-44" x2="0" y2="44" stroke="#ffffff" strokeWidth="1.8" opacity="0.8" />
            {/* Ornate crossguard */}
            <path d="M-28 46 Q0 36 28 46 L24 54 Q0 46 -24 54 Z" fill="#e8ba4f" stroke="#4f330b" strokeWidth="2" />
            {/* Hilt & emerald pommel */}
            <rect x="-5" y="52" width="10" height="22" rx="3" fill="#4f2d1e" stroke="#21120a" strokeWidth="1.6" />
            <circle cx="0" cy="78" r="8" fill="#32b86d" stroke="#134227" strokeWidth="2" />
            <circle cx="-2" cy="76" r="2.5" fill="#baffd4" />
          </g>
          {/* Sparkles */}
          <path d="M58 46 l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff5b8" className="dw-twinkle" />
          <path d="M144 38 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#d4f4ff" className="dw-twinkle" />
        </g>
      );

    case 'bucket-of-spinach':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e1f4d" />
              <stop offset="60%" stopColor="#4f3478" />
              <stop offset="100%" stopColor="#1e3c28" />
            </linearGradient>
            <radialGradient id={`${p}-glow`} cx="50%" cy="48%" r="44%">
              <stop offset="0%" stopColor="#9eff75" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#2e1f4d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-glow)`} />
          {/* Overflowing glowing spinach leaves */}
          <g transform="translate(100,82)">
            {[
              [-28, -28, -32, '#4bc44f'],
              [26, -30, 34, '#3da841'],
              [0, -40, 0, '#6be05c'],
              [-14, -22, -16, '#5cd154'],
              [14, -20, 18, '#52c44b'],
            ].map(([x, y, rot, col], i) => (
              <ellipse
                key={i}
                cx={x as number}
                cy={y as number}
                rx="19"
                ry="26"
                fill={col as string}
                stroke="#18471c"
                strokeWidth="2.2"
                transform={`rotate(${rot} ${x} ${y})`}
              />
            ))}
            {/* Wooden bucket */}
            <path d="M-40 -10 L-32 48 Q0 58 32 48 L40 -10 Z" fill="#8f5b34" stroke="#301c0e" strokeWidth="2.6" />
            <ellipse cx="0" cy="-10" rx="40" ry="11" fill="#4f311c" stroke="#301c0e" strokeWidth="2" />
            <line x1="-18" y1="0" x2="-14" y2="52" stroke="#523118" strokeWidth="2" />
            <line x1="18" y1="0" x2="14" y2="52" stroke="#523118" strokeWidth="2" />
            {/* Iron hoops */}
            <path d="M-38 8 Q0 18 38 8" stroke="#6c7882" strokeWidth="5" fill="none" />
            <path d="M-34 34 Q0 44 34 34" stroke="#6c7882" strokeWidth="5" fill="none" />
            {/* Power sparkles */}
            <path d="M-46 -42 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e0ff99" />
            <path d="M46 -26 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e0ff99" />
          </g>
        </g>
      );

    case 'ghost-disguise':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1c3b" />
              <stop offset="60%" stopColor="#3c346b" />
              <stop offset="100%" stopColor="#1d2f30" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <circle cx="100" cy="76" r="56" fill="#d9e8ff" opacity="0.16" />
          {/* Playful floating ghost sheet */}
          <g transform="translate(100,82)">
            <path
              d="M-36 46 Q-46 6 -34 -34 Q-22 -60 0 -60 Q22 -60 34 -34 Q46 6 36 46 Q24 34 12 48 Q0 34 -12 48 Q-24 34 -36 46 Z"
              fill="#f5f8ff"
              stroke="#5c688a"
              strokeWidth="2.4"
            />
            <path d="M-18 -46 Q-26 -10 -18 28" stroke="#c9d6f0" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
            {/* Cute cutout eyeholes */}
            <ellipse cx="-13" cy="-22" rx="7" ry="10" fill="#1b1c36" />
            <ellipse cx="13" cy="-22" rx="7" ry="10" fill="#1b1c36" />
            <ellipse cx="-11" cy="-24" rx="2.2" ry="3" fill="#ffe878" opacity="0.85" />
            <ellipse cx="15" cy="-24" rx="2.2" ry="3" fill="#ffe878" opacity="0.85" />
            <ellipse cx="0" cy="-2" rx="5" ry="6" fill="#2c2d4a" />
          </g>
          <path d="M44 48 l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#e8efff" />
          <path d="M158 62 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e8efff" />
        </g>
      );

    case 'magical-unicorn':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#352059" />
              <stop offset="55%" stopColor="#7248a8" />
              <stop offset="100%" stopColor="#2c5942" />
            </linearGradient>
            <radialGradient id={`${p}-aura`} cx="50%" cy="42%" r="48%">
              <stop offset="0%" stopColor="#fff7d1" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#7248a8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-aura)`} />
          {/* Radiant white unicorn head & flowing rainbow-gold mane */}
          <g transform="translate(102,88)">
            {/* Flowing mane */}
            <path d="M10 -34 Q54 -36 52 12 Q46 42 22 46 Q24 14 2 -14 Z" fill="#e08ee8" stroke="#47214d" strokeWidth="2" />
            <path d="M16 -22 Q44 -14 38 22" stroke="#ffd86b" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.85" />
            <path d="M12 -10 Q32 4 28 32" stroke="#75e3ff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
            {/* Neck & head */}
            <path d="M-12 52 Q-20 8 -8 -28 Q16 -38 28 -14 Q28 24 30 52 Z" fill="#fffdf7" stroke="#4f3e5e" strokeWidth="2.4" />
            <path d="M-4 -30 Q-38 -20 -52 6 Q-44 20 -26 14 L8 0 Z" fill="#fffdf7" stroke="#4f3e5e" strokeWidth="2.4" />
            {/* Pearlescent spiral horn */}
            <polygon points="-14,-28 -44,-66 -2,-20" fill="#ffe999" stroke="#855f1e" strokeWidth="1.8" />
            <line x1="-22" y1="-34" x2="-15" y2="-40" stroke="#c9952a" strokeWidth="1.5" />
            <line x1="-30" y1="-44" x2="-24" y2="-50" stroke="#c9952a" strokeWidth="1.5" />
            {/* Gentle eye & ear */}
            <ellipse cx="-12" cy="-6" rx="4.5" ry="5.5" fill="#2e2140" />
            <circle cx="-13.5" cy="-7.5" r="1.8" fill="#fff" />
            <path d="M-2 -32 L8 -48 L12 -26 Z" fill="#fffdf7" stroke="#4f3e5e" strokeWidth="2" />
            <circle cx="-42" cy="8" r="2.2" fill="#8f78a3" />
          </g>
          <path d="M38 40 l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff6b8" className="dw-twinkle" />
          <path d="M162 46 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#c7f4ff" className="dw-twinkle" />
        </g>
      );

    case 'charmed-cloak':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#281e4a" />
              <stop offset="60%" stopColor="#463375" />
              <stop offset="100%" stopColor="#1e3d31" />
            </linearGradient>
            <linearGradient id={`${p}-cloak`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#329c66" />
              <stop offset="100%" stopColor="#194d35" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <circle cx="100" cy="80" r="56" fill="#f7d674" opacity="0.16" />
          {/* Flowing emerald & gold star-trimmed cloak */}
          <g transform="translate(100,82)">
            <path
              d="M0 -52 Q-26 -50 -24 -24 L-52 54 Q0 68 52 54 L24 -24 Q26 -50 0 -52 Z"
              fill={`url(#${p}-cloak)`}
              stroke="#123022"
              strokeWidth="2.6"
            />
            {/* Inner golden lining */}
            <path d="M-8 -20 L-22 52 Q0 58 22 52 L8 -20 Z" fill="#f2cf72" opacity="0.88" />
            {/* Hood opening */}
            <ellipse cx="0" cy="-34" rx="14" ry="15" fill="#172420" stroke="#e8c154" strokeWidth="2.5" />
            {/* Gold star clasp */}
            <path d="M0 -18 l3 7 7 2-5 5 1 7-6-4-6 4 1-7-5-5 7-2z" fill="#ffe47a" stroke="#6b480c" strokeWidth="1" />
            {/* Tiny embroidered stars */}
            <circle cx="-26" cy="20" r="2.2" fill="#ffe899" />
            <circle cx="28" cy="14" r="2.6" fill="#ffe899" />
            <circle cx="-32" cy="40" r="1.8" fill="#ffe899" />
            <circle cx="34" cy="36" r="2" fill="#ffe899" />
          </g>
        </g>
      );

    case 'cloak-of-darkness':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120c24" />
              <stop offset="60%" stopColor="#2e1c54" />
              <stop offset="100%" stopColor="#0f1024" />
            </linearGradient>
            <radialGradient id={`${p}-neb`} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#b075ff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#120c24" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-neb)`} />
          <g transform="translate(100,82)">
            <path
              d="M0 -54 Q-32 -48 -28 -22 L-58 54 Q-20 46 0 60 Q20 46 58 54 L28 -22 Q32 -48 0 -54 Z"
              fill="#19132e"
              stroke="#9e72f0"
              strokeWidth="2.4"
            />
            <ellipse cx="0" cy="-32" rx="15" ry="17" fill="#090714" stroke="#7e55d4" strokeWidth="2" />
            {/* Stardust swirls */}
            <circle cx="-22" cy="12" r="2.2" fill="#e8d9ff" />
            <circle cx="24" cy="24" r="2.6" fill="#ffd978" />
            <circle cx="-36" cy="36" r="1.8" fill="#c7b0ff" />
            <circle cx="14" cy="-6" r="1.8" fill="#e8d9ff" />
            <path d="M-24 44 Q0 16 24 38" stroke="#8558d9" strokeWidth="2" fill="none" opacity="0.7" />
            {/* Glowing eyes inside hood */}
            <circle cx="-5" cy="-32" r="2.2" fill="#d9b3ff" />
            <circle cx="5" cy="-32" r="2.2" fill="#d9b3ff" />
          </g>
        </g>
      );

    case 'friendly-bunny':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3e2a63" />
              <stop offset="55%" stopColor="#6c4d96" />
              <stop offset="100%" stopColor="#2e6b3f" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <circle cx="100" cy="82" r="52" fill="#fff6d4" opacity="0.22" />
          {/* Clover bed */}
          <path d="M-8 124 Q100 108 208 124 L208 164 L-8 164 Z" fill="#357a44" />
          <g transform="translate(100,90)">
            {/* Long fluffy ears */}
            <ellipse cx="-14" cy="-42" rx="10" ry="26" fill="#f7efe0" stroke="#4f3e2e" strokeWidth="2.2" transform="rotate(-10 -14 -42)" />
            <ellipse cx="14" cy="-42" rx="10" ry="26" fill="#f7efe0" stroke="#4f3e2e" strokeWidth="2.2" transform="rotate(12 14 -42)" />
            <ellipse cx="-14" cy="-42" rx="5" ry="18" fill="#f2b6bd" transform="rotate(-10 -14 -42)" />
            <ellipse cx="14" cy="-42" rx="5" ry="18" fill="#f2b6bd" transform="rotate(12 14 -42)" />
            {/* Tiny green leaf bow */}
            <ellipse cx="-8" cy="-19" rx="8" ry="4.5" fill="#46ab59" stroke="#1b4d24" strokeWidth="1.2" transform="rotate(-24 -8 -19)" />
            <ellipse cx="8" cy="-19" rx="8" ry="4.5" fill="#46ab59" stroke="#1b4d24" strokeWidth="1.2" transform="rotate(24 8 -19)" />
            <circle cx="0" cy="-18" r="3" fill="#ffe478" />
            {/* Plump body */}
            <ellipse cx="0" cy="28" rx="30" ry="26" fill="#f7efe0" stroke="#4f3e2e" strokeWidth="2.2" />
            <ellipse cx="0" cy="0" rx="26" ry="22" fill="#f7efe0" stroke="#4f3e2e" strokeWidth="2.2" />
            {/* Cute eyes & pink nose */}
            <circle cx="-10" cy="-2" r="4" fill="#2e211b" />
            <circle cx="10" cy="-2" r="4" fill="#2e211b" />
            <circle cx="-11.5" cy="-3.5" r="1.5" fill="#fff" />
            <circle cx="8.5" cy="-3.5" r="1.5" fill="#fff" />
            <ellipse cx="0" cy="6" rx="4.5" ry="3" fill="#f291a0" />
            <path d="M-5 12 Q0 16 5 12" stroke="#4f3e2e" strokeWidth="1.5" fill="none" />
          </g>
        </g>
      );

    case 'lightning-bolt':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b1440" />
              <stop offset="55%" stopColor="#3c2678" />
              <stop offset="100%" stopColor="#192847" />
            </linearGradient>
            <radialGradient id={`${p}-orb`} cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#fff7a8" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#52dcff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1b1440" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          <rect width="200" height="160" fill={`url(#${p}-orb)`} />
          <circle cx="100" cy="80" r="44" fill="#7be9ff" opacity="0.18" stroke="#c9f7ff" strokeWidth="2" />
          {/* Crackling arcane bolt */}
          <polygon
            points="114,16 66,84 98,84 82,146 138,70 104,70"
            fill="#ffe852"
            stroke="#fffbe0"
            strokeWidth="2.5"
            className="dw-twinkle"
          />
          <path d="M62 46 L46 34 M140 108 L158 120 M144 48 L160 36" stroke="#85f0ff" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'sunny-day':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffd559" />
              <stop offset="50%" stopColor="#ffae42" />
              <stop offset="100%" stopColor="#468c48" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          {/* Glorious sunbeams */}
          <circle cx="100" cy="46" r="42" fill="#fff7b8" opacity="0.88" />
          <circle cx="100" cy="46" r="28" fill="#ffffff" opacity="0.92" />
          <polygon points="88,46 10,160 64,160" fill="#fff6b8" opacity="0.28" />
          <polygon points="112,46 190,160 136,160" fill="#fff6b8" opacity="0.28" />
          {/* Meadow & wildflowers */}
          <path d="M-8 124 Q55 104 115 118 T208 112 L208 164 L-8 164 Z" fill="#3a8a3e" />
          <path d="M-8 136 Q70 120 140 134 T208 128 L208 164 L-8 164 Z" fill="#52ad47" />
          {[
            [36, 126, '#fff275'],
            [68, 136, '#ff8598'],
            [118, 128, '#ffffff'],
            [156, 138, '#ffd452'],
            [178, 122, '#ff8598'],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r="5.5" fill={c as string} />
          ))}
          {/* Two little butterflies */}
          <path d="M62 72 Q54 62 60 58 Q68 62 62 72 Q70 64 76 68 Q72 78 62 72" fill="#ff9e42" />
          <path d="M140 82 Q132 72 138 68 Q146 72 140 82 Q148 74 154 78 Q150 88 140 82" fill="#85e0ff" />
        </g>
      );

    case 'thunder-storm':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1836" />
              <stop offset="55%" stopColor="#4c3563" />
              <stop offset="100%" stopColor="#1c2a24" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          {/* Dark swirling storm clouds */}
          <ellipse cx="64" cy="34" rx="54" ry="26" fill="#2b2640" />
          <ellipse cx="138" cy="30" rx="56" ry="28" fill="#241f38" />
          <ellipse cx="100" cy="42" rx="46" ry="20" fill="#3a3254" />
          {/* Forked lightning bolt */}
          <polygon points="108,42 78,94 100,94 88,142 128,82 106,82" fill="#ffe966" stroke="#ffffff" strokeWidth="1.5" />
          {/* Rain streaks */}
          <g stroke="#a6c4e8" strokeWidth="1.5" opacity="0.55" strokeLinecap="round">
            <line x1="28" y1="64" x2="18" y2="96" />
            <line x1="56" y1="78" x2="46" y2="110" />
            <line x1="146" y1="64" x2="136" y2="96" />
            <line x1="176" y1="74" x2="166" y2="106" />
          </g>
          {/* Pines silhouette */}
          <polygon points="24,160 44,104 64,160" fill="#182920" />
          <polygon points="136,160 158,98 180,160" fill="#182920" />
        </g>
      );

    case 'wind-storm':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#355863" />
              <stop offset="55%" stopColor="#6c8d8a" />
              <stop offset="100%" stopColor="#4f432c" />
            </linearGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          {/* Swirling magical wind ribbons */}
          <g stroke="#e8f7f5" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.78">
            <path d="M-10 46 Q60 18 118 48 T188 30" />
            <path d="M-6 82 Q70 54 128 84 T210 66" strokeWidth="3.2" />
            <path d="M10 118 Q84 96 144 120 T208 106" strokeWidth="2.8" />
          </g>
          {/* Bending pine tree */}
          <path d="M40 160 Q58 104 92 64" stroke="#3b2b1e" strokeWidth="9" fill="none" strokeLinecap="round" />
          <ellipse cx="96" cy="54" rx="28" ry="18" fill="#2e5c3e" transform="rotate(24 96 54)" />
          {/* Swirling autumn leaves */}
          {[
            [62, 38, '#d96b27', -28],
            [132, 62, '#e8a430', 34],
            [164, 42, '#c94324', -16],
            [102, 104, '#e8b63a', 42],
            [154, 114, '#d96b27', -32],
          ].map(([x, y, c, r], i) => (
            <ellipse key={i} cx={x as number} cy={y as number} rx="9" ry="4.5" fill={c as string} transform={`rotate(${r} ${x} ${y})`} />
          ))}
        </g>
      );

    case 'quicksand':
      return (
        <g>
          <defs>
            <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b4423" />
              <stop offset="50%" stopColor="#9c6a32" />
              <stop offset="100%" stopColor="#4f3319" />
            </linearGradient>
            <radialGradient id={`${p}-pit`} cx="50%" cy="54%" r="48%">
              <stop offset="0%" stopColor="#3d240f" />
              <stop offset="45%" stopColor="#8c5f2c" />
              <stop offset="100%" stopColor="#d9aa62" />
            </radialGradient>
          </defs>
          <rect width="200" height="160" fill={`url(#${p}-bg)`} />
          {/* Swirling golden-mud quicksand pit */}
          <ellipse cx="100" cy="96" rx="86" ry="46" fill={`url(#${p}-pit)`} stroke="#4a2c12" strokeWidth="3" />
          <ellipse cx="100" cy="96" rx="64" ry="32" fill="none" stroke="#f0c878" strokeWidth="3" strokeDasharray="24 14" opacity="0.65" />
          <ellipse cx="100" cy="96" rx="42" ry="20" fill="none" stroke="#3a210d" strokeWidth="3" strokeDasharray="18 10" opacity="0.7" />
          <ellipse cx="100" cy="96" rx="20" ry="9" fill="#2e1909" />
          {/* Popping mud bubbles */}
          <circle cx="52" cy="84" r="6" fill="#e0b26c" stroke="#5c3a16" strokeWidth="1.6" />
          <circle cx="144" cy="108" r="7.5" fill="#d9a65e" stroke="#5c3a16" strokeWidth="1.6" />
          <circle cx="132" cy="74" r="4.5" fill="#f0c878" stroke="#5c3a16" strokeWidth="1.2" />
          {/* Twisted framing roots */}
          <path d="M-8 14 Q28 48 16 86" stroke="#3b2615" strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d="M208 18 Q174 52 184 88" stroke="#3b2615" strokeWidth="12" fill="none" strokeLinecap="round" />
        </g>
      );

    default:
      return null;
  }
}
