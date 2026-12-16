// Converte as fotos do menu para WebP (1400 px e 700 px)
import sharp from 'sharp';
import path from 'node:path';
const src = process.argv[2];
const map = {
  'WhatsApp Image 2026-12-14 at 13.42.14.jpeg': 'peixe-grelhado',
  'WhatsApp Image 2026-12-14 at 13.42.50.jpeg': 'calulu-funge',
  'WhatsApp Image 2026-12-14 at 13.50.33 (1).jpeg': 'funge-carne',
  'WhatsApp Image 2026-12-14 at 13.50.33 (2).jpeg': 'muamba-galinha',
  'WhatsApp Image 2026-12-14 at 13.50.33.jpeg': 'calulu-peixe',
  'WhatsApp Image 2026-12-14 at 13.50.34 (1).jpeg': 'hamburguer',
  'WhatsApp Image 2026-12-14 at 13.50.34.jpeg': 'feijao-kizaca',
  'WhatsApp Image 2026-12-14 at 16.50.15.jpeg': 'kizaca-mandioca',
};
for (const [f, slug] of Object.entries(map)) {
  const img = sharp(path.join(src, f)).rotate();
  await img.clone().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/menu/${slug}.webp`);
  await img.clone().resize({ width: 700, withoutEnlargement: true }).webp({ quality: 76 }).toFile(`public/menu/${slug}-p.webp`);
  const m = await sharp(path.join(src, f)).metadata();
  console.log(slug, m.width + 'x' + m.height);
}
