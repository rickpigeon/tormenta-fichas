// Plano de recorte: raças jogáveis de Ameaças de Arton (Tabela A-1, p. 416) e expansões de golem.
const D = (m, extra = {}) => ({ t: 'desc', m, inc: true, ...extra });
const A = (m, extra = {}) => ({ t: 'atr', m, ...extra });
const X = (m) => ({ t: 'x', m });
const L = (m = 'Longevidade.') => ({ t: 'lon', m });
const V = (m = 'Devotos.') => ({ t: 'dev', m });
const C = (m, alvo = 'desc') => ({ t: 'cont', alvo, m, inc: true });
const P = (nome, racas, opcaoDe) => ({ t: 'poder', nome, m: '• ' + nome + '.', racas, opcaoDe });
const S = (nome, subs) => ({ t: 'hab', nome, m: nome + '\n', subs });
const am = (de, ate = de) => ({ livro: 'ameacas', de, ate });
const base = { fonte: 'ameacas', tamanho: 'Médio', deslocamento: '9m', tipo: 'humanoide', longevidade: 'humano' };

// Introdução dos povos-trovão (p. 264), anexada à descrição de cada thera.
const tera = [D('Também denominados como “antropossauros”', { titulo: 'Povos-Trovão', ordem: 9 }), X('Ceratops\n“Hah!')];

const herancasMoreau = [
  ['Herança da Coruja', ['Espreitador', 'Garras', 'Sapiência']],
  ['Herança da Hiena', ['Destemor', 'Faro', 'Mordida']],
  ['Herança da Raposa', ['Agarra-me Se Puderes', 'Esperteza Vulpina', 'Faro']],
  ['Herança da Serpente', ['Arborícola', 'Constritor', 'Instintos Traiçoeiros']],
  ['Herança do Búfalo', ['Chifres', 'Faro', 'Marrada Impressionante']],
  ['Herança do Coelho', ['Patas Ligeiras', 'Pé de Coelho', 'Senso de Preservação']],
  ['Herança do Crocodilo', ['Mordida Poderosa', 'Predador Aquático', 'Surto Reptiliano']],
  ['Herança do Gato', ['As Muitas Vidas de um Gato', 'Garras', 'Sentidos Felinos']],
  ['Herança do Leão', ['Mordida', 'Rugido Imponente', 'Sentidos da Realeza']],
  ['Herança do Lobo', ['Faro', 'Mordida', 'Táticas de Matilha']],
  ['Herança do Morcego', ['Asas', 'Criatura da Noite', 'Ecolocalização']],
  ['Herança do Urso', ['Abraço de Urso', 'Faro', 'Mordida']],
];

export const racasAmeacas = [
  {
    ...base, id: 'bugbear', nome: 'Bugbear', pagina: 79, segs: [am(78, 79)],
    trocas: [['guard a-costas', 'guarda-costas']],
    cortes: [D('“Cuidado! Esse monstrengo'), X('Bugbear Sentinela'), A('Bugbear: Habilidades de Raça\n'), 'Empunhadura Poderosa', 'Saborear Pavor', 'Sentidos de Predador', L(), V(), X('A lógica caótica dos goblins')],
  },
  {
    ...base, id: 'centauro', nome: 'Centauro', pagina: 105, tamanho: 'Grande', deslocamento: '12m', segs: [am(104, 105)],
    cortes: [D('“É perto daqui, um dia de viagem.'), X('Centauro Chefe\n'), A('Centauro: Habilidades de Raça\n'), 'Avantajado', 'Cascos', 'Ginete Natural', 'Medo de Altura', L(), V(), X('oferendas (ou melhor')],
  },
  {
    ...base, id: 'ceratops', nome: 'Ceratops', pagina: 265, tamanho: 'Grande', segs: [am(264, 265)],
    trocas: [[/\nCeratops\n(?=“Hah!)/, '\n']],
    cortes: [tera[0], D('“Hah! Pois uma vez enfrentei'), X('Ceratops Guerreiro'), A('Ceratops: Habilidades de Raça\n'), 'Chifres', 'Papel Tribal', 'Paquidérmico', 'Medo de Altura', L(), V('Devoção.'), X('\nCeratops\n')],
  },
  {
    ...base, id: 'elfo-do-mar', nome: 'Elfo-do-Mar', pagina: 316, longevidade: 'x2', segs: [am(315, 316)],
    remover: ['Elfos-do-Mar e Selako\n'],
    cortes: [D('“Temos histórias de guerra'), X('Elfo-do-Mar Pescador'), A('Elfo-do-Mar: Habilidades de Raça\n'), 'Arsenal do Oceano', 'Cria das Águas', 'Dependência de Água', L(), V(), X('Pontos de Vida 14 Deslocamento 9m')],
  },
  {
    ...base, id: 'finntroll', nome: 'Finntroll', pagina: 339, tipo: 'monstro', segs: [am(338, 339)],
    // o fim do quadro está intercalado, linha a linha, com a coluna do quadro "Defeituoso": remontado aqui na ordem do livro
    trocas: [[/troláveis e, portanto[\s\S]*$/, 'Longevidade. Normal.\nDevotos. Kallyanadroch, Megalokk, Sszzaas, Tenebra. Finntroll que rejeitam a maldade do Império Trollkyrka podem ser devotos de qualquer divindade.\nPersonagens jogadores finntroll são sempre membros da raça que abandonaram o Império Trollkyrka e rejeitam suas práticas escravistas.\n']],
    cortes: [D('Se outrora estes monstros degenerados'), X('Arcanista Finntroll\n“Sou'), A('Finntroll: Habilidades de Raça\n'), 'Corpo Vegetal', 'Presença Arcana', X('Nem todos aqueles capturados'), 'Regeneração Vegetal', 'Intolerância a Luz', L(), V(), C('Personagens jogadores finntroll')],
  },
  {
    ...base, id: 'gnoll', nome: 'Gnoll', pagina: 115, segs: [am(114, 116)],
    cortes: [D('Arton é um mundo habitado por inúmeros povos'), X('Gnoll Caçador de Cabeças\n“Pensei'), A('Gnoll: Habilidades de Raça\n'), 'Faro', 'Mordida', 'Oportunista', 'Rendição', L(), V(), X('Equipamento Armadura de couro, escudo leve')],
  },
  {
    ...base, id: 'golem-desperto', nome: 'Golem Desperto', pagina: 134, tamanho: 'à escolha (Pequeno, Médio ou Grande)', deslocamento: '9m (6m em alguns chassis)', tipo: 'construto', longevidade: 'x5',
    segs: [am(134, 135), am(159, 161)],
    cortes: [
      D('“Compor uma sinfonia?'), A('Força +1, Carisma –1 (cumulativo com Chassi e Tamanho).', { inc: true }),
      'Chassi', { t: 'anexo', alvo: 'chassi', titulo: 'Golem de Espelhos e Habilidades de Classe', m: 'Golem de Espelhos e Habilidades de Classe\n', adiar: true },
      C('• Carne.', 'chassi'),
      'Criatura Artificial', { t: 'hab', nome: 'Fonte de Energia', m: 'Fonte de energia.' }, 'Propósito de Criação', 'Tamanho', L(), V(), X('Carruagem de Comando, Elemental'),
      { t: 'anexo', alvo: 'desc', titulo: 'Mashin', m: '“Quanta honra, ser danificado', inc: true }, X('Mashin\nMashin: Habilidades de Raça\n'),
      { t: 'hab', nome: 'Mashin', m: 'Mashins são golens especiais', inc: true, subs: ['Mashin (chassi)', 'Maravilha Mecânica'] },
      ...['Adaptação Elemental', 'Arma Acoplada', 'Arma Elemental', 'Auxílio de Mira', 'Caminho da Perfeição', 'Canalizar Reparos', 'Canhão Energético'].map((n) => P(n, 'Golem (Mashin)', 'golem-desperto')),
      X('(Continua…)'), X('(Continuação)\n'),
      ...['Dínamo de Mana', 'Pernas Aprimoradas', 'Reservatório Alquímico'].map((n) => P(n, 'Golem (Mashin)', 'golem-desperto')),
      X('Nezumi Ninja'),
    ],
  },
  {
    ...base, id: 'harpia', nome: 'Harpia', pagina: 201, tipo: 'monstro', segs: [am(200, 201)],
    trocas: [[/\nHarpia\n(?=bestas)/, '\n']],
    cortes: [D('“Estamos sendo observados.'), X('Harpia saqueadora'), A('Harpia: Habilidades de Raça\n'), 'Asas de Abutre', 'Cria de Masmorra', 'Grito Aterrorizante', 'Pés Rapinantes', L(), V(), X('Glooop')],
  },
  {
    ...base, id: 'hobgoblin', nome: 'Hobgoblin', pagina: 84, segs: [am(83, 84)],
    cortes: [D('Não apenas os bandoleiros do Reinado', { ordem: 1 }), X('Assim, embora seja capaz de empunhar'), A('Hobgoblin: Habilidades de Raça\n'), 'Arte da Guerra', 'Metalurgia Hobgoblin', 'Táticas de Guerrilha', L(), V(), X('Hobgoblin Atirador e Comandante Tático'), D('Enquanto goblins são caóticos e engenhosos'), X('Para atingir tal objetivo')],
  },
  {
    ...base, id: 'kaijin', nome: 'Kaijin', pagina: 157, tipo: 'monstro', segs: [am(156, 157)],
    cortes: [D('“Você tem a mácula.'), X('Kaijin\nKaijin Capanga'), A('Kaijin: Habilidades de Raça\n'), 'Couraça Rubra', 'Cria da Tormenta', 'Disforme', 'Terror Vivo', L(), V(), X('• Imagem Espelhada (Padrão')],
  },
  {
    ...base, id: 'kallyanach', nome: 'Kallyanach', pagina: 151, tipo: 'monstro', longevidade: 'x2', segs: [am(150, 151)],
    trocas: [['Wynna.\nKallyanach\nFeiticeiros', 'Wynna.\nFeiticeiros']],
    cortes: [D('“Sempre suspeitei haver algo'), X('Kallyanach Bárbaro'), A('Kallyanach: Habilidades de Raça\n'), 'Herança Dracônica', 'Bênção de Kallyadranoch',
      ...['Armamento Kallyanach', 'Asas Dracônicas', 'Escamas Elementais', 'Prática Arcana', 'Sentidos Dracônicos', 'Sopro de Dragão'].map((n) => P(n, 'Kallyanach', 'kallyanach')),
      L(), V(), { t: 'hab', nome: 'Feiticeiros Dracônicos', m: 'Feiticeiros Dracônicos\n' }],
  },
  {
    ...base, id: 'kappa', nome: 'Kappa', pagina: 158, tipo: 'espírito', longevidade: 'x2', segs: [am(158, 158)],
    cortes: [D('“Mas essa postura de luta'), A('Kappa: Habilidades de Raça\n'), 'Alma da Água', 'Carapaça Kappa', 'Cura das Águas', 'Tigela D’água', L(), V(), C('Embora não sejam extremamente cruéis'), X('Kappa\n')],
  },
  {
    ...base, id: 'kobolds', nome: 'Kobolds', pagina: 183, tipo: 'monstro', segs: [am(182, 183)],
    cortes: [D('Pequenas pestes acostumadas'), A('Kobolds: Habilidades de Raça\n'), 'Ajuntamento Escamoso', 'Praga Monstruosa', 'Sensibilidade a Luz', 'Talentos do Bando',
      ...['Amontoados', 'Armadilha Terrível', 'Diferentão', 'Ex-Familiar', 'O Ousado', 'Os do Fundo', 'Organizadinhos', 'Pestes Oportunistas', 'Somos Explosivos', 'Tática de Enxame'].map((n) => P(n, 'Kobolds', 'kobolds')),
      L(), V()],
  },
  {
    ...base, id: 'meio-orc', nome: 'Meio-Orc', pagina: 31, segs: [am(30, 31)],
    cortes: [D('“Acha que essa cara feia'), X('Meio-Orc Bandoleiro'), A('Meio-Orc: Habilidades de Raça\n'), 'Adaptável', 'Criatura das Profundezas', 'Sangue Orc', L(), V()],
  },
  {
    ...base, id: 'minauro', nome: 'Minauro', pagina: 175, segs: [am(174, 175)],
    cortes: [D('“Fui embora daquele reino maldito'), X('Minauro Arcanista'), A('Minauro: Habilidades de Raça\n'), 'Faro', 'Mente Aberta', 'Plurivalente', L(), V(), X('Minauro Ladino')],
  },
  {
    ...base, id: 'moreau', nome: 'Moreau', pagina: 303, segs: [am(301, 305)],
    trocas: [['né?” — Jayle, herdeira da raposa\n', 'né?”\n— Jayle, herdeira da raposa\n'], ['Esses somos nós.” — Alvorrrais', 'Esses somos nós.”\n— Alvorrrais']],
    atributosTexto: 'Conforme a herança (Sabedoria, Inteligência, Força, Destreza, Constituição ou Carisma +1, conforme o animal, e +1 em dois atributos).',
    cortes: [D('“Você não tá esperando que eu faça'), X('Raposa Bucaneira\n'), C('“As crianças da Dama'), 'Herança', L(), V(),
      ...herancasMoreau.map(([n, subs]) => S(n, subs)),
      { t: 'anexo', alvo: 'desc', titulo: 'Mais Humanos que Humanos', m: 'Mais Humanos que Humanos\n' }],
  },
  {
    ...base, id: 'nagah', nome: 'Nagah', pagina: 333, segs: [am(330, 333)],
    cortes: [D('Seres de torso humanoide e corpo de serpente'), X('Nagahs arcanistas são um grupo'), D('Na sociedade nagah, enquanto'), X('Nagah Defensor\nHumanoide'),
      A('Nagah: Habilidades de Raça\n'), 'Cauda', 'Inocência Dissimulada', 'Presentes de Sszzaas', 'Fraquezas Ofídicas', L(), V()],
  },
  {
    ...base, id: 'nezumi', nome: 'Nezumi', pagina: 162, tamanho: 'Pequeno', segs: [am(160, 162)],
    cortes: [D('“Homens-ratos?'), X('Nezumi Capanga'), A('Nezumi: Habilidades de Raça\n'), 'Empunhadura Poderosa', 'Pequeno, Mas Não Metade', 'Roedor', 'Sentidos Murídeos', L(), V(), X('Nezumi Brutamontes')],
  },
  {
    ...base, id: 'ogro', nome: 'Ogro', pagina: 40, tamanho: 'Grande', tipo: 'humanoide (gigante)', segs: [am(40, 41)],
    cortes: [D('“Eles são fortes'), A('Ogro: Habilidades de Raça\n'), { t: 'hab', nome: 'Quanto Maior o Tamanho…', m: 'Quanto Maior o Tamanho…' }, { t: 'hab', nome: '…Maior a Porrada!', m: '…Maior a Porrada!' }, 'Camada de Ingenuidade', L(), V(), C('Grandes e fortes como touros'), X('Armadilhas Kobolds, Enxame Kobold*')],
  },
  {
    ...base, id: 'orc', nome: 'Orc', pagina: 33, segs: [am(32, 33)],
    cortes: [D('“Você diz que orcs são impuros'), X('Orc Combatente'), A('Orc: Habilidades de Raça\n'), 'Feroz', 'Habitante das Cavernas', 'Vigor Brutal', L(), V(), X('Orc Rei')],
  },
  {
    ...base, id: 'pteros', nome: 'Pteros', pagina: 267, segs: [am(264, 267)],
    trocas: [[/\nPteros\n(?=e ninhos)/, '\n']],
    cortes: [...tera, D('“Ele acha que é bom só porque voa!'), X('Ceratops: Habilidades de Raça'), C('Pteros, ou “voadores”'), X('Pteros Ceifador'),
      A('Pteros: Habilidades de Raça\n'), 'Ligação Natural', 'Mãos Rudimentares', 'Pés Rapinantes', 'Senhor dos Céus', 'Sentidos Rapinantes', L(), V('Devoção.')],
  },
  {
    ...base, id: 'soterrado', nome: 'Soterrado', pagina: 354, tipo: 'morto-vivo', longevidade: 'x5', segs: [am(353, 354)],
    cortes: [D('“Está morto há semanas.'), X('Soterrado vagante'), A('Raça Variante: Soterrado\n'), 'Abraço Gélido', 'Esquife de Gelo', X('Stagh\n“Elementais')],
    copiar: [{ de: 'osteon', habs: ['natureza-esqueletica', 'preco-da-nao-vida'] }],
  },
  {
    ...base, id: 'tabrachi', nome: 'Tabrachi', pagina: 37, segs: [am(36, 37)],
    cortes: [D('“Tenham cuidado.'), X('Tabrachi Campeão e Sapo Atroz'), A('Tabrachi: Habilidades de Raça\n'), 'Batráquio', 'Linguarudo', 'Saltador', L(), V(), X('Muitos grupos tabrachi')],
  },
  {
    ...base, id: 'tengu', nome: 'Tengu', pagina: 164, tipo: 'espírito', segs: [am(163, 164)],
    trocas: [['empunha\nOni\numa bela', 'empunha\numa bela']],
    cortes: [D('“Como essas coisas-corvos'), X('Tengu\nTengu Bandoleiro'), A('Tengu: Habilidades de Raça\n'), 'Asas Desorientadoras', 'Caminhante do Céu', 'Espírito Corvino', L(), V(), X('Imprevisível como o Vento')],
  },
  {
    ...base, id: 'trog-anao', nome: 'Trog Anão', pagina: 39, deslocamento: '6m', tipo: 'monstro', longevidade: 'x0.7', segs: [am(39, 39)],
    trocas: [['” — Tork, trog anão', '”\n— Tork, trog anão']],
    cortes: [D('“Me chamou de nanico?'), X('Trog Anão Bruto'), A('Raça Variante: Trog Anão\n'), 'Quase Anão', X('Sobrevivente Quando')],
    copiar: [{ de: 'trog', habs: ['mau-cheiro', 'mordida'], antes: 'quase-anao' }, { de: 'trog', habs: ['sangue-frio'] }],
  },
  {
    ...base, id: 'velocis', nome: 'Velocis', pagina: 268, deslocamento: '12m', segs: [am(264, 268)],
    cortes: [...tera, D('“Você chama de covardia.'), X('Pteros: Habilidades de Raça'), C('Velocis não são apenas covardes'), X('Velocis Caçador'),
      A('Velocis: Habilidades de Raça\n'), 'Através de Espinheiros', 'Sentidos Selvagens', 'Velocista da Planície', L(), V('Devoção.'), X('Deslocamento 12m (8q), sem redução')],
  },
  {
    ...base, id: 'voracis', nome: 'Voracis', pagina: 270, segs: [am(264, 264), am(269, 270)],
    cortes: [...tera, D('“Espreitei-o muitas vezes.'), X('Voracis Caçadora'), A('Voracis: Habilidades de Raça\n'), 'Garras', 'Rainha da Selva', 'Sentidos Selvagens', L(), V('Devoção.'), X('Voracis Rainha')],
  },
  {
    ...base, id: 'yidishan', nome: 'Yidishan', pagina: 300, tipo: 'construto', longevidade: 'x5', segs: [am(299, 300)],
    cortes: [D('“Misericordiosa Valkaria'), X('Yidishan Bugbear\n'), A('Yidishan: Habilidades de Raça\n'), 'Híbrido Mecânico', 'Natureza Orgânica', 'Peças Metálicas', L('Longevidade'), V(), X('Soco Pneumático')],
  },
];
