// Efeitos de festa partilhados pelo site e pelo convite, desenhados em canvas (leves e nítidos em qualquer ecrã):
// - LuzesReais: fio de luzes de Natal com lâmpadas de vidro C9, casquilho, brilho à volta e cintilar suave;
// - FestaFX: bolas de Natal vermelhas a cair e a balançar, e fogos de artifício que rebentam à medida que se desce a página.
// Com «reduzir movimento» as luzes ficam acesas e paradas; bolas e fogos não aparecem.
import { useEffect, useRef } from 'react';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

/* Canvas com a resolução do ecrã (nítido em telemóveis) */
function fit(cv, w, h) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  cv.style.width = `${w}px`; cv.style.height = `${h}px`;
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/* ================= Luzes de Natal realistas ================= */
// Cores das lâmpadas: [vidro, núcleo aceso, brilho]
const BULBS = [
  ['#E0281E', '#FFD2B8', '255,70,50'],    // vermelho
  ['#F2A516', '#FFF3C4', '255,190,60'],   // dourado
  ['#1F9E4A', '#D8FFD0', '60,220,110'],   // verde
  ['#2F6BE0', '#D4E4FF', '80,140,255'],   // azul
  ['#F7801E', '#FFE2C2', '255,140,40'],   // laranja da casa
];
const H_LUZES = 64;

export function LuzesReais({ fixed = false, under, className = '' }) {
  const ref = useRef();
  useEffect(() => {
    const cv = ref.current;
    const still = reduced();
    let ctx, w, bulbs = [], anchors = [], raf;
    const sag = () => (w < 820 ? 14 : 18);
    // fica sempre colado ao fundo do cabeçalho (que pode aparecer depois ou mudar de altura ao descer)
    let lastTop = -1;
    const place = () => {
      if (!fixed || !under) return;
      const hd = document.querySelector(under);
      const top = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom) - 6) : 0;
      if (top !== lastTop) { lastTop = top; cv.style.top = `${top}px`; }
    };
    const placer = setInterval(place, 250);

    const layout = () => {
      w = fixed ? innerWidth : cv.parentElement.clientWidth;
      ctx = fit(cv, w, H_LUZES);
      place();
      const span = w < 820 ? 150 : 210;                // distância entre pontos de fixação do fio
      const n = Math.max(2, Math.round(w / span));
      anchors = Array.from({ length: n + 1 }, (_, i) => (i * w) / n);
      const gap = w < 820 ? 30 : 38;
      bulbs = [];
      for (let x = gap / 2; x < w; x += gap) {
        bulbs.push({ x, c: BULBS[bulbs.length % BULBS.length], ph: rnd(0, 6.28), sp: rnd(0.6, 1.6), tw: Math.random() < 0.3, tilt: ((bulbs.length % 2) * 2 - 1) * rnd(6, 14) * (Math.PI / 180) });
      }
    };
    // altura do fio num ponto x (catenária simplificada entre dois pontos de fixação)
    const wireY = (x, t) => {
      let i = anchors.findIndex((a) => a > x); if (i < 1) i = 1;
      const a = anchors[i - 1], b = anchors[i], u = (x - a) / (b - a || 1);
      const sway = Math.sin(t * 0.7 + i) * 1.2;
      return 6 + (sag() + sway) * 4 * u * (1 - u);
    };

    const drawBulb = (b, y, t) => {
      const lit = still ? 1 : b.tw ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * b.sp * 2 + b.ph)) : 0.9 + 0.1 * Math.sin(t * 0.8 + b.ph);
      const [glass, core, glow] = b.c;
      ctx.save();
      ctx.translate(b.x, y);
      ctx.rotate(b.tilt + Math.sin(t * 0.9 + b.ph) * 0.03);
      // brilho à volta (luz real sobre a parede)
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(0, 16, 0, 0, 16, 26);
      halo.addColorStop(0, `rgba(${glow},${0.55 * lit})`);
      halo.addColorStop(0.45, `rgba(${glow},${0.18 * lit})`);
      halo.addColorStop(1, `rgba(${glow},0)`);
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 16, 26, 0, 6.29); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // casquilho verde-escuro com reflexo
      const sk = ctx.createLinearGradient(-3.5, 0, 3.5, 0);
      sk.addColorStop(0, '#0B2213'); sk.addColorStop(0.45, '#2E5A3A'); sk.addColorStop(1, '#0B2213');
      ctx.fillStyle = sk; ctx.beginPath(); ctx.roundRect(-3.5, 0, 7, 8, 1.6); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-3.5, 2.6, 7, 0.8); ctx.fillRect(-3.5, 5, 7, 0.8);
      // vidro em forma de gota (C9)
      ctx.beginPath();
      ctx.moveTo(-3.2, 7.5);
      ctx.bezierCurveTo(-7.8, 12, -6.6, 22, 0, 27);
      ctx.bezierCurveTo(6.6, 22, 7.8, 12, 3.2, 7.5);
      ctx.closePath();
      const g = ctx.createRadialGradient(-1, 15, 0.5, 0, 16, 11);
      g.addColorStop(0, core);
      g.addColorStop(0.35 + 0.15 * (1 - lit), glass);
      g.addColorStop(1, shade(glass, 0.45 + 0.25 * (1 - lit)));
      ctx.fillStyle = g; ctx.fill();
      // reflexo no vidro
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(-2.4, 13.5, 1.1, 3.4, 0.25, 0, 6.29); ctx.fill();
      ctx.restore();
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, H_LUZES);
      // fio torcido: duas linhas escuras e um fio de luz
      for (const [lw, col, off] of [[2.6, '#0A1D10', 0], [1.2, '#2C4F34', -0.6]]) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) { const y = wireY(x, t) + off; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
      }
      for (const a of anchors) { ctx.fillStyle = '#0A1D10'; ctx.beginPath(); ctx.arc(a, 6, 2.2, 0, 6.29); ctx.fill(); }
      for (const b of bulbs) drawBulb(b, wireY(b.x, t) - 1, t);
    };

    layout();
    const loop = (ms) => { draw(ms / 1000); raf = requestAnimationFrame(loop); };
    const onResize = () => { layout(); if (still) draw(0); };
    addEventListener('resize', onResize);
    const ro = !fixed && new ResizeObserver(onResize); ro && ro.observe(cv.parentElement);
    if (still) draw(0); else raf = requestAnimationFrame(loop);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && !still) raf = requestAnimationFrame(loop); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(placer); cancelAnimationFrame(raf); removeEventListener('resize', onResize); ro && ro.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} className={`luzes-reais ${fixed ? 'fixas' : ''} ${className}`} aria-hidden="true" />;
}

// escurece uma cor #RRGGBB
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * (1 - k));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/* ================= Bolas vermelhas e fogos de artifício ================= */
// Bola de Natal desenhada uma vez por tamanho (sprite), depois só se copia: leve mesmo com muitas bolas.
function bauble(r) {
  const c = document.createElement('canvas');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = r * 2.4, H = r * 3.1;
  c.width = W * dpr; c.height = H * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const cx = W / 2, cy = H - r * 1.15;
  // argola e casquilho dourado
  x.strokeStyle = '#C9A24A'; x.lineWidth = Math.max(1, r * 0.08);
  x.beginPath(); x.arc(cx, cy - r * 1.32, r * 0.16, 0, 6.29); x.stroke();
  const cap = x.createLinearGradient(cx - r * 0.3, 0, cx + r * 0.3, 0);
  cap.addColorStop(0, '#8A6A22'); cap.addColorStop(0.5, '#FFE08A'); cap.addColorStop(1, '#8A6A22');
  x.fillStyle = cap; x.beginPath(); x.roundRect(cx - r * 0.28, cy - r * 1.2, r * 0.56, r * 0.32, r * 0.06); x.fill();
  // esfera vermelha brilhante
  const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.08, cx, cy, r);
  g.addColorStop(0, '#FF9A8A'); g.addColorStop(0.25, '#F0262B'); g.addColorStop(0.75, '#A50D17'); g.addColorStop(1, '#5A0510');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.29); x.fill();
  // faixa dourada fina
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 6.29); x.clip();
  x.strokeStyle = 'rgba(255,214,120,.55)'; x.lineWidth = r * 0.1;
  x.beginPath(); x.ellipse(cx, cy + r * 0.1, r * 1.02, r * 0.32, 0, 0, 6.29); x.stroke(); x.restore();
  // reflexos
  x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(cx - r * 0.38, cy - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, 6.29); x.fill();
  x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(cx + r * 0.42, cy + r * 0.45, r * 0.12, 0, 6.29); x.fill();
  return { c, W, H };
}

const FOGO = [['255,216,115', '255,255,240'], ['247,128,30', '255,216,115'], ['255,70,70', '255,220,200'], ['120,255,160', '255,255,255'], ['120,170,255', '255,255,255'], ['255,255,255', '255,216,115']];

export default function FestaFX({ bolas = true, fogos = true }) {
  const bRef = useRef(), fRef = useRef();
  useEffect(() => {
    if (reduced()) return undefined;
    const bc = bRef.current, fc = fRef.current;
    let w, h, bx, fx, raf, last = performance.now();
    const small = () => innerWidth < 820;
    const sprites = [10, 14, 18, 24].map(bauble);
    let balls = [], rockets = [], parts = [];

    const newBall = (top) => {
      const s = sprites[Math.floor(Math.random() * sprites.length)];
      return { s, x: rnd(0, w), y: top ? -s.H : rnd(-h, h), vy: rnd(14, 32) * (s.W / 40 + 0.5), ph: rnd(0, 6.28), sw: rnd(0.5, 1.1), amp: rnd(10, 26), rot: 0 };
    };
    const size = () => {
      w = innerWidth; h = innerHeight;
      bx = fit(bc, w, h); fx = fit(fc, w, h);
      const n = bolas ? (small() ? 6 : 11) : 0;
      while (balls.length < n) balls.push(newBall(false));
      balls.length = n;
    };
    size();
    addEventListener('resize', size);

    // ---- fogos: um foguete sobe e rebenta numa coroa de faíscas
    const launch = (delay = 0) => setTimeout(() => {
      if (document.hidden) return;
      const [col, tip] = FOGO[Math.floor(Math.random() * FOGO.length)];
      const x = rnd(w * 0.12, w * 0.88);
      rockets.push({ x, y: h + 10, vx: rnd(-25, 25), vy: -rnd(h * 0.95, h * 1.25), ty: rnd(h * 0.14, h * 0.42), col, tip });
    }, delay);
    const burst = (r) => {
      const n = small() ? 60 : 95, ring = Math.random() < 0.35, sp = rnd(150, 240);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05);
        const v = ring ? sp : sp * Math.sqrt(Math.random());
        parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(1.2, 2), col: Math.random() < 0.2 ? r.tip : r.col, sz: rnd(1.2, 2.4), gl: Math.random() < 0.4 });
      }
      parts.push({ flash: true, x: r.x, y: r.y, life: 0, max: 0.25, col: r.tip });
    };
    // um «espectáculo» de 2 a 4 foguetes de cada vez que se desce mais ou menos meio ecrã
    let acc = 0, lastY = scrollY, lastShow = 0;
    const show = () => { const k = small() ? rnd(2, 3) : rnd(2, 4); for (let i = 0; i < k; i++) launch(i * rnd(220, 420)); };
    const onScroll = () => {
      acc += Math.abs(scrollY - lastY); lastY = scrollY;
      const now = performance.now();
      if (fogos && acc > h * 0.55 && now - lastShow > 1600) { acc = 0; lastShow = now; show(); }
    };
    addEventListener('scroll', onScroll, { passive: true });
    // outras partes da página podem pedir um espectáculo: dispatchEvent(new Event('festa:fogos'))
    const onAsk = () => { if (fogos) { lastShow = performance.now(); show(); } };
    addEventListener('festa:fogos', onAsk);
    const first = fogos && setTimeout(show, 2200);   // um primeiro espectáculo pouco depois de abrir

    const tick = (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms; const t = ms / 1000;
      // bolas
      bx.clearRect(0, 0, w, h);
      for (const b of balls) {
        b.y += b.vy * dt; b.ph += b.sw * dt;
        if (b.y > h + b.s.H) Object.assign(b, newBall(true));
        const x = b.x + Math.sin(b.ph) * b.amp, rot = Math.sin(b.ph * 1.3) * 0.35;
        bx.save(); bx.translate(x, b.y); bx.rotate(rot); bx.globalAlpha = 0.92;
        bx.drawImage(b.s.c, -b.s.W / 2, -b.s.H / 2, b.s.W, b.s.H); bx.restore();
      }
      // fogos com rasto: apaga um pouco o quadro anterior em vez de o limpar
      fx.globalCompositeOperation = 'destination-out';
      fx.fillStyle = 'rgba(0,0,0,0.24)'; fx.fillRect(0, 0, w, h);
      fx.globalCompositeOperation = 'lighter';
      rockets = rockets.filter((r) => {
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 260 * dt;
        fx.fillStyle = `rgba(${r.tip},0.9)`; fx.beginPath(); fx.arc(r.x, r.y, 1.8, 0, 6.29); fx.fill();
        fx.fillStyle = `rgba(${r.col},0.35)`; fx.beginPath(); fx.arc(r.x + rnd(-1.5, 1.5), r.y + 6, 1.2, 0, 6.29); fx.fill();
        if (r.y <= r.ty || r.vy >= -40) { burst(r); return false; }
        return true;
      });
      parts = parts.filter((p) => {
        p.life += dt;
        const k = 1 - p.life / p.max;
        if (k <= 0) return false;
        if (p.flash) {
          const g = fx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 90);
          g.addColorStop(0, `rgba(${p.col},${0.5 * k})`); g.addColorStop(1, `rgba(${p.col},0)`);
          fx.fillStyle = g; fx.beginPath(); fx.arc(p.x, p.y, 90, 0, 6.29); fx.fill(); return true;
        }
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 70 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = p.gl ? k * (0.55 + 0.45 * Math.sin(t * 40 + p.x)) : k;   // algumas faíscas cintilam
        fx.fillStyle = `rgba(${p.col},${a})`; fx.beginPath(); fx.arc(p.x, p.y, p.sz * (0.6 + 0.4 * k), 0, 6.29); fx.fill();
        return true;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', vis);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(first);
      removeEventListener('resize', size); removeEventListener('scroll', onScroll); removeEventListener('festa:fogos', onAsk); document.removeEventListener('visibilitychange', vis);
    };
  }, []);
  return (
    <>
      <canvas ref={fRef} className="fx-fogos" aria-hidden="true" />
      <canvas ref={bRef} className="fx-bolas" aria-hidden="true" />
    </>
  );
}
