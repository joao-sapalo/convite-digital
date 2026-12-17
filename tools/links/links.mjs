// Mapa dos sites publicados do ABT Restaurante (PDF A4, uso interno ABT Studio).
// Gera tools/links/links.html (QR codes + capturas da pasta tools/guia/img) e imprime em PDF com o Edge.
// Uso (na pasta logos-3d): node tools/links/links.mjs  → ../links-sites-abt-restaurante.pdf
import QRCode from 'qrcode';
import { writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const DIR = resolve('tools/links');
const IMG = resolve('tools/guia/img').replace(/\\/g, '/');
const FONTES = resolve('node_modules/@fontsource/montserrat/files').replace(/\\/g, '/');
const OUT = resolve('../links-sites-abt-restaurante.pdf');
const VERIFICADO = '17 de dezembro de 2026';

const GRUPOS = [
  {
    tag: '1 · MARCA', titulo: 'Logótipo e identidade visual',
    lead: 'Como nasceu a marca do ABT Restaurante, do primeiro esboço ao manual de uso.',
    sites: [
      { nome: 'Propostas de logótipo em 3D', url: 'https://restaurante.africabuildstech.ao/index.html', privado: true,
        desc: 'As quatro propostas de logótipo (Lusona à mesa, Brasa, Campânula e Selo da casa) apresentadas em 3D. Cada uma tem cinco cenas: revelação, conceito, construção, cor e letra, aplicações.' },
      { nome: 'Selo da casa', url: 'https://restaurante.africabuildstech.ao/selo.html',
        desc: 'Apresentação do logótipo escolhido: garfo e faca em X com o nome à volta, em laranja e branco.' },
      { nome: 'Kit do Selo da casa', url: 'https://restaurante.africabuildstech.ao/kit.html',
        desc: 'Página de descarga dos ficheiros do logótipo nas várias versões, para uso do restaurante e dos fornecedores.' },
      { nome: 'Manual de identidade visual', url: 'https://identidade-visual-abt-restaurant.africabuildstech.ao', img: 'manual.png',
        desc: 'O manual completo da marca em dez secções: a marca, a história do símbolo, o logótipo, a paleta com códigos de cor, a letra, as regras de uso, o logótipo animado (vídeos para TikTok, Instagram e Facebook), as aplicações, o digital (site, convite e app) e a descarga do kit completo em zip.' },
    ],
  },
  {
    tag: '2 · SITE', titulo: 'Site do restaurante',
    lead: 'A montra permanente do restaurante: feita para durar o ano inteiro, sem decoração de época.',
    sites: [
      { nome: 'Site do ABT Restaurante', url: 'https://restaurante.africabuildstech.ao', img: 'site.png',
        desc: 'Site de cozinha angolana com três partes: o Menu com fotos dos pratos, A casa com o espaço e a história, e Reservar, que leva a reserva para o WhatsApp. Funciona no telemóvel e no computador; a assinatura «Feito por ABT Studio» fica discreta no rodapé.' },
    ],
  },
  {
    tag: '3 · CONVITE', titulo: 'Convite digital e captação de clientes',
    lead: 'O convite personalizado para o Natal e o Réveillon. É aqui que o restaurante recolhe as reservas e os contactos.',
    sites: [
      { nome: 'Convite digital', url: 'https://convite.africabuildstech.ao', img: 'convite.png',
        exemplo: 'https://convite.africabuildstech.ao/?para=Nome&noite=natal',
        desc: 'Convite de 10 páginas com o nome do convidado: capa com selo de lacre, a casa, o espaço, a noite, os pratos com fotos, a ementa, onde fica e a confirmação pelo WhatsApp. Tem botão para pôr o jantar no calendário. No WhatsApp, a pré-visualização mostra o nome do convidado e a imagem da noite.' },
      { nome: 'Página da equipa', url: 'https://convite.africabuildstech.ao/equipa.html', img: 'equipa.png', interno: true,
        desc: 'Ferramenta interna (não aparece no Google): a equipa escreve o nome do cliente e escolhe a noite; a página cria o link personalizado e o QR code, com botões para copiar, enviar pelo WhatsApp, abrir e descarregar o QR.' },
      { nome: 'Os dois convites em 3D', url: 'https://restaurante.africabuildstech.ao/convites.html',
        desc: 'Os convites de Natal e de Ano Novo em 3D, com separadores para passar de uma noite à outra. Serve para mostrar ao cliente as duas versões antes do convite personalizado.' },
    ],
  },
  {
    tag: '4 · APP DE GESTÃO', titulo: 'MesaViva, a app do restaurante',
    lead: 'A sala, a caixa e a cozinha ligadas. Em fase de testes: ainda faltam os preços dos pratos, a facturação certificada (AGT), os relatórios e a app do empregado.',
    sites: [
      { nome: 'Menu por QR', url: 'https://menu.africabuildstech.ao',
        desc: 'O menu que o cliente abre ao ler o QR da mesa: pratos com foto, vídeo e 3D, realidade aumentada que põe o prato em cima da mesa, e o pedido feito do telemóvel. Aberto sem QR de mesa, só pede para ler o QR.' },
      { nome: 'Caixa (POS)', url: 'https://caixa-restaurante.africabuildstech.ao', img: 'caixa.png', interno: true,
        desc: 'O posto da caixa: o salão em planta ou em grelha, as contas por mesa, os pagamentos, a taxa de serviço e o talão. Na gestão: stock com receitas e desconto automático, equipa com PIN, horário e mesas. Entrada com e-mail e palavra-passe.' },
      { nome: 'Ecrã da cozinha', url: 'https://cozinha-restaurante.africabuildstech.ao', img: 'cozinha.png', interno: true,
        desc: 'O ecrã da cozinha: os pedidos chegam da mesa e da caixa e continuam a funcionar sem internet. Entrada com e-mail e palavra-passe.' },
      { nome: 'API (servidor)', url: 'https://api-restaurante.africabuildstech.ao', interno: true, tecnico: true,
        desc: 'O servidor que liga o menu, a caixa e a cozinha. Não tem página para abrir: só as apps falam com ele.' },
    ],
  },
];

const qr = (u) => QRCode.toString(u, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0D0F14', light: '#0000' } });
for (const g of GRUPOS) for (const s of g.sites) s.qr = await qr(s.exemplo || s.url);
const curto = (u) => u.replace('https://', '');
const fonte = (w) => `@font-face{font-family:Montserrat;font-weight:${w};src:url("file:///${FONTES}/montserrat-latin-${w}-normal.woff2") format("woff2")}`;
const total = GRUPOS.reduce((n, g) => n + g.sites.length, 0);

const marca = (s) => [s.privado && '<i class="et priv">Link privado</i>', s.interno && !s.privado && `<i class="et">${s.tecnico ? 'Técnico' : 'Uso interno'}</i>`].filter(Boolean).join('');
const cartao = (s) => `
  <article class="site ${s.img ? 'com-img' : ''}">
    ${s.img ? `<img class="shot" src="file:///${IMG}/${s.img}" alt="">` : ''}
    <div class="txt">
      <h3>${s.nome} ${marca(s)}</h3>
      <a class="url" href="${s.url}">${curto(s.url)}</a>
      ${s.exemplo ? `<p class="ex">Exemplo: ${curto(s.exemplo)}</p>` : ''}
      <p>${s.desc}</p>
    </div>
    ${s.tecnico ? '' : `<div class="qr">${s.qr}</div>`}
  </article>`;

let pag = 2;
const bloco = (g, i) => `${i ? `<div class="sep"><span class="band">${g.tag}</span></div>` : ''}
  <h2 class="${i ? 'h2b' : ''}">${g.titulo}</h2>
  <p class="lead">${g.lead}</p>
  ${g.sites.map(cartao).join('')}`;
const pagina = (gs) => `
<section class="pg">
  <header class="cab"><span class="band">${gs[0].tag}</span><span class="pag-tit">Sites publicados · ABT Restaurante</span></header>
  ${gs.map(bloco).join('')}
  <footer class="rod"><span>Uso interno · ABT Studio</span><span>${pag++}</span></footer>
</section>`;

const indice = GRUPOS.map((g) => `<div class="ig"><b>${g.tag}</b>${g.sites.map((s) => `<div class="il"><span>${s.nome}</span><span>${curto(s.url)}</span></div>`).join('')}</div>`).join('');

const html = `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><title>Sites publicados · ABT Restaurante</title>
<style>
${[400, 500, 600, 700, 800].map(fonte).join('')}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Montserrat,sans-serif;color:#0D0F14;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;padding:16mm 16mm 18mm;position:relative;background:#FBF7F0;page-break-after:always;overflow:hidden}
.capa{background:#0D0F14;color:#F2E6D3;display:flex;flex-direction:column;padding:22mm 18mm}
.capa .logo{width:62mm}
.capa h1{font-size:34pt;font-weight:800;line-height:1.05;margin-top:auto;letter-spacing:-.01em}
.capa .sub{font-size:12pt;margin-top:6mm;color:#F2E6D3;max-width:150mm;line-height:1.5}
.capa .tags{margin-top:8mm;display:flex;gap:3mm}
.capa .tags span{border:1px solid #8A8F99;padding:1.6mm 3mm;font-size:8pt;font-weight:600;letter-spacing:.2em}
.capa .ind{margin-top:12mm;border-top:1px solid #23262E;padding-top:6mm;display:grid;grid-template-columns:1fr 1fr;gap:5mm 10mm}
.ig b{display:block;font-size:7.5pt;letter-spacing:.2em;color:#8A8F99;margin-bottom:2mm}
.il{display:flex;flex-direction:column;font-size:8.5pt;margin-bottom:1.6mm}
.il span:last-child{color:#8A8F99;font-size:7.5pt}
.capa .data{margin-top:10mm;font-size:8.5pt;color:#8A8F99;display:flex;justify-content:space-between}
.capa .data b{color:#E8642C;font-weight:600}
.cab{display:flex;justify-content:space-between;align-items:center}
.band{background:#0D0F14;color:#F2E6D3;font-size:7.5pt;font-weight:700;letter-spacing:.22em;padding:2.2mm 4mm;border-radius:1.2mm}
.pag-tit{font-size:7.5pt;letter-spacing:.18em;text-transform:uppercase;color:#8A8F99;font-weight:600}
h2{font-size:22pt;font-weight:800;margin-top:9mm;letter-spacing:-.01em}
.lead{font-size:10pt;line-height:1.55;color:#23262E;margin:2.5mm 0 5mm;max-width:165mm}
.site{display:grid;grid-template-columns:1fr 25mm;gap:5mm;align-items:start;background:#fff;border:1px solid #E7DCC9;border-radius:3mm;padding:4.5mm;margin-bottom:4mm}
.site.com-img{grid-template-columns:44mm 1fr 25mm}
.shot{width:44mm;height:30mm;object-fit:cover;object-position:top;border-radius:2mm;border:1px solid #E7DCC9}
h3{font-size:11.5pt;font-weight:700;display:flex;align-items:center;gap:2mm;flex-wrap:wrap}
.et{font-style:normal;font-size:6.5pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;background:#F2E6D3;color:#23262E;padding:1mm 2mm;border-radius:1mm}
.et.priv{background:#0D0F14;color:#F2E6D3}
.url{display:inline-block;font-size:9pt;font-weight:600;color:#0D0F14;margin-top:1.2mm;text-decoration:none;border-bottom:1.5px solid #E8642C}
.ex{font-size:7.5pt;color:#8A8F99;margin-top:1mm}
.txt p:last-child{font-size:8.6pt;line-height:1.5;color:#23262E;margin-top:2.2mm}
.qr svg{width:25mm;height:25mm;display:block}
.rod{position:absolute;left:16mm;right:16mm;bottom:9mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#8A8F99;border-top:1px solid #E7DCC9;padding-top:2.5mm}
.sep{margin-top:5mm}
.h2b{margin-top:3mm;font-size:17pt}
.nota{font-size:8.6pt;line-height:1.5;color:#23262E;background:#F2E6D3;border-radius:2mm;padding:4mm 5mm;margin-top:2mm}
</style></head><body>
<section class="pg capa">
  <img class="logo" src="file:///${IMG}/abt-studio_dark.svg" alt="ABT Studio">
  <h1>Sites publicados<br>do ABT Restaurante.</h1>
  <p class="sub">Todos os endereços que pusemos no ar para a demonstração, com o que cada um faz. Cada link tem um QR code para abrir no telemóvel.</p>
  <div class="tags"><span>BRANDING</span><span>WEB</span><span>APP</span></div>
  <div class="ind">${indice}</div>
  <p class="data"><span>${total} endereços · todos verificados a ${VERIFICADO}</span><span><b>Uso interno</b> · não distribuir aos clientes</span></p>
</section>
${[[GRUPOS[0]], [GRUPOS[1], GRUPOS[2]], [GRUPOS[3]]].map(pagina).join('')}
</body></html>`;

writeFileSync(`${DIR}/links.html`, html);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (existsSync(OUT)) rmSync(OUT);
execFileSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  `--user-data-dir=${resolve(process.env.TEMP || '.', 'links-edge')}`, '--virtual-time-budget=6000',
  `--print-to-pdf=${OUT}`, `file:///${DIR.replace(/\\/g, '/')}/links.html`], { stdio: 'ignore' });
for (let t = 0; t < 60 && !existsSync(OUT); t++) await new Promise((r) => setTimeout(r, 1000));
console.log('ok', OUT);
