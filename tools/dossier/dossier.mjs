// Dossier ABT Restaurante: junta numa pasta os PDF já gerados e cria três novos
// (índice, documentação técnica e, à parte, os acessos confidenciais).
// Uso (na pasta logos-3d): node tools/dossier/dossier.mjs  → ../dossier/ (ao lado do guia de visita e da lista de links)
// Os acessos lêem-se de restaurante/backend/deploy/producao.local/CREDENCIAIS.md e nunca são escritos na consola.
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
mkdirSync(OUT, { recursive: true });

// 1) PDF que já existem
const COPIAS = [
  [`${MV}/guia-equipa/ABT-Restaurante-guia-demonstracao.pdf`, '03-CONFIDENCIAL-mesaviva-guia-demonstracao.pdf'],
  [`${MV}/MesaViva-presentation-FR.pdf`, '04-mesaviva-apresentacao-FR.pdf'],
];
for (const [de, para] of COPIAS) copyFileSync(resolve(de), `${OUT}/${para}`);

const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const imprimir = async (html, nome) => {
  const f = `${DIR}/${nome}.html`, pdf = `${OUT}/${nome}.pdf`;
  writeFileSync(f, html);
  if (existsSync(pdf)) rmSync(pdf);
  execFileSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
    `--user-data-dir=${resolve(process.env.TEMP || '.', 'dossier-edge')}`, '--virtual-time-budget=6000',
    `--print-to-pdf=${pdf}`, `file:///${f.replace(/\\/g, '/')}`], { stdio: 'ignore' });
  for (let t = 0; t < 60 && !existsSync(pdf); t++) await new Promise((r) => setTimeout(r, 1000));
  rmSync(f);
  console.log('ok', `${nome}.pdf`);
};

const fonte = (w) => `@font-face{font-family:Montserrat;font-weight:${w};src:url("file:///${FONTES}/montserrat-latin-${w}-normal.woff2") format("woff2")}`;
const CSS = `${[400, 500, 600, 700, 800].map(fonte).join('')}
@page{size:A4;margin:16mm 16mm 18mm}
@page :first{margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Montserrat,sans-serif;color:#0D0F14;font-size:9.5pt;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#FBF7F0}
.capa{width:210mm;height:297mm;background:#0D0F14;color:#F2E6D3;padding:22mm 18mm;display:flex;flex-direction:column;page-break-after:always}
.capa .logo{width:62mm}
.capa h1{font-size:32pt;font-weight:800;line-height:1.05;margin:auto 0 0;letter-spacing:-.01em}
.capa .sub{font-size:11.5pt;margin-top:6mm;max-width:150mm;line-height:1.5}
.capa .pe{margin-top:12mm;font-size:8.5pt;color:#8A8F99;display:flex;justify-content:space-between;border-top:1px solid #23262E;padding-top:5mm}
.capa .pe b{color:#E8642C;font-weight:600}
.band{display:inline-block;background:#0D0F14;color:#F2E6D3;font-size:7.5pt;font-weight:700;letter-spacing:.22em;padding:2.2mm 4mm;border-radius:1.2mm}
h1,h2,h3{letter-spacing:-.01em}
h2{font-size:18pt;font-weight:800;margin:8mm 0 3mm;page-break-after:avoid}
h3{font-size:12pt;font-weight:700;margin:6mm 0 2mm;page-break-after:avoid}
h4{font-size:10pt;margin:4mm 0 1mm}
table{border-collapse:collapse;width:100%;margin:3mm 0;font-size:8.5pt;page-break-inside:avoid;background:#fff}
th,td{border:1px solid #E7DCC9;padding:1.8mm 2.5mm;text-align:left;vertical-align:top}
th{background:#F2E6D3;font-weight:700}
code{font-family:Consolas,monospace;font-size:8.5pt;background:#F2E6D3;padding:.3mm 1.2mm;border-radius:1mm;word-break:break-all}
pre{background:#0D0F14;color:#F2E6D3;padding:3mm 4mm;border-radius:2mm;white-space:pre-wrap;font-size:8pt}
pre code{background:none;color:inherit}
blockquote{margin:3mm 0;padding:2mm 4mm;border-left:3px solid #E8642C;background:#fff}
a{color:#0D0F14}
hr{border:0;border-top:1px solid #E7DCC9;margin:6mm 0}
.doc{page-break-before:always}
.doc-cab{display:flex;justify-content:space-between;align-items:center;margin-bottom:4mm}
.doc-cab span:last-child{font-size:7.5pt;letter-spacing:.18em;text-transform:uppercase;color:#8A8F99;font-weight:600}
.item{display:grid;grid-template-columns:14mm 1fr;gap:4mm;background:#fff;border:1px solid #E7DCC9;border-radius:3mm;padding:4.5mm;margin-bottom:3.5mm;page-break-inside:avoid}
.item .n{font-size:20pt;font-weight:800;color:#E8642C;line-height:1}
.item b{font-size:11pt}
.item .f{font-family:Consolas,monospace;font-size:8pt;color:#8A8F99;display:block;margin:1mm 0 1.5mm}
.item p{margin:0;font-size:9pt;color:#23262E}
.priv{background:#0D0F14;color:#F2E6D3}
.priv .f{color:#8A8F99}.priv p{color:#F2E6D3}
.aviso{background:#0D0F14;color:#F2E6D3;border-radius:3mm;padding:5mm 6mm;margin:4mm 0;font-size:9pt}
.aviso b{color:#E8642C}
.cred{font-family:Consolas,monospace;font-size:10pt;font-weight:700}
.qr svg{width:24mm;height:24mm}
.acesso{display:grid;grid-template-columns:1fr 26mm;gap:5mm;align-items:center;background:#fff;border:1px solid #E7DCC9;border-radius:3mm;padding:4.5mm;margin-bottom:3.5mm;page-break-inside:avoid}`;
const capa = (titulo, sub, pe) => `<section class="capa"><img class="logo" src="file:///${IMG}/abt-studio_dark.svg" alt="ABT Studio"><h1>${titulo}</h1><p class="sub">${sub}</p><p class="pe">${pe}</p></section>`;
const doc = (titulo, html) => `<html lang="pt"><head><meta charset="utf-8"><title>${titulo}</title><style>${CSS}</style></head><body>${html}</body></html>`;
const kb = (f) => `${Math.max(1, Math.round(statSync(`${OUT}/${f}`).size / 1024))} KB`;

// 2) Documentação técnica (Markdown → PDF)
const DOCS = [
  ['Site, convite, identidade e pack (repositório convite-digital)', resolve('README.md')],
  ['MesaViva: situação do projecto', `${MV}/frontend/situation.md`],
  ['MesaViva: arquitectura e plano', `${MV}/frontend/docs/01-ARQUITECTURA-E-PLANO.md`],
];
await imprimir(doc('Documentação técnica', capa('Documentação<br>técnica.', 'Como estão feitos o site, o convite digital, a identidade visual e a app MesaViva: o estado de cada parte, a arquitectura e o que falta.', `<span>Gerado a ${HOJE}</span><span><b>Uso interno</b> · ABT Studio</span>`)
  + DOCS.map(([t, f]) => `<section class="doc"><div class="doc-cab"><span class="band">DOCUMENTAÇÃO</span><span>${t}</span></div>${marked.parse(readFileSync(f, 'utf8'))}</section>`).join('')), '05-documentacao-tecnica');

// 3) Acessos (confidencial): lidos do CREDENCIAIS.md de produção, sem passar pela consola
const cred = readFileSync(`${MV}/backend/deploy/producao.local/CREDENCIAIS.md`, 'utf8');
const codigo = (rotulo) => (cred.match(new RegExp(`${rotulo}[^\`]*\`([^\`]+)\``)) || [])[1] || '[INSERIR]';
const contas = [...cred.matchAll(/^\|\s*([^|]+?)\s*\|\s*([^|\s]+@[^|\s]+)\s*\|\s*`([^`]+)`\s*\|$/gm)].map((m) => ({ funcao: m[1], email: m[2], senha: m[3] }));
const qr = (u) => QRCode.toString(u, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0D0F14', light: '#0000' } });
const PAINEIS = [
  ['Caixa e gestão (POS)', 'https://caixa-restaurante.africabuildstech.ao', 'Gerente e caixa entram com o e-mail e a palavra-passe abaixo.'],
  ['Ecrã da cozinha', 'https://cozinha-restaurante.africabuildstech.ao', 'Entrada com e-mail e palavra-passe; o código da cozinha liga o ecrã ao restaurante.'],
  ['Menu por QR', 'https://menu.africabuildstech.ao', 'Abre-se pelo QR de cada mesa; os QR imprimem-se na gestão, em Mesas.'],
];
const acessos = capa('Acessos.<br>Confidencial.', 'Contas da equipa do ABT Restaurante na app MesaViva (produção) e os painéis onde se usam. Não partilhar, não imprimir, não enviar por WhatsApp.', `<span>Lido a ${HOJE} de deploy/producao.local/CREDENCIAIS.md</span><span><b>Confidencial</b> · só para quem faz a demonstração</span>`)
  + `<section class="doc"><div class="doc-cab"><span class="band">ACESSOS · CONFIDENCIAL</span><span>MesaViva · produção</span></div>
  <div class="aviso"><b>Regras.</b> Guarde estes acessos num gestor de palavras-passe e apague o PDF do computador depois. Nunca mostre as palavras-passe ao cliente nem as escreva em papel. Cada pessoa muda a palavra-passe depois de entrar pela primeira vez (as que estão aqui deixam de funcionar). A conta de administrador geral não está neste documento: fica só no servidor.</div>
  <h2>Contas da equipa</h2>
  <table><tr><th>Função</th><th>E-mail</th><th>Palavra-passe inicial</th></tr>${contas.map((c) => `<tr><td>${c.funcao}</td><td>${c.email}</td><td class="cred">${c.senha}</td></tr>`).join('') || '<tr><td colspan="3">[INSERIR CONTAS]</td></tr>'}</table>
  <table><tr><th>Código do restaurante</th><td class="cred">${codigo('Código do restaurante')}</td></tr><tr><th>Código da cozinha</th><td class="cred">${codigo('Código da cozinha')}</td></tr></table>
  <h2>Painéis</h2>
  ${(await Promise.all(PAINEIS.map(async ([n, u, d]) => `<div class="acesso"><div><b>${n}</b><br><a href="${u}">${u.replace('https://', '')}</a><p style="margin:1.5mm 0 0;font-size:9pt;color:#23262E">${d}</p></div><div class="qr">${await qr(u)}</div></div>`))).join('')}
  </section>
  <section class="doc"><div class="doc-cab"><span class="band">SERVIDOR · CONFIDENCIAL</span><span>Só para a equipa técnica</span></div>${marked.parse(readFileSync(`${MV}/backend/deploy/README.md`, 'utf8'))}</section>`;
await imprimir(doc('Acessos (confidencial)', acessos), '99-CONFIDENCIAL-acessos');

// 4) Índice do dossier
const ITENS = [
  ['01', 'guia-visita-abt-studio.pdf', 'Guia de visita: captar leads', 'Os quatro passos da apresentação (logótipo, site, convite, app), o que mostrar e o que dizer, perguntas, objecções e a ficha do lead para imprimir. É o documento para levar às visitas.'],
  ['02', 'links-sites-abt-restaurante.pdf', 'Sites publicados e links', 'Os 12 endereços no ar, com a descrição de cada site e o QR code para abrir no telemóvel.'],
  ['03', '03-CONFIDENCIAL-mesaviva-guia-demonstracao.pdf', 'MesaViva: guia de demonstração (confidencial)', 'Guia rápido de 2 páginas: as três apps, os acessos à aplicação e a demonstração em 5 minutos com dois aparelhos (telemóvel do cliente e portátil do restaurante). Tem palavras-passe, incluindo a do administrador geral: não partilhar.', true],
  ['04', '04-mesaviva-apresentacao-FR.pdf', 'MesaViva: apresentação (francês)', 'Apresentação simples, não técnica, em 7 páginas: a ideia, o lado do cliente, da equipa e da direcção, o modelo comercial e o estado do projecto. Atenção: é de 12/12/2026 e ainda fala das 9 marcas white-label e da entrada por PIN, que já saíram.'],
  ['05', '05-documentacao-tecnica.pdf', 'Documentação técnica', 'Como estão feitos o site, o convite, a identidade e a MesaViva: estado de cada parte, arquitectura e o que falta.'],
  ['99', '99-CONFIDENCIAL-acessos.pdf', 'Acessos (confidencial)', 'Contas da equipa na MesaViva, códigos do restaurante e da cozinha, painéis e o guia do servidor. Não partilhar.', true],
];
await imprimir(doc('Dossier ABT Restaurante', capa('Dossier<br>ABT Restaurante.', 'Tudo o que preparámos para a demonstração ao restaurante: o guia para captar leads, os sites publicados, a app de gestão, a documentação e os acessos.', `<span>${HOJE}</span><span><b>Uso interno</b> · ABT Studio</span>`)
  + `<section class="doc"><div class="doc-cab"><span class="band">ÍNDICE</span><span>Dossier ABT Restaurante</span></div><h2>O que está nesta pasta</h2>
  ${ITENS.map(([n, f, t, d, p]) => `<div class="item ${p ? 'priv' : ''}"><span class="n">${n}</span><div><b>${t}</b><span class="f">${f} · ${kb(f)}</span><p>${d}</p></div></div>`).join('')}
  <h3>Também na pasta abt-restaurante</h3><p>O <b>Pack Festas</b> (8 visuais, 8 pratos, vídeo de 15 s, textos e direcção criativa) está em <code>pack-festas-abt-restaurante.zip</code>, na pasta abt-restaurante.</p>
  <div class="aviso"><b>Antes de enviar a alguém.</b> Os documentos 01, 02, 04 e 05 são de uso interno da ABT Studio. O 03 e o 99 têm palavras-passe: não saem desta pasta. Os textos em português para o público precisam de revisão por um falante angolano, e nada é publicado sem a validação da Leslie Diby.</div></section>`), '00-indice-dossier');
