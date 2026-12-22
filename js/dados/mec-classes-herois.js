/*
 * Mecânica das classes de Heróis de Arton (Treinador, pp. 16–21; as 14 classes variantes, pp. 22–45;
 * os poderes de classe novos, pp. 54–77) e de Deuses de Arton (Frade, pp. 38–41; Autoridade Eclesiástica
 * alternativa, p. 22). Texto literal em dados/fonte/classes-herois.texto.json (mesmos ids).
 *
 * Convenções (as de mec-classes-lb1.js / lb2.js):
 *   - resumo/efeitos/escolhas podem ser funções (n, E, c): n = nível na classe, E = escolhas do estado
 *     (chave 'classe.<id da habilidade>:<id da escolha>'), c = círculo máximo.
 *   - poder: true marca "Poder de <classe>" (uma vaga por nível a partir do 2º).
 *   - Só vira efeito o que muda número fixo da ficha; o resto fica no resumo.
 *
 * Variantes (Heróis p. 22): cada uma é uma classe completa. O montar.js já faz {...mecDaBase, ...mecDaVariante}
 * e junta os poderes da base (a variante "usa a mesma lista de poderes e serve para cumprir quaisquer
 * pré-requisitos que exijam a classe básica"). Por isso aqui todo campo que muda em relação à base é escrito
 * por extenso (inclusive nota/devoto/magias, que senão viriam da base). As habilidades marcadas "Como o <base>
 * básico" copiam a mecânica da base com daBase() (este arquivo carrega depois de mec-classes-lb1/lb2 no
 * index.html; no validador, que carrega só este arquivo, cai num resumo genérico).
 *
 * Campos novos (o integrador decide se usa):
 *   classe.semVagaDePoder   true no vassalo: não tem "Poder de Cavaleiro" aberto; os poderes vêm das escolhas
 *                           de habilidades fixas (Valete, Guarda do Castelo...). As vagas genéricas do 2º nível
 *                           em diante não deveriam existir para ele.
 *   classe.poderesExcluidos ids de poderes da base que a variante não pode escolher.
 *   classe.armasPermitidas  machado de pedra: só sabe usar essas armas (não tem proficiência com armas simples).
 *   classe.soProficienteSuperior  inovador: não proficiente em armas, armaduras e escudos que não sejam
 *                           superiores ou mágicos (Do Bom e do Melhor).
 *   classe.substituiAtributo usurpador: Car no lugar de Sab nos poderes de clérigo e concedidos.
 *   devoto.proibido         usurpador (Inimigo dos Deuses).
 *   magias.aprende 'nenhuma' usurpador: não conhece magias; lança qualquer magia divina com Usurpar.
 *   magias.escolasFixas     ventanista: só encantamento e ilusão. magias.simuladas: não é habilidade mágica.
 *   magias.escolasProibidas necromante: não aprende encantamento; aprende necromancia divina como arcana.
 *   habilidade.concede      { classe?, id, tipo: 'poder'|'habilidade'|'magia' } como em mec-skyfall.js.
 *   poder.porDivindade      Autoridade Eclesiástica (Deuses p. 22): efeitos pelo deus do devoto.
 *   poder.porOpcao          Mascote (treinador): efeitos pelo mascote escolhido no parâmetro.
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const { passos, poderDe, per } = H;

  const NOME_BASE = {
    arcanista: 'arcanista', barbaro: 'bárbaro', bardo: 'bardo', bucaneiro: 'bucaneiro', cacador: 'caçador', cavaleiro: 'cavaleiro',
    clerigo: 'clérigo', druida: 'druida', guerreiro: 'guerreiro', inventor: 'inventor', ladino: 'ladino', lutador: 'lutador', nobre: 'nobre', paladino: 'paladino',
  };
  // habilidade "como o <base> básico": a mecânica da base (com desde/resumo próprios quando passados)
  const daBase = (cls, hid, desde, extra) => {
    const b = (((M.classes || {})[cls] || {}).habilidades || {})[hid];
    return Object.assign({}, b || { desde, resumo: `Como o ${NOME_BASE[cls]} básico` }, { desde }, extra || {});
  };
  const circulo5 = (n) => 1 + [5, 9, 13, 17].filter((k) => k <= n).length;
  const circulo4 = (n) => 1 + [6, 10, 14].filter((k) => k <= n).length;
  const sinal = (v) => (v >= 0 ? '+' + v : '–' + Math.abs(v));

  // ---------------------------------------------------------------- Treinador (Heróis pp. 16–21)
  // atributo-chave: o livro não diz; Car é leitura (Direcionar, Domar Criatura e os poderes usam Carisma).
  const TRUQUES = ['Alado', 'Amigão', 'Amigo Feroz', 'Amigo Protetor', 'Amigo Veterano', 'Amigo Mestre', 'Anatomia Humanoide', 'Arma Natural Adicional', 'Asas', 'Bote', 'Condicionamento Especial', 'Deslocamento Especial', 'Magia Inata', 'Manobra Ensaiada', 'Reanimação Sombria', 'Redução de Dano', 'Sopro', 'Táticas de Matilha', 'Treinamento de Companhia', 'Treinamento Defensivo', 'Treinamento Marcial', 'Veloz'];
  const TREINO = 'classe.treino-especializado:treino';
  const intensivo = (E) => (E || {})[TREINO] === 'treino intensivo';
  // Melhor Amigo: 2 truques no 1º nível e +1 a cada três níveis (4º, 7º...); Treino Intensivo: +1 no 5º e +1 no 11º
  const truquesDoAmigo = (n, E) => 2 + passos(n, 1, 3) + (intensivo(E) ? (n >= 5 ? 1 : 0) + (n >= 11 ? 1 : 0) : 0);
  const treinador = {
    atributo: 'Car', pv1: 12, pvNivel: 3, pmNivel: 4,
    fixas: ['Adestramento', 'Vontade'], ou: [], quantidade: 4,
    lista: 'Atletismo, Cavalgar, Diplomacia, Guerra, Iniciativa, Intimidação, Intuição, Luta, Ofício, Percepção, Pontaria, Reflexos, Religião, Sobrevivência',
    proficiencias: [],
    habilidades: {
      direcionar: { desde: 1, resumo: 'Melhor amigo em alcance curto faz teste de perícia, 2 PM: ele soma seu Car no teste' },
      'melhor-amigo': {
        desde: 1,
        // os truques do segundo melhor amigo (Conquistar pelos Números) ficam a cargo do jogador
        escolhas: (n, E) => Array.from({ length: truquesDoAmigo(n, E) }, (_, i) => ({ id: 'truque' + (i + 1), tipo: 'opcao', opcoes: TRUQUES, rotulo: `Melhor amigo: ${i + 1}º truque` })),
        resumo: (n, E) => `Parceiro especial (regras na p. 20) com ${truquesDoAmigo(n, E)} truques; se morrer, você fica atordoado 1d4 rodadas; treina outro em um mês`,
      },
      'domar-criatura': {
        desde: 2,
        resumo: (n) => {
          const k = 1 + passos(n, 2, 4);
          return `Movimento + 1 PM: Adestramento × Vontade de criatura não inteligente em alcance curto: 2d8 psíquico não letal (metade se perder); a 0 PV ela se rende`
            + (k > 1 ? `; +1 PM por +2d8, até ${2 * k}d8 (${k} PM)` : '')
            + (n >= 5 ? '; rendida com ND ≤ seu nível, PM = ND: recupera os PV e você a controla até o fim da cena' : '')
            + (n >= 8 ? ' (ND ≤ nível –3: fica até o fim do dia e conta no limite de parceiros)' : '');
        },
      },
      'poder-de-treinador': poderDe('treinador'),
      'treino-especializado': {
        desde: 5,
        escolhas: [{ id: 'treino', tipo: 'opcao', opcoes: ['conquistar pelos números', 'treino intensivo'], rotulo: 'Treino Especializado (5º nível)' }],
        resumo: (n, E) => {
          const v = (E || {})[TREINO];
          if (v === 'conquistar pelos números') return 'Conquistar pelos Números: um segundo melhor amigo; 1/rodada, ação padrão com um deles + 3 PM: ação padrão com o outro';
          if (v === 'treino intensivo') return `Treino Intensivo: o melhor amigo recebe +4 PV por nível, RD ${n >= 17 ? 15 : n >= 11 ? 10 : 5} e ${n >= 11 ? 'dois truques' : 'um truque'}`;
          return 'Escolha entre Conquistar pelos Números e Treino Intensivo';
        },
      },
      'sincronia-de-combate': { desde: 6, resumo: '1/rodada, o melhor amigo acerta com agredir, 2 PM: você ataca o mesmo alvo' },
      'sincronia-perfeita': { desde: 20, resumo: 'Movimento + 6 PM (cena): um melhor amigo cresce uma categoria; 1/rodada, sua ação padrão dá uma ação padrão extra para ele' },
    },
  };

  // ---------------------------------------------------------------- Alquimista (variante do inventor, Heróis pp. 24–25)
  const alquimista = {
    atributo: 'Int', pv1: 12, pvNivel: 3, pmNivel: 4,
    fixas: ['Vontade'], ou: [], quantidade: 4,
    lista: 'Conhecimento, Cura, Diplomacia, Fortitude, Iniciativa, Investigação, Luta, Misticismo, Ofício, Pilotagem, Percepção, Pontaria',
    proficiencias: [],
    // "Como o inventor básico, mas seu Ofício inicial é alquimista" (o Ofício é a perícia fixa sem nome do inventor)
    escolhas: [
      { id: 'oficio', tipo: 'oficio', opcoes: ['alquimista'], fixo: 'alquimista', rotulo: 'Perícia fixa da classe: Ofício (alquimista)' },
      { id: 'laboratorio', tipo: 'itemLivre', limiteTS: 300, quantidade: 10, rotulo: 'Laboratório Pessoal: 10 itens alquímicos, até T$ 300 no total' },
    ],
    habilidades: {
      engenhosidade: daBase('inventor', 'engenhosidade', 1),
      'laboratorio-pessoal': { desde: 1, resumo: 'Começa com instrumentos de alquimista aprimorados e 10 itens alquímicos de até T$ 300 no total' },
      'alquimista-iniciado': { desde: 2, resumo: 'Recebe o poder Alquimista Iniciado (LB p. 68)', concede: { classe: 'inventor', id: 'alquimista-iniciado', tipo: 'poder' } },
      'poder-de-inventor': poderDe('inventor'),
      'mistura-basica': { desde: 3, resumo: 'Usa catalisadores em itens alquímicos como se fossem magias' },
      'aplicacao-rapida': { desde: 5, resumo: 'Completa + 2 PM: usa dois preparados alquímicos ao mesmo tempo (nas mãos ou sacados como ação livre)' },
      'magia-engarrafada': { desde: 7, resumo: 'Mistura Básica e Aplicação Rápida também valem para poções' },
      'odores-alquimicos': { desde: 8, resumo: 'Completa: detecta itens alquímicos (tipo e uso) e poções (magia e PM) em alcance médio' },
      'fabricar-emulsao': { desde: 9, resumo: (n) => `Fabrica emulsões com até ${n >= 17 ? 3 : n >= 13 ? 2 : 1} encanto${n >= 13 ? 's' : ''} (quadro Emulsões)` },
      'mestre-alquimista': { desde: 10, resumo: 'Recebe o poder Mestre Alquimista (LB p. 69)', concede: { classe: 'inventor', id: 'mestre-alquimista', tipo: 'poder' } },
      'bombardeio-eficiente': { desde: 11, resumo: 'Preparado alquímico ou poção de dano, 1 PM: ignora 10 pontos de RD das criaturas atingidas' },
      'pedra-filosofal': { desde: 20, resumo: 'Com a pedra: Cura Acelerada 10 e rola dois dados em Fortitude; pode sacrificá-la para dar Segunda Chance a você ou aliado em alcance curto (nova: 1 semana e T$ 18.000)' },
    },
  };

  // ---------------------------------------------------------------- Atleta (variante do lutador, Heróis pp. 26–27)
  const atleta = {
    atributo: 'For', pv1: 20, pvNivel: 5, pmNivel: 3,
    fixas: ['Atletismo', 'Luta'], ou: [], quantidade: 4,
    lista: 'Acrobacia, Adestramento, Cavalgar, Cura, Fortitude, Iniciativa, Intimidação, Ofício, Percepção, Pilotagem, Pontaria, Reflexos',
    proficiencias: [],
    habilidades: {
      briga: daBase('lutador', 'briga', 1),
      'facanha-atletica': { desde: 1, resumo: 'Em teste de perícia, PM à escolha (até For): +2 por PM' },
      'arremesso-atletico': { desde: 2, resumo: (n) => 'Armas de arremesso: alcance +1 passo e podem usar o dano da Briga' + (n >= 10 ? '; contam como ataques desarmados para as habilidades de lutador' : '') },
      'poder-de-lutador': poderDe('lutador'),
      // Primor Atlético simulado (Magias Simuladas, p. 44): o texto não dá atributo-chave, então não vira { t: 'magia' }
      'poderio-muscular': { desde: 2, resumo: 'Aprende e lança Primor Atlético, só em si mesmo (magia simulada, não é habilidade mágica)', concede: { tipo: 'magia', id: 'primor-atletico', simulada: true } },
      'casca-grossa': daBase('lutador', 'casca-grossa', 3),
      // escalada e natação = metade do deslocamento final (ou +3m se já tiver): fica no resumo
      'mais-alto-e-mais-rapido': {
        desde: 5,
        resumo: 'Deslocamento +3m; escalada e natação iguais à metade do deslocamento (ou +3m se já tiver); soma o nível de atleta nas rodadas de prender a respiração',
        efeitos: [{ t: 'desloc', v: 3 }],
      },
      'disciplina-atletica': { desde: 9, resumo: 'Falhou num teste de resistência, 2 PM: rola de novo usando Atletismo' },
      'corpo-ideal': {
        desde: 20,
        resumo: 'Imune a cansaço, metabolismo e veneno; RD 10; dano desarmado e de arremesso 2d10 (Médio)',
        efeitos: [{ t: 'rd', v: 10 }, { t: 'imunidade', v: 'cansaço' }, { t: 'imunidade', v: 'metabolismo' }, { t: 'imunidade', v: 'veneno' }],
      },
    },
  };

  // ---------------------------------------------------------------- Burguês (variante do nobre, Heróis pp. 28–29)
  // o livro repete Diplomacia na lista de perícias (já é fixa); aqui sai da lista
  const burgues = {
    atributo: 'Car', pv1: 12, pvNivel: 3, pmNivel: 4,
    fixas: ['Diplomacia', 'Vontade'], ou: [], quantidade: 6,
    lista: 'Adestramento, Atuação, Cavalgar, Conhecimento, Enganação, Fortitude, Guerra, Iniciativa, Intimidação, Intuição, Investigação, Jogatina, Luta, Nobreza, Ofício, Percepção, Pontaria',
    proficiencias: [],
    habilidades: {
      // patamar pelo nível (LB p. 32): veterano 5º, campeão 11º, lenda 17º
      'meios-de-producao': { desde: 1, resumo: (n) => `No início de cada aventura, T$ ${n >= 17 ? '1.000' : n >= 11 ? 600 : n >= 5 ? 300 : 100} em itens mundanos à escolha` },
      orgulho: daBase('nobre', 'orgulho', 1),
      'poder-monetario': { desde: 1, resumo: (n) => `Paga PM de habilidades com TO (até Car por uso; 1 TO = 1 PM), até ${n >= 5 ? 2 * n : n} TO por dia` },
      // Perdição simulada; a tabela dá –1 no 2º nível e mais –1 a cada quatro níveis
      desmoralizar: {
        desde: 2,
        resumo: (n) => `Lança Perdição (aprimoramentos como um clérigo do seu nível) só em criaturas com Int –3 ou mais; tabela: ${sinal(-(1 + passos(n, 2, 4)))}; mental, não é habilidade mágica`,
        concede: { tipo: 'magia', id: 'perdicao', simulada: true },
      },
      'poder-de-nobre': poderDe('nobre'),
      'negociante-nato': { desde: 3, resumo: 'Um dia de contatos (Diplomacia CD 20): vende por 60% do preço, +10% a cada 10 acima da CD (máx. 100%); não acumula com barganha' },
      suborno: {
        desde: 4,
        resumo: 'Aprende e lança Enfeitiçar (Car), não é habilidade mágica; CD +2 se pagou ao menos 1 TO do custo',
        efeitos: [{ t: 'magia', id: 'enfeiticar', atr: 'car', nota: 'magia simulada (não é habilidade mágica)' }],
      },
      ostentacao: {
        desde: 5,
        resumo: 'Um item vestido adicional; +1 na CD das habilidades de burguês por item banhado a ouro, cravejado de gemas ou de mitral (até +3)',
        efeitos: [{ t: 'vestidos', v: 1 }],
      },
      'novo-rico': { desde: 9, resumo: 'Cada item mágico vestido (após 1 dia de uso) dá +1 PM por nível de poder do item' },
      magnata: { desde: 20, resumo: 'Desmoralizar: CD +5 e a penalidade também vale na CD das habilidades da criatura; cada TO gasto em PM dá 10 PV temporários (cena)' },
    },
  };

  // ---------------------------------------------------------------- Duelista (variante do bucaneiro, Heróis pp. 30–31)
  const ESCOLA = 'classe.escola-de-duelo:escola';
  const duelista = {
    atributo: 'Des', pv1: 16, pvNivel: 4, pmNivel: 3,
    fixas: ['Reflexos'], ou: [['Luta', 'Pontaria']], quantidade: 2,
    lista: 'Acrobacia, Atletismo, Atuação, Diplomacia, Fortitude, Iniciativa, Intimidação, Luta, Ofício, Percepção, Pilotagem, Pontaria',
    proficiencias: ['marcial'],
    habilidades: {
      duelo: {
        desde: 1,
        resumo: (n) => { const max = 2 + passos(n, 1, 5); return `2 PM: +2 em ataque e dano contra um oponente em alcance curto (cena; acaba se atacar outro)${max > 2 ? `; +1 PM por +1, até +${max} (${max} PM)` : ''}`; },
      },
      insolencia: daBase('bucaneiro', 'insolencia', 1),
      // Escola de Tiro dá proficiência só com armas de fogo leves e de uma mão: o motor não tem essa proficiência parcial
      'escola-de-duelo': {
        desde: 2,
        escolhas: [{ id: 'escola', tipo: 'opcao', opcoes: ['ambidestra', 'clássica', 'de tiro'], rotulo: 'Escola de duelo (permanente)' }],
        resumo: (n, E) => {
          const v = (E || {})[ESCOLA];
          if (v === 'ambidestra') return 'Escola Ambidestra: com duas armas (uma leve), +2 na Defesa e em Reflexos';
          if (v === 'clássica') return `Escola Clássica: arma corpo a corpo numa mão e nada na outra, +${n >= 10 ? 5 : 2} no dano com ela`;
          if (v === 'de tiro') return 'Escola de Tiro: proficiência com armas de fogo leves e de uma mão (se repetir, usa com elas as habilidades de bucaneiro de armas leves ou ágeis)';
          return 'Escolha entre Ambidestra, Clássica e de Tiro';
        },
      },
      'poder-de-bucaneiro': poderDe('bucaneiro'),
      'esquiva-sagaz': daBase('bucaneiro', 'esquiva-sagaz', 3),
      'truques-de-capa': { desde: 4, resumo: 'Com capa esvoaçante, 2 PM: Capa Inoportuna, Distração Oportuna (+5 em Reflexos/Vontade), Efeito Dramático (+5 em perícia de Car), Impulso, Paraquedas ou Rasgar a Capa' },
      'tecnica-avancada': {
        desde: 10,
        resumo: (n, E) => {
          const v = (E || {})[ESCOLA];
          if (v === 'ambidestra') return 'Ambidestra: 1/rodada, criatura erra um ataque contra você, 1 PM: ataque corpo a corpo contra ela';
          if (v === 'clássica') return 'Clássica: dano da escola +5; 1/rodada ao agredir, 1 PM: um crítico dá um ataque adicional';
          if (v === 'de tiro') return 'De Tiro: dano com armas de fogo +1 passo e alcance +1 categoria';
          return 'Técnica conforme a escola de duelo (só usando a escola)';
        },
      },
      'duelista-lendario': { desde: 20, resumo: 'Usando a escola, 1 PM: rola de novo seu ataque, ou obriga o oponente a rolar de novo o ataque contra você' },
    },
  };

  // ---------------------------------------------------------------- Ermitão (variante do druida, Heróis pp. 30–31)
  const DANO_TERRENO = { aquático: 'eletricidade', ártico: 'frio', colina: 'impacto', deserto: 'fogo', floresta: 'corte', montanha: 'perfuração', pântano: 'ácido', planície: 'luz', subterrâneo: 'trevas' };
  const TERRENOS_SITIO = Object.keys(DANO_TERRENO);
  const terrenosSitio = (n, E) => [3, 7, 11, 15, 19].filter((k) => k <= n).map((k) => (E || {})['classe.sitio-sagrado:terreno' + k]).filter(Boolean);
  const ermitao = {
    atributo: 'Sab', pv1: 12, pvNivel: 3, pmNivel: 4,
    fixas: ['Sobrevivência', 'Vontade'], ou: [], quantidade: 2,
    lista: 'Adestramento, Atletismo, Cavalgar, Conhecimento, Cura, Fortitude, Iniciativa, Intuição, Luta, Misticismo, Ofício, Percepção, Religião',
    proficiencias: [],
    devoto: { obrigatorio: true, poderesConcedidos: 2, deuses: ['allihanna', 'megalokk', 'oceano'] },
    magias: { tipo: 'divina', atributo: 'sab', iniciais: 2, aprende: 'par', circulos: [6, 10, 14], escolas: 3 },
    // "não pode escolher o poder Forma Selvagem ou poderes que o tenham como pré-requisito"
    poderesExcluidos: ['forma-selvagem'], excluiPreRequisito: 'forma-selvagem',
    habilidades: {
      'devoto-fiel': daBase('druida', 'devoto-fiel', 1),
      'empatia-selvagem': daBase('druida', 'empatia-selvagem', 1, { resumo: 'Comunica-se com animais, criaturas vegetais não inteligentes e espíritos; usa Adestramento com animais para mudar atitude e persuadir' }),
      magias: daBase('druida', 'magias', 1, { resumo: (n, E, c) => `Magias divinas de 3 escolas até o ${c || circulo4(n)}º círculo (Sab, soma nos PM); ${2 + Math.floor(n / 2)} magias conhecidas no ${n}º nível` }),
      'poder-de-druida': Object.assign(poderDe('druida'), { resumo: 'Um poder de druida por nível, a partir do 2º (nunca Forma Selvagem nem poderes que a exijam)' }),
      // quadro O Sítio Sagrado (p. 30): terreno associado no 3º nível, mais um (ou +2 num já escolhido) no 7º, 11º, 15º e 19º
      'sitio-sagrado': {
        desde: 3,
        escolhas: (n) => [3, 7, 11, 15, 19].filter((k) => k <= n).map((k) => ({
          id: 'terreno' + k, tipo: 'opcao', opcoes: TERRENOS_SITIO,
          rotulo: `Sítio Sagrado, ${k}º nível: ${k === 3 ? 'terreno associado' : 'terreno novo ou +2 num já escolhido'}`,
        })),
        resumo: (n, E) => {
          const cont = {};
          terrenosSitio(n, E).forEach((t) => { cont[t] = (cont[t] || 0) + 1; });
          const lista = Object.entries(cont).map(([t, q]) => t + (q > 1 ? ` (+${2 * (q - 1)})` : '')).join(', ');
          return `Sítio de 5 km (base básica); nos terrenos associados soma Sab (mín. +1) em Furtividade, Percepção, Misticismo, Religião e Sobrevivência e ignora terreno difícil natural — ${lista || 'terreno a escolher'}`
            + (n >= 7 ? `; no sítio, animais ${n >= 15 ? 'prestativos' : 'amistosos'}, espíritos e monstros ${n >= 15 ? 'amistosos' : 'indiferentes'}` : '');
        },
      },
      'vinculo-com-a-terra': { desde: 5, resumo: 'Nos terrenos do sítio sagrado, magias custam –1 PM (–2 dentro do sítio)' },
      'temperado-pelo-clima': {
        desde: 11,
        resumo: (n, E) => { const tipos = [...new Set(terrenosSitio(n, E).map((t) => DANO_TERRENO[t]))]; return `RD 5 contra os tipos de dano dos terrenos do sítio${tipos.length ? ': ' + tipos.join(', ') : ''}`; },
        efeitos: (n, E) => [...new Set(terrenosSitio(n, E).map((t) => DANO_TERRENO[t]))].map((tipo) => ({ t: 'rd', v: 5, tipo })),
      },
      'eixo-de-pedras': { desde: 20, resumo: '1/aventura, guarda magias (PM somados = nível + Sab); nos terrenos do sítio, 1/rodada descarrega uma como ação livre sem custo' },
    },
  };

  // ---------------------------------------------------------------- Inovador (variante do guerreiro, Heróis pp. 32–33)
  const inovador = {
    atributo: 'For ou Des', pv1: 20, pvNivel: 5, pmNivel: 3,
    fixas: ['Acrobacia'], ou: [['Luta', 'Pontaria']], quantidade: 2,
    lista: 'Adestramento, Atletismo, Conhecimento, Fortitude, Guerra, Iniciativa, Intimidação, Investigação, Luta, Ofício, Pontaria, Reflexos',
    proficiencias: ['marcial', 'pesada', 'escudo'],
    soProficienteSuperior: true,
    escolhas: [{ id: 'do-bom', tipo: 'itemLivre', limiteTS: 500, superior: true, rotulo: 'Do Bom e do Melhor: arma, armadura ou escudo superior de até T$ 500' }],
    habilidades: {
      'do-bom-e-do-melhor': { desde: 1, resumo: 'Começa com uma arma, armadura ou escudo superior de até T$ 500; não é proficiente no que não for superior ou mágico' },
      'sequencia-especial': {
        desde: 1,
        resumo: (n) => { const max = 2 + 2 * passos(n, 1, 4); return `2 PM (cena): cada ataque com arma ainda não usada na sequência dá +1 em ataque e dano, cumulativo até +2${max > 2 ? `; +1 PM por +2 no limite, até +${max} (${2 + passos(n, 1, 4)} PM)` : ''}; acaba se passar 1 rodada sem trocar de arma` },
      },
      'bombardeio-sequencial': { desde: 2, resumo: 'Sequência Especial também com itens alquímicos e poções (o bônus vai para a CD)' },
      'poder-de-guerreiro': poderDe('guerreiro'),
      'acrobacia-defensiva': { desde: 3, resumo: 'Ao sofrer dano, 2 PM: teste de Acrobacia; subtrai o resultado do dano' },
      'dominio-excentrico': { desde: 4, resumo: 'Uma semana carregando arma exótica ou de fogo superior ou mágica: proficiência nela' },
      'tecnica-revolucionaria': { desde: 7, resumo: '2 PM (combate): armas empunhadas ganham adaptável, ágil, alongada, dupla ou versátil (à escolha)' },
      'estilo-unico': { desde: 20, resumo: 'Dois poderes de guerreiro ou de combate ignoram requisitos e restrições de arma' },
    },
  };

  // ---------------------------------------------------------------- Bárbaro do Machado de Pedra (Heróis pp. 34–35)
  const ARMAS_MACHADO = ['adaga', 'azagaia', 'clava', 'funda', 'lanca', 'machadinha', 'tacape'];
  const machadoDePedra = {
    atributo: 'For', pv1: 24, pvNivel: 6, pmNivel: 3,
    fixas: ['Fortitude', 'Luta'], ou: [], quantidade: 2,
    lista: 'Adestramento, Atletismo, Cavalgar, Iniciativa, Intimidação, Ofício, Percepção, Pontaria, Sobrevivência, Vontade',
    // sem armas simples nem armaduras leves; sabe usar só as armas de ARMAS_MACHADO (+1 arma no 9º nível)
    proficiencias: ['escudo'],
    armasPermitidas: ARMAS_MACHADO,
    habilidades: {
      furia: daBase('barbaro', 'furia', 1),
      grunhidos: { desde: 1, resumo: (n) => `Só fala o idioma rústico de sua comunidade (nenhum outro); conhece ${n} palavra${n > 1 ? 's' : ''} de valkar` },
      // "uma dessas armas" = as permitidas; armaCond 'todas' porque ele não é proficiente em outras
      'machado-de-pedra': {
        desde: 1,
        resumo: (n) => 'Sem armas simples: só adaga, azagaia, clava, funda, lança, machadinha e tacape' + (n >= 9 ? ' e mais uma arma simples ou marcial' : '') + '; +1 em ataque e dano com elas, armas naturais e desarmado',
        escolhas: (n) => (n >= 9 ? [{ id: 'arma', tipo: 'arma', rotulo: 'Machado de Pedra (9º nível): uma arma simples ou marcial' }] : []),
        efeitos: [{ t: 'armaCond', alvo: 'todas', ataque: 1, dano: 1, armas: ARMAS_MACHADO }],
      },
      // conferir: "soma sua Constituição na Defesa" sem armadura e SEM limite de nível. Não há efeito aceito pelo
      // validador para isso (o motor tem 'defesaSomaAtr', fora da lista do validador); fica no resumo.
      // O +1 na Defesa (3º, 7º, 11º, 15º e 19º) vem em frase separada, sem condição: lido ao pé da letra.
      'tanga-de-peles': {
        desde: 1,
        resumo: (n) => { const b = n >= 3 ? 1 + passos(n, 3, 4) : 0; return 'Sem armaduras leves; sem armadura, soma Con na Defesa' + (b ? `; +${b} na Defesa` : ''); },
        efeitos: (n) => (n >= 3 ? [{ t: 'defesa', v: 1 + passos(n, 3, 4) }] : []),
      },
      'furia-primitiva': { desde: 2, resumo: 'Sem armadura e com arma do Machado de Pedra, a Fúria custa –1 PM; 1/cena ao entrar em fúria, PV temporários = nível + Con' },
      'poder-de-barbaro': poderDe('bárbaro'),
      'instinto-selvagem': daBase('barbaro', 'instinto-selvagem', 3),
      'resiliencia-primal': {
        desde: 5,
        resumo: (n) => `Redução de dano ${Math.min(15, 3 + 3 * passos(n, 5, 3))}`,
        efeitos: (n) => [{ t: 'rd', v: Math.min(15, 3 + 3 * passos(n, 5, 3)) }],
      },
      'furia-rustica': { desde: 20, resumo: 'Ao entrar em fúria, 5 PM: Cura Acelerada 10 e um ataque desarmado adicional ao agredir' },
    },
  };

  // ---------------------------------------------------------------- Magimarcialista (variante do bardo, Heróis pp. 34–35)
  const magimarcialista = {
    atributo: 'Car', pv1: 16, pvNivel: 4, pmNivel: 4,
    fixas: ['Atuação', 'Luta'], ou: [], quantidade: 6,
    lista: 'Acrobacia, Atletismo, Cavalgar, Conhecimento, Diplomacia, Enganação, Fortitude, Guerra, Iniciativa, Jogatina, Misticismo, Reflexos',
    proficiencias: ['marcial'],
    magias: { tipo: 'arcana', atributo: 'car', iniciais: 2, aprende: 'par', circulos: [6, 10, 14], escolas: 3, armaduraLeve: true },
    habilidades: {
      'cadencia-magimarcial': { desde: 1, resumo: 'Magia de bardo dá 1 carga arcana; agredir dá 1 carga marcial; até Car cargas de cada tipo (cena)' },
      magias: daBase('bardo', 'magias', 1),
      magificacao: { desde: 1, resumo: (n) => `Com 1 carga arcana e 1 marcial: +${2 + passos(n, 1, 5)} em ataque e dano e conta como sob Inspiração` },
      'bravado-magimarcial': { desde: 2, resumo: 'Gasta 1 carga marcial: magia custa –1 PM; gasta 1 carga arcana: +1d6 no dano de um ataque' },
      'poder-de-bardo': poderDe('bardo'),
      'danca-defensiva': { desde: 3, resumo: 'Gasta 1 carga marcial: +5 num teste de resistência; gasta 1 carga arcana: RD 10 contra um dano' },
      'arte-sublime': { desde: 7, resumo: 'Bravado Magimarcial e Dança Defensiva: uma carga extra do mesmo tipo dobra o efeito' },
      'crescendo-vitorioso': { desde: 20, resumo: 'Começa cada combate com 1 carga de cada; cargas marciais somam na CD das habilidades de bardo e as arcanas em ataque e dano' },
    },
  };

  // ---------------------------------------------------------------- Necromante (variante do arcanista, Heróis pp. 36–37)
  const necromante = {
    atributo: 'Int', pv1: 8, pvNivel: 2, pmNivel: 6,
    fixas: ['Misticismo', 'Vontade'], ou: [], quantidade: 2,
    lista: 'Conhecimento, Cura, Diplomacia, Enganação, Fortitude, Iniciativa, Intimidação, Intuição, Investigação, Nobreza, Ofício, Percepção',
    proficiencias: [],
    // Caminho do Necromante substitui o Caminho do Arcanista: Int sempre; 3 magias iniciais e uma por nível (como o arcanista básico);
    // aprende necromancia divina como arcana; nunca encantamento; ao menos metade das magias de necromancia
    magias: { tipo: 'arcana', atributo: 'int', iniciais: 3, aprende: 'todo', circulos: [5, 9, 13, 17], escolasProibidas: ['encantamento'], necromanciaDivina: true, metadeDaEscola: 'necromancia' },
    habilidades: {
      'caminho-do-necromante': { desde: 1, resumo: 'Para lançar, gasta PV iguais ao círculo máximo que vai usar (conexão com a morte, até o fim da cena); aprende necromancia divina como arcana, nunca encantamento; ao menos metade das magias de necromancia; atributo-chave Int' },
      'falar-com-mortos': { desde: 1, resumo: (n) => 'Usa Misticismo com mortos-vivos para mudar atitude e persuadir' + (n >= 3 ? '; padrão + 1 PM: conversa com um cadáver em alcance curto (como Voz Divina)' : '') },
      magias: { desde: 1, resumo: (n, E, c) => `Magias arcanas até o ${c || circulo5(n)}º círculo (Int, soma nos PM); ${3 + (n - 1)} magias conhecidas no ${n}º nível` },
      'animar-cadaver': { desde: 2, resumo: (n) => `Completa + 3 PM: cadáver Pequeno a Grande vira parceiro iniciante (fora do limite, um por vez)${n >= 11 ? '; 6 PM veterano, 9 PM mestre' : n >= 7 ? '; 6 PM veterano' : ''}; sacrificá-lo reduz um dano à metade` },
      'poder-de-arcanista': poderDe('arcanista'),
      // o bônus na CD só vale para magias de necromancia: fica no resumo (cdMagias do motor vale para todas)
      necrologia: {
        desde: 3,
        resumo: (n) => { const v = 2 + passos(n, 3, 4); return `+${v} em Cura, Fortitude e na CD das suas magias de necromancia`; },
        efeitos: (n) => { const v = 2 + passos(n, 3, 4); return [per('cura', v), per('fortitude', v)]; },
      },
      'distorcao-necrotica': { desde: 4, resumo: 'Uma magia conhecida de 1º círculo (não de necromancia) passa a ser de necromancia (só muda a escola e a aparência)' },
      necropotencia: { desde: 5, resumo: 'Pagando o dobro de PV na conexão: cada inimigo vivo levado a 0 PV por necromancia dá 2 PM temporários (até o nível por cena)' },
      'dominio-sobre-a-morte': { desde: 20, resumo: 'Magias de necromancia custam metade; matou criatura viva com necromancia, 2 PM: ergue-a como Servo Morto-Vivo (sem componente)' },
    },
  };

  // ---------------------------------------------------------------- Santo (variante do paladino, Heróis pp. 38–39)
  const santo = {
    atributo: 'For e Car', pv1: 20, pvNivel: 5, pmNivel: 4,
    fixas: ['Religião', 'Vontade'], ou: [], quantidade: 2,
    lista: 'Adestramento, Atletismo, Conhecimento, Cura, Diplomacia, Fortitude, Guerra, Iniciativa, Intuição, Luta, Ofício, Percepção',
    proficiencias: ['marcial', 'pesada', 'escudo'],
    // como o paladino, mas sem a opção "santo do bem" (Abençoado, p. 38)
    devoto: { obrigatorio: true, deuses: ['azgher', 'khalmyr', 'lena', 'lin-wu', 'marah', 'tanna-toh', 'thyatis', 'valkaria'], poderesConcedidos: 2 },
    habilidades: {
      abencoado: daBase('paladino', 'abencoado', 1, {
        resumo: 'Soma Car nos PM no 1º nível; devoto de Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis ou Valkaria com dois poderes concedidos (não pode ser "santo do bem")',
        efeitos: [{ t: 'pmAtr', a: 'car' }],
      }),
      'codigo-do-heroi': daBase('paladino', 'codigo-do-heroi', 1),
      'ladainha-de-combate': {
        desde: 1,
        resumo: (n) => {
          const k = 1 + passos(n, 1, 4);
          return 'Padrão + 2 PM, sustentada: aura de 9m; você e aliados +1 em ataque, dano e Defesa' + (k > 1 ? `; +2 PM por +1, até +${k} (${2 * k} PM)` : '')
            + (n >= 5 ? '; +1d8 de luz contra devotos de deuses só de energia negativa e criaturas malignas' : '') + (n >= 9 ? '; armas na aura com o encanto veloz' : '') + '; conta como Aura Sagrada';
        },
      },
      'poder-de-paladino': poderDe('paladino'),
      'santo-curandeiro': { desde: 2, resumo: (n) => 'Movimento + PM (até Car): o aliado mais ferido em alcance médio recupera 2d8 PV (luz) por PM' + (n >= 6 ? '; também remove abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo' : '') },
      'vaso-do-espirito': { desde: 3, resumo: 'Em teste de resistência, 1 PM: soma Car' },
      martir: { desde: 6, resumo: (n) => 'Aliado em alcance médio faz teste de resistência, 1 PM: soma seu Car no teste dele' + (n >= 12 ? '; 1/cena, se ainda falhar, você sofre o efeito no lugar dele' : '') },
      'pira-santa': { desde: 8, resumo: 'Com a Ladainha ativa, movimento + PM (até Car): o inimigo de maior ND em alcance médio sofre 2d8 de luz por PM e fica ofuscado 1 rodada (Fort CD Car reduz à metade)' },
      'vingador-santificado': { desde: 20, resumo: 'Ladainha com +5 PM: bônus dobrados; você e aliados na aura imunes a críticos e com RD 5 + Car' },
    },
  };

  // ---------------------------------------------------------------- Seteiro (variante do caçador, Heróis pp. 38–39)
  const seteiro = {
    atributo: 'For ou Des', pv1: 16, pvNivel: 4, pmNivel: 4,
    fixas: ['Pontaria', 'Sobrevivência'], ou: [], quantidade: 6,
    lista: 'Adestramento, Atletismo, Cavalgar, Cura, Fortitude, Furtividade, Iniciativa, Investigação, Luta, Ofício, Percepção, Reflexos',
    proficiencias: ['marcial'],
    nota: null, // a nota do caçador (Tabela 1-3 × página da classe) não vale para o seteiro
    habilidades: {
      'caminho-do-atirador': { desde: 1, resumo: 'Habilidades de seteiro de ataque e arma só funcionam com arcos e bestas' },
      'marca-da-presa': daBase('cacador', 'marca-da-presa', 1),
      'tiro-de-supressao': { desde: 1, resumo: 'Dano com arco ou besta na presa marcada: –1 cumulativo nas rolagens de dano dela, até os PM gastos na Marca (cena)' },
      'poder-de-cacador': poderDe('caçador'),
      evasao: { desde: 3, resumo: 'Reflexos que reduz o dano à metade: se passar, não sofre dano (sem armadura pesada nem imóvel)' },
      'disparo-constritor': { desde: 5, resumo: 'Ao mirar, 2 PM: desarmar, empurrar ou quebrar com um ataque à distância no turno' },
      'rajada-de-flechas': { desde: 10, resumo: 'Completa + 2 PM: um ataque contra cada inimigo num raio de 3m; dano único com +2 por acerto; gasta uma munição' },
      'evasao-aprimorada': { desde: 13, resumo: 'Reflexos que reduz o dano à metade: passou, nenhum dano; falhou, metade (sem armadura pesada nem imóvel)' },
      sentinela: { desde: 15, resumo: '1/rodada, a presa marcada acerta um aliado, 1 PM: você a ataca' },
      'mestre-do-disparo': { desde: 20, resumo: 'Marca da Presa como ação livre; 1/rodada, ataque com arco ou besta contra a presa dá um ataque adicional' },
    },
  };

  // ---------------------------------------------------------------- Usurpador (variante do clérigo, Heróis pp. 40–41)
  const usurpador = {
    atributo: 'Car', pv1: 16, pvNivel: 4, pmNivel: 5,
    fixas: ['Enganação', 'Vontade'], ou: [], quantidade: 2,
    lista: 'Atuação, Conhecimento, Cura, Diplomacia, Furtividade, Iniciativa, Intimidação, Intuição, Misticismo, Nobreza, Ofício, Percepção, Reflexos, Religião',
    proficiencias: [],
    devoto: { proibido: true },
    // não conhece magias (iniciais 0, nunca aprende); lança qualquer divina do círculo com Usurpar; Car soma nos PM
    magias: { tipo: 'divina', atributo: 'car', iniciais: 0, aprende: 'nenhuma', circulos: [5, 9, 13, 17], usurpar: true },
    poderesExcluidos: ['conhecimento-magico'],
    substituiAtributo: { sab: 'car' },
    habilidades: {
      'inimigo-dos-deuses': { desde: 1, resumo: 'Não pode ter devoção' },
      magias: { desde: 1, resumo: (n, E, c) => `Magias divinas até o ${c || circulo5(n)}º círculo (Car, soma nos PM); não conhece nem aprende magias (veja Usurpar)` },
      usurpar: { desde: 1, resumo: 'Lança qualquer magia divina de círculo acessível com Enganação (CD 20 + custo em PM; sem escolher 10; penalidade de armadura; –5 perto de símbolo sagrado visível); falhou, perde a magia e os PM' },
      'canalizacao-falsa': { desde: 2, resumo: 'Canaliza energia positiva e negativa, como devoto de um deus que canaliza ambas' },
      'poder-de-clerigo': Object.assign(poderDe('clérigo'), { resumo: 'Um poder de clérigo por nível, a partir do 2º (nunca Conhecimento Mágico); Car no lugar de Sab nos poderes de clérigo e concedidos' }),
      'discricao-divina': {
        desde: 3,
        resumo: (n) => `+${1 + passos(n, 3, 6)} em Enganação, Furtividade e testes de resistência`,
        efeitos: (n) => { const v = 1 + passos(n, 3, 6); return [per('enganacao', v), per('furtividade', v), { t: 'resist', v }]; },
      },
      'poder-capturado': { desde: 4, resumo: '1 hora + Enganação (CD 20, +5 por uso no dia): conta como devoto de um deus e recebe um poder concedido dele até o fim do dia (sem O&R)' },
      'roubo-divino': { desde: 20, resumo: 'Com Usurpar, cada 10 no teste de Enganação: –1 PM no custo e +1 na CD da magia' },
    },
  };

  // ---------------------------------------------------------------- Cavaleiro Vassalo (variante do cavaleiro, Heróis pp. 42–43)
  // Não tem Poder de Cavaleiro aberto: os poderes vêm das habilidades (escolhas 'poder' abaixo); semVagaDePoder avisa o integrador.
  const CAMINHO_VASSALO = 'classe.lorde:caminho';
  const caminhoV = (E) => (E || {})[CAMINHO_VASSALO];
  const poderCav = (rotulo) => ({ id: 'poder', tipo: 'poder', deClasse: true, rotulo });
  const vassalo = {
    atributo: 'For', pv1: 20, pvNivel: 5, pmNivel: 3,
    fixas: ['Fortitude', 'Luta'], ou: [], quantidade: 2,
    lista: 'Adestramento, Atletismo, Cavalgar, Diplomacia, Guerra, Iniciativa, Intimidação, Nobreza, Percepção, Vontade',
    proficiencias: ['marcial', 'escudo'],
    semVagaDePoder: true,
    habilidades: {
      'codigo-de-honra': daBase('cavaleiro', 'codigo-de-honra', 1),
      baluarte: daBase('cavaleiro', 'baluarte', 1),
      'jovem-pajem': {
        desde: 1, resumo: 'Treinado em Adestramento ou Ofício (armeiro)',
        escolhas: [{ id: 'pericia', tipo: 'pericias', quantidade: 1, lista: ['adestramento', 'oficio:armeiro'], rotulo: 'Jovem Pajem: Adestramento ou Ofício (armeiro)' }],
      },
      suserano: { desde: 1, resumo: 'Serve a um nobre: +5 em Diplomacia e Intimidação com vassalos dele de nível menor; alojamento e comida nas terras dele; sem suserano, perde todos os PM' },
      valete: {
        desde: 2, resumo: 'Treinado em Diplomacia ou Nobreza e um poder de cavaleiro',
        escolhas: [{ id: 'pericia', tipo: 'pericias', quantidade: 1, lista: ['diplomacia', 'nobreza'], rotulo: 'Valete: Diplomacia ou Nobreza' }, poderCav('Valete: poder de cavaleiro')],
      },
      // o +2 na Defesa com armadura pesada só vale para quem já tinha a proficiência (multiclasse): fica no resumo
      'escudeiro-aprendiz': {
        desde: 3, resumo: 'Treinado em Cavalgar e proficiência com armaduras pesadas (se já tinha: +2 na Defesa de armadura pesada)',
        efeitos: [{ t: 'treino', p: 'cavalgar' }, { t: 'proficiencia', v: 'pesada' }],
      },
      'guarda-do-castelo': {
        desde: 4, resumo: 'Treinado em Intuição e um poder de cavaleiro',
        efeitos: [{ t: 'treino', p: 'intuicao' }], escolhas: [poderCav('Guarda do Castelo: poder de cavaleiro')],
      },
      'vigilante-de-estradas': {
        desde: 5, resumo: (n) => `Habilidade Montaria (cavalo de guerra, parceiro ${n >= 11 ? 'mestre' : 'veterano'}; +5 em Adestramento e Cavalgar com ele) e treinado em Percepção`,
        efeitos: [{ t: 'treino', p: 'percepcao' }], concede: { classe: 'cavaleiro', id: 'caminho-do-cavaleiro', tipo: 'habilidade', opcao: 'montaria' },
      },
      'cavaleiro-do-reino': {
        desde: 6, resumo: 'Sir ou dame: uma arma, armadura ou escudo superior com duas melhorias e um poder de cavaleiro',
        escolhas: [{ id: 'item', tipo: 'itemLivre', limiteTS: null, melhorias: 2, rotulo: 'Cavaleiro do Reino: item superior com duas melhorias' }, poderCav('Cavaleiro do Reino: poder de cavaleiro')],
      },
      'sargento-do-reino': {
        desde: 7, resumo: 'Um poder de cavaleiro ou de guerreiro (como guerreiro do seu nível para pré-requisitos)',
        escolhas: [{ id: 'poder', tipo: 'poder', deClasse: true, classe: 'guerreiro', rotulo: 'Sargento do Reino: poder de cavaleiro ou de guerreiro' }],
      },
      'capitao-do-reino': {
        desde: 8, resumo: 'Poder Escudeiro e a habilidade Golpe Divino como paladino do seu nível (não é habilidade mágica)',
        concede: [{ classe: 'cavaleiro', id: 'escudeiro', tipo: 'poder' }, { classe: 'paladino', id: 'golpe-divino', tipo: 'habilidade', simulada: true }],
      },
      lorde: {
        desde: 9,
        escolhas: (n, E) => {
          const l = [{ id: 'caminho', tipo: 'opcao', opcoes: ['soldado', 'governante'], rotulo: 'Lorde: Caminho do Soldado ou do Governante' }];
          const c = caminhoV(E);
          if (c === 'soldado') l.push({ id: 'poder', tipo: 'poder', classe: 'guerreiro', rotulo: 'Caminho do Soldado: poder de guerreiro (como guerreiro do seu nível)' });
          if (c === 'governante') l.push({ id: 'poder', tipo: 'poder', classe: 'nobre', rotulo: 'Caminho do Governante: poder de nobre (como nobre do seu nível)' });
          return l;
        },
        resumo: (n, E) => {
          const c = caminhoV(E);
          return 'Feudo: poder Autoridade Feudal (se já tinha, convoca parceiro veterano)' + (c === 'soldado' ? '; Caminho do Soldado: um poder de guerreiro' : c === 'governante' ? '; Caminho do Governante: um poder de nobre' : '; escolha o Caminho do Soldado ou do Governante');
        },
        concede: { classe: 'cavaleiro', id: 'autoridade-feudal', tipo: 'poder' },
      },
      barao: { desde: 10, resumo: 'Poder Título e um domínio de nível 1 (se já tinha domínio, uma construção gratuita)', concede: { classe: 'cavaleiro', id: 'titulo', tipo: 'poder' } },
      visconde: {
        desde: 11,
        resumo: (n, E) => (caminhoV(E) === 'soldado' ? 'Soldado: +1 PV por nível de vassalo' : caminhoV(E) === 'governante' ? 'Governante: +1 em Inteligência' : 'Soldado: +1 PV por nível de vassalo; Governante: +1 em Inteligência'),
        efeitos: (n, E) => (caminhoV(E) === 'soldado' ? [{ t: 'pvNivel', v: 1 }] : caminhoV(E) === 'governante' ? [{ t: 'atr', a: 'int', v: 1 }] : []),
      },
      conde: {
        desde: 12, resumo: 'Orçamento de T$ 30.000 em itens mágicos por aventura (devolvidos no fim) e um poder de cavaleiro ou geral',
        escolhas: [{ id: 'poder', tipo: 'poder', deClasse: true, geral: true, rotulo: 'Conde: poder de cavaleiro ou geral' }],
      },
      marques: {
        desde: 13,
        resumo: (n, E) => (caminhoV(E) === 'soldado' ? 'Soldado: RD 5 e +2 na Defesa' : caminhoV(E) === 'governante' ? 'Governante: soma Car nos testes de resistência' : 'Soldado: RD 5 e +2 na Defesa; Governante: Car nos testes de resistência'),
        efeitos: (n, E) => (caminhoV(E) === 'soldado' ? [{ t: 'rd', v: 5 }, { t: 'defesa', v: 2 }]
          : caminhoV(E) === 'governante' ? ['fortitude', 'reflexos', 'vontade'].map((p) => ({ t: 'somaAtrPericia', p, a: 'car' })) : []),
      },
      duque: { desde: 14, resumo: 'Autoridade Feudal convoca parceiro um passo acima; um poder de cavaleiro', escolhas: [poderCav('Duque: poder de cavaleiro')] },
      arquiduque: { desde: 15, resumo: '1/rodada, criatura inteligente lhe causa dano, 5 PM: o dano vira 0' },
      'conselheiro-real': {
        desde: 16, resumo: 'Um poder de cavaleiro e uma magia divina de até 4º círculo (Car)',
        escolhas: [poderCav('Conselheiro Real: poder de cavaleiro'), { id: 'magia', tipo: 'magia', circulo: 4, ateCirculo: true, tipoMagia: 'divina', atributos: ['car'], rotulo: 'Conselheiro Real: magia divina de até 4º círculo (Car)' }],
      },
      'rei-mercenario': {
        desde: 17,
        escolhas: (n, E) => {
          const c = caminhoV(E);
          const atrs = c === 'soldado' ? ['for', 'des', 'con'] : c === 'governante' ? ['int', 'sab', 'car'] : null;
          return atrs ? [{ id: 'atributos', tipo: 'atributos', quantidade: 3, valor: 1, repetir: true, atributos: atrs, rotulo: `Rei Mercenário: 3 pontos em ${c === 'soldado' ? 'For, Des e Con' : 'Int, Sab e Car'} (à vontade)` }] : [];
        },
        resumo: (n, E) => (caminhoV(E) === 'soldado' ? 'Soldado: 3 pontos de atributo em For, Des e Con' : caminhoV(E) === 'governante' ? 'Governante: 3 pontos de atributo em Int, Sab e Car' : '3 pontos de atributo conforme o caminho'),
      },
      rei: { desde: 18, resumo: '+1 em Carisma e um poder de cavaleiro', efeitos: [{ t: 'atr', a: 'car', v: 1 }], escolhas: [poderCav('Rei: poder de cavaleiro')] },
      'alto-rei': { desde: 19, resumo: 'Orçamento de itens mágicos sobe para T$ 100.000; limite de parceiros +2' },
      imperador: {
        desde: 20, resumo: '+1 em dois atributos diferentes e uma magia divina de até 5º círculo (Car)',
        escolhas: [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: 'Imperador: +1 em dois atributos diferentes' }, { id: 'magia', tipo: 'magia', circulo: 5, ateCirculo: true, tipoMagia: 'divina', atributos: ['car'], rotulo: 'Imperador: magia divina de até 5º círculo (Car)' }],
      },
    },
  };

  // ---------------------------------------------------------------- Ventanista (variante do ladino, Heróis pp. 44–45)
  const ventanista = {
    atributo: 'Des ou Int', pv1: 12, pvNivel: 3, pmNivel: 4,
    fixas: ['Ladinagem', 'Reflexos'], ou: [], quantidade: 8,
    lista: 'Acrobacia, Atletismo, Atuação, Cavalgar, Conhecimento, Diplomacia, Enganação, Furtividade, Iniciativa, Intimidação, Intuição, Investigação, Jogatina, Nobreza, Ofício, Percepção, Pilotagem',
    proficiencias: [],
    // Truques do Ofício: arcanas de encantamento e ilusão, círculos no 6º/10º/14º, 2 iniciais + 1 por nível par, armadura leve sem teste, Int
    magias: { tipo: 'arcana', atributo: 'int', iniciais: 2, aprende: 'par', circulos: [6, 10, 14], escolasFixas: ['encantamento', 'ilusao'], armaduraLeve: true, simuladas: true },
    habilidades: {
      charme: { desde: 1, resumo: 'Soma Car nos PM; em teste de perícia (não ataque), PM à escolha (até Car): +2 por PM', efeitos: [{ t: 'pmAtr', a: 'car' }] },
      'truques-do-oficio': { desde: 1, resumo: (n, E, c) => `Magias arcanas de encantamento e ilusão até o ${c || circulo4(n)}º círculo (Int); ${2 + Math.floor(n / 2)} conhecidas no ${n}º nível; armadura leve sem teste; magias simuladas (não é habilidade mágica)` },
      evasao: daBase('ladino', 'evasao', 2),
      'poder-de-ladino': poderDe('ladino'),
      'disfarce-elaborado': { desde: 3, resumo: (n) => { const k = 1 + passos(n, 3, 6); return `Disfarçado (Enganação), usa ${k > 1 ? `até ${k} poderes` : 'um poder'} ligado${k > 1 ? 's' : ''} ao disfarce (exceto da Tormenta) com –3 PM por poder`; } },
      'esquiva-sobrenatural': daBase('ladino', 'esquiva-sobrenatural', 4),
      'virar-a-casaca': { desde: 7, resumo: 'Disfarçado, 1 PM: tira o disfarce e se esconde com Enganação, mesmo sem camuflagem ou cobertura' },
      'olhos-nas-costas': daBase('ladino', 'olhos-nas-costas', 8),
      'evasao-aprimorada': daBase('ladino', 'evasao-aprimorada', 10),
      'provocacao-ousada': { desde: 11, resumo: '1º turno da cena, completa: inimigos +2 em Percepção, Sobrevivência e Vontade contra você; você recupera 2 PM no início dos turnos (até o nível por cena)' },
      'o-grande-golpe': { desde: 20, resumo: 'No início da aventura escolhe magias (arcanas ou divinas) em número igual à Int, cada uma com um tipo de cena; nesse tipo de cena lança sem PM (limite 20, Int)' },
    },
  };

  // ---------------------------------------------------------------- Frade (Deuses de Arton pp. 38–41)
  const frade = {
    atributo: 'Sab', pv1: 12, pvNivel: 3, pmNivel: 6,
    fixas: ['Religião', 'Vontade'], ou: [], quantidade: 4,
    lista: 'Adestramento, Atuação, Conhecimento, Cura, Diplomacia, Fortitude, Guerra, Iniciativa, Intimidação, Intuição, Investigação, Misticismo, Ofício, Percepção, Nobreza',
    proficiencias: [],
    // Devoto Fiel (p. 39): deus maior com DOIS poderes concedidos, ou o Panteão (nenhum poder; não usa armas cortantes nem perfurantes;
    // maça; energia à escolha, permanente)
    devoto: { obrigatorio: true, poderesConcedidos: 2, deuses: 'maior', panteao: true },
    // lança com armadura leve; com armadura pesada faz o teste de Misticismo de um arcano (p. 39)
    magias: { tipo: 'divina', atributo: 'sab', iniciais: 3, aprende: 'todo', circulos: [5, 9, 13, 17], armaduraLeve: true },
    habilidades: {
      'devoto-fiel': { desde: 1, resumo: 'Devoto de um deus maior com dois poderes concedidos, ou do Panteão (sem poder concedido, não usa armas cortantes nem perfurantes, maça, energia à escolha)' },
      erudicao: { desde: 1, resumo: 'Em teste de perícia (não ataque), PM à escolha (até Int): +2 por PM' },
      magias: { desde: 1, resumo: (n, E, c) => `Magias divinas até o ${c || circulo5(n)}º círculo (Sab, soma nos PM); ${3 + (n - 1)} magias conhecidas no ${n}º nível; armadura leve sem teste, pesada com teste de Misticismo` },
      versiculario: { desde: 2, resumo: '1/dia, 1 hora de estudo: magias em número igual à Int (até o nível) ganham +1 PM para aprimoramentos até o dia seguinte (novo livro: 1 semana e T$ 100)' },
      'poder-de-frade': poderDe('frade'),
      'dadiva-da-fe': { desde: 5, resumo: (n) => `Movimento + até 2 PM por círculo acessível (cena): o símbolo sagrado empunhado projeta aura de ${n >= 20 ? 30 : 9}m; criaturas à escolha recebem RD (energia positiva) ou bônus no dano (negativa) igual à metade dos PM gastos` },
      'solo-santificado': { desde: 20, resumo: 'Dádiva da Fé com raio de 30m; os afetados somam o bônus também na CD das próprias habilidades' },
    },
  };

  Object.assign((M.classes = M.classes || {}), {
    treinador, alquimista, atleta, burgues, duelista, ermitao, inovador, 'machado-de-pedra': machadoDePedra, magimarcialista, necromante, santo, seteiro, usurpador, vassalo, ventanista, frade,
  });

  /*
   * Poderes de classe que mudam número fixo da ficha ou pedem um parâmetro (os demais ficam só no texto).
   * Os de Heróis pp. 54–77 entram nas classes do Livro Básico; o montar.js passa os da base às variantes.
   */
  const P = (M.poderesClasse = M.poderesClasse || {});
  const aumentoDeAtributo = { parametro: { tipo: 'atributo', rotulo: 'Atributo' } };

  Object.assign((P.arcanista = P.arcanista || {}), {
    // a magia divina de cada círculo acessível fica a cargo do jogador
    'apoteose-celestial': { efeitos: [{ t: 'atr', a: 'sab', v: 1 }, { t: 'atr', a: 'con', v: -1 }], resumo: 'Sab +1 e Con –1; aprende uma magia divina de cada círculo acessível' },
  });
  Object.assign((P.barbaro = P.barbaro || {}), {
    // conferir: "+1 PM a cada nível ímpar" (de bárbaro ou de personagem?) — fica no resumo; a magia é a do animal totêmico (Sab)
    espiritualista: {
      escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', ids: ['augurio', 'voz-divina', 'mapear', 'fisico-divino', 'localizacao', 'camuflagem-ilusoria', 'vestimenta-da-fe', 'soco-de-arsenal'], atributos: ['sab'], rotulo: 'Espiritualista: a magia do seu animal totêmico (Sab)' }],
      resumo: '+1 PM a cada nível ímpar; magia do animal totêmico (Sab), lançada e sustentada mesmo em fúria',
    },
  });
  Object.assign((P.bucaneiro = P.bucaneiro || {}), {
    'charme-cafajeste': { efeitos: [{ t: 'magia', id: 'enfeiticar', atr: 'car', nota: 'magia simulada (não é habilidade mágica); CD +2 contra inamistosos e +5 contra hostis' }] },
  });
  Object.assign((P.cacador = P.cacador || {}), {
    'heroi-do-povo': { efeitos: [{ t: 'defesa', v: 2 }, { t: 'resist', v: 2 }] },
    'elo-com-a-natureza-maior': {
      repetivel: true,
      escolhas: [1, 2].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', ids: ['abencoar-alimentos', 'acalmar-animal', 'alarme', 'aviso', 'conjurar-armadilha', 'detectar-ameacas', 'orientacao', 'suporte-ambiental'], atributos: ['sab'], rotulo: `Elo com a Natureza Maior: ${k}ª magia (Sab)` })),
    },
  });
  Object.assign((P.cavaleiro = P.cavaleiro || {}), {
    'grao-mestre': { efeitos: [per('diplomacia', 5), per('nobreza', 5)] },
  });
  Object.assign((P.clerigo = P.clerigo || {}), {
    'acolito-escudeiro': { efeitos: [per('religiao', 2)], resumo: 'Acólito escudeiro (parceiro fora do limite); +2 em Religião; uma magia de 1º círculo custa –1 PM; 1 PM usa esotérico ou catalisador do inventário' },
  });
  Object.assign((P.druida = P.druida || {}), {
    'xama-mistico': { efeitos: [{ t: 'pmNivel', v: 1 }, { t: 'cdMagias', v: 1 }], resumo: '+1 PM por nível de druida, uma escola de magia a mais e +1 na CD das magias' },
  });
  Object.assign((P.guerreiro = P.guerreiro || {}), {
    'analise-tatica': { efeitos: [per('guerra', 2)] },
    'defesa-estrategica': { efeitos: [{ t: 'defesaAtrLimitado', a: 'int' }] }, // sem armadura pesada nem imóvel
    'soldado-de-infantaria': { efeitos: [{ t: 'desloc', v: 3 }, { t: 'carga', v: 6 }] },
    'velho-de-guerra': { efeitos: [per('intimidacao', 5), { t: 'imunidade', v: 'medo' }] },
  });
  Object.assign((P.ladino = P.ladino || {}), {
    'senhor-do-submundo': { efeitos: [per('intimidacao', 5), { t: 'imunidade', v: 'medo' }] },
    'truque-de-palco': {
      escolhas: [1, 2, 3].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'arcana', aprimoramento: 'truque', atributos: ['int'], rotulo: `Truque de Palco: ${k}ª magia arcana de 1º círculo com o aprimoramento truque (Int)` })),
      resumo: 'Três magias arcanas de 1º círculo com o aprimoramento truque (Int), só com esse aprimoramento; magias simuladas',
    },
  });
  Object.assign((P.nobre = P.nobre || {}), {
    'lider-energico': { efeitos: [{ t: 'somaAtrPericia', p: 'iniciativa', a: 'car' }] },
  });
  Object.assign((P.paladino = P.paladino || {}), {
    // nova Virtude Paladinesca (conta no quadro Virtudes Paladinescas, LB p. 84)
    'virtude-paladinesca-paciencia': { virtude: true, resumo: 'Rodada de combate sem ter agido (exceto reações): +2 em testes de perícia e na Defesa' },
    'manto-de-batalha': { resumo: 'Aprende Vestimenta da Fé, com aprimoramentos como um clérigo do seu nível', concede: { tipo: 'magia', id: 'vestimenta-da-fe' } },
  });

  // Treinador (Heróis pp. 17–19)
  const MASCOTES = { 'águia real': [], 'bicho preguiça': [], 'camundongo espiritual': [], 'fada-borboleta': [], 'gekko malhado': [{ t: 'defesa', v: 2 }, per('reflexos', 2)], 'mico-leão dourado': [], minivaca: [{ t: 'ataque', v: 1 }], ossinhos: ['corte', 'frio', 'perfuração'].map((tipo) => ({ t: 'rd', v: 2, tipo })) };
  Object.assign((P.treinador = P.treinador || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    'convocar-enxame': { efeitos: [{ t: 'magia', id: 'enxame-de-pestes', atr: 'car', nota: 'magia simulada (não é habilidade mágica); aprimoramentos como um clérigo do seu nível' }] },
    // quadro Mascotes (p. 19): os benefícios valem para você e para os melhores amigos
    mascote: { parametro: { tipo: 'opcao', opcoes: Object.keys(MASCOTES), rotulo: 'Mascote' }, porOpcao: MASCOTES, repetivel: true },
  });

  // Frade (Deuses pp. 40–41)
  // Autoridade Eclesiástica (Deuses p. 22): parte fixa (+5 em Diplomacia e Intimidação com devotos do deus, condicional)
  // e o benefício do deus. Só os benefícios que mudam número fixo da ficha viram efeito; deus = id do domínio de divindades.
  const AUTORIDADE_POR_DEUS = {
    aharadak: { efeitos: [{ t: 'magia', id: 'sussurros-insanos', atr: 'sab', nota: 'como magia divina' }] },
    allihanna: { efeitos: [per('adestramento', 5), per('cavalgar', 5)] },
    azgher: { efeitos: [per('sobrevivencia', 5)] },
    kallyadranoch: { efeitos: [per('intimidacao', 5)] },
    lena: { concede: { tipo: 'poder', id: 'aparencia-inofensiva', seJaTem: 'CD +2 para resistir a ele' } },
    marah: { efeitos: [{ t: 'atr', a: 'car', v: 1 }] },
    'tanna-toh': { efeitos: [per('conhecimento', 5)] }, // e +5 para identificar criatura, item e magia
  };
  Object.assign((P.frade = P.frade || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    'conhecimento-magico': { efeitos: [{ t: 'magiasExtras', v: 2 }] }, // repetível
    'autoridade-eclesiastica': { porDivindade: AUTORIDADE_POR_DEUS, resumo: 'Posição formal na igreja: efeitos pela divindade (Deuses p. 22)' },
  });
  Object.assign(P.clerigo, {
    // versão de Deuses de Arton (p. 22) da Autoridade Eclesiástica; vale também para o frade (5º nível)
    'autoridade-eclesiastica-deuses': { porDivindade: AUTORIDADE_POR_DEUS, resumo: '+5 em Diplomacia e Intimidação com devotos do seu deus e o benefício específico da divindade' },
  });
})(typeof window !== 'undefined' ? window : globalThis);
