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

// Todas com foto. house: prato da cozinha do ABT; os outros são tradições das festas (fotos dadas pelo cliente).
// feature: cartão grande no topo da lista.
const c = (id) => `./cardapio/${id}-m.webp`;
export const COMIDAS = {
  natal: [
    { name: 'Bacalhau da consoada', text: 'Lombos de bacalhau com azeite e alho, o prato da noite de 24 em muitas casas angolanas.', photo: c('bacalhau-consoada'), feature: true },
    { name: 'Peru assado', text: 'Assado inteiro, dourado no forno, para partilhar ao centro da mesa.', photo: c('peru-assado') },
    { name: 'Bacalhau com natas', text: 'Bacalhau desfiado com batata e natas, gratinado no forno.', photo: c('bacalhau-natas'), pos: '50% 62%' },
    { name: 'Saltitão', text: 'A salada das festas, fresca e cremosa, que não falta na mesa.', photo: c('saltitao') },
    { name: 'Muamba de galinha', text: 'Galinha estufada devagar no molho de óleo de palma, com funge, kizaca e jindungo.', photo: './menu/muamba-galinha.webp', house: true },
    { name: 'Calulu de peixe', text: 'Posta de peixe com quiabo, tomate e folhas num caldo de óleo de palma.', photo: './menu/calulu-peixe.webp', house: true },
    { name: 'Bolo-rei', text: 'Com frutas cristalizadas e frutos secos, para acabar a consoada.', photo: c('bolo-rei') },
  ],
  'ano-novo': [
    { name: 'Peixe grelhado na brasa', text: 'Peixe inteiro na brasa, com feijão de óleo de palma, banana-pão e mandioca.', photo: c('peixe-grelhado'), house: true, feature: true },
    { name: 'Kizaca com funge', text: 'Folha de mandioca com carne e funge, como em casa.', photo: c('kizaca-funge'), house: true },
    { name: 'Carne salteada', text: 'Tiras de carne com pimento e cebola, arroz e batata frita.', photo: c('carne-salteada'), house: true },
    { name: 'Saltitão', text: 'A salada das festas, também na mesa da última noite do ano.', photo: c('saltitao') },
    { name: 'Bolo-rei', text: 'Uma fatia depois da meia-noite, para começar 2027 com doce.', photo: c('bolo-rei') },
  ],
};
