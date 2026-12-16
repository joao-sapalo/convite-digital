// A mesa da casa: voo 3D entre os pratos típicos, guiado pelo scroll.
// Cada foto é um painel curvo que ondula com a velocidade do scroll; brasas sobem no escuro.
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';

// Nomes e descrições escritos a partir das fotos: a confirmar pelo restaurante.
export const PRATOS = [
  { id: 'peixe-grelhado', fx: 0.48, fy: 0.5, name: 'Peixe grelhado', line: 'Peixe inteiro na brasa, com feijão de óleo de palma, banana-pão, mandioca, farinha e molho cru.' },
  { id: 'kizaca-funge', fx: 0.4, fy: 0.8, name: 'Kizaca com funge', line: 'Kizaca com carne, feijão de óleo de palma e funge, como em casa.' },
  { id: 'carne-salteada', fx: 0.6, fy: 0.82, name: 'Carne salteada', line: 'Tiras de carne salteadas com pimento e cebola, arroz branco e batata frita.' },
  { id: 'hamburguer', fx: 0.42, fy: 0.5, name: 'Hambúrguer da casa', line: 'Duplo de carne e queijo, com batata frita e o molho da casa.' },
];

const GAP = 9;            // distância entre pratos, em profundidade
const VIEW = 5.4;         // distância da câmara ao prato em foco
const N = PRATOS.length;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Progresso 0..1 -> posição no percurso 0..N-1, com uma pausa em cada prato. */
const path = (p) => { const r = Math.min(N - 1, Math.max(0, p * (N - 1))); const i = Math.min(N - 2, Math.floor(r)); return i + smooth(0.22, 0.78, r - i); };

export const vert = /* glsl */`
  uniform float uBend; uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float x = uv.x - 0.5;
    p.z += -x * x * 1.6;                                   // painel ligeiramente côncavo
    p.z += sin(uv.y * 3.1416) * uBend;                     // dobra com a velocidade do scroll
    p.z += sin(uv.x * 6.0 + uTime * 1.4) * 0.03 * abs(uBend) * 6.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
export const frag = /* glsl */`
  uniform sampler2D uTex; uniform float uOpacity; uniform float uImg; uniform float uPlane; uniform float uFocus; uniform vec2 uFp;
  varying vec2 vUv;
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    // "cover": recorta a foto para a proporção do painel
    // centrado no ponto de interesse da foto (a comida), sem sair da imagem
    vec2 k = uPlane < uImg ? vec2(uPlane / uImg, 1.0) : vec2(1.0, uImg / uPlane);
    vec2 uv = (vUv - 0.5) * k + clamp(uFp, k * 0.5, 1.0 - k * 0.5);
    vec3 c = texture2D(uTex, uv).rgb;
    // grão quente fora de foco, cor plena no prato em foco
    float g = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(mix(vec3(g), c, 0.55) * vec3(1.05, 0.86, 0.68), c, uFocus);
    c *= mix(0.55, 1.0, uFocus);
    float v = smoothstep(0.95, 0.25, length(vUv - 0.5));
    c *= mix(0.75, 1.0, v);
    vec2 q = (vUv - 0.5) * vec2(uPlane, 1.0);
    float d = rbox(q, vec2(uPlane * 0.5, 0.5), 0.06);
    float a = (1.0 - smoothstep(-0.004, 0.004, d)) * uOpacity;
    gl_FragColor = vec4(c, a);
  }`;

function Prato({ i, tex, layout, state }) {
  const mat = useRef(), mesh = useRef();
  const uniforms = useMemo(() => ({
    uTex: { value: tex }, uOpacity: { value: 0 }, uBend: { value: 0 }, uTime: { value: 0 },
    uImg: { value: tex.image.width / tex.image.height }, uPlane: { value: 1.5 }, uFocus: { value: 0 }, uFp: { value: new THREE.Vector2(PRATOS[i].fx, PRATOS[i].fy) },
  }), [tex, i]);
  useFrame(({ clock }) => {
    const u = mat.current.uniforms, { w, h, side, y, cx } = layout;
    const z = -i * GAP, x = cx + (i % 2 ? 1 : -1) * side;
    mesh.current.position.set(x, y, z);
    mesh.current.scale.set(w, h, 1);
    mesh.current.rotation.y = (i % 2 ? -1 : 1) * 0.16 + state.px * 0.05;
    mesh.current.rotation.x = state.py * 0.04;
    const dist = state.camZ - z; // > 0 enquanto o prato está à frente da câmara
    u.uOpacity.value = smooth(0.9, 2.6, dist) * (1 - smooth(GAP * 2.1, GAP * 2.9, dist));
    u.uFocus.value = 1 - smooth(0.6, 3.2, Math.abs(dist - VIEW));
    u.uBend.value = state.vel;
    u.uTime.value = clock.elapsedTime;
    u.uPlane.value = w / h;
  });
  return (
    <mesh ref={mesh}>
      <planeGeometry args={[1, 1, 32, 16]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vert} fragmentShader={frag} transparent depthWrite={false} />
    </mesh>
  );
}

function Brasas({ count = 420 }) {
  const ref = useRef();
  const { pos, speed } = useMemo(() => {
    const pos = new Float32Array(count * 3), speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = VIEW + 2 - Math.random() * (GAP * N + 8);
      speed[i] = 0.15 + Math.random() * 0.5;
    }
    return { pos, speed };
  }, [count]);
  useFrame((_, dt) => {
    const a = ref.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      a.array[i * 3 + 1] += speed[i] * dt;
      a.array[i * 3] += Math.sin((a.array[i * 3 + 1] + i) * 0.8) * dt * 0.08;
      if (a.array[i * 3 + 1] > 5) a.array[i * 3 + 1] = -5;
    }
    a.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial size={0.06} color="#FFB060" transparent opacity={0.85} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Cena({ progress, mobile }) {
  const textures = useTexture(PRATOS.map((p) => `./cardapio/${p.id}${mobile ? '-m' : ''}.webp`));
  textures.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; });
  const { camera, size } = useThree();
  const state = useRef({ camZ: VIEW, px: 0, py: 0, vel: 0, t: 0 }).current;
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e) => { pointer.current.x = (e.clientX / innerWidth) * 2 - 1; pointer.current.y = (e.clientY / innerHeight) * 2 - 1; };
    const tilt = (e) => { if (e.gamma == null) return; pointer.current.x = Math.max(-1, Math.min(1, e.gamma / 30)); pointer.current.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); };
    addEventListener('pointermove', move); addEventListener('deviceorientation', tilt);
    return () => { removeEventListener('pointermove', move); removeEventListener('deviceorientation', tilt); };
  }, []);

  // Tamanho dos painéis: retrato no telemóvel, paisagem no computador
  const layout = useMemo(() => {
    const aspect = size.width / size.height;
    const visH = 2 * VIEW * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visW = visH * aspect;
    const portrait = aspect < 0.9;
    const planeA = portrait ? 0.92 : 1.5;
    let h = visH * (portrait ? 0.46 : 0.56), w = h * planeA;
    if (w > visW * 0.84) { w = visW * 0.84; h = w / planeA; }
    return { w, h, side: portrait ? 0.06 : Math.min(1.2, visW * 0.12), y: portrait ? visH * 0.06 : 0.1, cx: portrait ? 0 : visW * 0.17 };
  }, [size, camera.fov]);

  useFrame((_, dt) => {
    const target = path(progress.get());
    const prev = state.t;
    state.t = THREE.MathUtils.damp(state.t, target, 4, dt);
    state.vel = THREE.MathUtils.damp(state.vel, THREE.MathUtils.clamp((state.t - prev) / Math.max(dt, 1e-3) * 0.35, -0.9, 0.9), 6, dt);
    state.px = THREE.MathUtils.damp(state.px, pointer.current.x, 3, dt);
    state.py = THREE.MathUtils.damp(state.py, pointer.current.y, 3, dt);
    state.camZ = VIEW - state.t * GAP;
    // a câmara desliza para o lado de cada prato
    const i = Math.round(state.t), f = state.t - Math.floor(state.t);
    const sideAt = (k) => (k % 2 ? 1 : -1) * layout.side;
    const x = THREE.MathUtils.lerp(sideAt(Math.floor(state.t)), sideAt(Math.min(N - 1, Math.floor(state.t) + 1)), f) * 0.85;
    camera.position.set(x + state.px * 0.35, -state.py * 0.22 + Math.sin(state.t * Math.PI) * 0.12, state.camZ);
    camera.rotation.set(state.py * 0.03, -state.px * 0.05, Math.sin(state.t * Math.PI) * 0.025 * (i % 2 ? 1 : -1));
  });

  return (
    <>
      <fog attach="fog" args={['#120A05', 6, 24]} />
      {textures.map((tex, i) => <Prato key={PRATOS[i].id} i={i} tex={tex} layout={layout} state={state} />)}
      <Brasas count={mobile ? 220 : 420} />
    </>
  );
}

export function MesaImersiva() {
  const ref = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [idx, setIdx] = useState(0);
  const [live, setLive] = useState(false);
  const [mobile] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 820px)').matches);

  useMotionValueEvent(scrollYProgress, 'change', (p) => setIdx(Math.round(path(p))));
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '200px' });
    io.observe(ref.current); return () => io.disconnect();
  }, []);

  const d = PRATOS[idx];
  return (
    <section className="mesa" ref={ref} aria-label="Os pratos da casa">
      <div className="mesa-pin">
        <Canvas className="mesa-canvas" dpr={[1, 1.75]} frameloop={live ? 'always' : 'never'}
          camera={{ fov: 50, position: [0, 0, VIEW], near: 0.1, far: 60 }} gl={{ antialias: true, alpha: false }}
          onCreated={({ gl }) => gl.setClearColor('#120A05')}>
          <Suspense fallback={null}><Cena progress={scrollYProgress} mobile={mobile} /></Suspense>
        </Canvas>
        <div className="mesa-glow" aria-hidden="true" />
        <header className="mesa-head">
          <p className="eyebrow">À mesa</p>
          <h2>Os sabores da nossa cozinha.</h2>
        </header>
        <AnimatePresence mode="wait">
          <motion.div key={d.id} className="mesa-cap"
            initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <span className="mesa-n">{String(idx + 1).padStart(2, '0')} <i>/ {String(N).padStart(2, '0')}</i></span>
            <h3>{d.name}</h3>
            <p>{d.line}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mesa-dots" aria-hidden="true">
          {PRATOS.map((p, i) => <span key={p.id} className={i === idx ? 'on' : ''} />)}
        </div>
        <p className="mesa-note">A ementa das noites de festa será anunciada em breve.</p>
      </div>
    </section>
  );
}

/** Versão sem movimento (preferência do sistema): as fotos em grelha. */
export function MesaEstatica() {
  return (
    <section className="mesa-static" aria-label="Os pratos da casa">
      <p className="eyebrow">À mesa</p>
      <h2>Os sabores da nossa cozinha.</h2>
      <div className="mesa-grid">
        {PRATOS.map((p) => (
          <figure key={p.id}><img src={`./cardapio/${p.id}-m.webp`} alt={p.name} loading="lazy" /><figcaption><strong>{p.name}</strong>{p.line}</figcaption></figure>
        ))}
      </div>
      <p className="muted">A ementa das noites de festa será anunciada em breve.</p>
    </section>
  );
}
