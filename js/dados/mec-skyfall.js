/*
 * Mecânica do Skyfall RPG: O Mundo das Quedas (suplemento para T20, HTML do usuário).
 * Texto literal em dados/fonte/skyfall.texto.json (mesmos ids). Páginas = o "p. N" do HTML.
 *
 * Convenções (as do Ghanor e de mec-classes-lb*.js):
 *   - resumo/efeitos/escolhas podem ser funções (n, E): n = nível do personagem (legado, maldição, poderes
 *     concedidos) ou nível do personagem quando entrou na trilha; E = escolhas do estado.
 *   - Chaves das escolhas em E:
 *       dom de legado ........ 'legado.<habilidade>:<escolha>'  (aceita 'raca.<habilidade>:<escolha>' se o motor
 *                              tratar o legado como raça); escolhas do próprio legado: 'legado:<escolha>' / 'raca:<escolha>'
 *       habilidade de maldição 'maldicao.<habilidade>:<escolha>'
 *       poder ................ 'poder.<poder>:<escolha>'
 *       trilha ............... 'trilha.<trilha>:<escolha>' (habilidade de trilha) e 'trilha.<trilha>.avancado:<escolha>'
 *   - Só vira efeito o que muda número fixo da ficha; ativável, situacional e narrativo fica no resumo.
 *   - Tipos de dano em rd sem acento, como em mec-classes-lb1.js: acido, eletricidade, fogo, frio, trevas.
 *   - Campos além do ESQUEMA (o motor precisa tratar; ver dados/fonte/skyfall.RELATORIO.md):
 *       repetivel ......... n.º de vezes que o poder pode ser escolhido (true = sem limite)
 *       concede ........... {classe?, id, tipo, nivel?, requer?, seJaTem?} habilidade/poder/magia de T20 que vem junto;
 *                           seJaTem = efeitos no lugar, se o personagem já tiver
 *       mesmaDe ........... a habilidade é a mesma de T20 (não somar duas vezes)
 *       magiaMenos1PM ..... se aprender de novo a magia dada, ela custa –1 PM
 *       porPoderDeMaldicao  efeitos somados uma vez por poder da maldição (Sangue Contaminado)
 *       cdEstabilizar ..... CD dos testes de estabilizar (Sombrio: 7; regra geral 10)
 *       trilhas: concedePoderes (ids de poderesAvancado/poderes que o Avançado dá direto), poderesAvancado,
 *                concedidos (n.º de poderes concedidos da Deusa), talentos, maestrias, poderesExtras, semEscudo;
 *                habilidade/avancado recebem (n, E, ctx), ctx = { ativo(fonte) } (livros ligados)
 *       itens ............. item que o poder dá ({nome, espacos}, como nas origens)
 *       limitadoNivel ..... em somaAtrPericia: o atributo somado é limitado pelo nível
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const { per, TERRENOS } = H;

  // ---------------------------------------------------------------- ajudantes
  const pega = (E, ...chaves) => { for (const k of chaves) if (E && E[k] != null && E[k] !== '') return E[k]; return undefined; };
  const escLeg = (E, hid, eid) => pega(E, `legado.${hid}:${eid}`, `raca.${hid}:${eid}`);
  const escLegado = (E, eid) => pega(E, `legado:${eid}`, `raca:${eid}`);
  const escMal = (E, hid, eid) => pega(E, `maldicao.${hid}:${eid}`);
  const escPod = (E, pid, eid) => pega(E, `poder.${pid}:${eid}`);
  const escTri = (E, tid, eid) => pega(E, `trilha.${tid}:${eid}`);
  const escTriAv = (E, tid, eid) => pega(E, `trilha.${tid}.avancado:${eid}`);
  const magia = (id, atr) => ({ t: 'magia', id, atr });
  const oficioDe = (v) => (v ? (String(v).startsWith('oficio') ? String(v) : 'oficio:' + v) : null);

  // Atributo-chave das magias de legado e maldição (p. 8): Car, Int ou Sab, escolhido na criação e fixo.
  // Os poderes que já dizem o atributo usam o do livro ("Muitos legados já informam qual atributo é usado").
  const ATR_MAGIA = { Carisma: 'car', Inteligência: 'int', Sabedoria: 'sab', car: 'car', int: 'int', sab: 'sab' };
  const ESCOLHA_ATR_MAGIA = { id: 'atributo-magias', tipo: 'opcao', opcoes: ['Carisma', 'Inteligência', 'Sabedoria'], rotulo: 'Atributo-chave das magias de legado e maldição (Car, Int ou Sab; p. 8)' };
  const atrLegado = (E, padrao = 'car') => ATR_MAGIA[escLegado(E, 'atributo-magias')] || padrao;

  // Bônus de atributo dos legados (p. 9): +1 em três atributos diferentes OU +2 em um, +1 em outro e –1 em um terceiro.
  const OP_TRES = '+1 em três atributos diferentes';
  const OP_DOIS = '+2 em um atributo, +1 em outro e –1 em um terceiro';
  const ESC_TRES = [{ id: 'atributos', tipo: 'atributos', quantidade: 3, valor: 1, rotulo: OP_TRES }];
  const ESC_DOIS = [
    { id: 'atributo-mais-2', tipo: 'atributos', quantidade: 1, valor: 2, rotulo: '+2 em um atributo' },
    { id: 'atributo-mais-1', tipo: 'atributos', quantidade: 1, valor: 1, rotulo: '+1 em outro atributo', diferenteDe: ['atributo-mais-2'] },
    { id: 'atributo-menos-1', tipo: 'atributos', quantidade: 1, valor: -1, rotulo: '–1 em um terceiro atributo', diferenteDe: ['atributo-mais-2', 'atributo-mais-1'] },
  ];
  M.regraAtributosLegado = {
    'tres-mais-um': { rotulo: OP_TRES, escolhas: ESC_TRES },
    'mais-dois-mais-um-menos-um': { rotulo: OP_DOIS, escolhas: ESC_DOIS },
  };
  const escolhasLegado = (n, E) => [
    { id: 'regra-atributos', tipo: 'opcao', opcoes: [OP_TRES, OP_DOIS], rotulo: 'Bônus de atributo do legado (p. 9)' },
    ...(escLegado(E, 'regra-atributos') === OP_DOIS ? ESC_DOIS : ESC_TRES),
    ESCOLHA_ATR_MAGIA,
  ];
  // tamanho e deslocamento: tabela da p. 9; todos os legados são humanoides; todo personagem fala o comum + (1 + Int) idiomas (p. 6)
  const base = (tamanho, desloc) => ({
    atributos: `${OP_TRES} ou ${OP_DOIS} (p. 9)`,
    escolhas: escolhasLegado,
    tamanho, deslocamento: desloc, tipo: 'humanoide',
    idiomas: { fixos: ['comum'], adicionais: { base: 1, atributo: 'int' } },
    poderesNaCriacao: 2, // "Ao criar um personagem, você escolhe dois entre os poderes de legado listados" (p. 8)
    efeitos: [{ t: 'tipoCriatura', v: 'humanoide' }, { t: 'idioma', v: 'comum' }, ...(tamanho ? [{ t: 'tamanho', v: tamanho }] : []), ...(desloc ? [{ t: 'deslocBase', v: desloc }] : [])],
  });

  // cores de Herança Cromática (Tabela 1-3, p. 11) e Coração Elemental (Tabela 1-2, p. 19)
  const CORES = ['Vermelhas', 'Brancas', 'Azuis', 'Verdes', 'Pretas'];
  const efeitoCor = (cor) => ({
    Vermelhas: [{ t: 'rd', v: 10, tipo: 'fogo' }],
    Brancas: [{ t: 'rd', v: 10, tipo: 'frio' }],
    Azuis: [{ t: 'rd', v: 10, tipo: 'eletricidade' }],
    Verdes: [{ t: 'resistContra', contra: 'veneno', v: 5 }],
    Pretas: [{ t: 'rd', v: 10, tipo: 'acido' }],
  }[cor] || []);
  const TEXTO_COR = { Vermelhas: 'redução de fogo 10', Brancas: 'redução de frio 10', Azuis: 'redução de eletricidade 10', Verdes: 'resistência a veneno +5', Pretas: 'redução de ácido 10' };

  const PERICIAS = 'acrobacia adestramento atletismo atuacao cavalgar conhecimento cura diplomacia enganacao fortitude furtividade guerra iniciativa intimidacao intuicao investigacao jogatina ladinagem luta misticismo nobreza oficio percepcao pilotagem pontaria reflexos religiao sobrevivencia vontade'.split(' ');
  const PERICIAS_CAR_INT_SAB = ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina', 'conhecimento', 'guerra', 'investigacao', 'misticismo', 'nobreza', 'oficio', 'cura', 'intuicao', 'percepcao', 'religiao', 'sobrevivencia', 'vontade'];
  const passo3 = (n, a, b) => (n >= b ? 6 : n >= a ? 4 : 2); // +2, +4 a partir de a, +6 a partir de b

  // ---------------------------------------------------------------- legados (pp. 10–21)
  M.legados = {
    anuro: {
      ...base(null, null), // tamanho e deslocamento vêm da escolha de Língua Versátil (Pequeno 6m ou Médio 9m)
      habilidades: {
        'lingua-versatil': {
          resumo: (n, E) => `Sacar/guardar e manipular item com a língua como ação livre (1/turno); ${escLeg(E, 'lingua-versatil', 'tamanho') === 'Pequeno' ? 'Pequeno: 6m e +2 em Acrobacia' : escLeg(E, 'lingua-versatil', 'tamanho') === 'Médio' ? 'Médio: 9m' : 'Pequeno (6m, +2 em Acrobacia) ou Médio (9m)'}`,
          escolhas: [{ id: 'tamanho', tipo: 'opcao', opcoes: ['Pequeno', 'Médio'], rotulo: 'Tamanho do anuro (Língua Versátil)' }],
          efeitos: (n, E) => {
            const t = escLeg(E, 'lingua-versatil', 'tamanho');
            if (t === 'Pequeno') return [{ t: 'tamanho', v: 'Pequeno' }, { t: 'deslocBase', v: 6 }, per('acrobacia', 2)];
            if (t === 'Médio') return [{ t: 'tamanho', v: 'Médio' }, { t: 'deslocBase', v: 9 }];
            return [];
          },
        },
      },
    },
    draco: {
      ...base('Médio', 9),
      habilidades: {
        'heranca-cromatica': {
          resumo: (n, E) => { const c = escLeg(E, 'heranca-cromatica', 'cor'); return `+1 na Defesa; ${c ? c.toLowerCase() + ': ' + TEXTO_COR[c] : 'escolha a cor das escamas (Tabela 1-3)'}`; },
          escolhas: [{ id: 'cor', tipo: 'opcao', opcoes: CORES, rotulo: 'Cor das escamas (Herança Cromática)' }],
          efeitos: (n, E) => [{ t: 'defesa', v: 1 }, ...efeitoCor(escLeg(E, 'heranca-cromatica', 'cor'))],
        },
      },
    },
    elfe: {
      ...base('Médio', 9),
      habilidades: {
        adaptavel: { resumo: 'Treinado em duas perícias à escolha', escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 2, rotulo: 'Adaptável: duas perícias' }] },
      },
    },
    gnomo: {
      ...base('Pequeno', 6),
      habilidades: {
        'conexao-com-o-anima': {
          resumo: (n, E) => `Animal espectral (não interage, fica a até 1,5m); +2 em ${escLeg(E, 'conexao-com-o-anima', 'pericia') || 'uma perícia (exceto Luta e Pontaria)'}`,
          escolhas: [{ id: 'pericia', tipo: 'pericia', lista: PERICIAS.filter((p) => p !== 'luta' && p !== 'pontaria'), rotulo: 'Conexão com o Ânima: +2 numa perícia (exceto Luta e Pontaria)' }],
          efeitos: (n, E) => { const p = escLeg(E, 'conexao-com-o-anima', 'pericia'); return p ? [per(p, 2)] : []; },
        },
        // mesmo nome da habilidade de T20 (druida/caçador): "Caso receba esta habilidade novamente, recebe +2 em Adestramento"
        'empatia-selvagem': { resumo: 'Fala com animais por linguagem corporal; Adestramento para mudar atitude e pedir favores; se receber de novo, +2 em Adestramento', mesmaDe: { classe: 'druida', id: 'empatia-selvagem' } },
      },
    },
    'humani-maresia': {
      ...base('Médio', 9),
      habilidades: {
        'tradicao-oral': { resumo: '+2 em testes para lembrar fatos ou informações (transmitidas oralmente)' },
        'em-constante-movimento': { resumo: 'Imune a enredado; deslocamento nunca abaixo de 3m; 1 PM: ignora terreno difícil (cena)', efeitos: [{ t: 'imunidade', v: 'enredado' }] },
      },
    },
    'humani-mortalha': {
      ...base('Médio', 9),
      habilidades: {
        'tradicao-oral': { resumo: '+2 em testes para lembrar fatos ou informações (transmitidas oralmente)' },
        'a-morte-e-minha-companheira': { resumo: 'Na criação, rola d20 até ter três resultados abaixo de 10: são, em ordem, os testes de estabilizar (nada os muda); 1/cena, criatura morre em alcance curto: +1 PM temporário por nível' },
      },
    },
    kishin: {
      ...base('Médio', 9),
      habilidades: {
        // o livro diz "7ª nível"; lido como 7º
        'colera-ardente': { resumo: (n) => `+${passo3(n, 7, 15)} de dano enquanto não estiver com os PV máximos (+2; +4 no 7º; +6 no 15º)` },
      },
    },
    sanguir: {
      ...base('Médio', 9),
      habilidades: {
        'meia-vida': {
          resumo: 'Conta como morto-vivo para efeitos (continua humanoide); redução de trevas 10; 1 min bebendo sangue: alvo debilitado e recuperação +1 categoria se descansar no dia',
          efeitos: [{ t: 'rd', v: 10, tipo: 'trevas' }, { t: 'nota', v: 'Meia-Vida: conta como morto-vivo para efeitos (mantém o tipo humanoide)' }],
        },
      },
    },
    tora: {
      ...base('Médio', 9),
      habilidades: {
        'resiliencia-da-mae-terra': { resumo: '+3 PV no 1º nível e +1 PV por nível seguinte; +2 em testes de manobra para se defender', efeitos: [{ t: 'pv1', v: 3 }, { t: 'pvNivelSeguinte', v: 1 }] },
      },
    },
    urodelo: {
      ...base('Pequeno', 6),
      habilidades: {
        'coracao-elemental': {
          resumo: (n, E) => { const c = escLeg(E, 'coracao-elemental', 'cor'); return `+2 em Misticismo; ${c ? c.toLowerCase() + ': ' + TEXTO_COR[c] : 'escolha a cor das pintinhas (Tabela 1-2)'}`; },
          escolhas: [{ id: 'cor', tipo: 'opcao', opcoes: CORES, rotulo: 'Cor das pintinhas (Coração Elemental)' }],
          efeitos: (n, E) => [per('misticismo', 2), ...efeitoCor(escLeg(E, 'coracao-elemental', 'cor'))],
        },
      },
    },
    walshie: {
      ...base('Pequeno', 6),
      habilidades: {
        'acredite-e-minha-sorte': { resumo: '1/rodada: refaz um teste em que o dado deu 1' },
      },
    },
    tatsunoko: {
      ...base('Pequeno', 6),
      habilidades: {
        'invisibilidade-social': { resumo: 'Depois de 10 min de serventia clara, 1 PM: socialmente invisível enquanto continuar a atividade (quebra com ação ofensiva)' },
      },
    },
  };

  // ---------------------------------------------------------------- maldições (pp. 22–23): no máximo uma; duas habilidades fixas
  M.maldicoes = {
    aetherideo: {
      habilidades: {
        // –1 base e –1 por poder de aetherídeo; Natureza Volátil conta como um (p. 22): –2 de saída
        'sangue-contaminado': {
          resumo: '–1 em testes de resistência contra efeitos mágicos, –1 a mais por poder de aetherídeo (Natureza Volátil conta: –2 de saída)',
          efeitos: [{ t: 'resistContra', contra: 'efeitos mágicos', v: -2 }],
          porPoderDeMaldicao: [{ t: 'resistContra', contra: 'efeitos mágicos', v: -1 }],
        },
        'natureza-volatil': { resumo: '+1 em todo bônus de perícia, dano, cura, atributo ou Defesa que receber de magias; conta como poder de aetherídeo', contaComoPoderDeMaldicao: true },
      },
    },
    gorgon: {
      habilidades: {
        'cria-das-erinias': { resumo: 'Tipo monstro; se olhar nos próprios olhos, fica atordoada 1 rodada (e cresce uma serpente)', efeitos: [{ t: 'tipoCriatura', v: 'monstro' }] },
        'olhar-atordoante': { resumo: 'Movimento + 1 PM: alvo em alcance curto faz Fortitude (CD Car) ou fica atordoado 1 rodada; imune por um dia' },
      },
    },
    sombrio: {
      cdEstabilizar: 7,
      habilidades: {
        'quebrador-de-correntes': { resumo: 'Começa a um passo d’A Morte (duas falhas ao estabilizar; já sabe o nome verdadeiro e o grilhão); só sombrios quebram grilhões, voltando um passo' },
        'distante-da-morte': { resumo: 'Testes para estabilizar com CD 7 (em vez de 10)' },
      },
    },
    // Retornado: material da mesa (dados/fonte/skyfall-mesa.texto.json), não está no livro
    // 2ª versão do documento (22/12): Não Vida junta as duas habilidades da 1ª; Memórias Póstumas deixou de ser poder
    retornado: {
      habilidades: {
        'nao-vida': {
          resumo: 'Morto-vivo; visão no escuro; imune a cansaço, metabolismo, trevas e veneno; não respira, não come, não dorme; cura de luz causa dano, itens de alimentação não funcionam, dano de trevas recupera PV; precisa de 8 h sob as estrelas ou no subterrâneo para recuperar PV e PM como em descanso normal (senão, fome/exaustão)',
          efeitos: [{ t: 'tipoCriatura', v: 'morto-vivo' }, { t: 'sentido', v: 'visão no escuro' }, { t: 'imunidade', v: 'cansaço, efeitos metabólicos, trevas e veneno' }],
        },
        // escolha guardada em maldicao.memorias-postumas:<id>; o poder vira vaga no passo Poderes
        'memorias-postumas': (() => {
          const OP = ['Treinado em uma perícia', 'Um poder de legado', 'Um poder concedido da sua divindade'];
          const v = (E) => pega(E, 'maldicao.memorias-postumas:memoria');
          return {
            resumo: (n, E) => ({ [OP[0]]: 'Treinado em uma perícia (de qualquer lista)', [OP[1]]: 'Um poder do seu legado', [OP[2]]: 'Um poder concedido da sua divindade' })[v(E)] || 'Treinado em uma perícia (de qualquer lista), um poder de legado ou um poder concedido da sua divindade',
            escolhas: (n, E) => [{ id: 'memoria', tipo: 'opcao', opcoes: OP, rotulo: 'Memórias Póstumas: o que recebe' }]
              .concat(v(E) === OP[0] ? [{ id: 'pericias', tipo: 'pericias', quantidade: 1, rotulo: 'Memórias Póstumas: perícia treinada (de qualquer lista)' }] : [])
              .concat(v(E) === OP[1] ? [{ id: 'poder', tipo: 'poder', fontes: ['legado'], rotulo: 'Memórias Póstumas: poder de legado' }] : [])
              .concat(v(E) === OP[2] ? [{ id: 'poder', tipo: 'poder', fontes: ['concedido'], rotulo: 'Memórias Póstumas: poder concedido' }] : []),
          };
        })(),
      },
    },
  };

  // ---------------------------------------------------------------- poderes de legado, de maldição e concedidos
  // (as listas de cada legado/maldição/deusa estão no texto; aqui só o que muda a ficha ou pede escolha, mais o resumo)
  const conjEscolhida = (pid, eid, mapa, atr) => (n, E) => { const v = escPod(E, pid, eid); return v && mapa[v] ? [magia(mapa[v], atr)] : []; };
  M.poderesSkyfall = {
    // Anuro (p. 10)
    'alma-caridosa': { resumo: '1/cena, movimento + 1 PM: toca criatura com menos PM (ela ganha 1 PM temporário); você recebe +2 numa perícia (cena)' },
    coaxada: { resumo: 'Fala com sapos (Adestramento para atitude e favores); movimento + 1 PM: infla (cena), +2 em manobras e Intimidação' },
    escambo: { resumo: '+2 em Diplomacia e Intuição; em escambo, atitude inicial uma categoria melhor', efeitos: [per('diplomacia', 2), per('intuicao', 2)] },
    'pele-toxica': { resumo: 'Redução de ácido 5 e resistência a veneno +2; quem você agarra (ou te agarra) sofre 1d10 de ácido', efeitos: [{ t: 'rd', v: 5, tipo: 'acido' }, { t: 'resistContra', contra: 'veneno', v: 2 }] },
    'pernas-fortes': { resumo: '+2 em Atletismo; salta sem correr 6m antes', efeitos: [per('atletismo', 2)] },
    // Draco (p. 11)
    'aprendizado-onirico': { resumo: 'Após um descanso, fica treinado numa perícia à escolha até usar o poder de novo' },
    'ganancia-arcana': { resumo: 'Gastou PM ≥ metade do nível: +2 na próxima rolagem de dano da cena (+5 se escolhido de novo)', repetivel: 2 },
    'grito-aterrorizante': { resumo: 'Treinado em Intimidação; 1 PM: assustar como ação de movimento', efeitos: [{ t: 'treino', p: 'intimidacao' }] },
    mordida: { resumo: 'Mordida 1d6, x2, perfuração; ao agredir com outra arma, 1 PM: ataque extra com a mordida (1/rodada)', efeitos: [{ t: 'armaNatural', nome: 'Mordida', dano: '1d6', critico: 'x2', tipo: 'perfuração' }] },
    'sopro-draconico': { resumo: '1/cena, movimento + 2 PM: cone curto, 2d6 do tipo da Herança Cromática (verdes: 1d6 de perda de vida), Reflexos (CD Con) reduz à metade; +1 PM por +1d6' },
    // Elfe (p. 12)
    'graca-titanica': { resumo: '+2 em Acrobacia e Iniciativa', efeitos: [per('acrobacia', 2), per('iniciativa', 2)] },
    'corte-do-inverno': { resumo: 'Movimento + 1 PM: um aliado anda metade do deslocamento e você também' },
    // natação "igual ao seu deslocamento em terra": 9m do elfe (se o deslocamento mudar, o motor deve acompanhar)
    'corte-do-outono': { resumo: 'Natação igual ao deslocamento em terra; fôlego dobrado; sem penalidade em Luta debaixo d’água', efeitos: [{ t: 'deslocTipo', tipo: 'natacao', v: 9 }] },
    'corte-da-primavera': { resumo: '+1 na Defesa; descansando em florestas ou bosques, a condição de descanso do grupo melhora uma categoria', efeitos: [{ t: 'defesa', v: 1 }] },
    'corte-do-verao': {
      resumo: 'Duas magias de 1º círculo de encantamento e/ou adivinhação (Car); se aprender de novo, –1 PM',
      escolhas: [1, 2].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['encantamento', 'adivinhacao'], atributos: ['car'], rotulo: `Corte do Verão: ${k}ª magia (encantamento ou adivinhação)` })),
      magiaMenos1PM: true,
    },
    'encanto-elfico': { resumo: '+2 em Diplomacia e Enganação; lança Enfeitiçar (Car; –1 PM se aprender de novo)', efeitos: [per('diplomacia', 2), per('enganacao', 2), magia('enfeiticar', 'car')], magiaMenos1PM: true },
    'passos-de-sa-al': { resumo: '+3m de deslocamento; ignora terreno difícil por vegetação', efeitos: [{ t: 'desloc', v: 3 }] },
    // Gnomo (p. 13)
    'aspecto-agil': { resumo: '+6m de deslocamento e +2 em Reflexos', efeitos: [{ t: 'desloc', v: 6 }, per('reflexos', 2)] },
    'aspecto-astuto': { resumo: 'Treinado em duas perícias de Car, Int ou Sab', escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 2, lista: PERICIAS_CAR_INT_SAB, rotulo: 'Aspecto Astuto: duas perícias de Car, Int ou Sab' }] },
    // a 2ª escolha só soma +1d6 (até +2d6); o +2 em Furtividade não acumula
    'aspecto-cacador': { resumo: '+2 em Furtividade; +1d6 de dano contra desprevenidos ou flanqueados (+1d6 se escolhido de novo, até +2d6)', efeitos: [per('furtividade', 2)], repetivel: 2 },
    'aspecto-robusto': { resumo: '+1 PV por nível e +2 em Fortitude', efeitos: [{ t: 'pvNivel', v: 1 }, per('fortitude', 2)] },
    'conexao-espiritual': { resumo: '+1 PM por nível e +2 em Vontade', efeitos: [{ t: 'pmNivel', v: 1 }, per('vontade', 2)] },
    // Humani Maresia (p. 15): as cinco Maúnas lançam com Sabedoria e custam –1 PM se aprender a magia de novo
    // "resistência e veneno +2" lido como resistência a veneno +2
    'mauna-caravela': { resumo: 'Resistência a veneno +2 e redução de eletricidade 5; lança Toque Chocante (Sab)', efeitos: [{ t: 'resistContra', contra: 'veneno', v: 2 }, { t: 'rd', v: 5, tipo: 'eletricidade' }, magia('toque-chocante', 'sab')], magiaMenos1PM: true },
    // escalada "igual ao seu deslocamento terrestre": 9m do humani
    'mauna-iguana': { resumo: 'Escalada igual ao deslocamento terrestre; lança Aviso (Sab)', efeitos: [{ t: 'deslocTipo', tipo: 'escalada', v: 9 }, magia('aviso', 'sab')], magiaMenos1PM: true },
    'mauna-polvo': { resumo: 'Saca ou guarda itens como ação livre (1/turno); lança Névoa (Sab)', efeitos: [magia('nevoa', 'sab')], magiaMenos1PM: true },
    'mauna-tubarao': { resumo: '+2 em Percepção e faro; lança Alarme (Sab)', efeitos: [per('percepcao', 2), { t: 'sentido', v: 'faro' }, magia('alarme', 'sab')], magiaMenos1PM: true },
    'mauna-tartaruga': { resumo: '+1 na Defesa; lança Proteção Divina (Sab)', efeitos: [{ t: 'defesa', v: 1 }, magia('protecao-divina', 'sab')], magiaMenos1PM: true },
    // Humani Mortalha (p. 15)
    'compreensao-do-fim': { resumo: '+2 em Cura; rola dois dados para descobrir a causa de uma morte', efeitos: [per('cura', 2)] },
    findavel: { resumo: 'Ao atacar ou lançar magia, 1 PM: ignora 10 pontos de redução de dano' },
    mortalha: { resumo: 'Ao matar, 1 PM: guarda uma mortalha (cena); ação livre para consumir: +4 no próximo teste' },
    ritualista: {
      resumo: (n) => `+2 em Misticismo e Religião${n >= 8 ? '; no 8º nível, treinado em Misticismo ou Religião: poder Celebrar Ritual' : '; no 8º nível (treinado em Misticismo ou Religião), poder Celebrar Ritual'}`,
      efeitos: [per('misticismo', 2), per('religiao', 2)],
      concede: { tipo: 'poder', id: 'celebrar-ritual', nivel: 8, requer: 'treinado em Misticismo ou Religião' },
    },
    'visao-do-fim': { resumo: '2 PM e 10 min: toca quem morreu há até um Ciclo (15 dias) e vê os últimos 6 segundos dela' },
    // Kishin (p. 16)
    'armas-da-furia': {
      resumo: (n, E) => `Proficiência com ${escPod(E, 'armas-da-furia', 'arma') || 'uma arma marcial'} e +2 no dano com ela`,
      escolhas: [{ id: 'arma', tipo: 'arma', filtro: { categoria: 'marcial' }, rotulo: 'Armas da Fúria: arma marcial' }],
      efeitos: (n, E) => { const a = escPod(E, 'armas-da-furia', 'arma'); return a ? [{ t: 'proficiencia', v: a }] : []; },
    },
    'a-pratica-leva-a-perfeicao': { resumo: 'Refazendo teste de perícia em que falhou no turno anterior, 1 PM: rola dois dados e usa o melhor' },
    'conhecimento-arcano-refinado': {
      resumo: '+2 em Misticismo e Conhecimento; uma magia de 1º círculo (Int; –1 PM se aprender de novo)',
      efeitos: [per('misticismo', 2), per('conhecimento', 2)],
      escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['int'], rotulo: 'Conhecimento Arcano Refinado: magia de 1º círculo (Int)' }],
      magiaMenos1PM: true,
    },
    'mente-analitica-skyfall': { resumo: 'Pode usar Int no lugar de Car em Diplomacia e Intimidação; +2 em Intuição', efeitos: [{ t: 'atrPericiaMax', p: 'diplomacia', a: 'int' }, { t: 'atrPericiaMax', p: 'intimidacao', a: 'int' }, per('intuicao', 2)] },
    'olho-por-olho': { resumo: 'Alvo de ataque de criatura em alcance curto: pode zerar a Defesa; depois do dano, reação + 1 PM: ataca o mesmo oponente' },
    // Sanguir (p. 17)
    'alquimia-de-vitae': { resumo: '1/cena, movimento + 1 PM: uma melhoria numa arma que está segurando (cena)' },
    'aptidao-magica': {
      resumo: 'Uma magia de 1º círculo de necromancia ou transmutação (Car; –1 PM se aprender de novo); pode escolher de novo para outra magia',
      escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['necromancia', 'transmutacao'], atributos: ['car'], rotulo: 'Aptidão Mágica: magia de necromancia ou transmutação (Car)' }],
      magiaMenos1PM: true, repetivel: true,
    },
    'cheiro-de-sangue': { resumo: (n) => `+${passo3(n, 5, 9)} de dano contra quem está com menos da metade dos PV (+2; +4 no 5º; +6 no 9º)` },
    exilado: { resumo: 'Condição de descanso nunca abaixo de normal; +2 em testes estendidos' },
    'sangue-bestial': { resumo: '+2 em Percepção e Sobrevivência; imune a desprevenido; rola de novo a chance de falha por camuflagem', efeitos: [per('percepcao', 2), per('sobrevivencia', 2), { t: 'imunidade', v: 'desprevenido' }] },
    // Tôra (p. 18) — "Resiliência da Mãe Terra" é o nome do dom e de um poder; este é o poder
    'ate-as-ultimas-consequencias': { resumo: 'Reduzido a 0 PV ou menos, 1 PM: um ataque corpo a corpo' },
    'caminho-das-pedras': { resumo: 'Deslocamento não é reduzido por armadura, excesso de carga ou terreno difícil rochoso', efeitos: [{ t: 'semReducaoArmadura' }] },
    'quebradas-e-improvisadas': { resumo: 'Com arma improvisada: dano +1 passo e margem de ameaça +1' },
    'resiliencia-da-mae-terra': { resumo: '3 PM: rola de novo um teste de resistência' },
    'toque-da-ruina': { resumo: 'Ataque corpo a corpo contra objeto: + nível no dano; 2 PM: ignora a resistência a dano do objeto' },
    // Urodelo (p. 19)
    'armas-elementais': { resumo: '+2 em Pontaria e proficiência com armas de fogo; ação livre: ataques a distância com o tipo de dano do Coração Elemental', efeitos: [per('pontaria', 2), { t: 'proficiencia', v: 'fogo' }] },
    'conexao-elemental': {
      resumo: 'Lança Conjurar Monstro ou Resistência a Energia (Sab; –1 PM se aprender de novo); escolhido duas vezes, as duas',
      escolhas: [{ id: 'magia', tipo: 'opcao', opcoes: ['Conjurar Monstro', 'Resistência a Energia'], rotulo: 'Conexão Elemental: magia' }],
      efeitos: conjEscolhida('conexao-elemental', 'magia', { 'Conjurar Monstro': 'conjurar-monstro', 'Resistência a Energia': 'resistencia-a-energia' }, 'sab'),
      magiaMenos1PM: true, repetivel: 2,
    },
    'guarda-elemental': { resumo: 'Sem armadura, soma Sab na Defesa (limitada pelo nível)', efeitos: [{ t: 'defesaAtrLimitado', a: 'sab', semArmadura: true }] },
    protecao: { resumo: 'Ao amanhecer, 10 min + 1 PM: vínculo com um aliado; ele atacado em alcance curto, 2 PM: ação padrão como reação (sem gastar PM nela)' },
    'sempre-alerta': { resumo: '+2 em Iniciativa; imune a desprevenido', efeitos: [per('iniciativa', 2), { t: 'imunidade', v: 'desprevenido' }] },
    // Walshie (p. 20)
    alpacuspe: { resumo: '1/cena, movimento + 1 PM: cuspe em alcance curto, 1d6 de impacto e desprevenido até seu próximo turno (Reflexos CD Des evita)' },
    alpaqueiro: { resumo: (n) => `Alpaca de montaria (como cavalo); +2 em Adestramento e Cavalgar; montado na alpaca, +${passo3(n, 5, 9)} de dano`, efeitos: [per('adestramento', 2), per('cavalgar', 2)], itens: [{ nome: 'Alpaca (montaria; equivale a cavalo)', espacos: 0 }] },
    'comer-dormir-repetir': { resumo: 'Descanso confortável ou melhor: 3 Pontos de Catarse temporários até o fim do dia' },
    'pequeno-e-agil': { resumo: '+3m de deslocamento; no espaço de uma criatura Média, +2 na Defesa', efeitos: [{ t: 'desloc', v: 3 }] },
    'sortudo-ou-azarado': { resumo: '3 PM: rola de novo um teste recém-feito; se falhar de novo, perde mais 1 PM' },
    // Tatsunoko (p. 21)
    'um-oitavo-de-forma-draconica': {
      resumo: (n, E) => `Redução 5 contra ${escPod(E, 'um-oitavo-de-forma-draconica', 'tipo') || 'um tipo (ácido, eletricidade, fogo, frio ou trevas)'}; imune a abalado; +2 em resistência contra medo`,
      escolhas: [{ id: 'tipo', tipo: 'opcao', opcoes: ['ácido', 'eletricidade', 'fogo', 'frio', 'trevas'], rotulo: 'Um Oitavo de Forma Dracônica: tipo de dano' }],
      efeitos: (n, E) => { const t = escPod(E, 'um-oitavo-de-forma-draconica', 'tipo'); return [{ t: 'imunidade', v: 'abalado' }, { t: 'resistContra', contra: 'medo', v: 2 }, ...(t ? [{ t: 'rd', v: 5, tipo: t === 'ácido' ? 'acido' : t }] : [])]; },
    },
    'a-ferramenta-certa-skyfall': { resumo: '1/sessão, completa + 1 PM: acha um item de até T$ 1d10 + nível (componentes: T$ 1d6 + nível)' },
    'agilidade-maior': { resumo: '+6m de deslocamento; levantar é ação livre', efeitos: [{ t: 'desloc', v: 6 }] },
    'investigador-do-kobo': { resumo: '+2 em Percepção, Investigação e Intuição', efeitos: [per('percepcao', 2), per('investigacao', 2), per('intuicao', 2)] },
    'o-escudo': { resumo: 'Proficiência com escudos; ataque com escudo: dano +1 passo e +2 em manobras', efeitos: [{ t: 'proficiencia', v: 'escudo' }] },

    // Aetherídeo (p. 22) — cada um conta como poder de aetherídeo (piora Sangue Contaminado)
    'manifestacao-arcana': {
      resumo: 'Uma magia de 1º círculo (–1 PM se aprender de novo); +1 magia a cada dois outros poderes de aetherídeo',
      escolhas: (n, E) => [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: [atrLegado(E)], rotulo: 'Manifestação Arcana: magia de 1º círculo' }],
      magiaMenos1PM: true,
    },
    'protuberancias-cristalizadas': { resumo: 'Ataques desarmados +1d4 de perfuração (+1d4 a cada dois outros poderes de aetherídeo)' },
    'sinapses-naturais': { resumo: 'Um poder geral de magia (até duas vezes)', escolhas: [{ id: 'poder', tipo: 'poder', grupo: 'magia', rotulo: 'Sinapses Naturais: poder de magia' }], repetivel: 2 },
    // Górgon (p. 23)
    'quebradora-de-cardumes': { resumo: 'Em menor número: +2 na Defesa, +2 em Luta e Pontaria e +2 de dano' },
    'natureza-venenosa': { resumo: 'Resistência a veneno +5; movimento + 1 PM: envenena a arma (perda de 1d12 PV; até acertar ou fim da cena)', efeitos: [{ t: 'resistContra', contra: 'veneno', v: 5 }] },
    // o livro não diz o atributo: o da regra de magias de legado e maldição (p. 8)
    'linhagem-elemental-da-terra': { resumo: 'Lança Conjurar Monstro (–1 PM se aprender de novo)', efeitos: (n, E) => [magia('conjurar-monstro', atrLegado(E))], magiaMenos1PM: true },
    // Sombrio (p. 23)
    'cauda-funcional': { resumo: 'Saca um item com a cauda (1/turno); segura um escudo leve (sem atacar nem ceder o bônus)' },
    'manto-da-mae-sombra': { resumo: '+2 em Furtividade e Intimidação; alguém em alcance médio gasta PS: você rola dois dados no próximo teste', efeitos: [per('furtividade', 2), per('intimidacao', 2)] },
    'pacto-com-o-diabo': { resumo: '1 PM e ritual de 5 min: outra criatura define um curso de ação e gasta 1 PS; você ganha 1 PS temporário para ele (só um por vez)' },
    // Retornado (material da mesa): ids com "-retornado" para não confundir com os poderes de osteon de Heróis
    'armadura-ossea-retornado': { resumo: 'Redução de corte, frio e perfuração 5', efeitos: [{ t: 'rd', v: 5, tipo: 'corte' }, { t: 'rd', v: 5, tipo: 'frio' }, { t: 'rd', v: 5, tipo: 'perfuração' }] },
    'explosao-ossea-retornado': { resumo: 'Reação + 2 PM ao sofrer dano: dano à metade, ou nega uma manobra contra você; fica fraco (cumulativo: 2× debilitado, 3× inconsciente) até recolher os ossos (completa) ou o fim do dia' },
    'manipulacao-esqueletica-retornado': { resumo: 'Movimento + 1 PM (cena): +1,5m de alcance natural, +3m de deslocamento ou pilha de ossos (+5 em Furtividade, só reações)' },
    'ossos-afiados-retornado': { resumo: '+2 em Intimidação; +2 no dano com armas naturais e ataques desarmados', efeitos: [per('intimidacao', 2), { t: 'armaCond', alvo: 'natural', dano: 2 }] },

    // Poderes concedidos (pp. 43–44): um poder só pode ser recebido uma vez seguindo um dogma (p. 39)
    'a-civilidade-e-o-equilibrio': { resumo: 'Imune a efeitos de encantamento; +5 em Intuição para perceber mentiras; –5 em Enganação para mentir', efeitos: [{ t: 'imunidade', v: 'encantamento' }] },
    'a-lei': { resumo: '+2 em Conhecimento; 1 PM: decora para sempre uma lei ou costume que registrou por escrito', efeitos: [per('conhecimento', 2)] },
    'a-sorte-sorri': { resumo: 'Ao gastar PC, rola d8 (ou d10, se já for d8)' },
    'abraco-ctonico': { resumo: 'Padrão + 1 PM: projétil de 2d6 de ácido em alcance médio (Reflexos CD Sab reduz à metade); lançando magias de 2º círculo, aprende Flecha Ácida', concede: { tipo: 'magia', id: 'flecha-acida', requer: 'lançar magias de 2º círculo' } },
    // conferir: o livro não diz o atributo de Curar Ferimentos aqui; Sab, como nos concedidos de T20
    'abraco-d-a-vida': { resumo: 'Lança Curar Ferimentos (–1 PM se aprender de novo)', efeitos: [magia('curar-ferimentos', 'sab')], magiaMenos1PM: true },
    'adequar-se-ao-meio': { resumo: '+2 em Furtividade, Enganação e Diplomacia', efeitos: [per('furtividade', 2), per('enganacao', 2), per('diplomacia', 2)] },
    'aquilo-que-alimenta-o-fogo': { resumo: '+4 em testes para descobrir intenções e desejos de outra criatura' },
    'aprimorar-e-desenvolver': { resumo: 'Após descanso, 2 PM (presos): improvisa uma melhoria (não material especial) num item mundano' },
    'chamas-da-vinganca': { resumo: 'Movimento + 1 PM: chamas místicas (cena), +2 em ataque e dano; sem Furtividade nem magias; acaba se a rodada passar sem atacar nem ser alvo hostil' },
    'corpo-sao-e-mente-sana': { resumo: '+2 em Fortitude e Vontade', efeitos: [per('fortitude', 2), per('vontade', 2)] },
    'dedicar-se-ao-outro': { resumo: 'Ao ajudar num teste, 1 PM: dobra o bônus' },
    'dor-em-combustivel': { resumo: '1d6 PM temporários na primeira vez que sofrer dano na cena' },
    'em-constante-movimento': { resumo: '1 PM: +3m e +2 em Acrobacia e Atletismo (cena; acaba se não se mover no turno)' },
    'encare-o-inexoravel': {
      resumo: (n, E) => `+2 em ${escPod(E, 'encare-o-inexoravel', 'resistencia') || 'um teste de resistência à escolha'}`,
      escolhas: [{ id: 'resistencia', tipo: 'pericia', lista: ['fortitude', 'reflexos', 'vontade'], rotulo: 'Encare o Inexorável: Fortitude, Reflexos ou Vontade' }],
      efeitos: (n, E) => { const p = escPod(E, 'encare-o-inexoravel', 'resistencia'); return p ? [per(p, 2)] : []; },
    },
    'forca-equivalente': { resumo: '+2 de dano contra quem te causou dano na cena' },
    'interfira-quando-necessario': { resumo: '1/cena, no começo do turno de outra criatura, 2 PM: uma ação padrão (perde a do seu próximo turno)' },
    'misericordia-com-os-fracos': { resumo: '+4 em Diplomacia com quem tem menos PV que a metade dos seus PV totais; dano não letal de impacto sem penalidade' },
    'negue-a-escuridao': { resumo: 'Abandona os Pontos de Sombra (viram Efígies) e não negocia mais com A Sombra; no Corredor, gasta uma Efígie para voltar com 1 PV', abandonaPontosDeSombra: true },
    'o-acaso-ira-te-proteger': { resumo: 'Usou PC para diminuir rolagem de inimigo, 1 PM: redução de dano igual ao dado até seu próximo turno' },
    'o-imovel-e-eterno': { resumo: '+2 para resistir a movimento forçado (derrubar, empurrar); distâncias de movimento forçado –3m' },
    'o-vento-e-a-agua': { resumo: 'Completa + 1 PM: +4 em Investigação, Iniciativa e Percepção para interagir com o ambiente (cena)' },
    'o-oficio-edifica-a-alma': {
      resumo: (n, E) => `Treinado em ${escPod(E, 'o-oficio-edifica-a-alma', 'oficio') ? 'Ofício (' + String(escPod(E, 'o-oficio-edifica-a-alma', 'oficio')).replace(/^oficio:/, '') + ')' : 'um Ofício à escolha'} (+2 se já for)`,
      escolhas: [{ id: 'oficio', tipo: 'oficio', rotulo: 'O Ofício Edifica a Alma: Ofício' }],
      efeitos: (n, E) => { const o = oficioDe(escPod(E, 'o-oficio-edifica-a-alma', 'oficio')); return o ? [{ t: 'treino', p: o }] : []; },
    },
    'o-premio': { resumo: 'Vende por 10% a mais e compra por 10% a menos' },
    'o-verdadeiro-contato': { resumo: 'Cego e tocando o solo: percepção às cegas em alcance curto (1 PM: médio até o fim do turno)' },
    'partilhar-o-fardo': { resumo: 'Padrão + 1 PM: toca aliado (cena); quando ele sofrer dano em alcance curto, reação + 1 PM: você recebe metade' },
    'paz-no-fim': { resumo: 'Quando o personagem morrer, escolhe um benefício de aposentadoria para ele' },
    'permanecer-vigilante': { resumo: 'Imune a desprevenido; +2 em Percepção e Iniciativa', efeitos: [{ t: 'imunidade', v: 'desprevenido' }, per('percepcao', 2), per('iniciativa', 2)] },
    'planejar-e-improvisar': { resumo: 'Sem penalidade por não ter ferramentas; com elas, +2 no teste' },
    'presentear-e-dar-o-coracao': { resumo: 'Usando PC para outro jogador, ele rola 2d6 e escolhe' },
    'restaurar-o-caos': { resumo: 'Gasta 1 PC antes de rolar: escolhe 10 no teste' },
  };

  // ---------------------------------------------------------------- linhagens de feiticeiro adicionais (p. 32)
  // Para o herdeiro ancestral e para o arcanista feiticeiro (somar às opções 'dracônica', 'feérica', 'rubra' de
  // classe.linhagens-sobrenaturais:linhagem quando o Skyfall estiver ligado). opcao = texto da opção nessa lista.
  M.linhagensFeiticeiro = {
    'linhagem-demoniaca': {
      opcao: 'demoníaca',
      basica: {
        resumo: 'Uma magia de 1º círculo de convocação, evocação ou necromancia; +1 na CD das magias dessas escolas',
        escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['convocacao', 'evocacao', 'necromancia'], atributos: ['car'], rotulo: 'Linhagem Demoníaca: magia de convocação, evocação ou necromancia' }],
        cdEscolas: { v: 1, escolas: ['convocacao', 'evocacao', 'necromancia'] },
      },
      aprimorada: { resumo: 'Causou dano de ácido, fogo ou trevas, 1 PM: rola os dados de dano de novo (fica com o segundo)' },
    },
    'linhagem-celeste': {
      opcao: 'celeste',
      basica: { resumo: 'Lança Curar Ferimentos, que pode causar dano de luz (Fortitude parcial) em vez de curar; –1 PM se aprender de novo', efeitos: [magia('curar-ferimentos', 'car')], magiaMenos1PM: true },
      aprimorada: { resumo: 'Curou aliado ou causou dano de luz: + Car (ou atributo-chave) na Defesa até seu próximo turno (limitado pelo nível)' },
    },
    'linhagem-titanica': {
      opcao: 'titânica',
      // o livro não diz o círculo: lido como 1º, como nas outras linhagens
      basica: {
        resumo: 'Treinado em Intimidação; uma magia de abjuração, evocação ou transmutação',
        efeitos: [{ t: 'treino', p: 'intimidacao' }],
        escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['abjuracao', 'evocacao', 'transmutacao'], atributos: ['car'], rotulo: 'Linhagem Titânica: magia de abjuração, evocação ou transmutação' }],
      },
      aprimorada: { resumo: 'Lançou magia que dá bônus em perícia: você e os aliados afetados somam o mesmo bônus na próxima rolagem de dano (limitado pelo nível)' },
    },
  };

  // ---------------------------------------------------------------- trilhas (pp. 24–38)
  // A partir do 2º nível escolhe uma trilha (benefícios imediatos + lista de poderes); no 5º nível continua
  // (vira Avançado) ou troca (fica com tudo da anterior e pega os benefícios da nova).
  // pericia: { p } ou { lista } — treinado; se já for treinado, +2 (p. 24).
  const DEUSAS = ['A Arquiteta', 'A Caridade', 'A Fúria', 'A Maré', 'A Morte', 'A Ordem', 'A Sorte', 'A Terra', 'A Vida', 'O Monitor'];
  const ARMA_DEUSA = { 'A Fúria': 'machado-de-batalha', 'A Maré': 'tridente', 'A Morte': 'foice-e-corrente', 'A Ordem': 'yedo', 'A Terra': 'martelo-de-guerra', 'A Vida': 'bordao', 'O Monitor': 'espada-longa' };
  const deusaDe = (E) => pega(E, 'trilha.devoto-verdadeiro:deusa', 'deusa');
  // Herdeiro Ancestral (p. 32): "escolha uma linhagem de feiticeiro e receba seu benefício básico". Valem as de T20 (LB p. 39
  // e, com Deuses de Arton ligado, a Abençoada, Deuses p. 33) e as do Skyfall (p. 32). Escolhas em trilha.herdeiro-ancestral:<id>;
  // as magias da linhagem usam Carisma, como as do feiticeiro. ctx.ativo(fonte) vem do motor (livros ligados).
  const HA = 'herdeiro-ancestral';
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const lst = (x) => [].concat(x == null ? [] : x);
  const TIPOS_DRACO = { ácido: 'acido', eletricidade: 'eletricidade', fogo: 'fogo', frio: 'frio' };
  const ESC_ENC_ILU = ['encantamento', 'ilusao'];
  // deuses maiores: os 20 de T20 e, como o herdeiro é do Skyfall, as deusas de Opath (com os poderes dos deuses do mapa da mesa)
  const deusesMaiores = () => { const d = T.dados || { divindades: [] }; return d.divindades.filter((x) => !x.menor && x.fonte !== 'guia'); };
  const concedidosDoDeus = (g) => {
    const d = T.dados || { divindadesPorId: {} };
    const ids = lst(g && g.poderes).slice();
    if (g && g.opath) lst(g.opath.deuses).forEach((id) => lst((d.divindadesPorId[id] || {}).poderes).forEach((p) => { if (!ids.includes(p)) ids.push(p); }));
    return ids;
  };
  // a Linhagem Abençoada do feiticeiro (mec-classes-lb1, Deuses p. 33) usa as mesmas listas
  M.deusesMaiores = deusesMaiores;
  M.concedidosDoDeus = concedidosDoDeus;
  // Devoto Verdadeiro (p. 29): "receba dois dos três poderes concedidos" da deusa escolhida; se a devoção já deu um deles,
  // recebe o outro e um poder geral; se já deu dois, dois poderes gerais. O avançado recebe o terceiro (ou um geral, se já
  // tinha os três). A trilha já faz do personagem devoto da deusa, então essas vagas não pedem outra devoção (semDevocao).
  // Regra da mesa (documento "Deusas de Skyfall x Deuses de Tormenta20 e Deuses Menores"): a lista da deusa traz também os
  // poderes dos deuses do Panteão e dos deuses menores que o mapa põe sob ela (ctx.concedidos = R.concedidosDe, só com os
  // livros ligados). Com essa lista maior, cada vaga oferece o que ainda não tem; só vira poder geral quando a lista acaba.
  const DV = 'trilha.devoto-verdadeiro';
  const deusaObj = (E) => { const d = T.dados || { divindades: [] }; return d.divindades.find((x) => x.deusa && x.nome === deusaDe(E)) || null; };
  const poderesDaDeusa = (E, ctx) => { const g = deusaObj(E); if (!g) return []; return ctx && ctx.concedidos ? lst(ctx.concedidos(g)) : lst(g.poderes); };
  const idsEm = (E, chaves) => chaves.map((k) => E && E[k]).filter((v) => v && v.id).map((v) => v.id);
  const vagaDevoto = (E, id, rotulo, livres) => livres.length
    ? { id, tipo: 'poder', lista: livres, deus: (deusaObj(E) || {}).id || null, semDevocao: true, rotulo: `${rotulo}: poder concedido d’${deusaDe(E)}` }
    : { id, tipo: 'poder', rotulo: `${rotulo}: poder geral (já tinha os poderes d’${deusaDe(E)})` };
  const vagasDevoto = (E, ctx) => {
    if (!deusaDe(E)) return [];
    const ps = poderesDaDeusa(E, ctx);
    const ja = lst(E && E['devocao:poderes']).filter((x) => x && ps.includes(x.id)).map((x) => x.id);
    const livres = ps.filter((id) => !ja.includes(id));
    return [1, 2].map((i) => {
      const outro = idsEm(E, [`${DV}:concedido-${3 - i}`]);
      return vagaDevoto(E, 'concedido-' + i, `Devoto Verdadeiro (${i}º)`, livres.filter((id) => !outro.includes(id)));
    });
  };
  const vagaDevotoAvancado = (E, ctx) => {
    if (!deusaDe(E)) return [];
    const ps = poderesDaDeusa(E, ctx);
    const tem = new Set([...lst(E && E['devocao:poderes']).filter((x) => x && x.id).map((x) => x.id), ...idsEm(E, [`${DV}:concedido-1`, `${DV}:concedido-2`])]);
    return [vagaDevoto(E, 'concedido-3', 'Devoto Verdadeiro Avançado', ps.filter((id) => !tem.has(id)))];
  };
  // as escolhas de cada linhagem ficam separadas (trilha.herdeiro-ancestral:feerica-magia…): trocar de linhagem não leva
  // a magia ou o poder de uma para a outra
  const slugLin = (op) => String(op).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const escL = (E, op, id) => escTri(E, HA, slugLin(op) + '-' + id);
  const LIN_T20 = {
    'dracônica': {
      basica: {
        resumo: (E) => `Dracônica (básica): soma Car nos PV iniciais e redução 5 contra ${escL(E, 'dracônica', 'tipo') || 'o tipo escolhido'}`,
        escolhas: () => [{ id: 'tipo', tipo: 'opcao', opcoes: Object.keys(TIPOS_DRACO), rotulo: 'Linhagem Dracônica: tipo de dano' }],
        efeitos: (E) => { const t = TIPOS_DRACO[escL(E, 'dracônica', 'tipo')]; return [{ t: 'pvAtr', a: 'car' }, ...(t ? [{ t: 'rd', v: 5, tipo: t }] : [])]; },
      },
      aprimorada: { resumo: (E) => `Dracônica (aprimorada): magias de ${escL(E, 'dracônica', 'tipo') || 'dano do tipo escolhido'} custam –1 PM e causam +1 ponto de dano por dado` },
    },
    'feérica': {
      basica: {
        resumo: () => 'Feérica (básica): treinado em Enganação e uma magia de 1º círculo de encantamento ou ilusão (arcana ou divina)',
        escolhas: () => [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ESC_ENC_ILU, atributos: ['car'], rotulo: 'Linhagem Feérica: magia de 1º círculo de encantamento ou ilusão' }],
        efeitos: () => [{ t: 'treino', p: 'enganacao' }],
      },
      aprimorada: {
        resumo: () => 'Feérica (aprimorada): magias de encantamento e ilusão com +2 na CD e –1 PM',
        efeitos: () => [{ t: 'custoMagias', v: 1, escolas: ESC_ENC_ILU }, ...ESC_ENC_ILU.map((escola) => ({ t: 'cdMagiaEscola', escola, v: 2 }))],
      },
    },
    'rubra': {
      basica: {
        resumo: () => 'Rubra (básica): um poder da Tormenta; pode perder outro atributo em vez de Car por poderes da Tormenta',
        escolhas: () => [{ id: 'poder', tipo: 'poder', grupo: 'tormenta', rotulo: 'Linhagem Rubra: poder da Tormenta' }],
      },
      aprimorada: { resumo: () => 'Rubra (aprimorada): uma magia por poder da Tormenta, que custa –1 PM (e mais uma a cada poder novo); conta como poder da Tormenta (exceto para perda de Carisma)' },
    },
    // Deuses p. 33. O poder concedido vem "no 2º nível"; o herdeiro entra na trilha no 2º, então já recebe
    'abençoada': {
      livro: 'deuses',
      basica: {
        resumo: (E) => `Abençoada (básica): ${escL(E, 'abençoada', 'deus') || 'um deus maior (escolha permanente)'}; uma magia divina de 1º círculo e um poder concedido dele, sem precisar ser devoto`,
        escolhas: (E) => {
          const deuses = deusesMaiores();
          const g = deuses.find((x) => x.nome === escL(E, 'abençoada', 'deus'));
          return [{ id: 'deus', tipo: 'opcao', opcoes: deuses.map((x) => x.nome), rotulo: 'Linhagem Abençoada: deus maior (permanente)' },
            { id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'divina', atributos: ['car'], rotulo: 'Linhagem Abençoada: magia divina de 1º círculo' }]
            .concat(g ? [{ id: 'poder', tipo: 'poder', lista: concedidosDoDeus(g), semDevocao: true, rotulo: `Linhagem Abençoada: poder concedido de ${g.nome}` }] : []);
        },
      },
      aprimorada: { resumo: () => 'Abençoada (aprimorada): magias divinas de círculo igual ou menor que sua Sabedoria custam –1 PM' },
    },
  };
  const ORDEM_T20 = ['dracônica', 'feérica', 'rubra', 'abençoada'];
  const CARTA_T20 = {
    'dracônica': { fonte: 'lb', pagina: 39, resumo: 'Soma Car nos PV iniciais e redução 5 a um tipo de dano (ácido, eletricidade, fogo ou frio)' },
    'feérica': { fonte: 'lb', pagina: 39, resumo: 'Treinado em Enganação e uma magia de 1º círculo de encantamento ou ilusão' },
    'rubra': { fonte: 'lb', pagina: 39, resumo: 'Um poder da Tormenta' },
    'abençoada': { fonte: 'deuses', pagina: 33, resumo: 'Um deus maior: uma magia divina de 1º círculo e um poder concedido dele, sem ser devoto' },
  };
  const cartasLinhagem = (ctx) => opcoesLinhagem(ctx).map((op) => {
    if (CARTA_T20[op]) return { v: op, nome: 'Linhagem ' + maiuscula(op), grupo: 'Tormenta20', ...CARTA_T20[op] };
    const [lid, l] = Object.entries(M.linhagensFeiticeiro).find(([, x]) => x.opcao === op);
    const txt = ((T.dados || {}).linhagensFeiticeiroTexto || []).find((x) => x.id === lid) || {};
    return { v: op, nome: txt.nome || 'Linhagem ' + maiuscula(op), grupo: 'Skyfall', fonte: 'skyfall', pagina: txt.pagina || 32, ancora: lid, resumo: (l.basica || {}).resumo || '' };
  });
  const opcoesLinhagem = (ctx) => ORDEM_T20.filter((op) => !LIN_T20[op].livro || !ctx || !ctx.ativo || ctx.ativo(LIN_T20[op].livro))
    .concat(Object.values(M.linhagensFeiticeiro).map((l) => l.opcao));
  /** A linhagem do herdeiro no formato { basica: {resumo, escolhas, efeitos}, aprimorada: {resumo, efeitos} }, ou null. */
  const linhagemHerdeiro = (n, E, ctx) => {
    const op = escTri(E, HA, 'linhagem');
    if (!op || !opcoesLinhagem(ctx).includes(op)) return null;
    const comId = (es) => lst(es).map((e) => ({ ...e, id: slugLin(op) + '-' + e.id }));
    if (LIN_T20[op]) { const l = LIN_T20[op]; return { ...l, basica: { ...l.basica, escolhas: (E2) => comId(l.basica.escolhas ? l.basica.escolhas(E2) : []) } }; }
    const sky = Object.values(M.linhagensFeiticeiro).find((l) => l.opcao === op);
    const b = sky.basica || {};
    const cd = b.cdEscolas ? lst(b.cdEscolas.escolas).map((escola) => ({ t: 'cdMagiaEscola', escola, v: b.cdEscolas.v })) : [];
    return {
      basica: { resumo: () => `${maiuscula(op)} (básica): ${b.resumo}`, escolhas: (E2) => comId(typeof b.escolhas === 'function' ? b.escolhas(n, E2) : b.escolhas), efeitos: (E2) => lst(typeof b.efeitos === 'function' ? b.efeitos(n, E2) : b.efeitos).concat(cd) },
      aprimorada: { resumo: () => `${maiuscula(op)} (aprimorada): ${(sky.aprimorada || {}).resumo || ''}` },
    };
  };
  const ELEMENTOS = ['fogo (fogo)', 'água (frio)', 'terra (ácido)', 'ar (eletricidade)'];
  const TALENTOS = { 'Armeiro Prestigiado': 'oficio:armeiro', 'Artesão Prestigiado': 'oficio:artesao', 'Alfaiate Prestigiado': 'oficio:alfaiate' };
  const talentoDe = (E) => escTri(E, 'artesao-de-guilda', 'talento');
  const LEGADOS = ['Anuro', 'Draco', 'Elfe', 'Gnomo', 'Humani Maresia', 'Humani Mortalha', 'Kishin', 'Sanguir', 'Tôra', 'Urodelo', 'Walshie', 'Tatsunoko'];

  M.trilhas = {
    'agente-de-organizacao-secreta': {
      proficiencias: ['marcial', 'escudo'], pericia: { p: 'ladinagem' },
      habilidade: { resumo: '1 PM: rola de novo um teste de Enganação, Furtividade ou Ladinagem; Obter Informação com metade do dinheiro e do tempo' },
      avancado: { resumo: '+2 em Diplomacia e Enganação; 1/rodada, 1 PM: rola de novo Diplomacia ou Enganação; equipamento especial de T$ 2.000 (troca em centros urbanos)', efeitos: [per('diplomacia', 2), per('enganacao', 2)] },
      poderes: {
        contatinhos: { resumo: 'Na cidade, 1 PM: um contato parceiro iniciante por uma cena (5º nível: +1 PM para veterano); não conta no limite' },
        'equipamento-secreto': { resumo: 'Na cidade, 1 PM: duas magias de 1º círculo com aprimoramento truque, só como truques e sem penalidade de armadura; 1 PM por dia para manter' },
        'finesse-social': { resumo: 'Em ambientes cheios (festa, baile, corte), Intuição no lugar de Conhecimento, Diplomacia e Enganação' },
        'investida-acrobatica': { resumo: 'Na investida, Acrobacia contra Reflexos do alvo: +1d8 de dano e anda o resto do deslocamento' },
        'muitas-faces': { resumo: '2 PM e 10 min: assume uma identidade secreta, +10 em Enganação para se passar por outra pessoa' },
        'sexto-sentido': { resumo: 'Rola dois dados em Investigação e escolhe' },
      },
    },
    'artesao-de-guilda': {
      proficiencias: [], pericia: { lista: ['oficio:armeiro', 'oficio:artesao', 'oficio:alfaiate'] },
      habilidade: {
        resumo: (n, E) => `Talento Prestigiado (básico): ${talentoDe(E) || 'o do Ofício da trilha'}`,
        escolhas: [{ id: 'talento', tipo: 'opcao', opcoes: Object.keys(TALENTOS), rotulo: 'Talento Prestigiado (o mesmo Ofício da perícia da trilha)' }],
        efeitos: (n, E) => {
          const t = talentoDe(E);
          if (t === 'Armeiro Prestigiado') return [{ t: 'proficiencia', v: 'marcial' }, { t: 'proficiencia', v: 'pesada' }, { t: 'proficiencia', v: 'escudo' }]; // já proficiente em marciais: uma exótica (motor)
          if (t === 'Artesão Prestigiado') return [magia('transmutar-objetos', 'int')];
          if (t === 'Alfaiate Prestigiado') return [{ t: 'defesaAtrLimitado', a: 'int', semArmadura: true }];
          return [];
        },
      },
      avancado: {
        resumo: 'Talento Prestigiado aprimorado (–5 no teste para fabricar na metade do tempo); +2 no Ofício escolhido; poder Identificação (Ofício no lugar de Misticismo para identificar itens mágicos)',
        concedePoderes: ['identificacao'],
        efeitos: (n, E) => { const o = TALENTOS[talentoDe(E)]; return o ? [per(o, 2)] : []; },
      },
      talentos: {
        'armeiro-prestigiado': { basico: { resumo: 'Proficiência com armas marciais, armaduras pesadas e escudos (já proficiente em marciais: uma arma exótica)' }, avancado: { resumo: '–5 no teste para fabricar na metade do tempo' } },
        'artesao-prestigiado': { basico: { resumo: 'Lança Transmutar Objetos (Int); com item superior feito por você, –1 PM' }, avancado: { resumo: '–5 no teste para fabricar na metade do tempo' } },
        'alfaiate-prestigiado': { basico: { resumo: 'Sem armadura, soma Int na Defesa (limitada pelo nível)' }, avancado: { resumo: '–5 no teste para fabricar na metade do tempo' } },
      },
      poderes: {
        'arremesso-inteligente': { resumo: 'Soma Int no dano de preparados alquímicos' },
        // "atributo-chave ou Inteligência": o atributo-chave de magias, se já lança magias (p. 24); senão Int
        'armamento-elemental': { resumo: 'Lança Arma Mágica (atributo-chave ou Int); empunhando item superior feito por você, execução de movimento', efeitos: [magia('arma-magica', 'int')] },
        barganha: { resumo: 'Vende itens 10% mais caros e compra com 20% de desconto' },
        'confia-em-mim-que-confio-em-voce': { resumo: 'Movimento + 1 PM: quem ouvir tem +1 no bônus de equipamento de um item feito por você' },
        'especialista-em-kits': { resumo: 'Saca e usa kit de perícia na mesma ação padrão; bônus do kit +2' },
        'improvisar-solucao': { resumo: 'Completa + 2 PM: improvisa uma arma simples com dano +1 passo (cena)' },
        'reparo-de-combate': { resumo: 'Movimento + 1 PM: item do Talento Prestigiado recupera 2d8 PV; +2d8 por PM extra (limitado pela Int)' },
      },
    },
    assassino: {
      proficiencias: ['marcial', 'escudo'], pericia: { p: 'iniciativa' },
      habilidade: { resumo: 'Movimento + 1 PM: aplica peçonha comum na arma' },
      avancado: { resumo: 'Na 1ª rodada, todos os inimigos estão desprevenidos para você; crítico com arma envenenada, 1 PM: perda de vida do veneno +1 passo; poder Treinamento Autodidata', concedePoderes: ['treinamento-autodidata'] },
      poderes: {
        'a-primeira-facada-e-a-que-doi-de-verdade': { resumo: '1 PM: +2 na margem de ameaça do primeiro ataque contra uma criatura' },
        'anima-letal': { resumo: 'Atacando inimigo adjacente ao familiar, Misticismo no lugar de Luta' },
        'agil-leve-e-mortal': { resumo: '1 PM: dano de uma arma leve +1 passo (cena)' },
        'morte-por-envenenamento': { resumo: 'Com a habilidade Assassino, +1 PM: peçonha concentrada' },
        'muito-lento': { resumo: '+1d6 de dano (tipo da arma) contra quem age depois de você na iniciativa' },
        'o-segredo-do-negocio-e-ser-preciso': { resumo: 'PC para somar 1d6 num ataque: soma o mesmo no dano' },
        'velocidade-maxima': { resumo: 'Velocidade Ladina mais de uma vez por rodada (2 PM na 2ª, 3 PM na 3ª…)' },
      },
      poderesAvancado: { 'treinamento-autodidata': { resumo: 'Após descanso, teste de uma perícia CD 10: +2 no próximo teste dela (+1 a cada 10 acima)' } },
    },
    comandante: {
      proficiencias: ['marcial', 'pesada', 'escudo'], pericia: { p: 'guerra' },
      habilidade: { resumo: 'Guerra no lugar de Iniciativa; padrão + 1 PM: um aliado em alcance curto faz um ataque' },
      avancado: { resumo: 'Comandante como ação completa e 3 PM: comanda dois aliados; poder Treinamento Rigoroso (+2 PV por nível)', concedePoderes: ['treinamento-rigoroso'] },
      poderes: {
        'aumento-de-moral': { resumo: 'Completa + 2 PM: aliados em alcance curto (e você) ganham 1d6 PV temporários; +1d6 a cada 2 PM' },
        'comando-preciso': { resumo: 'O aliado comandado recebe +2 em ataque e dano' },
        'formacao-defensiva': { resumo: 'Aliado adjacente vai testar Reflexos, 1 PM: +2 por aliado adjacente a ele com escudo (você incluso)' },
        'gritar-ordens': { resumo: 'Gasta PM (até o Car): aliados em alcance curto somam esse valor em testes de perícia até seu próximo turno' },
        'inscricao-militar': { resumo: 'Ativa as runas de Escriba só com palavras, com o item empunhado por aliado em alcance curto' },
        'manobra-defensiva': { resumo: 'Movimento: +2 no bônus do escudo na Defesa por uma rodada' },
        'movimentacao-tatica': { resumo: 'Ao rolar Iniciativa, 2 PM: aliados em alcance médio andam 6m' },
        'voz-poderosa-skyfall': { resumo: '+2 em Diplomacia e Intimidação; Comandante e Gritar Ordens com alcance médio', efeitos: [per('diplomacia', 2), per('intimidacao', 2)] },
      },
      poderesAvancado: { 'treinamento-rigoroso': { resumo: '+2 PV por nível', efeitos: [{ t: 'pvNivel', v: 2 }] } },
    },
    'devoto-verdadeiro': {
      proficiencias: [], pericia: { p: 'religiao' },
      habilidade: {
        resumo: (n, E) => `Devoto Verdadeiro ${deusaDe(E) ? 'd’' + deusaDe(E) : 'da Deusa'}: dois poderes concedidos da lista da deusa (os três dela e, pelo mapa da mesa, os dos deuses de Arton sob ela) e segue os dogmas`,
        escolhas: (n, E, ctx) => [{ id: 'deusa', tipo: 'opcao', opcoes: DEUSAS, rotulo: 'Devoto Verdadeiro: Deusa' }, ...vagasDevoto(E, ctx)],
      },
      avancado: { resumo: 'Mais um poder concedido da lista da Deusa (um poder geral, se a lista acabou); poder Inspiração Divina', escolhas: (n, E, ctx) => vagaDevotoAvancado(E, ctx), concedePoderes: ['inspiracao-divina'] },
      poderes: {
        'abencoar-arma-skyfall': {
          resumo: 'Proficiência com a arma preferida da Deusa; movimento + 3 PM com ela: dano mágico +1 passo e Sab (ou atributo-chave) no ataque e dano (cena)',
          efeitos: (n, E) => { const a = ARMA_DEUSA[deusaDe(E)]; return a ? [{ t: 'proficiencia', v: a }] : []; },
        },
        'armadura-divina': { resumo: 'Proficiência com escudos e armaduras pesadas; movimento + 1 PM: +2 na Defesa (cena)', efeitos: [{ t: 'proficiencia', v: 'escudo' }, { t: 'proficiencia', v: 'pesada' }] },
        'conhecedor-do-canone': { resumo: '+2 em Religião; +2 de dano de luz contra mortos-vivos', efeitos: [per('religiao', 2)] },
        'golpe-devoto': { resumo: 'Poder Golpe Divino (paladino); se já tinha, dano +1d8', concede: { classe: 'paladino', id: 'golpe-divino', tipo: 'habilidade' } },
        'o-peso-da-devocao': { resumo: 'Ataque com a arma preferida, 1 PM: derrubar o mesmo alvo como ação livre' },
        // "recebe o poder Orar, de paladino": a magia do Orar (LB p. 83, atributo-chave Sab) é escolhida na própria vaga,
        // porque um poder concedido por outro não tem vaga onde guardar o parâmetro
        'oracao-devota': { resumo: 'Poder Orar (paladino): uma magia divina de 1º círculo (Sab); +1 PM por nível', efeitos: [{ t: 'pmNivel', v: 1 }], parametro: { tipo: 'magiaDivina1', rotulo: 'Magia divina de 1º círculo (Orar)', atr: 'sab' } },
        'ritualista-bruxolico': { resumo: 'O símbolo sagrado vira seu foco arcano; empunhando-o, movimento: +2 na CD da próxima magia até seu próximo turno' },
      },
      poderesAvancado: { 'inspiracao-divina': { resumo: 'Após descanso, completa + 3 PM, Religião CD 20: um aliado recebe um poder concedido da sua Deusa até o próximo descanso (+1 aliado a cada 10 acima)' } },
    },
    elementalista: {
      proficiencias: [], pericia: { p: 'misticismo' },
      habilidade: {
        resumo: (n, E) => `Elemento ${escTri(E, 'elementalista', 'elemento') || 'à escolha'}; movimento + 3 PM: afinidade (cena), redução 5 do elemento e –1 PM em efeitos que causem esse dano; pode trocar dano de ácido, eletricidade, fogo ou frio pelo do elemento`,
        escolhas: [{ id: 'elemento', tipo: 'opcao', opcoes: ELEMENTOS, rotulo: 'Elementalista: elemento' }],
      },
      avancado: { resumo: 'Poderes Harmonia Elemental e Elemento Adicional', concedePoderes: ['harmonia-elemental', 'elemento-adicional'] },
      poderes: {
        'afinidade-marcial': { resumo: 'Em afinidade: +1 em ataques (+2 se causar dano do elemento)' },
        'aura-elemental': { resumo: '2 PM: aura de alcance curto (sustentada; cena em afinidade), aliados somam Sab (ou atributo-chave) nas resistências (limitado pelo nível)' },
        'aura-acalentadora': { resumo: 'Com a Aura Elemental, padrão + 2 PM: cura 1d6 PV dos aliados na aura; +2 PM por +1d6' },
        'elemento-adicional': {
          resumo: 'Mais um elemento: em afinidade, os dois ao mesmo tempo; +1 em bônus numéricos de poderes de Elementalista por elemento em afinidade',
          escolhas: [{ id: 'elemento', tipo: 'opcao', opcoes: ELEMENTOS, rotulo: 'Elemento Adicional' }],
          repetivel: true,
        },
        'forca-bruta-elemental': { resumo: 'Em afinidade, magias do elemento causam +1 de dano por dado' },
        // "aprende e pode lançar uma magia de 1º círculo que cause dano do mesmo tipo do elemento"; atributo não dito (Sab, como no resto da trilha)
        'guia-elemental': {
          resumo: 'Em afinidade, +2 em Intuição e Percepção; uma magia de 1º círculo que cause dano do elemento',
          escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['sab'], rotulo: 'Guia Elemental: magia de 1º círculo do elemento' }],
        },
        'manifestar-aura': { resumo: 'Com a aura elemental ativa, +2 na CD de poderes e magias' },
        'manifestar-elemento': { resumo: '2 PM: água (padrão, 2d8 frio e imóvel), ar (completa, +3m e investida +1d10), fogo (padrão, 3d6 adjacentes e em chamas) ou terra (padrão, Fortitude ou caído); mais dano nos níveis 5 e 9' },
        'punhos-elementais': { resumo: 'Desarmado: +2 de dano do elemento, +1 por outro poder de elementalista' },
      },
      poderesAvancado: { 'harmonia-elemental': { resumo: 'Após descanso, ritual de 1 hora e Misticismo CD 15: um d6 (d8 em ataque do elemento) para somar a teste ou dano (o texto do livro termina cortado)' } },
    },
    'guerreiro-koi': {
      proficiencias: ['marcial'], pericia: { p: 'atuacao' },
      habilidade: { resumo: 'Movimento + 2 PM: fluidez (cena; sem armadura pesada): Atuação no lugar de Luta e Pontaria para atacar; mover 3m por turno para manter; não pode ser flanqueado; técnicas secretas' },
      avancado: { resumo: 'Em fluidez: +3m e soma Car em Acrobacia e Atletismo (limitado pelo nível); uma Técnica Secreta extra; poder Contos de Águas Passadas', poderesExtras: { prefixo: 'tecnica-secreta-', quantidade: 1 }, concedePoderes: ['contos-de-aguas-passadas'] },
      poderes: {
        'como-a-agua': { resumo: '+2 no dano com armas leves' },
        'marca-arcana': { resumo: '1 hora: inscreve uma magia numa arma; 1/cena, ao acertar com ela, 1 PM: lança a magia como ação livre' },
        // soma Car limitado pelo nível; perde por um dia se mentir (o motor pode desligar)
        'olhos-do-coracao-puro': { resumo: 'Soma Car em Intuição e Iniciativa (limitado pelo nível); perde por um dia se mentir', efeitos: [{ t: 'somaAtrPericia', p: 'intuicao', a: 'car', limitadoNivel: true }, { t: 'somaAtrPericia', p: 'iniciativa', a: 'car', limitadoNivel: true }] },
        'performance-inspiradora': { resumo: 'Ao usar Inspiração, +3 PM: entra em fluidez (cena)' },
        'tecnica-secreta-as-escamas-reluzentes-da-carpa': { resumo: '1 PM: Atuação no lugar de um teste de resistência' },
        'tecnica-secreta-o-borrifo-da-carpa': { resumo: 'Ataque a distância, 1 PM: +1 dado de dano' },
        'tecnica-secreta-o-perigo-de-um-lago-calmo': { resumo: 'Fim da rodada, reação + 2 PM: guarda a arma e causa 2d6 em quem você feriu na rodada (Reflexos CD Car metade); +1 PM por +1d6 nos níveis 5 e 9' },
        'tecnica-secreta-o-voo-da-carpa': { resumo: 'Na investida, salta (ignora terreno difícil); acertou, 2 PM: ataque adicional com os bônus da investida' },
      },
      poderesAvancado: { 'contos-de-aguas-passadas': { resumo: 'Após descanso, 2 PM: você e aliados recuperam 1d6 PV; +1d6 por PM (até o Car)' } },
    },
    'herdeiro-ancestral': {
      proficiencias: [], pericia: { p: 'fortitude' },
      habilidade: {
        resumo: (n, E, ctx) => { const l = linhagemHerdeiro(n, E, ctx); return `${l ? l.basica.resumo(E) : 'Uma linhagem de feiticeiro à escolha (benefício básico)'}; movimento + 1 PM: +2 em testes de perícia no turno`; },
        escolhas: (n, E, ctx) => { const l = linhagemHerdeiro(n, E, ctx); return [{ id: 'linhagem', tipo: 'opcao', opcoes: opcoesLinhagem(ctx), cartas: cartasLinhagem(ctx), rotulo: 'Herdeiro Ancestral: linhagem de feiticeiro (Tormenta20 ou Skyfall)' }].concat(l && l.basica.escolhas ? l.basica.escolhas(E) : []); },
        efeitos: (n, E, ctx) => { const l = linhagemHerdeiro(n, E, ctx); return l && l.basica.efeitos ? l.basica.efeitos(E) : []; },
      },
      avancado: {
        resumo: (n, E, ctx) => { const l = linhagemHerdeiro(n, E, ctx); return `${l ? l.aprimorada.resumo(E) : 'Benefício aprimorado da linhagem'}; o bônus da habilidade sobe para +4; poder Sangue Poderoso (+2 em Fortitude e +1 PV por nível)`; },
        efeitos: (n, E, ctx) => { const l = linhagemHerdeiro(n, E, ctx); return l && l.aprimorada.efeitos ? l.aprimorada.efeitos(E) : []; },
        concedePoderes: ['sangue-poderoso'],
      },
      poderes: {
        'ataque-do-sangue-ancestral': { resumo: '1/turno, em ataque corpo a corpo, 2 PM: lança uma magia de ação padrão como parte do ataque' },
        'conhecimento-herdado': { resumo: 'Teste oposto contra criatura ligada à sua linhagem: rola dois dados e escolhe' },
        'equipamento-ancestral': {
          resumo: (n, E) => `Arma ancestral (${escPod(E, 'equipamento-ancestral', 'arma') || 'marcial ou exótica'}) com proficiência e uma melhoria à escolha`,
          escolhas: [{ id: 'arma', tipo: 'arma', filtro: { categoria: ['marcial', 'exotica'] }, rotulo: 'Equipamento Ancestral: arma marcial ou exótica' }],
          efeitos: (n, E) => { const a = escPod(E, 'equipamento-ancestral', 'arma'); return a ? [{ t: 'proficiencia', v: a }] : []; },
        },
        'escritos-arcanos-ancestrais': { resumo: 'Com pergaminhos, sempre pode aplicar aprimoramentos, mesmo sem conhecer a magia' },
        'legado-manifesto': { resumo: 'Um poder de um legado à escolha (pode escolher de novo para outros do mesmo legado)', escolhas: [{ id: 'legado', tipo: 'opcao', opcoes: LEGADOS, rotulo: 'Legado Manifesto: legado' }], repetivel: true },
        'palavras-do-herdeiro': { resumo: '+2 em Diplomacia e Enganação', efeitos: [per('diplomacia', 2), per('enganacao', 2)] },
        // +1d6; +1d6 no 3º nível e a cada 2 níveis (2d6 no 3º, 3d6 no 5º, 4d6 no 7º…)
        'poder-inato-desperto': { resumo: (n) => `Ao amplificar o sangue, +${n >= 3 ? 1 + Math.floor((n - 1) / 2) : 1}d6 de dano até o fim do turno` },
      },
      poderesAvancado: { 'sangue-poderoso': { resumo: '+2 em Fortitude e +1 PV por nível', efeitos: [per('fortitude', 2), { t: 'pvNivel', v: 1 }] } },
    },
    magitecnico: {
      proficiencias: [], pericia: { p: 'oficio:magitec' },
      habilidade: { resumo: '2 PM e 1 min: kit de perícias magitec (duas perícias; bônus = atributo-chave de magias ou Int, limitado pelo nível; 3 usos; perde a magia ao nascer do sol)' },
      avancado: { resumo: 'Kits com +1 uso; +2 em Ofício (magitec); poder Fabricação Magitec', efeitos: [per('oficio:magitec', 2)], concedePoderes: ['fabricacao-magitec'] },
      poderes: {
        'automato-magitec': { resumo: 'Poder Autômato (inventor), fora do limite de parceiros; se já tinha, dois autômatos (o 2º conta no limite)', concede: { classe: 'inventor', id: 'automato', tipo: 'poder' } },
        'automato-eficiente': { resumo: '1 PM: +1d6 numa rolagem que recebe bônus do autômato' },
        'conhecimento-oportuno': { resumo: 'Movimento + 2 PM, Conhecimento CD 20: soma Int em testes e dano por uma rodada (+2 PM: duas vezes, se já somava)' },
        'ferramenta-magica-canalizadora': { resumo: 'Kit de Ofício (magitec) como foco de bruxo, com RD 20' },
        'o-preco-do-progresso': { resumo: 'Proficiência com armas de fogo; com elas, Int no lugar de Des em Pontaria e no dano', efeitos: [{ t: 'proficiencia', v: 'fogo' }] },
        'prototipo-pessoal': { resumo: 'Uma Lua de trabalho: um protótipo (melhoria cumulativa; só você usa); repetível', escolhas: [{ id: 'prototipo', tipo: 'opcao', opcoes: ['Cano Duplo', 'Gancho de Deslocamento', 'Propulsão Mecânica', 'Armadura Reestruturada', 'Proteção Completa', 'Amplificador', 'Distribuidor'], rotulo: 'Protótipo Pessoal: protótipo' }], repetivel: true },
      },
      poderesAvancado: { 'fabricacao-magitec': { resumo: 'Em acampamento, Ofício (magitec) CD 15: um kit magitec sem gastar PM (+1 a cada 10 acima)' } },
    },
    malandro: {
      proficiencias: [], pericia: { p: 'furtividade' },
      habilidade: { resumo: '+2 em Enganação, Furtividade e Ladinagem; 1/rodada, falhou numa delas, 1 PM: rola de novo', efeitos: [per('enganacao', 2), per('furtividade', 2), per('ladinagem', 2)] },
      avancado: { resumo: 'Criatura com Int –3 ou mais vai te machucar, 2 PM: Ladinagem contra Vontade; se passar, ela não consegue e perde a ação (1/cena por criatura)' },
      poderes: {
        'acrobatico-skyfall': { resumo: 'Des no lugar de For em Atletismo; terreno difícil não reduz o deslocamento nem impede investidas', efeitos: [{ t: 'atrPericiaMax', p: 'atletismo', a: 'des' }] },
        'desplante-defensivo': { resumo: 'Inimigo em alcance curto erra ataque contra você, 1 PM: assustar (Intimidação) ou fintar (Enganação) como reação' },
        'andar-de-cima': { resumo: 'Poder Gatuno (ladino); se já tinha, +2 em Atletismo', concede: { classe: 'ladino', id: 'gatuno', tipo: 'poder', seJaTem: [per('atletismo', 2)] } },
        'golpe-malandro': { resumo: 'Habilidade Ataque Furtivo (ladino); se já tinha, +1d6', concede: { classe: 'ladino', id: 'ataque-furtivo', tipo: 'habilidade' } },
        'magia-oculta': { resumo: 'Enganação contra Vontade de quem está em alcance curto (+2 por categoria de atitude acima de indiferente): conjura disfarçado de fala cotidiana' },
        'pegar-de-calcas-curtas': { resumo: 'Atacando com arma de uma mão e a outra livre, 2 PM: uma manobra como ação livre antes ou depois' },
        'um-amor-em-cada-porto': { resumo: 'Primeira vez numa cidade na aventura, 1d6: antigo caso (1–2), aliado ou parceiro (3–5) ou aliado influente com T$ 100 × nível (6)' },
      },
    },
    'mestre-das-armas': {
      proficiencias: ['marcial', 'pesada', 'escudo'], pericia: { lista: ['luta', 'pontaria'] },
      habilidade: {
        resumo: (n, E) => `Armas prediletas: ${[escTri(E, 'mestre-das-armas', 'arma1'), escTri(E, 'mestre-das-armas', 'arma2')].filter(Boolean).join(' e ') || 'duas à escolha'}; troca entre elas com movimento e saca uma na iniciativa; acertou com uma, 1 PM: maestria bélica`,
        escolhas: [1, 2].map((k) => ({ id: 'arma' + k, tipo: 'arma', rotulo: `Mestre das Armas: ${k}ª arma predileta (proficiente)` })),
      },
      avancado: { resumo: 'Mais uma arma predileta; +2 PM para somar dois dados de dano', escolhas: [{ id: 'arma3', tipo: 'arma', rotulo: 'Mestre das Armas Avançado: 3ª arma predileta' }] },
      poderes: {
        110: { resumo: 'Depois do dado de Unhas e Dentes, +2 PM: mantém a redução por uma rodada' },
        'aprimoramento-magico': { resumo: 'Atacando com ação padrão, Misticismo CD 15 + custo: lança magia de transmutação (até padrão) como ação livre' },
        'agilidade-marcial': { resumo: 'Sem armadura: +2 na Defesa e armas prediletas contam como Leve (não as de descritor Pesado)', efeitos: [{ t: 'defesa', v: 2, semArmadura: true }] },
        'bem-de-perto': { resumo: 'Sem penalidade por atacar a distância engajado; +2 de dano a distância contra alvos em alcance curto' },
        'mestre-de-esgrima': { resumo: 'Poder Esgrimista (guerreiro); se já tinha, +2 nos ataques quando o usa', concede: { classe: 'guerreiro', id: 'esgrimista', tipo: 'poder' } },
        'tita-encouracado': { resumo: 'Com armadura pesada: soma Con nos ataques e no dano' },
        'troca-ousada': { resumo: '1/rodada, ao trocar de arma no turno: próximo ataque +2 de dano e +2 na Defesa até seu próximo turno' },
        'unhas-e-dentes': { resumo: 'Sofreu dano empunhando arma predileta, 1 PM: rola um dado de dano dela e reduz o dano nesse valor' },
      },
      maestrias: {
        adaptavel: { resumo: 'Dano da arma +1 passo' },
        agil: { resumo: 'Anda 3m durante o ataque; alvo desprevenido contra o próximo ataque' },
        alongada: { resumo: 'Ameaça todos os espaços adjacentes até seu próximo turno; quem entrar faz Reflexos contra sua Luta ou –2 nos ataques' },
        desbalanceada: { resumo: 'Ignora a penalidade de desbalanceada e +2 no ataque' },
        dupla: { resumo: 'Margem de ameaça +1; no crítico, ataque adicional como ação livre' },
        versatil: { resumo: 'Manobra (a do bônus da arma) como ação livre depois do ataque' },
      },
    },
    'mestre-das-feras': {
      proficiencias: [], pericia: { p: 'adestramento' },
      habilidade: { resumo: 'Poder Companheiro Animal (druida)', concede: { classe: 'druida', id: 'companheiro-animal', tipo: 'poder' } },
      avancado: { resumo: 'Um companheiro animal adicional e +1 PV por nível', efeitos: [{ t: 'pvNivel', v: 1 }] },
      poderes: {
        'a-forca-da-matilha': { resumo: 'O companheiro ajuda aliados; seus testes para ajudar dão +1 no bônus' },
        'companheiro-espiritual': { resumo: 'Companheiro animal e familiar viram um só; +1 PM por nível', efeitos: [{ t: 'pmNivel', v: 1 }] },
        'deslocamento-instintivo': { resumo: 'Ao rolar Iniciativa, anda metade do deslocamento' },
        'sentido-selvagem': { resumo: '1 PM: rola de novo Percepção, Intuição ou Investigação' },
        'tatica-de-bando': { resumo: 'Soma Sab (limitado pelo nível) no dano contra inimigos flanqueados' },
        'treinado-para-acampar': { resumo: '+2 em Percepção e Sobrevivência acompanhado do companheiro animal' },
      },
    },
    'necromante-skyfall': {
      proficiencias: [], pericia: { p: 'religiao' },
      habilidade: { resumo: 'Com um cadáver, completa + 1 PM: versão menor de Conjurar Mortos-Vivos (um esqueleto); –1 PM se aprender a magia depois' },
      avancado: { resumo: 'Necromante ergue dois esqueletos; conhecendo Conjurar Mortos-Vivos, a magia cria 10 mortos-vivos em vez de 6' },
      poderes: {
        'arma-de-energia-negativa': { resumo: 'Ataque com arma, 1 PM: +1d8 de trevas' },
        'armadura-de-ossos-skyfall': { resumo: 'Completa + 2 PM: arranca os ossos de um morto-vivo seu ou de um cadáver (do seu tamanho ou maior) e soma Int (ou atributo-chave) na Defesa (limitado pelo nível)' },
        'avanco-perigoso': { resumo: 'Na investida, seus mortos-vivos andam como ação livre' },
        'explodir-corpo': { resumo: 'Padrão + 2 PM: explode um cadáver, 3d8 de trevas em alcance curto (Reflexos CD Int reduz à metade); +2 PM por +1d8' },
        // o livro não diz o círculo nem o atributo: 1º círculo (atributo-chave de magias, se tiver; senão Int, como no resto da trilha)
        'necromancia-especializada': {
          resumo: 'Três magias de necromancia',
          escolhas: [1, 2, 3].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['necromancia'], atributos: ['int'], rotulo: `Necromancia Especializada: ${k}ª magia de necromancia` })),
        },
        trevoso: { resumo: 'Dano de trevas: soma Int (ou atributo-chave) no dano (limitado pelo nível)' },
      },
    },
    pactuado: {
      proficiencias: [], pericia: { p: 'misticismo' },
      // o livro não diz o atributo das duas magias: atributo-chave de magias, se tiver (p. 24); senão Car, Int ou Sab à escolha
      habilidade: {
        resumo: 'Duas magias de 1º círculo à escolha (–1 PM se aprender de novo); deve sempre um favor maior à entidade',
        escolhas: [1, 2].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['car', 'int', 'sab'], rotulo: `Pactuado: ${k}ª magia de 1º círculo` })),
        magiaMenos1PM: true,
      },
      avancado: {
        resumo: 'Uma magia de 2º círculo à escolha; poder Buscar Orientação Obscura',
        concedePoderes: ['buscar-orientacao-obscura'],
        escolhas: [{ id: 'magia', tipo: 'magia', circulo: 2, tipoMagia: 'qualquer', atributos: ['car', 'int', 'sab'], rotulo: 'Pactuado Avançado: magia de 2º círculo' }],
      },
      poderes: {
        'arma-do-pacto': { resumo: 'Ação livre + 1 PM: o foco de bruxo vira arma marcial à escolha (cena), com proficiência e atributo-chave em Luta e dano' },
        'arma-que-clama-poder': { resumo: 'Acertou com a arma do pacto, 1 PM e um favor menor: acerto crítico' },
        'conhecimento-proibido': { resumo: 'Favor menor: +5 em Conhecimento, Misticismo ou Religião; favor maior: considera 20 natural' },
        'entregar-a-alma': { resumo: '1/cena, reação + 1 PM: toca a alma de criatura com 0 PV ou menos em alcance médio; 2 PM temporários a cada dado de sorte dela (até 2× nível)' },
        'manto-das-estrelas': { resumo: 'Sem armadura nem escudo, soma Sab na Defesa (limitado pelo nível)', efeitos: [{ t: 'defesaAtrLimitado', a: 'sab', semArmadura: true }], semEscudo: true },
        'o-peso-do-pacto': { resumo: 'Dano da arma do pacto +1 passo' },
      },
      poderesAvancado: { 'buscar-orientacao-obscura': { resumo: 'Após descanso, Misticismo CD 20: 5 PM temporários (+5 a cada 10 acima) por um dia' } },
    },
    'protetor-selvagem': {
      proficiencias: ['escudo'], pericia: { p: 'sobrevivencia' },
      habilidade: {
        resumo: (n, E) => `Habilidade Explorador (caçador) em ${escTri(E, 'protetor-selvagem', 'terreno') || 'um terreno'}; se já tinha, outro terreno ou +2 num já escolhido`,
        escolhas: [{ id: 'terreno', tipo: 'opcao', opcoes: TERRENOS, rotulo: 'Protetor Selvagem: terreno do Explorador' }],
        concede: { classe: 'cacador', id: 'explorador', tipo: 'habilidade' },
      },
      avancado: { resumo: 'Mais um terreno para Explorador; nele, ação padrão extra no 1º turno de combate', escolhas: [{ id: 'terreno', tipo: 'opcao', opcoes: TERRENOS, rotulo: 'Protetor Selvagem Avançado: terreno adicional' }] },
      poderes: {
        druida: { resumo: 'Nos terrenos do Protetor Selvagem, considera presentes os elementos ausentes' },
        'forma-hibrida': { resumo: 'Na Forma Selvagem, pode ficar numa forma híbrida (mantém tamanho, itens e fala); com Magia Natural, +1 PM por nível' },
        'marca-selvagem': { resumo: 'Habilidade Marca da Presa (caçador); se já tinha, dano +1 passo', concede: { classe: 'cacador', id: 'marca-da-presa', tipo: 'habilidade' } },
        'o-sol-e-as-luas': { resumo: 'Acertou dois ataques com armas diferentes no turno: +1 dado de dano de uma delas' },
        'palavra-selvagem': { resumo: 'Habilidade Empatia Selvagem; se já tinha, +2 em Adestramento', concede: { classe: 'druida', id: 'empatia-selvagem', tipo: 'habilidade', seJaTem: [per('adestramento', 2)] } },
        'protetor-de-muitos-reinos': { resumo: 'Mais um terreno para Explorador', escolhas: [{ id: 'terreno', tipo: 'opcao', opcoes: TERRENOS, rotulo: 'Protetor de Muitos Reinos: terreno' }], repetivel: true },
        // sem magias: 1º círculo; com a habilidade Magias, qualquer círculo que possa lançar (motor)
        'segredos-selvagens': {
          resumo: 'Duas magias de convocação ou evocação de 1º círculo (com a habilidade Magias, de qualquer círculo que lance)',
          escolhas: [1, 2].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['convocacao', 'evocacao'], atributos: ['sab'], rotulo: `Segredos Selvagens: ${k}ª magia (convocação ou evocação)` })),
        },
      },
    },
    pugilista: {
      proficiencias: [], pericia: { p: 'atletismo' },
      habilidade: { resumo: 'Habilidade Briga (lutador); se já tinha, +2 nos ataques desarmados', concede: { classe: 'lutador', id: 'briga', tipo: 'habilidade' } },
      avancado: { resumo: 'Dano desarmado +1 passo; 1/rodada, 1 PM: ataque tornado contra cada inimigo adjacente (+2 de dano por inimigo atingido)' },
      poderes: {
        '1-2-e-chao': { resumo: 'Golpe Relâmpago com os dois ataques acertando, 1 PM: derrubar como ação livre (+1d6 de impacto se cair)' },
        'agarrao-de-supetao': { resumo: 'Acertou ataque desarmado, 1 PM: derrubar como ação livre' },
        'cabeca-dura': { resumo: '1 PM: Fortitude no lugar de Reflexos; resistência a encantamento +5', efeitos: [{ t: 'resistContra', contra: 'encantamento', v: 5 }] },
        'golpe-ligeiro': { resumo: 'Habilidade Golpe Relâmpago (lutador); se já tinha, +2 de dano desarmado', concede: { classe: 'lutador', id: 'golpe-relampago', tipo: 'habilidade' } },
        'jogo-de-cintura': { resumo: 'Deslocando-se e atacando desarmado, 1 PM: continua andando o resto do deslocamento' },
        'puro-musculo': { resumo: 'Poder Braços Calejados (lutador); se já tinha, +1 PV por nível', concede: { classe: 'lutador', id: 'bracos-calejados', tipo: 'poder', seJaTem: [{ t: 'pvNivel', v: 1 }] } },
        'tecnica-refinada': { resumo: 'Movimento + 1 PM: +5 numa manobra escolhida até o fim da rodada' },
      },
    },
  };
  // poderesAvancado = poderes que o Avançado dá direto (lista em avancado.concedePoderes); os efeitos ficam só no poder
  M.trilhas['artesao-de-guilda'].poderesAvancado = { identificacao: { resumo: 'Ofício no lugar de Misticismo para identificar itens mágicos' } };

  // ---------------------------------------------------------------- armas (Cap. 2, p. 46)
  // Palavras das habilidades das armas (o validador não aceita lista de palavras em "habilidades" no texto.json).
  // As armas de fogo substituem pistola e mosquete de T20 (mesma munição).
  M.armasSkyfall = {
    'pistola-de-duelo': { propriedades: [] },
    revolver: { propriedades: [], nota: 'Dispara 4 vezes antes de recarregar' },
    'canhao-de-chao': { propriedades: ['desbalanceada'] },
    escopeta: { propriedades: [] },
    rifle: { propriedades: [] },
    bumerangue: { propriedades: ['arremesso'], nota: 'Volta para a mão do dono no fim do turno em que foi arremessado' },
    'leque-skyfall': { propriedades: ['agil'], efeitos: [], nota: '+5 em Ladinagem para ocultá-lo' },
    'lamina-retratil': { propriedades: ['agil'], nota: '+2 em Iniciativa' },
    piolet: { propriedades: ['agil'], nota: '+2 em Atletismo para escalar' },
    'sabre-flexivel': { propriedades: ['agil'] },
    // "level" no livro, lido como leve (descritor Leve citado em Agilidade Marcial)
    yedo: { propriedades: ['leve', 'versatil'] },
    // arremessada perde a habilidade dupla
    'foice-e-corrente': { propriedades: ['agil', 'alongada', 'dupla', 'arremesso'] },
    'wol-do': { propriedades: ['alongada', 'leve'] },
  };

  // ---------------------------------------------------------------- regras gerais do Skyfall (para o motor)
  M.regrasSkyfall = {
    pontosDeSombraIniciais: 5, // p. 7; não se recuperam
    pontosDeCatarseIniciais: 0, // p. 7; máximo = Pontos de Sombra restantes
    poderesDeLegadoNaCriacao: 2, // p. 8
    idiomasAdicionais: { base: 1, atributo: 'int', alemDe: 'comum' }, // p. 6
    nivelTrilha: 2, // p. 24
    nivelTrocaOuAvancado: 5, // p. 24
    maldicoesMaximo: 1, // p. 22
    concedidoPorDogmaVezes: 1, // p. 39: trocar um poder por um concedido seguindo um dogma, uma vez só
    cdEstabilizar: 10, // p. 8 (Sombrio: 7)
    nivelMaximoConhecido: 13, // p. 5
    substituiDevocaoT20: true, // p. 39
    substituiMateriaisT20: true, // p. 47
    substituiArmasDeFogoT20: ['pistola', 'mosquete'], // p. 46
    circuloPedidoASombra: [[1, 1], [5, 2], [9, 3], [13, 4], [17, 5]], // Tabela 1-1 (p. 8): [nível, círculo]
  };
})(typeof window !== 'undefined' ? window : globalThis);
