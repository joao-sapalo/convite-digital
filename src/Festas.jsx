// Natal e Passagem de Ano no site: faixa das festas abaixo do vídeo de entrada, noites em ecrã inteiro, mesas de festa e brilhos.
// Fotos em public/festas/ (tools/festas-img.mjs). Direitos de uso das fotos a confirmar antes da publicação final.
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion, useInView } from 'framer-motion';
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

/* ---------- Faixa das festas, logo abaixo do vídeo de entrada: as fotos passam sozinhas enquanto se vê ---------- */
const SLIDES = [
  // w, h: tamanho real da foto. A foto nítida nunca é mostrada maior do que isto (não estica, não perde qualidade);
  // o ecrã inteiro fica com a mesma foto desfocada por trás.
  { img: 'natal-arvore', k: 'natal', date: '24 de dezembro', w: 1000, h: 1000 },
  { img: 'natal-maos', k: 'natal', date: '24 de dezembro', w: 740, h: 506 },
  { img: 'natal-bolas', k: 'natal', date: '24 de dezembro', w: 651, h: 447 },
  { img: 'ano-estrelinhas', k: 'ano-novo', date: '31 de dezembro', w: 1600, h: 2400 },
  { img: 'ano-brinde', k: 'ano-novo', date: '31 de dezembro', w: 755, h: 406 },
];
const SLIDE = 3.2; // segundos por foto

export function FestaFaixa() {
  const ref = useRef();
  const inView = useInView(ref, { amount: 0.35 });
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const small = mobile();
  const s = SLIDES[i], T = THEMES[s.k];

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setI((i + 1) % SLIDES.length), SLIDE * 1000);
    return () => clearTimeout(t);
  }, [i, inView, reduce]);
  // pré-carrega as fotos quando a faixa se aproxima
  useEffect(() => { if (inView) SLIDES.forEach((x) => { new Image().src = foto(x.img, small); }); }, [inView]);

  return (
    <section ref={ref} className="festa-faixa" aria-label="Natal e Passagem de Ano no ABT Restaurante">
      <AnimatePresence initial={false}>
        <motion.img key={s.img} className="fi-img fi-blur" src={foto(s.img, true)} alt="" aria-hidden="true"
          initial={{ opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: reduce ? 1.15 : 1.25 }} exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.1 }, scale: { duration: SLIDE + 1.4, ease: 'linear' } }} />
      </AnimatePresence>
      <div className="fi-shade" />
      <div className="fi-frame">
        <AnimatePresence initial={false}>
          <motion.img key={s.img} className="fi-foto" src={foto(s.img, small)} alt="" width={s.w} height={s.h}
            style={{ maxWidth: `min(${s.w}px, 100%)`, maxHeight: `min(${s.h}px, 100%)` }}
            initial={{ opacity: 0, y: 30, rotate: reduce ? 0 : 1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.9, ease: EASE }} />
        </AnimatePresence>
      </div>
      <Brilhos />
      <div className="fi-copy">
        <p className="fi-kicker">ABT Restaurante · Festas</p>
        <AnimatePresence mode="wait">
          <motion.div key={s.k} className="fi-title" initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }} transition={{ duration: 0.8, ease: EASE }}>
            <span className="fi-feliz">{T.intro}</span>
            <h2>{lines(T.title)}</h2>
            <p className="fi-date">{s.date}</p>
          </motion.div>
        </AnimatePresence>
        <div className="cta">
          <a className="btn" href="#eventos">Ver as festas</a>
          <a className="btn ghost" href="#reservas">Reservar mesa</a>
        </div>
      </div>
      <div className="fi-dots" aria-hidden="true">
        {SLIDES.map((x, j) => (
          <b key={x.img}>{j === i && inView && <motion.i key={i} initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: reduce ? 0 : SLIDE, ease: 'linear' }} />}{j < i && <i style={{ width: '100%' }} />}</b>
        ))}
      </div>
    </section>
  );
}

/* ---------- Uma noite em ecrã inteiro, com a foto em parallax ---------- */
function Noite({ k, img, date, side, pos, w, h }) {
  const ref = useRef();
  const T = THEMES[k];
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.06]);
  const fy = useTransform(scrollYProgress, [0, 1], ['6%', '-6%']);
  return (
    <section ref={ref} className={`noite ${side || ''}`} aria-label={k === 'natal' ? 'Véspera de Natal' : 'Passagem de Ano'}>
      <motion.img className={`noite-img ${w ? 'fi-blur' : ''}`} src={foto(img, !!w || mobile())} alt="" style={{ y, scale, objectPosition: pos }} />
      <div className="noite-shade" />
      {w && (
        <motion.img className="noite-foto" src={foto(img)} alt="" width={w} height={h} style={{ y: fy }}
          initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1, ease: EASE }} />
      )}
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
          <img src={foto(id)} alt={t} loading="lazy" />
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
      <Noite k="natal" img="natal-enfeitar" date="24 de dezembro" pos="50% 50%" w={679} h={452} />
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
