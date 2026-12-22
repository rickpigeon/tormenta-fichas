// Plano de recorte: raças do Livro Básico (pp. 18–31) e heranças de suraggel (Deuses pp. 36–37).
const D = (m, extra = {}) => ({ t: 'desc', m, ...extra });
const A = (m, extra = {}) => ({ t: 'atr', m, ...extra });
const X = (m) => ({ t: 'x', m });

export const racasLB = [
  {
    id: 'humano', nome: 'Humano', fonte: 'lb', pagina: 19, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 19, ate: 19 }],
    remover: ['Vallen e Drikka. Humanos são os escolhidos\ndos deuses\n'],
    cortes: [D('Humano\n'), A('Habilidades de Raça'), 'Versátil'],
  },
  {
    id: 'anao', nome: 'Anão', fonte: 'lb', pagina: 20, tamanho: 'Médio', deslocamento: '6m', tipo: 'humanoide', longevidade: 'x2',
    segs: [{ livro: 'lb', de: 20, ate: 20 }],
    remover: ['Golinda e Ingram. Nem todo anão segue tradições\n'],
    cortes: [D('Anão\n'), A('Habilidades de Raça'), 'Conhecimento das Rochas', 'Devagar e Sempre', 'Duro como Pedra', 'Tradição de Heredrimm'],
  },
  {
    id: 'dahllan', nome: 'Dahllan', fonte: 'lb', pagina: 21, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'x5',
    segs: [{ livro: 'lb', de: 21, ate: 21 }],
    remover: ['Lisandra. As meias-dríades\ncomeçam a explorar Arton\n'],
    cortes: [D('Dahllan\n'), A('Habilidades de Raça'), 'Amiga das Plantas', 'Armadura de Allihanna', 'Empatia Selvagem'],
  },
  {
    id: 'elfo', nome: 'Elfo', fonte: 'lb', pagina: 22, tamanho: 'Médio', deslocamento: '12m', tipo: 'humanoide', longevidade: 'x5',
    segs: [{ livro: 'lb', de: 22, ate: 22 }],
    remover: ['Gwen e Fren. Os elfos tentam superar um passado arrogante\ne trágico\n'],
    cortes: [D('Elfo\n'), A('Habilidades de Raça'), 'Graça de Glórienn', 'Sangue Mágico', 'Sentidos Élficos'],
  },
  {
    id: 'goblin', nome: 'Goblin', fonte: 'lb', pagina: 23, tamanho: 'Pequeno', deslocamento: '9m', tipo: 'humanoide', longevidade: 'x0.7',
    segs: [{ livro: 'lb', de: 23, ate: 23 }],
    remover: ['Dok e Gradda. Engenhosos\ne astutos, mas a seu próprio modo\n'],
    cortes: [D('Goblin\n'), A('Habilidades de Raça'), 'Engenhoso', 'Espelunqueiro', 'Peste Esguia', 'Rato das Ruas'],
  },
  {
    id: 'lefou', nome: 'Lefou', fonte: 'lb', pagina: 24, tamanho: 'Médio', deslocamento: '9m', tipo: 'monstro', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 24, ate: 24 }],
    remover: ['Asha e Ichabod. Ser meio-demônio da Tormenta não significa ser maligno\n'],
    cortes: [D('Lefou\n'), A('Habilidades de Raça'), 'Cria da Tormenta', 'Deformidade'],
  },
  {
    id: 'minotauro', nome: 'Minotauro', fonte: 'lb', pagina: 25, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 25, ate: 25 }],
    remover: ['Artorius. Uma nova era aguarda o povo\nde Tauron\n'],
    // texto bruto embaralhado: "Contra" do Faro caiu numa linha solta antes de Medo de Altura
    trocas: [['apurado. inimigos em alcance', 'apurado. Contra inimigos em alcance'], ['\nContra\nMedo de Altura.', '\nMedo de Altura.']],
    cortes: [D('Minotauro\n'), A('Habilidades de Raça'), 'Chifres', 'Couro Rígido', 'Faro', 'Medo de Altura'],
  },
  {
    id: 'qareen', nome: 'Qareen', fonte: 'lb', pagina: 26, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'x2',
    segs: [{ livro: 'lb', de: 26, ate: 26 }],
    remover: ['Kadeen e Niala. Meios-gênios estão sempre dispostos a ajudar\n'],
    cortes: [D('Qareen\n'), A('Habilidades de Raça'), 'Desejos', 'Resistência Elemental', 'Tatuagem Mística'],
  },
  {
    id: 'golem', nome: 'Golem', fonte: 'lb', pagina: 27, tamanho: 'Médio', deslocamento: '6m', tipo: 'construto', longevidade: 'x5',
    segs: [{ livro: 'lb', de: 27, ate: 27 }],
    cortes: [D('Golem\n'), A('Força +2, Constituição +1, Carisma –1.', { inc: true }), 'Chassi', 'Criatura Artificial', 'Fonte Elemental', 'Propósito de Criação', X('Hynne\n')],
  },
  {
    id: 'hynne', nome: 'Hynne', fonte: 'lb', pagina: 27, tamanho: 'Pequeno', deslocamento: '6m', tipo: 'humanoide', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 27, ate: 28 }],
    remover: ['Hynne são simpáticos e furtivos, mas golens podem ser o que menos\nse espera\n'],
    cortes: [D('Hynne\nTambém'.slice(0, 6)), A('Destreza +2, Carisma +1, Força –1.', { inc: true }), 'Arremessador', 'Pequeno e Rechonchudo', 'Sorte Salvadora', X('Kliren\n')],
  },
  {
    id: 'kliren', nome: 'Kliren', fonte: 'lb', pagina: 28, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 28, ate: 28 }],
    remover: ['Os meiosgnomos kliren, ou as exóticas\nmedusas: quem é mais\nperigoso?\n'],
    cortes: [D('Kliren\n'), A('Inteligência +2, Carisma +1, Força –1.', { inc: true }), 'Híbrido', 'Engenhosidade', 'Ossos Frágeis', 'Vanguardista', X('Medusa\n')],
  },
  {
    id: 'medusa', nome: 'Medusa', fonte: 'lb', pagina: 28, tamanho: 'Médio', deslocamento: '9m', tipo: 'monstro', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 28, ate: 29 }],
    trocas: [['aventurandose', 'aventurando-se']],
    cortes: [D('Medusa\nAinda'.slice(0, 7)), A('Destreza +2, Carisma +1.', { inc: true }), 'Cria de Megalokk', 'Natureza Venenosa', 'Olhar Atordoante', X('Osteon\n')],
  },
  {
    id: 'osteon', nome: 'Osteon', fonte: 'lb', pagina: 29, tamanho: 'Médio', deslocamento: '9m', tipo: 'morto-vivo', longevidade: 'x5',
    segs: [{ livro: 'lb', de: 29, ate: 29 }],
    // "escu-" caiu numa linha solta; o texto do livro é "visão no escuro"
    trocas: [['Recebe visão no ro e imunidade', 'Recebe visão no escuro e imunidade'], ['\nescu-\n', '\n']],
    remover: ['Arton terá que aceitar esqueletos inteligentes e sereias em terra firme\n'],
    cortes: [D('Osteon\n'), A('+1 em Três Atributos Diferentes (exceto Constituição), Constituição –1.', { inc: true }), 'Armadura Óssea', 'Memória Póstuma', 'Natureza Esquelética', 'Preço da Não Vida', X('Sereia/tritão\n')],
  },
  {
    id: 'sereia', nome: 'Sereia/Tritão', fonte: 'lb', pagina: 29, tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 29, ate: 30 }],
    remover: ['Arton terá que aceitar esqueletos inteligentes e sereias em terra firme\n', 'Entre a fadinha zombeteira e o celestial/abissal, em quem confiar?\n'],
    cortes: [D('Sereia/tritão\n'), A('+1 em Três Atributos Diferentes.', { inc: true }), 'Canção dos Mares', 'Mestre do Tridente', 'Transformação Anfíbia', X('Sílfide\n')],
  },
  {
    id: 'silfide', nome: 'Sílfide', fonte: 'lb', pagina: 30, tamanho: 'Minúsculo', deslocamento: '9m', tipo: 'espírito', longevidade: 'x5',
    segs: [{ livro: 'lb', de: 30, ate: 30 }],
    cortes: [D('Sílfide\n'), A('Carisma +2, Destreza +1, Força –2.', { inc: true }), 'Asas de Borboleta', 'Espírito da Natureza', 'Magia das Fadas', X('Suraggel\n')],
  },
  {
    id: 'suraggel', nome: 'Suraggel', fonte: 'lb', pagina: 30, tamanho: 'Médio', deslocamento: '9m', tipo: 'espírito', longevidade: 'humano',
    segs: [{ livro: 'lb', de: 30, ate: 31 }, { livro: 'deuses', de: 36, ate: 37 }],
    remover: ['Não importa de onde você vem, heróis são sempre bem-vindos!\n'],
    trocas: [['perseverança.\nVocê recebe +2 em Nobreza', 'perseverança. Você recebe +2 em Nobreza']],
    cortes: [
      D('Suraggel\n'), A('Sabedoria +2, Carisma +1 (Aggelus)', { inc: true }),
      'Herança Divina', 'Luz Sagrada (Aggelus)', 'Sombras Profanas (Sulfure)', X('Trog\n'),
      { t: 'hab', nome: 'Suraggel Variantes', m: 'Suraggel variantes\n' },
      X('Habilidades de Raça'),
      ...['Al-Gazara', 'Arbória', 'Chacina', 'Deathok', 'Drashantyr', 'Kundali', 'Magika', 'Nivenciuén', 'Odisseia', 'Ordine', 'Pelágia', 'Pyra', 'Ramknal', 'Serena', 'Skerry', 'Solaris', 'Sombria', 'Sora', 'Terápolis', 'Venomia', 'Vitalia', 'Werra']
        .map((n) => ({ t: 'hab', nome: 'Herança de ' + n, m: '• Herança de ' + n + '.' })),
    ],
  },
  {
    id: 'trog', nome: 'Trog', fonte: 'lb', pagina: 31, tamanho: 'Médio', deslocamento: '9m', tipo: 'monstro', longevidade: 'x0.7',
    segs: [{ livro: 'lb', de: 31, ate: 31 }],
    remover: ['Os primitivos trogloditas. Braços (e cheiro!) fortes\n'],
    cortes: [D('Trog\n'), A('Constituição +2, Força +1, Inteligência –1.', { inc: true }), 'Mau Cheiro', 'Mordida', 'Reptiliano', 'Sangue Frio'],
  },
];
