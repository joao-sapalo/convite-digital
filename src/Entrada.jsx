// Entrada no restaurante: o vídeo «homepage» abre sozinho até ao letreiro e depois avança e recua com o scroll.
import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { motion, useScroll, useTransform, useMotionValue, animate, useReducedMotion } from 'framer-motion';
import { Selo } from './Logos.jsx';

const EASE = [0.22, 1, 0.36, 1];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const INTRO = 2.6; // segundos que tocam sozinhos ao abrir: a rua e o letreiro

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

/* ---------- Frases ao longo do vídeo (tempos em segundos do vídeo) ---------- */
function Beat({ vt, at, children, className = '' }) {
  const [a, b] = at;
  const o = useTransform(vt, [a, a + 0.4, b - 0.4, b], [0, 1, 1, 0]);
  const y = useTransform(vt, [a, b], [24, -24]);
  return <motion.div className={`beat ${className}`} style={{ opacity: o, y }}>{children}</motion.div>;
}

export function Entrada({ ready = true }) {
  const ref = useRef(), video = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const intro = useMotionValue(0);   // parte que toca sozinha
  const vt = useMotionValue(0);      // tempo atual do vídeo, para as frases
  const reduce = useReducedMotion();
  const [loaded, setLoaded] = useState(false);

  // carrega o vídeo inteiro em memória: assim o scroll salta para qualquer frame sem esperar pela rede
  useEffect(() => {
    const v = video.current;
    const src = matchMedia('(max-width: 820px)').matches ? './video/homepage-mobile.mp4' : './video/homepage.mp4';
    let url, alive = true;
    const start = () => {
      v.play().then(() => v.pause()).catch(() => {});
      setLoaded(true);
    };
    v.addEventListener('loadeddata', start, { once: true });
    fetch(src).then((r) => r.blob()).then((b) => { if (!alive) return; url = URL.createObjectURL(b); v.src = url; })
      .catch(() => { if (alive) v.src = src; });
    return () => { alive = false; v.removeEventListener('loadeddata', start); if (url) URL.revokeObjectURL(url); };
  }, []);

  // a rua e o letreiro só tocam sozinhos depois da abertura das festas
  useEffect(() => {
    if (!loaded || !ready) return;
    if (reduce) { intro.set(INTRO); return; }
    const c = animate(intro, INTRO, { duration: INTRO, ease: 'linear', delay: 0.3 });
    return () => c.stop();
  }, [loaded, ready]);

  // segue o scroll com suavidade: o tempo do vídeo aproxima-se do alvo a cada frame
  useEffect(() => {
    let raf, cur = 0;
    const tick = () => {
      const v = video.current;
      const D = v && v.duration ? v.duration : 16;
      const target = Math.min(D - 0.05, intro.get() + clamp(scrollYProgress.get()) * (D - INTRO));
      cur += (target - cur) * 0.18;
      if (Math.abs(target - cur) < 0.004) cur = target;
      if (v && v.readyState >= 2 && !v.seeking && Math.abs(v.currentTime - cur) > 0.015) v.currentTime = cur;
      vt.set(cur);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const fade = useTransform(scrollYProgress, [0.94, 1], [0, 1]);
  const hint = useTransform(scrollYProgress, [0, 0.04], [1, 0]);
  const enter = () => {
    const el = ref.current, top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * 0.3, behavior: 'smooth' });
  };

  return (
    <section ref={ref} className="entrada" id="inicio" aria-label="Entrada no restaurante">
      <div className="entrada-pin">
        <video ref={video} className="entrada-video" muted playsInline preload="auto" poster="./video/homepage-poster.webp" aria-hidden="true" tabIndex={-1} />
        <div className="beats">
          <Beat vt={vt} at={[-1, 3]} className="first">
            <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>Cozinha angolana</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 1, ease: EASE }}>Chegou ao<br />ABT Restaurante.</motion.h1>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="cta">
              <button className="btn" onClick={enter}>Entrar</button>
              <a className="btn ghost" href="#menu">Ir direto ao menu</a>
            </motion.div>
          </Beat>
          <Beat vt={vt} at={[3.2, 6.2]}><h2>Seja bem-vindo.</h2><p>Entre, a casa é sua.</p></Beat>
          <Beat vt={vt} at={[6.4, 8.8]} className="right"><h2>Uma sala para partilhar.</h2></Beat>
          <Beat vt={vt} at={[9, 11.6]}><h2>O balcão.</h2><p>Uma bebida fresca enquanto a mesa se prepara.</p></Beat>
          <Beat vt={vt} at={[11.8, 14.8]} className="right"><h2>Pratos da terra,<br />servidos à mesa.</h2></Beat>
          <Beat vt={vt} at={[14.9, 17]}><h2>Veja o que a cozinha preparou.</h2></Beat>
        </div>
        <motion.span className="scroll-hint" style={{ opacity: hint }} aria-hidden="true"><i /></motion.span>
        <motion.div className="entrada-fade" style={{ opacity: fade }} aria-hidden="true" />
      </div>
    </section>
  );
}
