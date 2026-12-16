import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import glyphs from './glyphs.json';

export { glyphs };

const loader = new SVGLoader();

// Formas a partir de um "d" SVG
export function shapesFrom(d) {
  const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  return data.paths.flatMap((p) => SVGLoader.createShapes(p));
}

// Inverte o Y (SVG desce, three sobe) mantendo as faces viradas para fora
function flipY(geo) {
  geo.scale(1, -1, 1);
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const name of ['position', 'normal', 'uv']) {
    const a = g.attributes[name];
    if (!a) continue;
    const s = a.itemSize;
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < s; k++) {
        const t = a.array[(i + 1) * s + k];
        a.array[(i + 1) * s + k] = a.array[(i + 2) * s + k];
        a.array[(i + 2) * s + k] = t;
      }
    }
  }
  g.computeVertexNormals();
  return g;
}

// Extrusão de um caminho SVG, à escala, centrada (ou não)
export function extrudeSvg(d, { scale = 0.01, depth = 0.2, bevel = 0.03, center = true, shiftX = 0, curve = 18 } = {}) {
  const shapes = shapesFrom(d);
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: depth / scale,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel / scale,
    bevelSize: (bevel * 0.7) / scale,
    bevelSegments: 5,
    curveSegments: curve,
  });
  geo.translate(shiftX, 0, 0);
  geo.scale(scale, scale, scale);
  const g = flipY(geo);
  if (center) g.center();
  return g;
}

// Curva da rosa de quatro pétalas (lusona)
export function roseCurve(a = 1.2) {
  const pts = [];
  for (let i = 0; i < 400; i++) {
    const t = (i / 400) * Math.PI * 2;
    const r = a * Math.cos(2 * t);
    pts.push(new THREE.Vector3(r * Math.cos(t), r * Math.sin(t), 0.14 * Math.cos(t)));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

export function circleCurve(r) {
  const pts = [];
  for (let i = 0; i < 160; i++) {
    const t = (i / 160) * Math.PI * 2 + Math.PI / 2;
    pts.push(new THREE.Vector3(r * Math.cos(t), r * Math.sin(t), 0));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

export const damp = THREE.MathUtils.damp;
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// sub-intervalo [a,b] de 0..1, com easing
export const seg = (v, a, b) => ease(clamp01((v - a) / (b - a)));
