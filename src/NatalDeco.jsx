// Decorações de Natal do convite, em SVG, com as cores da casa (laranja, creme, dourado) e volume
// (gradientes, brilhos e sombras). Cada desenho usa ids próprios (useId): pode repetir-se na página.
import { useEffect, useId, useRef, useState } from 'react';

const GOLD = ['#FFF0B8', '#E9B949', '#9C6B1C'];
/** Cor base → [luz, meio, sombra] */
const TONES = {
  '#F7801E': ['#FFC08A', '#F7801E', '#9E4208'],
  '#FFD873': GOLD,
  '#FFF3DC': ['#FFFFFF', '#F1DFBC', '#A88D5E'],
};
const tones = (c) => TONES[c] ?? [c, c, c];
const uid = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '');

/* ---------- Árvore ---------- */
/** Uma camada da árvore: lados curvos e base em festões. */
function tier(top, bottom, half, scallops) {
  const h = bottom - top, left = 60 - half, right = 60 + half, step = (2 * half) / scallops;
  let d = `M60 ${top} C${60 - half * 0.3} ${top + h * 0.45} ${left + half * 0.12} ${bottom - h * 0.22} ${left} ${bottom}`;
  for (let i = 0; i < scallops; i++) d += ` Q${left + step * (i + 0.5)} ${bottom + 6.5} ${left + step * (i + 1)} ${bottom}`;
  return `${d} C${right - half * 0.12} ${bottom - h * 0.22} ${60 + half * 0.3} ${top + h * 0.45} 60 ${top}Z`;
}
const TIERS = [[78, 150, 52, 7], [54, 120, 42, 6], [32, 90, 32, 5], [14, 60, 21, 4]];

/** Árvore de Natal em camadas, com fio dourado, luzes, bolas e estrela. */
export function Arvore({ className = '' }) {
  const k = uid(useId());
  const lights = [];
  TIERS.forEach(([, bottom, half, n], t) => {
    for (let i = 0; i <= n; i++) lights.push({ x: 60 - half * 0.86 + (i * half * 1.72) / n, y: bottom - 2, c: (i + t) % 3, d: ((i * 3 + t) % 7) * 0.22 });
  });
  const balls = [[44, 108, '#F7801E'], [78, 132, '#FFD873'], [70, 84, '#F7801E'], [50, 64, '#FFD873'], [86, 106, '#FFF3DC'], [36, 138, '#FFF3DC']];
  return (
    <svg className={`arvore ${className}`} viewBox="0 0 120 170" aria-hidden="true">
      <defs>
        <linearGradient id={`${k}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3E8A5C" /><stop offset=".55" stopColor="#245C3C" /><stop offset="1" stopColor="#123323" /></linearGradient>
        <linearGradient id={`${k}s`} x1="0" x2="1"><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".32" /></linearGradient>
        <linearGradient id={`${k}t`} x1="0" x2="1"><stop offset="0" stopColor="#8A5A2E" /><stop offset="1" stopColor="#4A2C14" /></linearGradient>
        <linearGradient id={`${k}st`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD[0]} /><stop offset=".6" stopColor={GOLD[1]} /><stop offset="1" stopColor={GOLD[2]} /></linearGradient>
        <radialGradient id={`${k}h`}><stop offset="0" stopColor="#FFD873" stopOpacity=".7" /><stop offset="1" stopColor="#FFD873" stopOpacity="0" /></radialGradient>
        {Object.entries(TONES).map(([c, [l, m, s]], i) => (
          <radialGradient key={c} id={`${k}b${i}`} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor={l} /><stop offset=".5" stopColor={m} /><stop offset="1" stopColor={s} /></radialGradient>
        ))}
      </defs>
      <ellipse cx="60" cy="164" rx="40" ry="4" fill="#000" opacity=".3" />
      <path d="M54 146 L53 164 H67 L66 146Z" fill={`url(#${k}t)`} />
      {TIERS.map(([top, bottom, half, n], i) => (
        <g key={i}>
          <path d={tier(top, bottom, half, n)} fill={`url(#${k}g)`} />
          <path d={tier(top, bottom, half, n)} fill={`url(#${k}s)`} />
          <path d={`M${60 - half * 0.55} ${bottom - (bottom - top) * 0.42} Q60 ${bottom - (bottom - top) * 0.2} ${60 + half * 0.7} ${bottom - (bottom - top) * 0.5}`} fill="none" stroke={GOLD[1]} strokeWidth="1.7" strokeLinecap="round" strokeDasharray="0.1 3" opacity=".9" />
        </g>
      ))}
      {balls.map(([x, y, c], i) => (
        <g key={i}><circle cx={x} cy={y} r="4" fill={`url(#${k}b${Object.keys(TONES).indexOf(c)})`} /><circle cx={x - 1.3} cy={y - 1.4} r="1" fill="#fff" opacity=".7" /></g>
      ))}
      {lights.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="1.9" className={`bulb b${b.c}`} style={{ animationDelay: `${b.d}s` }} />)}
      <circle cx="60" cy="12" r="20" fill={`url(#${k}h)`} className="ar-halo" />
      <path className="ar-star" d="M60 1.5l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L60 17.3l-6.4 3.6 1.5-7.1-5.4-4.9 7.2-.8z" fill={`url(#${k}st)`} stroke="#FFF3DC" strokeWidth=".5" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Gorro ---------- */
/** Gorro de Natal laranja, com pelo creme fofo e pompom. */
export function Gorro({ className = '' }) {
  const k = uid(useId());
  // Orla de pelo: bordo superior e inferior ondulados
  const fur = 'M4 41 Q6 35 11 37 Q14 33 19 36 Q23 32 28 35 Q32 31 37 34 Q41 31 46 34 Q50 32 54 36 Q58 37 57 42 Q58 48 53 48 Q49 51 44 48 Q40 51 35 48 Q31 51 26 48 Q22 51 17 48 Q13 51 9 48 Q3 49 4 41Z';
  return (
    <svg className={`gorro ${className}`} viewBox="0 0 70 54" aria-hidden="true">
      <defs>
        <linearGradient id={`${k}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFA552" /><stop offset=".55" stopColor="#F7801E" /><stop offset="1" stopColor="#B4520C" /></linearGradient>
        <linearGradient id={`${k}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E9D6B0" /></linearGradient>
        <radialGradient id={`${k}p`} cx=".38" cy=".35" r=".7"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DCC59A" /></radialGradient>
      </defs>
      <path d="M8 38 C11 20 24 6 41 6 C53 6 61 14 63 25 C59 21 54 20 50 22 C50 28 51 33 53 38 Z" fill={`url(#${k}r)`} />
      <path d="M50 22 C54 20 59 21 63 25 C58 23 54 23 50 26Z" fill="#8E3F08" opacity=".55" />
      <path d="M15 30 C20 19 29 12 39 11" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2.2" strokeLinecap="round" />
      <path d={fur} fill={`url(#${k}f)`} />
      <path d="M9 44 Q14 46 19 44 M27 45 Q32 47 37 45 M44 44 Q48 46 52 44" fill="none" stroke="#C9B088" strokeWidth=".8" strokeLinecap="round" opacity=".7" />
      <circle cx="63" cy="27" r="6.5" fill={`url(#${k}p)`} />
      <circle cx="61" cy="25" r="1.6" fill="#fff" opacity=".9" />
    </svg>
  );
}

/* ---------- Bolas ---------- */
function Bola({ col }) {
  const k = uid(useId());
  const [l, m, s] = tones(col);
  return (
    <svg viewBox="0 0 40 50">
      <defs>
        <radialGradient id={`${k}b`} cx=".34" cy=".3" r=".78"><stop offset="0" stopColor={l} /><stop offset=".45" stopColor={m} /><stop offset="1" stopColor={s} /></radialGradient>
        <linearGradient id={`${k}c`} x1="0" x2="1"><stop offset="0" stopColor={GOLD[2]} /><stop offset=".45" stopColor={GOLD[0]} /><stop offset="1" stopColor={GOLD[2]} /></linearGradient>
      </defs>
      <circle cx="20" cy="3.2" r="2.4" fill="none" stroke={GOLD[1]} strokeWidth="1.1" />
      <rect x="14.5" y="5" width="11" height="6.5" rx="1.6" fill={`url(#${k}c)`} />
      <circle cx="20" cy="30" r="17.5" fill={`url(#${k}b)`} />
      <path d="M3.4 27 Q20 34 36.6 27" fill="none" stroke={GOLD[1]} strokeWidth="1.4" opacity=".85" />
      <path d="M3.4 27 Q20 34 36.6 27" fill="none" stroke={GOLD[0]} strokeWidth="1.6" strokeDasharray="0.1 4" strokeLinecap="round" />
      <ellipse cx="13" cy="21" rx="3.6" ry="6" fill="#fff" opacity=".5" transform="rotate(32 13 21)" />
      <circle cx="26" cy="40" r="2" fill="#fff" opacity=".18" />
    </svg>
  );
}

/** Bolas de Natal penduradas, a balançar. */
export function Bolas({ className = '', items = [[18, 54, '#F7801E'], [44, 84, '#FFD873'], [70, 40, '#FFF3DC']] }) {
  return (
    <div className={`bolas ${className}`} aria-hidden="true">
      {items.map(([x, len, col], i) => (
        <span key={i} className="bola" style={{ left: `${x}%`, '--len': `${len}px`, animationDelay: `${i * -0.9}s` }}>
          <Bola col={col} />
        </span>
      ))}
    </div>
  );
}

/* ---------- Presentes ---------- */
function Presente({ x, y, w, h, box, ribbon, k, i }) {
  const [bl, bm, bs] = tones(box), [rl, rm, rs] = tones(ribbon);
  const cx = x + w / 2, lidH = Math.max(6, h * 0.22), r = Math.max(3, w * 0.12);
  return (
    <g>
      <defs>
        <linearGradient id={`${k}x${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={bl} /><stop offset=".35" stopColor={bm} /><stop offset="1" stopColor={bs} /></linearGradient>
        <linearGradient id={`${k}r${i}`} x1="0" x2="1"><stop offset="0" stopColor={rs} /><stop offset=".5" stopColor={rl} /><stop offset="1" stopColor={rm} /></linearGradient>
      </defs>
      <rect x={x} y={y + lidH - 1} width={w} height={h - lidH + 1} rx="2" fill={`url(#${k}x${i})`} />
      <rect x={x + w * 0.62} y={y + lidH - 1} width={w * 0.38} height={h - lidH + 1} fill="#000" opacity=".14" />
      <rect x={x - 2} y={y} width={w + 4} height={lidH} rx="1.8" fill={`url(#${k}x${i})`} />
      <rect x={x - 2} y={y + lidH - 1.6} width={w + 4} height="1.6" fill="#000" opacity=".18" />
      <rect x={cx - r / 2} y={y} width={r} height={h} fill={`url(#${k}r${i})`} />
      {/* Laço: duas voltas, sombra interior e nó */}
      <path d={`M${cx} ${y} C${cx - w * 0.42} ${y - h * 0.42} ${cx - w * 0.5} ${y + 2} ${cx} ${y}Z`} fill={`url(#${k}r${i})`} />
      <path d={`M${cx} ${y} C${cx + w * 0.42} ${y - h * 0.42} ${cx + w * 0.5} ${y + 2} ${cx} ${y}Z`} fill={`url(#${k}r${i})`} />
      <path d={`M${cx} ${y} C${cx - w * 0.2} ${y - h * 0.18} ${cx - w * 0.28} ${y} ${cx} ${y}Z`} fill={rs} opacity=".45" />
      <circle cx={cx} cy={y + 0.5} r={Math.max(2, r * 0.45)} fill={rm} stroke={rs} strokeWidth=".6" />
    </g>
  );
}

/** Presentes empilhados, com volume e laços. */
export function Presentes({ className = '' }) {
  const k = uid(useId());
  return (
    <svg className={`presentes ${className}`} viewBox="0 0 124 74" aria-hidden="true">
      <ellipse cx="62" cy="71" rx="58" ry="3" fill="#000" opacity=".28" />
      <g className="pr-a"><Presente k={k} i={0} x={6} y={30} w={42} h={40} box="#F7801E" ribbon="#FFF3DC" /></g>
      <g className="pr-b"><Presente k={k} i={1} x={58} y={42} w={32} h={28} box="#FFF3DC" ribbon="#F7801E" /></g>
      <g className="pr-c"><Presente k={k} i={2} x={96} y={52} w={22} h={18} box="#FFD873" ribbon="#F7801E" /></g>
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

/* ---------- Luzes ---------- */
/** Fio de luzes: lâmpadas em gota com casquilho dourado, penduradas no fio. */
export function Luzes({ className = '', n = 16 }) {
  // Mede a largura real: as lâmpadas não se deformam em ecrãs largos
  const ref = useRef(null);
  const [w, setW] = useState(400);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(120, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const waves = Math.max(1.5, w / 160);
  const y = (X) => 10 + 14 * Math.abs(Math.sin((X / w) * Math.PI * waves));
  const steps = Math.ceil(w / 5);
  const d = Array.from({ length: steps + 1 }, (_, i) => `${i ? 'L' : 'M'}${i * 5} ${y(i * 5).toFixed(1)}`).join(' ');
  const count = Math.max(n, Math.round(w / 26));
  const bulbs = Array.from({ length: count }, (_, i) => 12 + i * ((w - 24) / (count - 1)));
  return (
    <svg ref={ref} className={`garland ${className}`} viewBox={`0 0 ${w} 48`} preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="none" stroke="rgba(255,243,220,.32)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      {bulbs.map((X, i) => {
        const Y = y(X), tilt = ((i % 2) * 2 - 1) * 12;
        return (
          <g key={i} transform={`rotate(${tilt} ${X} ${Y})`}>
            <rect x={X - 1.7} y={Y - 0.5} width="3.4" height="3.6" rx=".8" fill="#B8913F" />
            <path d={`M${X} ${Y + 3} c-3 1.4 -3.3 6.6 0 9.6 c3.3 -3 3 -8.2 0 -9.6z`} className={`bulb b${i % 3}`} style={{ animationDelay: `${(i % 5) * 0.3}s` }} />
          </g>
        );
      })}
    </svg>
  );
}
