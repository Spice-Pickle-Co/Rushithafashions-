import { useId } from 'react';

/**
 * Rushitha Fashions logo — crisp vector, transparent background.
 * variant: "full" (infinity + wordmark + lotus divider + tagline) | "mark" (infinity + lotus only)
 * tone:    "dark" for light backgrounds | "light" for dark backgrounds (footer)
 */
export default function Logo({ variant = 'full', tone = 'dark', tagline = true, className = '', title = 'Rushitha Fashions' }) {
  const uid = useId().replace(/:/g, '');
  const gold = `gold-${uid}`;
  const word = `word-${uid}`;
  const shine = `shine-${uid}`;

  const wordStops = tone === 'light'
    ? [['0%', '#ede0cc'], ['50%', '#ffffff'], ['100%', '#f2c9d5']]
    : [['0%', '#5c3a21'], ['50%', '#7a4a2a'], ['100%', '#5c3a21']];
  const taglineColor = tone === 'light' ? '#e3cfa3' : '#8a6a3a';

  const defs = (
    <defs>
      <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f6e3a1" />
        <stop offset="35%" stopColor="#d4a640" />
        <stop offset="65%" stopColor="#b8862b" />
        <stop offset="100%" stopColor="#f1d78a" />
      </linearGradient>
      <linearGradient id={word} x1="0" y1="0" x2="1" y2="0">
        {wordStops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
      </linearGradient>
      <radialGradient id={shine}>
        <stop offset="0%" stopColor="#fffbe8" stopOpacity="1" />
        <stop offset="100%" stopColor="#fffbe8" stopOpacity="0" />
      </radialGradient>
    </defs>
  );

  // Figure-eight loop centred at (cx, cy)
  const infinity = (cx, cy, w, h) =>
    `M${cx},${cy} C${cx + w * 0.38},${cy - h} ${cx + w},${cy - h} ${cx + w},${cy} ` +
    `C${cx + w},${cy + h} ${cx + w * 0.38},${cy + h} ${cx},${cy} ` +
    `C${cx - w * 0.38},${cy - h} ${cx - w},${cy - h} ${cx - w},${cy} ` +
    `C${cx - w},${cy + h} ${cx - w * 0.38},${cy + h} ${cx},${cy} Z`;

  const lotus = (cx, cy, s = 1) => (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path d="M-26,2 C-18,-6 -9,-4 -4,6 C-12,4 -20,4 -26,2 Z" fill={`url(#${gold})`} />
      <path d="M26,2 C18,-6 9,-4 4,6 C12,4 20,4 26,2 Z" fill={`url(#${gold})`} />
      <path d="M-14,-6 C-8,-8 -3,-2 0,8 C-8,6 -14,2 -14,-6 Z" fill="#a86b3c" />
      <path d="M14,-6 C8,-8 3,-2 0,8 C8,6 14,2 14,-6 Z" fill="#a86b3c" />
      <path d="M0,-16 C-7,-8 -7,2 0,8 C7,2 7,-8 0,-16 Z" fill="#7a4a2a" />
      <circle cx="0" cy="14" r="2.4" fill={`url(#${gold})`} />
    </g>
  );

  if (variant === 'mark') {
    return (
      <svg className={className} viewBox="0 0 120 90" role="img" aria-label={title}>
        <title>{title}</title>
        {defs}
        <path d={infinity(60, 34, 46, 22)} fill="none" stroke={`url(#${gold})`} strokeWidth="7" strokeLinejoin="round" />
        {lotus(60, 70, 0.9)}
      </svg>
    );
  }

  return (
    <svg className={className} viewBox={tagline ? '0 0 640 230' : '0 6 640 186'} role="img" aria-label={title}>
      <title>{title}</title>
      {defs}

      {/* Swashes flowing into the infinity loop */}
      <path d="M110,58 C170,40 230,40 262,58 C270,62 276,64 282,62" fill="none" stroke={`url(#${gold})`} strokeWidth="2" strokeLinecap="round" />
      <path d="M530,58 C470,40 410,40 378,58 C370,62 364,64 358,62" fill="none" stroke={`url(#${gold})`} strokeWidth="2" strokeLinecap="round" />

      {/* Infinity — the endless bond of weave and wearer */}
      <path d={infinity(320, 44, 52, 24)} fill="none" stroke={`url(#${gold})`} strokeWidth="7.5" strokeLinejoin="round" />
      <circle cx="362" cy="25" r="7" fill={`url(#${shine})`} />

      {/* Wordmark */}
      <text x="320" y="142" textAnchor="middle" fill={`url(#${word})`}
        style={{ fontFamily: "'Great Vibes', cursive", fontSize: 76 }}>
        Rushitha Fashions
      </text>

      {/* Lotus divider */}
      <line x1="120" y1="172" x2="276" y2="172" stroke={`url(#${gold})`} strokeWidth="1.6" />
      <line x1="364" y1="172" x2="520" y2="172" stroke={`url(#${gold})`} strokeWidth="1.6" />
      <circle cx="284" cy="172" r="3" fill={`url(#${gold})`} />
      <circle cx="356" cy="172" r="3" fill={`url(#${gold})`} />
      {lotus(320, 170, 1)}

      {tagline && (
        <text x="320" y="214" textAnchor="middle" fill={taglineColor}
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 15, fontWeight: 600, letterSpacing: 7 }}>
          SAREES &amp; BOUTIQUE
        </text>
      )}
    </svg>
  );
}
