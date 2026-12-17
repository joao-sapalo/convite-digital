// Converte as fotos de Natal e Ano Novo (pastas natal-img e ano-novo do dossier) para WebP em public/festas/.
// Uso: node tools/festas-img.mjs <pasta natal-img> <pasta ano-novo>
// Qualidade máxima: as fotos não são reduzidas (só a de 3000 px desce para 2400 px) e a compressão é leve.
// <nome>.webp no tamanho original e <nome>-m.webp até 1200 px para o telemóvel (igual ao original quando este é menor).
import sharp from 'sharp';
import path from 'node:path';
import { mkdirSync } from 'node:fs';

const [natal, ano] = process.argv.slice(2);
if (!natal || !ano) { console.error('Uso: node tools/festas-img.mjs <natal-img> <ano-novo>'); process.exit(1); }

// [pasta, ficheiro, nome, recorte opcional em fracções {top, height}]
const MAP = [
  [natal, '797f6b2c12bc93fd3472e0470506a549.jpeg', 'natal-bolas'],
  [natal, 'fundo-de-natal-com-galhos-de-pinheiros-e-bolas-penduradas_1048-11258.avif', 'natal-grinalda', { top: 0, height: 0.36 }],
  [natal, 'images (1).jpg', 'natal-enfeitar'],
  [natal, 'images.jpg', 'natal-bola'],
  [natal, 'momentos-de-natal-em-casa_23-2151898217.avif', 'natal-maos'],
  [natal, 'rvore_de_natal_luminosa_gigante_led_fabricada_em_e_1_20260513113737_f17fb784db85.webp', 'natal-arvore'],
  [ano, '91f713719943087979a4355a0d263724.jpg', 'ano-mesa-branca'],
  [ano, 'images (1).jpg', 'ano-mesa-vermelha'],
  [ano, 'images.jpg', 'ano-brinde'],
  [ano, 'photo-1573690706484-86f444f0b940.avif', 'ano-estrelinhas'],
];

mkdirSync('public/festas', { recursive: true });
for (const [dir, file, name, crop] of MAP) {
  let img = sharp(path.join(dir, file)).rotate();
  if (crop) {
    const m = await img.metadata();
    img = img.extract({ left: 0, top: Math.round(m.height * crop.top), width: m.width, height: Math.round(m.height * crop.height) });
    img = sharp(await img.toBuffer());
  }
  const webp = { quality: 92, effort: 6, smartSubsample: true };
  await img.clone().resize({ width: 2400, withoutEnlargement: true }).webp(webp).toFile(`public/festas/${name}.webp`);
  await img.clone().resize({ width: 1200, withoutEnlargement: true }).webp(webp).toFile(`public/festas/${name}-m.webp`);
  const m = await sharp(`public/festas/${name}.webp`).metadata();
  console.log(name, `${m.width}x${m.height}`);
}
