// Confetes dourados e prateados a cair (Passagem de Ano): um canvas fixo, sem apanhar cliques.
// Pára quando o separador fica em segundo plano e não aparece com «reduzir movimento».
import { useEffect, useRef } from 'react';

const CORES = ['#E2B866', '#F7DFA0', '#C9D1E3', '#FFFFFF', '#B8862F', '#E8ECF5'];

export default function Confetes() {
  const ref = useRef();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const cv = ref.current, ctx = cv.getContext('2d');
    let w, h, bits = [], raf, last = performance.now();
    const make = (top) => ({
      x: Math.random() * w, y: top ? -12 : Math.random() * h, vy: 26 + Math.random() * 44, sw: Math.random() * 6.28, swv: 0.8 + Math.random() * 1.4,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 6, flip: Math.random() * 6.28, vf: 2 + Math.random() * 4,
      wd: 4 + Math.random() * 5, ht: 2 + Math.random() * 3, c: CORES[Math.floor(Math.random() * CORES.length)], a: 0.55 + Math.random() * 0.45,
    });
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (w * h) / (w < 820 ? 9000 : 14000)));
      while (bits.length < n) bits.push(make(false));
      bits.length = n;
    };
    size();
    addEventListener('resize', size);
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.y += b.vy * dt; b.sw += b.swv * dt; b.rot += b.vr * dt; b.flip += b.vf * dt;
        b.x += Math.sin(b.sw) * 18 * dt;
        if (b.y > h + 12) Object.assign(b, make(true));
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.scale(1, Math.cos(b.flip));
        ctx.globalAlpha = b.a; ctx.fillStyle = b.c; ctx.fillRect(-b.wd / 2, -b.ht / 2, b.wd, b.ht);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} className="neve confetes" aria-hidden="true" />;
}
