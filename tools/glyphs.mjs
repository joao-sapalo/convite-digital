// Gera os contornos Montserrat 800 usados nos logos 3D (src/glyphs.json)
import opentype from 'opentype.js';
import fs from 'node:fs';
const buf = fs.readFileSync('node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff');
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const out = {};
const word = (t, size, ls = 0) => {
  let x = 0; const paths = [];
  for (const ch of t) {
    const g = font.charToGlyph(ch);
    paths.push(g.getPath(x, 0, size).toPathData(3));
    x += (g.advanceWidth / font.unitsPerEm) * size + ls;
  }
  return { d: paths.join(' '), width: x - ls };
};
out.ABT = word('ABT', 100, 6);
out.A = word('A', 100);
// letras do selo, uma a uma
const ring = 'ABT RESTAURANTE · COZINHA & MESA · ';
out.ring = [...ring].map((c) => { const g = font.charToGlyph(c); return { c, d: g.getPath(0, 0, 100).toPathData(3), w: (g.advanceWidth / font.unitsPerEm) * 100 }; });
fs.writeFileSync('src/glyphs.json', JSON.stringify(out));
console.log('ok', out.ABT.width.toFixed(1), out.ring.length);
