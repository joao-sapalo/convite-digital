// Manual da marca do ABT Restaurante (identidade-visual-abt-restaurant.africabuildstech.ao).
// Secções: a marca · como nasceu · o logótipo · cores · letra · regras de uso · logótipo animado · aplicações ·
// as peças digitais (site, convite, app de gestão) · descarregar.
// Os ficheiros vêm de public/kit e public/identidade (gerados por tools/motion-logo.mjs e tools/identidade-kit.mjs).
// Textos a rever por um falante angolano. Nada é publicado sem a validação de Leslie Diby.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GRUPOS, TODAS, hexRgb, cmyk, contraste, LARANJA, PRETO, CREME, BRANCO } from './identidade-paleta.js';

const L700 = TODAS.find((c) => c.id === 'laranja-700').hex;
import './identidade.css';

const NAV = [
  ['marca', 'A marca'], ['historia', 'Como nasceu'], ['logotipo', 'Logótipo'], ['cores', 'Cores'], ['letra', 'Letra'],
  ['regras', 'Regras de uso'], ['motion', 'Animado'], ['aplicacoes', 'Aplicações'], ['digital', 'Site, convite e app'], ['descarregar', 'Descarregar'],
];

const KIT = './identidade/kit/';
const LOGOS = [
  { id: 'selo-cor', nome: 'Selo a cores', fundo: 'creme', uso: 'A versão principal. Ícones, carimbo, redes.' },
  { id: 'logo-horizontal-cor', nome: 'Horizontal', fundo: 'creme', uso: 'Cabeçalhos, faixas, assinaturas de e-mail.' },
  { id: 'logo-horizontal-negativo', nome: 'Horizontal negativo', fundo: 'preto', uso: 'O mesmo, sobre fundos escuros.' },
  { id: 'logo-vertical-cor', nome: 'Vertical', fundo: 'creme', uso: 'Ementas, cartazes, fachada.' },
  { id: 'logo-vertical-negativo', nome: 'Vertical negativo', fundo: 'preto', uso: 'O mesmo, sobre fundos escuros.' },
  { id: 'selo-mono-preto', nome: 'Uma cor, preto', fundo: 'branco', uso: 'Carimbo, gravação, talão, fax.' },
  { id: 'selo-mono-branco', nome: 'Uma cor, branco', fundo: 'foto', uso: 'Sobre fotografias e fundos escuros.' },
  { id: 'selo-mono-branco', nome: 'Branco sobre laranja', fundo: 'laranja', uso: 'Sacos, aventais, autocolantes.', chave: 'laranja' },
];

const MOTION = [
  { id: '9x16', w: 1080, h: 1920, nome: 'Vertical 9:16', onde: 'TikTok, Reels do Instagram e do Facebook, Stories, Estados do WhatsApp' },
  { id: '4x5', w: 1080, h: 1350, nome: 'Retrato 4:5', onde: 'Feed do Instagram e do Facebook (ocupa mais ecrã)' },
  { id: '1x1', w: 1080, h: 1080, nome: 'Quadrado 1:1', onde: 'Feed, anúncios, foto de capa animada' },
  { id: '16x9', w: 1920, h: 1080, nome: 'Horizontal 16:9', onde: 'Facebook, YouTube, ecrãs da sala, apresentações' },
];

const PROPOSTAS = [
  ['Lusona à mesa', 'Uma linha contínua à volta da mesa, inspirada nos lusona, os desenhos na areia de Angola.'],
  ['Brasa', 'A chama da grelha com o A de ABT no centro: cozinha à vista, calor e apetite.'],
  ['Campânula', 'A campânula que se levanta e revela o nome. Dourado sobre verde-garrafa, feita para celebrar.'],
  ['Selo da casa', 'Um selo laranja e branco: garfo e faca em X, o nome à volta. Foi a escolhida.', true],
];

/* ---------- utilitários ---------- */
function useCopiar() {
  const [copiado, setCopiado] = useState('');
  const copiar = async (txt) => {
    try { await navigator.clipboard.writeText(txt); } catch { /* sem permissão: o valor continua visível */ }
    setCopiado(txt); setTimeout(() => setCopiado(''), 1400);
  };
  return [copiado, copiar];
}
const Sec = ({ id, n, titulo, lead, children, escuro }) => (
  <section id={id} className={`sec${escuro ? ' escuro' : ''}`}>
    <div className="wrap">
      <p className="num"><span>{String(n).padStart(2, '0')}</span>{NAV.find((x) => x[0] === id)[1]}</p>
      <h2>{titulo}</h2>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </div>
  </section>
);
const Desc = ({ href, children }) => <a className="desc" href={href} download>{children}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg></a>;

/* ---------- topo ---------- */
function Topo() {
  const [ativo, setAtivo] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAtivo(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <>
      <header className="hero">
        <div className="wrap hero-in">
          <div>
            <img className="hero-logo" src="./kit/logo-horizontal-negativo.svg" alt="ABT Restaurante" />
            <h1>Identidade visual</h1>
            <p>O manual da marca do ABT Restaurante: o logótipo e como nasceu, as cores, a letra, as regras de uso, o logótipo animado para as redes e as peças digitais da casa.</p>
            <div className="hero-acoes">
              <a className="btn" href="./identidade/abt-restaurante-identidade.zip" download>Descarregar tudo (.zip)</a>
              <a className="btn btn-linha" href="#motion">Ver o logótipo animado</a>
            </div>
            <p className="versao">Versão 1.0 · dezembro de 2026</p>
          </div>
          <video className="hero-video" src="./identidade/motion/abt-restaurante-1x1.mp4" poster="./identidade/motion/abt-restaurante-1x1.jpg" autoPlay muted loop playsInline aria-label="Logótipo animado do ABT Restaurante" />
        </div>
      </header>
      <nav className="nav" aria-label="Secções">
        <div className="wrap nav-in">
          <a href="#topo" className="nav-selo" aria-label="Voltar ao início"><img src="./kit/selo-cor.svg" alt="" /></a>
          {NAV.map(([id, t]) => <a key={id} href={`#${id}`} className={ativo === id ? 'on' : ''}>{t}</a>)}
        </div>
      </nav>
    </>
  );
}

/* ---------- 1. a marca ---------- */
function Marca() {
  return (
    <Sec id="marca" n={1} titulo="Um selo, como o lacre de uma carta." lead="O ABT Restaurante é uma casa de cozinha angolana no Bairro Azul, em Luanda. A marca tinha de ser quente, fácil de reconhecer de longe e simples de aplicar em tudo: da fachada ao ícone da app.">
      <div className="marca">
        <div className="marca-selo"><img src="./kit/selo-cor.svg" alt="Selo do ABT Restaurante" /></div>
        <div className="marca-txt">
          <p>O <b>Selo da casa</b> lembra o lacre de uma carta e o carimbo de uma casa de pasto. O garfo e a faca cruzam-se num <b>X de boas-vindas</b>, e o nome dá a volta ao selo como numa moeda: <i>ABT Restaurante · Cozinha &amp; Mesa</i>.</p>
          <p>O <b>laranja</b> junta a energia do vermelho à simpatia do amarelo: chama o olhar, lembra calor e abre o apetite, sem parecer um aviso. O <b>branco</b> dá o contraste mais forte sobre o laranja, por isso o selo lê-se de longe e em pequeno.</p>
          <ul className="partes">
            <li><b>Moeda laranja</b><span>O lacre, a casa</span></li>
            <li><b>Garfo e faca em X</b><span>As boas-vindas à mesa</span></li>
            <li><b>Nome em anel</b><span>ABT Restaurante · Cozinha &amp; Mesa</span></li>
            <li><b>Dois anéis brancos</b><span>A borda do prato, vista de cima</span></li>
          </ul>
          <p className="tom"><b>Tom de voz:</b> caloroso, directo e de casa. Fala-se com o cliente como quem o recebe à porta: «Venha cear connosco», «Guardamos a sua mesa».</p>
        </div>
      </div>
    </Sec>
  );
}

/* ---------- 2. como nasceu ---------- */
function Historia() {
  const passos = [
    ['Conversa', 'Ouvimos o restaurante: cozinha angolana, ambiente de família, festas de Natal e de fim de ano. A marca devia servir para o site, as redes, os convites e a app de gestão.'],
    ['Quatro propostas', 'Desenhámos quatro caminhos e mostrámo-los em 3D, cada um com o seu movimento, a sua paleta e exemplos de uso.'],
    ['Escolha', 'Ficou o Selo da casa: o mais legível em pequeno, o que melhor vive como ícone de app, carimbo e lacre.'],
    ['Construção', 'O selo foi desenhado em geometria simples, com medidas certas (à direita), para se reproduzir igual em qualquer tamanho.'],
    ['Cor e letra', 'Laranja, preto, creme e branco; Montserrat em todas as peças. Depois, a escala do laranja e as cores das festas.'],
    ['Aplicações', 'Versões planas, ícone da app, convites, site, convite digital, app de gestão e, por fim, o logótipo animado.'],
  ];
  return (
    <Sec id="historia" n={2} titulo="Do esboço ao selo." lead="O desenvolvimento da imagem, passo a passo.">
      <div className="historia">
        <ol className="passos">{passos.map(([t, d], i) => <li key={t}><span>{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}</ol>
        <figure className="construcao">
          <div className="constr-arte">
            <img src="./kit/selo-cor.svg" alt="" />
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <g fill="none" stroke="#171717" strokeWidth=".5" strokeDasharray="2 2">
                <circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="65.5" /><path d="M100 0v200M0 100h200" />
                <path d="M100 100 L161.3 48.6M100 100 L38.7 48.6" />
              </g>
              <g fill="#F7801E" stroke="#171717" strokeWidth=".6">
                {[[196, 100, 'A'], [184, 100, 'B'], [156, 100, 'C'], [100, 34.5, 'D'], [161.3, 48.6, 'E']].map(([x, y, t]) => (
                  <g key={t}><circle cx={x} cy={y} r="5.2" /><text x={x} y={y + 2.3} textAnchor="middle" fontSize="6.4" fontWeight="800" fontFamily="Montserrat" fill="#171717" stroke="none">{t}</text></g>
                ))}
              </g>
            </svg>
          </div>
          <figcaption>
            <b>Construção numa grelha de 200 × 200</b>
            <ul className="legenda">
              <li><span>A</span>Disco laranja, diâmetro 192</li>
              <li><span>B</span>Anel exterior, raio 84, traço 3</li>
              <li><span>C</span>Anel interior, raio 56, traço 3</li>
              <li><span>D</span>Texto em anel, raio 65,5, Montserrat 700</li>
              <li><span>E</span>Garfo e faca cruzados a ±40°</li>
            </ul>
          </figcaption>
        </figure>
      </div>
      <h3 className="h3">As quatro propostas</h3>
      <div className="propostas">
        {PROPOSTAS.map(([n, d, esc]) => <div key={n} className={`proposta${esc ? ' esc' : ''}`}>{esc && <em>Escolhida</em>}<b>{n}</b><p>{d}</p></div>)}
      </div>
      <p className="nota">Veja a apresentação em 3D: <a href="https://restaurante.africabuildstech.ao/index.html">as quatro propostas</a> e <a href="https://restaurante.africabuildstech.ao/selo.html">o Selo da casa</a>.</p>
    </Sec>
  );
}

/* ---------- 3. logótipo ---------- */
function Logotipo() {
  return (
    <Sec id="logotipo" n={3} titulo="As versões do logótipo." lead="Use sempre os ficheiros oficiais. Escolha a versão pelo fundo: a cores sobre claro, negativo sobre escuro, uma cor quando só há uma tinta.">
      <div className="logos">
        {LOGOS.map((l) => (
          <figure key={l.chave || l.id} className="logo-card">
            <div className={`logo-v f-${l.fundo}`}><img src={`./kit/${l.id}.svg`} alt={l.nome} loading="lazy" /></div>
            <figcaption>
              <b>{l.nome}</b><span>{l.uso}</span>
              <span className="descs"><Desc href={`${KIT}svg/abt-restaurante-${l.id}.svg`}>SVG</Desc><Desc href={`${KIT}png/abt-restaurante-${l.id}.png`}>PNG</Desc></span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="regras-geo">
        <figure>
          <div className="protecao">
            <div className="prot-area"><img src="./kit/logo-horizontal-cor.svg" alt="" /></div>
            <i className="x x1">x</i><i className="x x2">x</i><i className="x x3">x</i><i className="x x4">x</i>
          </div>
          <figcaption><b>Zona de protecção.</b> À volta do logótipo fica livre um espaço igual a <b>x = metade do diâmetro do selo</b>. Nenhum texto, foto ou borda entra nessa área.</figcaption>
        </figure>
        <figure>
          <div className="minimos">
            <div><img src="./kit/selo-cor.svg" alt="" style={{ width: 64 }} /><span>64 px · 20 mm</span></div>
            <div><img src="./kit/selo-cor.svg" alt="" style={{ width: 32 }} /><span>32 px · 10 mm<br />sem ler o anel</span></div>
            <div><img src="./kit/logo-horizontal-cor.svg" alt="" style={{ width: 140 }} /><span>140 px · 40 mm</span></div>
          </div>
          <figcaption><b>Tamanhos mínimos.</b> Com o texto do anel legível, o selo nunca fica abaixo de 64 px no ecrã ou 20 mm impresso. Mais pequeno (favicon, carimbo pequeno), use o ícone da app.</figcaption>
        </figure>
      </div>
    </Sec>
  );
}

/* ---------- 4. cores ---------- */
function Badge({ fundo, texto }) {
  const c = contraste(fundo, texto);
  const nivel = c >= 7 ? 'AAA' : c >= 4.5 ? 'AA' : c >= 3 ? 'Grande' : 'Não';
  return <span className={`badge b-${nivel === 'Não' ? 'nao' : 'sim'}`} style={{ background: fundo, color: texto }}>Aa {c.toFixed(1)} · {nivel}</span>;
}
function Cores() {
  const [copiado, copiar] = useCopiar();
  return (
    <Sec id="cores" n={4} titulo="A paleta completa." lead="Toque numa cor para copiar o HEX. Os valores CMYK são aproximados: confirme sempre com a gráfica, com uma prova impressa.">
      <div className="proporcao" aria-label="Proporção das cores">
        <span style={{ flex: 60, background: CREME, color: PRETO }}>Creme e branco · 60%</span>
        <span style={{ flex: 30, background: PRETO, color: CREME }}>Preto · 30%</span>
        <span style={{ flex: 10, background: LARANJA, color: PRETO }}>10%</span>
      </div>
      {GRUPOS.map((g) => (
        <div key={g.id} className={`grupo g-${g.id}`}>
          <h3 className="h3">{g.titulo}</h3>
          <p className="grupo-txt">{g.texto}</p>
          <div className="cores">
            {g.cores.map((c) => {
              const [r, gg, b] = hexRgb(c.hex), [cc, m, y, k] = cmyk(c.hex);
              return (
                <button key={c.id} type="button" className="cor" onClick={() => copiar(c.hex)} aria-label={`${c.nome} ${c.hex}, copiar`}>
                  <i style={{ background: c.hex }}>{copiado === c.hex && <em>Copiado</em>}</i>
                  <span className="cor-info">
                    <b>{c.nome}</b>
                    <code>{c.hex}</code>
                    {g.id !== 'laranjas' && <><small>RGB {r} {gg} {b}</small><small>CMYK {cc} {m} {y} {k}</small></>}
                    {c.uso && <small className="uso">{c.uso}</small>}
                    <span className="badges"><Badge fundo={c.hex} texto={contraste(c.hex, BRANCO) >= contraste(c.hex, PRETO) ? BRANCO : PRETO} /></span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <h3 className="h3">Combinações de texto</h3>
      <p className="grupo-txt">O número é o contraste (WCAG). AA a partir de 4,5 para texto normal; «Grande» só serve para títulos e ícones.</p>
      <div className="combos">
        {[[CREME, PRETO, 'Preto sobre creme', true], [PRETO, CREME, 'Creme sobre preto', true], [LARANJA, PRETO, 'Preto sobre laranja', true], [LARANJA, BRANCO, 'Branco sobre laranja: só no selo, não em texto', 'grande'],
          [CREME, L700, 'Laranja 700 sobre creme', true], [CREME, LARANJA, 'Laranja sobre creme: nunca em texto', false]].map(([f, t, n, ok]) => (
          <div key={n} className={`combo ${ok === true ? 'ok' : ok ? 'meio' : 'mal'}`} style={{ background: f, color: t }}>
            <b>Mesa para dois</b><span>{n}</span><Badge fundo={f} texto={t} />
          </div>
        ))}
      </div>
    </Sec>
  );
}

/* ---------- 5. letra ---------- */
function Letra() {
  const pesos = [[800, 'ExtraBold', 'O nome e os títulos'], [700, 'Bold', 'Subtítulos e botões'], [600, 'SemiBold', 'Etiquetas e destaques'], [500, 'Medium', '«RESTAURANTE», espaçado'], [400, 'Regular', 'Texto corrido']];
  return (
    <Sec id="letra" n={5} titulo="Montserrat, e só Montserrat." lead="Uma letra geométrica, clara e gratuita (licença SIL Open Font), disponível no Google Fonts. Funciona no telemóvel, na ementa impressa e na fachada.">
      <div className="letra">
        <div className="especime"><span>Aa</span><p>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz<br />0123456789 · ç ã õ á é í ó ú â ê ô à · & € Kz</p></div>
        <ul className="pesos">{pesos.map(([w, n, u]) => <li key={w} style={{ fontWeight: w }}><b>{w} · {n}</b><span>{u}</span></li>)}</ul>
      </div>
      <div className="hierarquia">
        <div><small>Título · 800 · 40/44</small><p style={{ font: '800 clamp(28px,5vw,40px)/1.1 Montserrat' }}>Guardamos a sua mesa.</p></div>
        <div><small>Subtítulo · 700 · 22/28</small><p style={{ font: '700 22px/1.3 Montserrat' }}>Véspera de Natal, a partir das 19h30</p></div>
        <div><small>Texto · 400 · 16/25</small><p style={{ font: '400 16px/1.55 Montserrat' }}>Uma mesa posta para quem mais gosta. Venha cear connosco na noite de consoada.</p></div>
        <div><small>Etiqueta · 600 · 12, maiúsculas, espaço 0,16 em</small><p style={{ font: '600 12px/1.4 Montserrat', letterSpacing: '.16em', textTransform: 'uppercase' }}>Cozinha &amp; Mesa · Bairro Azul</p></div>
      </div>
    </Sec>
  );
}

/* ---------- 6. regras ---------- */
function Regras() {
  const sim = [
    'Use os ficheiros oficiais deste manual (SVG para ecrã e gráfica, PNG para apresentações).',
    'Escolha a versão pelo fundo: a cores sobre creme ou branco, negativo sobre preto, branco sobre fotos.',
    'Deixe a zona de protecção livre e respeite os tamanhos mínimos.',
    'Ponha o logótipo sobre fundos lisos ou zonas calmas da fotografia.',
    'Use fotografias reais da casa e dos pratos, com luz quente e natural.',
    'Mantenha o selo laranja também nas épocas festivas: mudam as cores à volta, não o selo.',
  ];
  const nao = [
    ['esticar', 'Esticar ou achatar'], ['cor', 'Mudar as cores'], ['rodar', 'Rodar ou inclinar'], ['efeito', 'Sombras, contornos ou brilhos'],
    ['foto', 'Pôr sobre fotos confusas'], ['cortar', 'Cortar o selo'], ['letra', 'Reescrever o nome noutra letra'], ['fundo', 'Laranja sobre laranja'],
  ];
  return (
    <Sec id="regras" n={6} titulo="Regras e políticas de uso." lead="Regras simples para a marca se manter igual em todo o lado, seja quem for a fazer a peça.">
      <div className="regras">
        <div className="sim"><h3 className="h3">Faça</h3><ul>{sim.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div className="nao-grid">
          {nao.map(([k, t]) => (
            <figure key={k} className={`nao n-${k}`}>
              <div>{k === 'letra' ? <span className="falso">ABT <small>restaurante</small></span> : <img src="./kit/selo-cor.svg" alt="" />}</div>
              <figcaption><i aria-hidden="true">✕</i>{t}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="politicas">
        <div><b>Quem pode usar</b><p>O restaurante e a sua equipa, nas peças da casa. Fornecedores, parceiros e imprensa usam o logótipo só com autorização do restaurante e sem o alterar.</p></div>
        <div><b>Aprovação</b><p>Cada peça nova com o logótipo (cartaz, anúncio, embalagem, vídeo) é vista e aprovada pelo restaurante antes de ser publicada ou impressa.</p></div>
        <div><b>Parcerias</b><p>Ao lado de outra marca, os dois logótipos ficam à mesma altura visual, separados por uma linha fina ou pela zona de protecção. Nunca se fundem num só desenho.</p></div>
        <div><b>Redes sociais</b><p>Foto de perfil: o selo a cores, centrado, sobre fundo creme ou preto. Publicações com fotos reais e os vídeos deste manual. Música só a da biblioteca licenciada da própria rede.</p></div>
        <div><b>Fotografias</b><p>Só fotos da casa ou com direitos de uso confirmados. Pessoas reconhecíveis só com autorização escrita.</p></div>
        <div><b>Assinatura do estúdio</b><p>«Feito por ABT Studio» aparece de forma discreta, no rodapé das peças digitais. A marca da casa vem sempre primeiro.</p></div>
      </div>
    </Sec>
  );
}

/* ---------- 7. motion ---------- */
function Motion() {
  const tempos = [['0–1 s', 'O selo cai a rodar, como uma moeda atirada para a mesa, e assenta de frente.'], ['1–1,6 s', 'Os dois anéis brancos desenham-se.'], ['1,3–2,5 s', 'As letras do anel entram uma a uma.'], ['1,9–2,8 s', 'O garfo e a faca abrem-se em X.'], ['2,7–3,4 s', 'Um brilho passa pelo selo.'], ['3–4,4 s', 'O nome e «Bairro Azul · Luanda» sobem.'], ['4,4–6 s', 'O selo respira, em repouso.']];
  return (
    <Sec id="motion" n={7} titulo="O logótipo animado." lead="Seis segundos, nos quatro formatos das redes sociais. MP4 (H.264, 30 fps), pronto a publicar no TikTok, Instagram e Facebook." escuro>
      <div className="videos">
        {MOTION.map((m) => (
          <figure key={m.id} className={`video v-${m.id}`}>
            <video src={`./identidade/motion/abt-restaurante-${m.id}.mp4`} poster={`./identidade/motion/abt-restaurante-${m.id}.jpg`} muted loop playsInline autoPlay preload="metadata" controls />
            <figcaption><b>{m.nome} · {m.w} × {m.h}</b><span>{m.onde}</span><Desc href={`./identidade/motion/abt-restaurante-${m.id}.mp4`}>Descarregar MP4</Desc></figcaption>
          </figure>
        ))}
      </div>
      <div className="tempos">
        <h3 className="h3">Guião do movimento</h3>
        <ol>{tempos.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
        <p className="nota">O vídeo leva uma faixa de som muda, para o Instagram o aceitar. A música junta-se na própria app (TikTok, Instagram, Facebook), com a biblioteca de músicas licenciadas da rede.</p>
      </div>
    </Sec>
  );
}

/* ---------- 8. aplicações ---------- */
function Aplicacoes() {
  return (
    <Sec id="aplicacoes" n={8} titulo="A marca em uso." lead="Algumas das peças já feitas com esta identidade.">
      <div className="aplic">
        <figure className="ap-icones">
          <div>{[[512, 96], [192, 72], [180, 56], [32, 32]].map(([n, w]) => <img key={n} src={`./kit/icone-app-${n}.png`} alt="" style={{ width: w }} />)}</div>
          <figcaption><b>Ícone da app</b><span>1024 (lojas), 512, 192 (Android), 180 (iPhone) e favicon.</span></figcaption>
        </figure>
        <figure className="ap-convites">
          <div><img src="./convites/convite-natal.png" alt="Convite da Véspera de Natal" loading="lazy" /><img src="./convites/convite-ano-novo.png" alt="Convite da Passagem de Ano" loading="lazy" /></div>
          <figcaption><b>Convites para Stories e WhatsApp</b><span>1080 × 1920, Natal e Ano Novo.</span></figcaption>
        </figure>
        <figure className="ap-og">
          <img src="./kit/og-natal.jpg" alt="Pré-visualização do convite de Natal no WhatsApp" loading="lazy" />
          <figcaption><b>Pré-visualização no WhatsApp</b><span>O envelope que aparece quando se envia o link do convite.</span></figcaption>
        </figure>
      </div>
    </Sec>
  );
}

/* ---------- 9. digital ---------- */
function Digital() {
  const pecas = [
    {
      id: 'site', titulo: 'Website do restaurante', url: 'https://restaurante.africabuildstech.ao', img: './video/homepage-poster.webp',
      txt: 'A porta digital da casa. Conta-se como uma visita: chegada, à mesa, a casa, as festas e reservar.',
      pontos: ['Vídeo de abertura e fotos reais da sala', 'Ementa em pratos redondos, com ficha de cada prato', 'Reserva directa pelo WhatsApp do restaurante', 'Modo de festas: neve, bolas, luzes e fogos de artifício', 'Feito para o telemóvel primeiro, rápido e em HTTPS'],
      tec: 'React, Vite e Framer Motion · alojado no cPanel',
    },
    {
      id: 'convite', titulo: 'Convite digital', url: 'https://convite.africabuildstech.ao', img: './kit/og-ano-novo.jpg',
      txt: 'Um convite que se abre como uma carta: o envelope com o selo de lacre e um pequeno livro de 10 folhas para folhear com o dedo.',
      pontos: ['Dois temas: Natal (vermelho e ouro) e Passagem de Ano (azul-noite e champanhe)', 'Link com o nome do convidado e pré-visualização própria no WhatsApp', 'Os pratos da noite, a ementa, o mapa e a contagem decrescente', 'Reserva pelo WhatsApp e «Adicionar ao calendário»', 'Página da equipa para criar links e QR codes nas visitas'],
      tec: 'React, Vite, Framer Motion e PHP para a pré-visualização',
    },
    {
      id: 'app', titulo: 'App de gestão (MesaViva)', url: '', img: './kit/icone-app-512.png',
      txt: 'O sistema da sala e da cozinha. O cliente lê o QR da mesa e faz o pedido; a equipa confirma, a cozinha prepara e a caixa recebe.',
      pontos: ['Menu por QR com os pratos em foto, vídeo, 3D e realidade aumentada', 'Caixa (POS): salão em planta ou grelha, contas, pagamentos, taxa de serviço e talão', 'Ecrã da cozinha que continua a funcionar sem internet', 'Stock com receitas e desconto automático a cada pedido', 'Equipa com PIN, horário, mesas e QR geridos pelo gerente'],
      tec: 'Next.js, NestJS, Prisma e PostgreSQL, com os dados isolados por restaurante',
      estado: 'Em testes. Faltam os preços da ementa, a facturação certificada (AGT), os relatórios e a app do empregado.',
    },
  ];
  return (
    <Sec id="digital" n={9} titulo="O site, o convite e a app de gestão." lead="A identidade levada para o digital: três peças que trabalham juntas, todas com as cores, a letra e o selo da casa.">
      <div className="pecas">
        {pecas.map((p) => (
          <article key={p.id} className={`peca p-${p.id}`}>
            <div className="peca-img"><img src={p.img} alt="" loading="lazy" /></div>
            <div className="peca-txt">
              <h3>{p.titulo}</h3>
              <p>{p.txt}</p>
              <ul>{p.pontos.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="tec">{p.tec}</p>
              {p.estado && <p className="estado">{p.estado}</p>}
              {p.url && <a className="btn btn-pq" href={p.url}>Abrir {p.id === 'site' ? 'o site' : 'o convite'}</a>}
            </div>
          </article>
        ))}
      </div>
    </Sec>
  );
}

/* ---------- 10. descarregar ---------- */
function Descarregar() {
  const itens = [
    ['Pacote completo', 'Logótipos em SVG e PNG, ícones, vídeos e paleta', './identidade/abt-restaurante-identidade.zip'],
    ['Paleta em CSS', 'Variáveis prontas para o site e a app', `${KIT}paleta.css`],
    ['Paleta em JSON', 'HEX, RGB e CMYK de todas as cores', `${KIT}paleta.json`],
    ['Ícone da app 1024', 'Para as lojas e apresentações', `${KIT}icone/abt-restaurante-icone-1024.png`],
  ];
  return (
    <Sec id="descarregar" n={10} titulo="Descarregar." lead="Tudo o que está neste manual, pronto a usar." escuro>
      <div className="downloads">{itens.map(([t, d, h]) => <a key={t} href={h} download><b>{t}</b><span>{d}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg></a>)}</div>
    </Sec>
  );
}

function Manual() {
  return (
    <>
      <span id="topo" />
      <Topo />
      <main>
        <Marca /><Historia /><Logotipo /><Cores /><Letra /><Regras /><Motion /><Aplicacoes /><Digital /><Descarregar />
      </main>
      <footer className="rodape">
        <div className="wrap rodape-in">
          <img src="./kit/logo-horizontal-negativo.svg" alt="ABT Restaurante" />
          <p>Manual da marca · versão 1.0 · dezembro de 2026<br /><span>Feito por ABT Studio</span></p>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Manual />);
