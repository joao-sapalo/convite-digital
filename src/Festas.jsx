// Natal e Passagem de Ano no site: abertura festiva, noites em ecrã inteiro, mesas de festa e brilhos.
// Fotos em public/festas/ (tools/festas-img.mjs). Direitos de uso das fotos a confirmar antes da publicação final.
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { THEMES } from './festas-data.jsx';

const EASE = [0.22, 1, 0.36, 1];
const mobile = () => matchMedia('(max-width: 820px)').matches;
export const foto = (id, small) => `./festas/${id}${small ? '-m' : ''}.webp`;
const lines = (t) => t.split('\n').map((l, i) => <span key={i}>{l}<br /></span>);

/* ---------- Brilhos a cair (neve dourada): só CSS, posições fixas para não mudar a cada render ---------- */
const FLAKES = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37) % 100, size: 3 + ((i * 7) % 6), dur: 9 + ((i * 13) % 9), delay: -((i * 11) % 17), drift: ((i % 5) - 2) * 18, gold: i % 3 !== 0,
}));
export function Brilhos({ few }) {
  const list = few ? FLAKES.filter((_, i) => i % 2) : FLAKES;
  return (
    <span className="brilhos" aria-hidden="true">
      {list.map((f, i) => (
        <i key={i} className={f.gold ? 'gold' : ''} style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, '--drift': `${f.drift}px` }} />
      ))}
    </span>
  );
}

/* ---------- Abertura: as festas em ecrã inteiro antes de entrar no restaurante ---------- */
const SLIDES = [
  { img: 'natal-arvore', k: 'natal', date: '24 de dezembro', pos: '50% 40%' },
  { img: 'natal-maos', k: 'natal', date: '24 de dezembro', pos: '60% 50%' },
  { img: 'ano-estrelinhas', k: 'ano-novo', date: '31 de dezembro', pos: '50% 45%' },
  { img: 'ano-brinde', k: 'ano-novo', date: '31 de dezembro', pos: '50% 50%' },
];
const SLIDE = 2.6; // segundos por foto

export function FestaIntro({ onDone }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const small = mobile();
  const s = SLIDES[i], T = THEMES[s.k];

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => (i < SLIDES.length - 1 ? setI(i + 1) : onDone()), SLIDE * 1000 + (i === 0 ? 600 : 0));
    return () => clearTimeout(t);
  }, [i]);
  useEffect(() => {
    // rodar a roda, deslizar o dedo ou carregar numa tecla entra no restaurante
    // só um gesto a sério conta: roda com algum curso, ou o dedo a deslizar mais de 40 px
    const t0 = performance.now();
    let y0 = null;
    const go = () => { if (performance.now() - t0 > 700) onDone(); };
    const wheel = (e) => Math.abs(e.deltaY) > 12 && go();
    const start = (e) => { y0 = e.touches[0]?.clientY ?? null; };
    const move = (e) => { if (y0 != null && Math.abs((e.touches[0]?.clientY ?? y0) - y0) > 40) go(); };
    const key = (e) => ['Escape', 'Enter', 'ArrowDown', 'PageDown', ' '].includes(e.key) && go();
    addEventListener('wheel', wheel, { passive: true });
    addEventListener('touchstart', start, { passive: true });
    addEventListener('touchmove', move, { passive: true });
    addEventListener('keydown', key);
    return () => { removeEventListener('wheel', wheel); removeEventListener('touchstart', start); removeEventListener('touchmove', move); removeEventListener('keydown', key); };
  }, []);
  // pré-carrega as fotos seguintes
  useEffect(() => { SLIDES.forEach((x) => { new Image().src = foto(x.img, small); }); }, []);

  const festas = () => { onDone(); setTimeout(() => document.getElementById('eventos')?.scrollIntoView({ behavior: 'smooth' }), 650); };

  return (
    <motion.div className="festa-intro" role="dialog" aria-modal="true" aria-label="Natal e Passagem de Ano no ABT Restaurante"
      initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.7, ease: EASE } }}>
      <AnimatePresence initial={false}>
        <motion.img key={s.img} className="fi-img" src={foto(s.img, small)} alt="" style={{ objectPosition: s.pos }}
          initial={{ opacity: 0, scale: reduce ? 1 : 1.18 }} animate={{ opacity: 1, scale: reduce ? 1 : 1.04 }} exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.1 }, scale: { duration: SLIDE + 1.4, ease: 'linear' } }} />
      </AnimatePresence>
      <div className="fi-shade" />
      <Brilhos />
      <div className="fi-copy">
        <motion.p className="fi-kicker" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: EASE }}>
          ABT Restaurante · Festas
        </motion.p>
        <AnimatePresence mode="wait">
          <motion.div key={s.k} className="fi-title" initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }} transition={{ duration: 0.8, ease: EASE }}>
            <span className="fi-feliz">{T.intro}</span>
            <h1>{lines(T.title)}</h1>
            <p className="fi-date">{s.date}</p>
          </motion.div>
        </AnimatePresence>
        <motion.div className="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
          <button className="btn" onClick={onDone} autoFocus>Entrar no restaurante</button>
          <button className="btn ghost" onClick={festas}>Ver as festas</button>
        </motion.div>
      </div>
      <div className="fi-dots" aria-hidden="true">
        {SLIDES.map((x, j) => (
          <b key={x.img}>{j === i && <motion.i initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: SLIDE + (j === 0 ? 0.6 : 0), ease: 'linear' }} />}{j < i && <i style={{ width: '100%' }} />}</b>
        ))}
      </div>
      <button className="fi-skip" onClick={onDone}>Saltar</button>
    </motion.div>
  );
}

/* ---------- Uma noite em ecrã inteiro, com a foto em parallax ---------- */
function Noite({ k, img, date, side, pos }) {
  const ref = useRef();
  const T = THEMES[k];
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.22, 1.08, 1.22]);
  return (
    <section ref={ref} className={`noite ${side || ''}`} aria-label={k === 'natal' ? 'Véspera de Natal' : 'Passagem de Ano'}>
      <motion.img className="noite-img" src={foto(img, mobile())} alt="" style={{ y, scale, objectPosition: pos }} />
      <div className="noite-shade" />
      <Brilhos few />
      <motion.div className="noite-copy" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}
        variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
        <motion.span variants={up} className="noite-date">{date}</motion.span>
        <motion.p variants={up} className="fi-feliz">{T.intro}</motion.p>
        <motion.h2 variants={up}>{lines(T.title)}</motion.h2>
        <motion.p variants={up} className="noite-sub">{T.sub}</motion.p>
        <motion.div variants={up} className="cta">
          <a className="btn" href={`./convite.html#${k}`}>Ver o convite</a>
          <a className="btn ghost" href="#reservas">Reservar mesa</a>
        </motion.div>
      </motion.div>
    </section>
  );
}
const up = { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } };

/* ---------- Mesas de festa: faixa de fotos que desliza com o scroll ---------- */
const MESAS = [
  ['natal-enfeitar', 'Enfeitar a árvore'], ['ano-mesa-branca', 'Mesa de Ano Novo'], ['natal-bolas', 'Luzes de Natal'],
  ['ano-mesa-vermelha', 'Mesa posta para a festa'], ['natal-bola', 'A noite de 24'], ['ano-brinde', 'O brinde da meia-noite'],
];
function Mesas() {
  const ref = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['4%', '-30%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-30%', '4%']);
  const row = (list, x) => (
    <motion.div className="mesas-row" style={{ x }}>
      {list.map(([id, t], j) => (
        <figure key={`${id}-${j}`} className="mesa-foto">
          <img src={foto(id, true)} alt={t} loading="lazy" />
          <figcaption>{t}</figcaption>
        </figure>
      ))}
    </motion.div>
  );
  return (
    <section ref={ref} className="mesas" aria-label="Mesas de festa">
      <div className="mesas-head">
        <p className="eyebrow">Mesas de festa</p>
        <h2>Duas noites para celebrar à mesa.</h2>
      </div>
      {row([...MESAS, ...MESAS.slice(0, 2)], x1)}
      {row([...MESAS.slice(3), ...MESAS.slice(0, 4)], x2)}
    </section>
  );
}

/* ---------- Secção das festas: grinalda, as duas noites, mesas e convites ---------- */
export function Festas() {
  return (
    <div id="eventos" className="festas">
      <div className="grinalda" aria-hidden="true" style={{ backgroundImage: `url(${foto('natal-grinalda')})` }} />
      <header className="festas-head">
        <p className="eyebrow">Eventos</p>
        <h2>Natal e Passagem de Ano no ABT</h2>
        <p className="muted">Duas noites de festa, com a família e os amigos à mesa.</p>
      </header>
      <Noite k="natal" img="natal-arvore" date="24 de dezembro" pos="50% 35%" />
      <Noite k="ano-novo" img="ano-estrelinhas" date="31 de dezembro" side="right" pos="50% 40%" />
      <Mesas />
      <div className="ev-grid">
        {[['natal', 'Véspera de Natal', '24 de dezembro'], ['ano-novo', 'Passagem de Ano', '31 de dezembro']].map(([k, t, dt]) => (
          <motion.a key={k} href={`./convites.html#${k}`} className="ev" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: EASE }} whileHover={{ y: -10, rotate: -0.8 }}>
            <img src={`./convites/convite-${k}.png`} alt={`Convite: ${t}`} loading="lazy" />
            <span><b>{t}</b>{dt} · ver o convite</span>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
