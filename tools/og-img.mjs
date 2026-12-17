// Gera as imagens de pré-visualização do convite (WhatsApp, Facebook…): public/kit/og-natal.jpg e og-ano-novo.jpg (1200x630).
// O envelope é o mesmo do convite: o selo de lacre vem do componente React (render no servidor), o texto é convertido
// em contornos com a Montserrat (@fontsource), e o sharp converte o SVG em JPG.
// Uso: node tools/og-img.mjs
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const font = (w) => { const b = readFileSync(`node_modules/@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff`); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const F800 = font(800), F600 = font(600);

// texto → contorno, com espaçamento entre letras e alinhamento
function txt(f, s, x, y, size, { spacing = 0, align = 'start', fill = '#fff' } = {}) {
  const adv = (ch) => f.getAdvanceWidth(ch, size) + spacing;
  const width = [...s].reduce((a, ch) => a + adv(ch), 0) - spacing;
  let cx = align === 'middle' ? x - width / 2 : align === 'end' ? x - width : x;
  let d = '';
  for (const ch of s) { d += f.getPath(ch, cx, y, size).toPathData(2); cx += adv(ch); }
  return `<path d="${d}" fill="${fill}"/>`;
}

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { SeloLacre } = await vite.ssrLoadModule('/src/CartaNatal.jsx');
const seloMono = `data:image/svg+xml;base64,${readFileSync('public/kit/selo-mono-preto.svg').toString('base64')}`;
const lacre = (ano) => renderToStaticMarkup(createElement(SeloLacre, { ano }))
  .replace(/^<span[^>]*>/, '').replace(/<\/span>$/, '')
  .replace('./kit/selo-mono-preto.svg', seloMono)
  .replace(/ style="mix-blend-mode:multiply"/, '')
  .replace(/ class="[^"]*"/g, '')
  .replace('<svg ', '<svg x="150" y="95" width="340" height="340" overflow="visible" ');

const TEMAS = {
  natal: {
    fundo: ['#24523A', '#183A28', '#0F2619'], aba: ['#B3141E', '#8E1119', '#5A070E'],
    noite: 'Véspera de Natal', data: '24 DE DEZEMBRO', txtAba: '#FFF3DC', sub: '#F7DFA0',
  },
  'ano-novo': {
    fundo: ['#1B2A55', '#0E1634', '#060A1A'], aba: ['#FFF0C2', '#E2B866', '#A9792A'],
    noite: 'Passagem de Ano', data: '31 DE DEZEMBRO', txtAba: '#0E1634', sub: '#3A2A0A',
  },
};

for (const [id, t] of Object.entries(TEMAS)) {
  const ano = id === 'ano-novo';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="f" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="${t.fundo[0]}"/><stop offset=".55" stop-color="${t.fundo[1]}"/><stop offset="1" stop-color="${t.fundo[2]}"/></radialGradient>
    <linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.aba[0]}"/><stop offset=".45" stop-color="${t.aba[1]}"/><stop offset="1" stop-color="${t.aba[2]}"/></linearGradient>
    <linearGradient id="ouro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A9792A"/><stop offset=".3" stop-color="#F7E2A6"/><stop offset=".55" stop-color="#D4A548"/><stop offset=".75" stop-color="#FFF0C2"/><stop offset="1" stop-color="#B8862F"/></linearGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="-8" dy="0" stdDeviation="12" flood-opacity=".4"/></filter>
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".02 .9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>
  <rect width="1200" height="630" fill="url(#f)"/>
  <rect width="1200" height="630" fill="#000" filter="url(#g)"/>
  <path d="M0 0 L640 300 L0 630" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/>
  <polygon points="1200,0 1200,630 470,265" fill="url(#a)" filter="url(#s)"/>
  ${ano ? '<circle cx="320" cy="265" r="150" fill="#0E1634" stroke="rgba(232,236,245,.55)" stroke-width="3"/>' : ''}
  ${lacre(ano)}
  ${txt(F600, 'TEM UM CONVITE', 320, 488, 22, { spacing: 7, align: 'middle', fill: '#E2B866' })}
  ${txt(F800, 'Abra o envelope', 320, 548, 46, { align: 'middle', fill: 'url(#ouro)' })}
  ${txt(F600, 'ABT RESTAURANTE', 1130, 250, 22, { spacing: 6, align: 'end', fill: t.sub })}
  ${txt(F800, t.noite, 1130, 318, 56, { align: 'end', fill: t.txtAba })}
  ${txt(F600, `${t.data} · BAIRRO AZUL`, 1130, 366, 20, { spacing: 3, align: 'end', fill: t.sub })}
  <rect x="14" y="14" width="1172" height="602" rx="18" fill="none" stroke="rgba(226,184,102,.45)" stroke-width="2"/>
</svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/kit/og-${id}.jpg`);
  console.log('ok', id);
}
await vite.close();
