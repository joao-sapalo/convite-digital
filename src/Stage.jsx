import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { LOGO3D } from './Logos.jsx';
import { damp } from './geo.js';

// [x, y, escala] por cena: computador e telemóvel
const DESK = [[1.7, 0.05, 0.95], [1.8, 0, 0.9], [1.6, 0.05, 0.95], [1.9, 0, 0.84], [0, 1.28, 0.4]];
const MOB = [[0, 0.42, 0.62], [0, 0.95, 0.5], [0, 0.42, 0.62], [0, 0.95, 0.48], [0, 1.75, 0.3]];

function Rig({ scene, reveal, children }) {
  const g = useRef(), spin = useRef(0);
  useFrame((st, dt) => {
    const P = (st.size.width < 820 ? MOB : DESK)[scene];
    const o = g.current, r = reveal.get(), t = st.clock.elapsedTime;
    o.position.x = damp(o.position.x, P[0], 3, dt);
    o.position.y = damp(o.position.y, P[1], 3, dt);
    o.scale.setScalar(damp(o.scale.x, P[2], 3, dt));
    if (scene === 2) spin.current += dt * 0.45;
    else spin.current = damp(spin.current, Math.round(spin.current / (Math.PI * 2)) * Math.PI * 2, 1.5, dt);
    const sway = Math.sin(t * 0.55) * (scene === 2 ? 0.15 : 0.42);
    o.rotation.y = spin.current + sway - (1 - r) * 2.4;
    o.rotation.x = damp(o.rotation.x, scene === 2 ? 0.32 : 0.04 + Math.sin(t * 0.4) * 0.05, 2.5, dt);
  });
  return <group ref={g}>{children}</group>;
}

function Backdrop({ color }) {
  const target = useRef(new THREE.Color(color));
  target.current.set(color);
  useFrame(({ scene }, dt) => {
    if (!scene.background) scene.background = new THREE.Color(color);
    scene.background.lerp(target.current, 1 - Math.exp(-4 * dt));
  });
  return null;
}

export default function Stage({ logo, scene, reveal }) {
  const Logo = LOGO3D[logo.id];
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.35, 7.4], fov: 35 }} gl={{ antialias: true }}>
      <Backdrop color={logo.bg} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Rig scene={scene} reveal={reveal}>
        <Logo key={logo.id} scene={scene} reveal={reveal} />
      </Rig>
      <ContactShadows position={[0, -2.1, 0]} opacity={logo.shadow} scale={10} blur={2.8} far={4.5} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -2]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 1, 0]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer form="ring" intensity={2.4} position={[2.5, 3, 5]} scale={2.5} />
      </Environment>
      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1.25} intensity={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
