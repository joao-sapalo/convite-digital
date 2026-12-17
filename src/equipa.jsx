// Página da equipa (uso interno nas visitas aos restaurantes): cria o link personalizado do convite,
// com QR code para o cliente apontar a câmara, e botões para copiar, enviar pelo WhatsApp e abrir.
// Não guarda nada: o nome só existe no link.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import './equipa.css';

const BASE = 'https://convite.africabuildstech.ao/';
const NOITES = { natal: 'Véspera de Natal · 24 dez', 'ano-novo': 'Passagem de Ano · 31 dez' };

function Equipa() {
  const [nome, setNome] = useState('');
  const [noite, setNoite] = useState('natal');
  const [copiado, setCopiado] = useState(false);
  const cv = useRef();
  const limpo = nome.replace(/[<>]/g, '').trim().slice(0, 40);
  const link = useMemo(() => {
    const q = new URLSearchParams();
    if (limpo) q.set('para', limpo);
    q.set('noite', noite);
    return `${BASE}?${q}`;
  }, [limpo, noite]);

  useEffect(() => {
    QRCode.toCanvas(cv.current, link, { width: 320, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#2A0A0D', light: '#FFF6E4' } });
  }, [link]);

  const copiar = async () => {
    try { await navigator.clipboard.writeText(link); } catch { /* sem permissão: o link fica visível para copiar à mão */ }
    setCopiado(true); setTimeout(() => setCopiado(false), 1800);
  };
  const texto = `${limpo ? `${limpo}, tem` : 'Tem'} um convite do ABT Restaurante para a ${NOITES[noite].split(' · ')[0]}. Abra o envelope aqui: ${link}`;
  const descarregar = () => {
    const a = Object.assign(document.createElement('a'), { href: cv.current.toDataURL('image/png'), download: `convite-${(limpo || 'abt').toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-${noite}.png` });
    a.click();
  };

  return (
    <main className={`eq noite-${noite}`}>
      <header>
        <img src="./kit/selo-cor.svg" alt="" />
        <div><p>Uso interno · ABT Studio</p><h1>Criar um convite</h1></div>
      </header>
      <section className="eq-form">
        <label>Nome do convidado
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Maria" maxLength={40} autoComplete="off" />
        </label>
        <div className="eq-seg" role="radiogroup" aria-label="Noite">
          {Object.entries(NOITES).map(([k, v]) => (
            <button key={k} type="button" role="radio" aria-checked={noite === k} className={noite === k ? 'on' : ''} onClick={() => setNoite(k)}>{v}</button>
          ))}
        </div>
      </section>
      <section className="eq-qr">
        <canvas ref={cv} aria-label="QR code do convite" />
        <p>Peça ao cliente para apontar a câmara do telemóvel.</p>
      </section>
      <section className="eq-link">
        <code>{link}</code>
        <div className="eq-acoes">
          <button type="button" onClick={copiar}>{copiado ? 'Copiado ✓' : 'Copiar link'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener">Enviar pelo WhatsApp</a>
          <a href={link} target="_blank" rel="noopener">Abrir o convite</a>
          <button type="button" onClick={descarregar}>Descarregar QR</button>
        </div>
      </section>
      <p className="eq-nota">Esta página não guarda nomes nem dados: o nome só existe no link criado.</p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<Equipa />);
