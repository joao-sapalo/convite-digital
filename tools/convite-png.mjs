// Gera HTML estático 1080×1920 de cada convite (para exportar em PNG para WhatsApp/Instagram)
import fs from 'node:fs';
import path from 'node:path';
const selo = fs.readFileSync('public/kit/selo-cor.svg', 'utf8').replace('<svg ', '<svg class="selo" ');
const C = [
  ['natal', 'Véspera de Natal', 'Quinta-feira, 24 de dezembro de 2026', 'Uma mesa posta para quem mais gosta. Venha cear connosco na noite de consoada.', 'luzes', 'peixe-grelhado', 'width:1080px;height:760px;object-fit:cover;object-position:50% 55%'],
  ['ano-novo', 'Passagem de Ano', 'Quinta-feira, 31 de dezembro de 2026', 'Despedimo-nos de 2026 à mesa e recebemos 2027 juntos, com a cozinha da casa.', 'confetes', 'carne-salteada', 'width:1760px;height:auto;left:-470px;top:-30px'],
];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const [id, title, date, text, fx, dish, focus] of C) {
  const deco = Array.from({ length: fx === 'luzes' ? 70 : 90 }, () => {
    const x = rnd() * 1080, y = 760 + rnd() * 1100, s = 4 + rnd() * 10;
    return fx === 'luzes'
      ? `<i style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:#FFD9A0;box-shadow:0 0 ${s * 2}px #FFB066;opacity:${0.35 + rnd() * 0.6}"></i>`
      : `<i style="left:${x}px;top:${y}px;width:${s * 1.3}px;height:${s * 2.4}px;border-radius:2px;transform:rotate(${rnd() * 180}deg);background:${['#F7801E', '#FFFFFF', '#FFF3DC', '#FFB066'][Math.floor(rnd() * 4)]}"></i>`;
  }).join('');
  const html = `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:Montserrat,Arial,sans-serif;background:#171717 radial-gradient(70% 40% at 50% 28%,rgba(247,128,30,.28),transparent 70%);color:#FFF3DC;position:relative}
.deco i{position:absolute;border-radius:50%}
.heroBox{position:absolute;left:0;top:0;width:1080px;height:760px;overflow:hidden}.hero{position:absolute;left:0;top:0;${focus}}
.fade{position:absolute;left:0;top:0;width:1080px;height:760px;background:linear-gradient(rgba(23,23,23,.15) 0,rgba(23,23,23,0) 35%,rgba(23,23,23,.6) 75%,#171717 100%)}
.selo{position:absolute;left:400px;top:600px;width:280px;height:280px;filter:drop-shadow(0 30px 50px rgba(0,0,0,.6))}
.deco{opacity:.7}
.copy{position:absolute;left:90px;right:90px;top:910px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:22px}
.from{font-size:40px;font-weight:600;color:#F7801E;margin:0}
h1{margin:0;font-size:104px;line-height:1.02;font-weight:800;color:#fff}
.date{margin:0;font-size:44px;font-weight:600}
.text{margin:0;font-size:40px;line-height:1.45;color:#D8CFC0;max-width:820px}
.det{width:100%;margin-top:20px;border-top:2px solid #2C2C2C}
.det div{display:flex;justify-content:space-between;padding:18px 0;border-bottom:2px solid #2C2C2C;font-size:36px}
.det span{color:#BDB4A6}.det b{font-weight:600}
.btn{margin-top:16px;padding:30px 70px;border-radius:999px;background:#F7801E;color:#171717;font-size:42px;font-weight:700}
</style></head><body>
<div class="heroBox"><img class="hero" src="../public/cardapio/${dish}.webp" alt=""></div><div class="fade"></div><div class="deco">${deco}</div>${selo}
<div class="copy"><p class="from">ABT Restaurante convida</p><h1>${title}</h1><p class="date">${date}</p><p class="text">${text}</p>
<div class="det"><div><span>Hora</span><b>A indicar</b></div><div><span>Ementa</span><b>A indicar</b></div><div><span>Reservas</span><b>Contacto a indicar</b></div></div>
<div class="btn">Reserve a sua mesa</div></div></body></html>`;
  fs.writeFileSync(path.join('tools', `convite-${id}.html`), html);
}
console.log('ok');
