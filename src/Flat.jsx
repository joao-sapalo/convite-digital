// Versões planas dos símbolos, para as aplicações (convite, ícone, site)
const rose = (() => {
  const p = [];
  for (let i = 0; i <= 360; i += 2) {
    const t = (i / 180) * Math.PI, r = 64 * Math.cos(2 * t);
    p.push(`${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`);
  }
  return 'M' + p.join(' L') + ' Z';
})();

export default function Flat({ id, size = 64, fg, accent, bg }) {
  const s = { width: size, height: size, display: 'block', flex: 'none' };
  if (id === 'lusona') return (
    <svg viewBox="0 0 200 200" style={s} aria-hidden="true">
      <circle cx="100" cy="100" r="86" fill="none" stroke={fg} strokeWidth="10" />
      <path d={rose} fill="none" stroke={fg} strokeWidth="10" strokeLinejoin="round" />
      <circle cx="141" cy="59" r="10" fill={fg} /><circle cx="59" cy="59" r="10" fill={fg} />
      <circle cx="141" cy="141" r="10" fill={fg} /><circle cx="59" cy="141" r="10" fill={accent} />
    </svg>
  );
  if (id === 'brasa') return (
    <svg viewBox="0 0 200 200" style={s} aria-hidden="true">
      <path d="M100 16 C113 52 152 72 158 118 C164 162 135 190 100 190 C65 190 36 162 42 118 C45 95 59 80 70 62 C72 84 80 97 91 104 C86 72 90 42 100 16 Z" fill={accent} />
      <path d="M74 170 L100 108 L126 170 M85 148 H115" fill="none" stroke={bg} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (id === 'campanula') return (
    <svg viewBox="0 0 200 200" style={s} aria-hidden="true">
      <rect x="22" y="146" width="156" height="11" rx="5.5" fill={accent} />
      <path d="M36 138 A64 64 0 0 1 164 138 Z" fill={accent} />
      <rect x="96" y="66" width="8" height="10" fill={accent} /><circle cx="100" cy="62" r="10" fill={accent} />
      <text x="100" y="128" textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight="800" fontSize="26" letterSpacing="3" fill={bg}>ABT</text>
    </svg>
  );
  return (
    <svg viewBox="0 0 200 200" style={s} aria-hidden="true">
      <circle cx="100" cy="100" r="94" fill={accent} />
      <circle cx="100" cy="100" r="82" fill="none" stroke={fg} strokeWidth="3" />
      <circle cx="100" cy="100" r="56" fill="none" stroke={fg} strokeWidth="3" />
      <g transform="rotate(40 100 100)" fill="none" stroke={fg} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M91 66 V80 Q91 88 100 88 Q109 88 109 80 V66 M100 66 V82 M100 88 V134" />
      </g>
      <g transform="rotate(-40 100 100)"><path d="M100 64 C109 70 110 92 104 98 L104 134 Q100 137 96 134 L96 64 Z" fill={fg} /></g>
    </svg>
  );
}
