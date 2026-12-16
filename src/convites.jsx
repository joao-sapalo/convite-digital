import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { motion, AnimatePresence, useMotionValue, animate, useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { Selo } from './Logos.jsx';
import './convites.css';

// Datas reais; hora, ementa e contacto ainda não foram dados: ficam por indicar
const INVITES = {
  natal: {
    tab: 'Véspera de Natal',
    title: 'Véspera de Natal',
    date: 'Quinta-feira, 24 de dezembro de 2026',
    target: '2026-12-24T00:00:00+01:00',
    text: 'Uma mesa posta para quem mais gosta. Venha cear connosco na noite de consoada.',
    fx: 'luzes',
  },
  'ano-novo': {
    tab: 'Passagem de Ano',
    title: 'Passagem de Ano',
    date: 'Quinta-feira, 31 de dezembro de 2026',
    target: '2027-01-01T00:00:00+01:00',
    text: 'Despedimo-nos de 2026 à mesa e recebemos 2027 juntos, com a cozinha da casa.',
    fx: 'confetes',
  },
};
const DETAILS = [['Hora', 'A indicar'], ['Ementa', 'A indicar'], ['Reservas', 'Contacto a indicar']];
const EASE = [0.22, 1, 0.36, 1];

const list = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.9 } }, exit: { transition: { staggerChildren: 0.02, staggerDirection: -1 } } };
const item = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.25 } },
};

function Confetti({ on }) {
  const N = 140, ref = useRef();
  const seeds = useMemo(() => Array.from({ length: N }, () => ({
    x: (Math.random() - 0.5) * 7, z: (Math.random() - 0.5) * 3, ph: Math.random(), sp: 0.08 + Math.random() * 0.1, r: Math.random() * 6, c: Math.random(),
  })), []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const colors = useMemo(() => ['#F7801E', '#FFFFFF', '#FFF3DC', '#FFB066'].map((c) => new THREE.Color(c)), []);
  useEffect(() => { seeds.forEach((s, i) => ref.current.setColorAt(i, colors[Math.floor(s.c * colors.length)])); ref.current.instanceColor.needsUpdate = true; }, []);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const p = (t * s.sp + s.ph) % 1;
      tmp.position.set(s.x + Math.sin(t + s.r) * 0.3, 3.2 - p * 6.4, s.z);
      tmp.rotation.set(t * 2 + s.r, t * 1.3 + s.r, s.r);
      tmp.scale.setScalar(on ? 1 : 0.0001);
      tmp.updateMatrix(); ref.current.setMatrixAt(i, tmp.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[null, null, N]}>
      <planeGeometry args={[0.08, 0.14]} />
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.4} metalness={0.2} emissive="#3a1a00" />
    </instancedMesh>
  );
}

function Rig({ reveal, children }) {
  const g = useRef();
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    g.current.rotation.y = Math.sin(t * 0.6) * 0.35 - (1 - reveal.get()) * 2.2;
    g.current.position.y = 0.15 + Math.sin(t * 1.1) * 0.06;
  });
  return <group ref={g}>{children}</group>;
}

function Scene3D({ fx, reveal }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7], fov: 34 }} gl={{ antialias: true }}>
      <color attach="background" args={['#171717']} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <pointLight position={[0, -1, 3]} intensity={6} color="#F7801E" distance={8} />
      <Rig reveal={reveal}><Selo scene={0} reveal={reveal} /></Rig>
      {fx === 'luzes'
        ? <Sparkles count={90} scale={[8, 6, 3]} size={3.4} speed={0.25} color="#FFD9A0" />
        : <Confetti on />}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -2]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 1, 0]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer form="ring" intensity={2.4} position={[2.5, 3, 5]} scale={2.5} />
      </Environment>
      <EffectComposer><Bloom mipmapBlur luminanceThreshold={1} intensity={0.8} /></EffectComposer>
    </Canvas>
  );
}

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const ms = Math.max(0, new Date(target).getTime() - now);
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60, done: ms === 0 };
}

const fromHash = () => (location.hash.slice(1) in INVITES ? location.hash.slice(1) : 'natal');

function App() {
  const [id, setId] = useState(fromHash);
  const [copied, setCopied] = useState(false);
  const I = INVITES[id];
  const reveal = useMotionValue(0);
  const reduce = useReducedMotion();
  const cd = useCountdown(I.target);

  useEffect(() => {
    history.replaceState(null, '', '#' + id);
    if (reduce) { reveal.set(1); return; }
    reveal.set(0);
    const c = animate(reveal, 1, { duration: 2.6, ease: EASE, delay: 0.1 });
    return () => c.stop();
  }, [id, reduce]);
  useEffect(() => { const h = () => setId(fromHash()); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);

  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { setCopied(false); }
  };

  return (
    <main className="inv">
      <nav className="switch" aria-label="Convites">
        {Object.entries(INVITES).map(([k, v]) => (
          <button key={k} className={k === id ? 'on' : ''} aria-pressed={k === id} onClick={() => setId(k)}>
            {k === id && <motion.i layoutId="sw" className="pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span>{v.tab}</span>
          </button>
        ))}
      </nav>

      <article className="card">
        <div className="art"><Scene3D fx={I.fx} reveal={reveal} /></div>
        <AnimatePresence mode="wait">
          <motion.div key={id} className="copy" variants={list} initial="hidden" animate="show" exit="exit">
            <motion.p variants={item} className="from">ABT Restaurante convida</motion.p>
            <motion.h1 variants={item}>{I.title}</motion.h1>
            <motion.p variants={item} className="date">{I.date}</motion.p>
            <motion.p variants={item} className="text">{I.text}</motion.p>
            <motion.div variants={item} className="count" aria-live="polite">
              {cd.done ? <strong>É hoje!</strong> : [['dias', cd.d], ['horas', cd.h], ['min', cd.m], ['seg', cd.s]].map(([l, v]) => (
                <span key={l}><b>{String(v).padStart(2, '0')}</b>{l}</span>
              ))}
            </motion.div>
            <motion.dl variants={item} className="details">
              {DETAILS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </motion.dl>
            <motion.div variants={item} className="actions">
              <span className="btn" aria-disabled="true">Reservar mesa</span>
              <button className="ghost" onClick={share}>{copied ? 'Ligação copiada' : 'Copiar ligação'}</button>
            </motion.div>
            <motion.p variants={item} className="note">O botão de reserva liga-se ao contacto do restaurante quando ele for indicado.</motion.p>
          </motion.div>
        </AnimatePresence>
      </article>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
