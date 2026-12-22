// Plano de recorte: raças de Heróis de Arton (pp. 8–15) e poderes de raça (pp. 84–91).
const D = (m, extra = {}) => ({ t: 'desc', m, ...extra });
const A = (m, extra = {}) => ({ t: 'atr', m, ...extra });
const X = (m) => ({ t: 'x', m });
const L = (m = 'Longevidade.') => ({ t: 'lon', m });
const V = (m = 'Devoção.') => ({ t: 'dev', m });

const presentes = ['Afinidade Elemental', 'Encantar Objetos', 'Enfeitiçar', 'Invisibilidade', 'Língua da Natureza', 'Maldição', 'Mais Lá do que Aqui', 'Metamorfose Animal', 'Sonhos Proféticos', 'Velocidade do Pensamento', 'Visão Feérica', 'Voo'];

export const racasHerois = [
  {
    id: 'duende', nome: 'Duende', fonte: 'herois', pagina: 8, tamanho: 'à escolha (Minúsculo, Pequeno, Médio ou Grande)', deslocamento: '6m ou 9m (conforme o tamanho)', tipo: 'espírito', longevidade: 'x5',
    atributosTexto: 'Escolha dois atributos diferentes. Você recebe +1 em cada atributo escolhido (Passo 3: Dons; se for animal, +1 em um atributo pela natureza).',
    segs: [{ livro: 'herois', de: 8, ate: 11 }],
    remover: ['Quem não quer ser um ovo com pernas e braços?\n'],
    cortes: [
      D('Duende\n'), D('Habilidades de Raça\n'),
      { t: 'hab', nome: 'Natureza', m: 'Passo 1: Natureza\n' },
      { t: 'hab', nome: 'Tamanho', m: 'Passo 2: Tamanho\n' },
      { t: 'hab', nome: 'Sonhos Malucos', m: 'Sonhos Malucos\n' },
      { t: 'hab', nome: 'Dons', m: 'Passo 3: Dons\n' },
      { t: 'hab', nome: 'Presentes de Magia e de Caos', m: 'Passo 4: Presentes de Magia e de Caos\n' },
      ...presentes.map((n, i) => ({ t: 'poder', nome: n, m: `${i + 1}) ${n}.`, racas: 'Duende', opcaoDe: 'duende' })),
      { t: 'hab', nome: 'Limitações', m: 'Passo 5: Limitações\n' },
      'Aversão a Ferro', 'Aversão a Sinos', 'Tabu', L(), V(),
      { t: 'anexo', alvo: 'tabu', titulo: 'Tabus de Duendes', m: 'Tabus de Duendes\n' },
    ],
  },
  {
    id: 'eiradaan', nome: 'Eiradaan', fonte: 'herois', pagina: 12, tamanho: 'Médio', deslocamento: '9m', tipo: 'espírito', longevidade: 'x5',
    segs: [{ livro: 'herois', de: 12, ate: 12 }],
    remover: ['Todo eiradaan convive com a tragédia em seu passado\n'],
    cortes: [D('Eiradaan\n'), A('Habilidades de Raça\n'), 'Essência Feérica', 'Magia Instintiva', 'Sentidos Místicos', 'Canção da Melancolia', L(), V()],
  },
  {
    id: 'galokk', nome: 'Galokk', fonte: 'herois', pagina: 13, tamanho: 'Grande', deslocamento: '9m', tipo: 'humanoide (gigante)', longevidade: 'humano',
    segs: [{ livro: 'herois', de: 13, ate: 13 }],
    remover: ['Kelandra Elmheart. Uma galokk com papel decisivo\nna história de Arton\n'],
    cortes: [D('Galokk\n'), A('Habilidades de Raça\n'), 'Força dos Titãs', 'Meio-Gigante', 'Infância entre os Pequenos', L(), V()],
  },
  {
    id: 'meio-elfo', nome: 'Meio-Elfo', fonte: 'herois', pagina: 14, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'x2',
    segs: [{ livro: 'herois', de: 14, ate: 14 }],
    remover: ['Loriane, a Estrela. Uma meia-elfa que conquistou Valkaria\n'],
    cortes: [D('Meio-Elfo\n'), A('Habilidades de Raça\n'), 'Ambição Herdada', 'Entre Dois Mundos', 'Sangue Élfico', L(), V()],
  },
  {
    id: 'satiro', nome: 'Sátiro', fonte: 'herois', pagina: 15, tamanho: 'Médio', deslocamento: '12m', tipo: 'espírito', longevidade: 'x5',
    segs: [{ livro: 'herois', de: 15, ate: 15 }],
    remover: ['Quando um sátiro está por perto, ninguém fica entediado!\n'],
    cortes: [D('Sátiro\n'), A('Habilidades de Raça\n'), 'Festeiro Feérico', 'Instrumentista Mágico', 'Marrada', 'Pernas Caprinas', L(), V()],
  },
];

// Poderes de raça (Heróis pp. 84–91): [nome, texto da linha de raças como no livro]
export const poderesRaca = [
  ['Ajudante Nato', 'Qareen'], ['Amo', 'Qareen'], ['Arma Amada', 'Anão, Hobgoblin'], ['Arma Natural Aprimorada', 'Várias'],
  ['Arma Natural Hábil', 'Várias'], ['Arquearia Élfica', 'Elfo'], ['Arsenal de Lisandra', 'Dahllan'],
  ['Asas de Aço', 'Harpia, Kallyanach, Pteros, Suraggel'], ['Asas Extraplanares', 'Suraggel'], ['Atração pela Pólvora', 'Anão, Goblin, Hobgoblin, Kliren'],
  ['Camuflagem Mimética', 'Sereia/Tritão, Trog'], ['Canto da Sereia', 'Sereia/Tritão'], ['Cascos Poderosos', 'Centauro, Minotauro, Sátiro'],
  ['Chassi Gracioso', 'Golem'], ['Citadino', 'Humano, Hynne, Kliren, Meio-Elfo'], ['Comandar Aprimorado', 'Humano'], ['Conforto do Aço', 'Anão'],
  ['Constrição Atroz', 'Dahllan'], ['Coração de Pedra', 'Anão, Medusa'], ['Coro Sibilante', 'Medusa'], ['Crescimento Feérico', 'Duende, Sílfide'],
  ['Criança da Luz', 'Suraggel (Aggelus)'], ['Criança das Trevas', 'Suraggel (Sulfure)'], ['Devoção Iluminada', 'Várias'],
  ['Duas Cabeças', 'Gnoll, Kaijin, Lefou, Orc, Trog'], ['Dupla Conjuração', 'Gnoll, Kaijin, Lefou, Orc, Trog'], ['Dupla Inteligência', 'Gnoll, Kaijin, Lefou, Orc, Trog'],
  ['Dupla Prontidão', 'Gnoll, Kaijin, Lefou, Orc, Trog'], ['Duro Como Aço', 'Anão'], ['Entre as Pernas', 'Goblin, Hynne, Kobolds'], ['Escapada Criativa', 'Goblin, Meio-Elfo'],
  ['Esgrima Élfica', 'Elfo'], ['Estilo Clássico', 'Humano'], ['Estirpe Arcana', 'Elfo, Eiradaan, Nagah (fêmea)'], ['Exaltação do Rejeitado', 'Kaijin, Lefou'],
  ['Explosão Óssea', 'Osteon'], ['Falatório Criativo', 'Goblin'], ['Familiar de <Elemento>', 'Qareen da Água, Ar, Fogo ou Terra'], ['Familiar de Luz', 'Aggelus, Qareen da Luz'],
  ['Familiar de Trevas', 'Sulfure, Qareen das Trevas'], ['Faro Aprimorado', 'Minotauro, Moreau do Lobo'], ['Fragrância de Rosas', 'Dahllan, Duende'],
  ['Fúria ATERRORIZANTE', 'Galokk, Ogro', 'Fúria Aterrorizante'], ['Fúria Natural', 'Várias'], ['Gavinhas', 'Dahllan'], ['Ginete de Javali', 'Anão'],
  ['Glamour', 'Duende, Eiradaan, Sílfide'], ['Glamour Maior', 'Duende, Eiradaan, Sílfide'], ['Golpe dos Titãs', 'Galokk'], ['Golpe no Joelho', 'Goblin, Hynne, Kobolds'],
  ['Grande Marca de Wynna', 'Qareen'], ['Herança Erudita', 'Eiradaan, Elfo, Kallyanach'], ['Lógica Gnômica', 'Kliren'], ['Magia Ofídica', 'Medusa, Moreau da Serpente, Nagah'],
  ['Manipulação Esquelética', 'Osteon'], ['Marrada Poderosa', 'Minotauro, Sátiro'], ['Meditação Mística', 'Eiradaan, Elfo'], ['Olhar Petrificante', 'Medusa'],
  ['Ossos Afiados', 'Osteon'], ['Pirata Oceânico', 'Sereia/Tritão'], ['Programação de Combate', 'Golem'], ['Programação Holística', 'Golem'],
  ['Protetor Eterno', 'Minotauro'], ['Protetor Táurico', 'Minotauro'], ['Quadridestria', 'Kaijin, Lefou, Nagah, Orc, Trog'], ['Quatro Braços', 'Kaijin, Lefou, Nagah, Orc, Trog'],
  ['Saliva Corrosiva', 'Trog'], ['Sangue Mágico', 'Eiradaan, Qareen, Sílfide'], ['Saraivada Florestal', 'Dahllan'], ['Soco Foguete', 'Golem'],
  ['Valentia Nata', 'Hynne'], ['Tradição de Ayrelynn', 'Anão'], ['Tradição Perdida', 'Várias'], ['Tradição Perdida Aprimorada', 'Várias'],
  ['Veneno Aprimorado', 'Medusa'], ['Vigilância Élfica', 'Elfo, Meio-Elfo, Naidora'], ['Vitalidade das Fadas', 'Dahllan, Duende, Sátiro, Sílfide'],
];

export const poderesRacaPlano = {
  segs: [{ livro: 'herois', de: 84, ate: 91 }],
  remover: ['Jovem Maquius, se escolher Quatro Braços você poderá fazer mais ataques!\n'],
  // Tabela 1-22 (p. 85) fica entre Atração pela Pólvora e Camuflagem Mimética; o quadro do javali (p. 89) vai para Ginete de Javali
  extras: { antes: { 'Camuflagem Mimética': X('Raça\nAnão Centauro Dahllan') }, anexoDepois: { 'Magia Ofídica': { alvo: 'ginete-de-javali', titulo: 'Novo Parceiro: Javali Doherita', m: 'Novo Parceiro: Javali Doherita\n' } } },
};
