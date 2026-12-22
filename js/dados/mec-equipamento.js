/*
 * Mecânica do equipamento mundano de Tormenta20: o que muda número fixo na ficha.
 * O texto (armas, armaduras, itens, melhorias, materiais, regras) está em dados/fonte/equipamento.texto.json;
 * aqui ficam só efeitos, condições e tabelas. Fontes: LB pp. 140–167 (+ couro de dragão p. 312),
 * Heróis de Arton pp. 216–243, Ameaças de Arton pp. 392–401, Deuses de Arton pp. 48–54, Atlas e Coração de Rubi.
 *
 * efeitosItens[idDoItem]:
 *   uso        'vestido' (conta no limite de 4 itens vestidos, LB p. 141), 'empunhado', 'armadura', 'outro' ou 'sem'
 *   efeitos    efeitos fixos enquanto o item está em uso (mesmos tipos de mec-base); condições:
 *              classe (só com nível na classe), semProf (some com a proficiência), comArmadura
 *   pericia    perícia que o vestuário modifica (Aprimorado/Multifuncional somam nela)
 *   ferramenta perícia que a ferramenta modifica, ou 'param' (vem do parâmetro do item)
 *   parcial    o uso em que o bônus vale (o bônus de Aprimorado vira nota)
 *   parametro  { rotulo, opcoes } escolhido ao comprar (Ofício dos instrumentos, assunto da coleção…)
 *   eso        bônus de esotérico { cd, limite, tipo: 'arcana' | 'divina', classe }
 *   instrumento true: instrumento musical (aceita melhorias de esotérico, LB p. 158)
 *   notas      o que o item faz e a ficha não soma (situacional)
 * melhorias[id]: cat (padrão = "para" do texto), req, excl, reqQualquer, soPesada, soDisparo,
 *   soPericia, resumo, arma { ataque, dano, margem, mult, alcance, extra, notas }, armadura { defesa, pen, delicada },
 *   eso { cd, limite }, efeitos, pericia, nota. Campos marcados "(dado)" ainda não são lidos por js/regras.js.
 * materiais[id]: escolhidos à parte da melhoria Material Especial (que conta como melhoria). resumo; preco por
 *   categoria (Tabela 3-9: arma, armaduraLeve, armaduraPesada, escudo, esoterico; null = não se vende);
 *   porCategoria { arma, armadura, armaduraLeve, armaduraPesada, escudo, esoterico }: o que vale em cada tipo de item
 *   (armadura = texto para os dois pesos; armaduraLeve/armaduraPesada = os números de cada peso).
 * kitInicial, armadurasIniciais, equipamentoInicial, dinheiroPorNivel, precoMelhorias e cdMelhorias (Tabela 3-7).
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const per = H.per;
  const instr = (notas, mais) => ({ uso: 'empunhado', ferramenta: 'atuacao', parcial: 'tocando o instrumento', instrumento: true, ...(notas ? { notas } : {}), ...(mais || {}) });
  const vest = (p, v, mais) => ({ uso: 'vestido', pericia: p, efeitos: [per(p, v)], ...(mais || {}) });
  const nota = (uso, ...notas) => ({ uso, notas });

  // ---------- equipamento inicial (LB p. 140) e tabelas ----------
  M.kitInicial = ['mochila', 'saco-de-dormir', 'traje-de-viajante'];
  M.armadurasIniciais = ['armadura-de-couro', 'couro-batido', 'gibao-de-peles'];
  M.equipamentoInicial = {
    fonte: 'lb', pagina: 140, kit: M.kitInicial,
    armaSimples: { categoria: 'simples' }, armaMarcial: { categoria: 'marcial', exigeProficiencia: 'marcial' },
    armaduras: M.armadurasIniciais,
    // "Se você tiver proficiência com armaduras pesadas, em vez disso pode começar com uma brunea"
    armaduraPesada: { exigeProficiencia: 'pesada', opcoes: ['brunea'] },
    escudo: { exigeProficiencia: 'escudo', item: 'escudo-leve' }, semArmadura: ['arcanista'], dinheiroNivel1: '4d6',
  };
  // Tabela 3-1 (LB p. 140): dinheiro inicial acima do 1º nível
  M.dinheiroPorNivel = { 2: 300, 3: 600, 4: 1000, 5: 2000, 6: 3000, 7: 5000, 8: 7000, 9: 10000, 10: 13000, 11: 19000, 12: 27000, 13: 36000, 14: 49000, 15: 66000, 16: 88000, 17: 110000, 18: 150000, 19: 200000, 20: 260000 };
  // Tabela 3-7 (LB p. 164): aumento no preço e na CD de fabricação por número de melhorias (0 a 4)
  M.precoMelhorias = [0, 300, 3000, 9000, 18000];
  M.cdMelhorias = [0, 5, 10, 15, 20];

  // ---------- etiquetas de armas (o resto vem do campo "habilidades" do texto) ----------
  // somaFor: arma de disparo que soma Força no dano; marcialDuasMaos: exótica que serve como marcial de duas mãos;
  // arremessavel: arma corpo a corpo que pode ser arremessada; arco; recarga (dado); naoMontado / montado (dado)
  const rec = (acao, props, mais) => ({ propriedades: props || [], recarga: acao, ...(mais || {}) });
  M.armas = {
    adaga: ['arremesso', 'ocultavel', 'arremessavel'],
    lanca: ['arremesso', 'arremessavel'],
    bordao: ['dupla'],
    pique: ['alongada'],
    azagaia: ['arremesso'],
    'besta-leve': { propriedades: [], recarga: 'movimento' },
    funda: { propriedades: ['somaFor'], recarga: 'movimento' },
    'arco-curto': { propriedades: [], arco: true },
    machadinha: ['arremesso', 'arremessavel'],
    cimitarra: ['agil'],
    florete: ['agil'],
    mangual: ['versatil'],
    tridente: ['versatil', 'arremesso', 'arremessavel'],
    alabarda: ['alongada'],
    'lanca-montada': { propriedades: ['alongada'], montado: 'com uma mão se montado; +2d8 em investida montada' },
    'arco-longo': { propriedades: ['somaFor'], arco: true, naoMontado: true },
    'besta-pesada': { propriedades: [], recarga: 'padrão' },
    chicote: ['agil', 'versatil'],
    'espada-bastarda': ['adaptavel', 'marcialDuasMaos'],
    katana: ['adaptavel', 'agil', 'marcialDuasMaos'],
    'machado-anao': ['marcialDuasMaos'],
    'corrente-de-espinhos': ['agil', 'dupla', 'versatil'],
    'machado-taurico': ['desbalanceada'],
    pistola: { propriedades: [], recarga: 'padrão' },
    mosquete: { propriedades: [], recarga: 'padrão' },
    'besta-de-mao': { propriedades: ['surpreendente'], recarga: 'movimento' },
    'martelo-leve': ['arremesso', 'arremessavel'],
    'bico-de-corvo': ['alongada', 'versatil'],
    desmontador: ['alongada', 'versatil'],
    'lanca-de-justa': ['alongada'],
    malho: ['versatil'],
    'martelo-longo': ['alongada'],
    'tan-korak': ['versatil'],
    'tai-tai': { propriedades: [], recarga: 'movimento' },
    'arco-montado': { propriedades: [], arco: true },
    'besta-dupla': { propriedades: [], recarga: 'completa' },
    kimbata: ['ocultavel', 'surpreendente'],
    'espada-canora': ['agil'],
    'espada-gadanho': ['agil', 'surpreendente'],
    khopesh: ['versatil'],
    'lanca-de-falange': ['alongada', 'arremesso', 'arremessavel', 'marcialDuasMaos'],
    'machado-de-haste': ['adaptavel', 'alongada', 'marcialDuasMaos'],
    rapieira: ['agil'],
    marrao: ['desbalanceada'],
    boleadeira: ['arremesso'],
    chakram: ['arremesso'],
    'arco-de-guerra': { propriedades: ['desbalanceada', 'somaFor'], arco: true, naoMontado: true },
    balestra: { propriedades: ['somaFor'], recarga: 'padrão' },
    garrucha: { propriedades: ['ocultavel', 'surpreendente'], recarga: 'padrão' },
    'canhao-portatil': { propriedades: ['desbalanceada'], recarga: 'completa' },
    tetsubo: ['versatil'],
    traque: { propriedades: [], recarga: 'padrão' },
    arcabuz: { propriedades: ['desbalanceada'], recarga: 'padrão' },
    bacamarte: { propriedades: [], recarga: 'completa' },
    'pistola-punhal': { propriedades: ['agil', 'hibrida'], recarga: 'padrão' },
    'mordida-do-diabo': ['agil', 'versatil'],
    'presa-de-serpente': ['agil'],
    'lanca-de-fogo': { propriedades: ['alongada', 'hibrida'], recarga: 'padrão' },
    shuriken: ['arremesso'],
    arpao: ['arremesso'],
    'bacamarte-cdr': { propriedades: [], recarga: 'completa' },
  };
  // itens que servem de arma (dado): comoArma = id da arma cujas estatísticas usa
  M.itensArma = {
    'pe-de-cabra': { comoArma: 'clava', pagina: 155 },
    'cajado-arcano': { comoArma: 'bordao', pagina: 160 },
    ferula: { comoArma: 'maca', fonte: 'deuses', pagina: 49 },
    tocha: { arma: { categoria: 'simples', proposito: 'corpo', empunhadura: 'leve', dano: '1d4', critico: 'x2', tipo: 'Impacto', extra: '1 de fogo' }, pagina: 157 },
    'ankh-solar': { arma: { categoria: 'simples', proposito: 'corpo', empunhadura: 'leve', dano: '1d6', critico: '19', tipo: 'Corte' }, fonte: 'ameacas', pagina: 396 },
    'escudo-leve': { arma: { proficiencia: 'marcial', dano: '1d4', critico: 'x2', tipo: 'Impacto' }, nota: 'perde o bônus na Defesa até o próximo turno', pagina: 153 },
    'escudo-pesado': { arma: { proficiencia: 'marcial', dano: '1d6', critico: 'x2', tipo: 'Impacto' }, nota: 'perde o bônus na Defesa até o próximo turno', pagina: 153 },
    broquel: { comoArma: 'escudo-leve', fonte: 'herois', pagina: 225 },
    sagna: { comoArma: 'escudo-pesado', fonte: 'herois', pagina: 226 },
  };

  // ---------- efeitos de itens ----------
  M.efeitosItens = {
    // armaduras e escudos com efeito próprio
    'armadura-acolchoada': { uso: 'armadura', efeitos: [per('fortitude', 2)] },
    'armadura-sensual': { uso: 'armadura', notas: ['permite usar o poder Atraente; se já o tem, o bônus dele passa a +5'] },
    'armadura-de-folhas': { uso: 'armadura', notas: ['+2 PM se for treinado em Sobrevivência (após 1 dia de uso), cumulativo com outros itens'] },
    'armadura-de-engenhoqueiro-goblin': { uso: 'armadura', efeitos: [{ t: 'carga', v: 2 }, per('furtividade', -5)], notas: ['até mais 8 espaços guardados, com –1 de penalidade de armadura por espaço extra (até –10)', 'não aplica a penalidade para ativar engenhocas; a penalidade não pode ser reduzida (Ajustada etc.)'] },
    'cota-de-moedas': { uso: 'armadura', efeitos: [per('diplomacia', 2)], notas: ['pode virar –2 contra quem despreza ostentação'] },
    'colete-fora-da-lei': { uso: 'armadura', notas: ['+2 na Defesa contra armas de disparo'] },
    brigantina: { uso: 'armadura', notas: ['–2 na Defesa contra armas de perfuração'] },
    'armadura-de-chumbo': { uso: 'armadura', efeitos: [{ t: 'rd', v: 2, tipo: 'mundano' }, { t: 'resistContra', contra: 'magia', v: 2 }], notas: ['RD 2/mundano e resistência a magia +2, cumulativos com outros itens'] },
    'armadura-de-justa': { uso: 'armadura', notas: ['+5 para resistir a ser derrubado montado; +2 na Defesa contra perfuração; penalidade de armadura +2 pior se não estiver montado'] },
    'armadura-de-hussardo-alado': { uso: 'armadura', notas: ['em investida montada, teste de Intimidação para assustar o alvo (1/cena por oponente)'] },
    'armadura-de-pedra': { uso: 'armadura', efeitos: [{ t: 'rd', v: 2 }], notas: ['deslocamento reduzido à metade (em vez de –3m)', 'não pode receber material especial'] },
    broquel: { uso: 'armadura', notas: ['não dá Defesa: 1/rodada, ao ser atingido, teste de ataque corpo a corpo; –2 de dano a cada 10 pontos do resultado'] },
    'escudo-de-vime': { uso: 'armadura', notas: ['empunhado com as duas mãos; não serve montado nem para atacar'] },
    'escudo-torre': { uso: 'armadura', notas: ['ação de movimento para fixar no chão e dar cobertura leve; não serve montado nem para atacar'] },
    sagna: { uso: 'armadura', notas: ['deslizando nas ondas, sem penalidade de armadura para natação e avança o deslocamento inteiro (ou +3m de natação)'] },
    'armadura-de-ossos': { uso: 'armadura', efeitos: [per('intimidacao', 1)], notas: ['+1 na CD de seus efeitos de medo'] },
    'veste-de-teia-de-aranha': { uso: 'armadura', efeitos: [per('furtividade', 5)], notas: ['não pode receber material especial'] },
    'armadura-de-quitina': { uso: 'armadura', efeitos: [{ t: 'semReducaoArmaduraPesada' }] },
    'escudo-de-couro': { uso: 'armadura', notas: ['+2 na Defesa contra ataques à distância; não serve para atacar'] },

    // vestuário (LB p. 159)
    'andrajos-de-aldeao': { uso: 'vestido', pericia: 'investigacao', parcial: 'para interrogar', notas: ['+2 em Investigação para interrogar; Aparência Inofensiva com CD +2', '–2 em perícias de Carisma contra quem se importa com classe social'] },
    bandana: vest('intimidacao', 1),
    'botas-reforcadas': nota('vestido', '+1,5m de deslocamento quando reduzido por terreno difícil (após a redução)'),
    'camisa-bufante': vest('atuacao', 1),
    'capa-esvoacante': vest('enganacao', 1),
    'capa-pesada': vest('fortitude', 1),
    'casaco-longo': { uso: 'vestido', pericia: 'fortitude', parcial: 'contra frio', notas: ['+5 em Fortitude contra frio', 'penalidade de armadura –2'] },
    'chapeu-arcano': { uso: 'vestido', efeitos: [{ t: 'pm', v: 1, classe: 'arcanista' }], notas: ['o +1 PM só vale com Caminho do Arcanista'] },
    'enfeite-de-elmo': { uso: 'vestido', efeitos: [{ t: 'resistContra', contra: 'medo', v: 2 }] },
    'farrapos-de-ermitao': { uso: 'vestido', pericia: 'adestramento', efeitos: [per('diplomacia', -2), per('adestramento', 2)], notas: ['–2 em Investigação para interrogar'] },
    'gorro-de-ervas': vest('vontade', 1),
    'luva-de-pelica': vest('ladinagem', 1),
    manopla: nota('vestido', 'ataques desarmados causam dano letal; recebe melhorias e encantos para eles'),
    'manto-camuflado': { uso: 'vestido', pericia: 'furtividade', parcial: 'no terreno do manto', parametro: { rotulo: 'Terreno', opcoes: H.TERRENOS }, notas: ['+2 em Furtividade no terreno do manto'] },
    'manto-eclesiastico': vest('religiao', 1),
    'robe-mistico': vest('misticismo', 1),
    'sapatos-de-camurca': vest('acrobacia', 1),
    tabardo: vest('diplomacia', 1),
    'traje-da-corte': nota('vestido', 'sem ele, –5 em perícias de Carisma em bailes e palácios'),
    'traje-de-viajante': { uso: 'sem' },
    'veste-de-seda': vest('reflexos', 1),
    // vestuário (Heróis pp. 232–233)
    'avental-de-forja': { uso: 'vestido', notas: ['perde 1d6 PV para +1 num teste de Ofício (cumulativo com outros itens)'] },
    camisolao: nota('vestido', 'dormindo só com ele, descanso confortável vira luxuoso'),
    'capa-com-dragonas': nota('vestido', 'a armadura conta como traje da corte'),
    'casaca-de-apetrechos': { uso: 'vestido', efeitos: [{ t: 'carga', v: 4 }], notas: ['penalidade de armadura –2; não pode ser usada com armadura'] },
    'chapeu-emplumado': nota('vestido', '1ª rodada de combate: ação de movimento para saudar e ganhar 1 PM temporário'),
    'elmo-leve': nota('vestido', 'fortificação 25%; –2 em Iniciativa e Percepção sem proficiência com armaduras pesadas'),
    'elmo-pesado': nota('vestido', 'fortificação 50%; –5 em Iniciativa e Percepção (–2 com proficiência com armaduras pesadas)'),
    'jaqueta-de-couro': { uso: 'vestido', pericia: 'investigacao', parcial: 'para interrogar', notas: ['+1 em Investigação para interrogar, gastando metade do dinheiro'] },
    'luva-de-falcoaria': { uso: 'vestido', pericia: 'adestramento', parcial: 'com pássaros', notas: ['+2 em Adestramento com pássaros e criaturas semelhantes'] },
    'luva-magnetica': nota('vestido', 'vítima de punga sofre –5 na Percepção para notar'),
    'mascara-bucal': nota('vestido', 'quem o vê precisa de Percepção CD 25 para descrevê-lo depois'),
    'mascara-completa': { uso: 'vestido', ferramenta: 'param', parametro: { rotulo: 'Perícia de Carisma', opcoes: ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina'] }, notas: ['+1 na perícia de Carisma escolhida pela forma da máscara'] },
    'mascara-de-baile': nota('vestido', '1/cena em baile ou festa: repete um teste de Diplomacia ou Enganação'),
    'mascara-de-soldador': nota('vestido', 'em testes de Ofício, Percepção para ajudar a si mesmo'),
    monoculo: nota('vestido', 'Orgulho em teste de Vontade: bônus +2 maior'),
    'oculos-de-aeronauta': vest('pilotagem', 1, { notas: ['cumulativo com outros bônus de itens'] }),
    palmar: nota('vestido', 'mãos ocupadas; passando em Atletismo para nadar, avança o deslocamento inteiro'),
    peruca: nota('vestido', 'Carisma menor que 0 conta como 0 nas perícias de Carisma (exceto Adestramento) por uma cena'),
    rondel: { uso: 'vestido', efeitos: [{ t: 'defesa', v: 1, comArmadura: true }, { t: 'ataque', v: -2, comArmadura: true, semProf: 'pesada' }], notas: ['+1 no bônus de Defesa da armadura (cumulativo com outros itens)'] },
    'roupao-elegante': { uso: 'vestido', pericia: 'diplomacia', parcial: 'em casa', notas: ['+5 em Diplomacia numa estrutura sua; não funciona com armadura ou item que dê bônus em perícia de For, Des ou Con'] },
    rufo: nota('vestido', 'com traje da corte, o traje dá +1 em Diplomacia'),
    'sapatos-confortaveis': nota('vestido', 'ignora o primeiro teste de Fortitude por marcha forçada'),
    'sapatos-de-salto-alto': { uso: 'vestido', efeitos: [{ t: 'desloc', v: -1.5 }], notas: ['falha automaticamente na Fortitude por marcha forçada', '1/cena: caminhar diante de uma criatura dá Atraente contra ela (+5 se já tiver)'] },
    'veste-acolchoada': nota('vestido', 'sob armadura: penalidade de armadura –2 e –1 no multiplicador de crítico sofrido (mínimo x2)'),
    // vestuário (Ameaças p. 396)
    'garra-feroz': nota('vestido', 'como manopla, também para garras e armas naturais (Forma Selvagem)'),
    'manto-do-mantor': nota('vestido', 'camuflagem total na escuridão completa, mesmo contra visão no escuro'),
    'manto-pesado': { uso: 'vestido', efeitos: [{ t: 'imunidade', v: 'ofuscado' }], notas: ['não é considerado sob luz solar'] },
    sombreiro: { uso: 'vestido', efeitos: [{ t: 'resistContra', contra: 'efeitos de sentidos', v: 2 }] },
    'traje-selako': { uso: 'vestido', pericia: 'atletismo', parcial: 'para nadar', notas: ['+2 em Atletismo para nadar e +3m de deslocamento de natação'] },
    // vestuário (Deuses pp. 49–51)
    'anel-eclesiastico': { uso: 'vestido', efeitos: [{ ...per('diplomacia', 1), classe: 'clerigo' }, { ...per('intimidacao', 1), classe: 'clerigo' }, { ...per('diplomacia', 1), classe: 'frade' }, { ...per('intimidacao', 1), classe: 'frade' }], notas: ['só para clérigos e frades'] },
    'carcaca-do-predador-primal': nota('vestido', 'em forma selvagem: +1 no bônus de Defesa da forma'),
    'garras-do-predador-primal': nota('vestido', 'em forma selvagem: +1 no dano com armas naturais'),
    'penas-do-predador-primal': nota('vestido', 'em forma selvagem: +2 em Atletismo e +3m de deslocamento'),
    'habito-monastico': { uso: 'vestido', efeitos: [{ t: 'resistContra', contra: 'efeitos mentais', v: 2 }], notas: ['+2 na CD de Tranquilidade', '–2 em perícias de Carisma contra ricos, nobres ou arrogantes'] },
    'habito-sacerdotal': nota('vestido', '+2 em perícias de Carisma com devotos do mesmo deus'),
    'manto-de-alto-sacerdote': nota('vestido', 'com Autoridade Eclesiástica: +1 PM por patamar acima de iniciante (após um dia de uso)'),
    'piercing-de-umbigo': nota('vestido', 'sem armadura ou com armadura sensual: +1 na CD de habilidades que enfeitiçam, fascinam ou deixam pasmo'),
    sandalias: nota('vestido', '+1 PM se for conjurador divino', '–2 para resistir a clima e a ser derrubado'),
    tonsura: { uso: 'vestido', efeitos: [per('intimidacao', -5)], notas: ['permite Aparência Inofensiva (se já tem, contra as duas primeiras criaturas que o atacarem)'] },
    'tunica-do-virtuoso': nota('vestido', 'conta como uma Virtude Paladinesca para os PM adicionais (após um dia de uso)'),

    // equipamento de aventura com efeito
    'mochila-de-aventureiro': { uso: 'vestido', efeitos: [{ t: 'carga', v: 2 }] },
    'armacao-para-mochila': { uso: 'outro', efeitos: [{ t: 'carga', v: 6 }], notas: ['só encaixada numa mochila de aventureiro: ela passa a dar +6 espaços (em vez de +2)', 'sacar itens da mochila leva uma ação a mais'] },
    'simbolo-sagrado': { uso: 'vestido', notas: ['+1 em testes de resistência se for devoto do deus do símbolo (vestido ou empunhado)'] },
    'favor-da-pessoa-amada': { uso: 'outro', efeitos: [{ t: 'pm', v: 2 }], notas: ['cumulativo com bônus de outros itens; só se dado espontaneamente'] },
    patua: { uso: 'vestido', notas: ['se tiver devoção: RD 2/mundano e resistência a magia +1'] },

    // ferramentas (LB p. 158)
    'alaude-elfico': instr(['Inspiração como ação de movimento']),
    'colecao-de-livros': { uso: 'outro', ferramenta: 'param', parametro: { rotulo: 'Assunto', opcoes: ['conhecimento', 'guerra', 'misticismo', 'nobreza', 'religiao'] }, notas: ['+1 na perícia do assunto escolhido'] },
    'equipamento-de-viagem': { uso: 'outro', ferramenta: 'sobrevivencia', parcial: 'para acampar', notas: ['sem ele, –5 em Sobrevivência para acampar'] },
    'estojo-de-disfarces': { uso: 'outro', ferramenta: 'enganacao', parcial: 'para disfarce', notas: ['sem ele, –5 em Enganação para disfarce'] },
    'flauta-mistica': instr(null, { eso: [{ cd: 1, classe: 'bardo' }] }),
    gazua: { uso: 'empunhado', ferramenta: 'ladinagem', parcial: 'para abrir fechaduras', notas: ['sem ela, –5 em Ladinagem para abrir fechaduras'] },
    'instrumentos-de-oficio': { uso: 'empunhado', ferramenta: 'param', parametro: { rotulo: 'Ofício', opcoes: ['armeiro', 'artesao', 'alquimista', 'cozinheiro', 'alfaiate', 'carpinteiro', 'pedreiro', 'ourives', 'fazendeiro', 'pescador', 'estalajadeiro', 'escriba', 'escultor', 'pintor'].map((o) => 'oficio:' + o) }, notas: ['sem os instrumentos do seu Ofício, –5 nessa perícia'] },
    'instrumento-musical': instr(),
    luneta: { uso: 'empunhado', ferramenta: 'percepcao', parcial: 'para observar em alcance longo ou além', notas: ['+5 em Percepção para observar em alcance longo ou além'] },
    'maleta-de-medicamentos': { uso: 'empunhado', ferramenta: 'cura', notas: ['sem ela, –5 em Cura'] },
    sela: { uso: 'outro', ferramenta: 'cavalgar', notas: ['vai na montaria e não ocupa espaço seu; sem sela, –5 em Cavalgar'] },
    'tambor-das-profundezas': instr(['alcance da Inspiração e das Músicas de Bardo dobrado']),
    // ferramentas (Heróis pp. 231–232)
    'apito-de-caca': { uso: 'empunhado', ferramenta: 'adestramento', efeitos: [per('adestramento', 1)], notas: ['manejar animal com parceiro não inteligente como ação livre 1/rodada'] },
    'baralho-marcado': { uso: 'empunhado', ferramenta: 'jogatina', parcial: 'com cartas', notas: ['+2 em Jogatina com cartas; 1 natural: você é descoberto'] },
    'espelho-cirurgico': { uso: 'empunhado', ferramenta: 'cura', parcial: 'em si mesmo', notas: ['sem a penalidade de –5 para usar Cura em si mesmo'] },
    estandarte: nota('empunhado', 'seus capangas recebem +1 na Defesa e no dano'),
    'estandarte-portatil': nota('vestido', 'como o estandarte, de mãos livres; nas costas, penalidade de armadura –2; na sela, item vestido da montaria'),
    'molde-pre-fabricado': nota('outro', 'engenhoca da escola do molde fabricada em três dias'),
    'clarim-deheoni': instr(['alvos da Inspiração: +1 adicional em testes de resistência']),
    'citara-heptatonica': instr(['alvos da Inspiração: +2 na CD da primeira habilidade mágica']),
    'cornamusa-de-doherimm': instr(['vestida, com uma mão livre para tocar; Inspiração custa –1 PM'], { uso: 'vestido', efeitos: [{ t: 'defesa', v: -2 }] }),
    'flauta-sar-allan': instr(['+5 em Atuação para Música de Bardo contra criaturas reptilianas']),
    'gaita-de-foles': instr(['Inspiração: Atuação CD 20 + PM gastos; passa = bônus +1, falha = sem efeito']),
    'lira-de-casco-de-tartaruga': instr(['Músicas e magias de bardo de cura: +1 PV por dado']),
    marionetes: instr(['+2 em Atuação para Balada Fascinante e Fascinar em Massa; +2 na CD de Manipular e Manipular em Massa']),
    'pandeiro-das-estradas': instr(['ação de movimento para manter a concentração numa Música de bardo']),
    'tamborete-marcial': instr(['alvos da Inspiração: +3m de deslocamento']),
    'trombeta-tapistana': instr(['alvos da Inspiração: uma ação de movimento extra no próximo turno']),
    'violino-soprano': instr(['alvos da Inspiração: +1d4 no próximo teste de perícia (exceto ataque)']),
    // ferramentas (Deuses p. 49)
    'trombeta-do-cruzado': instr(['poder concedido ou magia divina que convoca capangas: –1 PM e capangas com +2 no dano']),

    // esotéricos (LB pp. 159–160): bônus numéricos em eso; o resto em notas
    'bolsa-de-po': nota('empunhado', '+2 PM para aprimoramentos em magias de encantamento ou ilusão'),
    'cajado-arcano': { uso: 'empunhado', eso: [{ cd: 1, limite: 1, tipo: 'arcana' }], notas: ['empunhado com as duas mãos; serve como bordão'] },
    'cetro-elemental': nota('empunhado', 'magia com dano do tipo da pedra: +1 dado desse dano'),
    'costela-de-lich': nota('empunhado', 'magias causam +1d6 de trevas; empunhando, não recupera PV por cura mágica'),
    'dedo-de-ente': nota('empunhado', 'gastando 1 PM ou mais numa magia, 1d4: com 4, recupera 1 PM'),
    'luva-de-ferro': nota('empunhado', 'magias arcanas pessoais que dão Defesa ou resistência: bônus +1 maior'),
    'medalhao-de-prata': nota('empunhado', 'magias de alcance pessoal custam –1 PM'),
    'orbe-cristalino': { uso: 'empunhado', eso: [{ limite: 1, tipo: 'arcana' }] },
    'tomo-hermetico': { uso: 'empunhado', notas: ['+2 na CD das magias arcanas de uma escola'] },
    'varinha-arcana': { uso: 'empunhado', eso: [{ cd: 1, tipo: 'arcana' }] },
    // esotéricos (Heróis p. 234; Ameaças p. 396; Deuses pp. 51–52)
    'compasso-mistico': nota('empunhado', 'magia em área: exclui um alvo da área'),
    'flauta-convocadora': nota('empunhado', 'magia que conjura capangas: um capanga adicional'),
    'mandala-onirica': nota('empunhado', 'inimigo falha na Vontade de sua magia: 1 PM temporário (até o gasto na magia)'),
    'varinha-armamentista': nota('empunhado', 'Arcano de Batalha: +2 no bônus de dano'),
    'ankh-solar': nota('empunhado', 'aprimoramento +2 PM em magias com resistência: quem falha não recupera PV por 1 rodada', 'serve como arma leve simples (1d6, 19, corte)'),
    'tomo-de-guerra': nota('empunhado', 'magia de evocação: +1 PM para aprimoramentos'),
    'tomo-do-rancor': nota('empunhado', 'aprimoramento +2 PM em magias de dano: +2d8+2 de corte, impacto ou perfuração'),
    'afiador-solar': nota('empunhado', 'magia que dá dados de dano a uma arma: pode mudar o tipo para luz'),
    'baculo-da-retribuicao': nota('empunhado', 'gastando 1 PM numa magia de cura de luz, 1d4: com 4, cada curado recupera 1 PM'),
    'contas-de-oracao': { uso: 'empunhado', eso: [{ limite: 1, tipo: 'divina' }] },
    estola: nota('empunhado', '+2 na CD da magia divina representada; pode ser vestida em vez de empunhada'),
    'frasco-purificador': nota('empunhado', 'magia com criatura como alvo: gasta doses (até Sab) e o alvo recupera 1d4 PV por dose; só devotos de energia positiva'),
    'medalhao-afiado': nota('empunhado', 'magia que dá bônus em ataque também dá +1 na margem de ameaça'),
    'ostensorio-santificado': nota('empunhado', 'uma magia escolhida custa –1 PM se lançada em devotos do seu deus'),
    'rede-de-almas': nota('empunhado', 'magia divina de trevas: 1 PV temporário por resultado máximo nos dados; só devotos de energia negativa'),
    'turibulo-ungido': nota('empunhado', 'área das magias +1,5m'),
  };

  // ---------- melhorias (Tabela 3-8, LB pp. 164–166; Heróis pp. 239–240; Ameaças p. 399; Deuses p. 54) ----------
  // Pungente, Atroz, Sob Medida e Potencializador dão o total do texto ("fornece +2"), somando com a anterior.
  M.melhorias = {
    ajustada: { resumo: 'penalidade de armadura 1 menor', armadura: { pen: 1 } },
    aprimorado: { soPericia: true, pericia: 1, resumo: '+1 na perícia que o item modifica' },
    atroz: { req: 'cruel', arma: { dano: 1 }, resumo: '+2 no dano (com Cruel)' },
    'banhado-a-ouro': { efeitos: [per('diplomacia', 2)], resumo: '+2 em Diplomacia', nota: 'pode virar –2 contra quem despreza ostentação' },
    canalizador: { eso: { limite: 1 }, resumo: '+1 no limite de PM das magias' },
    certeira: { arma: { ataque: 1 }, resumo: '+1 no ataque' },
    'cravejado-de-gemas': { efeitos: [per('enganacao', 2)], resumo: '+2 em Enganação' },
    cruel: { arma: { dano: 1 }, resumo: '+1 no dano' },
    delicada: { soPesada: true, excl: 'reforcada', armadura: { delicada: true }, resumo: 'armadura pesada que aplica 1 ponto de Des na Defesa' },
    discreto: { excl: 'brasonado', espacos: -1, resumo: '–1 espaço (mín. 1) e +5 em Ladinagem para ocultar', nota: '+5 em Ladinagem para ocultar o item' },
    energetico: { resumo: 'magias de dano causam +1d6 do mesmo tipo', nota: 'magias que causam dano: +1d6 do mesmo tipo' },
    equilibrada: { arma: { notas: ['+2 em testes de manobra'] }, resumo: '+2 em manobras' },
    'espinhosa-armadura': { resumo: 'agarrando ou agarrado: dano de perfuração igual à Força', nota: 'agarrar ou ser agarrado causa dano de perfuração igual à sua Força (na manobra e no início de cada turno seu)' },
    'espinhoso-escudo': { resumo: 'dano do ataque com escudo +1 passo', nota: 'ataque com o escudo: dano +1 passo' },
    'harmonizada-arma': { reqQualquer: true, resumo: 'uma habilidade de ataque custa –1 PM com esta arma', nota: 'habilidade escolhida (ativada ao atacar ou agredir) custa –1 PM com esta arma' },
    'harmonizado-esoterico': { resumo: 'uma magia escolhida custa –1 PM', nota: 'magia escolhida custa –1 PM (trocar: ritual de um dia e T$ 100)' },
    'injecao-alquimica': { resumo: 'acerto libera um preparado ou água benta (2 doses)', nota: 'acerto libera uma dose de preparado ou água benta no alvo (2 doses; recarregar = ação completa)' },
    macabro: { efeitos: [per('intimidacao', 2), per('diplomacia', -2)], resumo: '+2 em Intimidação, –2 em Diplomacia' },
    macica: { excl: 'precisa', arma: { mult: 1 }, resumo: '+1 no multiplicador de crítico' },
    'material-especial': { resumo: 'escolha o material; o preço dele soma à parte (Tabela 3-9)' },
    'mira-telescopica': { soDisparo: true, arma: { alcance: 1, notas: ['Ataque Furtivo em alcance médio'] }, resumo: 'alcance +1 categoria (só disparo, exceto fundas)' },
    poderoso: { eso: { cd: 1 }, resumo: '+1 na CD das magias' },
    polida: { resumo: '+5 na Defesa do item na 1ª rodada, em ambiente iluminado', nota: 'ambiente iluminado: +5 no bônus de Defesa do item na primeira rodada de combate' },
    precisa: { excl: 'macica', arma: { margem: 1 }, resumo: '+1 na margem de ameaça' },
    pungente: { req: 'certeira', arma: { ataque: 1 }, resumo: '+2 no ataque (com Certeira)' },
    reforcada: { excl: 'delicada', armadura: { defesa: 1, pen: -1 }, resumo: '+1 na Defesa e na penalidade' },
    selada: { soPesada: true, efeitos: [{ t: 'resist', v: 1 }], resumo: '+1 em testes de resistência (só armadura pesada)' },
    'sob-medida': { req: 'ajustada', armadura: { pen: 1 }, resumo: 'penalidade 2 menor (com Ajustada), só para o dono' },
    vigilante: { efeitos: [{ t: 'defesa', v: 2 }], resumo: '+2 na Defesa' },
    // Heróis de Arton (Tabela 3-5)
    balistico: { cat: ['escudo'], req: 'reforcada', resumo: 'ataque com escudo: gasta uma bala para +2d6 de dano', nota: 'ataque com o escudo: gaste uma bala para +2d6 de dano (2 balas; recarregar = ação completa)' },
    brasonado: { excl: 'discreto', resumo: '1º teste de Diplomacia para mudar atitude pode usar outra perícia em que o item dá bônus', nota: 'primeiro teste de Diplomacia para mudar atitude na cena pode usar outra perícia em que o item dá bônus (com quem admira ostentação)' },
    deslumbrante: { reqQualquer: true, reqUm: ['banhado-a-ouro', 'cravejado-de-gemas'], resumo: '+1 na CD das habilidades de Carisma (exige Banhado a Ouro ou Cravejado de Gemas)', nota: '+1 na CD para resistir às suas habilidades baseadas em Carisma' },
    farpada: { req: 'cruel', soTipo: ['Corte', 'Perfuração'], arma: { notas: ['crítico deixa sangrando (–5 em Con para remover até o fim da cena)'] }, resumo: 'crítico deixa sangrando (só corte ou perfuração)' },
    fosforo: { soMunicao: true, resumo: 'munição: dano –1 passo e deixa ofuscado por 1 rodada', nota: 'munição: dano –1 passo; ao acertar, alvo ofuscado por 1 rodada' },
    guarda: { soCorpo: true, efeitos: [{ t: 'defesa', v: 1 }], arma: { notas: ['+1 em testes contra manobras'] }, resumo: '+1 na Defesa e contra manobras (só corpo a corpo)' },
    potencializador: { req: 'canalizador', eso: { limite: 1 }, resumo: '+2 no limite de PM das magias (com Canalizador)' },
    pressurizada: { resumo: 'pressurizada (ação completa): +2 no ataque e no dano de um golpe', arma: { notas: ['pressurizada (ação completa antes): +2 no ataque e no dano de um ataque'] } },
    prudente: { resumo: 'Falhas Críticas: 1/dia rola duas vezes e escolhe', nota: 'regra opcional Falhas Críticas: 1/dia rola duas vezes na Tabela 4-6 e escolhe' },
    incendiaria: { soMunicao: true, resumo: 'munição: +1 de fogo; acerto por 5 ou mais deixa em chamas', arma: { extra: '1 de fogo' } },
    injetora: { resumo: 'ação de movimento para ingerir a dose guardada (1 dose)', nota: 'ação de movimento: ingere a dose de preparado ou poção guardada (1 dose; recarregar = ação completa)' },
    usado: { resumo: '1/dia rerola um 1 natural num teste de perícia com o item', nota: '1/dia: rerola um 1 natural num teste de perícia com o item (só comprado de segunda mão)' },
    // Ameaças de Arton
    multifuncional: { soPericia: true, resumo: 'o bônus do item vale também para outra perícia do mesmo atributo', nota: 'o bônus em perícia do item vale também para outra perícia do mesmo atributo (exceto ataque)' },
    penetrante: { req: 'cruel', arma: { notas: ['ignora 5 de redução de dano'] }, resumo: 'ignora RD 5' },
    // Deuses de Arton (Tabela 1-4)
    canonico: { resumo: 'devoto do deus inscrito: +1 na CD das habilidades mágicas', nota: 'se for devoto do deus das inscrições: +1 na CD de suas habilidades mágicas' },
    conduite: { resumo: 'Abençoar Arma nesta arma custa –1 PM', nota: 'Abençoar Arma nesta arma custa –1 PM' },
    devotado: { req: 'inscrito', resumo: 'um poder concedido escolhido custa –1 PM', nota: 'poder concedido escolhido custa –1 PM' },
    diligente: { resumo: 'Prece de Combate custa –1 PM', nota: 'Prece de Combate custa –1 PM' },
    inscrito: { resumo: 'conta como símbolo sagrado do deus (+1 em resistências se devoto)', nota: 'conta como símbolo sagrado do deus: +1 em testes de resistência se for devoto dele' },
  };

  // ---------- materiais especiais (Tabela 3-9, LB pp. 166–167; Ameaças pp. 399–401; couro de dragão LB p. 312) ----------
  // Exigem a melhoria Material Especial e somam o preço do material. Um material por item, exceto prata
  // (revestimento: combina com um segundo material, cada um contando como uma melhoria, Ameaças p. 400).
  // Materiais de monstros não se vendem (preco null) e pedem peças: 1 para arma, armadura leve, escudo ou esotérico; 3 para pesada.
  const PRECOS = (arma, armaduraLeve, armaduraPesada, escudo, esoterico) => ({ arma, armaduraLeve, armaduraPesada, escudo, esoterico });
  const rdT = (v, tipo) => ({ t: 'rd', v, ...(tipo ? { tipo } : {}) });
  const carismaMenos2 = ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'jogatina'].map((p) => per(p, -2));
  M.materiais = {
    'aco-rubi': {
      resumo: 'ignora RD 10 (arma e esotérico); chance de ignorar o dano extra de críticos e furtivos (armadura e escudo)',
      preco: PRECOS(6000, 3000, 6000, 3000, 6000),
      porCategoria: {
        arma: { arma: { notas: ['aço-rubi: ignora 10 de RD e a imunidade a crítico de lefeu'] } },
        armadura: { resumo: '25% (leve) ou 50% (pesada) de chance de ignorar o dano extra de críticos e ataques furtivos, cumulativa com o escudo' },
        armaduraLeve: { resumo: '25% de chance de ignorar o dano extra de críticos e ataques furtivos (cumulativa com o escudo)' },
        armaduraPesada: { resumo: '50% de chance (qualquer valor par em qualquer dado) de ignorar o dano extra de críticos e ataques furtivos' },
        escudo: { resumo: '25% de chance de ignorar o dano extra de críticos e ataques furtivos (cumulativa com a armadura)' },
        esoterico: { resumo: 'magias que causam dano ignoram RD 10 e as imunidades a dano de lefeu' },
      },
    },
    adamante: {
      resumo: 'dano +1 passo (arma); RD 2 ou 5 (armadura e escudo)',
      preco: PRECOS(3000, 6000, 18000, 6000, 3000),
      porCategoria: {
        arma: { arma: { notas: ['adamante: dano +1 passo'] } },
        armadura: { resumo: 'RD 2 (leve) ou RD 5 (pesada)' },
        armaduraLeve: { efeitos: [rdT(2)] },
        armaduraPesada: { efeitos: [rdT(5)] },
        escudo: { efeitos: [rdT(2)] },
        esoterico: { resumo: 'magia que causa dano: +1 PM para rolar de novo os resultados 1' },
      },
    },
    'gelo-eterno': {
      resumo: '+2 de frio (arma); redução de fogo 5 ou 10 (armadura e escudo)',
      preco: PRECOS(600, 1500, 3000, 1500, 3000),
      porCategoria: {
        arma: { arma: { extra: '2 de frio' } },
        armadura: { resumo: 'redução de fogo 5 (leve) ou 10 (pesada)' },
        armaduraLeve: { efeitos: [rdT(5, 'fogo')] },
        armaduraPesada: { efeitos: [rdT(10, 'fogo')] },
        escudo: { efeitos: [rdT(5, 'fogo')] },
        esoterico: { resumo: 'magia de frio que causa dano: rola de novo os resultados 1' },
      },
    },
    'madeira-tollon': {
      resumo: 'mágica contra RD e habilidades de ataque –1 PM (arma); resistência a magia +2 (escudo e esotérico)',
      restricao: 'só arcos, bordões, clavas, lanças, piques, tacapes, escudos leves e esotéricos (dado)',
      preco: PRECOS(1500, null, null, 1500, 1500),
      porCategoria: {
        arma: { arma: { notas: ['madeira Tollon: conta como mágica contra RD; habilidades ativadas ao atacar ou agredir custam –1 PM'] } },
        escudo: { efeitos: [{ t: 'resistContra', contra: 'magia', v: 2 }] },
        esoterico: { efeitos: [{ t: 'resistContra', contra: 'magia', v: 2 }] },
      },
    },
    'materia-vermelha': {
      resumo: '–2 em perícias de Carisma (exceto Intimidação); +1d6 de dano (arma); chance de falha contra você (armadura)',
      preco: PRECOS(1500, 6000, 18000, 6000, 3000),
      efeitos: carismaMenos2,
      porCategoria: {
        arma: { arma: { extra: '1d6 (matéria vermelha)', notas: ['matéria vermelha: perde 1 PV a cada acerto (lefou e lefeu imunes)'] } },
        armadura: { nota: 'matéria vermelha: chance de falha de 10% (leve) ou 25% (pesada) nos ataques contra você, cumulativa com o escudo; lefeu ignoram' },
        armaduraLeve: { nota: 'matéria vermelha: chance de falha de 10% nos ataques contra você (cumulativa com o escudo); lefeu ignoram' },
        armaduraPesada: { nota: 'matéria vermelha: chance de falha de 25% nos ataques contra você (cumulativa com o escudo); lefeu ignoram' },
        escudo: { nota: 'matéria vermelha: chance de falha de 10% nos ataques contra você (cumulativa com a armadura); lefeu ignoram' },
        esoterico: { efeitos: [...carismaMenos2, { t: 'resistContra', contra: 'efeitos mágicos', v: -2 }], nota: 'matéria vermelha: inimigos em alcance curto também sofrem –2 em resistência contra efeitos mágicos' },
      },
    },
    mitral: {
      resumo: 'margem +1 (arma); penalidade de armadura 2 menor (armadura e escudo); –1 espaço',
      espacos: -1,
      preco: PRECOS(1500, 1500, 12000, 1500, 3000),
      porCategoria: {
        arma: { arma: { margem: 1 }, nota: 'mitral: ocupa –1 espaço (mínimo 1)' },
        armadura: { armadura: { pen: 2 }, nota: 'mitral: ocupa –1 espaço (mínimo 1); pesada aplica até 2 pontos de Des na Defesa' },
        armaduraLeve: { armadura: { pen: 2 }, nota: 'mitral: ocupa –1 espaço (mínimo 1)' },
        armaduraPesada: { armadura: { pen: 2 }, desNaDefesa: 2, nota: 'mitral: ocupa –1 espaço (mínimo 1); aplica até 2 pontos de Des na Defesa' },
        escudo: { armadura: { pen: 2 }, nota: 'mitral: ocupa –1 espaço (mínimo 1)' },
        esoterico: { resumo: 'pague +2 PM ao lançar uma magia para +2 na CD dela; ocupa –1 espaço (mínimo 1)' },
      },
    },
    'couro-de-dragao': {
      resumo: 'Defesa +1 ou +2, RD contra o sopro do dragão e resistência a magia (armadura e escudo)',
      preco: PRECOS(null, null, null, null, null),
      porCategoria: {
        armadura: { resumo: 'leve (1 peça): Defesa +1, RD 10 contra o tipo do sopro e resistência a magia +2; pesada (3 peças): Defesa +2, RD 20 e +5' },
        armaduraLeve: { armadura: { defesa: 1 }, efeitos: [{ t: 'resistContra', contra: 'magia', v: 2 }], nota: 'couro de dragão: RD 10 contra o tipo de dano do sopro do dragão' },
        armaduraPesada: { armadura: { defesa: 2 }, efeitos: [{ t: 'resistContra', contra: 'magia', v: 5 }], nota: 'couro de dragão: RD 20 contra o tipo de dano do sopro do dragão' },
        escudo: { armadura: { defesa: 1 }, efeitos: [{ t: 'resistContra', contra: 'magia', v: 2 }], nota: 'couro de dragão: RD 10 contra o tipo de dano do sopro do dragão' },
        esoterico: { resumo: 'magia do tipo de dano do sopro: 1 PM para +1 de dano por dado (1 peça)' },
      },
    },
    'casco-de-monstro': {
      resumo: 'penalidade de armadura 1 menor (armadura e escudo); arma primitiva para Armamento da Natureza; sofre +1 por dado de impacto',
      preco: PRECOS(750, 750, 6000, 750, 6000),
      porCategoria: {
        arma: { arma: { notas: ['casco: conta como arma primitiva para Armamento da Natureza'] } },
        armadura: { armadura: { pen: 1 }, nota: 'casco: pesada aplica 1 ponto de Des na Defesa' },
        armaduraLeve: { armadura: { pen: 1 } },
        armaduraPesada: { armadura: { pen: 1, delicada: true }, desNaDefesa: 1, nota: 'casco: aplica 1 ponto de Des na Defesa' },
        escudo: { armadura: { pen: 1 } },
        esoterico: { resumo: 'ao lançar uma magia, RD 5 contra o próximo dano até a próxima rodada' },
      },
    },
    'couraca-de-kaiju': {
      resumo: 'dano +1 passo (arma); RD 10/mágico ou 20/mágico (armadura e escudo)',
      preco: PRECOS(null, null, null, null, null),
      porCategoria: {
        arma: { arma: { notas: ['couraça de kaiju: dano +1 passo; 2 PM para ignorar efeitos do alvo que reduzem o dano (exceto RD)'] } },
        armadura: { resumo: 'RD 10/mágico (leve, 1 peça) ou RD 20/mágico (pesada, 3 peças)' },
        armaduraLeve: { efeitos: [rdT(10, 'mágico')] },
        armaduraPesada: { efeitos: [rdT(20, 'mágico')] },
        escudo: { efeitos: [rdT(10, 'mágico')] },
        esoterico: { resumo: 'magia de dano: 2 PM para ignorar efeitos dos alvos que reduzem o dano (exceto RD e passar na resistência)' },
      },
    },
    'couro-de-bulette': {
      resumo: 'escavação e redução de ácido 5 ou 10 (armadura)',
      preco: PRECOS(null, null, null, null, null),
      porCategoria: {
        armadura: { resumo: 'escavação igual à metade do deslocamento e redução de ácido 5 (leve, 1 peça) ou 10 (pesada, 3 peças)' },
        armaduraLeve: { efeitos: [rdT(5, 'acido')], nota: 'couro de bulette: deslocamento de escavação igual à metade do deslocamento' },
        armaduraPesada: { efeitos: [rdT(10, 'acido')], nota: 'couro de bulette: deslocamento de escavação igual à metade do deslocamento' },
        esoterico: { resumo: 'magia de ácido que causa dano: rola de novo os resultados 1 (1 peça)' },
      },
    },
    'cristal-de-sol': {
      resumo: '+2 de fogo (arma de corte ou perfuração); vantagem contra frio (armadura e escudo)',
      preco: PRECOS(null, null, null, null, null),
      porCategoria: {
        arma: { arma: { extra: '2 de fogo', notas: ['cristal de sol: só em armas de corte ou perfuração'] } },
        armadura: { resumo: 'resistência contra efeito de frio: rola dois dados e usa o melhor (1 peça)' },
        escudo: { resumo: 'resistência contra efeito de frio: rola dois dados e usa o melhor (1 peça)' },
        esoterico: { resumo: 'magia de fogo: 1 PM para quem falha ficar em chamas (ou +1d6 nas chamas)' },
      },
    },
    lanajuste: {
      resumo: 'sem penalidade submerso (arma); redução de corte 5 ou 10 (armadura e escudo)',
      preco: PRECOS(600, 1500, 3000, 1500, 3000),
      porCategoria: {
        arma: { arma: { notas: ['lanajuste: ignora penalidades de combate submerso; devotos do Oceano podem usá-la'] } },
        armadura: { resumo: 'redução de corte 5 (leve) ou 10 (pesada)' },
        armaduraLeve: { efeitos: [rdT(5, 'corte')] },
        armaduraPesada: { efeitos: [rdT(10, 'corte')] },
        escudo: { efeitos: [rdT(5, 'corte')] },
        esoterico: { resumo: 'magia de dano de corte: rola de novo os resultados 1' },
      },
    },
    'espada-de-coral': {
      resumo: 'cimitarra de lanajuste com fio agudo: crítico deixa sangrando',
      so: 'cimitarra',
      preco: PRECOS(1800, null, null, null, null),
      porCategoria: { arma: { arma: { notas: ['espada de coral: ignora penalidades de combate submerso; crítico deixa sangrando'] } } },
    },
    'pena-de-kraken': {
      resumo: 'crítico +2 passos (arma); quem erra ataque corpo a corpo perde PV (armadura e escudo)',
      preco: PRECOS(null, null, null, null, null),
      porCategoria: {
        arma: { arma: { notas: ['pena de kraken: no acerto crítico, dano +2 passos antes de multiplicar'] } },
        armadura: { resumo: 'quem erra ataque corpo a corpo contra você perde 5 PV (leve, 1 peça) ou 10 PV (pesada, 3 peças)' },
        armaduraLeve: { resumo: 'quem erra ataque corpo a corpo contra você perde 5 PV' },
        armaduraPesada: { resumo: 'quem erra ataque corpo a corpo contra você perde 10 PV' },
        escudo: { resumo: 'quem erra ataque corpo a corpo contra você perde 5 PV (1 peça)' },
        esoterico: { resumo: 'se o item dá algum bônus numérico, ele aumenta em +1 (1 peça)' },
      },
    },
    prata: {
      resumo: '+2 de dano contra espíritos e mortos-vivos; RD contra eles (armadura e escudo)',
      combinavel: true,
      preco: PRECOS(600, 1500, 3000, 1500, 400),
      porCategoria: {
        arma: { arma: { notas: ['prata: +2 de dano e conta como mágica contra espíritos e mortos-vivos'] } },
        armadura: { resumo: 'RD 5 (leve) ou 10 (pesada) contra dano de espíritos e mortos-vivos' },
        escudo: { resumo: 'RD 5 contra dano de espíritos e mortos-vivos' },
        esoterico: { resumo: 'magias causam +2 de dano em espíritos e mortos-vivos' },
      },
    },
    'quitina-razza': {
      resumo: 'dado de dano explosivo (arma e esotérico); Percepção e Defesa (armadura e escudo)',
      preco: PRECOS(null, null, null, null, null),
      porCategoria: {
        arma: { arma: { notas: ["quitina de razza'kham: resultado máximo num dado do dano básico rola mais um dado (repete)"] } },
        armadura: { resumo: '+2 em Percepção e Defesa +1 (leve, 1 peça); +5 em Percepção e Defesa +2 (pesada, 3 peças)' },
        armaduraLeve: { armadura: { defesa: 1 }, efeitos: [per('percepcao', 2)] },
        armaduraPesada: { armadura: { defesa: 2 }, efeitos: [per('percepcao', 5)] },
        escudo: { armadura: { defesa: 1 }, efeitos: [per('percepcao', 2)] },
        esoterico: { resumo: 'resultado máximo num dado do dano básico da magia rola mais um dado (repete)' },
      },
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
