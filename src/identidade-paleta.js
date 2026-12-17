// Paleta oficial do ABT Restaurante. Fonte única para o manual da marca (identidade.html) e para os ficheiros
// de descarga (tools/identidade-kit.mjs: paleta.css e paleta.json).
// As cores principais são as do logótipo; as outras saem delas ou das peças já feitas (site, convite, app).

export const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => toHex(hexRgb(a).map((v, i) => v + (hexRgb(b)[i] - v) * t));

/** CMYK aproximado (conversão simples, sem perfil de cor): confirmar sempre com a gráfica antes de imprimir. */
export function cmyk(h) {
  const [r, g, b] = hexRgb(h).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k >= 1) return [0, 0, 0, 100];
  return [r, g, b].map((v) => Math.round(((1 - v - k) / (1 - k)) * 100)).concat(Math.round(k * 100));
}
const lum = (h) => {
  const c = hexRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
/** Contraste WCAG entre duas cores (1 a 21). 4,5 = texto normal (AA); 3 = texto grande e ícones. */
export const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

export const LARANJA = '#F7801E', PRETO = '#171717', CREME = '#FFF3DC', BRANCO = '#FFFFFF';

export const GRUPOS = [
  {
    id: 'principais', titulo: 'Cores principais', texto: 'As cores do logótipo. Estão em todas as peças: o laranja chama o olhar, o preto e o creme dão a calma à volta.',
    cores: [
      { id: 'laranja', nome: 'Laranja ABT', hex: LARANJA, uso: 'O selo, botões e destaques. Nunca em texto pequeno.' },
      { id: 'preto', nome: 'Preto carvão', hex: PRETO, uso: 'Textos, fundos escuros e a letra sobre o laranja.' },
      { id: 'creme', nome: 'Creme', hex: CREME, uso: 'O fundo claro da casa: site, ementas, papelaria.' },
      { id: 'branco', nome: 'Branco', hex: BRANCO, uso: 'Os anéis, as letras e os talheres do selo; cartões.' },
    ],
  },
  {
    id: 'laranjas', titulo: 'Escala do laranja', texto: 'Tons claros para fundos e estados; tons escuros para texto e linhas a laranja que se leiam bem sobre creme.',
    cores: [
      [50, 0.92, BRANCO], [100, 0.82, BRANCO], [200, 0.64, BRANCO], [300, 0.42, BRANCO], [400, 0.2, BRANCO],
      [500, 0, BRANCO], [600, 0.16, '#000000'], [700, 0.34, '#000000'], [800, 0.52, '#000000'], [900, 0.68, '#000000'],
    ].map(([n, t, alvo]) => ({ id: `laranja-${n}`, nome: `Laranja ${n}`, hex: t ? mix(LARANJA, alvo, t) : LARANJA, uso: n === 500 ? 'O laranja do logótipo' : n >= 700 ? 'Texto e ícones a laranja sobre creme' : n <= 100 ? 'Fundos suaves, etiquetas' : '' })),
  },
  {
    id: 'neutros', titulo: 'Neutros', texto: 'Para texto secundário, linhas e superfícies. Quentes, para combinar com o creme.',
    cores: [
      { id: 'grafite', nome: 'Grafite', hex: '#4A4540', uso: 'Contornos e botões secundários sobre preto.' },
      { id: 'pedra', nome: 'Pedra', hex: '#5B534C', uso: 'Legendas e texto secundário sobre creme.' },
      { id: 'areia', nome: 'Areia', hex: '#D8CFC0', uso: 'Texto secundário sobre preto.' },
      { id: 'linho', nome: 'Linho', hex: '#F0E6D2', uso: 'Linhas finas e separadores sobre branco.' },
    ],
  },
  {
    id: 'estados', titulo: 'Estados (site e app de gestão)', texto: 'Só para mensagens do sistema: pedido confirmado, aviso, erro. Nunca como cor de marca.',
    cores: [
      { id: 'sucesso', nome: 'Verde mesa', hex: '#1F7A4D', uso: 'Confirmado, pago, pronto.' },
      { id: 'aviso', nome: 'Âmbar', hex: '#A86A00', uso: 'Atenção: stock baixo, conta aberta.' },
      { id: 'erro', nome: 'Vermelho alerta', hex: '#B42318', uso: 'Erro, esgotado, cancelado.' },
      { id: 'info', nome: 'Azul informação', hex: '#2456A6', uso: 'Informação neutra, ajuda.' },
    ],
  },
  {
    id: 'natal', titulo: 'Festas: Véspera de Natal', texto: 'Só nas peças da época (convite, redes, montra). O selo laranja não muda de cor.',
    cores: [
      { id: 'natal-vermelho', nome: 'Vermelho festa', hex: '#8E1119', uso: 'Fundo do convite de Natal.' },
      { id: 'natal-vinho', nome: 'Vinho', hex: '#4A060C', uso: 'Sombras e fundos profundos.' },
      { id: 'natal-ouro', nome: 'Ouro', hex: '#E2B866', uso: 'Molduras, títulos e o lacre.' },
      { id: 'natal-ouro-claro', nome: 'Ouro claro', hex: '#F7DFA0', uso: 'Brilhos e texto sobre vermelho.' },
      { id: 'natal-pinho', nome: 'Pinho', hex: '#183A28', uso: 'O envelope e os ramos.' },
    ],
  },
  {
    id: 'ano-novo', titulo: 'Festas: Passagem de Ano', texto: 'Azul-noite, champanhe e prata para a noite de 31.',
    cores: [
      { id: 'ano-azul', nome: 'Azul-noite', hex: '#16224A', uso: 'Fundo do convite de Ano Novo.' },
      { id: 'ano-noite', nome: 'Noite funda', hex: '#060A1A', uso: 'Sombras e céu.' },
      { id: 'ano-champanhe', nome: 'Champanhe', hex: '#F3D58E', uso: 'A aba do envelope, as taças.' },
      { id: 'ano-prata', nome: 'Prata', hex: '#C9D1E3', uso: 'Molduras e confetes.' },
    ],
  },
];

export const TODAS = GRUPOS.flatMap((g) => g.cores);
