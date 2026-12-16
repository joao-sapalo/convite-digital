// Tema e comidas típicas das duas festas. As tradições são gerais (a ementa do ABT Restaurante para cada noite
// ainda não foi indicada); só os pratos com foto são da cozinha da casa. Textos a rever por um falante angolano.

export const THEMES = {
  natal: {
    tab: 'Natal', title: 'Um Natal\nà mesa connosco.',
    sub: 'Na véspera de Natal, a consoada é servida à angolana, com a família toda à mesa.',
    intro: 'Feliz Natal',
  },
  'ano-novo': {
    tab: 'Ano Novo', title: 'Entre em 2027\nà nossa mesa.',
    sub: 'Na Passagem de Ano, jantamos juntos, brindamos à meia-noite e o ano novo começa à mesa.',
    intro: 'Feliz Ano Novo',
  },
};

// photo: prato da casa (foto real); icon: tradição ilustrada
export const COMIDAS = {
  natal: [
    { name: 'Bacalhau da consoada', text: 'Cozido com batata, couve e ovo, regado com azeite. Não falta na noite de 24.', icon: 'peixe' },
    { name: 'Cabrito assado', text: 'Assado devagar, com alho e ervas, para partilhar ao centro da mesa.', icon: 'assado' },
    { name: 'Muamba de galinha', text: 'Galinha estufada devagar no molho de óleo de palma, com funge, kizaca e jindungo.', photo: './menu/muamba-galinha.webp', house: true },
    { name: 'Calulu de peixe', text: 'Posta de peixe com quiabo, tomate e folhas num caldo de óleo de palma.', photo: './menu/calulu-peixe.webp', house: true },
    { name: 'Rabanadas', text: 'Pão embebido em leite, frito e passado por açúcar e canela.', icon: 'rabanada' },
    { name: 'Bolo-rei', text: 'Com frutas cristalizadas e frutos secos, para acabar a consoada.', icon: 'bolo' },
  ],
  'ano-novo': [
    { name: 'Peixe grelhado na brasa', text: 'Peixe inteiro na brasa, com feijão de óleo de palma, banana-pão e mandioca.', photo: './cardapio/peixe-grelhado-m.webp', house: true },
    { name: 'Kizaca com funge', text: 'Folha de mandioca com carne e funge, como em casa.', photo: './cardapio/kizaca-funge-m.webp', house: true },
    { name: 'Carne salteada', text: 'Tiras de carne com pimento e cebola, arroz e batata frita.', photo: './cardapio/carne-salteada-m.webp', house: true },
    { name: 'Grelhados para a noite', wide: true, text: 'Frango e carnes na brasa para petiscar até à meia-noite.', icon: 'grelha' },
    { name: 'As 12 passas', text: 'Uma passa por cada badalada da meia-noite, com um desejo para cada mês.', icon: 'passas' },
    { name: 'O brinde', text: 'Copos no ar à meia-noite para receber 2027.', icon: 'brinde' },
  ],
};

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1 };
export const ICONS = {
  peixe: <><path {...P} d="M8 32c8-12 28-14 40-2l8-8v20l-8-8C36 46 16 44 8 32z" /><circle {...P} cx="18" cy="30" r="1.6" /><path {...P} d="M28 26v12M35 25v14" /></>,
  assado: <><path {...P} d="M10 40h44M14 40c0-14 10-22 20-22s18 8 18 22" /><path {...P} d="M44 22l8-10M50 12l4 4" /><path {...P} d="M22 32c3-3 7-5 12-5" /></>,
  rabanada: <><rect {...P} x="10" y="22" width="26" height="22" rx="8" transform="rotate(-8 23 33)" /><rect {...P} x="28" y="20" width="26" height="22" rx="8" transform="rotate(10 41 31)" /><path {...P} d="M18 14l1 3M26 10l1 3M44 12l-1 3" /></>,
  bolo: <><ellipse {...P} cx="32" cy="38" rx="22" ry="8" /><path {...P} d="M10 38v-6c0-4 10-8 22-8s22 4 22 8v6" /><ellipse {...P} cx="32" cy="31" rx="7" ry="2.5" /><circle {...P} cx="20" cy="28" r="2" /><circle {...P} cx="44" cy="28" r="2" /><circle {...P} cx="38" cy="25" r="1.6" /></>,
  grelha: <><path {...P} d="M10 30h44M14 30l4 18h28l4-18" /><path {...P} d="M18 24c2-4-2-6 0-10M32 24c2-4-2-6 0-10M46 24c2-4-2-6 0-10" /><path {...P} d="M22 30v18M32 30v18M42 30v18" /></>,
  passas: <><path {...P} d="M32 10c0 4 2 6 6 6" /><circle {...P} cx="26" cy="22" r="5" /><circle {...P} cx="38" cy="22" r="5" /><circle {...P} cx="20" cy="32" r="5" /><circle {...P} cx="32" cy="32" r="5" /><circle {...P} cx="44" cy="32" r="5" /><circle {...P} cx="26" cy="42" r="5" /><circle {...P} cx="38" cy="42" r="5" /><circle {...P} cx="32" cy="51" r="5" /></>,
  brinde: <><path {...P} d="M16 14h12l-2 16a4 4 0 01-8 0zM22 34v14M17 48h10" transform="rotate(-12 22 30)" /><path {...P} d="M36 14h12l-2 16a4 4 0 01-8 0zM42 34v14M37 48h10" transform="rotate(12 42 30)" /><path {...P} d="M32 6v4M26 8l2 3M38 8l-2 3" /></>,
};
