// Logótipo animado do ABT Restaurante (Selo da casa), em MP4 para as redes sociais.
// Cada fotograma é um SVG feito a partir dos ficheiros oficiais do logótipo (public/kit), convertido pelo sharp
// e codificado pelo ffmpeg-static (H.264, 30 fps, faixa de som muda para o Instagram aceitar o ficheiro).
//   0,0–1,0 s  o selo cai a rodar como uma moeda e assenta de frente
//   0,8–1,6 s  os dois anéis brancos desenham-se
//   1,3–2,5 s  as letras do anel entram uma a uma
//   1,9–2,8 s  o garfo e a faca abrem-se em X
//   2,7–3,4 s  um brilho passa pelo selo
//   3,0–4,4 s  o nome e a linha de baixo sobem
//   4,4–6,0 s  o selo respira, em repouso
// Uso: node tools/motion-logo.mjs   → public/identidade/motion/abt-restaurante-<formato>.mp4 e .jpg (capa)
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';
import opentype from 'opentype.js';
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';

const OUT = 'public/identidade/motion/';
mkdirSync(OUT, { recursive: true });

const FORMATOS = [
  { id: '9x16', w: 1080, h: 1920, s: 0.50, nome: 'TikTok, Reels e Stories' },
  { id: '4x5', w: 1080, h: 1350, s: 0.40, nome: 'Feed do Instagram e do Facebook' },
  { id: '1x1', w: 1080, h: 1080, s: 0.34, nome: 'Quadrado' },
  { id: '16x9', w: 1920, h: 1080, s: 0.34, nome: 'Facebook e YouTube na horizontal' },
];
const FPS = 30, DUR = 6, N = FPS * DUR;

/* ---- partes do logótipo, tiradas dos SVG oficiais ---- */
const selo = readFileSync('public/kit/selo-cor.svg', 'utf8');
const letras = [...selo.matchAll(/<path transform="translate\(100 100\) rotate\(([\d.]+)\) translate\(0 -65\.5\)" d="([^"]+)"/g)].map((m) => ({ rot: +m[1], d: m[2] }));
const garfo = selo.match(/<g transform="rotate\(40 100 100\)"[^>]*>(<path[^>]*\/>)<\/g>/)[1];
const faca = selo.match(/<g transform="rotate\(-40 100 100\)">(<path[^>]*\/>)<\/g>/)[1];
const vert = readFileSync('public/kit/logo-vertical-negativo.svg', 'utf8');
const nome = [...vert.matchAll(/<path transform="translate\(([\d.]+) (\d+)\)" d="([^"]+)"\/>/g)].map((m) => ({ x: +m[1], y: +m[2], d: m[3] }));
if (letras.length < 20 || nome.length !== 2) throw new Error('Estrutura do logótipo inesperada');

const buf = (f) => { const b = readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const M500 = opentype.parse(buf('node_modules/@fontsource/montserrat/files/montserrat-latin-500-normal.woff'));
function linha(s, cx, y, size, spacing) {
  const adv = (ch) => M500.getAdvanceWidth(ch, size) + spacing;
  let x = cx - ([...s].reduce((a, ch) => a + adv(ch), 0) - spacing) / 2, d = '';
  for (const ch of s) { d += M500.getPath(ch, x, y, size).toPathData(2); x += adv(ch); }
  return d;
}

/* ---- tempo ---- */
const clamp = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const outCubic = (x) => 1 - (1 - x) ** 3;
const outBack = (x, k = 1.7) => 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
const outExpo = (x) => (x === 1 ? 1 : 1 - 2 ** (-10 * x));

function quadro(f, F) {
  const t = f / FPS;
  const k = (Math.min(F.w, F.h) * F.s) / 200;          // escala do selo (200 unidades no SVG)
  const altura = 370 * k + 80;                           // selo + nome + linha de baixo
  const x0 = F.w / 2 - 151.5 * k, y0 = (F.h - altura) / 2;
  const cx = F.w / 2, cy = y0 + 100 * k;

  // moeda: cai, roda duas vezes e assenta (escala horizontal = cosseno do ângulo)
  const pq = seg(t, 0, 1.0);
  const ang = (1 - outCubic(pq)) * Math.PI * 4;
  const sx = Math.max(0.02, Math.abs(Math.cos(ang)));
  const queda = outBack(seg(t, 0, 0.75), 1.4);
  const respira = t > 4.4 ? 1 + 0.012 * Math.sin((t - 4.4) * Math.PI * 1.25) : 1;
  const esc = (0.35 + 0.65 * queda) * respira;
  const yQueda = (1 - outCubic(seg(t, 0, 0.75))) * -F.h * 0.18;

  const C1 = 2 * Math.PI * 84, C2 = 2 * Math.PI * 56;
  const r1 = outCubic(seg(t, 0.8, 1.45)), r2 = outCubic(seg(t, 0.95, 1.6));
  const ls = letras.map((l, i) => {
    const p = outCubic(seg(t, 1.3 + i * 0.035, 1.6 + i * 0.035));
    return p ? `<path opacity="${p.toFixed(3)}" transform="translate(100 100) rotate(${(l.rot - (1 - p) * 14).toFixed(2)}) translate(0 ${(-65.5 - (1 - p) * 8).toFixed(2)})" d="${l.d}"/>` : '';
  }).join('');
  const pc = seg(t, 1.9, 2.8), abre = outBack(pc, 2.2), op = clamp(pc * 3);
  const cruz = op ? `<g stroke="#FFFFFF" fill="#FFFFFF" opacity="${op.toFixed(3)}">
      <g transform="rotate(${(40 * abre).toFixed(2)} 100 100)" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${garfo}</g>
      <g transform="rotate(${(-40 * abre).toFixed(2)} 100 100)">${faca}</g></g>` : '';
  const pb = seg(t, 2.7, 3.4);
  const brilho = pb > 0 && pb < 1 ? `<rect x="${(-120 + pb * 340).toFixed(1)}" y="-40" width="60" height="280" fill="url(#brilho)" transform="rotate(20 100 100)" clip-path="url(#disco)"/>` : '';

  const pn = outExpo(seg(t, 3.0, 3.9)), pr = outExpo(seg(t, 3.3, 4.2)), pt = outCubic(seg(t, 3.7, 4.4));
  const sombra = 0.45 * outCubic(seg(t, 0.4, 1.0));
  const glow = 0.22 * outCubic(seg(t, 0.6, 2.4));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${F.w}" height="${F.h}" viewBox="0 0 ${F.w} ${F.h}">
  <defs>
    <radialGradient id="fundo" cx=".5" cy="${(cy / F.h).toFixed(3)}" r="${(0.9 * Math.max(F.w, F.h) / F.h).toFixed(3)}" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="#2A221C"/><stop offset=".55" stop-color="#171717"/><stop offset="1" stop-color="#0E0E0E"/></radialGradient>
    <radialGradient id="aura"><stop offset="0" stop-color="#F7801E" stop-opacity="1"/><stop offset="1" stop-color="#F7801E" stop-opacity="0"/></radialGradient>
    <radialGradient id="chao"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="brilho" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="disco"><circle cx="100" cy="100" r="96"/></clipPath>
  </defs>
  <rect width="${F.w}" height="${F.h}" fill="url(#fundo)"/>
  <circle cx="${cx}" cy="${cy}" r="${(170 * k).toFixed(1)}" fill="url(#aura)" opacity="${glow.toFixed(3)}"/>
  <ellipse cx="${cx}" cy="${(cy + 104 * k).toFixed(1)}" rx="${(80 * k * esc * sx).toFixed(1)}" ry="${(10 * k).toFixed(1)}" fill="url(#chao)" opacity="${sombra.toFixed(3)}"/>
  <g transform="translate(${cx} ${(cy + yQueda).toFixed(1)}) scale(${(k * esc * sx).toFixed(4)} ${(k * esc).toFixed(4)}) translate(-100 -100)">
    <circle cx="100" cy="100" r="96" fill="#F7801E"/>
    <circle cx="100" cy="100" r="84" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="${C1.toFixed(2)}" stroke-dashoffset="${(C1 * (1 - r1)).toFixed(2)}" transform="rotate(-90 100 100)"/>
    <circle cx="100" cy="100" r="56" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="${C2.toFixed(2)}" stroke-dashoffset="${(C2 * (1 - r2)).toFixed(2)}" transform="rotate(90 100 100)"/>
    <g fill="#FFFFFF">${ls}</g>
    ${cruz}
    ${brilho}
  </g>
  <g transform="translate(${x0.toFixed(1)} ${y0.toFixed(1)}) scale(${k.toFixed(4)})" fill="#FFFFFF">
    <path opacity="${pn.toFixed(3)}" transform="translate(${nome[0].x} ${(nome[0].y + (1 - pn) * 22).toFixed(2)})" d="${nome[0].d}"/>
    <path opacity="${pr.toFixed(3)}" fill="#FFF3DC" transform="translate(${nome[1].x} ${(nome[1].y + (1 - pr) * 18).toFixed(2)})" d="${nome[1].d}"/>
  </g>
  <path opacity="${(pt * 0.75).toFixed(3)}" fill="#FFF3DC" d="${linha('BAIRRO AZUL · LUANDA', cx, y0 + 370 * k + 64 + (1 - pt) * 12, Math.round(k * 13), k * 3.4)}"/>
</svg>`;
}

if (process.argv[2] === '--prever') {           // folha de contacto para rever a animação sem codificar
  const F = FORMATOS[+(process.argv[3] || 0)], ts = [0.3, 0.7, 1.2, 1.7, 2.2, 2.6, 3.0, 3.5, 5.9];
  const tiles = await Promise.all(ts.map((t) => sharp(Buffer.from(quadro(Math.round(t * FPS), F))).resize({ width: 360 }).png().toBuffer()));
  const th = Math.round(360 * F.h / F.w);
  await sharp({ create: { width: 360 * 3, height: th * 3, channels: 3, background: '#000' } })
    .composite(tiles.map((b, i) => ({ input: b, left: (i % 3) * 360, top: Math.floor(i / 3) * th }))).jpeg().toFile(process.argv[4]);
  process.exit(0);
}

for (const F of FORMATOS) {
  const nomeF = `${OUT}abt-restaurante-${F.id}`;
  const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-shortest',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', `${nomeF}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => ff.on('close', (c) => (c ? erro(new Error(`ffmpeg ${c}`)) : ok())));
  for (let f = 0; f < N; f++) {
    const png = await sharp(Buffer.from(quadro(f, F))).png({ compressionLevel: 1 }).toBuffer();
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fim;
  await sharp(Buffer.from(quadro(N - 1, F))).jpeg({ quality: 88, mozjpeg: true }).toFile(`${nomeF}.jpg`);
  console.log('ok', F.id, F.w + 'x' + F.h, F.nome);
}
