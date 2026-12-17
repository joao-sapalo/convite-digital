// Neve a cair por todo o site: um só canvas fixo, por cima do conteúdo e sem apanhar cliques.
// Flocos brancos de tamanhos diferentes, com vento leve; menos flocos no telemóvel; desliga-se com «reduzir movimento».
import { useEffect, useRef } from 'react';

export default function Neve() {
  const ref = useRef();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = ref.current, ctx = cv.getContext('2d');
    let w, h, dpr, flakes = [], raf, last = performance.now();
    const make = (top) => {
      const z = Math.random();                       // profundidade: 0 longe, 1 perto
      return { x: Math.random() * w, y: top ? -10 : Math.random() * h, r: 0.8 + z * 2.6, vy: 18 + z * 46, sw: Math.random() * Math.PI * 2, swv: 0.4 + Math.random() * 0.9, a: 0.35 + z * 0.55 };
    };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(140, (w * h) / (w < 820 ? 11000 : 14000)));
      while (flakes.length < n) flakes.push(make(false));
      flakes.length = n;
    };
    size();
    addEventListener('resize', size);
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';   // redimensionar o canvas apaga o estilo: volta a pôr-se a cada quadro
      const wind = Math.sin(t / 4000) * 12;
      for (const f of flakes) {
        f.sw += f.swv * dt;
        f.y += f.vy * dt;
        f.x += (Math.sin(f.sw) * 14 + wind) * dt;
        if (f.y > h + 10) Object.assign(f, make(true));
        if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    ctx.fillStyle = '#fff';
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', vis);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} className="neve" aria-hidden="true" />;
}
