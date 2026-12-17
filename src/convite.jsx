// Convite digital do ABT Restaurante (Véspera de Natal e Passagem de Ano).
// É uma peça à parte do site: o convidado recebe um envelope com o selo da casa, abre-o com um toque e folheia um
// pequeno livro de papel creme, uma folha de cada vez (deslizar, setas ou botão «Continuar»):
//   1 Capa  2 Quem somos  3 O espaço  4 A noite  5 Os pratos  6 Para acompanhar  7 Sobremesas  8 A ementa
//   9 Onde estamos  10 Confirmar (reserva, calendário e passar o convite). Fotos dos pratos: pasta cardapio-convite.
// Por trás do livro: céu de festa, bolas vermelhas e fogos; por cima: neve.
// Textos públicos a rever por um falante angolano. Hora, horário, ementa e preço: a confirmar pelo restaurante.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { PRATOS, GRUPOS, foto } from './cardapio-convite.js';
import Neve from './Neve.jsx';
import { Ramo, Anel, SeloLacre, Brinde } from './CartaNatal.jsx';
import Confetes from './Confetes.jsx';
import FestaFX from './FestaFX.jsx';
import './convite.css';

const EASE = [0.2, 0.8, 0.2, 1];

/** WhatsApp do restaurante (formato 244XXXXXXXXX): recebe os pedidos de reserva. */
const WA = '244950927501';
const WA_TXT = '950 927 501';
/** Localização indicada pelo restaurante. O mapa abre uma pesquisa (sem coordenadas inventadas). */
const LOCAL = { zona: 'Bairro Azul, Luanda', ref: 'Perto da EasyDNA Angola' };
const MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('EasyDNA Angola, Bairro Azul, Luanda')}`;
/** Horário proposto (igual ao do site), a confirmar pelo restaurante. */
const HORARIO = ['Terça a domingo, das 12h00 às 23h00', 'À segunda-feira está fechado'];

// Datas confirmadas. A hora (19h30) é uma proposta; ementa e preço ficam «a indicar».
const EVENTS = {
  natal: {
    title: 'Véspera de Natal', short: 'Natal', day: '24 dez', when: 'Quinta-feira, 24 de dezembro',
    at: '2026-12-24T19:30:00+01:00', foto: 'natal-maos', ceu: 'natal-bolas',
    lead: 'Uma mesa posta para quem mais gosta. Venha cear connosco na noite de consoada.',
  },
  'ano-novo': {
    title: 'Passagem de Ano', short: 'Ano Novo', day: '31 dez', when: 'Quinta-feira, 31 de dezembro',
    at: '2026-12-31T19:30:00+01:00', foto: 'ano-brinde', ceu: 'ano-estrelinhas-m',
    lead: 'Despedimo-nos de 2026 à mesa e recebemos 2027 juntos, com a cozinha da casa.',
  },
};

const ESPACO = [
  { video: true, src: './video/homepage-mobile.mp4', poster: './video/homepage-poster.webp', tag: 'A entrada', title: 'Entre connosco', text: 'Da porta à mesa: assim se chega ao ABT Restaurante.' },
  { src: './casa/casa-2.webp', pos: '52% 50%', tag: 'A recepção', title: 'Bem-vindo', text: 'Recebemos cada mesa como em família.' },
  { src: './casa/casa-3.webp', pos: '35% 50%', tag: 'A sala', title: 'Sala e balcão', text: 'Luz quente, mesas postas e o balcão à sua espera.' },
  { src: './casa/casa-5.webp', pos: '62% 50%', tag: 'À mesa', title: 'Para partilhar', text: 'Pratos da terra, servidos ao centro da mesa.' },
];

const PAGES = [
  ['capa', 'Convite'], ['casa', 'Quem somos'], ['espaco', 'O espaço'], ['noite', 'A noite'],
  ['pratos', 'Os pratos'], ['acompanhar', 'Para acompanhar'], ['doces', 'Sobremesas'], ['ementa', 'A ementa'],
  ['onde', 'Onde estamos'], ['confirmar', 'Confirmar'],
];

/* ---------- Utilitários ---------- */
function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return now;
}
function left(at, now) {
  const t = new Date(at).getTime() - now;
  if (t <= 0) return null;
  return { d: Math.floor(t / 864e5), h: Math.floor(t / 36e5) % 24, m: Math.floor(t / 6e4) % 60, s: Math.floor(t / 1e3) % 60 };
}
const pad = (n) => String(n).padStart(2, '0');
const guestFromUrl = () => {
  const q = new URLSearchParams(location.search).get('para') || new URLSearchParams(location.hash.slice(1)).get('para') || '';
  return q.replace(/[<>]/g, '').trim().slice(0, 40);
};
const inviteUrl = (guest) => `${location.origin}${location.pathname}${guest ? `?para=${encodeURIComponent(guest)}` : ''}`;
const wa = (text, to = WA) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
const fogos = () => dispatchEvent(new Event('festa:fogos'));
// A noite vem do link (?noite=natal ou ?noite=ano-novo); sem ela, Natal até à manhã de 25 e depois Ano Novo.
const themeNow = () => {
  const q = new URLSearchParams(location.search).get('noite');
  if (q === 'natal' || q === 'ano-novo') return q;
  return Date.now() < new Date('2026-12-25T06:00:00+01:00').getTime() ? 'natal' : 'ano-novo';
};

/* ---------- Envelope ---------- */
// Envelope verde-pinho com aba vermelha na diagonal e selo de lacre dourado, do mesmo tamanho do livro:
// ao tocar no selo, as duas partes abrem-se como portas e a capa já está por baixo.
function Envelope({ guest, onOpen, night }) {
  const [open, setOpen] = useState(false);
  const abrir = () => {
    if (open) return;
    setOpen(true);
    setTimeout(onOpen, 1500);
  };
  return (
    <motion.div className={`env${open ? ' open' : ''}`} initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }} transition={{ duration: 0.9, ease: EASE }}
      onClick={abrir} role="button" tabIndex={0} aria-label="Abrir o convite"
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } }}>
      <div className="env-verde">
        <svg className="env-dobras" viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 L50 74 L100 0 M0 160 L50 86 L100 160" />
        </svg>
        <div className="env-para">
          <span>Para</span>
          <b>{guest || 'Si'}</b>
          <small>ABT Restaurante · Bairro Azul</small>
        </div>
      </div>
      <div className="env-aba" />
      <div className="env-selo"><SeloLacre ano={night === 'ano-novo'} /><span className="env-brilho" aria-hidden="true" /></div>
      <p className="env-dica"><span className="tap" aria-hidden="true" />Toque no selo para abrir</p>
    </motion.div>
  );
}

/* ---------- Peças pequenas ---------- */
function Noites({ id, night, setNight }) {
  return (
    <div className="seg" role="radiogroup" aria-label="Escolha a noite">
      {Object.entries(EVENTS).map(([k, v]) => (
        <button key={k} type="button" role="radio" aria-checked={night === k} className={night === k ? 'on' : ''} onClick={() => setNight(k)}>
          {night === k && <motion.i layoutId={`seg-${id}`} className="seg-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <span>{v.short}</span><small>{v.day}</small>
        </button>
      ))}
    </div>
  );
}

function Contagem({ at }) {
  const now = useNow();
  const x = left(at, now);
  if (!x) return <p className="cd-hoje">É hoje. Esperamos por si.</p>;
  return (
    <div className="cd" aria-label={`Faltam ${x.d} dias e ${x.h} horas`}>
      {[['d', 'dias'], ['h', 'horas'], ['m', 'min'], ['s', 'seg']].map(([k, l]) => (
        <div key={k}><b>{pad(x[k])}</b><span>{l}</span></div>
      ))}
    </div>
  );
}

const Kicker = ({ id, children }) => <p className="kicker"><span>{pad(PAGES.findIndex((p) => p[0] === id) + 1)}</span>{children}</p>;

/* ---------- 1. Capa ---------- */
const SAUDACAO = { natal: ['Feliz', 'Natal'], 'ano-novo': ['Feliz Ano Novo', '2027'] };
function Capa({ guest, night, setNight }) {
  const e = EVENTS[night];
  const [s1, s2] = SAUDACAO[night];
  return (
    <div className="pg capa">
      <p className="capa-de"><img src="./kit/selo-cor.svg" alt="" />O ABT Restaurante convida</p>
      <div className="capa-anel">
        <Anel relogio={night === 'ano-novo'} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1 key={night} className="ouro-txt" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.45 }}>
            <small>{s1}</small>{s2}
          </motion.h1>
        </AnimatePresence>
        {guest && <p className="capa-nome">{guest}</p>}
      </div>
      <p className="capa-ev">para a <b>{e.title}</b></p>
      <p className="capa-when">{e.when}<br />a partir das 19h30 · {LOCAL.zona}</p>
      <Noites id="capa" night={night} setNight={setNight} />
      <Contagem at={e.at} />
    </div>
  );
}

/* ---------- 2. Quem somos ---------- */
function Casa() {
  return (
    <div className="pg">
      <figure className="foto-larga"><img src="./casa/casa-1.webp" alt="A fachada do ABT Restaurante, com o selo laranja à entrada" style={{ objectPosition: '42% 50%' }} /></figure>
      <Kicker id="casa">Quem somos</Kicker>
      <h2>Uma casa de cozinha angolana no Bairro Azul.</h2>
      <p className="lead">Pratos da terra com tempo de panela, grelhados no ponto e uma mesa onde todos cabem. O funge chega quente, o jindungo fica ao lado: cada um põe a gosto.</p>
      <ul className="pilares">
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h16a8 8 0 01-16 0zM12 5v3M8 6l1 2M16 6l-1 2" /></svg><b>Cozinha angolana</b><span>Receitas da terra, feitas com tempo.</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" /><path d="M12 5v14M5 12h14" /></svg><b>Para partilhar</b><span>Os pratos vão ao centro da mesa.</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.5A4 4 0 0112 8a4 4 0 017 2.5C19 15.7 12 20 12 20z" /></svg><b>Como em família</b><span>Cada mesa é recebida como em casa.</span></li>
      </ul>
    </div>
  );
}

/* ---------- 3. O espaço: fotos em pilha ---------- */
function Espaco({ swiped }) {
  const [order, setOrder] = useState(() => ESPACO.map((_, i) => i));
  const [flung, setFlung] = useState(null);
  const next = () => {
    if (swiped()) return;
    setFlung(order[0]);
    setOrder((o) => [...o.slice(1), o[0]]);
  };
  const top = ESPACO[order[0]];
  const tilt = [0, -4, 3, -2];
  return (
    <div className="pg pg-centro">
      <Kicker id="espaco">O espaço</Kicker>
      <h2>Entre e sente-se.</h2>
      <div className="deck" onClick={next} role="button" tabIndex={0} aria-label="Ver a foto seguinte"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } }}>
        {ESPACO.map((it, idx) => {
          const pos = order.indexOf(idx);
          const z = ESPACO.length - pos;
          const anim = idx === flung && pos === ESPACO.length - 1
            ? { x: [0, 240, 0], rotate: [0, 16, tilt[pos]], y: [0, -20, pos * 7], scale: [1, 0.96, 1 - pos * 0.05], zIndex: [ESPACO.length + 1, ESPACO.length + 1, z] }
            : { x: 0, rotate: tilt[pos], y: pos * 7, scale: 1 - pos * 0.05, zIndex: z };
          return (
            <motion.figure key={idx} className="polaroid" animate={anim}
              transition={idx === flung && pos === ESPACO.length - 1 ? { duration: 0.75, times: [0, 0.45, 1], ease: EASE } : { type: 'spring', stiffness: 260, damping: 26 }}>
              {it.video
                ? <video src={it.src} poster={it.poster} muted loop autoPlay playsInline preload="metadata" aria-label="Vídeo da entrada do restaurante" />
                : <img src={it.src} alt={it.title} style={{ objectPosition: it.pos }} />}
              <figcaption>{it.tag}</figcaption>
            </motion.figure>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={order[0]} className="deck-cap" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
          <h3>{top.title}</h3><p>{top.text}</p>
        </motion.div>
      </AnimatePresence>
      <p className="hint">{order[0] + 1} de {ESPACO.length} · toque na foto para ver a seguinte</p>
    </div>
  );
}

/* ---------- 4. A noite ---------- */
const FOTO_NOITE = { natal: 'bacalhau', 'ano-novo': 'lombo' };
function Noite({ night, setNight }) {
  const e = EVENTS[night];
  return (
    <div className="pg">
      <Kicker id="noite">A noite</Kicker>
      <Noites id="noite" night={night} setNight={setNight} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={night} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35 }}>
          <figure className="foto-larga baixa"><img src={foto(FOTO_NOITE[night])} alt="" /></figure>
          <h2>{e.title}</h2>
          <p className="lead">{e.lead}</p>
          <dl className="factos">
            <div><dt>Data</dt><dd>{e.when.split(', ')[1]}</dd></div>
            <div><dt>Hora</dt><dd>A partir das 19h30</dd></div>
            <div><dt>Por pessoa</dt><dd>A indicar</dd></div>
          </dl>
          <p className="lead mais">Nas próximas folhas: os pratos, o que os acompanha e as sobremesas da noite.</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Detalhe de um prato (folha de papel que sobe) ---------- */
function PratoDet({ d, onClose }) {
  return (
    <AnimatePresence>
      {d && (
        <motion.div className="prato-det" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="prato-card" initial={{ y: 60, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} onClick={(e) => e.stopPropagation()}>
            <img src={foto(d.id)} alt={d.nome} />
            <div>
              <p className="kicker"><span>{GRUPOS.find((g) => g.id === d.grupo).titulo}</span></p>
              <h3>{d.nome}</h3>
              <p>{d.desc}</p>
              <button type="button" className="btn btn-ink" onClick={onClose}>Voltar</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- 5. Os pratos principais: pratos redondos ---------- */
function Pratos({ swiped }) {
  const [sel, setSel] = useState(null);
  const lista = PRATOS.filter((x) => x.grupo === 'pratos');
  return (
    <div className="pg">
      <Kicker id="pratos">Os pratos</Kicker>
      <h2>À mesa, os pratos da festa.</h2>
      <p className="lead">Toque num prato para o conhecer.</p>
      <div className="pratos">
        {lista.map((x, i) => (
          <motion.button key={x.id} type="button" className="prato" onClick={() => !swiped() && setSel(x)}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.07, type: 'spring', stiffness: 260, damping: 20 }}>
            <span className="prato-img"><img src={foto(x.id, true)} alt="" loading="lazy" /></span>
            <span className="prato-nome">{x.nome}</span>
          </motion.button>
        ))}
      </div>
      <PratoDet d={sel} onClose={() => setSel(null)} />
    </div>
  );
}

/* ---------- 6 e 7. Para acompanhar e Sobremesas: dois cartões de fotografia ---------- */
function Par({ id, titulo, lead }) {
  const lista = PRATOS.filter((x) => x.grupo === id);
  return (
    <div className="pg">
      <Kicker id={id}>{GRUPOS.find((g) => g.id === id).titulo}</Kicker>
      <h2>{titulo}</h2>
      <p className="lead">{lead}</p>
      <div className="par">
        {lista.map((x, i) => (
          <motion.figure key={x.id} className="postal" style={{ '--rot': `${i % 2 ? 2.2 : -2.2}deg` }}
            initial={{ opacity: 0, y: 30, rotate: i % 2 ? 6 : -6 }} animate={{ opacity: 1, y: 0, rotate: i % 2 ? 2.2 : -2.2 }}
            transition={{ delay: 0.15 + i * 0.15, type: 'spring', stiffness: 200, damping: 20 }}>
            <img src={foto(x.id)} alt={x.nome} loading="lazy" />
            <figcaption><b>{x.nome}</b><span>{x.desc}</span></figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  );
}

/* ---------- 8. A ementa completa, em papel ---------- */
function Ementa({ night }) {
  return (
    <div className="pg">
      <Kicker id="ementa">A ementa</Kicker>
      <h2>A ementa da {EVENTS[night].short === 'Natal' ? 'consoada' : 'passagem de ano'}.</h2>
      <div className="ementa">
        <p className="ementa-tit">ABT Restaurante · {EVENTS[night].title}</p>
        <p className="ementa-nota">A ementa final e o preço são indicados pelo restaurante.</p>
        {GRUPOS.map((g) => (
          <section key={g.id} className="ementa-grupo">
            <p className="ementa-sub">{g.titulo}</p>
            <ul>
              {PRATOS.filter((x) => x.grupo === g.id).map((x) => (
                <li key={x.id}><img src={foto(x.id, true)} alt="" loading="lazy" /><div><b>{x.nome}</b><span>{x.desc}</span></div></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ---------- 9. Onde estamos ---------- */
function Onde() {
  return (
    <div className="pg">
      <Kicker id="onde">Onde estamos</Kicker>
      <h2>No Bairro Azul, em Luanda.</h2>
      <a className="mapa" href={MAPA} target="_blank" rel="noopener" aria-label="Abrir a localização no mapa">
        <svg viewBox="0 0 320 190" aria-hidden="true">
          <rect width="320" height="190" fill="#F3E3C3" />
          <path d="M-10 128 C70 110 120 150 200 120 S300 80 340 96" className="rua larga" />
          <path d="M40 -10 L95 200 M210 -10 C190 60 230 120 205 200 M-10 50 L330 70 M120 -10 L150 200 M260 -10 L300 200" className="rua" />
          <path d="M0 160 C60 150 90 175 150 168" className="rua" />
          <rect x="22" y="80" width="46" height="30" rx="4" className="quarteirao" />
          <rect x="160" y="82" width="38" height="26" rx="4" className="quarteirao" />
          <rect x="236" y="20" width="52" height="34" rx="4" className="quarteirao" />
          <text x="236" y="150" className="mapa-zona">BAIRRO AZUL</text>
        </svg>
        <span className="pin"><i /><i /><img src="./kit/selo-cor.svg" alt="" /></span>
        <span className="mapa-abrir">Abrir no mapa</span>
      </a>
      <dl className="morada">
        <div><dt>Morada</dt><dd>{LOCAL.zona}<small>{LOCAL.ref}</small></dd></div>
        <div><dt>Horário</dt><dd>{HORARIO[0]}<small>{HORARIO[1]}</small></dd></div>
        <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${WA}`} target="_blank" rel="noopener">{WA_TXT}</a></dd></div>
      </dl>
    </div>
  );
}

/* ---------- Calendário ---------- */
// iPhone/Mac: ficheiro .ics (abre no Calendário); outros: Google Calendar. Hora proposta: 19h30 (Luanda, UTC+1), 4 horas.
const utc = (iso, plusH = 0) => new Date(new Date(iso).getTime() + plusH * 36e5).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
function addCalendario(e) {
  const titulo = `${e.title} no ABT Restaurante`;
  const local = `ABT Restaurante, ${LOCAL.zona} (${LOCAL.ref})`;
  const nota = `A partir das 19h30. Reservas pelo WhatsApp ${WA_TXT}.`;
  const ini = utc(e.at), fim = utc(e.at, 4);
  if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ABT Restaurante//Convite//PT', 'BEGIN:VEVENT',
      `UID:${ini}-abt-restaurante`, `DTSTAMP:${utc(new Date().toISOString())}`, `DTSTART:${ini}`, `DTEND:${fim}`,
      `SUMMARY:${titulo}`, `LOCATION:${local.replace(/,/g, '\\,')}`, `DESCRIPTION:${nota.replace(/,/g, '\\,')}`,
      'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', `DESCRIPTION:${titulo}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'abt-restaurante.ics' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } else {
    const q = new URLSearchParams({ action: 'TEMPLATE', text: titulo, dates: `${ini}/${fim}`, location: local, details: nota });
    window.open(`https://calendar.google.com/calendar/render?${q}`, '_blank', 'noopener');
  }
}

/* ---------- 10. Confirmar ---------- */
function Confirmar({ guest, night, setNight }) {
  const [people, setPeople] = useState(2);
  const [name, setName] = useState(guest);
  const [amigo, setAmigo] = useState('');
  const e = EVENTS[night];
  const reservar = (ev) => {
    ev.preventDefault();
    fogos();
    const text = `Olá! Gostaria de reservar mesa para a ${e.title} (${e.when}), para ${people} ${people === 1 ? 'pessoa' : 'pessoas'}. Nome: ${name.trim()}.`;
    window.open(wa(text), '_blank', 'noopener');
  };
  const passar = (ev) => {
    ev.preventDefault();
    const n = amigo.trim();
    const text = `${n ? `${n}, tens` : 'Tens'} um convite do ABT Restaurante para a ${e.title} (${e.when}). Abre aqui: ${inviteUrl(n)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return (
    <div className="pg">
      <Kicker id="confirmar">Confirmar</Kicker>
      <h2>Guardamos a sua mesa?</h2>
      <form className="rsvp" onSubmit={reservar} autoComplete="on">
        <Noites id="rsvp" night={night} setNight={setNight} />
        <div className="people">
          <span>Pessoas</span>
          <div className="stepper">
            <button type="button" onClick={() => setPeople((p) => Math.max(1, p - 1))} aria-label="Menos uma pessoa">−</button>
            <AnimatePresence mode="popLayout" initial={false}><motion.b key={people} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}>{people}</motion.b></AnimatePresence>
            <button type="button" onClick={() => setPeople((p) => Math.min(20, p + 1))} aria-label="Mais uma pessoa">+</button>
          </div>
        </div>
        <label>O seu nome<input value={name} onChange={(x) => setName(x.target.value)} autoComplete="name" maxLength={60} required /></label>
        <button className="btn btn-laranja" type="submit">Pedir a mesa pelo WhatsApp</button>
        <p className="nota">O pedido segue para o WhatsApp do restaurante ({WA_TXT}), que confirma a disponibilidade.</p>
        <button className="btn btn-cal" type="button" onClick={() => addCalendario(e)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></svg>
          Adicionar ao calendário
        </button>
      </form>
      <form className="passar" onSubmit={passar}>
        <p className="ementa-tit">Passe o convite</p>
        <div className="passar-row">
          <input value={amigo} onChange={(x) => setAmigo(x.target.value)} placeholder="Nome do convidado" maxLength={40} aria-label="Nome da pessoa a convidar" />
          <button className="btn btn-ink" type="submit">Enviar</button>
        </div>
      </form>
      <div className="assina">
        <img src="./kit/logo-horizontal-negativo.svg" alt="ABT Restaurante" />
        <p>Até já, à mesa.</p>
        <small>Esta página não usa cookies nem guarda dados pessoais. · Feito por ABT Studio</small>
      </div>
    </div>
  );
}

/* ---------- O livro ---------- */
// Virar a folha: a de cima roda pela lombada (esquerda) e revela a seguinte.
const TURN = {
  enter: (d) => (d > 0 ? { rotateY: 0, opacity: 0, scale: 0.97, zIndex: 1 } : { rotateY: -96, opacity: 1, scale: 1, zIndex: 3 }),
  center: { rotateY: 0, opacity: 1, scale: 1, zIndex: 2, transition: { duration: 0.75, ease: EASE } },
  exit: (d) => (d > 0
    ? { rotateY: -96, opacity: 1, zIndex: 3, transition: { duration: 0.75, ease: [0.45, 0, 0.2, 1] } }
    : { opacity: 0, scale: 0.97, zIndex: 1, transition: { duration: 0.5 } }),
};

function Livro({ guest, night, setNight, fechado }) {
  const reduce = useReducedMotion();
  const [[i, dir], setPage] = useState([0, 0]);
  const [moved, setMoved] = useState(false);
  const start = useRef(null);
  const lastSwipe = useRef(0);
  const swiped = useCallback(() => Date.now() - lastSwipe.current < 450, []);
  const scroller = useRef(null);

  const goTo = useCallback((n) => {
    setPage(([cur]) => {
      const t = Math.max(0, Math.min(PAGES.length - 1, n));
      if (t === cur) return [cur, 0];
      if (t > cur && t % 2 === 0) setTimeout(fogos, 500);   // um espectáculo de fogos a cada duas folhas
      return [t, t > cur ? 1 : -1];
    });
    setMoved(true);
  }, []);

  useEffect(() => {
    const k = (e) => {
      if (fechado || e.target.closest?.('input,textarea')) return;
      if (e.key === 'ArrowRight') goTo(i + 1);
      if (e.key === 'ArrowLeft') goTo(i - 1);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [i, goTo, fechado]);

  const down = (e) => { if (!e.target.closest('input,textarea')) start.current = { x: e.clientX, y: e.clientY }; };
  const up = (e) => {
    const s = start.current; start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      lastSwipe.current = Date.now();
      goTo(i + (dx < 0 ? 1 : -1));
    }
  };

  const page = PAGES[i][0];
  const props = { guest, night, setNight, swiped };
  const body = {
    capa: <Capa {...props} />, casa: <Casa />, espaco: <Espaco {...props} />, noite: <Noite {...props} />,
    pratos: <Pratos {...props} />,
    acompanhar: <Par id="acompanhar" titulo="O que vai ao lado." lead="Para pôr ao centro e servir à vontade." />,
    doces: <Par id="doces" titulo="E para adoçar a noite." lead="Os doces que fecham a ceia." />,
    ementa: <Ementa {...props} />, onde: <Onde />, confirmar: <Confirmar {...props} />,
  }[page];

  return (
    <>
      <div className={`livro${fechado ? ' fechado' : ''}`} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { start.current = null; }}>
        <div className="folhas-sob" aria-hidden="true"><i /><i /></div>
        <AnimatePresence initial={false} custom={dir}>
          <motion.article key={i} className={`folha folha-${page}`} custom={dir} variants={reduce ? undefined : TURN}
            initial="enter" animate="center" exit="exit" aria-label={`${PAGES[i][1]}, folha ${i + 1} de ${PAGES.length}`}>
            <div className="prog" aria-hidden="true">
              {PAGES.map(([id], n) => <i key={id} className={n <= i ? 'on' : ''} />)}
            </div>
            <span className="po-ouro" aria-hidden="true" />
            {night === 'natal' ? <Ramo corner="tr" seed={7 + i} /> : <Brinde />}
            <div className="folha-in" ref={scroller}>{body}</div>
            <span className="sombra" aria-hidden="true" />
          </motion.article>
        </AnimatePresence>
      </div>
      <motion.nav className="ctrl" aria-label="Folhas do convite" initial={false} animate={{ opacity: fechado ? 0 : 1, y: fechado ? 20 : 0 }} style={{ pointerEvents: fechado ? 'none' : 'auto' }}>
        <button type="button" className="ctrl-prev" onClick={() => goTo(i - 1)} disabled={i === 0} aria-label="Folha anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="ctrl-mid">
          <b>{PAGES[i][1]}</b>
          {!moved && i === 0
            ? <span className="dica"><i className="dica-mao" aria-hidden="true" />Deslize para folhear</span>
            : <span>{i + 1} de {PAGES.length}</span>}
        </div>
        {i < PAGES.length - 1 ? (
          <button type="button" className="ctrl-next" onClick={() => goTo(i + 1)}>
            {i === 0 ? 'Abrir' : 'Continuar'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        ) : (
          <button type="button" className="ctrl-next" onClick={() => goTo(0)}>Ao início</button>
        )}
      </motion.nav>
    </>
  );
}

/* ---------- Página ---------- */
function Convite() {
  const reduce = useReducedMotion();
  const guest = useMemo(guestFromUrl, []);
  const [aberto, setAberto] = useState(() => { try { return !!reduce || !!sessionStorage.getItem('abt-env'); } catch { return !!reduce; } });
  const [night, setNight] = useState(themeNow);
  const abrir = useCallback(() => {
    setAberto(true);
    try { sessionStorage.setItem('abt-env', '1'); } catch { /* sem armazenamento */ }
    setTimeout(fogos, 900);
  }, []);

  return (
    <div className={`palco noite-${night}`}>
      <div className="ceu" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img key={night} src={`./festas/${EVENTS[night].ceu}.webp`} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} />
        </AnimatePresence>
      </div>
      <FestaFX key={night} bolas={night === 'natal'} />
      <Livro guest={guest} night={night} setNight={setNight} fechado={!aberto} />
      <AnimatePresence>
        {!aberto && <Envelope key="env" guest={guest} onOpen={abrir} night={night} />}
      </AnimatePresence>
      {night === 'natal' ? <Neve key="neve" /> : <Confetes key="confetes" />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Convite />);
