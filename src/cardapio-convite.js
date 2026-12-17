// Pratos do convite, com as fotos dadas pelo cliente (pasta cardapio-convite → public/cardapio-convite).
// Nomes como o cliente os deu. Descrições curtas, a confirmar pelo restaurante. Sem preços.
export const GRUPOS = [
  { id: 'pratos', titulo: 'Pratos principais' },
  { id: 'acompanhar', titulo: 'Para acompanhar' },
  { id: 'doces', titulo: 'Sobremesas' },
];

export const PRATOS = [
  { id: 'bacalhau', grupo: 'pratos', nome: 'Bacalhau', desc: 'Lombos de bacalhau no forno, com limão e ervas. O prato da consoada.' },
  { id: 'peru', grupo: 'pratos', nome: 'Peru assado', desc: 'Dourado no forno e servido inteiro, ao centro da mesa.' },
  { id: 'cozido', grupo: 'pratos', nome: 'Cozido', desc: 'Para partilhar, como manda a tradição das festas.' },
  { id: 'lombo', grupo: 'pratos', nome: 'Lombo de porco grelhado', desc: 'Fatiado na hora, com batata assada e alecrim.' },
  { id: 'lasanha', grupo: 'pratos', nome: 'Lasanha de carne', desc: 'Camadas de massa, molho de carne e queijo gratinado.' },
  { id: 'arroz-grega', grupo: 'acompanhar', nome: 'Arroz à grega', desc: 'Arroz colorido, com legumes e passas.' },
  { id: 'saltitao', grupo: 'acompanhar', nome: 'Saltitão', desc: 'Fresco e leve, para acompanhar os pratos da noite.' },
  { id: 'bolo-rei', grupo: 'doces', nome: 'Bolo-rei', desc: 'O bolo da festa, com frutas cristalizadas e frutos secos.' },
  { id: 'pave', grupo: 'doces', nome: 'Pavê de chocolate', desc: 'Camadas de creme e bolacha, cobertura de chocolate e morangos.' },
];

export const foto = (id, prato = false) => `./cardapio-convite/${id}${prato ? '-p' : ''}.webp`;
