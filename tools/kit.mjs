// Gera o kit plano do Selo da casa (SVG com letras vectorizadas) em public/kit/
import opentype from 'opentype.js';
import fs from 'node:fs';

const load = (w) => {
  const b = fs.readFileSync(`node_modules/@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F800 = load(800), F500 = load(500);

const C = { orange: '#F7801E', white: '#FFFFFF', cream: '#FFF3DC', black: '#171717' };

// palavra vectorizada: devolve { d, w } com a linha de base em y=0
function word(font, text, size, track = 0) {
  let x = 0; const ds = [];
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    ds.push(g.getPath(x, 0, size).toPathData(2));
    x += (g.advanceWidth / font.unitsPerEm) * size + track;
  }
  return { d: ds.join(''), w: x - track };
}

// texto à volta do círculo (sentido horário a partir do topo)
function ringText(text, size, r, cx = 100, cy = 100) {
  const gl = [...text].map((c) => { const g = F800.charToGlyph(c); return { c, g, w: (g.advanceWidth / F800.unitsPerEm) * size }; });
  const total = gl.reduce((a, b) => a + b.w, 0);
  const gap = (2 * Math.PI * r - total) / gl.length;
  let cum = 0; const out = [];
  for (const { g, w } of gl) {
    const th = (cum + w / 2) / r; // ângulo a partir do topo
    cum += w + gap;
    const d = g.getPath(-w / 2, 0, size).toPathData(2);
    if (!d) continue;
    const deg = (th * 180) / Math.PI;
    out.push(`<path transform="translate(${cx} ${cy}) rotate(${deg.toFixed(2)}) translate(0 ${-r})" d="${d}"/>`);
  }
  return out.join('');
}

const FORK = '<g transform="rotate(40 100 100)" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M91 66 V80 Q91 88 100 88 Q109 88 109 80 V66 M100 66 V82 M100 88 V134"/></g>';
const KNIFE = '<g transform="rotate(-40 100 100)"><path d="M100 64 C109 70 110 92 104 98 L104 134 Q100 137 96 134 L96 64 Z"/></g>';
const RING = ringText('ABT RESTAURANTE · COZINHA & MESA · ', 12.5, 65.5);

// símbolo em 200×200; fill = cor do disco (ou none), ink = cor do relevo
function symbol({ fill, ink, outline = false, text = true }) {
  return `<g>` +
    (fill !== 'none' ? `<circle cx="100" cy="100" r="96" fill="${fill}"/>` : '') +
    (outline ? `<circle cx="100" cy="100" r="94" fill="none" stroke="${ink}" stroke-width="4"/>` : '') +
    `<circle cx="100" cy="100" r="84" fill="none" stroke="${ink}" stroke-width="3"/>` +
    `<circle cx="100" cy="100" r="56" fill="none" stroke="${ink}" stroke-width="3"/>` +
    (text ? `<g fill="${ink}">${RING}</g>` : '') +
    `<g stroke="${ink}" fill="${ink}">${FORK.replace('fill="none"', 'fill="none"')}${KNIFE}</g>` +
    `</g>`;
}

const svg = (w, h, body, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>\n`;

const ABT = word(F800, 'ABT', 96, 14);
const REST = word(F500, 'RESTAURANTE', 24.5, 9.5);

// horizontal: símbolo 200 + 40 + texto
function horizontal(symOpts, textColor) {
  const tx = 240, W = tx + Math.max(ABT.w, REST.w) + 24;
  const body = symbol(symOpts) +
    `<g fill="${textColor}"><path transform="translate(${tx} 112)" d="${ABT.d}"/><path transform="translate(${tx + 2} 156)" d="${REST.d}"/></g>`;
  return svg(Math.ceil(W), 200, body);
}
// vertical: símbolo em cima, nome por baixo, centrado
function vertical(symOpts, textColor) {
  const W = Math.max(260, REST.w + 20), sx = (W - 200) / 2;
  const body = `<g transform="translate(${sx} 0)">${symbol(symOpts)}</g>` +
    `<g fill="${textColor}"><path transform="translate(${(W - ABT.w) / 2} 316)" d="${ABT.d}"/><path transform="translate(${(W - REST.w) / 2} 356)" d="${REST.d}"/></g>`;
  return svg(Math.ceil(W), 370, body);
}

const out = 'public/kit';
fs.mkdirSync(out, { recursive: true });
const files = {
  'selo-cor.svg': svg(200, 200, symbol({ fill: C.orange, ink: C.white })),
  'selo-mono-preto.svg': svg(200, 200, symbol({ fill: 'none', ink: C.black, outline: true })),
  'selo-mono-branco.svg': svg(200, 200, symbol({ fill: 'none', ink: C.white, outline: true })),
  'logo-horizontal-cor.svg': horizontal({ fill: C.orange, ink: C.white }, C.black),
  'logo-horizontal-negativo.svg': horizontal({ fill: C.orange, ink: C.white }, C.white),
  'logo-vertical-cor.svg': vertical({ fill: C.orange, ink: C.white }, C.black),
  'logo-vertical-negativo.svg': vertical({ fill: C.orange, ink: C.white }, C.white),
  // ícone: fundo laranja a toda a área, sem texto (lê-se a 48 px)
  'icone-app.svg': svg(1024, 1024, `<g transform="translate(512 512) scale(4.8) translate(-100 -100)">${symbol({ fill: 'none', ink: C.white, text: false })}</g>`, C.orange),
  'favicon.svg': svg(64, 64, `<circle cx="32" cy="32" r="32" fill="${C.orange}"/><g transform="translate(32 32) scale(0.5) translate(-100 -100)" stroke="${C.white}" fill="${C.white}">${FORK}${KNIFE}</g>`),
};
for (const [n, s] of Object.entries(files)) fs.writeFileSync(`${out}/${n}`, s);
console.log(Object.keys(files).join('\n'));
