// Entrada no restaurante: a câmara chega à porta, a porta abre-se e o visitante caminha até à mesa.
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { motion, useScroll, useSpring, useTransform, useMotionValue, animate, useInView, useReducedMotion } from 'framer-motion';
import { Selo } from './Logos.jsx';

const EASE = [0.22, 1, 0.36, 1];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const seg = (v, a, b) => smooth(clamp((v - a) / (b - a)));

/* ---------- Selo pequeno do cabeçalho: gira sem parar ---------- */
function SpinSelo() {
  const g = useRef();
  const reveal = useMotionValue(0);
  useEffect(() => { animate(reveal, 1, { duration: 2.2, ease: EASE, delay: 0.3 }); }, []);
  useFrame((st, dt) => { g.current.rotation.y += dt * 1.1; g.current.rotation.x = Math.sin(st.clock.elapsedTime * 0.8) * 0.18; });
  return <group ref={g}><Selo scene={0} reveal={reveal} /></group>;
}

export function HeaderSelo() {
  return (
    <span className="mini-selo" aria-hidden="true">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5.2], fov: 34 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 3, 4]} intensity={1.6} />
        <SpinSelo />
        <Environment resolution={64}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 3, 1]} />
          <Lightformer form="ring" intensity={2.4} position={[2, 2, 4]} scale={2} />
        </Environment>
      </Canvas>
    </span>
  );
}

/* ---------- Materiais da sala ---------- */
const MAT = {
  facade: new THREE.MeshStandardMaterial({ color: '#2A2522', roughness: 0.85 }),
  trim: new THREE.MeshStandardMaterial({ color: '#171717', roughness: 0.5 }),
  street: new THREE.MeshStandardMaterial({ color: '#1C1917', roughness: 0.7, metalness: 0.1 }),
  orange: new THREE.MeshStandardMaterial({ color: '#F7801E', roughness: 0.45, emissive: '#F7801E', emissiveIntensity: 0.15 }),
  window: new THREE.MeshStandardMaterial({ color: '#2B1608', emissive: '#FFB45E', emissiveIntensity: 0 }),
  glass: new THREE.MeshStandardMaterial({ color: '#3A2412', emissive: '#FFB45E', emissiveIntensity: 0, transparent: true, opacity: 0.85 }),
  wood: new THREE.MeshStandardMaterial({ color: '#6A4529', roughness: 0.75 }),
  floor: new THREE.MeshStandardMaterial({ color: '#4A3020', roughness: 0.55 }),
  wall: new THREE.MeshStandardMaterial({ color: '#E6D6BC', roughness: 0.95 }),
  ceiling: new THREE.MeshStandardMaterial({ color: '#241C17', roughness: 1 }),
  cloth: new THREE.MeshStandardMaterial({ color: '#FFF8EC', roughness: 0.9 }),
  plate: new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.25 }),
  bulb: new THREE.MeshStandardMaterial({ color: '#FFE2B0', emissive: '#FFC27A', emissiveIntensity: 0, toneMapped: false }),
  leaf: new THREE.MeshStandardMaterial({ color: '#2F4A2A', roughness: 0.9 }),
  pot: new THREE.MeshStandardMaterial({ color: '#3B2A20', roughness: 0.8 }),
  bottle: new THREE.MeshStandardMaterial({ color: '#7A3A10', roughness: 0.2, emissive: '#F7801E', emissiveIntensity: 0.2 }),
};

const TABLES = [
  [-3.4, -5], [2.6, -5], [-3.4, -8], [2.6, -8], [-3.4, -11], [2.6, -10.8], [-3.4, -14], [2.6, -14],
];
const RESERVED = [2.6, -10.8];
const PHOTOS = ['muamba-galinha', 'calulu-peixe', 'peixe-grelhado', 'kizaca-mandioca'];

function Table({ x, z, reserved }) {
  return (
    <group position={[x, 0, z]}>
      <mesh material={MAT.wood} position={[0, 0.37, 0]}><cylinderGeometry args={[0.08, 0.22, 0.74, 16]} /></mesh>
      <mesh material={MAT.cloth} position={[0, 0.75, 0]}><cylinderGeometry args={[0.7, 0.72, 0.04, 40]} /></mesh>
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a) => (
        <group key={a} rotation={[0, a, 0]}>
          <mesh material={MAT.plate} position={[0, 0.78, 0.42]}><cylinderGeometry args={[0.16, 0.12, 0.025, 28]} /></mesh>
          <group position={[0, 0, 1.05]}>
            <mesh material={MAT.wood} position={[0, 0.46, 0]}><boxGeometry args={[0.46, 0.06, 0.44]} /></mesh>
            <mesh material={reserved ? MAT.orange : MAT.wood} position={[0, 0.78, 0.2]}><boxGeometry args={[0.46, 0.6, 0.05]} /></mesh>
            {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([lx, lz]) => (
              <mesh key={`${lx}${lz}`} material={MAT.trim} position={[lx, 0.22, lz]}><boxGeometry args={[0.04, 0.44, 0.04]} /></mesh>
            ))}
          </group>
        </group>
      ))}
      {reserved && (
        <>
          <mesh material={MAT.orange} position={[0, 0.84, -0.05]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.3, 0.16, 0.01]} /></mesh>
          <mesh material={MAT.bulb} position={[0.25, 0.83, 0.1]}><sphereGeometry args={[0.035, 12, 12]} /></mesh>
        </>
      )}
      {/* candeeiro suspenso */}
      <mesh material={MAT.trim} position={[0, 3.55, 0]}><cylinderGeometry args={[0.006, 0.006, 1.3, 6]} /></mesh>
      <mesh material={MAT.orange} position={[0, 2.85, 0]}><coneGeometry args={[0.32, 0.3, 32, 1, true]} /></mesh>
      <mesh material={MAT.bulb} position={[0, 2.74, 0]}><sphereGeometry args={[0.09, 16, 16]} /></mesh>
    </group>
  );
}

function Photo({ id, z }) {
  const tex = useLoader(THREE.TextureLoader, `./menu/${id}-p.webp`);
  tex.colorSpace = THREE.SRGBColorSpace;
  const a = tex.image ? tex.image.width / tex.image.height : 4 / 3;
  const h = 1.1, w = Math.min(1.8, h * a);
  return (
    <group position={[6.93, 2.1, z]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh material={MAT.trim} position={[0, 0, -0.02]}><boxGeometry args={[w + 0.14, h + 0.14, 0.04]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.6} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} /></mesh>
    </group>
  );
}

/* keyframes da câmara: [progresso, posição, ponto de vista] */
const KEYS = [
  [0, [0, 1.75, 15], [0, 3.2, 0]],
  [0.14, [0, 1.7, 8.2], [0, 2.7, 0]],
  [0.3, [0, 1.65, 3.4], [0, 1.9, -4]],
  [0.5, [0, 1.65, -2.6], [0.4, 1.6, -12]],
  [0.7, [1.1, 1.65, -7.2], [2.6, 1.1, -11]],
  [0.86, [2.3, 1.85, -9.1], [2.6, 0.8, -10.7]],
  [1, [2.58, 1.5, -10.05], [2.6, 0.78, -10.75]],
];
const tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();

function Scene({ prog, power }) {
  const { camera, size } = useThree();
  const left = useRef(), right = useRef(), sign = useRef(), wallSelo = useRef(), lights = useRef([]);
  const look = useRef(new THREE.Vector3(0, 3, 0));
  const reveal = useMotionValue(0);
  useEffect(() => { animate(reveal, 1, { duration: 2.4, ease: EASE, delay: 1 }); }, []);
  const full = useMotionValue(1);
  useEffect(() => { camera.fov = size.width < size.height ? 62 : 46; camera.updateProjectionMatrix(); }, [size.width, size.height]);

  useFrame((st) => {
    const p = clamp(prog.get()), t = st.clock.elapsedTime, pw = power.get();
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const [p0, A, LA] = KEYS[i], [p1, B, LB] = KEYS[i + 1];
    const k = smooth(clamp((p - p0) / (p1 - p0)));
    tmpP.copy(a3.fromArray(A)).lerp(b3.fromArray(B), k);
    tmpL.copy(a3.fromArray(LA)).lerp(b3.fromArray(LB), k);
    // respiração da caminhada
    tmpP.y += Math.sin(t * 1.3) * 0.015 + Math.sin(p * 60) * 0.02 * seg(p, 0.1, 0.2) * (1 - seg(p, 0.8, 0.95));
    camera.position.copy(tmpP);
    look.current.lerp(tmpL, 0.2);
    camera.lookAt(look.current);

    const open = seg(p, 0.15, 0.3);
    left.current.rotation.y = open * 1.55;
    right.current.rotation.y = -open * 1.55;
    sign.current.rotation.y = Math.sin(t * 0.6) * 0.35;
    wallSelo.current.rotation.y = t * 0.5;

    MAT.window.emissiveIntensity = 0.55 * pw;
    MAT.glass.emissiveIntensity = 0.45 * pw;
    MAT.bulb.emissiveIntensity = 5 * pw;
    lights.current.forEach((l) => l && (l.intensity = l.userData.base * pw));
  });
  const L = (base) => (el) => { if (el) { el.userData.base = base; if (!lights.current.includes(el)) lights.current.push(el); } };

  return (
    <>
      <color attach="background" args={['#0F0C0A']} />
      <fog attach="fog" args={['#0F0C0A', 16, 40]} />
      <hemisphereLight args={['#FFE7C2', '#20150E', 0.35]} />
      <pointLight ref={L(9)} position={[0, 3, 2.4]} color="#FFB45E" distance={12} />
      <pointLight ref={L(14)} position={[-3.4, 2.6, -6.5]} color="#FFC27A" distance={10} />
      <pointLight ref={L(14)} position={[2.6, 2.6, -6.5]} color="#FFC27A" distance={10} />
      <pointLight ref={L(16)} position={[2.6, 2.5, -10.8]} color="#FFC27A" distance={7} />
      <pointLight ref={L(12)} position={[-2, 2.8, -13.5]} color="#FFC27A" distance={10} />
      <pointLight ref={L(10)} position={[0, 3.4, -15]} color="#F7801E" distance={8} />

      {/* rua */}
      <mesh material={MAT.street} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 15]}><planeGeometry args={[40, 30]} /></mesh>
      <Sparkles count={50} scale={[14, 6, 12]} position={[0, 3, 8]} size={2.4} speed={0.2} color="#FFD9A0" />

      {/* fachada com abertura da porta */}
      <mesh material={MAT.facade} position={[-5.1, 3.25, 0]}><boxGeometry args={[7.8, 6.5, 0.4]} /></mesh>
      <mesh material={MAT.facade} position={[5.1, 3.25, 0]}><boxGeometry args={[7.8, 6.5, 0.4]} /></mesh>
      <mesh material={MAT.facade} position={[0, 4.85, 0]}><boxGeometry args={[2.4, 3.3, 0.4]} /></mesh>
      {[-4, 4].map((x) => (
        <group key={x} position={[x, 1.9, 0.21]}>
          <mesh material={MAT.trim}><boxGeometry args={[3.2, 2.2, 0.06]} /></mesh>
          <mesh material={MAT.window} position={[0, 0, 0.04]}><planeGeometry args={[2.9, 1.9]} /></mesh>
          <mesh material={MAT.trim} position={[0, 0, 0.06]}><boxGeometry args={[0.06, 1.9, 0.03]} /></mesh>
          <mesh material={MAT.orange} position={[0, 1.3, 0.25]} rotation={[0.35, 0, 0]}><boxGeometry args={[3.4, 0.06, 0.7]} /></mesh>
          <mesh material={MAT.pot} position={[0, -1.6, 0.4]}><boxGeometry args={[2.8, 0.5, 0.4]} /></mesh>
          {[-1.1, -0.4, 0.3, 1].map((px) => <mesh key={px} material={MAT.leaf} position={[px, -1.25, 0.4]}><sphereGeometry args={[0.32, 16, 12]} /></mesh>)}
        </group>
      ))}
      {/* toldo, letreiro e candeeiros da porta */}
      <mesh material={MAT.orange} position={[0, 3.55, 0.7]} rotation={[0.18, 0, 0]}><boxGeometry args={[3.2, 0.08, 1.3]} /></mesh>
      <group ref={sign} position={[0, 4.9, 0.5]} scale={0.62}><Selo scene={0} reveal={reveal} /></group>
      {[-1.65, 1.65].map((x) => (
        <group key={x} position={[x, 2.6, 0.32]}>
          <mesh material={MAT.trim}><boxGeometry args={[0.16, 0.36, 0.16]} /></mesh>
          <mesh material={MAT.bulb} position={[0, 0, 0.06]}><sphereGeometry args={[0.07, 12, 12]} /></mesh>
        </group>
      ))}
      {/* portas: cada folha roda na dobradiça, para dentro */}
      <group ref={left} position={[-1.2, 0, 0]}>
        <mesh material={MAT.wood} position={[0.6, 1.6, 0]}><boxGeometry args={[1.2, 3.2, 0.08]} /></mesh>
        <mesh material={MAT.glass} position={[0.6, 1.9, 0.05]}><planeGeometry args={[0.8, 2]} /></mesh>
        <mesh material={MAT.orange} position={[1.02, 1.3, 0.09]}><boxGeometry args={[0.04, 0.5, 0.04]} /></mesh>
      </group>
      <group ref={right} position={[1.2, 0, 0]}>
        <mesh material={MAT.wood} position={[-0.6, 1.6, 0]}><boxGeometry args={[1.2, 3.2, 0.08]} /></mesh>
        <mesh material={MAT.glass} position={[-0.6, 1.9, 0.05]}><planeGeometry args={[0.8, 2]} /></mesh>
        <mesh material={MAT.orange} position={[-1.02, 1.3, 0.09]}><boxGeometry args={[0.04, 0.5, 0.04]} /></mesh>
      </group>

      {/* sala */}
      <mesh material={MAT.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -9]}><planeGeometry args={[14, 18]} /></mesh>
      <mesh material={MAT.ceiling} rotation={[Math.PI / 2, 0, 0]} position={[0, 4.2, -9]}><planeGeometry args={[14, 18]} /></mesh>
      <mesh material={MAT.wall} rotation={[0, Math.PI / 2, 0]} position={[-7, 2.1, -9]}><planeGeometry args={[18, 4.2]} /></mesh>
      <mesh material={MAT.wall} rotation={[0, -Math.PI / 2, 0]} position={[7, 2.1, -9]}><planeGeometry args={[18, 4.2]} /></mesh>
      <mesh material={MAT.wall} position={[0, 2.1, -18]}><planeGeometry args={[14, 4.2]} /></mesh>
      {/* faixa laranja a meia altura */}
      {[-6.98, 6.98].map((x) => <mesh key={x} material={MAT.orange} position={[x, 1.05, -9]}><boxGeometry args={[0.02, 0.08, 18]} /></mesh>)}
      {/* selo grande na parede do fundo */}
      <group ref={wallSelo} position={[0, 2.2, -17.6]} scale={0.95}><Selo scene={0} reveal={full} /></group>
      {/* balcão */}
      <mesh material={MAT.wood} position={[-6.2, 0.55, -12.5]}><boxGeometry args={[1.2, 1.1, 6]} /></mesh>
      <mesh material={MAT.orange} position={[-5.58, 0.5, -12.5]}><boxGeometry args={[0.04, 0.9, 5.8]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} material={MAT.bottle} position={[-6.88, 1.75 + (i % 2) * 0.55, -10 - Math.floor(i / 2) * 0.75]}><cylinderGeometry args={[0.07, 0.07, 0.36, 10]} /></mesh>
      ))}
      {TABLES.map(([x, z]) => <Table key={`${x}${z}`} x={x} z={z} reserved={x === RESERVED[0] && z === RESERVED[1]} />)}
      <Suspense fallback={null}>{PHOTOS.map((id, i) => <Photo key={id} id={id} z={[-3.6, -6.6, -12.6, -15.6][i]} />)}</Suspense>

      <EffectComposer disableNormalPass>
        <Bloom mipmapBlur luminanceThreshold={0.95} intensity={0.7} />
      </EffectComposer>
    </>
  );
}

/* ---------- Frases que acompanham a caminhada ---------- */
function Beat({ prog, at, children, className = '' }) {
  const [a, b] = at;
  const o = useTransform(prog, [a, a + 0.035, b - 0.035, b], [0, 1, 1, 0]);
  const y = useTransform(prog, [a, b], [30, -30]);
  return <motion.div className={`beat ${className}`} style={{ opacity: o, y }}>{children}</motion.div>;
}

export function Entrada() {
  const ref = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const prog = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.6 });
  const power = useMotionValue(0);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: '200px' });
  useEffect(() => {
    if (reduce) { power.set(1); return; }
    // as luzes acendem com um pequeno piscar, como quem abre a casa
    animate(power, [0, 0.6, 0.15, 0.85, 0.5, 1], { duration: 2.2, times: [0, 0.2, 0.3, 0.5, 0.6, 1], delay: 0.4 });
  }, []);
  const fade = useTransform(prog, [0.9, 1], [0, 1]);
  const hint = useTransform(prog, [0, 0.06], [1, 0]);
  const enter = () => {
    const el = ref.current, top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * 0.52, behavior: 'smooth' });
  };

  return (
    <section ref={ref} className="entrada" id="inicio" aria-label="Entrada no restaurante">
      <div className="entrada-pin">
        <div className="entrada-3d" aria-hidden="true">
          <Canvas dpr={[1, 1.75]} frameloop={inView ? 'always' : 'never'} camera={{ position: [0, 1.75, 15], fov: 46, near: 0.05, far: 80 }}>
            <Scene prog={prog} power={power} />
          </Canvas>
        </div>
        <div className="beats">
          <Beat prog={prog} at={[-0.2, 0.12]} className="first">
            <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>Cozinha angolana</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6, duration: 1, ease: EASE }}>Chegou ao<br />ABT Restaurante.</motion.h1>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.1 }} className="cta">
              <button className="btn" onClick={enter}>Entrar</button>
              <a className="btn ghost" href="#menu">Ir direto ao menu</a>
            </motion.div>
          </Beat>
          <Beat prog={prog} at={[0.15, 0.32]}><h2>Entre, a porta está aberta.</h2></Beat>
          <Beat prog={prog} at={[0.36, 0.56]}><h2>Seja bem-vindo.</h2><p>Aqui come-se como em casa: panela ao lume, grelha acesa e mesa para partilhar.</p></Beat>
          <Beat prog={prog} at={[0.6, 0.8]} className="right"><h2>A sua mesa está pronta.</h2><p>Sente-se. O menu vem já.</p></Beat>
          <Beat prog={prog} at={[0.84, 1.05]}><h2>Veja o que a cozinha preparou.</h2></Beat>
        </div>
        <motion.span className="scroll-hint" style={{ opacity: hint }} aria-hidden="true"><i /></motion.span>
        <motion.div className="entrada-fade" style={{ opacity: fade }} aria-hidden="true" />
      </div>
    </section>
  );
}
