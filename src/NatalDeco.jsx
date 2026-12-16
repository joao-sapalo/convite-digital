// Decorações de Natal do convite, desenhadas em SVG com as cores da casa (laranja, creme, dourado).

/** Árvore de Natal feita de luzes, com a estrela no topo. */
export function Arvore({ className = '' }) {
  const rows = 7;
  const bulbs = [];
  for (let r = 0; r < rows; r++) {
    const y = 34 + r * 17, half = 8 + r * 7.2, n = 3 + r;
    for (let k = 0; k < n; k++) {
      const t = n === 1 ? 0.5 : k / (n - 1);
      bulbs.push({ x: 60 - half + t * half * 2, y: y + Math.sin(t * Math.PI) * 5, c: (r + k) % 3, d: ((r * 3 + k) % 7) * 0.22 });
    }
  }
  const garlands = Array.from({ length: rows }, (_, r) => {
    const y = 34 + r * 17, half = 8 + r * 7.2;
    return `M${60 - half} ${y} Q60 ${y + 10} ${60 + half} ${y}`;
  });
  return (
    <svg className={`arvore ${className}`} viewBox="0 0 120 170" aria-hidden="true">
      <defs>
        <radialGradient id="ar-glow"><stop offset="0" stopColor="#FFD873" stopOpacity=".55" /><stop offset="1" stopColor="#FFD873" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M60 22 L10 150 H110 Z" fill="rgba(31,58,43,.55)" stroke="rgba(255,243,220,.25)" strokeWidth=".8" />
      <path d="M60 22 L10 150 H110 Z" fill="none" stroke="rgba(255,243,220,.12)" strokeWidth="6" strokeLinejoin="round" />
      {garlands.map((d, i) => <path key={i} d={d} fill="none" stroke="rgba(255,243,220,.4)" strokeWidth=".7" />)}
      <rect x="53" y="150" width="14" height="14" rx="2" fill="#5A3417" />
      {bulbs.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="2.6" className={`bulb b${b.c}`} style={{ animationDelay: `${b.d}s` }} />)}
      <circle cx="60" cy="18" r="22" fill="url(#ar-glow)" className="ar-halo" />
      <path className="ar-star" d="M60 6l3.4 7.2 7.8.9-5.8 5.3 1.6 7.7L60 23.2l-7 3.9 1.6-7.7-5.8-5.3 7.8-.9z" fill="#FFD873" />
    </svg>
  );
}

/** Gorro de Natal laranja com pelo creme. */
export function Gorro({ className = '' }) {
  return (
    <svg className={`gorro ${className}`} viewBox="0 0 64 52" aria-hidden="true">
      <path d="M8 38 C12 18 26 6 42 8 C52 9 58 16 60 26 C54 20 48 18 44 20 C46 26 48 32 50 38 Z" fill="#F7801E" />
      <path d="M44 20 C48 18 54 20 60 26" fill="none" stroke="#C9601A" strokeWidth="1.2" />
      <path d="M14 28 C20 18 30 12 40 12" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round" />
      <rect x="4" y="36" width="50" height="11" rx="5.5" fill="#FFF3DC" />
      <circle cx="59" cy="28" r="5.5" fill="#FFF3DC" />
    </svg>
  );
}

/** Bolas de Natal penduradas, a balançar. */
export function Bolas({ className = '', items = [[18, 54, '#F7801E'], [44, 84, '#FFD873'], [70, 40, '#FFF3DC']] }) {
  return (
    <div className={`bolas ${className}`} aria-hidden="true">
      {items.map(([x, len, col], i) => (
        <span key={i} className="bola" style={{ left: `${x}%`, '--len': `${len}px`, '--col': col, animationDelay: `${i * -0.9}s` }}>
          <svg viewBox="0 0 40 48">
            <rect x="15" y="2" width="10" height="7" rx="1.5" fill="#C9973F" />
            <circle cx="20" cy="28" r="17" fill="var(--col)" />
            <path d="M5 26 Q20 33 35 26" fill="none" stroke="rgba(23,23,23,.25)" strokeWidth="2" />
            <ellipse cx="13" cy="21" rx="4" ry="6" fill="rgba(255,255,255,.45)" transform="rotate(30 13 21)" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Presentes empilhados. */
export function Presentes({ className = '' }) {
  return (
    <svg className={`presentes ${className}`} viewBox="0 0 120 70" aria-hidden="true">
      <g className="pr-a">
        <rect x="6" y="28" width="44" height="40" rx="3" fill="#F7801E" />
        <rect x="24" y="28" width="8" height="40" fill="#FFF3DC" />
        <rect x="2" y="22" width="52" height="10" rx="2" fill="#E06F12" />
        <path d="M28 22 C18 8 8 14 18 22 M28 22 C38 8 48 14 38 22" fill="none" stroke="#FFF3DC" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="pr-b">
        <rect x="58" y="40" width="34" height="28" rx="3" fill="#FFF3DC" />
        <rect x="71" y="40" width="7" height="28" fill="#F7801E" />
        <rect x="55" y="34" width="40" height="9" rx="2" fill="#F1E2C4" />
        <path d="M74.5 34 C67 24 60 28 68 34 M74.5 34 C82 24 89 28 81 34" fill="none" stroke="#F7801E" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <g className="pr-c">
        <rect x="96" y="50" width="22" height="18" rx="2" fill="#FFD873" />
        <rect x="104" y="50" width="5" height="18" fill="#171717" opacity=".6" />
        <rect x="94" y="46" width="26" height="6" rx="1.5" fill="#F0C65A" />
      </g>
    </svg>
  );
}

/** Ramo de azevinho. */
export function Azevinho({ className = '' }) {
  return (
    <svg className={`azevinho ${className}`} viewBox="0 0 60 40" aria-hidden="true">
      <path d="M30 22 C22 8 8 10 4 16 C10 16 10 22 6 26 C14 24 22 28 30 22Z" fill="#2E5A3F" />
      <path d="M30 22 C38 8 52 10 56 16 C50 16 50 22 54 26 C46 24 38 28 30 22Z" fill="#3A6E4E" />
      <circle cx="27" cy="24" r="4" fill="#F7801E" /><circle cx="34" cy="25" r="4" fill="#E06F12" /><circle cx="30" cy="30" r="4" fill="#F7801E" />
    </svg>
  );
}

/** Fio de luzes. */
export function Luzes({ className = '', n = 16 }) {
  const y = (X) => 14 + 16 * Math.abs(Math.sin((X / 400) * Math.PI * 2.5));
  const d = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${i * 5} ${y(i * 5).toFixed(1)}`).join(' ');
  const bulbs = Array.from({ length: n }, (_, i) => 12 + i * (376 / (n - 1)));
  return (
    <svg className={`garland ${className}`} viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="none" stroke="rgba(255,243,220,.35)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {bulbs.map((X, i) => <ellipse key={i} cx={X} cy={y(X) + 4} rx="2.6" ry="3.6" className={`bulb b${i % 3}`} style={{ animationDelay: `${(i % 5) * 0.3}s` }} />)}
    </svg>
  );
}
