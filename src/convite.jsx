// Convite digital do ABT Restaurante: um envelope que se abre, a casa em vídeo e as duas noites de festa.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, animate, useReducedMotion } from 'framer-motion';
import { Selo } from './Logos.jsx';
import { DISHES } from './menu-data.js';
import './convite.css';

const EASE = [0.22, 1, 0.36, 1];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const up = { hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } };
const stagger = { show: { transition: { staggerChildren: 0.12 } } };

// Datas confirmadas; hora, ementa, preço e contacto ainda por indicar.
const NIGHTS = [
  { id: 'natal', day: '24', month: 'DEZ', title: 'Véspera de Natal', date: 'Quinta-feira, 24 de dezembro de 2026', at: '2026-12-24T00:00:00+01:00', ics: ['20261224', '20261225'], line: 'A consoada servida à angolana, com a família à mesa.' },
  { id: 'ano-novo', day: '31', month: 'DEZ', title: 'Passagem de Ano', date: 'Quinta-feira, 31 de dezembro de 2026', at: '2026-12-31T00:00:00+01:00', ics: ['20261231', '20270101'], line: 'Jantar, brinde à meia-noite e o ano novo a começar à mesa.' },
];
const DETAILS = [['Hora', 'A indicar'], ['Ementa', 'A indicar'], ['Preço por pessoa', 'A indicar']];

/* ---------- Selo 3D (lacre do envelope) ---------- */
function SpinningSelo({ speed = 0.8 }) {
  const g = useRef();
  const reveal = useMotionValue(0);
  useEffect(() => { animate(reveal, 1, { duration: 2, ease: EASE, delay: 0.2 }); }, []);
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

/* ---------- 1. Envelope ---------- */
function Envelope({ guest, onOpen }) {
  const [stage, setStage] = useState(0); // 0 fechado · 1 a abrir · 2 aberto
  const open = () => {
    if (stage) return;
    setStage(1);
    setTimeout(() => { setStage(2); onOpen(); }, 1900);
  };
  return (
    <AnimatePresence>
      {stage < 2 && (
        <motion.div className="env-screen" exit={{ opacity: 0, transition: { duration: 0.7 } }}>
          <Lights count={26} />
          <motion.p className="env-kicker" initial={{ opacity: 0, y: -10 }} animate={{ opacity: stage ? 0 : 1, y: 0 }} transition={{ delay: 0.4 }}>Tem um convite</motion.p>
          <motion.div className="env" initial={{ y: 60, opacity: 0, rotate: -3 }} animate={{ y: stage ? 40 : 0, opacity: 1, rotate: 0 }} transition={{ duration: 1, ease: EASE }}>
            <div className="env-back" />
            <motion.div className="env-card" animate={{ y: stage ? '-62%' : '0%' }} transition={{ delay: 0.75, duration: 1, ease: EASE }}>
              <span>ABT Restaurante</span>
              <b>Natal &amp; Ano Novo</b>
            </motion.div>
            <div className="env-front"><span className="env-to">Para: <b>{guest || 'si'}</b></span></div>
            <motion.div className="env-flap" animate={{ rotateX: stage ? 180 : 0, zIndex: stage ? 1 : 4 }} transition={{ delay: 0.35, duration: 0.7, ease: EASE }} />
            <motion.button className="env-seal" onClick={open} aria-label="Abrir o convite" animate={{ scale: stage ? 0 : 1, opacity: stage ? 0 : 1 }} transition={{ duration: 0.4 }}>
              <SeloCanvas className="seal-3d" speed={0.9} />
            </motion.button>
          </motion.div>
          <motion.button className="btn env-btn" onClick={open} initial={{ opacity: 0 }} animate={{ opacity: stage ? 0 : 1 }} transition={{ delay: 1 }}>Abrir o convite</motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* luzes douradas a flutuar */
function Lights({ count = 30 }) {
  const dots = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (i * 37) % 100, y: (i * 53) % 100, s: 3 + ((i * 7) % 9), d: 4 + ((i * 11) % 7), delay: (i % 9) * 0.6,
  })), [count]);
  return (
    <div className="lights" aria-hidden="true">
      {dots.map((p, i) => <i key={i} style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, animationDuration: `${p.d}s`, animationDelay: `${p.delay}s` }} />)}
    </div>
  );
}

/* ---------- 2. Abertura do convite ---------- */
function Intro({ guest, ready }) {
  return (
    <section className="intro">
      <Lights count={34} />
      <motion.div className="intro-copy" initial="hidden" animate={ready ? 'show' : 'hidden'} variants={stagger}>
        <motion.div variants={up}><SeloCanvas className="intro-selo" speed={0.6} /></motion.div>
        <motion.p variants={up} className="eyebrow">{guest ? `${guest}, é` : 'É'} com alegria que</motion.p>
        <motion.h1 variants={up}>o ABT Restaurante conta consigo para celebrar connosco.</motion.h1>
        <motion.p variants={up} className="intro-nights"><span>Véspera de Natal</span><i>·</i><span>Passagem de Ano</span></motion.p>
        <motion.p variants={up} className="muted">Desça para conhecer a casa.</motion.p>
      </motion.div>
      <span className="scroll-hint" aria-hidden="true"><i /></span>
    </section>
  );
}

/* ---------- 3. A casa, em vídeo guiado pelo scroll ---------- */
function Caption({ vt, at, children }) {
  const [a, b] = at;
  const o = useTransform(vt, [a, a + 0.5, b - 0.5, b], [0, 1, 1, 0]);
  const y = useTransform(vt, [a, b], [24, -24]);
  return <motion.div className="cap" style={{ opacity: o, y }}>{children}</motion.div>;
}

function Casa() {
  const ref = useRef(), video = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const vt = useMotionValue(0);
  useEffect(() => {
    const v = video.current;
    const src = matchMedia('(max-width: 820px)').matches ? './video/homepage-mobile.mp4' : './video/homepage.mp4';
    let url, alive = true;
    v.addEventListener('loadeddata', () => v.play().then(() => v.pause()).catch(() => {}), { once: true });
    fetch(src).then((r) => r.blob()).then((b) => { if (alive) { url = URL.createObjectURL(b); v.src = url; } }).catch(() => { if (alive) v.src = src; });
    let raf, cur = 0;
    const tick = () => {
      const D = v.duration || 16;
      const target = clamp(scrollYProgress.get()) * (D - 0.05);
      cur += (target - cur) * 0.18;
      if (v.readyState >= 2 && !v.seeking && Math.abs(v.currentTime - cur) > 0.015) v.currentTime = cur;
      vt.set(cur);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); if (url) URL.revokeObjectURL(url); };
  }, []);
  const fadeIn = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  const fadeOut = useTransform(scrollYProgress, [0.93, 1], [0, 1]);
  return (
    <section ref={ref} className="casa" aria-label="Conheça o restaurante">
      <div className="casa-pin">
        <video ref={video} className="casa-video" muted playsInline preload="auto" poster="./video/homepage-poster.webp" aria-hidden="true" tabIndex={-1} />
        <div className="casa-shade" />
        <Caption vt={vt} at={[-1, 3]}><p className="eyebrow">Conheça a casa</p><h2>A nossa porta está aberta.</h2></Caption>
        <Caption vt={vt} at={[3.2, 6.4]}><h2>Aqui recebemos como em família.</h2></Caption>
        <Caption vt={vt} at={[6.6, 11.6]}><h2>Uma sala acolhedora e um balcão à sua espera.</h2></Caption>
        <Caption vt={vt} at={[11.8, 17]}><h2>Pratos da terra, servidos à mesa.</h2></Caption>
        <motion.div className="casa-fade top" style={{ opacity: fadeIn }} />
        <motion.div className="casa-fade" style={{ opacity: fadeOut }} />
      </div>
    </section>
  );
}

/* ---------- 4. As duas noites ---------- */
function useCountdown(at) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(at).getTime() - now);
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60, done: ms === 0 };
}

function addToCalendar(n) {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ABT Restaurante//Convite//PT', 'BEGIN:VEVENT',
    `UID:${n.id}-2026@abt-restaurante`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;VALUE=DATE:${n.ics[0]}`, `DTEND;VALUE=DATE:${n.ics[1]}`,
    `SUMMARY:${n.title} no ABT Restaurante`, 'DESCRIPTION:Hora\\, ementa e morada a confirmar pelo restaurante.',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `abt-restaurante-${n.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function NightCard({ n, i }) {
  const c = useCountdown(n.at);
  return (
    <motion.article className={`night ${n.id}`} initial={{ opacity: 0, rotateY: i ? -35 : 35, y: 60 }} whileInView={{ opacity: 1, rotateY: 0, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 1.1, ease: EASE }}>
      {n.id === 'ano-novo' ? <Confetti /> : <Lights count={18} />}
      <div className="night-date"><b>{n.day}</b><span>{n.month}</span></div>
      <h3>{n.title}</h3>
      <p className="night-day">{n.date}</p>
      <p className="night-line">{n.line}</p>
      <div className="count" role="timer" aria-label={`Faltam ${c.d} dias e ${c.h} horas`}>
        {[[c.d, 'dias'], [c.h, 'horas'], [c.m, 'min'], [c.s, 'seg']].map(([v, l]) => (
          <div key={l}><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
        ))}
      </div>
      <dl>{DETAILS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <button className="btn ghost small" onClick={() => addToCalendar(n)}>Guardar no calendário</button>
    </motion.article>
  );
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: (i * 41) % 100, d: 5 + (i % 5), delay: (i % 7) * 0.7, r: (i * 47) % 360, c: ['#F7801E', '#FFD873', '#FFFFFF'][i % 3] })), []);
  return <div className="confetti" aria-hidden="true">{bits.map((b, i) => <i key={i} style={{ left: `${b.x}%`, background: b.c, animationDuration: `${b.d}s`, animationDelay: `${b.delay}s`, transform: `rotate(${b.r}deg)` }} />)}</div>;
}

function Nights() {
  return (
    <section className="nights" id="noites">
      <motion.div className="sec-head" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.5 }} variants={stagger}>
        <motion.p variants={up} className="eyebrow">Duas noites para celebrar</motion.p>
        <motion.h2 variants={up}>Escolha a sua noite.<br />Ou venha às duas.</motion.h2>
      </motion.div>
      <div className="night-grid">{NIGHTS.map((n, i) => <NightCard key={n.id} n={n} i={i} />)}</div>
    </section>
  );
}

/* ---------- 5. Os pratos, a arrastar ---------- */
function Pratos() {
  const wrap = useRef(), track = useRef();
  const [limit, setLimit] = useState(0);
  useEffect(() => {
    const f = () => setLimit(Math.max(0, track.current.scrollWidth - wrap.current.clientWidth));
    f(); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, []);
  const list = DISHES.filter((d) => d.id !== 'hamburguer');
  return (
    <section className="pratos">
      <motion.div className="sec-head" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.5 }} variants={stagger}>
        <motion.p variants={up} className="eyebrow">À mesa</motion.p>
        <motion.h2 variants={up}>Os sabores da nossa cozinha.</motion.h2>
        <motion.p variants={up} className="muted">Arraste para ver. A ementa das noites de festa será anunciada em breve.</motion.p>
      </motion.div>
      <div className="pr-wrap" ref={wrap}>
        <motion.div className="pr-track" ref={track} drag="x" dragConstraints={{ left: -limit, right: 0 }} dragElastic={0.08}>
          {list.map((d, i) => (
            <motion.figure key={d.id} className="pr" initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.8, ease: EASE }}>
              <img src={`./menu/${d.id}-p.webp`} alt={d.name} draggable="false" />
              <figcaption>{d.name}</figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- 6. Reserva e partilha ---------- */
function Reserva({ guest }) {
  const [night, setNight] = useState('natal');
  const [people, setPeople] = useState(2);
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = location.href.split('#')[0];
    const data = { title: 'Convite ABT Restaurante', text: 'Véspera de Natal e Passagem de Ano no ABT Restaurante.', url };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* partilha cancelada */ }
  };
  return (
    <section className="reserva" id="reserva">
      <motion.div className="res-card" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={stagger}>
        <motion.h2 variants={up}>Reserve o seu lugar{guest ? `, ${guest}` : ''}.</motion.h2>
        <motion.div variants={up} className="seg" role="radiogroup" aria-label="Noite">
          {NIGHTS.map((n) => (
            <button key={n.id} role="radio" aria-checked={night === n.id} className={night === n.id ? 'on' : ''} onClick={() => setNight(n.id)}>
              {night === n.id && <motion.i layoutId="seg" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span>{n.day} dez · {n.title}</span>
            </button>
          ))}
        </motion.div>
        <motion.div variants={up} className="people">
          <span>Pessoas</span>
          <button onClick={() => setPeople((p) => Math.max(1, p - 1))} aria-label="Menos uma pessoa">−</button>
          <motion.b key={people} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} aria-live="polite">{people}</motion.b>
          <button onClick={() => setPeople((p) => Math.min(20, p + 1))} aria-label="Mais uma pessoa">+</button>
        </motion.div>
        <motion.button variants={up} className="btn big" aria-disabled="true" title="Contacto de reservas a indicar">Pedir reserva pelo WhatsApp</motion.button>
        <motion.p variants={up} className="note">O contacto de reservas será indicado em breve. Nessa altura, este botão abre o WhatsApp com a noite e o número de pessoas já escritos.</motion.p>
        <motion.button variants={up} className="btn ghost" onClick={share}>{copied ? 'Ligação copiada' : 'Partilhar o convite'}</motion.button>
      </motion.div>
      <footer className="foot">
        <img src="./kit/logo-horizontal-negativo.svg" alt="ABT Restaurante" />
        <span>Feito por ABT Studio</span>
      </footer>
    </section>
  );
}

function Convite() {
  const guest = useMemo(() => (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 40), []);
  const [opened, setOpened] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => { document.body.style.overflow = opened ? '' : 'hidden'; }, [opened]);
  useEffect(() => { if (reduce) setOpened(true); }, []);
  return (
    <>
      {!reduce && <Envelope guest={guest} onOpen={() => setOpened(true)} />}
      <main>
        <Intro guest={guest} ready={opened} />
        <Casa />
        <Nights />
        <Pratos />
        <Reserva guest={guest} />
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Convite />);
