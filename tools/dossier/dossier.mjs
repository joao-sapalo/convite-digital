// Dossier ABT Restaurante, organizado por áreas: uma pasta por área e, em cada uma,
// um PDF com uma ficha por link (endereço, QR, para quem, como entrar, o que mostrar, atenção).
// Uso (na pasta logos-3d): node tools/dossier/dossier.mjs  → ../dossier/
// Os acessos lêem-se de restaurante/backend/deploy/producao.local/CREDENCIAIS.md e nunca vão para a consola.
// O link da Mesa 1 vem de tools/dossier/mesa-demo.local.txt (fora do git).
import { marked } from 'marked';
import QRCode from 'qrcode';
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const DIR = resolve('tools/dossier');
const IMG = resolve('tools/guia/img').replace(/\\/g, '/');
const FONTES = resolve('node_modules/@fontsource/montserrat/files').replace(/\\/g, '/');
const OUT = resolve('../dossier');
const MV = 'C:/Users/jssap/OneDrive/Documentos/restaurante';
const HOJE = '17 de dezembro de 2026';
const MESA1 = existsSync(`${DIR}/mesa-demo.local.txt`) ? readFileSync(`${DIR}/mesa-demo.local.txt`, 'utf8').trim() : '';

const P = {
  leads: '01-captar-leads', marca: '02-logotipo-e-identidade', site: '03-site-do-restaurante',
  convite: '04-convite-digital', app: '05-app-mesaviva', docs: '06-documentacao-tecnica', acessos: '07-acessos-CONFIDENCIAL',
};
for (const p of Object.values(P)) mkdirSync(`${OUT}/${p}`, { recursive: true });

// ── Ficheiros que já existem ──────────────────────────────────────────────
const copiar = (de, para) => { if (existsSync(de)) copyFileSync(de, `${OUT}/${para}`); };
copiar(`${MV}/MesaViva-presentation-FR.pdf`, `${P.app}/mesaviva-apresentacao-FR.pdf`);
copiar(`${MV}/guia-equipa/ABT-Restaurante-guia-demonstracao.pdf`, `${P.acessos}/mesaviva-guia-demonstracao-CONFIDENCIAL.pdf`);
const existe = (f) => existsSync(`${OUT}/${f}`);

// ── Impressão ─────────────────────────────────────────────────────────────
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const imprimir = async (html, rel) => {
  const f = `${DIR}/_tmp.html`, pdf = `${OUT}/${rel}`;
  writeFileSync(f, html);
  if (existsSync(pdf)) rmSync(pdf);
  execFileSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
    `--user-data-dir=${resolve(process.env.TEMP || '.', 'dossier-edge')}`, '--virtual-time-budget=6000',
    `--print-to-pdf=${pdf}`, `file:///${f.replace(/\\/g, '/')}`], { stdio: 'ignore' });
  for (let t = 0; t < 60 && !existsSync(pdf); t++) await new Promise((r) => setTimeout(r, 1000));
  if (process.env.GUARDAR_HTML) copyFileSync(f, resolve(process.env.GUARDAR_HTML, rel.replace(/[\/]/g, "_") + ".html"));
  rmSync(f);
  console.log('ok', rel);
};
const qr = (u) => QRCode.toString(u, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0D0F14', light: '#0000' } });
const curto = (u) => u.replace('https://', '');

const fonte = (w) => `@font-face{font-family:Montserrat;font-weight:${w};src:url("file:///${FONTES}/montserrat-latin-${w}-normal.woff2") format("woff2")}`;
const CSS = `${[400, 500, 600, 700, 800].map(fonte).join('')}
@page{size:A4;margin:15mm 15mm 16mm}
@page :first{margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Montserrat,sans-serif;color:#0D0F14;font-size:9.3pt;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#FBF7F0}
.capa{width:210mm;height:297mm;background:#0D0F14;color:#F2E6D3;padding:22mm 18mm;display:flex;flex-direction:column;page-break-after:always}
.capa .logo{width:58mm}
.capa .num{margin-top:auto;font-size:60pt;font-weight:800;color:#E8642C;line-height:1}
.capa h1{font-size:30pt;font-weight:800;line-height:1.08;margin:4mm 0 0;letter-spacing:-.01em}
.capa .sub{font-size:11pt;margin-top:6mm;max-width:150mm;line-height:1.55}
.capa .cont{margin-top:9mm;border-top:1px solid #23262E;padding-top:5mm;font-size:9pt;line-height:1.7}
.capa .cont b{color:#fff}
.capa .pe{margin-top:9mm;font-size:8.5pt;color:#8A8F99;display:flex;justify-content:space-between}
.capa .pe b{color:#E8642C;font-weight:600}
.band{display:inline-block;background:#0D0F14;color:#F2E6D3;font-size:7.3pt;font-weight:700;letter-spacing:.2em;padding:2mm 3.6mm;border-radius:1.2mm}
.cab{display:flex;justify-content:space-between;align-items:center;margin-bottom:5mm}
.cab span:last-child{font-size:7.3pt;letter-spacing:.16em;text-transform:uppercase;color:#8A8F99;font-weight:600}
h2{font-size:17pt;font-weight:800;margin:2mm 0 2mm;letter-spacing:-.01em;page-break-after:avoid}
h3{font-size:11.5pt;font-weight:700;margin:5mm 0 2mm;page-break-after:avoid}
.lead{font-size:9.8pt;color:#23262E;margin:0 0 5mm;max-width:170mm}
.ficha{background:#fff;border:1px solid #E7DCC9;border-radius:3mm;padding:5mm;margin-bottom:5mm;page-break-inside:avoid}
.ficha.priv{border:1.5px solid #0D0F14}
.f-top{display:grid;grid-template-columns:1fr 30mm;gap:6mm;align-items:start}
.f-top.img{grid-template-columns:42mm 1fr 30mm}
.f-top img{width:42mm;height:30mm;object-fit:cover;object-position:top;border-radius:2mm;border:1px solid #E7DCC9}
.f-n{font-size:7.3pt;font-weight:700;letter-spacing:.18em;color:#E8642C}
.f-nome{font-size:13pt;font-weight:800;margin-top:.8mm;display:flex;gap:2mm;align-items:center;flex-wrap:wrap}
.et{font-size:6.3pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;background:#F2E6D3;color:#23262E;padding:1mm 2mm;border-radius:1mm}
.et.preto{background:#0D0F14;color:#F2E6D3}
.f-url{display:block;margin-top:2mm;font-family:Consolas,monospace;font-size:9.3pt;font-weight:700;color:#0D0F14;word-break:break-all;background:#FBF7F0;border:1px solid #E7DCC9;border-left:3px solid #E8642C;padding:1.8mm 2.5mm;border-radius:1mm;text-decoration:none}
.f-desc{margin:2.5mm 0 0;color:#23262E}
.qr svg{width:30mm;height:30mm;display:block}
.qr small{display:block;text-align:center;font-size:6.5pt;color:#8A8F99;margin-top:1mm;letter-spacing:.08em}
.f-grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm;margin-top:4mm;border-top:1px solid #EFE6D6;padding-top:3.5mm}
.f-grid h4{font-size:7pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8A8F99;margin:0 0 1mm}
.f-grid p{margin:0}
.f-grid ul{margin:0;padding-left:4.5mm}
.f-grid li{margin-bottom:.8mm}
.f-grid .larga{grid-column:1/-1}
.atencao{margin-top:3.5mm;background:#F2E6D3;border-radius:2mm;padding:2.5mm 3.5mm;font-size:8.8pt}
.atencao b{color:#B4471A}
table{border-collapse:collapse;width:100%;margin:2mm 0 5mm;font-size:8.3pt;background:#fff}
th,td{border:1px solid #E7DCC9;padding:1.6mm 2.2mm;text-align:left;vertical-align:top}
th{background:#F2E6D3;font-weight:700}
td.u{font-family:Consolas,monospace;font-size:7.8pt;word-break:break-all}
tr.grupo td{background:#0D0F14;color:#F2E6D3;font-weight:700;letter-spacing:.14em;font-size:7.3pt;text-transform:uppercase}
.pasta{display:grid;grid-template-columns:12mm 1fr;gap:3mm;background:#fff;border:1px solid #E7DCC9;border-radius:2.5mm;padding:3.5mm 4mm;margin-bottom:3mm;page-break-inside:avoid}
.pasta .n{font-size:17pt;font-weight:800;color:#E8642C;line-height:1}
.pasta b{font-size:10.5pt}
.pasta code{display:block;font-family:Consolas,monospace;font-size:8pt;color:#8A8F99;margin:.6mm 0 1.2mm}
.pasta.priv{background:#0D0F14;color:#F2E6D3}.pasta.priv code{color:#8A8F99}
.aviso{background:#0D0F14;color:#F2E6D3;border-radius:3mm;padding:4.5mm 5.5mm;margin:3mm 0 5mm;font-size:9pt}
.aviso b{color:#E8642C}
.cred{font-family:Consolas,monospace;font-size:10pt;font-weight:700}
.doc{page-break-before:always}
.md table{page-break-inside:avoid}
.md code{font-family:Consolas,monospace;font-size:8.3pt;background:#F2E6D3;padding:.2mm 1mm;border-radius:1mm;word-break:break-all}
.md pre{background:#0D0F14;color:#F2E6D3;padding:3mm 4mm;border-radius:2mm;white-space:pre-wrap;font-size:7.8pt}
.md pre code{background:none;color:inherit}
.md h1{font-size:18pt}.md h2{font-size:14pt;margin-top:6mm}.md h3{font-size:11pt}
.md blockquote{margin:3mm 0;padding:2mm 4mm;border-left:3px solid #E8642C;background:#fff}`;
const doc = (titulo, html) => `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><title>${titulo}</title><style>${CSS}</style></head><body>${html}</body></html>`;
const capa = ({ num, titulo, sub, cont, pe }) => `<section class="capa"><img class="logo" src="file:///${IMG}/abt-studio_dark.svg" alt="ABT Studio">
  ${num ? `<div class="num">${num}</div>` : ''}<h1 style="${num ? '' : 'margin-top:auto'}">${titulo}</h1><p class="sub">${sub}</p>${cont ? `<div class="cont">${cont}</div>` : ''}
  <p class="pe"><span>${HOJE}</span><span>${pe || '<b>Uso interno</b> · ABT Studio · não distribuir aos clientes'}</span></p></section>`;

// ── Os links, área a área ─────────────────────────────────────────────────
// acesso: 'publico' | 'privado' | 'interno' | 'login' | 'tecnico' | 'mesa'
const ACESSO = {
  publico: ['Público', 'Abre direto, sem conta. Pode ser enviado ao cliente.'],
  privado: ['Link privado', 'Abre sem conta, mas o link só se mostra na visita: não enviar a ninguém.'],
  interno: ['Uso interno', 'Abre sem conta. É uma ferramenta da equipa: não enviar ao cliente.'],
  login: ['Precisa de entrar', 'E-mail e palavra-passe da equipa: estão na pasta 07 (confidencial). Nunca entrar à frente do cliente com a palavra-passe visível.'],
  mesa: ['Link de mesa', 'Abre o menu já ligado a uma mesa: os pedidos feitos aqui chegam a sério à caixa e à cozinha.'],
  tecnico: ['Técnico', 'Não tem página para abrir: só as apps falam com ele.'],
};
const AREAS = [
  {
    id: 'marca', num: '02', titulo: 'Logótipo e identidade visual', band: 'LOGÓTIPO E IDENTIDADE',
    lead: 'Passo 1 da visita. Mostra como nasce uma marca: as propostas, o logótipo escolhido, os ficheiros e o manual.',
    links: [
      { nome: 'Propostas de logótipo em 3D', url: 'https://restaurante.africabuildstech.ao/index.html', acesso: 'privado',
        desc: 'As quatro propostas de logótipo do ABT Restaurante em 3D: Lusona à mesa, Brasa, Campânula e Selo da casa.',
        quem: 'A equipa, no início da visita.',
        mostrar: ['Passe pelas quatro propostas.', 'Cada uma tem cinco cenas: revelação, conceito, construção, cor e letra, aplicações.', 'Pare no Selo da casa, a proposta escolhida.'],
        atencao: 'é o único link privado do dossier: mostra-se no ecrã, não se envia.' },
      { nome: 'Selo da casa', url: 'https://restaurante.africabuildstech.ao/selo.html', acesso: 'publico', img: 'selo.png',
        desc: 'Apresentação do logótipo escolhido: garfo e faca em X com o nome à volta, em laranja e branco.',
        quem: 'O cliente, depois das propostas.',
        mostrar: ['O símbolo e o nome.', 'As cores da marca.'] },
      { nome: 'Kit do Selo da casa', url: 'https://restaurante.africabuildstech.ao/kit.html', acesso: 'publico',
        desc: 'Página com os ficheiros do logótipo para descarregar, nas várias versões.',
        quem: 'O restaurante e os fornecedores (gráfica, sinalética).',
        mostrar: ['Que o cliente fica com todos os ficheiros, prontos a usar.'] },
      { nome: 'Manual de identidade visual', url: 'https://identidade-visual-abt-restaurant.africabuildstech.ao', acesso: 'publico', img: 'manual.png',
        desc: 'O manual completo da marca em dez secções: a marca, a história do símbolo, o logótipo, as cores, a letra, as regras de uso, o logótipo animado, as aplicações, o digital e a descarga do kit em zip.',
        quem: 'O cliente, no fim do passo 1; e quem trabalhar com a marca.',
        mostrar: ['A paleta com os códigos de cor.', 'As regras de uso (o que fazer e o que evitar).', 'O logótipo animado nos formatos para TikTok, Instagram e Facebook: é o momento que mais impressiona.'] },
    ],
  },
  {
    id: 'site', num: '03', titulo: 'Site do restaurante', band: 'SITE',
    lead: 'Passo 2 da visita. A montra permanente do restaurante, feita para durar o ano inteiro.',
    links: [
      { nome: 'Site do ABT Restaurante', url: 'https://restaurante.africabuildstech.ao', acesso: 'publico', img: 'site.png',
        desc: 'Site de cozinha angolana: entrada com a fachada, o Menu com fotos dos pratos, A casa e Reservar. A reserva vai para o WhatsApp do restaurante.',
        quem: 'Os clientes do restaurante, no telemóvel ou no computador.',
        mostrar: ['A entrada: toque em «Entrar».', 'O menu: a ficha de cada prato com foto grande.', '«A casa» e «Reservar»: a reserva vai direta para o WhatsApp, sem formulários.', 'Que é rápido no telemóvel.'] },
    ],
  },
  {
    id: 'convite', num: '04', titulo: 'Convite digital', band: 'CONVITE DIGITAL',
    lead: 'Passo 3 da visita e o momento de captar o lead: cria-se um convite com o nome do dono, ao vivo, e envia-se para o WhatsApp dele.',
    links: [
      { nome: 'Página da equipa: criar um convite', url: 'https://convite.africabuildstech.ao/equipa.html', acesso: 'interno', img: 'equipa.png',
        desc: 'Escreve-se o nome do convidado e escolhe-se a noite. A página cria o link personalizado e o QR code, com botões para copiar, enviar pelo WhatsApp, abrir e descarregar o QR. Não aparece no Google.',
        quem: 'A equipa, durante a visita.',
        mostrar: ['Escreva o nome do dono e escolha a noite.', 'Peça-lhe para ler o QR com a câmara.', 'Toque em «Enviar pelo WhatsApp» e envie para o número dele: assim fica com o contacto.'],
        atencao: 'escreva o nome do dono só com a autorização dele. A página não guarda nomes.' },
      { nome: 'Convite de Natal (exemplo)', url: 'https://convite.africabuildstech.ao/?para=Nome&noite=natal', acesso: 'publico', img: 'convite.png',
        desc: 'O convite de 10 páginas para a noite de Natal. Troque «Nome» no link pelo nome do convidado.',
        quem: 'O convidado, no telemóvel.',
        mostrar: ['O envelope e o selo: toque para abrir.', 'A casa, o espaço, a noite, os pratos com fotos e a ementa.', 'Onde fica, a confirmação pelo WhatsApp e «Adicionar ao calendário».', 'A pré-visualização no WhatsApp, com o nome do convidado.'] },
      { nome: 'Convite de Ano Novo (exemplo)', url: 'https://convite.africabuildstech.ao/?para=Nome&noite=ano-novo', acesso: 'publico',
        desc: 'O mesmo convite na versão de Ano Novo. Troque «Nome» no link pelo nome do convidado.',
        quem: 'O convidado, no telemóvel.',
        mostrar: ['A diferença de cores e de selo em relação ao Natal.'] },
      { nome: 'Os dois convites em 3D', url: 'https://restaurante.africabuildstech.ao/convites.html', acesso: 'publico',
        desc: 'Os convites de Natal e de Ano Novo em 3D, com separadores para passar de uma noite à outra.',
        quem: 'O cliente, para ver as duas versões lado a lado.',
        mostrar: ['As duas noites, antes de criar o convite personalizado.'] },
    ],
  },
  {
    id: 'app', num: '05', titulo: 'App de gestão MesaViva', band: 'APP MESAVIVA',
    lead: 'Passo 4 da visita: o restaurante a funcionar. O cliente pede pelo QR da mesa, a caixa confirma, a cozinha prepara e a caixa recebe. A app está em testes: a facturação certificada (AGT), os relatórios e a app do empregado ainda não existem, não os prometa.',
    links: [
      { nome: 'Caixa e gestão (POS)', url: 'https://caixa-restaurante.africabuildstech.ao/', acesso: 'login', img: 'caixa.png',
        desc: 'O posto da caixa e o painel de gestão do restaurante.',
        quem: 'Gerente e caixa, num portátil ou tablet.',
        mostrar: ['O salão: as mesas e o estado de cada uma.', 'Um pedido a chegar em «Por confirmar» e a confirmação.', 'As contas por mesa, os pagamentos e o talão.', 'Na gestão: produtos, stock, equipa e mesas.'] },
      { nome: 'QR codes das mesas (na caixa)', url: 'https://caixa-restaurante.africabuildstech.ao/definicoes/qr', acesso: 'login',
        desc: 'A página da gestão onde se imprimem os QR das mesas. O PDF «qr-codes-mesas-1-a-10.pdf», nesta pasta, saiu daqui.',
        quem: 'Gerente.',
        mostrar: ['Que cada mesa tem o seu QR e que se imprimem de uma vez.'] },
      { nome: 'Ecrã da cozinha', url: 'https://cozinha-restaurante.africabuildstech.ao/', acesso: 'login', img: 'cozinha.png',
        desc: 'O ecrã onde a cozinha vê os pedidos a chegar, por ordem, e os marca como prontos. Continua a funcionar sem internet.',
        quem: 'A cozinha, num ecrã ou tablet.',
        mostrar: ['O pedido confirmado na caixa a aparecer na cozinha.', 'Marcar «Pronto».'] },
      ...(MESA1 ? [{ nome: 'Menu da Mesa 1 (para a demonstração)', url: MESA1, acesso: 'mesa',
        desc: 'O menu do cliente já ligado à Mesa 1: pratos por categoria, procurar, alergénios, chamar o garçon e acompanhar o pedido.',
        quem: 'Quem faz a demonstração, no telemóvel; ou o dono, a ler o QR.',
        mostrar: ['As categorias e a ficha de um prato.', 'Fazer um pedido e mostrá-lo a chegar à caixa.', '«Chamar o garçon» e «Acompanhar o pedido».'],
        atencao: 'é uma mesa real do sistema: cancele na caixa os pedidos de teste no fim da demonstração.' }] : []),
      { nome: 'Menu por QR (endereço geral)', url: 'https://menu.africabuildstech.ao', acesso: 'publico',
        desc: 'O endereço do menu sem mesa. Aberto assim, só pede para ler o QR da mesa: para mostrar o menu use o link da Mesa 1 ou um QR do PDF.',
        quem: 'Ninguém o usa diretamente: os clientes chegam pelo QR da mesa.',
        mostrar: [] },
      { nome: 'API (servidor)', url: 'https://api-restaurante.africabuildstech.ao', acesso: 'tecnico',
        desc: 'O servidor que liga o menu, a caixa e a cozinha.',
        quem: 'Só a equipa técnica.',
        mostrar: [] },
    ],
  },
];

// ── Ficha de um link ──────────────────────────────────────────────────────
let n = 0;
const ficha = async (l, area) => {
  n += 1;
  const [rot, como] = ACESSO[l.acesso];
  const preto = ['privado', 'login', 'mesa'].includes(l.acesso);
  return `<article class="ficha ${l.acesso === 'privado' ? 'priv' : ''}">
    <div class="f-top ${l.img ? 'img' : ''}">
      ${l.img ? `<img src="file:///${IMG}/${l.img}" alt="">` : ''}
      <div><div class="f-n">LINK ${area.num}.${String(area.links.indexOf(l) + 1)}</div>
        <div class="f-nome">${l.nome} <span class="et ${preto ? 'preto' : ''}">${rot}</span></div>
        <a class="f-url" href="${l.url}">${l.url}</a>
        <p class="f-desc">${l.desc}</p></div>
      ${l.acesso === 'tecnico' ? '<div></div>' : `<div class="qr">${await qr(l.url)}<small>LER COM A CÂMARA</small></div>`}
    </div>
    <div class="f-grid">
      <div><h4>Para quem</h4><p>${l.quem}</p></div>
      <div><h4>Como entrar</h4><p>${como}</p></div>
      ${l.mostrar.length ? `<div class="larga"><h4>O que mostrar</h4><ul>${l.mostrar.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}
    </div>
    ${l.atencao ? `<p class="atencao"><b>Atenção:</b> ${l.atencao}</p>` : ''}
  </article>`;
};

const PASTA_DE = { marca: P.marca, site: P.site, convite: P.convite, app: P.app };
for (const a of AREAS) {
  const extra = a.id === 'app' ? `<p class="lead"><b>Nesta pasta:</b> qr-codes-mesas-1-a-10.pdf (os QR das 10 mesas, para imprimir e pôr nas mesas) e mesaviva-apresentacao-FR.pdf (apresentação em francês, de 12/12: ainda fala das 9 marcas e da entrada por PIN, que já saíram). As contas e o guia de demonstração estão na pasta 07.</p>` : '';
  const fichas = (await Promise.all(a.links.map((l) => ficha(l, a)))).join('');
  await imprimir(doc(`${a.num} · ${a.titulo}`, capa({ num: a.num, titulo: `${a.titulo}.`, sub: a.lead, cont: a.links.map((l, i) => `<b>${a.num}.${i + 1}</b> &nbsp;${l.nome} · ${curto(l.url).replace(/\/t\/[0-9a-f]+/, '/t/…')}`).join('<br>') })
    + `<section><div class="cab"><span class="band">${a.band}</span><span>Dossier ABT Restaurante · pasta ${a.num}</span></div><h2>${a.titulo}</h2><p class="lead">${a.lead}</p>${extra}${fichas}</section>`), `${PASTA_DE[a.id]}/links-${a.num}-${a.id === 'marca' ? 'logotipo-e-identidade' : a.id === 'site' ? 'site' : a.id === 'convite' ? 'convite-digital' : 'app-mesaviva'}.pdf`);
}

// ── 06 · Documentação técnica ─────────────────────────────────────────────
const DOCS = [
  ['Site, convite, identidade e pack (repositório convite-digital)', resolve('README.md')],
  ['MesaViva: situação do projecto', `${MV}/frontend/situation.md`],
  ['MesaViva: arquitectura e plano', `${MV}/frontend/docs/01-ARQUITECTURA-E-PLANO.md`],
];
await imprimir(doc('06 · Documentação técnica', capa({ num: '06', titulo: 'Documentação técnica.', sub: 'Como estão feitos o site, o convite, a identidade visual e a app MesaViva: o estado de cada parte, a arquitectura e o que falta.', cont: DOCS.map(([t], i) => `<b>${i + 1}</b> &nbsp;${t}`).join('<br>') })
  + DOCS.map(([t, f]) => `<section class="doc md"><div class="cab"><span class="band">DOCUMENTAÇÃO</span><span>${t}</span></div>${marked.parse(readFileSync(f, 'utf8'))}</section>`).join('')), `${P.docs}/documentacao-tecnica.pdf`);

// ── 07 · Acessos (confidencial) ───────────────────────────────────────────
const cred = readFileSync(`${MV}/backend/deploy/producao.local/CREDENCIAIS.md`, 'utf8');
const codigo = (rotulo) => (cred.match(new RegExp(`${rotulo}[^\`]*\`([^\`]+)\``)) || [])[1] || '[INSERIR]';
const contas = [...cred.matchAll(/^\|\s*([^|]+?)\s*\|\s*([^|\s]+@[^|\s]+)\s*\|\s*`([^`]+)`\s*\|$/gm)].map((m) => ({ funcao: m[1], email: m[2], senha: m[3] }));
const ONDE = { Gerente: 'Caixa e gestão (05.1) · QR das mesas (05.2)', Caixa: 'Caixa (05.1)', 'Garçon': '[CONFIRMAR com a equipa técnica]' };
await imprimir(doc('07 · Acessos (confidencial)', capa({ num: '07', titulo: 'Acessos.<br>Confidencial.', sub: 'As contas da equipa do ABT Restaurante na app MesaViva (produção), onde se usa cada uma e o guia do servidor. Não partilhar, não imprimir, não enviar por WhatsApp.', cont: '<b>1</b> &nbsp;Contas da equipa e códigos<br><b>2</b> &nbsp;Onde se usa cada conta<br><b>3</b> &nbsp;Servidor e deploy (equipa técnica)<br>Também nesta pasta: mesaviva-guia-demonstracao-CONFIDENCIAL.pdf', pe: '<b>Confidencial</b> · só para quem faz a demonstração' })
  + `<section><div class="cab"><span class="band">ACESSOS · CONFIDENCIAL</span><span>Pasta 07</span></div>
  <div class="aviso"><b>Regras.</b> Guarde estes acessos num gestor de palavras-passe e apague os ficheiros desta pasta depois. Nunca mostre as palavras-passe ao cliente nem as escreva em papel. Cada pessoa muda a palavra-passe depois de entrar pela primeira vez. A conta de administrador geral não está neste documento, mas aparece no guia de demonstração desta pasta: esse guia também não sai daqui.</div>
  <h2>1 · Contas da equipa</h2>
  <table><tr><th>Função</th><th>E-mail</th><th>Palavra-passe inicial</th><th>Onde entra</th></tr>${contas.map((c) => `<tr><td>${c.funcao}</td><td>${c.email}</td><td class="cred">${c.senha}</td><td>${ONDE[c.funcao] || '[CONFIRMAR]'}</td></tr>`).join('') || '<tr><td colspan="4">[INSERIR CONTAS]</td></tr>'}</table>
  <table><tr><th style="width:50mm">Código do restaurante</th><td class="cred">${codigo('Código do restaurante')}</td></tr><tr><th>Código da cozinha</th><td class="cred">${codigo('Código da cozinha')}</td></tr></table>
  <h2>2 · Onde se usa cada conta</h2>
  <table><tr><th>App</th><th>Endereço</th><th>Entrar com</th></tr>
    <tr><td>Caixa e gestão</td><td class="u">caixa-restaurante.africabuildstech.ao</td><td>E-mail e palavra-passe do gerente ou da caixa</td></tr>
    <tr><td>QR das mesas</td><td class="u">caixa-restaurante.africabuildstech.ao/definicoes/qr</td><td>Conta do gerente</td></tr>
    <tr><td>Ecrã da cozinha</td><td class="u">cozinha-restaurante.africabuildstech.ao</td><td>E-mail e palavra-passe; código da cozinha se for pedido</td></tr>
    <tr><td>Menu da mesa</td><td class="u">menu.africabuildstech.ao/t/…</td><td>Nada: abre pelo QR ou pelo link da mesa</td></tr></table>
  </section>
  <section class="doc md"><div class="cab"><span class="band">3 · SERVIDOR · CONFIDENCIAL</span><span>Só para a equipa técnica</span></div>${marked.parse(readFileSync(`${MV}/backend/deploy/README.md`, 'utf8'))}</section>`), `${P.acessos}/acessos-CONFIDENCIAL.pdf`);

// ── 00 · Comece aqui: mapa das pastas e todos os links ────────────────────
const PASTAS = [
  ['01', P.leads, 'Captar leads', 'guia-visita-abt-studio.pdf: os quatro passos da visita, o que mostrar e dizer, perguntas, objeções e a ficha do lead para imprimir.'],
  ['02', P.marca, 'Logótipo e identidade', 'links-02-logotipo-e-identidade.pdf: 4 links (propostas 3D, selo, kit, manual).'],
  ['03', P.site, 'Site do restaurante', 'links-03-site.pdf: o site.'],
  ['04', P.convite, 'Convite digital', 'links-04-convite-digital.pdf: página da equipa, convites de Natal e Ano Novo, convites em 3D.'],
  ['05', P.app, 'App MesaViva', `links-05-app-mesaviva.pdf: caixa, QR das mesas, cozinha${MESA1 ? ', Mesa 1' : ''}, menu e API · qr-codes-mesas-1-a-10.pdf · mesaviva-apresentacao-FR.pdf.`],
  ['06', P.docs, 'Documentação técnica', 'documentacao-tecnica.pdf: README do site e do convite, situação e arquitectura da MesaViva.'],
  ['07', P.acessos, 'Acessos (confidencial)', 'acessos-CONFIDENCIAL.pdf e mesaviva-guia-demonstracao-CONFIDENCIAL.pdf: contas, palavras-passe e servidor. Não sai desta pasta.', true],
];
const linhas = AREAS.map((a) => `<tr class="grupo"><td colspan="4">${a.num} · ${a.titulo}</td></tr>` + a.links.map((l, i) => `<tr><td>${a.num}.${i + 1}</td><td>${l.nome}</td><td class="u">${l.url}</td><td>${ACESSO[l.acesso][0]}</td></tr>`).join('')).join('');
await imprimir(doc('00 · Comece aqui', capa({ titulo: 'Dossier<br>ABT Restaurante.', sub: 'Tudo o que preparámos para a demonstração, separado por áreas: uma pasta por área e, dentro de cada uma, uma ficha por link com o endereço, o QR code, para quem é, como se entra e o que mostrar.', cont: PASTAS.map(([nn, , t]) => `<b>${nn}</b> &nbsp;${t}`).join('<br>') })
  + `<section><div class="cab"><span class="band">COMECE AQUI</span><span>Dossier ABT Restaurante</span></div><h2>As pastas</h2>
  ${PASTAS.map(([nn, pasta, t, d, priv]) => `<div class="pasta ${priv ? 'priv' : ''}"><span class="n">${nn}</span><div><b>${t}</b><code>dossier/${pasta}/</code><span>${d}</span></div></div>`).join('')}
  </section><section class="doc"><div class="cab"><span class="band">TODOS OS LINKS</span><span>Dossier ABT Restaurante</span></div><h2>Todos os links, área a área</h2>
  <p class="lead">Verificados a ${HOJE}: todos respondem. O número de cada link é o da ficha na pasta da área.</p>
  <table><tr><th style="width:11mm">Nº</th><th style="width:46mm">Link</th><th>Endereço</th><th style="width:28mm">Acesso</th></tr>${linhas}</table>
  <div class="aviso"><b>Antes de enviar a alguém.</b> Ao cliente só se enviam os links «Público». O link privado mostra-se no ecrã. A pasta 07 tem palavras-passe e não sai do computador. Os textos em português para o público precisam de revisão por um falante angolano, e nada é publicado sem a validação da Leslie Diby.</div></section>`), '00-COMECE-AQUI.pdf');

if (!existe(`${P.leads}/guia-visita-abt-studio.pdf`)) console.log('falta', `${P.leads}/guia-visita-abt-studio.pdf`);
if (!existe(`${P.app}/qr-codes-mesas-1-a-10.pdf`)) console.log('falta', `${P.app}/qr-codes-mesas-1-a-10.pdf`);
