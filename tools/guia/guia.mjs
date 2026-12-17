// Guia de visita da ABT Studio (PDF A4) para a equipa que vai aos restaurantes.
// Gera tools/guia/guia.html (com QR codes e capturas) e imprime em PDF com o Edge sem janela.
// Uso: node tools/guia/guia.mjs  → ../guia-visita-abt-studio.pdf (pasta abt-restaurante)
import QRCode from 'qrcode';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const DIR = resolve('tools/guia');
const FONTES = resolve('node_modules/@fontsource/montserrat/files').replace(/\\/g, '/');
const OUT = resolve('../guia-visita-abt-studio.pdf');

const L = {
  logo: 'https://restaurante.africabuildstech.ao/index.html',
  manual: 'https://identidade-visual-abt-restaurant.africabuildstech.ao',
  site: 'https://restaurante.africabuildstech.ao',
  convite: 'https://convite.africabuildstech.ao',
  equipa: 'https://convite.africabuildstech.ao/equipa.html',
  menu: 'https://menu.africabuildstech.ao',
  caixa: 'https://caixa-restaurante.africabuildstech.ao',
  cozinha: 'https://cozinha-restaurante.africabuildstech.ao',
};
const qr = async (u) => (await QRCode.toString(u, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0D0F14', light: '#0000' } }));
const Q = Object.fromEntries(await Promise.all(Object.entries(L).map(async ([k, u]) => [k, await qr(u)])));
const curto = (u) => u.replace('https://', '');
const img = (f) => `img/${f}`;

const fonte = (w) => `@font-face{font-family:Montserrat;font-weight:${w};src:url("file:///${FONTES}/montserrat-latin-${w}-normal.woff2") format("woff2")}`;

const etapa = (n, o) => `
<section class="pg">
  <header class="cab"><span class="band">PASSO ${n} · ${o.tag}</span><span class="pag-tit">Guia de visita · ABT Studio</span></header>
  <h2>${o.titulo}</h2>
  <p class="lead">${o.lead}</p>
  <div class="duo">
    <figure class="shot ${o.shotClass || ''}">${o.shots.map((s) => `<img src="${img(s)}" alt="">`).join('')}</figure>
    <aside class="links">
      ${o.links.map(([k, t]) => `<div class="lk"><div class="qr">${Q[k]}</div><div><b>${t}</b><span>${curto(L[k])}</span></div></div>`).join('')}
    </aside>
  </div>
  <div class="cols">
    <div><h3>O que mostrar</h3><ol>${o.mostrar.map((x) => `<li>${x}</li>`).join('')}</ol></div>
    <div><h3>O que dizer</h3>${o.dizer.map((x) => `<p class="fala">«${x}»</p>`).join('')}</div>
  </div>
  ${o.atencao ? `<p class="atencao"><b>Atenção:</b> ${o.atencao}</p>` : ''}
  <footer class="rod"><span>${n + 2}</span></footer>
</section>`;

const ETAPAS = [
  {
    tag: 'LOGÓTIPO', titulo: 'Mostrar como nasce uma marca.',
    lead: 'Abrimos com o logótipo porque é o que o dono sente como seu. Mostramos as quatro propostas em 3D e o manual da marca que entregamos no fim.',
    shots: ['selo.png', 'manual.png'], shotClass: 'empilha',
    links: [['logo', 'As quatro propostas em 3D'], ['manual', 'Manual da marca']],
    mostrar: [
      'Nas propostas em 3D, passe pelas quatro: Lusona à mesa, Brasa, Campânula e Selo da casa. Cada uma tem cinco cenas: revelação, conceito, construção, cor e letra, aplicações.',
      'Pare no <b>Selo da casa</b>, a escolhida: garfo e faca em X, o nome à volta, laranja e branco.',
      'Abra o manual da marca: as versões do logótipo, a paleta com os códigos de cor, as regras de uso.',
      'Termine com o <b>logótipo animado</b> (secção «Animado»): é o momento que mais impressiona. Mostre o formato vertical para TikTok e Reels.',
    ],
    dizer: [
      'Antes de desenhar, ouvimos a casa: a cozinha, o ambiente, os clientes. Depois propomos vários caminhos, não um só.',
      'No fim fica com tudo: o logótipo em todas as versões, as cores, as regras e o vídeo para as redes.',
    ],
  },
  {
    tag: 'WEBSITE', titulo: 'Mostrar a porta digital da casa.',
    lead: 'O site conta-se como uma visita ao restaurante: chegar, sentar à mesa, conhecer a casa e reservar. Abra-o no telemóvel do cliente, se ele deixar.',
    shots: ['site.png'],
    links: [['site', 'Site do restaurante']],
    mostrar: [
      'A entrada: a rua e a fachada mexem com o dedo. Toque em «Entrar».',
      'O menu: os pratos em fila, a ficha de cada prato com foto grande.',
      '«A casa» e «Reservar»: a reserva vai directa para o WhatsApp do restaurante, sem formulários.',
      'Mostre que é rápido no telemóvel e que funciona com o selo e as cores da marca.',
    ],
    dizer: [
      'O seu cliente decide pelo telemóvel. Aqui vê os pratos, sente o ambiente e reserva em dois toques.',
      'As reservas chegam ao seu WhatsApp. Não precisa de aprender nenhum sistema novo.',
    ],
  },
  {
    tag: 'CONVITE DIGITAL', titulo: 'Criar um convite com o nome do dono, ao vivo.',
    lead: 'É o momento de captar o lead. Na página da equipa escrevemos o nome do dono, mostramos o QR code e ele abre o convite no próprio telemóvel.',
    shots: ['equipa.png', 'convite.png'], shotClass: 'telefones',
    links: [['equipa', 'Página da equipa (criar convite)'], ['convite', 'Convite digital']],
    mostrar: [
      'Na página da equipa, escreva o nome do dono e escolha a noite (Natal ou Ano Novo).',
      'Peça-lhe para apontar a câmara ao QR code: o envelope abre com o nome dele.',
      'Deixe-o tocar no selo e folhear: a casa, o espaço, os pratos, a ementa, o mapa, a reserva e «Adicionar ao calendário».',
      'Toque em «Enviar pelo WhatsApp» e envie o link para o número dele: a pré-visualização mostra o envelope e o nome. <b>Assim fica com o contacto.</b>',
    ],
    dizer: [
      'Imagine os seus clientes a receber isto para a sua noite de festa, de aniversário ou de lançamento de ementa.',
      'Posso enviar-lhe o convite para o WhatsApp, para mostrar ao sócio?',
    ],
    atencao: 'escreva o nome do dono só com a autorização dele. A página não guarda nomes: o nome fica apenas no link.',
  },
  {
    tag: 'APP DE GESTÃO', titulo: 'Mostrar o restaurante a funcionar.',
    lead: 'A MesaViva junta a sala e a cozinha: o cliente pede pelo QR da mesa, o empregado confirma, a cozinha prepara e a caixa recebe.',
    shots: ['caixa.png', 'cozinha.png'], shotClass: 'empilha baixo',
    links: [['caixa', 'Caixa (POS)'], ['cozinha', 'Ecrã da cozinha'], ['menu', 'Menu por QR']],
    mostrar: [
      '<b>Menu por QR:</b> os pratos em foto, vídeo e 3D, e a realidade aumentada que põe o prato em cima da mesa.',
      '<b>Caixa:</b> o salão em planta ou em grelha, as contas por mesa, os pagamentos, a taxa de serviço e o talão.',
      '<b>Cozinha:</b> os pedidos chegam ao ecrã e continuam a funcionar sem internet.',
      '<b>Gestão:</b> stock com receitas e desconto automático, equipa com PIN, horário e mesas.',
    ],
    dizer: [
      'Menos papel e menos erros: o pedido vai da mesa para a cozinha sem passar por ninguém.',
      'Sabe a cada momento o que vendeu e o que falta no stock.',
    ],
    atencao: 'a app está em testes. Peça antes o acesso de demonstração e o QR de uma mesa de teste; nunca mostre palavras-passe. Facturação certificada (AGT), relatórios e app do empregado ainda não existem: não os prometa.',
  },
];

const html = `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><title>Guia de visita — ABT Studio</title>
<style>
${[400, 500, 600, 700, 800].map(fonte).join('\n')}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:10.5pt/1.5 Montserrat,Arial,sans-serif;color:#0D0F14;background:#FBF7F0}
.pg{position:relative;width:210mm;height:297mm;padding:16mm 16mm 18mm;overflow:hidden;page-break-after:always;background:#FBF7F0}
.pg:last-child{page-break-after:auto}
.cab{display:flex;justify-content:space-between;align-items:center;margin-bottom:9mm}
.band{display:inline-block;background:#0D0F14;color:#F2E6D3;font-weight:700;font-size:7.5pt;letter-spacing:.18em;padding:2mm 3.2mm;border-radius:1mm}
.pag-tit{font-size:7.5pt;letter-spacing:.12em;text-transform:uppercase;color:#8A8F99;font-weight:600}
h1{font-size:34pt;line-height:1.05;font-weight:800;letter-spacing:-.01em}
h2{font-size:22pt;line-height:1.12;font-weight:800;letter-spacing:-.01em;max-width:150mm}
h3{font-size:9pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#23262E;margin-bottom:3mm;padding-bottom:2mm;border-bottom:1px solid #E1D9CA}
.lead{font-size:11pt;color:#3A4250;margin-top:3.5mm;max-width:165mm}
.rod{position:absolute;left:16mm;right:16mm;bottom:9mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#8A8F99;border-top:1px solid #E1D9CA;padding-top:2.5mm}
.rod::before{content:"Uso interno · não distribuir aos clientes"}
/* capa */
.capa{background:#0D0F14;color:#F2E6D3;padding:22mm 18mm}
.capa .logo{width:62mm}
.capa h1{color:#fff;margin-top:52mm;font-size:40pt}
.capa .sub{font-size:13pt;color:#C9CDD5;margin-top:6mm;max-width:140mm}
.capa .tags{display:flex;gap:2.5mm;margin-top:10mm}
.capa .tags span{border:1px solid #3A4250;color:#F2E6D3;font-size:8pt;font-weight:700;letter-spacing:.16em;padding:2mm 3mm;border-radius:1mm}
.capa .data{position:absolute;left:18mm;bottom:20mm;font-size:9pt;color:#8A8F99;line-height:1.7}
.capa .data b{color:#F2E6D3;font-weight:600}
.capa .ponto{position:absolute;right:18mm;bottom:20mm;width:9mm;height:9mm;border-radius:50%;background:#E8642C}
/* visão geral */
.passos{display:grid;grid-template-columns:repeat(4,1fr);gap:3.5mm;margin-top:8mm}
.passo{background:#fff;border:1px solid #E1D9CA;border-radius:3mm;padding:5mm 4.5mm;display:flex;flex-direction:column;gap:2mm}
.passo .n{font-size:24pt;font-weight:800;line-height:1;color:#0D0F14}
.passo b{font-size:10.5pt}
.passo p{font-size:8.6pt;color:#3A4250;line-height:1.45}
.passo .min{margin-top:auto;font-size:7.5pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#8A8F99}
.fio{display:flex;align-items:center;gap:3mm;margin-top:6mm;font-size:9pt;color:#3A4250}
.fio i{flex:1;height:1px;background:#E1D9CA}
.caixa{background:#fff;border:1px solid #E1D9CA;border-radius:3mm;padding:5mm 6mm;margin-top:7mm}
.caixa ul{list-style:none;columns:2;column-gap:8mm}
.caixa li{position:relative;padding-left:6mm;margin-bottom:2.2mm;font-size:9.2pt;break-inside:avoid}
.caixa li::before{content:"";position:absolute;left:0;top:1.3mm;width:3mm;height:3mm;border:1.4px solid #0D0F14;border-radius:.6mm}
.frase{margin-top:7mm;padding:6mm 7mm;background:#0D0F14;color:#F2E6D3;border-radius:3mm;font-size:12.5pt;font-weight:600;line-height:1.45}
.frase small{display:block;font-size:8pt;font-weight:500;color:#8A8F99;margin-top:2mm;letter-spacing:.04em}
/* etapas */
.duo{display:grid;grid-template-columns:1fr 52mm;gap:6mm;margin-top:7mm;align-items:start}
.shot{display:flex;flex-direction:column;gap:3mm}
.shot img{width:100%;border-radius:2.5mm;border:1px solid #E1D9CA;display:block}
.shot.empilha img{height:50mm;object-fit:cover;object-position:top}
.shot.baixo img{height:36mm;object-position:center}
.shot.baixo+.links .lk .qr{width:19mm;height:19mm;flex-shrink:0}
.shot.baixo+.links{gap:2.5mm}
.shot.baixo+.links .lk{flex-direction:row;align-items:center;padding:2.5mm}
.shot.telefones{flex-direction:row;justify-content:center;gap:5mm}
.shot.telefones img{width:46mm;height:94mm;object-fit:cover;object-position:left top;border-radius:5mm;border:2.5px solid #0D0F14}
.links{display:flex;flex-direction:column;gap:3.5mm}
.lk{background:#fff;border:1px solid #E1D9CA;border-radius:3mm;padding:3.5mm;display:flex;flex-direction:column;gap:2.5mm}
.lk .qr{width:24mm;height:24mm}
.lk .qr svg{width:100%;height:100%}
.lk b{display:block;font-size:8.6pt;line-height:1.3}
.lk span{display:block;font-size:7pt;color:#3A4250;word-break:break-all;margin-top:.8mm}
.cols{display:grid;grid-template-columns:1.25fr 1fr;gap:7mm;margin-top:7mm}
.cols ol{padding-left:4.5mm}
.cols li{font-size:9.2pt;margin-bottom:2mm;padding-left:1mm}
.fala{font-size:9.6pt;font-style:italic;color:#23262E;padding:3mm 4mm;background:#F2E6D3;border-radius:2mm;margin-bottom:2.5mm}
.atencao{margin-top:5mm;font-size:8.8pt;padding:3.5mm 4.5mm;border-left:3px solid #0D0F14;background:#fff;border-radius:0 2mm 2mm 0}
/* lead */
.perg{list-style:none;counter-reset:p;display:grid;grid-template-columns:1fr 1fr;gap:2.5mm 7mm;margin-top:2mm}
.perg li{counter-increment:p;font-size:9.2pt;padding-left:7mm;position:relative}
.perg li::before{content:counter(p);position:absolute;left:0;top:0;width:5mm;height:5mm;border-radius:50%;background:#0D0F14;color:#F2E6D3;font-size:7pt;font-weight:700;display:grid;place-items:center}
.obj{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:2mm}
.obj div{background:#fff;border:1px solid #E1D9CA;border-radius:2.5mm;padding:3.5mm 4mm}
.obj b{display:block;font-size:9pt;margin-bottom:1mm}
.obj p{font-size:8.6pt;color:#3A4250}
.bloco{margin-top:7mm}
.regras{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:2.5mm 7mm}
.regras li{font-size:9pt;padding-left:6mm;position:relative}
.regras li::before{content:"—";position:absolute;left:0;font-weight:700}
/* ficha */
.ficha{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm;margin-top:6mm}
.campo{border-bottom:1px solid #8A8F99;padding:6.5mm 0 1.5mm;font-size:7.5pt;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#3A4250}
.campo.larga{grid-column:1 / -1}
.marcar{display:flex;flex-wrap:wrap;gap:3mm 6mm;margin-top:5mm;font-size:9pt}
.marcar span::before{content:"";display:inline-block;width:3.2mm;height:3.2mm;border:1.4px solid #0D0F14;border-radius:.6mm;margin-right:2mm;vertical-align:-.5mm}
.notas{grid-column:1 / -1;height:34mm;border:1px solid #8A8F99;border-radius:2mm;margin-top:6mm;padding:2.5mm 3mm;font-size:7.5pt;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#3A4250}
.duas{display:flex;flex-direction:column;gap:0}
</style></head><body>

<section class="pg capa">
  <img class="logo" src="${img('abt-studio_dark.svg')}" alt="ABT Studio">
  <h1>Do logótipo<br>à mesa.</h1>
  <p class="sub">Guia de visita aos restaurantes: como apresentar a transformação digital em quatro passos, com a demonstração do ABT Restaurante, e como sair da visita com o contacto do dono.</p>
  <div class="tags"><span>[BRANDING]</span><span>[WEB]</span><span>[APP]</span><span>[VÍDEO]</span></div>
  <p class="data"><b>Equipa comercial · visitas de 18 de dezembro de 2026</b><br>Uso interno · não distribuir aos clientes</p>
  <span class="ponto"></span>
</section>

<section class="pg">
  <header class="cab"><span class="band">A VISITA</span><span class="pag-tit">Guia de visita · ABT Studio</span></header>
  <h2>Quatro passos, cerca de 20 minutos.</h2>
  <p class="lead">O ABT Restaurante é o nosso restaurante de demonstração. Mostramos ao dono o que faríamos pela casa dele, sempre pela mesma ordem: primeiro a marca, depois o digital. O convite é o momento de ficar com o contacto.</p>
  <div class="passos">
    <div class="passo"><span class="n">1</span><b>Logótipo</b><p>As quatro propostas em 3D, o selo escolhido e o manual da marca com o logótipo animado.</p><span class="min">± 4 min</span></div>
    <div class="passo"><span class="n">2</span><b>Website</b><p>A visita ao restaurante pelo telemóvel: chegada, menu, a casa e reserva pelo WhatsApp.</p><span class="min">± 3 min</span></div>
    <div class="passo"><span class="n">3</span><b>Convite digital</b><p>Criado ao vivo com o nome do dono e enviado para o WhatsApp dele. Aqui captamos o lead.</p><span class="min">± 5 min</span></div>
    <div class="passo"><span class="n">4</span><b>App de gestão</b><p>Menu por QR, caixa, cozinha e stock: o restaurante a funcionar de ponta a ponta.</p><span class="min">± 4 min</span></div>
  </div>
  <p class="fio"><span>Depois dos quatro passos:</span><i></i><span><b>perguntas, ficha do lead e próximo passo (± 5 min)</b></span></p>
  <div class="caixa">
    <h3>Antes de sair do escritório</h3>
    <ul>
      <li>Telemóvel carregado e com dados móveis (não conte com o Wi-Fi do restaurante).</li>
      <li>Abrir os oito links deste guia uma vez, para ficarem em cache.</li>
      <li>Pedir o acesso de demonstração da app e o QR de uma mesa de teste ao responsável técnico.</li>
      <li>Levar este guia impresso e algumas fichas de lead (última página).</li>
      <li>Saber o nome do restaurante e, se possível, do dono antes de entrar.</li>
      <li>Ver as redes sociais do restaurante: ter um exemplo do que podemos melhorar.</li>
      <li>Ecrã do telemóvel limpo: sem notificações nem fotos pessoais à vista.</li>
      <li>Som desligado; os vídeos não precisam de som.</li>
    </ul>
  </div>
  <div class="frase">«Não vendemos um site. Mostramos o seu restaurante como ele pode ser visto: com marca, com montra e com sala organizada.»<small>A ideia a deixar na cabeça do dono</small></div>
  <footer class="rod"><span>2</span></footer>
</section>

${ETAPAS.map((e, i) => etapa(i + 1, e)).join('\n')}

<section class="pg">
  <header class="cab"><span class="band">CAPTAR O LEAD</span><span class="pag-tit">Guia de visita · ABT Studio</span></header>
  <h2>Ouvir mais do que falar.</h2>
  <p class="lead">A demonstração abre a conversa; as perguntas mostram de que é que o restaurante precisa primeiro. Uma proposta à medida vale mais do que uma lista de serviços.</p>
  <div class="bloco"><h3>Perguntas para o dono</h3>
    <ol class="perg">
      <li>Como é que os clientes o encontram hoje? Redes, passa-palavra, Google?</li>
      <li>Já tem logótipo e cores? Está satisfeito com eles?</li>
      <li>Como recebe as reservas e os pedidos para fora?</li>
      <li>Que datas e eventos são importantes para a casa?</li>
      <li>Como passam os pedidos da sala para a cozinha?</li>
      <li>Como controla o stock e as vendas do dia?</li>
      <li>O que gostava de resolver primeiro?</li>
      <li>Quem decide e quem mais devemos conhecer?</li>
    </ol>
  </div>
  <div class="bloco"><h3>Objecções frequentes</h3>
    <div class="obj">
      <div><b>«Quanto custa?»</b><p>Não damos preços na visita. Cada proposta é feita à medida do restaurante e enviada depois, por escrito.</p></div>
      <div><b>«Já tenho página no Instagram.»</b><p>Óptimo: o site e o convite trazem mais gente para lá, e o logótipo animado dá conteúdo novo.</p></div>
      <div><b>«Não tenho tempo para aprender sistemas.»</b><p>As reservas chegam ao WhatsApp que já usa; a app aprende-se em minutos e a equipa entra com PIN.</p></div>
      <div><b>«Posso começar só por uma parte?»</b><p>Sim. Os quatro passos funcionam separados; muitos começam pela marca ou pelo site.</p></div>
    </div>
  </div>
  <div class="bloco"><h3>Regras da visita</h3>
    <ul class="regras">
      <li>Não prometer preços, prazos nem funcionalidades que não mostrámos.</li>
      <li>Não dizer que a app tem facturação certificada: ainda não tem.</li>
      <li>Pedir autorização antes de pôr o nome do dono no convite.</li>
      <li>Não tirar fotos do restaurante sem autorização.</li>
      <li>Nunca mostrar nem escrever palavras-passe.</li>
      <li>Combinar sempre um próximo passo com data, antes de sair.</li>
      <li>Preencher a ficha do lead no próprio dia.</li>
      <li>Dúvidas que não sabemos responder: anotar e responder depois.</li>
    </ul>
  </div>
  <footer class="rod"><span>7</span></footer>
</section>

<section class="pg">
  <header class="cab"><span class="band">FICHA DO LEAD</span><span class="pag-tit">Guia de visita · ABT Studio</span></header>
  <h2>Ficha do lead</h2>
  <p class="lead">Preencher no fim de cada visita e entregar no próprio dia.</p>
  <div class="ficha">
    <div class="campo">Restaurante</div><div class="campo">Data da visita</div>
    <div class="campo">Morada / bairro</div><div class="campo">Visitado por</div>
    <div class="campo">Nome do dono ou decisor</div><div class="campo">Função</div>
    <div class="campo">Telefone / WhatsApp</div><div class="campo">E-mail</div>
    <div class="campo larga">Redes sociais e site actuais</div>
    <div class="campo larga" style="border:0;padding-top:7mm">Interesse demonstrado</div>
  </div>
  <div class="marcar"><span>Logótipo e marca</span><span>Website</span><span>Convite digital</span><span>App de gestão</span><span>Vídeo e redes</span></div>
  <div class="marcar" style="margin-top:4mm"><span>Muito interessado</span><span>Interessado</span><span>Pouco interessado</span><span>Recebeu o convite no WhatsApp</span></div>
  <div class="ficha">
    <div class="campo">Próximo passo combinado</div><div class="campo">Data</div>
    <div class="notas">Notas: necessidades, objecções, o que prometemos responder</div>
  </div>
  <footer class="rod"><span>8</span></footer>
</section>
</body></html>`;

writeFileSync(`${DIR}/guia.html`, html);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const perfil = resolve(process.env.TEMP || '.', 'guia-edge');
mkdirSync(perfil, { recursive: true });
execFileSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${perfil}`, '--virtual-time-budget=8000',
  `--print-to-pdf=${OUT}`, `file:///${DIR.replace(/\\/g, '/')}/guia.html`], { stdio: 'ignore' });
for (let t = 0; t < 60 && !existsSync(OUT); t++) await new Promise((r) => setTimeout(r, 1000));   // o Edge pode terminar depois de devolver
console.log('ok', OUT, readFileSync(OUT).length, 'bytes');
