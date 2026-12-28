// Mecânica das origens: LB pp. 85–95 (35 comuns), Heróis pp. 46–53 (30 heroicas), Atlas pp. 470–479 (66 regionais).
// O texto literal está em dados/fonte/origens.texto.json (gerado por dados/fonte/_tmp/origens/gerar.mjs).
//
// Convenções além do ESQUEMA (o motor precisa conhecer; ver dados/fonte/origens.RELATORIO.md):
//   beneficios.pericias: 'oficio' sozinho = Ofício à escolha do jogador.
//   beneficios.poderes: além de ids, { escolha: 'poder', grupo, rotulo } = "um poder de <grupo> a sua escolha".
//   poderUnico: { id, resumo, efeitos?, escolhas?, itens? } — efeitos/itens valem só se o jogador escolher o poder.
//   fixo + poderes: [ids] = poderes gerais concedidos direto (Competidor do Circuito, Amnésico).
//   fixo + poderesClasse: [{ classe, id }] = poder de classe concedido (Escriba → Lendas e Histórias).
//   escolha 'poder' com grupo em lista (['combate','tormenta']) ou deClasse: true (poder da própria classe).
//   escolha 'opcao' com ids/poderClasse: a opção escolhida concede aquele poder de classe (Menestrel).
//   escolha 'pericia' sem efeito próprio: lida por funções de efeitos em E['origem:<id>'].
//   cdMagias com tipoMagia: 'arcana' (Recruta Arcano).
//   Itens: { ref, qtd?, nome? } do catálogo; { arma: '<id>', nome } = objeto com as estatísticas dessa arma;
//     { nome, espacos, qtd?, efeitos? } fora do catálogo (efeitos = bônus que o item dá; pode ser função (n, E));
//     { escolha: 'arma'|'armadura', filtro, rotulo, limiteTS? } — filtro compara com os campos do catálogo:
//       categoria (simples marcial exotica fogo | leve pesada escudo; texto ou lista), proposito (corpo distancia),
//       tipo (tipo de dano, sem diferenciar maiúsculas, por inclusão: 'corte' pega "Corte/perfuração"), ids (lista);
//     { alternativa: [[itens], [itens]], rotulo }; { livre: true, limiteTS, rotulo }; { dinheiro: '2d6' } (rolado)
//     ou { dinheiro: 100 } (valor fixo); oficio: '<especialidade>' em instrumentos-de-oficio; deEscolha: '<id da escolha>';
//     melhorias: ['aprimorado'|'cruel'…]; superior: { melhorias: n, semMaterial: true } (o jogador escolhe a melhoria);
//     terreno em manto-camuflado.
//   Espaços (LB p. 141): por padrão 1; itens muito leves ou pequenos ½; roupa sem benefício e objetos meramente
//     cosméticos 0 (como o traje de viajante); animais e parceiros 0 (andam sozinhos).
//   Efeitos em função (n, E): aqui n = nível do PERSONAGEM (a origem não tem classe).
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});

  // ---------- ajudantes ----------
  const tr = (...ps) => ps.map((p) => ({ t: 'treino', p }));
  const mais = (v, ...ps) => ps.map((p) => ({ t: 'pericia', p, v }));
  const atrPode = (a, ...ps) => ps.map((p) => ({ t: 'atrPericiaMax', p, a }));
  const prof = (...vs) => vs.map((v) => ({ t: 'proficiencia', v }));
  const ref = (id, extra) => ({ ref: id, ...(extra || {}) });
  // venda: riqueza com valor de venda próprio (joias, gemas, mercadorias; LB p. 330), vendida pelo valor cheio;
  // preco: item com preço, vendido pela metade como o resto do equipamento (LB p. 140)
  const obj = (nome, espacos, extra) => ({ nome, espacos, ...(extra || {}) });
  const arma = (rotulo, filtro, extra) => ({ escolha: 'arma', filtro, rotulo, ...(extra || {}) });
  const instr = (oficio, nome, extra) => ({ ref: 'instrumentos-de-oficio', nome: nome || `Instrumentos de Ofício (${oficio})`, oficio, ...(extra || {}) });
  const livre = (limiteTS, rotulo) => ({ livre: true, limiteTS, rotulo });
  const poderDe = (grupo, rotulo) => ({ escolha: 'poder', grupo, rotulo });
  const SM = ['simples', 'marcial'];
  const armaSM = (rotulo) => arma(rotulo || 'Arma simples ou marcial', { categoria: SM });
  const armaS = (rotulo) => arma(rotulo || 'Arma simples', { categoria: 'simples' });
  const armaM = (rotulo) => arma(rotulo || 'Arma marcial', { categoria: 'marcial' });
  const patamar = (n) => (n >= 17 ? 4 : n >= 11 ? 3 : n >= 5 ? 2 : 1); // iniciante 1–4, veterano 5–10, campeão 11–16, lenda 17–20
  const TODAS = 'acrobacia adestramento atletismo atuacao cavalgar conhecimento cura diplomacia enganacao fortitude furtividade guerra iniciativa intimidacao intuicao investigacao jogatina ladinagem luta misticismo nobreza oficio percepcao pilotagem pontaria reflexos religiao sobrevivencia vontade'.split(' ');
  const SEM_LUTA_PONTARIA = TODAS.filter((p) => p !== 'luta' && p !== 'pontaria');
  const DE_CARISMA = ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina']; // Tabela 2-1, LB p. 115
  const LIVROS = ['conhecimento', 'guerra', 'misticismo', 'nobreza', 'religiao']; // coleção de livros (LB p. 158)
  const PARCEIROS = ['adepto', 'ajudante', 'assassino', 'atirador', 'combatente', 'destruidor', 'fortão', 'guardião', 'magivocador', 'médico', 'perseguidor', 'vigilante']; // LB pp. 260–261
  // Alikunhá (Atlas p. 471): o elemento define os tipos possíveis
  const ALIKUNHA = ['Ar: assassino', 'Ar: perseguidor', 'Ar: vigilante', 'Água: ajudante', 'Água: guardião', 'Água: médico', 'Fogo: atirador', 'Fogo: combatente', 'Fogo: fortão',
    'Terra: combatente', 'Terra: guardião', 'Terra: montaria', 'Luz: guardião', 'Luz: médico', 'Luz: vigilante', 'Trevas: assassino', 'Trevas: magivocador', 'Trevas: perseguidor'];
  const escAlikunha = { id: 'alikunha', tipo: 'opcao', opcoes: ALIKUNHA, rotulo: 'Alikunhá: elemento e tipo de parceiro (Atlas p. 471)' };
  const itAlikunha = obj('Alikunhá (parceiro iniciante, não conta no limite)', 0, { deEscolha: 'alikunha' });
  const livrosEscolha = (lista) => ({ id: 'livros', tipo: 'pericia', lista: lista || LIVROS, rotulo: 'Assunto da coleção de livros (+1 na perícia)' });
  const itLivros = ref('colecao-de-livros', { deEscolha: 'livros' });

  // Tamalu: tatuagem mística (quadro, Atlas p. 479)
  const TATUAGEM = ['+1 na Defesa', 'Resistência a magia +2', 'Lançar uma magia de 1º círculo (atributo-chave Sabedoria)'];

  Object.assign((M.origens = M.origens || {}), {
    // =====================================================================
    // Tormenta20 (LB pp. 85–95): escolha dois benefícios da lista (perícias treinadas ou poderes).
    // =====================================================================
    acolito: {
      beneficios: { pericias: ['cura', 'religiao', 'vontade'], poderes: ['medicina', 'membro-da-igreja', 'vontade-de-ferro'] },
      poderUnico: { id: 'membro-da-igreja', resumo: 'Hospedagem confortável e informação em qualquer templo da sua divindade (você e aliados)' },
      itens: [ref('simbolo-sagrado'), obj('Traje de sacerdote', 0)],
    },
    'amigo-dos-animais': {
      beneficios: { pericias: ['adestramento', 'cavalgar'], poderes: ['amigo-especial'] },
      poderUnico: { id: 'amigo-especial', resumo: '+5 em Adestramento com animais; animal de estimação parceiro: +2 em uma perícia (não Luta nem Pontaria), fora do limite de parceiros' },
      itens: [{ alternativa: [[ref('cao-de-caca')], [ref('cavalo')], [ref('ponei')], [ref('trobo')]], rotulo: 'Cão de caça, cavalo, pônei ou trobo' }],
    },
    // Amnésico não escolhe da lista: o mestre escolhe uma perícia e um poder, e ele recebe Lembranças Graduais (LB p. 86)
    amnesico: {
      fixo: true,
      resumo: 'Uma perícia e um poder escolhidos pelo mestre, mais Lembranças Graduais',
      escolhas: [
        { id: 'pericia', tipo: 'pericias', quantidade: 1, rotulo: 'Perícia treinada (escolhida pelo mestre)' },
        { id: 'poder', tipo: 'poder', rotulo: 'Poder (escolhido pelo mestre)' },
      ],
      poderes: ['lembrancas-graduais'],
      poderUnico: { id: 'lembrancas-graduais', resumo: 'Teste de Sabedoria (CD 10), quando o mestre permitir, para reconhecer pessoas, criaturas ou lugares do passado' },
      itens: [livre(500, 'Um ou mais itens (até T$ 500), aprovados pelo mestre: pista do passado')],
    },
    aristocrata: {
      beneficios: { pericias: ['diplomacia', 'enganacao', 'nobreza'], poderes: ['comandar', 'sangue-azul'] },
      poderUnico: { id: 'sangue-azul', resumo: 'Influência política: leniência da guarda, audiência com o nobre local etc.' },
      itens: [obj('Joia de família (T$ 300)', 0.5, { venda: 300 }), ref('traje-da-corte')],
    },
    artesao: {
      beneficios: { pericias: ['oficio', 'vontade'], poderes: ['frutos-do-trabalho', 'sortudo'] },
      poderUnico: { id: 'frutos-do-trabalho', resumo: 'Início de cada aventura: até 5 itens gerais que possa fabricar, total T$ 50 (veterano 100, campeão 300, lenda 500)' },
      itens: [ref('instrumentos-de-oficio', { nome: 'Instrumentos de ofício (qualquer)' }), livre(50, 'Um item que você possa fabricar (até T$ 50)')],
    },
    artista: {
      beneficios: { pericias: ['atuacao', 'enganacao'], poderes: ['atraente', 'dom-artistico', 'sortudo', 'torcida'] },
      poderUnico: { id: 'dom-artistico', resumo: '+2 em Atuação; dobro de tibares em apresentações', efeitos: [{ t: 'pericia', p: 'atuacao', v: 2 }] },
      itens: [{ alternativa: [[ref('estojo-de-disfarces')], [ref('instrumento-musical')]], rotulo: 'Estojo de disfarces ou um instrumento musical' }],
    },
    'assistente-de-laboratorio': {
      beneficios: { pericias: ['oficio:alquimista', 'misticismo'], poderes: ['esse-cheiro', 'veneficio', poderDe('tormenta', 'Um poder da Tormenta a sua escolha')] },
      poderUnico: { id: 'esse-cheiro', resumo: '+2 em Fortitude; detecta a presença de itens alquímicos em alcance curto', efeitos: [{ t: 'pericia', p: 'fortitude', v: 2 }] },
      itens: [instr('alquimista')],
    },
    batedor: {
      beneficios: { pericias: ['furtividade', 'percepcao', 'sobrevivencia'], poderes: ['a-prova-de-tudo', 'estilo-de-disparo', 'sentidos-agucados'] },
      poderUnico: { id: 'a-prova-de-tudo', resumo: 'Sem penalidade em deslocamento e Sobrevivência por clima ruim e terreno difícil natural' },
      itens: [ref('barraca'), ref('equipamento-de-viagem'), arma('Arma simples ou marcial de ataque à distância', { categoria: SM, proposito: 'distancia' })],
    },
    capanga: {
      beneficios: { pericias: ['luta', 'intimidacao'], poderes: ['confissao', poderDe('combate', 'Um poder de combate a sua escolha')] },
      poderUnico: { id: 'confissao', resumo: 'Usa Intimidação para interrogar sem custo e em um minuto' },
      itens: [obj('Tatuagem ou adereço da gangue (+1 em Intimidação)', 0, { efeitos: [{ t: 'pericia', p: 'intimidacao', v: 1 }] }), arma('Uma arma simples corpo a corpo', { categoria: 'simples', proposito: 'corpo' })],
    },
    charlatao: {
      beneficios: { pericias: ['enganacao', 'jogatina'], poderes: ['alpinista-social', 'aparencia-inofensiva', 'sortudo'] },
      poderUnico: { id: 'alpinista-social', resumo: 'Pode substituir testes de Diplomacia por Enganação' },
      itens: [ref('estojo-de-disfarces'), obj('Joia falsificada (valor aparente T$ 100, sem valor real)', 0.5)],
    },
    circense: {
      beneficios: { pericias: ['acrobacia', 'atuacao', 'reflexos'], poderes: ['acrobatico', 'torcida', 'truque-de-magica'] },
      poderUnico: { id: 'truque-de-magica', resumo: 'Lança Explosão de Chamas, Hipnotismo e Queda Suave só com o aprimoramento Truque (não é mágico: prestidigitação)' },
      itens: [obj('Três bolas coloridas para malabarismo (+1 em Atuação)', 0.5, { efeitos: [{ t: 'pericia', p: 'atuacao', v: 1 }] })],
    },
    criminoso: {
      beneficios: { pericias: ['enganacao', 'furtividade', 'ladinagem'], poderes: ['punguista', 'veneficio'] },
      poderUnico: { id: 'punguista', resumo: 'Ladinagem para sustento em um dia: dobro do dinheiro; falha pode trazer problemas com a lei' },
      itens: [{ alternativa: [[ref('estojo-de-disfarces')], [ref('gazua')]], rotulo: 'Estojo de disfarces ou gazua' }],
    },
    curandeiro: {
      beneficios: { pericias: ['cura', 'vontade'], poderes: ['medicina', 'medico-de-campo', 'veneficio'] },
      poderUnico: { id: 'medico-de-campo', resumo: 'Soma Sabedoria aos PV restaurados por suas habilidades e itens mundanos de cura' },
      itens: [ref('balsamo-restaurador', { qtd: 2 }), ref('maleta-de-medicamentos')],
    },
    eremita: {
      beneficios: { pericias: ['misticismo', 'religiao', 'sobrevivencia'], poderes: ['busca-interior', 'lobo-solitario'] },
      poderUnico: { id: 'busca-interior', resumo: 'Diante de um mistério sem saída, 1 PM: medita sozinho e recebe uma dica do mestre' },
      itens: [ref('barraca'), ref('equipamento-de-viagem')],
    },
    escravo: {
      beneficios: { pericias: ['atletismo', 'fortitude', 'furtividade'], poderes: ['desejo-de-liberdade', 'vitalidade'] },
      poderUnico: { id: 'desejo-de-liberdade', resumo: '+5 em testes contra a manobra agarrar e efeitos de movimento', efeitos: [{ t: 'resistContra', contra: 'a manobra agarrar e efeitos de movimento', v: 5 }] },
      itens: [ref('algemas'), { arma: 'maca', nome: 'Ferramenta pesada (mesmas estatísticas de uma maça)' }],
    },
    // a coleção de livros do Estudioso só cobre quatro assuntos (sem Religião, ao contrário do item do LB p. 158)
    estudioso: {
      beneficios: { pericias: ['conhecimento', 'guerra', 'misticismo'], poderes: ['aparencia-inofensiva', 'palpite-fundamentado'] },
      poderUnico: { id: 'palpite-fundamentado', resumo: '2 PM: troca um teste de perícia de Int ou Sab por Conhecimento' },
      escolhas: [livrosEscolha(['conhecimento', 'guerra', 'misticismo', 'nobreza'])],
      itens: [itLivros],
    },
    // contradição: a entrada diz só "Ofício"; a Tabela 1-19 (LB p. 87) diz "Ofício (fazendeiro)". Seguimos a tabela.
    fazendeiro: {
      beneficios: { pericias: ['adestramento', 'cavalgar', 'oficio:fazendeiro', 'sobrevivencia'], poderes: ['agua-no-feijao', 'ginete'] },
      poderUnico: { id: 'agua-no-feijao', resumo: 'Sem a penalidade de –5 e sem matéria-prima adicional para fabricar pratos para cinco pessoas' },
      itens: [ref('carroca'), { arma: 'lanca', nome: 'Ferramenta agrícola (mesmas estatísticas de uma lança)' }, ref('racao-de-viagem', { qtd: 10 }), obj('Animal não combativo (galinha, porco, ovelha…)', 0)],
    },
    forasteiro: {
      beneficios: { pericias: ['cavalgar', 'pilotagem', 'sobrevivencia'], poderes: ['cultura-exotica', 'lobo-solitario'] },
      poderUnico: { id: 'cultura-exotica', resumo: '1 PM: ignora o requisito de treinamento de uma perícia nesse teste' },
      escolhas: [{ id: 'instrumento', tipo: 'pericia', lista: DE_CARISMA, rotulo: 'Instrumento exótico: +1 em uma perícia de Carisma (aprovada pelo mestre)' }],
      itens: [
        ref('equipamento-de-viagem'),
        obj('Instrumento musical exótico', 1, { deEscolha: 'instrumento', efeitos: (n, E) => (E['origem:instrumento'] ? [{ t: 'pericia', p: E['origem:instrumento'], v: 1 }] : []) }),
        obj('Traje estrangeiro', 0),
      ],
    },
    gladiador: {
      beneficios: { pericias: ['atuacao', 'luta'], poderes: ['atraente', 'pao-e-circo', 'torcida', poderDe('combate', 'Um poder de combate a sua escolha')] },
      poderUnico: { id: 'pao-e-circo', resumo: 'Causa dano não letal sem a penalidade de –5' },
      itens: [arma('Uma arma marcial ou exótica', { categoria: ['marcial', 'exotica'] }), obj('Item sem valor recebido de um admirador', 0)],
    },
    guarda: {
      beneficios: { pericias: ['investigacao', 'luta', 'percepcao'], poderes: ['detetive', 'investigador', poderDe('combate', 'Um poder de combate a sua escolha')] },
      poderUnico: { id: 'detetive', resumo: '1 PM: substitui testes de Percepção e Intuição por Investigação até o fim da cena' },
      itens: [obj('Apito', 0), obj('Insígnia da milícia', 0), armaM('Uma arma marcial')],
    },
    herdeiro: {
      beneficios: { pericias: ['misticismo', 'nobreza', 'oficio'], poderes: ['comandar', 'heranca'] },
      // pode ser escolhido duas vezes (LB p. 91): o item sobe para T$ 2.000
      poderUnico: { id: 'heranca', resumo: 'Item herdado de até T$ 1.000 (T$ 2.000 se escolher o poder duas vezes)', itens: [{ livre: true, limiteTS: 1000, limiteTSDuasVezes: 2000, rotulo: 'Item herdado (até T$ 1.000; T$ 2.000 com Herança duas vezes)' }] },
      itens: [obj('Símbolo da sua herança (anel de sinete, manto cerimonial…)', 0)],
    },
    'heroi-campones': {
      beneficios: { pericias: ['adestramento', 'oficio'], poderes: ['coracao-heroico', 'sortudo', 'surto-heroico', 'torcida'] },
      // +3 PM e mais +3 PM em cada novo patamar (5º, 11º e 17º níveis de personagem)
      poderUnico: { id: 'coracao-heroico', resumo: '+3 PM; mais +3 PM no 5º, 11º e 17º níveis', efeitos: (n) => [{ t: 'pm', v: 3 * patamar(n) }] },
      itens: [{ alternativa: [[ref('instrumentos-de-oficio', { nome: 'Instrumentos de ofício' })], [armaS('Uma arma simples')]], rotulo: 'Instrumentos de ofício ou uma arma simples' }, obj('Traje de plebeu', 0)],
    },
    marujo: {
      beneficios: { pericias: ['atletismo', 'jogatina', 'pilotagem'], poderes: ['acrobatico', 'passagem-de-navio'] },
      poderUnico: { id: 'passagem-de-navio', resumo: 'Transporte marítimo grátis para você e aliados, pago com trabalho' },
      itens: [{ dinheiro: '2d6', rotulo: 'Seu último salário' }, ref('corda')],
    },
    mateiro: {
      beneficios: { pericias: ['atletismo', 'furtividade', 'sobrevivencia'], poderes: ['lobo-solitario', 'sentidos-agucados', 'vendedor-de-carcacas'] },
      poderUnico: { id: 'vendedor-de-carcacas', resumo: 'Extrai recursos de criaturas em um minuto (em vez de uma hora) e com +5 no teste' },
      itens: [ref('arco-curto'), ref('barraca'), ref('equipamento-de-viagem'), ref('flechas', { nome: 'Flechas (20)' })],
    },
    'membro-de-guilda': {
      beneficios: { pericias: ['diplomacia', 'enganacao', 'misticismo', 'oficio'], poderes: ['foco-em-pericia', 'rede-de-contatos'] },
      poderUnico: { id: 'rede-de-contatos', resumo: 'Usa Diplomacia para interrogar sem custo e em um minuto' },
      itens: [{ alternativa: [[ref('gazua')], [ref('instrumentos-de-oficio', { nome: 'Instrumentos de ofício' })]], rotulo: 'Gazua ou instrumentos de ofício' }],
    },
    mercador: {
      beneficios: { pericias: ['diplomacia', 'intuicao', 'oficio'], poderes: ['negociacao', 'proficiencia', 'sortudo'] },
      poderUnico: { id: 'negociacao', resumo: 'Vende itens 10% mais caro (não cumulativo com barganha)' },
      // conferir: o livro não dá os espaços das mercadorias; 2, como as tranqueiras de T$ 100 do Catador da Cidade Velha (Atlas p. 472)
      itens: [ref('carroca'), ref('trobo'), obj('Mercadorias para vender (T$ 100)', 2, { venda: 100 })],
    },
    minerador: {
      beneficios: { pericias: ['atletismo', 'fortitude', 'oficio:minerador'], poderes: ['ataque-poderoso', 'escavador', 'sentidos-agucados'] },
      poderUnico: { id: 'escavador', resumo: 'Proficiente em picaretas e +1 de dano com elas; terreno difícil em masmorras e subterrâneos não o afeta', efeitos: [{ t: 'proficiencia', v: 'picareta' }] },
      itens: [obj('Gemas preciosas (T$ 100)', 0.5, { venda: 100 }), ref('picareta')],
    },
    nomade: {
      beneficios: { pericias: ['cavalgar', 'pilotagem', 'sobrevivencia'], poderes: ['lobo-solitario', 'mochileiro', 'sentidos-agucados'] },
      poderUnico: { id: 'mochileiro', resumo: '+5 espaços no limite de carga', efeitos: [{ t: 'carga', v: 5 }] },
      itens: [ref('bordao'), ref('equipamento-de-viagem')],
    },
    pivete: {
      beneficios: { pericias: ['furtividade', 'iniciativa', 'ladinagem'], poderes: ['acrobatico', 'aparencia-inofensiva', 'quebra-galho'] },
      poderUnico: { id: 'quebra-galho', resumo: 'Em cidades, compra itens mundanos não superiores pela metade do preço (não revende, não são matéria-prima)' },
      itens: [ref('gazua'), obj('Traje de plebeu', 0), obj('Animal urbano (cão, gato, rato ou pombo)', 0)],
    },
    refugiado: {
      beneficios: { pericias: ['fortitude', 'reflexos', 'vontade'], poderes: ['estoico', 'vontade-de-ferro'] },
      poderUnico: { id: 'estoico', resumo: 'Condição de descanso uma categoria acima do padrão' },
      itens: [livre(100, 'Um item estrangeiro (até T$ 100)')],
    },
    seguidor: {
      beneficios: { pericias: ['adestramento', 'oficio'], poderes: ['antigo-mestre', 'proficiencia', 'surto-heroico'] },
      poderUnico: {
        id: 'antigo-mestre',
        resumo: 'Uma vez por aventura, o antigo mestre ajuda por uma cena: parceiro mestre de um tipo à escolha, fora do limite',
        escolhas: [{ id: 'antigo-mestre', tipo: 'opcao', opcoes: PARCEIROS, rotulo: 'Tipo de parceiro do antigo mestre' }],
      },
      itens: [livre(100, 'Um item recebido de seu mestre (até T$ 100)')],
    },
    selvagem: {
      beneficios: { pericias: ['percepcao', 'reflexos', 'sobrevivencia'], poderes: ['lobo-solitario', 'vida-rustica', 'vitalidade'] },
      poderUnico: { id: 'vida-rustica', resumo: 'Imune a efeitos prejudiciais de itens ingeríveis; recuperação de PV e PM no descanso nunca menor que o nível', efeitos: [{ t: 'imunidade', v: 'efeitos prejudiciais de itens ingeríveis' }] },
      itens: [armaS('Uma arma simples'), obj('Pequeno animal de estimação (pássaro, esquilo…)', 0)],
    },
    soldado: {
      beneficios: { pericias: ['fortitude', 'guerra', 'luta', 'pontaria'], poderes: ['influencia-militar', poderDe('combate', 'Um poder de combate a sua escolha')] },
      poderUnico: { id: 'influencia-militar', resumo: 'Hospedagem e informações em acampamentos e bases militares (você e aliados)' },
      itens: [armaM('Uma arma marcial'), obj('Uniforme militar', 0), obj('Insígnia do seu exército', 0)],
    },
    taverneiro: {
      beneficios: { pericias: ['diplomacia', 'jogatina', 'oficio:cozinheiro'], poderes: ['gororoba', 'proficiencia', 'vitalidade'] },
      poderUnico: { id: 'gororoba', resumo: 'Sem a penalidade de –5 para fabricar um prato especial adicional' },
      // conferir: espaços da panela, avental, caneca e pano não estão no livro (contados juntos como 1)
      itens: [{ arma: 'clava', nome: 'Rolo de macarrão ou martelo de carne (mesmas estatísticas de uma clava)' }, obj('Panela, avental, caneca e pano sujo', 1)],
    },
    trabalhador: {
      beneficios: { pericias: ['atletismo', 'fortitude'], poderes: ['atletico', 'esforcado'] },
      poderUnico: { id: 'esforcado', resumo: '+2 em todos os testes de perícias estendidos (incluindo perigos complexos)' },
      itens: [{ alternativa: [[{ arma: 'maca', nome: 'Ferramenta pesada (mesmas estatísticas de uma maça)' }], [{ arma: 'lanca', nome: 'Ferramenta pesada (mesmas estatísticas de uma lança)' }]], rotulo: 'Ferramenta pesada (como maça ou lança)' }],
    },

    // =====================================================================
    // Heróis de Arton (pp. 46–53): benefício fixo.
    // =====================================================================
    bacharel: {
      fixo: true, resumo: 'Treinado em Conhecimento, Diplomacia e Nobreza; 1/cena muda atitude com Diplomacia como ação livre',
      efeitos: tr('conhecimento', 'diplomacia', 'nobreza'),
      escolhas: [livrosEscolha()],
      itens: [ref('tabardo', { nome: 'Tabardo com o símbolo de Khalmyr' }), itLivros],
    },
    boticario: {
      fixo: true, resumo: 'Treinado em Cura e Ofício (alquimista); fabrica poções de duas fórmulas de 1º círculo (como Alquimista Iniciado)',
      efeitos: tr('cura', 'oficio:alquimista'),
      itens: [ref('balsamo-restaurador'), instr('alquimista'), ref('maleta-de-medicamentos')],
    },
    'cacador-de-ratos': {
      fixo: true, resumo: 'Treinado em Furtividade, Investigação e Sobrevivência; +2 em perícias contra criaturas duas categorias menores',
      efeitos: tr('furtividade', 'investigacao', 'sobrevivencia'),
      itens: [ref('clava'), obj('Gato (parceiro perseguidor iniciante)', 0), { dinheiro: 50, rotulo: 'Recompensa da última caçada' }],
    },
    'cao-de-briga': {
      fixo: true, resumo: 'Na primeira vez em cada cena que faz a ação agredir, faz um ataque extra',
      itens: [{ alternativa: [[ref('manopla', { nome: 'Manoplas' })], [armaM('Uma arma marcial')]], rotulo: 'Manoplas ou uma arma marcial' }],
    },
    // ambíguo: "+2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação" pode ser contra os quatro
    // (resistir/opor-se) ou +2 nas três perícias; sem efeito automático
    carcereiro: {
      fixo: true, resumo: '+2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação',
      itens: [ref('algemas'), ref('lampiao'), arma('Uma arma de até T$ 500', {}, { limiteTS: 500 })],
    },
    // o benefício diz Ofício (artesão), os itens dizem instrumentos de Ofício (carpinteiro): ficamos com os dois como estão
    'carpinteiro-de-guilda': {
      fixo: true, resumo: 'Treinado em Ofício (artesão); redução de corte 2; suas armas de corte ignoram 5 de RD',
      efeitos: [...tr('oficio:artesao'), { t: 'rd', v: 2, tipo: 'corte' }],
      itens: [instr('carpinteiro'), arma('Uma arma de corte', { tipo: 'corte' })],
    },
    'catador-da-catastrofe': {
      fixo: true, resumo: 'Treinado em Fortitude e Percepção; no início da aventura, Percepção (CD 15 + ½ nível) acha um tesouro do seu ND',
      efeitos: tr('fortitude', 'percepcao'),
      itens: [livre(150, 'Equipamento de aventura (até T$ 150)'), livre(150, 'Equipamento de aventura (até T$ 150)')],
    },
    'chef-hynne': {
      fixo: true, resumo: 'Treinado em Ofício (cozinheiro); seus pratos especiais duram 1 dia a mais',
      efeitos: tr('oficio:cozinheiro'),
      itens: [{ arma: 'foice', nome: 'Cutelo (mesmas estatísticas de uma foice)' }, instr('cozinheiro', 'Instrumentos de cozinheiro aprimorados', { melhorias: ['aprimorado'] })],
    },
    'cirurgiao-barbeiro': {
      fixo: true, resumo: 'Treinado em Cura e Ofício (barbeiro); ação completa e 2 PM: remove uma condição de criatura adjacente (ela perde 1d6 PV)',
      efeitos: tr('cura', 'oficio:barbeiro'),
      itens: [ref('dente-falso'), instr('barbeiro', 'Instrumentos de barbeiro'), ref('maleta-de-medicamentos')],
    },
    'citadino-abastado': {
      fixo: true, resumo: 'Treinado em Nobreza e um Ofício; em cidade grande, T$ 10 × nível: usa um poder de combate, destino ou classe por uma cena',
      efeitos: tr('nobreza'),
      escolhas: [{ id: 'oficio', tipo: 'oficio', rotulo: 'Ofício (Citadino Abastado)' }],
      itens: [livre(500, 'Uma arma, armadura, ferramenta ou vestuário (até T$ 500)')],
    },
    cocheiro: {
      fixo: true, resumo: 'Treinado em Adestramento e Pilotagem; conduzindo um veículo, você e ele têm +2 na Defesa e em resistências',
      efeitos: tr('adestramento', 'pilotagem'),
      itens: [{ alternativa: [[ref('cavalo')], [ref('trobo')]], rotulo: 'Cavalo ou trobo' }, ref('carroca')],
    },
    construtor: {
      fixo: true, resumo: 'Treinado em Fortitude e Ofício (pedreiro); 2 PM: você ou aliado ignora 5 de RD de um alvo por uma cena',
      efeitos: tr('fortitude', 'oficio:pedreiro'),
      itens: [{ alternativa: [[instr('pedreiro', 'Instrumentos de pedreiro')], [{ arma: 'maca', nome: 'Ferramenta pesada (mesmas estatísticas de uma maça)' }], [{ arma: 'lanca', nome: 'Ferramenta pesada (mesmas estatísticas de uma lança)' }]], rotulo: 'Instrumentos de pedreiro ou ferramenta pesada (como maça ou lança)' }],
    },
    contrabandista: {
      fixo: true, resumo: 'Treinado em Enganação e Ladinagem; +5 em Ladinagem para ocultar itens; +2 espaços de carga',
      efeitos: [...tr('enganacao', 'ladinagem'), { t: 'carga', v: 2 }],
      itens: [livre(500, 'Uma arma de fogo ou 10 doses de venenos (total até T$ 500)')],
    },
    coureiro: {
      fixo: true, resumo: 'Treinado em Fortitude e Ofício (coureiro); 10 min e T$ 10: armadura de couro com +1 Defesa e –2 de penalidade por um dia',
      efeitos: tr('fortitude', 'oficio:coureiro'),
      itens: [{ arma: 'adaga', nome: 'Faca de corte (como uma adaga, mas com dano de corte)', tipoDano: 'corte' }, instr('coureiro', 'Instrumentos de coureiro'), livre(100, 'Itens alquímicos (T$ 100)')],
    },
    escriba: {
      fixo: true, resumo: 'Treinado em Conhecimento e Ofício (escriba); poder de bardo Lendas e Histórias',
      efeitos: tr('conhecimento', 'oficio:escriba'),
      poderesClasse: [{ classe: 'bardo', id: 'lendas-e-historias' }],
      escolhas: [livrosEscolha()],
      itens: [instr('escriba', 'Instrumentos de escriba'), ref('organizador-de-pergaminhos'), itLivros],
    },
    espiao: {
      fixo: true, resumo: 'Treinado em Enganação e Ladinagem; usa Carisma como atributo-chave de uma perícia (não Luta nem Pontaria)',
      efeitos: (n, E) => [...tr('enganacao', 'ladinagem'), ...(E['origem:espiao'] ? atrPode('car', E['origem:espiao']) : [])],
      escolhas: [{ id: 'espiao', tipo: 'pericia', lista: SEM_LUTA_PONTARIA, rotulo: 'Perícia que pode usar Carisma' }],
      itens: [ref('estojo-de-disfarces'), ref('gazua'), ref('luneta'), ref('cosmetico', { qtd: 3 })],
    },
    'ferreiro-guerreiro': {
      fixo: true, resumo: 'Treinado em Ofício (armeiro); +2 em rolagens de dano com martelos e marretas',
      efeitos: tr('oficio:armeiro'),
      itens: [instr('armeiro', 'Instrumentos de armeiro'), ref('martelo-leve')],
    },
    freira: {
      fixo: true, resumo: 'Treinada em Cura; 1 PM: ajuda +1d4; 1 PM: efeito de cura +1 dado',
      efeitos: tr('cura'),
      itens: [ref('maleta-de-medicamentos'), ref('manto-eclesiastico'), ref('simbolo-sagrado')],
    },
    goradista: {
      fixo: true, resumo: 'Treinado em Ofício (cozinheiro); +T$ 10 num prato especial: cobertura de gorad dá 2 PM temporários por patamar',
      efeitos: tr('oficio:cozinheiro'),
      // conferir: espaços dos ingredientes não estão no livro
      itens: [instr('cozinheiro', 'Instrumentos de cozinheiro'), obj('Ingredientes para gorad quente (T$ 36)', 1, { preco: 36 })],
    },
    insciente: {
      fixo: true, resumo: 'Treinado em Sobrevivência; resistência a magia +5',
      efeitos: [...tr('sobrevivencia'), { t: 'resistContra', contra: 'magia', v: 5 }],
      itens: [livre(100, 'Uma arma simples ou ferramenta (até T$ 100)')],
    },
    interrogador: {
      fixo: true, resumo: 'Treinado em Intimidação e Investigação; +1 na margem de ameaça contra criaturas feridas',
      efeitos: tr('intimidacao', 'investigacao'),
      itens: [livre(100, 'Itens de antigos interrogados (somando T$ 100)')],
    },
    // osteon e outros mortos-vivos: em vez da RD, recuperam +1 PV por dado de dano de trevas (o app não sabe a raça aqui)
    'ladrao-de-tumulos': {
      fixo: true, resumo: 'Treinado em Ladinagem e Sobrevivência; +2 na Defesa e em perícias contra mortos-vivos; redução de trevas 5',
      efeitos: [...tr('ladinagem', 'sobrevivencia'), { t: 'rd', v: 5, tipo: 'trevas' }],
      itens: [{ arma: 'lanca', nome: 'Pá (mesmas estatísticas de uma lança)' }, ref('pe-de-cabra')],
    },
    menestrel: {
      fixo: true, resumo: 'Treinado em Atuação; um poder de Música de bardo (Balada Fascinante, Canção Assustadora ou Melodia Curativa)',
      efeitos: tr('atuacao'),
      escolhas: [{ id: 'musica', tipo: 'opcao', opcoes: ['Balada Fascinante', 'Canção Assustadora', 'Melodia Curativa'], ids: ['musica-balada-fascinante', 'musica-cancao-assustadora', 'musica-melodia-curativa'], poderClasse: 'bardo', rotulo: 'Poder de Música de bardo' }],
      itens: [ref('instrumento-musical', { nome: 'Instrumento musical (até T$ 35)' })],
    },
    mensageiro: {
      fixo: true, resumo: '+3m de deslocamento e +2 em testes de resistência',
      efeitos: [{ t: 'desloc', v: 3 }, { t: 'resist', v: 2 }],
      itens: [ref('cavalo'), ref('sela'), ref('mochila-de-aventureiro'), ref('traje-de-viajante')],
    },
    naufrago: {
      fixo: true, resumo: '+5 PV e +2 PM; 1/cena 2 PM: treino numa perícia, proficiência ou trocar de ferramenta até o fim da cena',
      efeitos: [{ t: 'pv1', v: 5 }, { t: 'pm', v: 2 }],
      itens: [ref('arco-curto'), ref('flechas', { nome: 'Flechas (20)' }), obj('Bola (ou objeto simples) com uma cara pintada e nome de gente', 0)],
    },
    padeiro: {
      fixo: true, resumo: 'Treinado em Ofício (cozinheiro); +1 em dano com armas de impacto; troca Atletismo por Ofício (cozinheiro)',
      efeitos: tr('oficio:cozinheiro'),
      itens: [instr('cozinheiro'), { arma: 'clava', nome: 'Rolo de massa (mesmas estatísticas de uma clava)' }],
    },
    pedinte: {
      fixo: true, resumo: '+2 em Enganação e Furtividade; rola duas vezes ou divide alimentos, preparados e poções com aliado adjacente',
      efeitos: mais(2, 'enganacao', 'furtividade'),
      itens: [ref('andrajos-de-aldeao', { nome: 'Andrajos' }), ref('balsamo-restaurador'), ref('essencia-de-mana')],
    },
    pescador: {
      fixo: true, resumo: 'Treinado em Ofício (pescador) e Sobrevivência; +2 em Iniciativa; +2 para executar ações preparadas',
      efeitos: [...tr('oficio:pescador', 'sobrevivencia'), { t: 'pericia', p: 'iniciativa', v: 2 }],
      itens: [obj('Bolsa cheia de minhocas', 0.5), instr('pescador', 'Instrumentos de pescador')],
    },
    servo: {
      fixo: true, resumo: 'Treinado em Diplomacia e Ofício (serviçal); +2 em Diplomacia e Enganação contra superiores; troca Nobreza por Ofício (serviçal)',
      efeitos: tr('diplomacia', 'oficio:servical'),
      itens: [{ arma: 'bordao', nome: 'Balde e vassoura (mesmas estatísticas de um bordão)' }, ref('tabardo', { nome: 'Tabardo de seu patrono' })],
    },
    'suporte-de-tropas': {
      fixo: true, resumo: 'Ajudar dá +2 a mais; flanqueando, o bônus de ataque seu e dos aliados vira +4',
      itens: [ref('equipamento-de-viagem'), ref('instrumentos-de-oficio', { nome: 'Instrumentos de ofício' }), ref('maleta-de-medicamentos')],
    },

    // =====================================================================
    // Atlas de Arton (pp. 470–479): origens regionais, benefício fixo.
    // =====================================================================
    'agricultor-sambur': {
      fixo: true, resumo: 'Treinado em Adestramento e Sobrevivência; 1/cena 1 PM: +1d6 num teste de perícia',
      efeitos: tr('adestramento', 'sobrevivencia'),
      itens: [{ arma: 'lanca', nome: 'Ferramenta agrícola (mesmas estatísticas de uma lança)' }, { dinheiro: 100, rotulo: 'Presente de despedida da família' }],
    },
    // o motor não tem "pmAtr limitado pelo nível": fica no resumo (pendência no relatório)
    'amazona-de-hippion': {
      fixo: true, resumo: 'Treinada em Cavalgar; sem armadura pesada, soma Carisma nos PM, limitado pelo nível (após um dia)',
      efeitos: tr('cavalgar'),
      itens: [armaSM(), ref('cavalo-de-guerra')],
    },
    'amoque-purpura': {
      fixo: true, resumo: 'Treinado em Intimidação; +2 em dano sob Fúria, Fúria Divina ou Poder Oculto',
      efeitos: tr('intimidacao'),
      itens: [armaS(), obj('Estandarte da sua tribo', 1)],
    },
    'anao-de-armas': {
      fixo: true, resumo: 'Treinado em Ofício (armeiro); +2 em dano com armas tradicionais anãs (machados, martelos, marretas e picaretas)',
      efeitos: tr('oficio:armeiro'),
      itens: [arma('Arma marcial tradicional anã (machado, martelo, marreta ou picareta)', { categoria: 'marcial', ids: ['machadinha', 'machado-de-batalha', 'machado-de-guerra', 'martelo-de-guerra', 'marreta', 'picareta', 'martelo-leve'] }), instr('armeiro')],
    },
    'andarilho-ubaneri': {
      fixo: true, resumo: 'Alikunhá (parceiro iniciante fora do limite); proficiência com escudos (se já tiver, +1 na Defesa do escudo)',
      efeitos: prof('escudo'),
      escolhas: [escAlikunha],
      itens: [ref('escudo-pesado'), ref('lanca'), itAlikunha],
    },
    'aprendiz-de-dragoeiro': {
      fixo: true, resumo: '+2 em Reflexos e +2 na Defesa contra criaturas maiores; passou em Reflexos: +1d8 de dano contra a fonte até o fim da cena',
      efeitos: mais(2, 'reflexos'),
      itens: [armaSM('Arma simples ou marcial à sua escolha'), obj('Troféu de caça', 0), obj('Treckod', 0.5)],
    },
    'aprendiz-de-drogadora': {
      fixo: true, resumo: 'Treinada em Cura e Ofício (alquimista); gasta só 1/4 do preço em matéria-prima de preparados e poções',
      efeitos: tr('cura', 'oficio:alquimista'),
      itens: [ref('balsamo-restaurador', { qtd: 2 }), obj('Poção de Curar Ferimentos', 0.5, { qtd: 2 }), ref('maleta-de-medicamentos')],
    },
    'aristocrata-dai-zenshi': {
      fixo: true, resumo: 'Treinado em Nobreza; descanso sem testes de Enganação, Furtividade ou Ladinagem: +1 PM temporário a cada dois níveis',
      efeitos: tr('nobreza'),
      itens: [ref('traje-da-corte'), ref('katana', { nome: 'Katana superior com uma melhoria (exceto material especial)', superior: { melhorias: 1, semMaterial: true } })],
    },
    'armeiro-armado': {
      fixo: true, resumo: 'Treinado em Ofício (armeiro); fabrica armas com uma melhoria (com fabricação de superiores, melhorias custam 1/4)',
      efeitos: tr('oficio:armeiro'),
      itens: [armaM(), instr('armeiro')],
    },
    'aspirante-a-heroi': {
      fixo: true, resumo: '+1 em um atributo à escolha',
      escolhas: [{ id: 'atributo', tipo: 'atributos', quantidade: 1, valor: 1, rotulo: '+1 em um atributo' }],
      itens: [ref('essencia-de-mana'), ref('mochila-de-aventureiro')],
    },
    'assistente-forense': {
      fixo: true, resumo: 'Treinado em Investigação; usa Investigação para necropsia, identificar alquímicos, rastrear e identificar criaturas pela cena do crime',
      efeitos: tr('investigacao'),
      // a lupa do Atlas "conta como uma ferramenta que fornece +1 em Investigação" (não é a lupa de Heróis p. 230)
      itens: [obj('Lupa (ferramenta: +1 em Investigação)', 1, { efeitos: [{ t: 'pericia', p: 'investigacao', v: 1 }] })],
    },
    'bandoleiro-da-fortaleza': {
      fixo: true, resumo: 'Treinado em Furtividade e Intimidação; resistência a medo +5',
      efeitos: [...tr('furtividade', 'intimidacao'), { t: 'resistContra', contra: 'medo', v: 5 }],
      itens: [ref('adaga'), ref('gazua'), ref('manto-camuflado', { nome: 'Manto camuflado (urbano)', terreno: 'urbano' })],
    },
    'barao-arruinado': {
      fixo: true, resumo: 'Treinado em Nobreza; falha com consequência negativa: +2 na mesma perícia até o fim da cena',
      efeitos: tr('nobreza'),
      itens: [obj('Anel com o símbolo da família (T$ 200)', 0.5, { venda: 200 }), obj('Títulos de terras expirados (+2 em Diplomacia com nobres e burocratas)', 0.5), ref('traje-da-corte')],
    },
    'catador-da-cidade-velha': {
      fixo: true, resumo: 'Treinado em Fortitude e Percepção; 1 PM: natação igual ao deslocamento (ou +3m) por uma cena, e dobra o fôlego',
      efeitos: tr('fortitude', 'percepcao'),
      itens: [ref('luneta'), ref('luva-de-pelica'), obj('Tranqueiras resgatadas do mar (valor de venda T$ 100)', 2, { venda: 100 })],
    },
    'cativo-das-fadas': {
      fixo: true, resumo: 'Resistência a espíritos e magia +2; +1 PV por nível',
      efeitos: [{ t: 'resistContra', contra: 'espíritos e magia', v: 2 }, { t: 'pvNivel', v: 1 }],
      itens: [ref('corda'), ref('racao-de-viagem', { qtd: 10 }), ref('essencia-de-mana')],
    },
    'competidor-do-circuito': {
      fixo: true, resumo: 'Poder Torcida; sob Torcida, reduzir inimigo a 0 PV corpo a corpo recupera 1 PM',
      poderes: ['torcida'],
      itens: [armaM(), { dinheiro: 100, rotulo: 'Economias para equipamento de torneio' }],
    },
    cosmopolita: {
      fixo: true, resumo: 'Um poder geral ou de classe com 2+ níveis (não concedido nem da Tormenta); troca 1/aventura após descanso',
      escolhas: [{ id: 'poder', tipo: 'poder', deClasse: true, geral: true, excluirGrupos: ['concedido', 'tormenta'], rotulo: 'Poder geral ou de uma classe com 2 ou mais níveis (exceto concedidos e da Tormenta)' }],
      itens: [ref('equipamento-de-viagem'), ref('traje-de-viajante'), obj('Item artístico de origem cultural indefinida (T$ 100)', 0.5, { venda: 100 })],
    },
    'cria-da-favela': {
      fixo: true, resumo: '+1 em Constituição; recuperação no descanso sempre pelo menos normal',
      efeitos: [{ t: 'atr', a: 'con', v: 1 }],
      itens: [ref('andrajos-de-aldeao'), ref('corda'), ref('vara-de-madeira-3m', { nome: 'Vara de madeira' })],
    },
    'criado-pelas-voracis': {
      fixo: true, resumo: '+2 na Defesa e em Sobrevivência; +3m de deslocamento',
      efeitos: [{ t: 'defesa', v: 2 }, { t: 'pericia', p: 'sobrevivencia', v: 2 }, { t: 'desloc', v: 3 }],
      itens: [armaS(), { escolha: 'armadura', filtro: { categoria: 'leve' }, rotulo: 'Armadura leve' }, ref('lanca')],
    },
    'de-outro-mundo': {
      fixo: true, resumo: 'Magia de 1º círculo e atributo-chave à escolha, como habilidade ou tecnologia (item Minúsculo, +2 no limite de PM), mágica ou mundana',
      escolhas: [
        { id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['for', 'des', 'con', 'int', 'sab', 'car'], rotulo: 'Magia de 1º círculo e atributo-chave' },
        { id: 'forma', tipo: 'opcao', opcoes: ['Habilidade', 'Tecnologia'], rotulo: 'Habilidade (lança a magia) ou tecnologia (item Minúsculo de 1 espaço, RD 10; +2 no limite de PM)' },
        { id: 'natureza', tipo: 'opcao', opcoes: ['Mágico', 'Mundano'], rotulo: 'Efeito mágico ou mundano (mundano não conta como magia, exceto para acúmulo)' },
      ],
      itens: [obj('Trajes exóticos', 0), livre(100, 'Um item qualquer do seu mundo natal (até T$ 100)')],
    },
    // o livro não diz o atributo-chave de Visão Mística: Carisma, como dom de nascença (LB p. 170: magia inata = Carisma)
    'descendente-colleniano': {
      fixo: true, resumo: '+2 em Percepção; lança Visão Mística (se aprender de novo, custa –1 PM)',
      efeitos: [{ t: 'pericia', p: 'percepcao', v: 2 }, { t: 'magia', id: 'visao-mistica', atr: 'car' }],
      itens: [armaS(), ref('estojo-de-disfarces'), ref('racao-de-viagem', { qtd: 5 })],
    },
    'desertor-da-supremacia': {
      fixo: true, resumo: 'Treinado em Guerra; proficiência com espada bastarda e escudos; com espada bastarda e escudo pesado, +2 no ataque',
      efeitos: [...tr('guerra'), ...prof('espada-bastarda', 'escudo')],
      itens: [ref('brunea', { nome: 'Brunea com símbolo purista raspado' }), ref('escudo-pesado'), ref('espada-bastarda'), ref('racao-de-viagem', { qtd: 10 })],
    },
    // Atlas p. 474: uma habilidade de 1º nível de outra classe, como se tivesse 1 nível nela. Magias: uma magia só
    // (do tipo da classe, com o atributo-chave dela) e +1 PM, sem somar o atributo. ctx = classe e classes do personagem
    // e os livros ligados (vem do motor); a classe vale por nome, sem a sua nem as variantes dela.
    'duplo-feerico': (() => {
      const CH = 'origem:classe', HB = 'origem:habilidade';
      const DD = () => T.dados || { classes: [], classesPorId: {} };
      const familia = (c) => c.varianteDe || c.id;
      const classesOk = (ctx) => {
        const D = DD();
        const minhas = (ctx && ctx.classes && ctx.classes.length ? ctx.classes : [ctx && ctx.classe]).map((id) => D.classesPorId[id]).filter(Boolean).map(familia);
        return D.classes.filter((c) => !minhas.includes(familia(c)) && (!ctx || !ctx.ativo || ctx.ativo(c.fonte))).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
      };
      const habs = (c, ctx) => c.habilidades.filter((h) => (h.desde || 1) === 1 && !h.soCom && (!ctx || !ctx.ativo || ctx.ativo(h.fonte || c.fonte)));
      const escolhida = (E, ctx) => {
        const c = classesOk(ctx).find((x) => x.nome === (E || {})[CH]);
        const h = c && habs(c, ctx).find((x) => x.nome === (E || {})[HB]);
        return { c, h };
      };
      const atrsMagia = (c) => { const m = c.magias || {}; const op = String(c.atributo || '').toLowerCase().match(/int|sab|car/g); return op && op.length > 1 ? op : [m.atributo || 'car']; };
      return {
        fixo: true,
        resumo: (n, E, ctx) => {
          const { c, h } = escolhida(E, ctx);
          if (!h) return 'Uma habilidade de 1º nível de outra classe, como se tivesse 1 nível nela (Magias: uma magia e +1 PM, sem o atributo-chave)';
          return h.id === 'magias' ? `Magias (${c.nome.toLowerCase()}): uma magia de 1º círculo e +1 PM, sem o atributo-chave` : `${h.nome} (${c.nome.toLowerCase()}), como se tivesse 1 nível de ${c.nome.toLowerCase()}`;
        },
        escolhas: (n, E, ctx) => {
          const cs = classesOk(ctx);
          const out = [{ id: 'classe', tipo: 'opcao', opcoes: cs.map((c) => c.nome), rotulo: 'Duplo Feérico: classe (não a sua)' }];
          const c = cs.find((x) => x.nome === (E || {})[CH]);
          if (c) out.push({ id: 'habilidade', tipo: 'opcao', opcoes: habs(c, ctx).map((h) => h.nome), rotulo: `Habilidade de 1º nível de ${c.nome.toLowerCase()}` });
          const { h } = escolhida(E, ctx);
          if (h && h.id === 'magias') { const m = c.magias || {}; out.push({ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: m.tipo || 'qualquer', atributos: atrsMagia(c), rotulo: `Magias de ${c.nome.toLowerCase()}: a magia que aprende` }); }
          return out;
        },
        efeitos: (n, E, ctx) => { const { h } = escolhida(E, ctx); return h && h.id === 'magias' ? [{ t: 'pm', v: 1 }] : []; },
        concede: (n, E, ctx) => { const { c, h } = escolhida(E, ctx); return h && h.id !== 'magias' ? [{ tipo: 'habilidade', classe: c.id, id: h.id }] : []; },
        itens: [ref('essencia-de-mana'), obj('Marca no corpo ou traço físico que sua versão original não tem', 0)],
      };
    })(),
    'duyshidakk-infiltrado': {
      fixo: true, resumo: '+2 em Furtividade e Vontade; pode usar Sabedoria em Enganação',
      efeitos: [...mais(2, 'furtividade', 'vontade'), ...atrPode('sab', 'enganacao')],
      // conferir: espaços das peças não estão no livro
      itens: [armaM(), obj('Peças sobressalentes (T$ 100 para vender ou construir engenhocas)', 1, { venda: 100 })],
    },
    'emissario-ubaneri': {
      fixo: true, resumo: 'Alikunhá (parceiro iniciante fora do limite); pode usar Sabedoria em Misticismo',
      efeitos: atrPode('sab', 'misticismo'),
      escolhas: [escAlikunha],
      itens: [ref('essencia-de-mana'), ref('mochila-de-aventureiro'), itAlikunha],
    },
    'escudeiro-da-luz': {
      fixo: true, resumo: 'Treinado em Nobreza; +2 na Defesa e +3 PM',
      efeitos: [...tr('nobreza'), { t: 'defesa', v: 2 }, { t: 'pm', v: 3 }],
      itens: [{ alternativa: [[ref('cota-de-malha')], [ref('escudo-pesado')]], rotulo: 'Cota de malha ou escudo pesado' }, ref('enfeite-de-elmo', { nome: 'Enfeite de elmo com o símbolo da Ordem da Luz' })],
    },
    'escudeiro-solitario': {
      fixo: true, resumo: 'Treinado em Enganação e Ladinagem; +10 para se disfarçar de cavaleiro da Luz; atacar pelas costas não viola Código de Honra',
      efeitos: tr('enganacao', 'ladinagem'),
      itens: [ref('cota-de-malha'), ref('escudo-pesado'), ref('enfeite-de-elmo')],
    },
    'estandarte-vivo': {
      fixo: true, resumo: '+2 em Sobrevivência; um poder de combate ou da Tormenta',
      efeitos: mais(2, 'sobrevivencia'),
      escolhas: [{ id: 'poder', tipo: 'poder', grupo: ['combate', 'tormenta'], rotulo: 'Poder de combate ou da Tormenta' }],
      itens: [armaSM(), ref('gibao-de-peles'), obj('Fragmento do estandarte do seu povo (vestido: +1 em Vontade)', 0.5, { vestido: true, efeitos: [{ t: 'pericia', p: 'vontade', v: 1 }] })],
    },
    'estudante-da-academia': {
      fixo: true, resumo: 'Magia arcana de 1º círculo (Int); testa Misticismo sem treino; se treinado, +2 em Misticismo',
      escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'arcana', atributos: ['int'], rotulo: 'Magia arcana de 1º círculo (Inteligência)' }, livrosEscolha()],
      itens: [ref('colecao-de-livros', { nome: 'Coleção de livros (uma qualquer)', deEscolha: 'livros' }), ref('essencia-de-mana', { qtd: 2 })],
    },
    'estudante-do-colegio-real': {
      fixo: true, resumo: 'Treinado em Cura; seus efeitos de cura recuperam +2 PV por dado (perde se virar devoto)',
      efeitos: tr('cura'),
      itens: [ref('balsamo-restaurador', { qtd: 3 }), ref('maleta-de-medicamentos')],
    },
    'explorador-de-ruinas': {
      fixo: true, resumo: '+2 em Ladinagem, Percepção e Reflexos; +3m de deslocamento',
      efeitos: [...mais(2, 'ladinagem', 'percepcao', 'reflexos'), { t: 'desloc', v: 3 }],
      itens: [ref('mochila-de-aventureiro'), ref('tocha'), ref('vara-de-madeira-3m')],
    },
    'filhote-da-revoada': {
      fixo: true, resumo: 'Treinado em Acrobacia e Pilotagem; 1 PM: rola um dado extra nelas e usa o melhor',
      efeitos: tr('acrobacia', 'pilotagem'),
      itens: [instr('artesao', 'Instrumentos de Ofício (artesão)'), { dinheiro: 100, rotulo: 'Economias para o primeiro veículo aéreo' }],
    },
    'futura-lenda': {
      fixo: true, resumo: 'Um poder da sua classe (dos normalmente disponíveis a partir do 2º nível)',
      escolhas: [{ id: 'poder', tipo: 'poder', deClasse: true, rotulo: 'Poder da sua classe' }],
      itens: [armaSM('Arma simples ou marcial com nome pomposo (sem melhorias)'), ref('essencia-de-mana', { qtd: 2 })],
    },
    'ginete-de-tumarkhan': {
      fixo: true, resumo: 'Treinado em Cavalgar; parceiro tumarkhân iniciante: +2 em Adestramento e Cavalgar (acumula com montaria especial)',
      efeitos: tr('cavalgar'),
      itens: [ref('balsamo-restaurador'), ref('sela'), obj('Tumarkhân (parceiro montaria iniciante)', 0)],
    },
    'grumete-pirata': {
      fixo: true, resumo: 'Treinado em Acrobacia, Atletismo e Reflexos; equilibrando, escalando ou nadando, só cai ou afunda se falhar por 10+',
      efeitos: tr('acrobacia', 'atletismo', 'reflexos'),
      itens: [ref('adaga'), ref('corda'), obj('Tatuagem da antiga tripulação (+1 em Intimidação)', 0, { efeitos: [{ t: 'pericia', p: 'intimidacao', v: 1 }] })],
    },
    'guardiao-glacial': {
      fixo: true, resumo: 'Redução de frio 5; proficiência com arco longo e machado de batalha (se já tiver, +2 de dano com eles)',
      efeitos: [{ t: 'rd', v: 5, tipo: 'frio' }, ...prof('arco-longo', 'machado-de-batalha')],
      itens: [ref('casaco-longo'), obj('Cavalo glacial (parceiro montaria; Ameaças de Arton p. 214)', 0)],
    },
    'iniciado-dos-caca-monstros': {
      fixo: true, resumo: 'Identifica criaturas com ação de movimento; 1 PM: +1d8 de dano ao acertar criatura não humanoide',
      itens: [armaSM(), ref('gibao-de-peles')],
    },
    'insurgente-tapistano': {
      fixo: true, resumo: '+1 em Fortitude, Reflexos e Vontade; +3 PV no 1º nível e +1 PV por nível seguinte',
      efeitos: [{ t: 'resist', v: 1 }, { t: 'pv1', v: 3 }, { t: 'pvNivelSeguinte', v: 1 }],
      itens: [obj('Amuleto com um símbolo da resistência', 0), armaS()],
    },
    'irmao-sem-esporas': {
      fixo: true, resumo: 'Irmão cavalo (cavalo de guerra parceiro iniciante): +1 em ataque e Reflexos (acumula com montaria especial)',
      itens: [ref('balsamo-restaurador'), ref('sela'), ref('cavalo-de-guerra', { nome: 'Irmão cavalo (cavalo de guerra, parceiro iniciante)' })],
    },
    // gládio: Ameaças de Arton p. 392
    legionario: {
      fixo: true, resumo: 'Treinado em Guerra; proficiência com gládio e escudos; com gládio e escudo pesado, +1 na margem de ameaça e +1 na Defesa',
      efeitos: [...tr('guerra'), ...prof('gladio', 'escudo')],
      itens: [ref('brunea', { nome: 'Brunea com o símbolo de sua legião' }), ref('escudo-pesado'), ref('gladio'), ref('racao-de-viagem', { qtd: 10 })],
    },
    'lenhador-de-tollon': {
      fixo: true, resumo: 'Treinado em Ofício (artesão); +5 em perícias ligadas a madeira; proficiência com machadinha e machado de batalha (se já tiver, +2 de dano)',
      efeitos: [...tr('oficio:artesao'), ...prof('machadinha', 'machado-de-batalha')],
      // o livro não dá limite de preço: o mestre decide o item
      itens: [{ livre: true, limiteTS: null, material: 'madeira-tollon', rotulo: 'Item superior de madeira Tollon' }],
    },
    'liricista-de-lenorienn': {
      fixo: true, resumo: 'Treinado em Atuação e +2 nela; pode usar Carisma em Misticismo',
      efeitos: [...tr('atuacao'), { t: 'pericia', p: 'atuacao', v: 2 }, ...atrPode('car', 'misticismo')],
      itens: [ref('alaude-elfico'), obj('Réplica de uma peça artística élfica (T$ 50)', 1, { venda: 50 })],
    },
    'membro-do-principado': {
      fixo: true, resumo: 'Treinado em Diplomacia e Intuição; 1ª vez numa cidade por aventura, Diplomacia CD 20: 10% de desconto lá',
      efeitos: tr('diplomacia', 'intuicao'),
      itens: [ref('carroca'), obj('Mercadorias sortidas (T$ 400)', 8, { venda: 400 })],
    },
    // "traje de seda" = veste de seda do LB (conferir)
    nitamuraniano: {
      fixo: true, resumo: 'Proficiência com katana e arco longo (de novo: +2 de dano); falha em perícia de Sabedoria: 2 PM para refazer',
      efeitos: prof('katana', 'arco-longo'),
      itens: [{ alternativa: [[ref('arco-longo')], [ref('katana')]], rotulo: 'Arco longo ou katana' }, { alternativa: [[ref('camisa-bufante')], [ref('veste-de-seda', { nome: 'Traje de seda' })]], rotulo: 'Camisa bufante ou traje de seda' }],
    },
    // +2 PM por patamar enquanto tiver a arma (após um dia): o app conta como se a tivesse
    'nobre-zakharoviano': {
      fixo: true, resumo: 'Treinado em Ofício (armeiro); arma superior com uma melhoria; com ela, +2 PM por patamar',
      efeitos: (n) => [...tr('oficio:armeiro'), { t: 'pm', v: 2 * patamar(n) }],
      itens: [arma('Arma superior com uma melhoria (exceto material especial)', {}, { superior: { melhorias: 1, semMaterial: true } }), ref('traje-da-corte')],
    },
    'nomade-sar-allan': {
      fixo: true, resumo: '+2 em Fortitude e Sobrevivência e em dano com alfanges, arcos curtos e cimitarras',
      efeitos: mais(2, 'fortitude', 'sobrevivencia'),
      itens: [armaSM(), obj('Corcel do deserto ou dromedário (Ameaças de Arton p. 215)', 0), ref('manto-camuflado', { nome: 'Manto camuflado (deserto)', terreno: 'deserto' })],
    },
    'pescador-parrudo': {
      fixo: true, resumo: '+2 em Atletismo, Fortitude e Sobrevivência; +3 PV; nadando avança o deslocamento inteiro',
      efeitos: [...mais(2, 'atletismo', 'fortitude', 'sobrevivencia'), { t: 'pv1', v: 3 }],
      itens: [obj('Vara de pesca (permite usar Sobrevivência para sustento)', 1), obj('Peixes raros salgados para revenda (T$ 50)', 1, { venda: 50 })],
    },
    'plebeu-arcano': {
      fixo: true, resumo: '+2 PM; 1/rodada, falhou em resistência contra efeito mágico: 1 PM para rolar de novo',
      efeitos: [{ t: 'pm', v: 2 }],
      itens: [ref('bandoleira-de-pocoes'), ref('gorro-de-ervas'), obj('Poção arcana de 1º círculo (à escolha)', 0.5)],
    },
    'prisioneiro-das-catacumbas': {
      fixo: true, resumo: 'Treinado em Percepção e Reflexos; resistência a armadilhas e efeitos de movimento +5',
      efeitos: [...tr('percepcao', 'reflexos'), { t: 'resistContra', contra: 'armadilhas e efeitos de movimento', v: 5 }],
      itens: [armaM('Arma marcial (de alguém que não sobreviveu às Catacumbas)')],
    },
    'procurado-vivo-ou-morto': {
      fixo: true, resumo: 'Proficiência com armas de fogo; +5 em Intimidação e –5 em Diplomacia com quem conhece sua fama',
      efeitos: prof('fogo'),
      itens: [ref('pistola'), ref('balas', { nome: 'Balas cruéis (20)', melhorias: ['cruel'] })],
    },
    'profeta-do-akzath': {
      fixo: true, resumo: 'Treinado em Religião; lança magias mesmo sob Fúria Divina',
      efeitos: tr('religiao'),
      itens: [armaSM(), ref('bordao'), obj('Pergaminho com diagrama do Akzath', 0.5)],
    },
    // o livro: "Você redução de frio e trevas 5" (falta o verbo). Já com visão no escuro: +2 em Percepção em vez dela (o motor decide)
    'querido-filho': {
      fixo: true, resumo: 'Redução de frio 5 e trevas 5; visão no escuro (se já tiver, +2 em Percepção)',
      efeitos: [{ t: 'rd', v: 5, tipo: 'frio' }, { t: 'rd', v: 5, tipo: 'trevas' }, { t: 'sentido', v: 'visão no escuro', seJaTem: { t: 'pericia', p: 'percepcao', v: 2 } }],
      itens: [ref('essencia-de-sombra'), ref('manto-camuflado', { nome: 'Manto camuflado (urbano)', terreno: 'urbano' })],
    },
    'rebelde-agitador': {
      fixo: true, resumo: 'Treinado em Iniciativa; 1/aventura, um dia e Diplomacia CD 10: pessoas comuns viram parceiros iniciantes por uma cena',
      efeitos: tr('iniciativa'),
      itens: [armaSM(), obj('Panfleto revolucionário', 0), { dinheiro: '6d12', rotulo: 'Impostos que você deixou de pagar' }],
    },
    'receptador-das-nuvens': {
      fixo: true, resumo: 'Com contatos, 1 dia: aparato de 1 espaço que lança uma magia de 1º círculo (Int); até 2 aparatos',
      itens: [obj('Mercadorias raras e variadas (T$ 300)', 2, { venda: 300 })],
    },
    'recruta-arcano': {
      fixo: true, resumo: '+1 na CD de suas magias arcanas e +1 de dano com elas',
      efeitos: [{ t: 'cdMagias', v: 1, tipoMagia: 'arcana' }],
      itens: [ref('essencia-de-mana', { qtd: 2 }), ref('varinha-arcana')],
    },
    'recruta-da-fenix': {
      fixo: true, resumo: '+1 PV por nível; redução de fogo 5; treinado em Cavalgar',
      efeitos: [{ t: 'pvNivel', v: 1 }, { t: 'rd', v: 5, tipo: 'fogo' }, ...tr('cavalgar')],
      itens: [armaM(), ref('brunea'), obj('Grifo (parceiro iniciante)', 0)],
    },
    // o livro não diz o atributo-chave: Inteligência (cálculo, não magia), comentado no relatório
    'sabio-matematico': {
      fixo: true, resumo: 'Treinado em Conhecimento; lança Concentração de Combate e Orientação (não são magias nem mágicas)',
      efeitos: [...tr('conhecimento'), { t: 'magia', id: 'concentracao-de-combate', atr: 'int' }, { t: 'magia', id: 'orientacao', atr: 'int' }],
      escolhas: [livrosEscolha()],
      itens: [itLivros, ref('luneta')],
    },
    'selvagem-sanguinario': {
      fixo: true, resumo: 'Treinado em Sobrevivência; sem armadura pesada, +1 em dano com armas e redução de dano 1',
      efeitos: [...tr('sobrevivencia'), { t: 'armaCond', alvo: 'todas', dano: 1, semPesada: true }, { t: 'rd', v: 1, semPesada: true }],
      itens: [armaM(), ref('gibao-de-peles')],
    },
    'sucateiro-de-batalhas': {
      fixo: true, resumo: 'Treinado em Guerra e Investigação; rola de novo cada tipo de tesouro na Tabela 8-1',
      efeitos: tr('guerra', 'investigacao'),
      itens: [armaSM(), ref('balsamo-restaurador'), { alternativa: [[ref('escudo-leve')], [ref('escudo-pesado')]], rotulo: 'Escudo leve ou pesado' }, ref('essencia-de-mana'), ref('racao-de-viagem', { qtd: 5 }), { dinheiro: '4d6' }],
    },
    // a tatuagem precisa estar visível e ocupa o espaço de um item vestido (quadro, Atlas p. 479)
    tamalu: {
      fixo: true, resumo: 'Treinado em Diplomacia e Nobreza; tatuagem mística (+1 Defesa, resistência a magia +2 ou magia de 1º círculo com Sab)',
      efeitos: (n, E) => {
        const t = E['origem:tatuagem'];
        const ef = tr('diplomacia', 'nobreza');
        if (t) ef.push({ t: 'vestidos', v: -1 });
        if (t === TATUAGEM[0]) ef.push({ t: 'defesa', v: 1 });
        if (t === TATUAGEM[1]) ef.push({ t: 'resistContra', contra: 'magia', v: 2 });
        return ef;
      },
      escolhas: [
        { id: 'tatuagem', tipo: 'opcao', opcoes: TATUAGEM, rotulo: 'Tatuagem mística' },
        // só vale com a terceira opção da tatuagem
        { id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['sab'], seOpcao: { tatuagem: TATUAGEM[2] }, rotulo: 'Magia de 1º círculo da tatuagem (Sabedoria)' },
      ],
      itens: [ref('traje-da-corte'), obj('Tatuagem mística (visível; ocupa um item vestido)', 0, { deEscolha: 'tatuagem' })],
    },
    'tocado-pela-dama-altiva': {
      fixo: true, resumo: 'Treinado em Adestramento; 1 min e 1 PM: animal Minúsculo dá +2 numa perícia até o fim da cena (até Sab animais)',
      efeitos: tr('adestramento'),
      itens: [ref('bordao'), ref('racao-de-viagem', { qtd: 5 })],
    },
    // armaCond 'natural' não cobre o ataque desarmado: o resumo lembra
    'tocado-pelo-indomavel': {
      fixo: true, resumo: 'Treinado em Atletismo; +2 em dano com armas naturais e ataques desarmados',
      efeitos: [...tr('atletismo'), { t: 'armaCond', alvo: 'natural', dano: 2 }],
      itens: [obj('Trapos surrados', 0), ref('gibao-de-peles', { nome: 'Carcaça de couro de animal caçado por você (conta como gibão de peles)' })],
    },
    'tradicionalista-svalano': {
      fixo: true, resumo: 'Pode usar Sabedoria em Conhecimento e Nobreza e testá-las sem treino; +1 em Fortitude e Vontade',
      efeitos: [...atrPode('sab', 'conhecimento', 'nobreza'), ...mais(1, 'fortitude', 'vontade')],
      itens: [armaSM(), ref('corda'), ref('mochila-de-aventureiro'), ref('vara-de-madeira-3m')],
    },
    'trapaceiro-ahleniense': {
      fixo: true, resumo: '+2 em Enganação e Furtividade; pode usar Carisma em Ladinagem',
      efeitos: [...mais(2, 'enganacao', 'furtividade'), ...atrPode('car', 'ladinagem')],
      itens: [ref('essencia-de-sombra'), ref('gazua'), ref('estojo-de-disfarces')],
    },
    'turista-da-academia': {
      fixo: true, resumo: 'Resistência a magia +2; ativa pergaminhos de magias arcanas de 1º círculo como se as conhecesse',
      efeitos: [{ t: 'resistContra', contra: 'magia', v: 2 }],
      itens: [obj('Pergaminho de magia arcana de 1º círculo (à escolha)', 0.5, { qtd: 3 })],
    },
    'um-com-os-kami': {
      fixo: true, resumo: 'Pode usar Sabedoria em Misticismo; kami parceiro especial (vê incorpóreos, ataques contam como mágicos; 1 PM: manipula objeto em alcance curto)',
      efeitos: atrPode('sab', 'misticismo'),
      itens: [ref('balsamo-restaurador'), ref('essencia-de-mana'), obj('Kami (parceiro especial incorpóreo e invisível, fora do limite)', 0)],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
