// Convite digital do ABT Restaurante para a Véspera de Natal e a Passagem de Ano.
// Estrutura: abertura com o selo 3D, vídeo da casa em ecrã inteiro, as duas festas (com painel de detalhes),
// os pratos e a casa em "stories", convite personalizado para o WhatsApp, pedido de reserva e barra de navegação.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValue, animate, useReducedMotion } from 'framer-motion';
import { Selo } from './Logos.jsx';
import { THEMES, COMIDAS } from './festas-data.jsx';
import { Gorro, Bolas } from './NatalDeco.jsx';
import Neve from './Neve.jsx';
import FestaFX, { LuzesReais } from './FestaFX.jsx';
import './convite.css';

const EASE = [0.2, 0.8, 0.2, 1];

/** WhatsApp do restaurante (formato 244XXXXXXXXX): recebe os pedidos de reserva. */
const WA_RESTAURANTE = '244950927501';
const WA_LEGIVEL = '950 927 501';
/** Localização indicada pelo restaurante. O mapa abre uma pesquisa (sem coordenadas inventadas). */
const LOCAL = { zona: 'Bairro Azul, Luanda', ref: 'Perto da EasyDNA Angola' };
const MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('EasyDNA Angola, Bairro Azul, Luanda')}`;

// Datas confirmadas. A hora é uma proposta, a confirmar pelo restaurante; ementa e preço ficam "a indicar".
const EVENTS = {
  natal: {
    title: 'Véspera de Natal', when: 'Quinta-feira, 24 de dezembro', at: '2026-12-24T00:00:00+01:00',
    img: 'peru-assado', mood: 'natal',
    lead: 'Uma mesa posta para quem mais gosta. Venha cear connosco na noite de consoada.',
  },
  'ano-novo': {
    title: 'Passagem de Ano', when: 'Quinta-feira, 31 de dezembro', at: '2026-12-31T00:00:00+01:00',
    img: 'lombo-suino', mood: 'ano-novo',
    lead: 'Despedimo-nos de 2026 à mesa e recebemos 2027 juntos, com a cozinha da casa.',
  },
};
const FACTS = [['Hora', 'A partir das 19h30'], ['Ementa', 'A indicar'], ['Por pessoa', 'A indicar'], ['Reservas', `WhatsApp ${WA_LEGIVEL}`], ['Local', LOCAL.zona]];

const CASA = [
  { video: true, src: './video/homepage-poster.webp', pos: '50% 50%', tag: 'A entrada', title: 'Entre connosco', text: 'Da porta à mesa: assim se chega ao ABT Restaurante.', dur: 16000 },
  { src: './casa/casa-1.webp', pos: '42% 50%', tag: 'A chegada', title: 'A nossa porta', text: 'A fachada da casa, com o selo laranja à entrada.' },
  { src: './casa/casa-2.webp', pos: '52% 50%', tag: 'A recepção', title: 'Bem-vindo', text: 'Recebemos cada mesa como em família.' },
  { src: './casa/casa-3.webp', pos: '35% 50%', tag: 'A sala', title: 'Sala e balcão', text: 'Luz quente, mesas postas e o balcão à sua espera.' },
  { src: './casa/casa-5.webp', pos: '62% 50%', tag: 'À mesa', title: 'Para partilhar', text: 'Pratos da terra, servidos à mesa.' },
];

/* ---------- Utilitários ---------- */
function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return now;
}
function left(at, now) {
  const t = new Date(at).getTime() - now;
  if (t <= 0) return null;
  return { d: Math.floor(t / 864e5), h: Math.floor(t / 36e5) % 24, m: Math.floor(t / 6e4) % 60, s: Math.floor(t / 1e3) % 60 };
}
function daysText(at, now) {
  const x = left(at, now);
  if (!x) return 'É hoje';
  if (x.d >= 2) return `Faltam ${x.d} dias`;
  if (x.d === 1) return 'Falta 1 dia';
  return 'É amanhã';
}
const pad = (n) => String(n).padStart(2, '0');
const guestFromUrl = () => {
  const q = new URLSearchParams(location.search).get('para') || new URLSearchParams(location.hash.slice(1)).get('para') || '';
  return q.replace(/[<>]/g, '').trim().slice(0, 40);
};
const inviteUrl = (guest) => `${location.origin}${location.pathname}${guest ? `?para=${encodeURIComponent(guest)}` : ''}`;
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

/* ---------- Selo 3D ---------- */
function SpinningSelo({ speed = 0.8 }) {
  const g = useRef();
  const reveal = useMotionValue(0);
  useEffect(() => { animate(reveal, 1, { duration: 1.8, ease: EASE, delay: 0.1 }); }, []);
  useFrame((st, dt) => { g.current.rotation.y += dt * speed; g.current.rotation.x = Math.sin(st.clock.elapsedTime * 0.7) * 0.15; });
  return <group ref={g}><Selo scene={0} reveal={reveal} /></group>;
}
function SeloCanvas({ className, speed }) {
  return (
    <div className={className} aria-hidden="true">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5.2], fov: 34 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 3, 4]} intensity={1.6} />
        <SpinningSelo speed={speed} />
        <Environment resolution={64}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 3, 1]} />
          <Lightformer form="ring" intensity={2.4} position={[2, 2, 4]} scale={2} />
        </Environment>
      </Canvas>
    </div>
  );
}

/* ---------- Abertura ---------- */
function Intro({ onDone, theme }) {
  const [out, setOut] = useState(false);
  const [n, setN] = useState(3);
  const ano = theme === 'ano-novo';
  const close = useCallback(() => setOut(true), []);
  useEffect(() => {
    if (!ano) { const t = setTimeout(close, 3000); return () => clearTimeout(t); }
    const ts = [setTimeout(() => setN(2), 700), setTimeout(() => setN(1), 1400), setTimeout(() => setN(0), 2100), setTimeout(close, 3900)];
    return () => ts.forEach(clearTimeout);
  }, [ano, close]);
  useEffect(() => { if (out) { const t = setTimeout(onDone, 650); return () => clearTimeout(t); } }, [out, onDone]);
  const show = !ano || n === 0;
  return (
    <div className={`intro intro-${theme}${out ? ' done' : ''}`} onClick={close}>
      {ano ? <Fogo className="intro-fx" active={n === 0} /> : <i className="i-rays" aria-hidden="true" />}
      <AnimatePresence>
        {ano && n > 0 && <motion.b key={n} className="i-count" initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>{n}</motion.b>}
      </AnimatePresence>
      {show && (
        <div className="intro-in">
          <div className="selo-wrap"><SeloCanvas className="intro-selo" speed={1.6} />{!ano && <Gorro className="gorro-intro" />}</div>
          <p className="intro-name">{THEMES[theme].intro}</p>
          <span className="intro-line" aria-hidden="true" />
          <p className="intro-sub">ABT Restaurante</p>
        </div>
      )}
      <button type="button" className="skip" onClick={close}>Saltar</button>
    </div>
  );
}

/* ---------- Luzes desfocadas (bokeh) sobre o vídeo ---------- */
function Bokeh({ stars }) {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    let w, h, raf, dots, flakes;
    const size = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      w = c.width = c.offsetWidth * r; h = c.height = c.offsetHeight * r;
      flakes = stars ? Array.from({ length: 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (0.8 + Math.random() * 2) * r, v: (0.3 + Math.random() * 0.8) * r, s: Math.random() * 6 })) : [];
      dots = Array.from({ length: 26 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (6 + Math.random() * 26) * r, v: (0.1 + Math.random() * 0.35) * r, a: 0.08 + Math.random() * 0.22, p: Math.random() * 6, warm: Math.random() < 0.6 }));
    };
    size(); addEventListener('resize', size);
    const draw = (t) => {
      x.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.v; if (d.y < -d.r * 2) { d.y = h + d.r; d.x = Math.random() * w; }
        const a = d.a * (0.7 + 0.3 * Math.sin(t / 900 + d.p));
        const g = x.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        g.addColorStop(0, d.warm ? `rgba(255,176,102,${a})` : `rgba(255,243,220,${a})`);
        g.addColorStop(0.6, d.warm ? `rgba(247,128,30,${a * 0.5})` : `rgba(255,243,220,${a * 0.4})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.283); x.fill();
      }
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t / 1200 + f.s) * 0.4; if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        const a = 0.45 + 0.45 * Math.sin(t / 300 + f.s * 3);
        x.fillStyle = `rgba(255,243,220,${a})`; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill();
        if (f.r > 2.2) { x.strokeStyle = `rgba(255,216,115,${a * 0.6})`; x.lineWidth = 1; x.beginPath(); x.moveTo(f.x - f.r * 3, f.y); x.lineTo(f.x + f.r * 3, f.y); x.moveTo(f.x, f.y - f.r * 3); x.lineTo(f.x, f.y + f.r * 3); x.stroke(); }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, [stars]);
  return <canvas ref={ref} className="fx" aria-hidden="true" />;
}

function Fogo({ className = 'fx', active = true }) {
  const ref = useRef();
  useEffect(() => {
    if (!active) return;
    const c = ref.current, x = c.getContext('2d');
    let w, h, raf, parts = [], next = 0;
    const COLS = ['247,128,30', '255,176,102', '255,243,220', '255,216,115'];
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); w = c.width = c.offsetWidth * r; h = c.height = c.offsetHeight * r; };
    size(); addEventListener('resize', size);
    const burst = () => {
      const cx = w * (0.15 + Math.random() * 0.7), cy = h * (0.12 + Math.random() * 0.35), col = COLS[(Math.random() * COLS.length) | 0], n = 46, sp = Math.min(w, h) * 0.006;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, v = sp * (0.6 + Math.random() * 0.6); parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col }); }
    };
    const draw = (t) => {
      if (t > next) { burst(); next = t + 700 + Math.random() * 900; }
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.035 * (w / 800 + 0.5); p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.012;
        x.fillStyle = `rgba(${p.col},${Math.max(p.life, 0)})`; x.beginPath(); x.arc(p.x, p.y, 1.8 * Math.min(devicePixelRatio || 1, 2), 0, 6.283); x.fill();
      }
      parts = parts.filter((p) => p.life > 0);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, [active]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/* ---------- Título letra a letra ---------- */
function Letters({ text, play }) {
  let i = 0;
  return text.split('\n').map((line, l) => (
    <span key={l} className="ln">
      {line.split(' ').map((word, wi) => (
        <span key={wi}>
          <span className="w">{[...word].map((ch) => <span key={i} className={`ch${play ? ' on' : ''}`} style={{ '--i': i++ }}>{ch}</span>)}</span>
          {' '}
        </span>
      ))}
    </span>
  ));
}

/* ---------- 1. Topo com o vídeo ---------- */
function ThemeTabs({ theme, setTheme, id }) {
  return (
    <div className="theme-tabs" role="tablist" aria-label="Festa">
      {Object.entries(THEMES).map(([k, v]) => (
        <button key={k} type="button" role="tab" aria-selected={theme === k} className={theme === k ? 'on' : ''} onClick={() => setTheme(k)}>
          {theme === k && <motion.i layoutId={id} className="tt-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <span>{k === 'natal' ? '★ ' : '✦ '}{v.tab}</span>
        </button>
      ))}
    </div>
  );
}

function Hero({ guest, play, theme, setTheme }) {
  const th = THEMES[theme];
  const now = useNow(60000);
  const next = EVENTS[theme];
  const mobile = useMemo(() => matchMedia('(max-width: 820px)').matches, []);
  return (
    <section id="inicio" className={`hero hero-${theme}`}>
      <div className="hero-media">
        <video src={mobile ? './video/homepage-mobile.mp4' : './video/homepage.mp4'} poster="./video/homepage-poster.webp" muted autoPlay loop playsInline preload="auto" />
        {theme === 'natal' ? <Bokeh stars /> : <><Bokeh /><Fogo /></>}
      </div>
      {theme === 'natal' && (
        <div className="deco-hero" aria-hidden="true">
          <Bolas className="bolas-hero" items={[[10, 26, '#F7801E'], [24, 50, '#FFD873'], [38, 18, '#FFF3DC'], [52, 40, '#F7801E']]} />
        </div>
      )}
      <div className="hero-shade" />
      <div className={`hero-txt${play ? ' play' : ''}`}>
        {guest && <p className="greet">{guest}, tenho um convite especial para si.</p>}
        <ThemeTabs theme={theme} setTheme={setTheme} id="tt-hero" />
        <p className="ed-tag">ABT Restaurante convida</p>
        <h1 className="hero-title" key={theme}><Letters text={th.title} play={play} /></h1>
        <p className="hero-sub" key={`s-${theme}`}>{th.sub}</p>
        <p className="smallcd">{next.title} · {daysText(next.at, now)}</p>
        <div className="hero-cta">
          <button type="button" className="btn btn-accent" onClick={() => go('reservar')}>Reservar a minha mesa</button>
          <button type="button" className="btn btn-ghost" onClick={() => go('festas')}>Descobrir</button>
        </div>
      </div>
      <button type="button" className="cue" aria-label="Descobrir as festas" onClick={() => go('festas')}><i /></button>
    </section>
  );
}

/* ---------- Comidas típicas das festas ---------- */
function Comidas({ theme, setTheme }) {
  const list = COMIDAS[theme];
  return (
    <section id="comidas" className={`sec comidas comidas-${theme}`}>
      {theme === 'natal' && <Bolas className="bolas-sec" items={[[62, 30, '#FFD873'], [78, 58, '#F7801E'], [92, 22, '#FFF3DC']]} />}
      <SecHead eyebrow="A mesa das festas" title="O que não pode faltar" text="As comidas típicas do Natal e da Passagem de Ano. A ementa do ABT Restaurante para cada noite será anunciada em breve." />
      <ThemeTabs theme={theme} setTheme={setTheme} id="tt-food" />
      <AnimatePresence mode="wait">
        <motion.ul key={theme} className="food-grid" initial="h" animate="s" exit="x" variants={{ s: { transition: { staggerChildren: 0.08 } } }}>
          {list.map((f) => (
            <motion.li key={f.name} className={`food food-photo${f.feature ? ' food-feature' : ''}`}
              variants={{ h: { opacity: 0, y: 26, rotateX: -18 }, s: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.7, ease: EASE } }, x: { opacity: 0, y: -14, transition: { duration: 0.25 } } }}>
              <img src={f.photo} alt={f.name} loading="lazy" style={f.pos ? { objectPosition: f.pos } : undefined} />
              <div className="food-txt">
                <span className="tag">{f.house ? 'Na nossa cozinha' : theme === 'natal' ? 'Tradição de Natal' : 'Tradição de Ano Novo'}</span>
                <h3>{f.name}</h3>
                <p>{f.text}</p>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </section>
  );
}

/* ---------- Cabeçalho de secção ---------- */
function SecHead({ eyebrow, title, text }) {
  return (
    <motion.header className="sec-h" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }}>
      <motion.p className="eyebrow" variants={{ hidden: { opacity: 0, letterSpacing: '0.6em' }, show: { opacity: 1, letterSpacing: '0.22em', transition: { duration: 1.2, ease: EASE } } }}>{eyebrow}</motion.p>
      <h2>
        {title.split(' ').map((w, i) => (
          <motion.span key={i} className="w" variants={{ hidden: { opacity: 0, y: '0.7em', rotateX: -60 }, show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.9, ease: EASE, delay: 0.1 + i * 0.07 } } }}>{w}&nbsp;</motion.span>
        ))}
      </h2>
      {text && <motion.p className="sec-p" variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 0.8, y: 0, transition: { duration: 0.8, delay: 0.3 } } }}>{text}</motion.p>}
    </motion.header>
  );
}

/* ---------- 2. As festas ---------- */
function EventCard({ id, i, onOpen, setMood }) {
  const e = EVENTS[id];
  const now = useNow(60000);
  const ref = useRef();
  const tilt = (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--ry', `${x * 10}deg`); ref.current.style.setProperty('--rx', `${-y * 8}deg`);
  };
  const reset = () => { ref.current.style.setProperty('--ry', '0deg'); ref.current.style.setProperty('--rx', '0deg'); };
  return (
    <motion.div className="ev-wrap"
      initial={{ opacity: 0, y: 40, clipPath: 'inset(14% 8% 14% 8% round 22px)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 22px)' }}
      viewport={{ once: true, amount: 0.35 }} transition={{ duration: 1.2, ease: EASE, delay: i * 0.12 }}
      onViewportEnter={() => setMood(e.mood)}>
      <button ref={ref} type="button" className={`ev-card mood-${e.mood}`} onClick={() => onOpen(id)} aria-haspopup="dialog" onPointerMove={tilt} onPointerLeave={reset} style={{ '--d': i }}>
        <img src={`./cardapio/${e.img}.webp`} alt="" loading="lazy" />
        <span className="ev-shade" />
        {id === 'natal' && <LuzesReais className="ev-luzes" />}
        <span className="ev-txt">
          <span className="status">Detalhes em breve</span>
          <strong>{e.title}</strong>
          <small>{e.when} · {daysText(e.at, now)}</small>
          <span className="ev-more">Ver detalhes</span>
        </span>
      </button>
    </motion.div>
  );
}

function Festas({ onOpen, setMood }) {
  return (
    <section id="festas" className="sec">
      <SecHead eyebrow="As festas" title="Escolha a sua noite" text="Duas noites à mesa connosco. Toque num cartão para ver os detalhes." />
      <div className="ev-grid">
        {Object.keys(EVENTS).map((id, i) => <EventCard key={id} id={id} i={i} onOpen={onOpen} setMood={setMood} />)}
      </div>
    </section>
  );
}

/* ---------- Ambiente de festa: fotos de Natal e Ano Novo (public/festas, alta qualidade) ---------- */
const FOTOS = {
  natal: [['natal-maos', 'A bola na árvore'], ['natal-enfeitar', 'Enfeitar em família'], ['natal-bolas', 'Luzes de Natal'], ['natal-bola', 'A noite de 24'], ['ano-mesa-vermelha', 'A mesa posta']],
  'ano-novo': [['ano-brinde', 'O brinde da meia-noite'], ['ano-mesa-branca', 'Mesa de Ano Novo'], ['ano-estrelinhas', 'Estrelinhas'], ['ano-mesa-vermelha', 'A mesa posta'], ['natal-bolas', 'Luzes da festa']],
};
function Ambiente({ theme }) {
  return (
    <section id="ambiente" className="sec ambiente">
      <SecHead eyebrow="O ambiente" title="Noites de festa" text="Luzes, mesas postas e brindes: assim se vive a festa à mesa." />
      <div className="amb-row">
        {FOTOS[theme].map(([id, t], i) => (
          <motion.figure key={`${theme}-${id}`} className="amb-foto" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}>
            <img src={`./festas/${id}.webp`} alt={t} loading="lazy" />
            <figcaption>{t}</figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- Painel de detalhes da festa ---------- */
function Sheet({ id, onClose, onReserve, onInvite }) {
  const e = id && EVENTS[id];
  const now = useNow(1000);
  useEffect(() => {
    if (!id) return;
    document.body.style.overflow = 'hidden';
    const k = (ev) => ev.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', k); };
  }, [id, onClose]);
  const x = e && left(e.at, now);
  const items = e ? [
    <span className="status">Detalhes em breve</span>,
    <h2>{e.title}</h2>,
    <p className="when">{e.when} de 2026</p>,
    x ? (
      <div className="bigcd" aria-live="off">
        {[[x.d, 'dias'], [pad(x.h), 'horas'], [pad(x.m), 'min'], [pad(x.s), 'seg']].map(([v, l]) => (
          <div key={l}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.b key={v} initial={{ y: -14, rotateX: 80, opacity: 0.2 }} animate={{ y: 0, rotateX: 0, opacity: 1 }} transition={{ duration: 0.45, ease: EASE }}>{v}</motion.b>
            </AnimatePresence>
            <small>{l}</small>
          </div>
        ))}
      </div>
    ) : <p className="cd">É hoje</p>,
    <p className="lead">{e.lead}</p>,
    <h3>Programa</h3>,
    <p className="muted">O programa e a ementa da noite serão anunciados em breve.</p>,
    <dl className="facts">{FACTS.map(([k, v]) => <div key={k} className="kv"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>,
    <div className="sheet-cta">
      <button type="button" className="btn btn-accent" onClick={() => onReserve(id)}>Reservar esta noite</button>
      <button type="button" className="btn btn-ghost" onClick={() => onInvite(id)}>Convidar amigos</button>
    </div>,
  ] : [];
  return (
    <AnimatePresence>
      {e && (
        <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={e.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="sheet-scrim" onClick={onClose} />
          <motion.div className="sheet-panel" initial={{ y: '100%', scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: '100%' }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <button type="button" className="close" onClick={onClose} autoFocus>Fechar</button>
            <div className="sheet-media"><img src={`./cardapio/${e.img}.webp`} alt="" /></div>
            <motion.div className="sheet-body" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}>
              {items.map((el, i) => <motion.div key={i} className="sb-item" variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>{el}</motion.div>)}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Stories (pratos e casa) ---------- */
function Stories({ items, label, dur = 5200 }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => setVisible(en.isIntersecting), { threshold: 0.5 });
    io.observe(ref.current); return () => io.disconnect();
  }, []);
  const running = visible && !paused;
  const d = items[i].dur || dur;
  const vids = useRef([]);
  const mobile = useMemo(() => matchMedia('(max-width: 820px)').matches, []);
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((n) => (n + 1) % items.length), d);
    return () => clearTimeout(t);
  }, [i, running, items.length, d]);
  // O vídeo do story activo recomeça do início e pára quando sai de cena
  useEffect(() => {
    vids.current.forEach((v, k) => { if (!v) return; if (k === i && running) { if (v.dataset.i !== String(i)) { v.currentTime = 0; v.dataset.i = String(i); } v.play().catch(() => {}); } else { v.pause(); if (k !== i) delete v.dataset.i; } });
  }, [i, running]);
  const prev = () => setI((n) => (n - 1 + items.length) % items.length);
  const next = () => setI((n) => (n + 1) % items.length);
  return (
    <div className="stories" ref={ref} aria-roledescription="carrossel" aria-label={label}
      onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerCancel={() => setPaused(false)} onPointerLeave={() => setPaused(false)}>
      <div className="bars" aria-hidden="true">
        {items.map((_, k) => (
          <i key={k} className={k < i ? 'done' : ''}>
            {k === i && <b key={`run-${i}`} className="run" style={{ animationDuration: `${d}ms`, animationPlayState: running ? 'running' : 'paused' }} />}
          </i>
        ))}
      </div>
      {items.map((s, k) => (
        <div key={k} className={`story${k === i ? ' on' : ''}`} aria-hidden={k !== i}>
          {s.video
            ? <video ref={(el) => (vids.current[k] = el)} src={mobile ? './video/homepage-mobile.mp4' : './video/homepage.mp4'} poster={s.src} muted playsInline preload="metadata" aria-label={s.title} />
            : <img src={s.src} alt={s.title} loading="lazy" style={{ objectPosition: s.pos || '50% 50%' }} />}
          <div className="story-cap">
            <span className="tag">{s.tag}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </div>
      ))}
      <button type="button" className="tap tap-prev" aria-label="Anterior" onClick={prev} />
      <button type="button" className="tap tap-next" aria-label="Seguinte" onClick={next} />
    </div>
  );
}

/* ---------- 3. Convidar ---------- */
const DEFAULT_MSG = 'Vamos celebrar juntos no ABT Restaurante?';
function Convidar({ night, setNight }) {
  const [guest, setGuest] = useState('');
  const [msg, setMsg] = useState(DEFAULT_MSG);
  const [flip, setFlip] = useState(0);
  const card = useRef();
  const e = EVENTS[night];
  useEffect(() => { setFlip((f) => f + 1); }, [night]);
  const move = (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const r = card.current.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    card.current.style.setProperty('--gx', `${x * 100}%`); card.current.style.setProperty('--gy', `${y * 100}%`);
    card.current.style.setProperty('--ry', `${(x - 0.5) * 12}deg`); card.current.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
  };
  const reset = () => { card.current.style.setProperty('--ry', '0deg'); card.current.style.setProperty('--rx', '0deg'); };
  const send = (ev) => {
    ev.preventDefault();
    const name = guest.trim().slice(0, 40);
    const text = `${name ? `${name}, ` : ''}${msg.trim()}\n\n${e.title} · ${e.when}\nABT Restaurante · ${LOCAL.zona} (${LOCAL.ref.toLowerCase()})\n\n${inviteUrl(name)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return (
    <section id="convidar" className="sec">
      <SecHead eyebrow="Convidar" title="Quem vem consigo?" text="Escreva o nome, veja o convite e envie-o pelo WhatsApp." />
      <form className="card form" onSubmit={send} autoComplete="off">
        <label>Nome do convidado<input value={guest} onChange={(x) => setGuest(x.target.value)} maxLength={40} placeholder="Ex.: Marta" required /></label>
        <label>Mensagem<textarea value={msg} onChange={(x) => setMsg(x.target.value)} rows={3} maxLength={220} /></label>
        <label>Noite<select value={night} onChange={(x) => setNight(x.target.value)}>{Object.entries(EVENTS).map(([k, v]) => <option key={k} value={k}>{v.title}</option>)}</select></label>
        <div className="ic-wrap">
          <div key={flip} ref={card} className={`invite-card${flip > 1 ? ' flip' : ''}`} onPointerMove={move} onPointerLeave={reset}>
            <img src={`./cardapio/${e.img}-m.webp`} alt="" />
            <span className="ic-selo-wrap"><img className="ic-selo" src="./kit/selo-cor.svg" alt="" />{night === 'natal' && <Gorro className="gorro-card" />}</span>
            {night === 'natal' && <LuzesReais className="ic-luzes" />}
            <div className="ic-txt">
              <p className="ic-to">Para <b key={guest}>{guest.trim() || '…'}</b></p>
              <p className="ic-msg">{msg}</p>
              <p className="ic-ev">{e.title}</p>
              <p className="ic-when">{e.when} de 2026</p>
              <p className="ic-place">ABT Restaurante · {LOCAL.zona}</p>
            </div>
          </div>
        </div>
        <button className="btn btn-accent btn-wa" type="submit">Enviar convite pelo WhatsApp</button>
      </form>
    </section>
  );
}

/* ---------- Onde estamos ---------- */
function Local() {
  return (
    <motion.div className="card local" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6, ease: EASE }}>
      <span className="local-pin" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.6" /></svg></span>
      <div className="local-txt">
        <p className="local-eyebrow">Onde estamos</p>
        <p className="local-zona">{LOCAL.zona}</p>
        <p className="local-ref">{LOCAL.ref}</p>
      </div>
      <div className="local-cta">
        <a className="btn btn-accent" href={MAPA} target="_blank" rel="noopener">Abrir no mapa</a>
        <a className="btn btn-ghost btn-wa" href={`https://wa.me/${WA_RESTAURANTE}`} target="_blank" rel="noopener">{WA_LEGIVEL}</a>
      </div>
    </motion.div>
  );
}

/* ---------- 4. Reservar ---------- */
function Reservar({ night, setNight, guest }) {
  const [people, setPeople] = useState(2);
  const [name, setName] = useState(guest);
  const ready = !!WA_RESTAURANTE;
  const send = (ev) => {
    ev.preventDefault();
    if (!ready) return;
    const e = EVENTS[night];
    const text = `Olá! Gostaria de reservar mesa para a ${e.title} (${e.when}), para ${people} ${people === 1 ? 'pessoa' : 'pessoas'}. Nome: ${name.trim()}.`;
    window.open(`https://wa.me/${WA_RESTAURANTE}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return (
    <section id="reservar" className="sec">
      <SecHead eyebrow="Reservar" title="Peça a sua mesa" text="O pedido segue pelo WhatsApp para o ABT Restaurante, que confirma a disponibilidade." />
      <form className="card form" onSubmit={send} autoComplete="on">
        <div className="seg" role="radiogroup" aria-label="Noite">
          {Object.entries(EVENTS).map(([k, v]) => (
            <button key={k} type="button" role="radio" aria-checked={night === k} className={night === k ? 'on' : ''} onClick={() => setNight(k)}>
              {night === k && <motion.i layoutId="seg" className="seg-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span>{v.title}</span>
            </button>
          ))}
        </div>
        <div className="people">
          <span>Número de pessoas</span>
          <div className="stepper">
            <button type="button" onClick={() => setPeople((p) => Math.max(1, p - 1))} aria-label="Menos uma pessoa">−</button>
            <AnimatePresence mode="popLayout" initial={false}><motion.b key={people} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}>{people}</motion.b></AnimatePresence>
            <button type="button" onClick={() => setPeople((p) => Math.min(20, p + 1))} aria-label="Mais uma pessoa">+</button>
          </div>
        </div>
        <label>O seu nome<input value={name} onChange={(x) => setName(x.target.value)} autoComplete="name" maxLength={60} required /></label>
        <button className="btn btn-accent btn-wa" type="submit" aria-disabled={!ready}>Pedir reserva pelo WhatsApp</button>
        {!ready && <p className="note">O contacto de reservas será indicado em breve. Nessa altura, este botão abre o WhatsApp com a noite, o número de pessoas e o seu nome já escritos.</p>}
      </form>
    </section>
  );
}

const themeNow = () => (Date.now() < new Date('2026-12-25T06:00:00+01:00').getTime() ? 'natal' : 'ano-novo');

/* ---------- Página ---------- */
function Convite() {
  const reduce = useReducedMotion();
  const guest = useMemo(guestFromUrl, []);
  const [intro, setIntro] = useState(() => { try { return !reduce && !sessionStorage.getItem('abt-intro'); } catch { return !reduce; } });
  const [play, setPlay] = useState(!intro);
  const [solid, setSolid] = useState(false);
  const [theme, setThemeRaw] = useState(themeNow);
  const [mood, setMood] = useState(theme);
  const [sheet, setSheet] = useState(null);
  const [night, setNight] = useState(theme);
  const setTheme = useCallback((t) => { setThemeRaw(t); setNight(t); setMood(t); }, []);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const endIntro = useCallback(() => { setIntro(false); setPlay(true); try { sessionStorage.setItem('abt-intro', '1'); } catch { /* sem armazenamento */ } }, []);
  useEffect(() => { const f = () => setSolid(scrollY > 60); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { document.body.style.overflow = intro ? 'hidden' : ''; }, [intro]);

  const toReserve = (id) => { setNight(id); setSheet(null); setTimeout(() => go('reservar'), 250); };
  const toInvite = (id) => { setNight(id); setSheet(null); setTimeout(() => go('convidar'), 250); };

  return (
    <>
      {intro && <Intro onDone={endIntro} theme={theme} />}
      <div className={`mood mood-${mood} theme-${theme}`} aria-hidden="true"><i className="m-natal" /><i className="m-ano-novo" /></div>
      <LuzesReais fixed under="header.top" />
      <FestaFX />
      <Neve />
      <motion.div className="progress" style={{ scaleX: progress }} aria-hidden="true" />
      <header className={`top${solid ? ' solid' : ''}`}>
        <button type="button" className="brand" onClick={() => go('inicio')}><span className="logo-wrap"><img src="./kit/selo-cor.svg" alt="" className="top-logo" />{theme === 'natal' && <Gorro className="gorro-top" />}</span><span>ABT Restaurante</span></button>
        <span className="top-ev"><span className="top-date">24 e 31 de dezembro · </span><b>Bairro Azul</b></span>
      </header>
      <main>
        <Hero guest={guest} play={play} theme={theme} setTheme={setTheme} />
        <Festas onOpen={setSheet} setMood={setMood} />
        <Ambiente theme={theme} />
        <Comidas theme={theme} setTheme={setTheme} />
        <section id="casa" className="sec">
          <SecHead eyebrow="O seu lugar" title="Onde vai celebrar" />
          <Stories items={CASA} label="A casa" dur={4600} />
          <Local />
        </section>
        <Convidar night={night} setNight={setNight} />
        <Reservar night={night} setNight={setNight} guest={guest} />
      </main>
      <footer className={`foot foot-${theme}`}>
        <figure className={`foot-foto foot-foto-${theme}`}>
          {theme === 'natal'
            ? <img src="./festas/natal-arvore.webp" alt="Árvore de Natal iluminada" width="1000" height="1000" loading="lazy" />
            : <img src="./festas/ano-estrelinhas-m.webp" alt="Estrelinhas acesas na Passagem de Ano" width="1200" height="1800" loading="lazy" />}
        </figure>
        <img src="./kit/logo-horizontal-negativo.svg" alt="ABT Restaurante" className="foot-logo" />
        <p className="foot-name">Até já, à mesa.</p>
        <p className="foot-contact">{LOCAL.zona} · {LOCAL.ref}<br /><a href={`https://wa.me/${WA_RESTAURANTE}`} target="_blank" rel="noopener">WhatsApp {WA_LEGIVEL}</a></p>
        <p className="legal">Esta página não usa cookies nem guarda dados pessoais.</p>
        <p className="powered">Feito por ABT Studio</p>
      </footer>
      <nav className="bar" aria-label="Navegação">
        <button type="button" onClick={() => go('inicio')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg>Início</button>
        <button type="button" onClick={() => go('festas')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 5 5.6.8-4 3.9 1 5.5L12 15.6 7 18.2l1-5.5-4-3.9 5.6-.8z" /></svg>Festas</button>
        <button type="button" onClick={() => go('comidas')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M16 3c-2 1-3 4-3 7h3v11" /></svg>Menu</button>
        <button type="button" onClick={() => go('casa')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M5 20V9l7-5 7 5v11M10 20v-6h4v6" /></svg>A casa</button>
        <button type="button" className="bar-cta" onClick={() => go('reservar')}>Reservar</button>
      </nav>
      <Sheet id={sheet} onClose={() => setSheet(null)} onReserve={toReserve} onInvite={toInvite} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<Convite />);
