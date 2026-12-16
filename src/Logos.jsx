import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { extrudeSvg, glyphs, roseCurve, circleCurve, damp, seg } from './geo.js';

const TAU = Math.PI * 2;

// Materiais
const M = {
  sand: new THREE.MeshPhysicalMaterial({ color: '#F2E6D3', roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.15 }),
  orange: new THREE.MeshStandardMaterial({ color: '#E8642C', emissive: '#E8642C', emissiveIntensity: 2, toneMapped: false }),
  copper: new THREE.MeshPhysicalMaterial({ color: '#E8955C', metalness: 0.75, roughness: 0.3, clearcoat: 0.8, emissive: '#7A2E0C', emissiveIntensity: 0.35 }),
  char: new THREE.MeshPhysicalMaterial({ color: '#1E1512', roughness: 0.35, metalness: 0.2, clearcoat: 1 }),
  ember: new THREE.MeshStandardMaterial({ color: '#FFB36B', emissive: '#FF8A3D', emissiveIntensity: 4, toneMapped: false }),
  gold: new THREE.MeshPhysicalMaterial({ color: '#D9B46A', metalness: 1, roughness: 0.24, side: THREE.DoubleSide }),
  goldDark: new THREE.MeshPhysicalMaterial({ color: '#C49A4E', metalness: 1, roughness: 0.3 }),
  ivory: new THREE.MeshPhysicalMaterial({ color: '#F4EBD6', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }),
  wine: new THREE.MeshPhysicalMaterial({ color: '#F7801E', roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, emissive: '#F7801E', emissiveIntensity: 0.28 }),
  brass: new THREE.MeshPhysicalMaterial({ color: '#FFD873', metalness: 0.85, roughness: 0.25, clearcoat: 0.6, emissive: '#B8861E', emissiveIntensity: 0.45 }),
  white: new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#FFFFFF', emissiveIntensity: 0.18 }),
};

// Valor 0..1 que sobe na cena "Construção" (vista explodida)
function useExplode(scene) {
  const s = useRef(0);
  useFrame((_, dt) => { s.current = damp(s.current, scene === 2 ? 1 : 0, 3, dt); });
  return s;
}

const cutTube = (geo, radial, p) => {
  const step = radial * 6;
  geo.setDrawRange(0, Math.floor((geo.index.count * p) / step) * step);
};

/* 01 · Lusona à mesa — anel (prato), linha contínua e quatro pontos */
export function Lusona({ scene, reveal }) {
  const rose = useMemo(() => new THREE.TubeGeometry(roseCurve(1.2), 700, 0.085, 20, true), []);
  const ring = useMemo(() => new THREE.TubeGeometry(circleCurve(1.62), 320, 0.09, 20, true), []);
  const e = useExplode(scene);
  const rRing = useRef(), rRose = useRef(), rDots = useRef(), rOrange = useRef();
  const dots = [[1, 1], [-1, 1], [1, -1]].map(([x, y]) => [x * 0.77, y * 0.77, 0]);
  useFrame((st) => {
    const r = reveal.get(), t = st.clock.elapsedTime, x = e.current;
    cutTube(ring, 20, seg(r, 0, 0.5));
    cutTube(rose, 20, seg(r, 0.15, 0.8));
    rRing.current.position.z = -0.8 * x;
    rRose.current.position.z = 0.35 * x;
    rDots.current.position.z = 0.95 * x;
    const ds = seg(r, 0.6, 0.78);
    rDots.current.children.forEach((c, i) => { if (i < 3) c.scale.setScalar(Math.max(0.001, ds)); });
    rOrange.current.scale.setScalar(Math.max(0.001, seg(r, 0.82, 1)) * (1 + 0.08 * Math.sin(t * 3)));
    M.orange.emissiveIntensity = 1.6 + 0.9 * (0.5 + 0.5 * Math.sin(t * 2.2));
  });
  return (
    <group>
      <mesh ref={rRing} geometry={ring} material={M.sand} />
      <mesh ref={rRose} geometry={rose} material={M.sand} />
      <group ref={rDots}>
        {dots.map((p, i) => (
          <mesh key={i} position={p} material={M.sand}><sphereGeometry args={[0.15, 32, 32]} /></mesh>
        ))}
        <mesh ref={rOrange} position={[-0.77, -0.77, 0]} material={M.orange}><sphereGeometry args={[0.15, 32, 32]} /></mesh>
      </group>
    </group>
  );
}

/* 02 · Brasa — chama de cobre com o A em negativo e faíscas */
const FLAME = 'M100 16 C113 52 152 72 158 118 C164 162 135 190 100 190 C65 190 36 162 42 118 C45 95 59 80 70 62 C72 84 80 97 91 104 C86 72 90 42 100 16 Z';
export function Brasa({ scene, reveal }) {
  const flame = useMemo(() => extrudeSvg(FLAME, { scale: 0.0165, depth: 0.36, bevel: 0.07, curve: 40 }), []);
  const letter = useMemo(() => extrudeSvg(glyphs.A.d, { scale: 0.0135, depth: 0.12, bevel: 0.025 }), []);
  const e = useExplode(scene);
  const rFlame = useRef(), rA = useRef(), rEmb = useRef(), rLight = useRef();
  const N = 40;
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({
    x: (Math.random() - 0.5) * 1.6, z: (Math.random() - 0.5) * 0.8, ph: Math.random(), sp: 0.18 + Math.random() * 0.22, s: 0.5 + Math.random(),
  })), []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame((st) => {
    const r = reveal.get(), t = st.clock.elapsedTime, x = e.current;
    const grow = Math.max(0.001, seg(r, 0, 0.6));
    rFlame.current.scale.set(0.7 + 0.3 * grow, grow * (1 + 0.035 * Math.sin(t * 2.4)), 1);
    rFlame.current.position.z = -0.35 * x;
    const drop = seg(r, 0.5, 0.9);
    rA.current.position.set(0, -0.62 + 2.2 * (1 - drop), 0.27 + 0.95 * x);
    rA.current.scale.setScalar(Math.max(0.001, drop));
    rLight.current.intensity = (1.6 + 0.5 * Math.sin(t * 5) + 0.25 * Math.sin(t * 13)) * grow;
    const vis = seg(r, 0.55, 1);
    seeds.forEach((s, i) => {
      const p = (t * s.sp + s.ph) % 1;
      tmp.position.set(s.x * (1 + x) + Math.sin(t * 1.3 + s.ph * 9) * 0.12, -1.0 + p * 3.4, s.z * (1 + x));
      tmp.scale.setScalar(Math.max(0.001, Math.sin(p * Math.PI) * s.s * vis));
      tmp.updateMatrix();
      rEmb.current.setMatrixAt(i, tmp.matrix);
    });
    rEmb.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <group position={[0, -1.43, 0]}>
        <group ref={rFlame}>
          <mesh geometry={flame} material={M.copper} position={[0, 1.43, 0]} />
        </group>
      </group>
      <mesh ref={rA} geometry={letter} material={M.char} />
      <pointLight ref={rLight} color="#FF8A3D" position={[0.6, 0.4, 2.6]} distance={7} />
      <instancedMesh ref={rEmb} args={[null, null, N]} material={M.ember}>
        <sphereGeometry args={[0.035, 10, 10]} />
      </instancedMesh>
    </group>
  );
}

/* 03 · Campânula — a campânula levanta-se e revela ABT no prato */
export function Campanula({ scene, reveal }) {
  const dome = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const a = (i / 40) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.001, 1.32 * Math.cos(a)), 1.32 * Math.sin(a))); }
    return new THREE.LatheGeometry(pts, 128);
  }, []);
  const abt = useMemo(() => extrudeSvg(glyphs.ABT.d, { scale: 0.0068, depth: 0.16, bevel: 0.02 }), []);
  const e = useExplode(scene);
  const rDome = useRef(), rPlate = useRef(), rLight = useRef(), rAbt = useRef();
  useFrame((st) => {
    const r = reveal.get(), t = st.clock.elapsedTime, x = e.current;
    const p = (t % 6) / 6;
    const loop = seg(p, 0.4, 0.55) - seg(p, 0.8, 0.95);
    const lift = Math.max(loop * 1.05, 1.5 * x);
    const fall = 1 - seg(r, 0, 0.55);
    rDome.current.position.y = lift + 3.6 * fall;
    rDome.current.rotation.z = 0.1 * loop;
    rPlate.current.position.y = -0.25 * x;
    rAbt.current.scale.setScalar(Math.max(0.001, 0.9 + 0.1 * Math.min(1, lift)));
    rLight.current.intensity = 2.5 * Math.min(1, lift);
  });
  return (
    <group position={[0, -0.7, 0]} rotation={[0.28, 0, 0]} scale={0.86}>
      <group ref={rPlate}>
        <mesh material={M.goldDark} position={[0, -0.05, 0]}><cylinderGeometry args={[1.9, 1.84, 0.08, 128]} /></mesh>
        <mesh material={M.gold} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.88, 0.045, 24, 160]} /></mesh>
        <mesh ref={rAbt} geometry={abt} material={M.ivory} position={[0, 0.25, 0.1]} />
        <pointLight ref={rLight} color="#FFE2A0" position={[0, 0.5, 0.6]} distance={4} />
      </group>
      <group ref={rDome}>
        <mesh geometry={dome} material={M.gold} />
        <mesh material={M.gold} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.32, 0.055, 24, 160]} /></mesh>
        <mesh material={M.goldDark} position={[0, 1.39, 0]}><cylinderGeometry args={[0.05, 0.07, 0.16, 24]} /></mesh>
        <mesh material={M.gold} position={[0, 1.52, 0]}><sphereGeometry args={[0.14, 32, 32]} /></mesh>
      </group>
      <Sparkles count={46} scale={[5, 3.4, 2]} position={[0, 1.1, 0]} size={3.2} speed={0.35} color="#F6DFA4" />
    </group>
  );
}

/* 04 · Selo da casa — moeda com garfo e faca, nome à volta e ABT no verso */
const KNIFE = 'M100 64 C109 70 110 92 104 98 L104 134 Q100 137 96 134 L96 64 Z';
export function Selo({ scene, reveal }) {
  const coin = useMemo(() => {
    const s = new THREE.Shape(); s.absarc(0, 0, 1.6, 0, TAU, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 6, curveSegments: 128 });
    g.center(); return g;
  }, []);
  const knife = useMemo(() => extrudeSvg(KNIFE, { scale: 0.016, depth: 0.05, bevel: 0.015 }), []);
  const back = useMemo(() => extrudeSvg(glyphs.ABT.d, { scale: 0.0062, depth: 0.06, bevel: 0.015 }), []);
  const letters = useMemo(() => {
    const sc = 0.0029, R = 1.12, total = glyphs.ring.reduce((a, g) => a + g.w, 0) * sc;
    const gap = (TAU * R - total) / glyphs.ring.length;
    let cum = 0;
    return glyphs.ring.map((g) => {
      const w = g.w * sc;
      const th = Math.PI / 2 - (cum + w / 2) / R;
      cum += w + gap;
      if (!g.d.trim()) return null;
      return { geo: extrudeSvg(g.d, { scale: sc, depth: 0.04, bevel: 0.008, center: false, shiftX: -g.w / 2, curve: 8 }), pos: [R * Math.cos(th), R * Math.sin(th), 0], rot: th - Math.PI / 2 };
    }).filter(Boolean);
  }, []);
  const e = useExplode(scene);
  const rCoin = useRef(), rFront = useRef(), rBack = useRef(), rRing = useRef();
  useFrame((st) => {
    const r = reveal.get(), t = st.clock.elapsedTime, x = e.current;
    const fall = 1 - seg(r, 0, 0.7);
    const p = (t % 9) / 9;
    rCoin.current.position.y = 3.4 * fall;
    rCoin.current.rotation.x = fall * TAU * 1.5;
    rCoin.current.rotation.y = seg(p, 0.55, 0.85) * TAU * (1 - x);
    rFront.current.position.z = 0.17 + 0.6 * x;
    rBack.current.position.z = -0.17 - 0.6 * x;
    rRing.current.rotation.z = -t * 0.25 * x;
  });
  return (
    <group ref={rCoin} scale={0.85}>
      <mesh geometry={coin} material={M.wine} />
      <group ref={rFront}>
        <mesh material={M.white}><torusGeometry args={[1.43, 0.028, 16, 180]} /></mesh>
        <mesh material={M.white}><torusGeometry args={[0.96, 0.024, 16, 160]} /></mesh>
        <group ref={rRing}>
          {letters.map((l, i) => <mesh key={i} geometry={l.geo} material={M.white} position={l.pos} rotation={[0, 0, l.rot]} />)}
        </group>
        <group rotation={[0, 0, -0.7]}>
          <mesh material={M.white} position={[0, -0.2, 0]}><boxGeometry args={[0.085, 0.62, 0.05]} /></mesh>
          <mesh material={M.white} position={[0, 0.14, 0]}><boxGeometry args={[0.3, 0.06, 0.05]} /></mesh>
          {[-0.12, 0, 0.12].map((dx) => <mesh key={dx} material={M.white} position={[dx, 0.32, 0]}><boxGeometry args={[0.045, 0.32, 0.05]} /></mesh>)}
        </group>
        <mesh geometry={knife} material={M.white} rotation={[0, 0, 0.7]} />
      </group>
      <group ref={rBack} rotation={[0, Math.PI, 0]}>
        <mesh geometry={back} material={M.white} />
        <mesh material={M.white}><torusGeometry args={[1.43, 0.028, 16, 180]} /></mesh>
      </group>
    </group>
  );
}

export const LOGO3D = { lusona: Lusona, brasa: Brasa, campanula: Campanula, selo: Selo };
