import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles, useTexture } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useMotionTemplate, animate, useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { Selo } from './Logos.jsx';
import { PRATOS, vert, frag } from './MesaImersiva.jsx';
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
    dishes: ['peixe-grelhado', 'kizaca-funge', 'carne-salteada'],
  },
  'ano-novo': {
    tab: 'Passagem de Ano',
    title: 'Passagem de Ano',
    date: 'Quinta-feira, 31 de dezembro de 2026',
    target: '2027-01-01T00:00:00+01:00',
    text: 'Despedimo-nos de 2026 à mesa e recebemos 2027 juntos, com a cozinha da casa.',
    fx: 'confetes',
    dishes: ['carne-salteada', 'peixe-grelhado', 'kizaca-funge'],
  },
};
const DETAILS = [['Hora', 'A partir das 19h30'], ['Ementa', 'A indicar'], ['Reservas', 'WhatsApp 950 927 501']];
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
    g.current.position.y = 0.5 + Math.sin(t * 1.1) * 0.06;
  });
  return <group ref={g} scale={0.68}>{children}</group>;
}

const byId = Object.fromEntries(PRATOS.map((p) => [p.id, p]));
const TAU = Math.PI * 2;

/** Os pratos da casa em órbita à volta do selo: o da frente fica nítido e a cores, os de trás esbatem-se. */
function Orbita({ order, reveal, onFront }) {
  const tex = useTexture(order.map((id) => `./cardapio/${id}-m.webp`));
  const meshes = useRef([]), last = useRef(-1), spin = useRef(0);
  const mats = useMemo(() => tex.map((t, i) => {
    t.colorSpace = THREE.SRGBColorSpace;
    const p = byId[order[i]];
    return new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false,
      uniforms: { uTex: { value: t }, uOpacity: { value: 0 }, uBend: { value: 0 }, uTime: { value: 0 }, uImg: { value: t.image.width / t.image.height }, uPlane: { value: 1.45 }, uFocus: { value: 0 }, uFp: { value: new THREE.Vector2(p.fx, p.fy) } },
    });
  }), [tex, order]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  useEffect(() => { last.current = -1; }, [order]);
  useFrame(({ clock }, dt) => {
    const r = reveal.get();
    spin.current += dt * 0.28;
    let best = 0, bz = -Infinity;
    meshes.current.forEach((m, i) => {
      const a = spin.current + i * TAU / order.length, R = 2.05 + (1 - r) * 5;
      const z = Math.cos(a) * R * 0.8;
      m.position.set(Math.sin(a) * R, -Math.cos(a) * 0.95 + 0.05, z);
      m.rotation.set(-0.08, Math.sin(a) * 0.75, 0);
      const depth = (Math.cos(a) + 1) / 2;
      const u = mats[i].uniforms;
      u.uOpacity.value = r * (0.18 + 0.82 * depth);
      u.uFocus.value = depth * depth;
      u.uTime.value = clock.elapsedTime;
      u.uBend.value = Math.sin(clock.elapsedTime * 0.9 + i) * 0.06;
      m.renderOrder = Math.round(z * 10);
      if (z > bz) { bz = z; best = i; }
    });
    if (best !== last.current) { last.current = best; onFront(order[best]); }
  });
  return order.map((id, i) => (
    <mesh key={id} ref={(el) => (meshes.current[i] = el)} material={mats[i]} scale={[1.62, 1.12, 1]}>
      <planeGeometry args={[1, 1, 24, 12]} />
    </mesh>
  ));
}

/** Inclinação suave da cena com o rato ou com o telemóvel. */
function Parallax({ tilt, children }) {
  const g = useRef();
  useFrame((_, dt) => {
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, tilt.current.x * 0.22, 3, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, tilt.current.y * 0.12, 3, dt);
  });
  return <group ref={g}>{children}</group>;
}

function Scene3D({ fx, reveal, order, onFront, tilt }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.1, 7.4], fov: 36 }} gl={{ antialias: true }}>
      <color attach="background" args={['#171717']} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <pointLight position={[0, -1, 3]} intensity={6} color="#F7801E" distance={8} />
      <Parallax tilt={tilt}>
        <Rig reveal={reveal}><Selo scene={0} reveal={reveal} /></Rig>
        <Suspense fallback={null}><Orbita order={order} reveal={reveal} onFront={onFront} /></Suspense>
      </Parallax>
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
  const [front, setFront] = useState(I.dishes[0]);
  const tilt = useRef({ x: 0, y: 0 });
  // Inclinação do cartão: segue o rato (ou o telemóvel) com mola
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [7, -7]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-9, 9]), { stiffness: 120, damping: 18 });
  const flip = useMotionValue(0);
  const rotY = useTransform([ry, flip], ([a, b]) => a + b);
  const shine = useMotionTemplate`radial-gradient(60% 50% at ${useTransform(mx, [-1, 1], [20, 80])}% ${useTransform(my, [-1, 1], [10, 70])}%, rgba(255,243,220,.10), transparent 70%)`;
  useEffect(() => {
    if (reduce) return;
    const move = (e) => { const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1; mx.set(x); my.set(y); tilt.current = { x, y }; };
    const or = (e) => { if (e.gamma == null) return; const x = Math.max(-1, Math.min(1, e.gamma / 25)), y = Math.max(-1, Math.min(1, (e.beta - 50) / 25)); mx.set(x); my.set(y); tilt.current = { x, y }; };
    addEventListener('pointermove', move); addEventListener('deviceorientation', or);
    return () => { removeEventListener('pointermove', move); removeEventListener('deviceorientation', or); };
  }, [reduce]);
  useEffect(() => { if (!reduce) animate(flip, [0, -14, 0], { duration: 0.9, ease: EASE }); }, [id]);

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
      <div className="bg" aria-hidden="true">
        <AnimatePresence>
          <motion.img key={front} src={`./cardapio/${front}-m.webp`} alt=""
            initial={{ opacity: 0, scale: 1.18 }} animate={{ opacity: 1, scale: 1.06 }} exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.4 }, scale: { duration: 9, ease: 'linear' } }} />
        </AnimatePresence>
      </div>
      <nav className="switch" aria-label="Convites">
        {Object.entries(INVITES).map(([k, v]) => (
          <button key={k} className={k === id ? 'on' : ''} aria-pressed={k === id} onClick={() => setId(k)}>
            {k === id && <motion.i layoutId="sw" className="pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span>{v.tab}</span>
          </button>
        ))}
      </nav>

      <motion.article className="card" style={{ rotateX: rx, rotateY: rotY }}>
        <motion.div className="sheen" style={{ background: shine }} aria-hidden="true" />
        <div className="art">
          <Scene3D fx={I.fx} reveal={reveal} order={I.dishes} onFront={setFront} tilt={tilt} />
          <AnimatePresence mode="wait">
            <motion.p key={front} className="on-table" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }}>
              <span>Na mesa</span>{byId[front].name}
            </motion.p>
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={id} className="copy" variants={list} initial="hidden" animate="show" exit="exit">
            <motion.p variants={item} className="from">ABT Restaurante convida</motion.p>
            <motion.h1 variants={item}>{I.title}</motion.h1>
            <motion.p variants={item} className="date">{I.date}</motion.p>
            <motion.p variants={item} className="text">{I.text}</motion.p>
            <motion.div variants={item} className="count" aria-live="polite">
              {cd.done ? <strong>É hoje!</strong> : [['dias', cd.d], ['horas', cd.h], ['min', cd.m], ['seg', cd.s]].map(([l, v]) => (
                <span key={l}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.b key={v} initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>{String(v).padStart(2, '0')}</motion.b>
                  </AnimatePresence>{l}
                </span>
              ))}
            </motion.div>
            <motion.dl variants={item} className="details">
              {DETAILS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </motion.dl>
            <motion.div variants={item} className="actions">
              <a className="btn" href={`https://wa.me/244950927501?text=${encodeURIComponent(`Olá! Gostaria de reservar uma mesa no ABT Restaurante para a ${I.title} (${I.date}).`)}`} target="_blank" rel="noopener">Reservar mesa</a>
              <button className="ghost" onClick={share}>{copied ? 'Ligação copiada' : 'Copiar ligação'}</button>
            </motion.div>
            <motion.p variants={item} className="note">Bairro Azul, Luanda · a reserva segue pelo WhatsApp do restaurante.</motion.p>
          </motion.div>
        </AnimatePresence>
      </motion.article>
      <p className="disclaimer">Feito por ABT Studio</p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
