// Ficheiros para descarregar no manual da marca (identidade.html):
//   public/identidade/kit/svg/*.svg  (cópia dos oficiais)   public/identidade/kit/png/*.png (2000 px de largura, fundo transparente)
//   public/identidade/kit/paleta.css e paleta.json          public/identidade/abt-restaurante-identidade.zip (feito com o PowerShell)
// Uso: node tools/identidade-kit.mjs  (correr antes o tools/motion-logo.mjs para os vídeos entrarem no zip)
import sharp from 'sharp';
import { mkdirSync, copyFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { GRUPOS, hexRgb, cmyk } from '../src/identidade-paleta.js';

const K = 'public/identidade/kit/';
rmSync(K, { recursive: true, force: true });
for (const d of ['svg', 'png', 'icone']) mkdirSync(K + d, { recursive: true });

const LOGOS = ['selo-cor', 'selo-mono-preto', 'selo-mono-branco', 'logo-horizontal-cor', 'logo-horizontal-negativo', 'logo-vertical-cor', 'logo-vertical-negativo'];
for (const l of LOGOS) {
  copyFileSync(`public/kit/${l}.svg`, `${K}svg/abt-restaurante-${l}.svg`);
  await sharp(`public/kit/${l}.svg`, { density: 900 }).resize({ width: 2000 }).png().toFile(`${K}png/abt-restaurante-${l}.png`);
}
for (const n of [1024, 512, 192, 180, 32]) copyFileSync(`public/kit/icone-app-${n}.png`, `${K}icone/abt-restaurante-icone-${n}.png`);
copyFileSync('public/kit/favicon.svg', `${K}icone/favicon.svg`);

const css = [':root {', ...GRUPOS.flatMap((g) => [`  /* ${g.titulo} */`, ...g.cores.map((c) => `  --abt-${c.id}: ${c.hex};`)]),
  "  --abt-letra: 'Montserrat', Arial, sans-serif;", '}', ''].join('\n');
writeFileSync(K + 'paleta.css', `/* ABT Restaurante: paleta oficial (manual da marca v1.0, dezembro de 2026) */\n${css}`);
writeFileSync(K + 'paleta.json', JSON.stringify(GRUPOS.map((g) => ({
  grupo: g.titulo, cores: g.cores.map((c) => ({ nome: c.nome, hex: c.hex, rgb: hexRgb(c.hex), cmyk_aproximado: cmyk(c.hex), uso: c.uso || undefined })),
})), null, 2));

const zip = 'public/identidade/abt-restaurante-identidade.zip';
if (existsSync(zip)) rmSync(zip);
const ps = `Compress-Archive -Path '${K}svg','${K}png','${K}icone','${K}paleta.css','${K}paleta.json','public/identidade/motion' -DestinationPath '${zip}' -CompressionLevel Optimal`;
execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
console.log('ok', zip);
