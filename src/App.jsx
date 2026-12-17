import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, animate, useReducedMotion } from 'framer-motion';
import Stage from './Stage.jsx';
import Flat from './Flat.jsx';
import { LOGOS, SCENES } from './data.js';

const DUR = 7; // segundos por cena em modo automático
const EASE = [0.22, 1, 0.36, 1];

const list = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } }, exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } } };
const item = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
  exit: { opacity: 0, y: -16, filter: 'blur(6px)', transition: { duration: 0.3 } },
};

const flatProps = (l) => ({
  id: l.id, bg: l.bg,
  fg: l.id === 'selo' ? '#FFFFFF' : l.ink,
  accent: l.id === 'brasa' ? '#F3A260' : l.accent,
});

const idxFromHash = () => Math.max(0, LOGOS.findIndex((l) => '#' + l.id === location.hash));

export default function App({ only }) {
  const logos = only ? LOGOS.filter((l) => l.id === only) : LOGOS;
  const [li, setLi] = useState(() => (only ? 0 : idxFromHash()));
  const [si, setSi] = useState(0);
  const [play, setPlay] = useState(true);
  const reduce = useReducedMotion();
  const reveal = useMotionValue(0);
  const L = logos[li];

  // Revelação 3D conduzida pelo framer-motion
  useEffect(() => {
    if (si !== 0) return;
    if (reduce) { reveal.set(1); return; }
    reveal.set(0);
    const c = animate(reveal, 1, { duration: 2.8, ease: EASE, delay: 0.2 });
    return () => c.stop();
  }, [li, si === 0, reduce]);

  useEffect(() => { if (!only) history.replaceState(null, '', '#' + L.id); }, [L.id]);
  useEffect(() => {
    if (only) return;
    const h = () => { setLi(idxFromHash()); setSi(0); };
    addEventListener('hashchange', h); return () => removeEventListener('hashchange', h);
  }, []);

  const next = useCallback(() => {
    setSi((s) => {
      if (s < SCENES.length - 1) return s + 1;
      setLi((l) => (l + 1) % logos.length); return 0;
    });
  }, []);
  const prev = useCallback(() => {
    setSi((s) => {
      if (s > 0) return s - 1;
      setLi((l) => (l + logos.length - 1) % logos.length); return SCENES.length - 1;
    });
  }, []);
  const pick = (i) => { setLi(i); setSi(0); };

  useEffect(() => {
    if (!play || reduce) return;
    const t = setTimeout(next, DUR * 1000);
    return () => clearTimeout(t);
  }, [play, li, si, reduce, next]);

  useEffect(() => {
    const k = (e) => {
      if (e.target.closest('input,textarea')) return;
      if (e.key === 'ArrowRight') { next(); setPlay(false); }
      if (e.key === 'ArrowLeft') { prev(); setPlay(false); }
      if (e.key === ' ') { e.preventDefault(); setPlay((p) => !p); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [next, prev]);

  return (
    <motion.div className="app" animate={{ color: L.ink, backgroundColor: L.bg }} transition={{ duration: 0.8 }} style={{ '--muted': L.muted, '--accent': L.accent, '--accent-text': L.accentText || L.accent, '--btn': L.btnInk, '--card': L.card }}>
      <div className="stage"><Stage logo={L} scene={si} reveal={reveal} /></div>

      <header className="top">
        <div className="brand">
          <strong>ABT Restaurante</strong>
          <span>{only ? 'Logótipo da casa' : 'Propostas de logotipo 3D'} · <a href="./convites.html">Convites</a> · <a href="./kit.html">Kit do Selo</a> · <a href="./site.html">Site</a> · <a href="./convite.html">Convite</a></span>
        </div>
        {!only && <nav className="logos" aria-label="Propostas">
          {LOGOS.map((l, i) => (
            <button key={l.id} className={i === li ? 'on' : ''} onClick={() => pick(i)} aria-pressed={i === li}>
              <Flat {...flatProps(l)} size={22} />
              <span>{l.name}</span>
              {i === li && <motion.i layoutId="pill" className="pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            </button>
          ))}
        </nav>}
      </header>

      <AnimatePresence mode="wait">
        {si < 4 ? (
          <motion.section key={`${li}-${si}`} className="panel" variants={list} initial="hidden" animate="show" exit="exit">
            <Scene L={L} si={si} li={li} only={only} total={logos.length} />
          </motion.section>
        ) : (
          <motion.section key={`${li}-apps`} className="apps" variants={list} initial="hidden" animate="show" exit="exit">
            <Apps L={L} />
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="controls">
        <div className="scenes" role="tablist" aria-label="Cenas da apresentação">
          {SCENES.map((s, i) => (
            <button key={s} role="tab" aria-selected={i === si} className={i === si ? 'on' : ''} onClick={() => { setSi(i); setPlay(false); }}>
              <span>{s}</span>
              <b className="track">
                {i < si && <i style={{ width: '100%' }} />}
                {i === si && (
                  <motion.i key={`${li}-${si}-${play}`} initial={{ width: play && !reduce ? '0%' : '100%' }} animate={{ width: '100%' }} transition={{ duration: play && !reduce ? DUR : 0, ease: 'linear' }} />
                )}
              </b>
            </button>
          ))}
        </div>
        <div className="nav">
          <button onClick={() => { prev(); setPlay(false); }} aria-label="Cena anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button onClick={() => setPlay((p) => !p)} aria-label={play ? 'Pausar' : 'Reproduzir'}>
            {play ? <svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" /></svg> : <svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z" /></svg>}
          </button>
          <button onClick={() => { next(); setPlay(false); }} aria-label="Cena seguinte"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
      </footer>
    </motion.div>
  );
}

function Scene({ L, si, li, only, total }) {
  if (si === 0) return (
    <>
      <motion.p variants={item} className="kicker">{only ? 'O logótipo escolhido' : `Proposta ${li + 1} de ${total}`}</motion.p>
      <motion.h1 variants={item}>{L.name}</motion.h1>
      <motion.p variants={item} className="lead">{L.tagline}</motion.p>
      <motion.div variants={item} className="word">
        <span className="abt">ABT</span><span className="rest">Restaurante</span>
      </motion.div>
    </>
  );
  if (si === 1) return (
    <>
      <motion.p variants={item} className="kicker">{L.name}</motion.p>
      <motion.h2 variants={item}>Conceito</motion.h2>
      <motion.p variants={item}>{L.concept}</motion.p>
      <motion.h3 variants={item}>Motion</motion.h3>
      <motion.p variants={item}>{L.motion}</motion.p>
    </>
  );
  if (si === 2) return (
    <>
      <motion.p variants={item} className="kicker">{L.name}</motion.p>
      <motion.h2 variants={item}>Construção</motion.h2>
      <motion.p variants={item} className="muted">As peças afastam-se em profundidade para mostrar como o símbolo é montado.</motion.p>
      <ul className="parts">
        {L.parts.map(([a, b], i) => (
          <motion.li key={a} variants={item}><b style={{ background: i === L.parts.length - 1 ? 'var(--accent)' : 'currentColor' }} /><strong>{a}</strong><span>{b}</span></motion.li>
        ))}
      </ul>
    </>
  );
  return (
    <>
      <motion.p variants={item} className="kicker">{L.name}</motion.p>
      <motion.h2 variants={item}>Cor e letra</motion.h2>
      <div className="swatches">
        {L.palette.map(([n, h]) => (
          <motion.div key={h} variants={item} className="sw" whileHover={{ y: -6 }}>
            <i style={{ background: h }} />
            <strong>{n}</strong><span>{h}</span>
          </motion.div>
        ))}
      </div>
      <motion.div variants={item} className="type">
        <span style={{ fontWeight: 800 }}>Aa</span>
        <p><strong>Montserrat</strong><br />800 no nome, 600 nos títulos, 400 no texto</p>
      </motion.div>
      {L.why && <motion.p variants={item} className="why"><strong>Porquê esta cor.</strong> {L.why}</motion.p>}
      <motion.p variants={item} className="muted">{L.best}</motion.p>
    </>
  );
}

function Apps({ L }) {
  const f = flatProps(L);
  const invite = (title, date) => (
    <motion.article variants={item} className="card invite" whileHover={{ y: -8, rotate: -0.6 }}>
      <Flat {...f} size={58} />
      <p className="small">ABT Restaurante convida</p>
      <h3>{title}</h3>
      <p className="date">{date}</p>
      <span className="btn">Reservar mesa</span>
    </motion.article>
  );
  return (
    <>
      {invite('Véspera de Natal', '24 de dezembro')}
      {invite('Passagem de Ano', '31 de dezembro')}
      <motion.article variants={item} className="card icon" whileHover={{ y: -8 }}>
        <div className="tile" style={{ background: L.id === 'selo' ? '#FFF3DC' : L.bg }}><Flat {...f} size={70} /></div>
        <h3>App de gestão</h3>
        <p className="small">Ícone no telemóvel da equipa</p>
        <div className="tabs"><span>Mesas</span><span>Reservas</span><span>Cozinha</span></div>
      </motion.article>
      <motion.article variants={item} className="card site" whileHover={{ y: -8 }}>
        <div className="bar"><i /><i /><i /></div>
        <div className="head"><Flat {...f} size={30} /><strong>ABT Restaurante</strong></div>
        <nav><span>Ementa</span><span>Reservas</span><span>Eventos</span></nav>
        <h3>Site do restaurante</h3>
        <p className="small">Cabeçalho com o símbolo em 3D</p>
      </motion.article>
      <motion.p variants={item} className="note">Exemplos de aplicação. Textos a rever por um falante angolano.</motion.p>
    </>
  );
}
