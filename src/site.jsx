import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent, animate, useReducedMotion,
} from 'framer-motion';
import { Entrada, HeaderSelo } from './Entrada.jsx';
import { FestaFaixa, Festas, Brilhos, foto } from './Festas.jsx';
import Neve from './Neve.jsx';
import FestaFX, { LuzesReais } from './FestaFX.jsx';
import { DISHES, CATS } from './menu-data.js';
import './site.css';

const EASE = [0.22, 1, 0.36, 1];

// Contactos do restaurante. O horário é uma proposta, a confirmar pelo restaurante.
const WA = '244950927501';
const WA_TXT = '950 927 501';
const MORADA = 'Bairro Azul, Luanda';
const MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('EasyDNA Angola, Bairro Azul, Luanda')}`;
const HORARIO = ['Terça a domingo, das 12h00 às 23h00', 'À segunda-feira está fechado'];
const PEDIDO = 'Olá! Gostaria de reservar uma mesa no ABT Restaurante.';
const up = { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } };
const img = (id, small) => `./menu/${id}${small ? '-p' : ''}.webp`;

/* ---------- Menu: galeria horizontal guiada pelo scroll ---------- */
function Plate({ d, i, n, prog, onOpen, w }) {
  // posição local do prato: -1 (à esquerda) .. 0 (no centro) .. 1 (à direita)
  const local = useTransform(prog, (p) => i - p * (n - 1));
  const rotY = useTransform(local, [-1, 0, 1], [28, 0, -28]);
  const scale = useTransform(local, [-1, 0, 1], [0.82, 1, 0.82]);
  const imgX = useTransform(local, [-1, 1], ['12%', '-12%']);
  const textX = useTransform(local, [-1, 0, 1], [-120, 0, 120]);
  const textO = useTransform(local, [-0.6, 0, 0.6], [0, 1, 0]);
  return (
    <article className="plate" style={{ width: `${w}%` }} aria-roledescription="prato" aria-label={`${i + 1} de ${n}: ${d.name}`}>
      <motion.button className="photo" style={{ rotateY: rotY, scale }} onClick={() => onOpen(d)} aria-label={`Ver ${d.name} em grande`}>
        <motion.img src={img(d.id)} alt={d.name} style={{ x: imgX }} draggable="false" />
        <span className="steam" aria-hidden="true"><i /><i /><i /></span>
      </motion.button>
      <motion.div className="info" style={{ x: textX, opacity: textO }}>
        <span className="num">{String(i + 1).padStart(2, '0')} · {d.cat}</span>
        <h3>{d.name}</h3>
        <p>{d.desc}</p>
        <ul className="tags">{d.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="row">
          <button className="btn small" onClick={() => onOpen(d)}>Ver o prato</button>
          <span className="price">Preço a indicar</span>
        </div>
      </motion.div>
    </article>
  );
}

function Menu({ onOpen }) {
  const [cat, setCat] = useState('Todos');
  const list = useMemo(() => DISHES.filter((d) => cat === 'Todos' || d.cat === cat), [cat]);
  const n = list.length;
  const ref = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const prog = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const x = useTransform(prog, (p) => `${(-p * (n - 1) * 100) / n}%`);
  const stops = n > 1 ? list.map((_, i) => i / (n - 1)) : [0, 1];
  const bg = useTransform(prog, stops, n > 1 ? list.map((d) => d.bg) : [list[0].bg, list[0].bg]);
  const [cur, setCur] = useState(0);
  useMotionValueEvent(prog, 'change', (p) => setCur(Math.min(n - 1, Math.round(p * (n - 1)))));
  const bar = useTransform(prog, [0, 1], ['0%', '100%']);

  const go = (i) => {
    const el = ref.current, top = el.getBoundingClientRect().top + scrollY;
    const span = el.offsetHeight - innerHeight;
    scrollTo({ top: top + (n > 1 ? (i / (n - 1)) * span : 0), behavior: 'smooth' });
  };
  const pick = (c) => { setCat(c); requestAnimationFrame(() => go(0)); };

  return (
    <section id="menu" ref={ref} className="menu" style={{ height: `${Math.max(1, n) * 100 + 30}vh` }}>
      <motion.div className="menu-pin" style={{ backgroundColor: bg }}>
        <div className="menu-head">
          <div>
            <p className="eyebrow">O menu</p>
            <h2>Os pratos da casa</h2>
          </div>
          <div className="chips" role="group" aria-label="Filtrar o menu">
            {CATS.map((c) => (
              <button key={c} className={c === cat ? 'on' : ''} aria-pressed={c === cat} onClick={() => pick(c)}>
                {c === cat && <motion.i layoutId="chip" className="chip-bg" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span>{c}</span>
              </button>
            ))}
          </div>
        </div>
        <motion.div className="track" style={{ x, width: `${n * 100}%` }} key={cat}>
          {list.map((d, i) => <Plate key={d.id} d={d} i={i} n={n} prog={prog} onOpen={onOpen} w={100 / n} />)}
        </motion.div>
        <div className="menu-foot">
          <button className="nav-btn" onClick={() => go(Math.max(0, cur - 1))} aria-label="Prato anterior" disabled={cur === 0}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <div className="progress"><motion.i style={{ width: bar }} /></div>
          <span className="count">{String(cur + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
          <button className="nav-btn" onClick={() => go(Math.min(n - 1, cur + 1))} aria-label="Prato seguinte" disabled={cur === n - 1}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- Prato em grande ---------- */
function DishView({ d, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, []);
  return (
    <motion.div className="dish" role="dialog" aria-modal="true" aria-label={d.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ backgroundColor: d.bg }}>
      <motion.img src={img(d.id)} alt="" initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1.05, opacity: 1 }} transition={{ duration: 1.6, ease: EASE }} />
      <div className="dish-shade" />
      <motion.div className="dish-copy" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 0.9, ease: EASE }}>
        <span className="num">{d.cat}</span>
        <h3>{d.name}</h3>
        <p>{d.desc}</p>
        <ul className="tags">{d.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        <a className="btn" href="#reservas" onClick={onClose}>Reservar mesa</a>
      </motion.div>
      <button className="close" onClick={onClose} aria-label="Fechar" autoFocus><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
    </motion.div>
  );
}

/* ---------- Página ---------- */
function Reveal({ children, className, as = 'div', ...rest }) {
  const C = motion[as];
  return <C className={className} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={{ show: { transition: { staggerChildren: 0.1 } } }} {...rest}>{children}</C>;
}

const ROUTE = [['inicio', 'Chegada'], ['menu', 'À mesa'], ['casa', 'A casa'], ['eventos', 'Festas'], ['reservas', 'Reservar']];
function Route() {
  const [on, setOn] = useState('inicio');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: '-45% 0px -45% 0px' });
    ROUTE.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="route" aria-label="Percurso da visita">
      {ROUTE.map(([id, t]) => (
        <a key={id} href={`#${id}`} className={on === id ? 'on' : ''} aria-current={on === id ? 'step' : undefined}>
          <span>{t}</span>{on === id && <motion.i layoutId="route-dot" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}<b />
        </a>
      ))}
    </nav>
  );
}

function Site() {
  const [open, setOpen] = useState(null);
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 40));
  return (
    <>
      <header className={`top ${solid ? 'solid' : ''}`}>
        <a href="#inicio" className="logo" aria-label="ABT Restaurante, início"><HeaderSelo /><span className="wm"><b>ABT</b><small>Restaurante</small></span></a>
        <nav aria-label="Secções">
          <a href="#menu">Menu</a><a href="#casa">A casa</a><a href="#eventos">Eventos</a><a href="#reservas" className="pill">Reservar</a>
        </nav>
      </header>
      <LuzesReais fixed under="header.top" />
      <FestaFX />
      <Neve />
      <Route />
      <main>
        <Entrada />
        <FestaFaixa />
        <Menu onOpen={setOpen} />

        <Reveal as="section" id="casa" className="casa festivo" style={{ '--fundo': `url(${new URL(foto('natal-bolas'), location.href).href})` }}>
          <motion.div variants={up} className="casa-img"><img src={img('peixe-grelhado')} alt="Peixe grelhado com acompanhamentos" /></motion.div>
          <div className="casa-copy">
            <motion.p variants={up} className="eyebrow">A casa</motion.p>
            <motion.h2 variants={up}>Cozinha angolana, para partilhar.</motion.h2>
            <motion.p variants={up}>Pratos da terra com tempo de panela, grelhados no ponto e uma mesa onde todos cabem. O funge chega quente, o jindungo fica ao lado: cada um põe a gosto.</motion.p>
          </div>
        </Reveal>

        <Festas />

        <Reveal as="section" id="reservas" className="reservas festivo" style={{ '--fundo': `url(${new URL(foto('ano-brinde'), location.href).href})` }}>
          <Brilhos few />
          <motion.h2 variants={up}>Reserve a sua mesa</motion.h2>
          <motion.dl variants={up}>
            <div><dt>Telefone e WhatsApp</dt><dd><a href={`https://wa.me/${WA}`} target="_blank" rel="noopener">{WA_TXT}</a></dd></div>
            <div><dt>Morada</dt><dd><a href={MAPA} target="_blank" rel="noopener">{MORADA}</a></dd></div>
            <div><dt>Horário</dt><dd>{HORARIO[0]}<small>{HORARIO[1]}</small></dd></div>
          </motion.dl>
          <motion.div variants={up} className="res-cta">
            <a className="btn dark" href={`https://wa.me/${WA}?text=${encodeURIComponent(PEDIDO)}`} target="_blank" rel="noopener">Reservar pelo WhatsApp</a>
            <a className="btn outline" href={MAPA} target="_blank" rel="noopener">Ver no mapa</a>
          </motion.div>
        </Reveal>
      </main>
      <footer className="foot">
        <img src="./kit/logo-horizontal-negativo.svg" alt="ABT Restaurante" />
        <span>{MORADA} · <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener">WhatsApp {WA_TXT}</a> · Feito por ABT Studio</span>
      </footer>
      <AnimatePresence>{open && <DishView d={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Site />);
