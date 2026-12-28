/* Mecânica das regras opcionais (Heróis de Arton cap. 4, LB p. 17/108, Deuses p. 11).
 * Textos literais em dados/fonte/opcionais.texto.json; aqui só o que muda número fixo da ficha.
 * Campos fora da lista de efeitos (deslocamentoMetade, periciasMenos, semHabilidade...) estão descritos em
 * dados/fonte/opcionais.RELATORIO.md e precisam de tratamento próprio no motor. */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const per = H.per;
  const varias = (lista, v) => lista.map((p) => per(p, v));
  const patamar = (n) => (n <= 4 ? 1 : n <= 10 ? 2 : n <= 16 ? 3 : 4); // LB p. 35

  // perícias por atributo-chave (Tabela 2-1, LB p. 114)
  const PER_FISICAS = ['acrobacia', 'atletismo', 'cavalgar', 'fortitude', 'furtividade', 'iniciativa', 'ladinagem', 'luta', 'pilotagem', 'pontaria', 'reflexos'];
  const PER_CAR = ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina'];
  const DEUSES = ['aharadak', 'allihanna', 'arsenal', 'azgher', 'hyninn', 'kallyadranoch', 'khalmyr', 'lena', 'lin-wu', 'marah', 'megalokk', 'nimb', 'oceano', 'sszzaas', 'tanna-toh', 'tenebra', 'thwor', 'thyatis', 'valkaria', 'wynna'];

  /* ---------- Complicações (Heróis pp. 282–287) e complicações de idade (pp. 290–291) ----------
   * comportamental: violar = perde todos os PM até o próximo dia (p. 282).
   * idade: true = complicação de idade (não conta no limite de uma complicação nem dá poder geral; ver relatório). */
  M.complicacoes = {
    amaldicoado: { resumo: 'Em cena de risco, 1d6: com 1 não usa PM na cena' },
    apetitoso: { resumo: 'Animais e monstros têm +5 em ataque e dano contra você' },
    assombrado: { resumo: 'Ocupa um parceiro sem benefício; em cena de risco, ímpar = alquebrado' },
    'cabeca-quente': { resumo: 'Após sofrer dano, próximo turno atacando a fonte' },
    caolho: { efeitos: varias(['iniciativa', 'percepcao', 'pontaria', 'reflexos'], -2), resumo: '–2 em Iniciativa, Percepção, Pontaria e Reflexos; flanqueado por 2+ inimigos' },
    chato: { efeitos: [per('diplomacia', -5)], resumo: '–5 em Diplomacia; atitude inicial de NPCs uma categoria pior' },
    combalido: { efeitos: [per('fortitude', -5), { t: 'pvNivel', v: -1 }], resumo: '–5 em Fortitude e –1 PV por nível' },
    covarde: { efeitos: [{ t: 'resistContra', contra: 'medo', v: -5 }], resumo: '–5 em resistência contra medo; em cena de risco, ímpar = abalado' },
    'cria-de-nimb': { efeitos: varias(PER_CAR, -5), proibidoDevotoDe: 'nimb', resumo: '–5 em testes de perícias de Carisma; em cena de ação, 1d6 = 1 fica confuso' },
    'criado-na-cidade': { efeitos: [per('sobrevivencia', -5)], resumo: '–5 em Sobrevivência; descanso nos ermos uma categoria pior' },
    'crise-de-fe': {
      efeitos: [per('vontade', -2)],
      escolhas: [{ id: 'deus', tipo: 'opcao', opcoes: DEUSES, rotulo: 'Crise de Fé: deus cujas Obrigações & Restrições você segue' }],
      semPoderesConcedidos: true, naoContaComoDevoto: true, impedeDevocao: true,
      resumo: '–2 em Vontade; segue O&R de um deus sem poderes concedidos e sem contar como devoto',
    },
    desprotegido: { efeitos: [{ t: 'defesa', v: -2 }, { t: 'resist', v: -2 }], resumo: '–2 na Defesa e em testes de resistência' },
    distraido: { efeitos: varias(['iniciativa', 'percepcao'], -5), resumo: '–5 em Iniciativa e Percepção' },
    emotivo: { resumo: 'Não recebe bônus numéricos de efeitos de outros personagens' },
    'expurgo-de-wynna': { efeitos: [{ t: 'resistContra', contra: 'efeitos mágicos', v: -5 }], resumo: '–5 em resistência contra efeitos mágicos' },
    // fraco permanente (LB p. 395): –2 em testes de For, Des e Con e nas perícias desses atributos
    fracote: { efeitos: varias(PER_FISICAS, -2), condicaoPermanente: 'fraco', resumo: 'Permanentemente fraco: –2 em testes de For, Des, Con e perícias desses atributos' },
    hedonista: { resumo: 'Só recupera bem em condições confortáveis ou luxuosas' },
    impio: { efeitos: [{ t: 'resistContra', contra: 'magias divinas', v: -5 }], resumo: '–5 em resistência contra magias divinas; não se beneficia delas' },
    impulsivo: { efeitos: varias(['furtividade', 'investigacao'], -5), resumo: '–5 em Furtividade e Investigação; não pode atrasar nem preparar' },
    inculto: { periciasMenos: 2, resumo: 'Analfabeto; duas perícias treinadas a menos (não afeta as fixas da classe)' },
    indolente: { efeitos: [per('reflexos', -5), { t: 'desloc', v: -3 }], resumo: '–5 em Reflexos e –3m de deslocamento' },
    ingenuo: { efeitos: varias(['enganacao', 'intuicao', 'investigacao', 'ladinagem'], -5), resumo: '–5 em Enganação, Intuição, Investigação e Ladinagem' },
    maneta: { maoUnica: true, resumo: 'Só empunha um item; sem armas de duas mãos' },
    'marcado-pelo-passado': { efeitos: [per('diplomacia', -5), { t: 'pmNivel', v: -1 }], resumo: '–5 em Diplomacia e –1 PM por nível' },
    matugo: { resumo: 'Alquebrado em ambientes urbanos; descanso urbano uma categoria pior' },
    miope: { efeitos: varias(['percepcao', 'pontaria'], -5), resumo: '–5 em Percepção e Pontaria; desprevenido além de alcance curto' },
    mouco: { efeitos: varias(['iniciativa', 'intuicao', 'percepcao', 'reflexos'], -2), resumo: '–2 em Iniciativa, Intuição, Percepção e Reflexos' },
    'paladar-infantil': { resumo: 'Não se beneficia de alimentação nem de poções' },
    paranoico: { resumo: 'Vontade CD 20 + nível para aceitar ajuda; descanso uma categoria pior' },
    temeroso: { efeitos: [per('luta', -5)], resumo: '–5 em Luta; abalado adjacente a inimigos' },
    tolo: { efeitos: varias(['intuicao', 'vontade'], -5), resumo: '–5 em Intuição e Vontade' },
    // lento permanente (LB p. 395): deslocamentos à metade, arredondado para baixo no incremento de 1,5m
    vagaroso: { deslocamentoMetade: true, condicaoPermanente: 'lento', resumo: 'Permanentemente lento: deslocamento à metade, sem correr nem investir' },

    // de classe
    'arcanista-de-rotina': { resumo: 'Condição ruim para conjurar em alcance curto de ameaças' },
    'foco-exigente': { resumo: 'Perde 1 PV por PM gasto quando o alvo passa na resistência' },
    'linhagem-prepotente': { resumo: 'Não usa catalisadores nem esotéricos mundanos' },
    'mente-cansada': { memorizarMenosPorCirculo: 1, resumo: 'Memoriza 1 magia a menos por círculo que pode lançar' },
    'de-peito-aberto': { efeitos: [{ t: 'vestidos', v: -2 }], semArmadura: true, resumo: 'Não veste armaduras; limite de itens vestidos –2' },
    'totem-gigante': { itemObrigatorio: { nome: 'Totem (coluna de madeira esculpida)', espacos: 10, penalidadeArmadura: -5 }, resumo: 'Carrega totem: 10 espaços e penalidade de armadura –5' },
    estrelismo: { efeitos: varias(['diplomacia', 'intuicao'], -5), resumo: '–5 em Diplomacia e Intuição; falhar em Atuação = alquebrado' },
    falastrao: { efeitos: varias(['furtividade', 'nobreza'], -5), resumo: '–5 em Furtividade e Nobreza' },
    'coragem-liquida': { resumo: 'Em cena de risco, 1d4 = 1: gasta movimento bebendo ou fica pasmo' },
    esbanjador: { resumo: 'Para subir de nível, gasta 20% da diferença de dinheiro inicial' },
    'limitado-a-criatura': {
      escolhas: [{ id: 'criatura', tipo: 'opcao', opcoes: ['animal', 'construto', 'espírito', 'monstro', 'morto-vivo', 'duas raças humanoides'], rotulo: 'Limitado a (Criatura): tipo do poder Inimigo de (Criatura)' }],
      resumo: 'Marca da Presa custa 3 PM contra outros tipos de criatura',
    },
    superprotetor: { resumo: 'Termina o turno adjacente a um aliado ou fica alquebrado e –2' },
    'divindade-exigente': { resumo: 'Ao lançar magia divina, 1d6 = 1 fica frustrado (cumulativo)' },
    'preparacao-liturgica': { resumo: 'Só lança metade das magias que conhece, preparadas por dia' },
    tosco: { resumo: 'Não usa itens superiores' },
    precavido: { resumo: '–2 em ataque e resistência até vencer teste de Guerra (a partir da 2ª rodada)' },
    'trabalhador-ocupado': { semHabilidade: ['prototipo'], resumo: 'Sem Protótipo; Fabricar Item Superior sem item gratuito' },
    'honra-de-ladrao': { resumo: 'Cumpre promessas; não rouba de quem tem menos' },
    firula: { resumo: 'Gasta a ação padrão da 1ª rodada se apresentando' },
    filantropo: { semHabilidade: ['espolio'], resumo: 'Sem Espólio; Riqueza dá metade' },
    mimado: { resumo: 'Na 1ª falha em perícia da cena, perde 1 PM por patamar' },
    certinho: { resumo: 'Violações do Código do Herói por aliados contam como suas' },

    // de idade (Heróis pp. 290–291)
    abatido: { idade: true, efeitos: [{ t: 'pvNivel', v: -2 }], resumo: '–2 PV por nível' },
    catarata: { idade: true, efeitos: varias(['percepcao', 'pontaria'], -5), resumo: '–5 em Percepção e Pontaria' },
    'dedos-tremulos': { idade: true, efeitos: varias(['luta', 'pontaria'], -2), resumo: '–2 em Luta e Pontaria; 1d4 = 1 derruba o item usado' },
    definhamento: { idade: true, efeitos: [per('fortitude', -5)], resumo: '–5 em Fortitude e em manobras de combate' },
    desatento: { idade: true, resumo: '1ª rodada de ação, ímpar = surpreendido' },
    'devagar-jovem': { idade: true, efeitos: [{ t: 'desloc', v: -3 }], resumo: '–3m de deslocamento; não corre nem faz investidas' },
    gota: { idade: true, resumo: 'Testes de Des e perícias de Des custam 1d6 PV' },
    'juntas-duras': { idade: true, efeitos: varias(['acrobacia', 'reflexos'], -5), resumo: '–5 em Acrobacia e Reflexos' },
    melancolico: { idade: true, efeitos: [{ t: 'pmNivel', v: -1 }], resumo: '–1 PM por nível' },
    'memorias-tristes': { idade: true, resumo: '1 natural: pasmo 1 rodada e frustrado até o fim do dia' },
    'no-meu-tempo': { idade: true, efeitos: varias(['intuicao', 'vontade'], -5), resumo: '–5 em Intuição e Vontade' },
    'pulmao-ruim': { idade: true, resumo: 'Testes de fôlego desde a 1ª rodada; investida = fatigado' },
    rabugento: { idade: true, efeitos: varias(PER_CAR.filter((p) => p !== 'intimidacao'), -5), resumo: '–5 em testes de Carisma e perícias de Carisma, exceto Intimidação' },
    recurvado: { idade: true, resumo: 'Uma categoria menor para alcance, manobras e armas que empunha' },
    'sono-ruim': { idade: true, resumo: 'Recuperação sempre uma categoria pior' },
    teimoso: { idade: true, resumo: 'Obrigado a tentar de novo após falhar' },
    tosse: { idade: true, resumo: 'Crises de tosse: atordoado ou –5 em perícia de Carisma' },
    turrao: { idade: true, semMeioNivelNaoTreinadas: true, resumo: 'Sem metade do nível nas perícias não treinadas' },
    'velha-ferida': { idade: true, resumo: 'Críticos sofridos: multiplicador +1 e fica fraco' },
  };

  /* ---------- Faixas etárias (Tabela 4-2, Heróis pp. 288–290) ----------
   * Campos numéricos (sem lista de efeitos, para o motor não aplicar duas vezes):
   * atributos = somar ao atributo; pm/defesa/resist = bônus fixo; tamanho = categorias relativas à raça
   * (–1 = uma menor; sem efeito se a raça já for Minúscula); niveisExtras = níveis acima do nível do grupo;
   * complicacoesIdade = quantas complicações de idade escolher; poderGeral = poderes gerais extras. */
  M.faixasEtarias = {
    crianca: { atributos: { for: -2, con: -1, sab: -1 }, tamanho: -1, defesa: 2, resist: 5, semOrigem: true, niveisExtras: 0, complicacoesIdade: 0, habilidades: ['Tamanho Menor', 'Protegido dos Deuses', 'Sem Origem'], resumo: 'For –2, Con –1, Sab –1; uma categoria de tamanho menor; +2 Defesa e +5 resistência; sem origem' },
    adolescente: { atributos: { sab: -1 }, pm: 3, origemParcial: true, niveisExtras: 0, complicacoesIdade: 0, habilidades: ['Ímpeto Juvenil', 'Origem em Construção'], resumo: 'Sab –1; +3 PM; um benefício de origem (ou uma perícia de classe a menos)' },
    jovem: { atributos: {}, niveisExtras: 0, complicacoesIdade: 0, resumo: 'Sem modificadores (padrão)' },
    adulto: { atributos: {}, niveisExtras: 0, poderGeral: 1, complicacoesIdade: 1, opcional: true, habilidades: ['Já Vi Coisas'], resumo: 'Opcional: um poder geral extra junto com uma complicação de idade' },
    maduro: { atributos: {}, niveisExtras: 1, complicacoesIdade: 2, habilidades: ['Veterano Calejado'], resumo: '+1 nível em relação ao grupo; duas complicações de idade' },
    velho: { atributos: { for: -1, des: -1, con: -1 }, niveisExtras: 2, complicacoesIdade: 3, bloqueiaAumentoFisico: true, habilidades: ['Ai Minhas Costas'], resumo: 'For, Des e Con –1; +2 níveis; três complicações de idade; sem Aumento de Atributo físico' },
    anciao: { atributos: { for: -2, des: -2, con: -2 }, niveisExtras: 3, complicacoesIdade: 4, bloqueiaAumentoFisico: true, habilidades: ['O Inverno da Vida'], resumo: 'For, Des e Con –2; +3 níveis; quatro complicações de idade; sem Aumento de Atributo físico' },
  };

  /* ---------- Idades das raças (quadro, Heróis p. 289) ----------
   * base = idade em que cada faixa começa (humanos). Fator 2 e 5 valem a partir de adulto (crianças, adolescentes
   * e jovens começam nas mesmas idades humanas); fator 0,7 vale para todos os intervalos, arredondado ao mais próximo. */
  const BASE = { crianca: 9, adolescente: 13, jovem: 18, adulto: 25, maduro: 40, velho: 60, anciao: 80 };
  const ORDEM = ['crianca', 'adolescente', 'jovem', 'adulto', 'maduro', 'velho', 'anciao'];
  const GRUPOS = [
    { fator: 2, desde: 'adulto', racas: ['anao', 'meio-elfo', 'qareen'] },
    { fator: 5, desde: 'adulto', racas: ['dahllan', 'duende', 'eiradaan', 'elfo', 'golem', 'osteon', 'satiro', 'silfide'] },
    { fator: 0.7, desde: 'crianca', racas: ['goblin', 'trog'] },
  ];
  const grupoDe = (racaId) => GRUPOS.find((g) => g.racas.includes(racaId)) || null;
  const inicios = (racaId) => {
    const g = grupoDe(racaId);
    const r = {};
    ORDEM.forEach((f) => { r[f] = g && ORDEM.indexOf(f) >= ORDEM.indexOf(g.desde) ? Math.round(BASE[f] * g.fator) : BASE[f]; });
    return r;
  };
  M.longevidade = {
    fonte: { livro: 'herois', pagina: 289 },
    base: BASE,
    grupos: GRUPOS,
    // goblin/trog: { crianca: 6, adolescente: 9, jovem: 13, adulto: 18, maduro: 28, velho: 42, anciao: 56 } (exemplo do livro)
    inicios,
    faixaDaIdade(idade, racaId) {
      const ini = inicios(racaId);
      let achou = null;
      ORDEM.forEach((f) => { if (idade >= ini[f]) achou = f; });
      return achou; // null = abaixo da idade mínima de criança
    },
  };

  /* ---------- Idade do livro básico (LB p. 108; substituída por Idades Variadas quando esta estiver ligada) ---------- */
  M.idadeBasica = {
    fonte: { livro: 'lb', pagina: 108 },
    idadeInicial: {
      '1d6+15': ['barbaro', 'bucaneiro', 'ladino', 'lutador'],
      '2d4+15': ['bardo', 'cacador', 'cavaleiro', 'guerreiro', 'nobre', 'paladino'],
      '2d6+15': ['arcanista', 'clerigo', 'druida', 'inventor'],
    },
    // cumulativos: velho soma maduro + velho (For/Des/Con –3, Int/Sab/Car +2)
    categorias: [
      { id: 'maduro', idade: 45, atributos: { for: -1, des: -1, con: -1, int: 1, sab: 1, car: 1 } },
      { id: 'velho', idade: 70, atributos: { for: -2, des: -2, con: -2, int: 1, sab: 1, car: 1 } },
    ],
    longevidadeMaxima: '70+2d20',
    // multiplicam as idades de maduro e velho e a longevidade máxima; x5 não têm longevidade máxima
    fatores: { anao: 2, qareen: 2, dahllan: 5, elfo: 5, golem: 5, osteon: 5, silfide: 5 },
    semLongevidadeMaxima: ['dahllan', 'elfo', 'golem', 'osteon', 'silfide'],
  };

  /* ---------- Métodos de atributos (LB p. 17; Heróis pp. 280–281) ---------- */
  const CUSTO_PONTOS = { '-1': -1, 0: 0, 1: 1, 2: 2, 3: 4, 4: 7 };
  // Tabela 1-1 (LB p. 17): 7 ou menos –2; 8-9 –1; 10-11 0; 12-13 1; 14-15 2; 16-17 3; 18 4
  const converter = (v) => (v <= 7 ? -2 : v >= 18 ? 4 : Math.floor((v - 10) / 2));
  // Nimb (Heróis p. 281): 1–3 = –3; 18–19 = 4; 20 = 5; o resto pela Tabela 1-1
  const converterNimb = (v) => (v <= 3 ? -3 : v >= 20 ? 5 : v >= 18 ? 4 : converter(v));
  // rolagem: cada um dos 6 valores é a soma de 'cada' (convertida pela Tabela 1-1); somaMinima: se a soma dos 6
  // atributos convertidos ficar abaixo, rola de novo o menor valor. pool (Nimb): os 6 dados que sobram são os valores.
  M.metodosAtributos = {
    pontos: { tipo: 'pontos', pontos: 10, custos: CUSTO_PONTOS, minimo: -1, maximo: 4, resumo: '10 pontos; –1 devolve 1 ponto' },
    rolagem: { tipo: 'rolagem', valores: 6, cada: { quantidade: 4, lados: 6, descartarMenores: 1 }, somaMinima: 6, resumo: '6× 4d6 menos o menor; se a soma dos atributos for menor que 6, rola de novo o menor' },
    classica: { tipo: 'rolagem', valores: 6, cada: { quantidade: 3, lados: 6, descartarMenores: 0 }, somaMinima: 6, emOrdemOpcional: true, resumo: '6× 3d6 (opcional: em ordem)' },
    // "3d6+6 menos o menor": 3d6 mais um dado fixo em 6, descartando o menor = 6 + os dois maiores de 3d6 (8 a 18)
    epica: { tipo: 'rolagem', valores: 6, cada: { quantidade: 3, lados: 6, fixos: [6], descartarMenores: 1 }, somaMinima: 6, resumo: '6× (3d6 + 6) menos o menor' },
    valkaria: { tipo: 'distribuir', base: 8, dados: { quantidade: 7, lados: 6 }, dadosInteiros: true, maximoConvertido: 4, resumo: 'Atributos começam em 8; 7d6 distribuídos inteiros; converte (máx. 4)' },
    khalmyr: { tipo: 'arranjo', valores: [3, 3, 2, 1, 0, -1], resumo: 'Distribui 3, 3, 2, 1, 0 e –1' },
    nimb: { tipo: 'pool', dados: { quantidade: 7, lados: 20, descartarMenores: 1 }, conversao: 'nimb', resumo: '7d20 menos o menor; 1–3 = –3, 18–19 = 4, 20 = 5' },
    'pontos-variados': { tipo: 'pontos', opcoesPontos: [5, 15], custos: CUSTO_PONTOS, minimo: -1, maximo: 4, resumo: 'Como pontos, com 5 (pé no chão) ou 15 (épico)' },
    converter,
    converterNimb,
  };

  /* ---------- Objetivos heroicos (Heróis pp. 292–293): só a conclusão muda a ficha de forma permanente ---------- */
  M.objetivosHeroicos = {
    desafio: { beneficio: { pmTemporarios: '2d4' }, penalidade: { condicao: 'fatigado' }, conclusao: { escolhas: [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: 'Desafio concluído: +1 em dois atributos' }] }, resumo: 'Conclusão: +1 em dois atributos diferentes' },
    descoberta: { penalidade: { condicao: 'frustrado' }, conclusao: { efeitos: [{ t: 'atr', a: 'int', v: 1 }], escolhas: [{ id: 'poder', tipo: 'poder', rotulo: 'Poder geral (Descoberta)' }] }, resumo: 'Conclusão: Int +1 e um poder geral' },
    lideranca: { penalidade: { condicao: 'alquebrado' }, conclusao: { efeitos: [{ t: 'atr', a: 'car', v: 1 }] }, resumo: 'Conclusão: Car +1 e uma estrutura (mestre)' },
    obra: { beneficio: { pmTemporarios: '1d4' }, penalidade: { condicao: 'abalado' }, conclusao: { efeitos: [{ t: 'atr', a: 'con', v: 1 }] }, resumo: 'Conclusão: Con +1 e os benefícios da obra (mestre)' },
    riqueza: { penalidade: { condicao: 'alquebrado' }, conclusao: { reducaoCustoPM: 2 }, resumo: 'Conclusão: uma habilidade escolhida custa –2 PM' },
    salvacao: { penalidade: { condicao: 'vulnerável' }, conclusao: { efeitos: [{ t: 'defesa', v: 2 }, { t: 'resist', v: 2 }], parceiro: 'mestre' }, resumo: 'Conclusão: +2 Defesa e resistência e um parceiro mestre' },
    vinganca: { penalidade: { condicao: 'fraco' }, conclusao: { efeitos: [{ t: 'atr', a: 'for', v: 1 }], escolhas: [{ id: 'poder', tipo: 'poder', grupo: 'combate', rotulo: 'Poder de combate (Vingança)' }] }, resumo: 'Conclusão: For +1 e um poder de combate' },
  };

  /* ---------- Papéis no grupo (Heróis pp. 294–295) ----------
   * O livro dá um papel por jogador; a regra da mesa (28/12/2026) deixa assumir mais de um. Com a regra da casa
   * (caixa no bloco dos papéis), o papel do livro troca o bônus por um treinamento: a escolha "treinamento" é montada
   * em montar.js (escolhasCasa), com a lista de perícias e as proficiências do poder Proficiência (LB p. 129). */
  const OFICIOS_PAPEL = ['alquimista', 'armeiro', 'artesao', 'alfaiate', 'cozinheiro', 'carpinteiro', 'escriba', 'escultor', 'estalajadeiro', 'fazendeiro', 'ourives', 'pedreiro', 'pescador', 'pintor'].map((o) => 'oficio:' + o);
  M.oficiosPapel = OFICIOS_PAPEL;
  // função da mesa, não está no livro: aparece com "regra da mesa" no lugar da página
  M.papeisMesa = [
    {
      id: 'poder-extra', nome: 'Poder extra (só pro chicoteado)', fonte: 'herois', mesa: true,
      resumo: 'Um poder geral à escolha',
      texto: 'Função da mesa, não está no livro. Só o chicoteado pode marcar esta função. Ela dá um poder geral à escolha, com os pré-requisitos normais.',
      escolhas: [{ id: 'poder', tipo: 'poder', rotulo: 'Poder extra (só pro chicoteado)' }],
    },
  ];
  M.papeis = {
    advogado: { efeitos: [{ t: 'pm', v: 1 }], resumo: '+1 PM' },
    arquivista: { efeitos: [per('diplomacia', 1)], resumo: '+1 em Diplomacia' },
    bibliotecario: { efeitos: [per('conhecimento', 1)], resumo: '+1 em Conhecimento' },
    cartografo: { efeitos: [per('sobrevivencia', 1)], resumo: '+1 em Sobrevivência' },
    enfermeiro: { efeitos: [per('cura', 1)], resumo: '+1 em Cura' },
    estrategista: { efeitos: [per('guerra', 1)], resumo: '+1 em Guerra' },
    teratologo: { efeitos: [per('misticismo', 1)], resumo: '+1 em Misticismo' },
    // bônus de +1 (não treino) em Nobreza ou em um Ofício: o motor converte a opção em { t: 'pericia', p, v: 1 }
    // "um Ofício": cada especialidade é uma perícia (LB p. 121); a opção antiga 'oficio' dava +1 em todos
    tesoureiro: { escolhas: [{ id: 'pericia', tipo: 'opcao', opcoes: ['nobreza', ...OFICIOS_PAPEL], valor: 1, rotulo: 'Tesoureiro: +1 em Nobreza ou em um Ofício' }], resumo: '+1 em Nobreza ou em um Ofício' },
    xerife: { efeitos: [per('iniciativa', 1)], resumo: '+1 em Iniciativa' },
  };

  /* ---------- Regras que o motor precisa ligar (chaves = ids de regrasOpcionais) ---------- */
  M.regrasOpcionais = {
    'atributos-variados': { resumo: 'Libera os métodos clássica, épica, Valkaria, Khalmyr, Nimb e pontos variados', metodos: ['classica', 'epica', 'valkaria', 'khalmyr', 'nimb', 'pontos-variados'] },
    'racas-abertas': { resumo: 'Cada modificador numérico fixo da raça pode ir para qualquer atributo; no máximo um modificador por atributo', redistribuirModificadores: true, umPorAtributo: true },
    'devocoes-abertas': { resumo: 'Qualquer personagem pode ser devoto de qualquer divindade, sem restrição de raça ou classe', ignorarRestricaoDevotos: true },
    complicacoes: { resumo: 'Uma complicação (geral ou da classe de 1º nível) dá um poder geral extra; poder de complicação de classe só vale com metade dos níveis na classe', maximo: 1, poderGeral: 1, classeDoPrimeiroNivel: true, poderExigeMetadeDosNiveis: true },
    'idades-variadas': { resumo: 'Faixas etárias da Tabela 4-2; substitui o envelhecimento do LB p. 108', colecao: 'faixasEtarias', padrao: 'jovem', substitui: 'idade' },
    'o-peso-da-idade': { resumo: 'Complicações de idade por faixa (1/2/3/4), cumulativas, sem poder geral próprio', colecao: 'complicacoes', filtro: 'idade' },
    'objetivos-heroicos': { resumo: 'Um objetivo por personagem; benefício 1×/aventura, penalidade até o fim da aventura, conclusão permanente', colecao: 'objetivosHeroicos' },
    'papeis-no-grupo': { resumo: 'No livro, cada jogador assume exatamente um papel; regra da mesa: pode assumir mais de um; regra da casa (caixa): o papel do livro troca o bônus por um treinamento (perícia ou proficiência)', colecao: 'papeis', maximo: null, maximoLivro: 1 },
    fundamentalistas: { resumo: 'Devoto fundamentalista: +1 poder concedido; segue também os dogmas; só usa a arma preferida do deus', poderesConcedidosExtras: 1, soArmaPreferida: true },
    'devocao-ampla': {
      resumo: 'Clérigos e frades do Panteão, druidas de Arton e paladinos do bem: sem poderes concedidos, +2 PM por patamar',
      classes: ['clerigo', 'frade', 'druida', 'paladino'], semPoderesConcedidos: true,
      efeitos: (n) => [{ t: 'pm', v: 2 * patamar(n || 1) }],
    },
    'treinamento-variante-do-mestre': { resumo: 'Benefícios de treinamento acumulam entre níveis; com quatro, perde todos e sobe um nível' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
