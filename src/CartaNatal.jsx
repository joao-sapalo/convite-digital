// Ornamentos da carta de Natal do convite (vermelho, verde-pinho e dourado), desenhados em SVG para ficarem
// nítidos em qualquer ecrã: ramo de pinheiro com laço e bolas, anel de brilhos dourados e selo de lacre dourado.
import { useMemo } from 'react';

// gerador pseudo-aleatório com semente: o desenho é sempre igual entre visitas
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/* Gradientes partilhados (um só <defs> por desenho, com ids próprios) */
function Ouro({ id }) {
  return (
    <>
      <linearGradient id={`${id}-ouro`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFF0C2" /><stop offset=".35" stopColor="#E2B866" /><stop offset=".7" stopColor="#A9792A" /><stop offset="1" stopColor="#F3D58E" />
      </linearGradient>
      <radialGradient id={`${id}-bola-ouro`} cx=".35" cy=".3" r=".75">
        <stop offset="0" stopColor="#FFF4CF" /><stop offset=".35" stopColor="#E0B35C" /><stop offset="1" stopColor="#7A5216" />
      </radialGradient>
      <radialGradient id={`${id}-bola-verm`} cx=".35" cy=".3" r=".75">
        <stop offset="0" stopColor="#FF8C8C" /><stop offset=".35" stopColor="#C8141E" /><stop offset="1" stopColor="#4E040A" />
      </radialGradient>
      <linearGradient id={`${id}-laco`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#D2202A" /><stop offset="1" stopColor="#6B0710" />
      </linearGradient>
    </>
  );
}

/** Ramo de pinheiro em canto, com laço vermelho e bolas. corner: 'tr' (cima-direita) ou 'bl' (baixo-esquerda). */
export function Ramo({ corner = 'tr', className = '', seed = 7 }) {
  const id = `ramo-${corner}-${seed}`;
  const agulhas = useMemo(() => {
    const r = rng(seed);
    const out = [];
    // três galhos que entram pelo canto
    const galhos = [
      [[200, -10], [150, 40], [92, 62]],
      [[210, 30], [170, 70], [128, 118]],
      [[160, -10], [140, 20], [118, 30]],
    ];
    galhos.forEach(([a, b, c], gi) => {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, u = 1 - t;
        const x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0];
        const y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1];
        for (const side of [-1, 1]) {
          const ang = Math.atan2(c[1] - a[1], c[0] - a[0]) + side * (0.9 + r() * 0.5);
          const len = (gi === 2 ? 11 : 16) * (0.55 + 0.45 * u) * (0.8 + r() * 0.4);
          out.push({ x, y, x2: x + Math.cos(ang) * len, y2: y + Math.sin(ang) * len, c: r() < 0.3 ? '#2E6B45' : r() < 0.5 ? '#1B4A30' : '#12351F' });
        }
      }
    });
    return { out, galhos };
  }, [seed]);
  return (
    <svg className={`ramo ramo-${corner} ${className}`} viewBox="0 0 200 160" aria-hidden="true">
      <defs><Ouro id={id} /></defs>
      {agulhas.galhos.map(([a, b, c], i) => <path key={i} d={`M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`} stroke="#3A2414" strokeWidth="2.4" fill="none" strokeLinecap="round" />)}
      {agulhas.out.map((n, i) => <line key={i} x1={n.x} y1={n.y} x2={n.x2} y2={n.y2} stroke={n.c} strokeWidth="1.6" strokeLinecap="round" />)}
      {/* pinhas pequenas e bagas */}
      <ellipse cx="150" cy="96" rx="6" ry="9" fill="#6B4322" transform="rotate(-30 150 96)" />
      <g fill="#C8141E">{[[112, 52], [117, 57], [110, 59], [176, 112], [181, 107]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" />)}</g>
      {/* bolas penduradas */}
      <line x1="120" y1="64" x2="120" y2="96" stroke="#E2B866" strokeWidth=".8" />
      <circle cx="120" cy="106" r="11" fill={`url(#${id}-bola-ouro)`} /><rect x="116" y="92" width="8" height="5" rx="1" fill={`url(#${id}-ouro)`} />
      <line x1="166" y1="86" x2="166" y2="120" stroke="#E2B866" strokeWidth=".8" />
      <circle cx="166" cy="131" r="13" fill={`url(#${id}-bola-verm)`} /><rect x="161.5" y="116" width="9" height="5" rx="1" fill={`url(#${id}-ouro)`} />
      <ellipse cx="162" cy="126" rx="3" ry="2" fill="#fff" opacity=".55" />
      {/* laço vermelho */}
      <g transform="translate(150 50) rotate(-18)">
        <path d="M0 0 C-22 -20 -40 -6 -30 8 C-22 18 -8 8 0 0z" fill={`url(#${id}-laco)`} />
        <path d="M0 0 C22 -20 40 -6 30 8 C22 18 8 8 0 0z" fill={`url(#${id}-laco)`} />
        <path d="M-2 2 C-8 18 -14 30 -20 40 L-12 38 L-8 46 C-2 32 2 18 2 4z" fill="#8E0F17" />
        <path d="M2 2 C8 18 12 28 20 36 L12 36 L10 44 C4 30 0 18 -1 4z" fill="#A3141D" />
        <circle r="6" fill="#B5121B" /><path d="M-3 -2 Q0 -4 3 -2" stroke="#FF9A9A" strokeWidth="1.2" fill="none" opacity=".7" />
      </g>
      {/* estrela de brilho */}
      <path d="M96 22 l2 7 7 2 -7 2 -2 7 -2 -7 -7 -2 7 -2z" fill="#FFF0C2" className="cintila" />
    </svg>
  );
}

/** Anel de brilhos dourados (como uma coroa de luz), com um arco mais forte e estrelas. */
export function Anel({ className = '', relogio = false }) {
  const pts = useMemo(() => {
    const r = rng(11);
    const out = [];
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * Math.PI * 2 + r() * 0.04;
      const forte = a > 3.4 && a < 5.4;                 // arco mais denso em baixo, à esquerda (como uma cauda de cometa)
      if (!forte && r() < 0.35) continue;
      const rad = 92 + (r() - 0.5) * (forte ? 10 : 16);
      out.push({ x: 100 + Math.cos(a) * rad, y: 100 + Math.sin(a) * rad, s: (forte ? 1.1 : 0.6) + r() * 1.2, o: (forte ? 0.75 : 0.35) + r() * 0.25 });
    }
    return out;
  }, []);
  return (
    <svg className={`anel ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <g className="anel-roda">
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.s} fill="#F7DFA0" opacity={p.o} />)}
      </g>
      {relogio && (
        <g className="relogio">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2, big = i % 3 === 0;
            return <line key={i} x1={100 + Math.cos(a) * (big ? 74 : 78)} y1={100 + Math.sin(a) * (big ? 74 : 78)} x2={100 + Math.cos(a) * 84} y2={100 + Math.sin(a) * 84} stroke="#E8ECF5" strokeWidth={big ? 2.4 : 1.2} strokeLinecap="round" opacity={big ? 0.9 : 0.55} />;
          })}
          <line x1="100" y1="100" x2="100" y2="34" stroke="#F7DFA0" strokeWidth="2" strokeLinecap="round" opacity=".35" />
          <line className="ponteiro" x1="100" y1="100" x2="100" y2="24" stroke="#E8ECF5" strokeWidth="1" strokeLinecap="round" opacity=".5" />
          <circle cx="100" cy="100" r="2.5" fill="#F7DFA0" opacity=".5" />
        </g>
      )}
      {[[28, 58], [176, 46], [160, 168]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 7} L${x + 1.6} ${y - 1.6} L${x + 7} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 7} L${x - 1.6} ${y + 1.6} L${x - 7} ${y} L${x - 1.6} ${y - 1.6}z`} fill="#FFF0C2" className="cintila" style={{ animationDelay: `${i * 0.7}s` }} />
      ))}
    </svg>
  );
}

/** Selo de lacre dourado com o selo da casa em relevo, sobre um raminho de pinheiro, azevinho e bagas. */
export function SeloLacre({ ano = false }) {
  const id = 'lacre';
  const borda = useMemo(() => {
    const r = rng(5);
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const rad = 40 + (r() - 0.5) * 5;
      pts.push(`${(60 + Math.cos(a) * rad).toFixed(1)},${(60 + Math.sin(a) * rad).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);
  return (
    <span className="lacre">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <Ouro id={id} />
          <radialGradient id="lacre-cera" cx=".38" cy=".32" r=".8">
            <stop offset="0" stopColor="#FFF1C4" /><stop offset=".3" stopColor="#E9C06A" /><stop offset=".75" stopColor="#B4842F" /><stop offset="1" stopColor="#6F4A12" />
          </radialGradient>
        </defs>
        {/* Ano Novo: fitas e estrelas por trás do selo */}
        {ano && (
          <g transform="translate(60 60)">
            {[[-160, '#E2B866'], [-120, '#C9D1E3'], [-25, '#E2B866'], [20, '#C9D1E3'], [150, '#E2B866']].map(([a, c], i) => (
              <path key={i} transform={`rotate(${a})`} d="M30 0 C44 -10 56 10 70 0 C80 -7 86 4 94 -2" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
            ))}
            {[[56, -46, 9], [-64, -14, 7], [40, 54, 8], [-44, 50, 6], [70, 14, 5]].map(([x, y, k], i) => (
              <path key={i} d={`M${x} ${y - k} L${x + k * 0.24} ${y - k * 0.24} L${x + k} ${y} L${x + k * 0.24} ${y + k * 0.24} L${x} ${y + k} L${x - k * 0.24} ${y + k * 0.24} L${x - k} ${y} L${x - k * 0.24} ${y - k * 0.24}z`} fill={i % 2 ? '#E8ECF5' : '#FFF0C2'} className="cintila" style={{ animationDelay: `${i * 0.5}s` }} />
            ))}
            {[[-50, -40], [50, -30], [-30, 58], [62, 40], [-66, 24]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill={i % 2 ? '#C9D1E3' : '#E2B866'} />)}
          </g>
        )}
        {/* raminho por trás do selo */}
        {!ano && <g transform="translate(60 60)">
          {[[-165, 82], [-135, 70], [-100, 56], [-35, 74], [-5, 84], [30, 66], [120, 60], [158, 78]].map(([a, len], i) => (
            <g key={i} transform={`rotate(${a})`}>
              <line x1="0" y1="0" x2={len} y2="0" stroke="#2B1A0E" strokeWidth="1.8" />
              {Array.from({ length: Math.round((len - 12) / 3) }, (_, k) => {
                const x = 12 + k * 3, f = 1 - k / ((len - 12) / 3) * 0.55;
                return (
                  <g key={k}>
                    <line x1={x} y1="0" x2={x + 7 * f} y2={-9 * f} stroke={k % 3 ? '#1B4A30' : '#2E6B45'} strokeWidth="1.5" strokeLinecap="round" />
                    <line x1={x} y1="0" x2={x + 7 * f} y2={9 * f} stroke={k % 3 ? '#12351F' : '#24583A'} strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                );
              })}
            </g>
          ))}
          {[[-40, -34, -40], [44, 26, 30], [-36, 40, 150], [46, -30, -60]].map(([x, y, r], i) => (
            <path key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(1.5)`} d="M-14 0 C-10 -6 -6 -2 -4 -7 C-1 -3 3 -7 5 -3 C8 -6 11 -3 14 0 C11 3 8 6 5 3 C3 7 -1 3 -4 7 C-6 2 -10 6 -14 0z" fill="#1F5A36" stroke="#0E2E1B" strokeWidth=".6" />
          ))}
          <g fill="#C8141E">{[[-26, -44], [-20, -47], [-22, -39], [50, 34], [45, 39], [52, 40], [-44, 46], [-40, 51]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.8" />)}</g>
          <g fill="#fff" opacity=".5">{[[-27, -45], [49, 33], [-45, 45]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.1" />)}</g>
          {[[58, -50], [-62, 8], [30, 62]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 8} L${x + 1.8} ${y - 1.8} L${x + 8} ${y} L${x + 1.8} ${y + 1.8} L${x} ${y + 8} L${x - 1.8} ${y + 1.8} L${x - 8} ${y} L${x - 1.8} ${y - 1.8}z`} fill="#FFF0C2" className="cintila" style={{ animationDelay: `${i * 0.8}s` }} />
          ))}
        </g>}
        <polygon points={borda} fill="url(#lacre-cera)" />
        <circle cx="60" cy="60" r="31" fill="none" stroke="#8A621F" strokeWidth="1.2" opacity=".7" />
        <circle cx="60" cy="60" r="29" fill="none" stroke="#FFF0C2" strokeWidth=".8" opacity=".6" />
        <image href="./kit/selo-mono-preto.svg" x="36" y="36" width="48" height="48" opacity=".42" style={{ mixBlendMode: 'multiply' }} />
        <ellipse cx="46" cy="40" rx="12" ry="6" fill="#fff" opacity=".28" transform="rotate(-30 46 40)" />
      </svg>
    </span>
  );
}

/** Canto do Ano Novo: duas taças de champanhe a brindar, bolhas, serpentinas e estrelas. */
export function Brinde({ className = '' }) {
  const bolhas = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: 16 }, () => ({ x: 118 + r() * 46, y: 20 + r() * 70, s: 0.8 + r() * 1.8, d: r() * 3 }));
  }, []);
  const taca = (rot, tx) => (
    <g transform={`translate(${tx} 10) rotate(${rot} 20 120)`}>
      <path d="M6 0 L34 0 L31 62 C30 74 24 80 20 80 C16 80 10 74 9 62z" fill="url(#brinde-vidro)" stroke="rgba(255,255,255,.55)" strokeWidth="1" />
      <path d="M8.6 18 L31.4 18 L30.2 62 C29.4 71 24 76 20 76 C16 76 10.6 71 9.8 62z" fill="url(#brinde-champ)" />
      <path d="M12 6 L13 60" stroke="#fff" strokeWidth="1.6" opacity=".5" strokeLinecap="round" />
      <line x1="20" y1="80" x2="20" y2="116" stroke="rgba(255,255,255,.7)" strokeWidth="2" />
      <ellipse cx="20" cy="118" rx="13" ry="3.4" fill="rgba(255,255,255,.55)" />
    </g>
  );
  return (
    <svg className={`ramo brinde ${className}`} viewBox="0 0 200 160" aria-hidden="true">
      <defs>
        <linearGradient id="brinde-vidro" x1="0" x2="1"><stop offset="0" stopColor="rgba(255,255,255,.35)" /><stop offset=".5" stopColor="rgba(255,255,255,.08)" /><stop offset="1" stopColor="rgba(255,255,255,.3)" /></linearGradient>
        <linearGradient id="brinde-champ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1C4" /><stop offset=".4" stopColor="#E9C06A" /><stop offset="1" stopColor="#B4842F" /></linearGradient>
      </defs>
      {/* serpentinas */}
      <path d="M200 6 C170 20 186 40 156 46 C130 52 140 70 116 76" fill="none" stroke="#E2B866" strokeWidth="2" strokeLinecap="round" />
      <path d="M204 40 C182 50 192 66 170 76 C150 86 160 100 140 112" fill="none" stroke="#C9D1E3" strokeWidth="1.6" strokeLinecap="round" />
      {taca(-14, 104)}
      {taca(16, 140)}
      {bolhas.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.s} fill="#FFF8E0" opacity=".8" className="bolha" style={{ animationDelay: `${b.d}s` }} />)}
      {[[96, 22, 7], [184, 96, 6], [112, 120, 5]].map(([x, y, k], i) => (
        <path key={i} d={`M${x} ${y - k} L${x + k * 0.24} ${y - k * 0.24} L${x + k} ${y} L${x + k * 0.24} ${y + k * 0.24} L${x} ${y + k} L${x - k * 0.24} ${y + k * 0.24} L${x - k} ${y} L${x - k * 0.24} ${y - k * 0.24}z`} fill="#FFF0C2" className="cintila" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
    </svg>
  );
}
