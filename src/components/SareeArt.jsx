// Decorative SVG stand-in for product photos. Swap for <img src={product.image}/> once you have real images.
export default function SareeArt({ p, alt = false, eager = false }) {
  if (p.image) {
    const src = alt && p.altImage ? p.altImage : p.image;
    return (
      <img key={src} className="saree-art photo" src={src} alt={p.colourLabel ? `${p.name} – ${p.colourLabel}` : p.name}
        width="720" height="960" loading={eager ? 'eager' : 'lazy'} decoding="async"
        ref={(el) => { if (el?.complete) el.classList.add('loaded'); }}
        onLoad={(e) => e.currentTarget.classList.add('loaded')} />
    );
  }
  const id = `pat-${p.id}-${alt ? 'b' : 'a'}`;
  const motifs = [
    <circle cx="10" cy="10" r="2.4" fill={p.border} opacity=".75" />,
    <path d="M10 4 L13 10 L10 16 L7 10 Z" fill={p.border} opacity=".7" />,
    <path d="M4 10 Q10 2 16 10 Q10 18 4 10Z" fill="none" stroke={p.border} strokeWidth="1.2" opacity=".8" />,
    <g fill={p.border} opacity=".7"><circle cx="10" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="14" cy="12" r="1.6"/></g>,
  ];
  return (
    <svg viewBox="0 0 300 380" className="saree-art" role="img" aria-label={p.name} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">{motifs[p.pattern]}</pattern>
        <linearGradient id={`${id}-g`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={p.base} />
          <stop offset="1" stopColor={p.base} stopOpacity=".78" />
        </linearGradient>
      </defs>
      <rect width="300" height="380" fill="#f6efe4" />
      {alt ? (
        <g>
          <rect x="30" y="20" width="240" height="340" fill={`url(#${id}-g)`} />
          <rect x="30" y="20" width="240" height="340" fill={`url(#${id})`} />
          <rect x="30" y="300" width="240" height="60" fill={p.border} />
          <rect x="30" y="306" width="240" height="48" fill={`url(#${id})`} opacity=".5" />
        </g>
      ) : (
        <g>
          <path d="M70 30 Q150 0 230 30 L260 370 L40 370 Z" fill={`url(#${id}-g)`} />
          <path d="M70 30 Q150 0 230 30 L260 370 L40 370 Z" fill={`url(#${id})`} />
          <path d="M150 15 Q200 140 120 210 Q70 260 95 370 L135 370 Q115 270 160 225 Q235 150 175 18 Z" fill={p.border} opacity=".92" />
          <path d="M40 340 L260 340 L262 370 L38 370 Z" fill={p.border} />
          {[...Array(9)].map((_, i) => <line key={i} x1={48 + i * 24} y1="370" x2={48 + i * 24} y2="378" stroke={p.border} strokeWidth="2" />)}
        </g>
      )}
    </svg>
  );
}
