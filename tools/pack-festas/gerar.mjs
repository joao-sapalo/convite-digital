// Pack Festas «Natal Dourado»: gera os 8 visuais em PNG a partir de modelo.html + pack.json, com o Edge sem janela.
// Uso (na pasta logos-3d):  node tools/pack-festas/gerar.mjs [--html] [1 2 …]
//   --html  deixa os render-N.html para abrir no navegador e afinar à mão
//   números: gera só esses visuais
// Saída: ../pack-festas (pasta abt-restaurante/pack-festas)
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';

const DIR = resolve('tools/pack-festas');
const OUT = resolve('../pack-festas');
const FONTES = resolve('node_modules/@fontsource/montserrat/files').replace(/\\/g, '/');
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);

export const VISUAIS = [
  [1, '01-menu-natal-4x5', 1080, 1350], [2, '02-reservas-festas-4x5', 1080, 1350], [3, '03-horario-festas-9x16', 1080, 1920],
  [4, '04-reveillon-4x5', 1080, 1350], [5, '05-feliz-natal-1x1', 1080, 1080], [6, '06-feliz-ano-novo-1x1', 1080, 1080],
  [7, '07-prato-destaque-9x16', 1080, 1920], [8, '08-ultimas-mesas-9x16', 1080, 1920],
];

const args = process.argv.slice(2);
const manterHtml = args.includes('--html');
const so = args.filter((a) => /^\d+$/.test(a)).map(Number);
const pack = JSON.parse(readFileSync(`${DIR}/pack.json`, 'utf8'));
const fontes = `<style>${[400, 500, 600, 700, 800].map((w) => `@font-face{font-family:Montserrat;font-weight:${w};src:url("file:///${FONTES}/montserrat-latin-${w}-normal.woff2") format("woff2")}@font-face{font-family:Montserrat;font-style:italic;font-weight:${w};src:url("file:///${FONTES}/montserrat-latin-${w}-italic.woff2") format("woff2")}`).join('')}</style>`;
const modelo = readFileSync(`${DIR}/modelo.html`, 'utf8').replace('<!--FONTES-->', fontes);
mkdirSync(OUT, { recursive: true });

const correr = (bin, a) => new Promise((ok) => execFile(bin, a, () => ok()));
const espera = async (f, desde) => { for (let t = 0; t < 90; t++) { if (existsSync(f) && statSync(f).mtimeMs > desde && statSync(f).size > 1000) return; await new Promise((r) => setTimeout(r, 500)); } throw new Error(`Sem imagem: ${f}`); };

// série de pratos (10 a 17, 4:5) e quadros 9:16 para o vídeo (pasta _video)
const LISTA = [...VISUAIS];
pack.serie.forEach((id, i) => {
  LISTA.push([100 + i, `${10 + i}-prato-${id}-1x1`, 1080, 1080, id]);
  LISTA.push([200 + i, `_video/prato-${id}-9x16`, 1080, 1920, id]);
});
mkdirSync(`${OUT}/_video`, { recursive: true });
for (const [v, nome, w, h, prato] of LISTA) {
  if (so.length && !so.includes(v) && !(so.includes(10) && v >= 100)) continue;
    const html = `${DIR}/render-${v}.html`;
  writeFileSync(html, modelo.replace('<script>\nconst P', `<script>window.PACK=${JSON.stringify(pack)};window.V=${prato ? "'prato'" : v};window.PRATO=${JSON.stringify(prato || null)};window.TAM=${prato ? JSON.stringify([w, h]) : 'null'};</script>\n<script>\nconst P`));
  const png = `${OUT}/${nome}.png`;
  const desde = Date.now();
  await correr(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files',
    `--user-data-dir=${resolve(process.env.TEMP || '.', 'pack-festas-edge')}`, '--virtual-time-budget=6000', `--window-size=${w},${h}`,
    `--screenshot=${png}`, `file:///${html.replace(/\\/g, '/')}`]);
  await espera(png, desde);
  if (!manterHtml) rmSync(html);
  console.log('ok', nome, `${w}x${h}`);
}
