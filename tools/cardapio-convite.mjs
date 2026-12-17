// Converte as fotos da pasta cardapio-convite (dadas pelo cliente) para public/cardapio-convite/<id>.webp,
// sem aumentar o tamanho original, e uma versão quadrada <id>-p.webp (para os pratos redondos).
// Uso: node tools/cardapio-convite.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC = '../../cardapio-convite/';
const OUT = 'public/cardapio-convite/';
const FOTOS = {
  'bacalhau': 'bacalhau.jpeg', 'peru': 'peru.jpeg', 'cozido': 'cozido.jpeg', 'saltitao': 'saltitao.jpeg',
  'bolo-rei': 'bolo-rei.jpeg', 'lombo': 'lombo suino grelhado com batata.jpeg', 'lasanha': 'lasanha de carne.jpeg',
  'arroz-grega': 'arroz a grega.jpeg', 'pave': 'pavê de chocolate.jpeg',
};
const webp = { quality: 92, effort: 6, smartSubsample: true };
mkdirSync(OUT, { recursive: true });
for (const [id, f] of Object.entries(FOTOS)) {
  const img = sharp(SRC + f).rotate();
  const m = await img.metadata();
  await img.clone().resize({ width: Math.min(m.width, 1600), withoutEnlargement: true }).webp(webp).toFile(`${OUT}${id}.webp`);
  const lado = Math.min(m.width, m.height, 600);
  await img.clone().resize(lado, lado, { fit: 'cover', position: sharp.strategy.attention }).webp(webp).toFile(`${OUT}${id}-p.webp`);
  console.log(id, `${m.width}x${m.height}`, `prato ${lado}px`);
}
