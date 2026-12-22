/*
 * Mecânica dos poderes gerais de Tormenta20 (combate, destino, magia, concedidos, Tormenta e grupo):
 * Livro Básico pp. 124–137, Heróis de Arton pp. 78–83, 92–95 e 309, Deuses de Arton pp. 42–47 e 231–233,
 * Ameaças de Arton pp. 67 e 223, Atlas de Arton p. 111, Coração de Rubi p. 80.
 * O texto vem de dados/fonte/poderes.texto.json; aqui ficam só os números fixos que a ficha calcula.
 * Ativáveis (gastar PM, ação), situacionais (montado, em cidade, contra X) e narrativos ficam no texto.
 *
 * M.poderes[id] = { efeitos?, escolhas?, parametro?, resumo? }
 *   efeitos/escolhas podem ser função (n, E, c):
 *     n = nível de PERSONAGEM (poderes gerais não têm nível de classe);
 *     E = escolhas da ficha;
 *     c = contexto opcional { poderesTormenta } = total de poderes da Tormenta que o personagem tem
 *         (incluindo este). Sem c, vale o mínimo do livro (só este poder da Tormenta).
 *   parametro: igual ao Ghanor (pericia, proficiencia, arma, magia); o motor já trata
 *     treinamento-em-pericia, proficiencia, foco-em-arma e foco-em-magia em efeitosDoParametro().
 *   escolhas em poder geral: o motor copiado do Ghanor ainda não expande escolhas de poderes (só de raça,
 *     classe e origem) — ver o RELATORIO.
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});

  // patamar de jogo (LB p. 35): iniciante 1º–4º, veterano 5º–10º, campeão 11º–16º, lenda 17º–20º
  const patamar = (n) => (n >= 17 ? 4 : n >= 11 ? 3 : n >= 5 ? 2 : 1);
  // poderes da Tormenta: "aumenta em +X para cada dois outros poderes da Tormenta que você possui" (LB p. 136)
  const outrosT = (c) => Math.max(0, ((c && c.poderesTormenta) || 1) - 1);
  const cadaDois = (c) => Math.floor(outrosT(c) / 2);
  const pericias = (lista, v) => lista.map((p) => ({ t: 'pericia', p, v }));
  // perícias baseadas em Inteligência (LB, listas de perícias das classes: Conhecimento, Guerra, Investigação,
  // Misticismo, Nobreza e Ofício são "(Int)")
  const PERICIAS_INT = ['conhecimento', 'guerra', 'investigacao', 'misticismo', 'nobreza', 'oficio'];

  Object.assign((M.poderes = M.poderes || {}), {
    // ---------------- Combate (LB pp. 124–129) ----------------
    'acuidade-com-arma': { efeitos: [{ t: 'acuidade' }] },
    'arremesso-potente': { efeitos: [{ t: 'arremessoPotente' }] },
    'ataque-preciso': { efeitos: [{ t: 'armaCond', alvo: 'umaMaoCorpo', nota: 'com a outra mão vazia, margem de ameaça +2 e multiplicador +1' }] },
    // o motor (regras.js, bloco "Encouraçado") soma +2 por outro poder com Encouraçado no pré-requisito
    // (LB p. 125); por isso Fanático, Inexpugnável, Encastelado e Catafractário não repetem esse +2 aqui
    encouracado: { efeitos: [{ t: 'defesa', v: 2, soPesada: true }], resumo: '+2 na Defesa com armadura pesada; +2 por outro poder que pede Encouraçado' },
    esquiva: { efeitos: [{ t: 'defesa', v: 2 }, { t: 'pericia', p: 'reflexos', v: 2 }] },
    'estilo-de-arma-e-escudo': { efeitos: [{ t: 'escudoBonus', v: 2 }] },
    'estilo-de-arma-longa': { efeitos: [{ t: 'armaCond', alvo: 'alongada', ataque: 2 }], resumo: '+2 no ataque com armas alongadas; pode atacar adjacentes com elas' },
    'estilo-de-arremesso': { efeitos: [{ t: 'armaCond', alvo: 'arremesso', dano: 2, ataqueSe: 'saqueRapido', ataqueSeV: 2 }], resumo: 'Saca armas de arremesso como ação livre; +2 no dano com elas (+2 no ataque com Saque Rápido)' },
    'estilo-de-disparo': { efeitos: [{ t: 'armaCond', alvo: 'disparo', danoAtr: 'des' }] },
    'estilo-de-duas-maos': { efeitos: [{ t: 'armaCond', alvo: 'duasMaos', dano: 5 }], resumo: '+5 no dano com arma corpo a corpo em duas mãos (não vale com armas leves)' },
    'estilo-de-uma-arma': { efeitos: [{ t: 'armaCond', alvo: 'umaMaoCorpo', nota: 'com a outra mão vazia, +2 na Defesa e nos testes de ataque com essa arma (exceto desarmado)' }] },
    'estilo-desarmado': { resumo: 'Ataque desarmado causa 1d6 e pode ser letal ou não letal, sem penalidade' },
    fanatico: { efeitos: [{ t: 'semReducaoArmaduraPesada' }] },
    'foco-em-arma': { parametro: { tipo: 'arma', rotulo: 'Arma' } },
    inexpugnavel: { efeitos: [{ t: 'resist', v: 2, soPesada: true }] },
    proficiencia: { parametro: { tipo: 'proficiencia', rotulo: 'Proficiência' } },
    'saque-rapido': { efeitos: [{ t: 'pericia', p: 'iniciativa', v: 2 }, { t: 'saqueRapido' }] },
    vitalidade: { efeitos: [{ t: 'pvNivel', v: 1 }, { t: 'pericia', p: 'fortitude', v: 2 }] },

    // ---------------- Destino (LB pp. 129–131) ----------------
    acrobatico: { efeitos: [{ t: 'atrPericiaMax', p: 'atletismo', a: 'des' }], resumo: 'Des em vez de For no Atletismo; terreno difícil não reduz o deslocamento nem impede investidas' },
    // Os bônus não acumulam entre si (LB p. 129): vale o maior da faixa do nível. Perícia +2 no 6º, 11º e 16º
    // (sempre outra perícia) fica no resumo: não há escolha "+2 numa perícia" no esquema.
    'ao-sabor-do-destino': {
      efeitos: (n) => {
        const e = [];
        const def = n >= 17 ? 3 : n >= 12 ? 2 : n >= 7 ? 1 : 0;
        const dano = n >= 18 ? 3 : n >= 13 ? 2 : n >= 8 ? 1 : 0;
        if (def) e.push({ t: 'defesa', v: def });
        if (dano) e.push({ t: 'danoTodos', v: dano });
        return e;
      },
      escolhas: (n) => {
        const q = n >= 19 ? 3 : n >= 14 ? 2 : n >= 9 ? 1 : 0;
        return q ? [{ id: 'atributos', tipo: 'atributos', quantidade: q, valor: 1, rotulo: '+1 em um atributo (outro a cada vez: 9º, 14º e 19º nível)' }] : [];
      },
      resumo: 'Sem itens mágicos (exceto poções): +2 em uma perícia no 6º, 11º e 16º nível (outra a cada vez); Defesa +1/+2/+3 (7º/12º/17º); dano +1/+2/+3 (8º/13º/18º); +1 em atributo no 9º, 14º e 19º',
    },
    atletico: { efeitos: [{ t: 'pericia', p: 'atletismo', v: 2 }, { t: 'desloc', v: 3 }] },
    'costas-largas': { efeitos: [{ t: 'carga', v: 5 }, { t: 'vestidos', v: 1 }] },
    'foco-em-pericia': { parametro: { tipo: 'pericia', rotulo: 'Perícia', semAtaque: true }, resumo: '1 PM: rola dois dados na perícia escolhida e usa o melhor' },
    'inventario-organizado': { efeitos: [{ t: 'cargaAtr', a: 'int' }, { t: 'meioEspacoQuarto' }] },
    investigador: { efeitos: [{ t: 'pericia', p: 'investigacao', v: 2 }, { t: 'somaAtrPericia', p: 'intuicao', a: 'int' }] },
    'sentidos-agucados': { efeitos: [{ t: 'pericia', p: 'percepcao', v: 2 }], resumo: '+2 em Percepção; não fica desprevenido contra quem não percebe; rerola a chance de falha da camuflagem' },
    'treinamento-em-pericia': { parametro: { tipo: 'pericia', rotulo: 'Perícia' } },
    'vontade-de-ferro': { efeitos: [{ t: 'pmMeioNivel', v: 1 }, { t: 'pericia', p: 'vontade', v: 2 }] },

    // ---------------- Magia (LB p. 131) ----------------
    'foco-em-magia': { parametro: { tipo: 'magia', rotulo: 'Magia' } },
    'magia-ilimitada': { efeitos: [{ t: 'limitePMAtr' }] },

    // ---------------- Concedidos (LB pp. 132–136; atributo-chave Sabedoria, LB p. 132) ----------------
    'afinidade-com-a-tormenta': { efeitos: [{ t: 'resistContra', contra: 'efeitos da Tormenta, de suas criaturas e de devotos de Aharadak', v: 10 }], resumo: '+10 na resistência contra a Tormenta; o primeiro poder da Tormenta não tira Carisma' },
    anfibio: { resumo: 'Respira embaixo d’água; deslocamento de natação igual ao terrestre' },
    // texto: "com armas nas quais é proficiente"; o motor não tem alvo "proficiente", vale para todas
    'armas-da-ambicao': { efeitos: [{ t: 'armaCond', alvo: 'todas', ataque: 1, margem: 1 }], resumo: '+1 no ataque e na margem de ameaça com armas em que é proficiente' },
    'arsenal-das-profundezas': { resumo: '+2 no dano e +1 no multiplicador de crítico com azagaia, lança e tridente' },
    'astucia-da-serpente': { efeitos: pericias(['enganacao', 'furtividade', 'intuicao'], 2) },
    'bencao-do-mana': { efeitos: (n) => [{ t: 'pm', v: Math.ceil(n / 2) }], resumo: '+1 PM a cada nível ímpar' },
    'centelha-magica': { escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['sab'], rotulo: 'Magia arcana ou divina de 1º círculo' }] },
    'compreender-os-ermos': { efeitos: [{ t: 'pericia', p: 'sobrevivencia', v: 2 }, { t: 'atrPericiaMax', p: 'adestramento', a: 'sab' }] },
    'conhecimento-enciclopedico': { escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 2, lista: PERICIAS_INT, rotulo: 'Duas perícias baseadas em Inteligência' }] },
    'coragem-total': { efeitos: [{ t: 'imunidade', v: 'medo' }], resumo: 'Imune a medo, mágico ou não (não elimina fobias raciais)' },
    'cura-gentil': { resumo: 'Soma Carisma aos PV curados por seus efeitos mágicos de cura' },
    'dedo-verde': { efeitos: [{ t: 'magia', id: 'controlar-plantas', atr: 'sab' }] },
    // conferir: troca Con por Sab nos PV — o esquema não tem efeito de troca; fica no resumo (ver RELATORIO)
    'dom-da-esperanca': { efeitos: [{ t: 'imunidade', v: 'alquebrado, esmorecido e frustrado' }], resumo: 'Soma Sabedoria nos PV em vez de Constituição; imune a alquebrado, esmorecido e frustrado' },
    'dom-da-profecia': { efeitos: [{ t: 'magia', id: 'augurio', atr: 'sab' }], resumo: 'Lança Augúrio; 2 PM: +2 em um teste' },
    'escamas-draconicas': { efeitos: [{ t: 'defesa', v: 2 }, { t: 'pericia', p: 'fortitude', v: 2 }] },
    'farsa-do-fingidor': { efeitos: [{ t: 'magia', id: 'criar-ilusao', atr: 'sab' }] },
    'fe-guerreira': { efeitos: [{ t: 'atrPericiaMax', p: 'guerra', a: 'sab' }], resumo: 'Sab em Guerra; em combate, 2 PM troca um teste de perícia (não ataque) por Guerra' },
    'fulgor-solar': { efeitos: [{ t: 'rd', v: 5, tipo: 'frio' }, { t: 'rd', v: 5, tipo: 'trevas' }] },
    'golpista-divino': { efeitos: pericias(['enganacao', 'jogatina', 'ladinagem'], 2) },
    'habitante-do-deserto': { efeitos: [{ t: 'rd', v: 10, tipo: 'fogo' }] },
    'manto-da-penumbra': { efeitos: [{ t: 'magia', id: 'escuridao', atr: 'sab' }] },
    'mente-analitica': { efeitos: pericias(['intuicao', 'investigacao', 'vontade'], 2) },
    'mente-vazia': { efeitos: pericias(['iniciativa', 'percepcao', 'vontade'], 2) },
    'mestre-dos-mares': { efeitos: [{ t: 'magia', id: 'acalmar-animal', atr: 'sab' }], resumo: 'Fala com animais aquáticos; Acalmar Animal só contra criaturas aquáticas' },
    'olhar-amedrontador': { efeitos: [{ t: 'magia', id: 'amedrontar', atr: 'sab' }] },
    'palavras-de-bondade': { efeitos: [{ t: 'magia', id: 'enfeiticar', atr: 'sab' }] },
    'rejeicao-divina': { efeitos: [{ t: 'resistContra', contra: 'magia divina', v: 5 }] },
    'sangue-ofidico': { efeitos: [{ t: 'resistContra', contra: 'veneno', v: 5 }], resumo: '+5 na resistência contra veneno; +2 na CD dos seus venenos' },
    'talento-artistico': { efeitos: pericias(['acrobacia', 'atuacao', 'diplomacia'], 2) },
    // katana como arma simples = proficiente com ela; a margem +1 (se proficiente em marciais) fica no resumo
    'tradicao-de-lin-wu': { efeitos: [{ t: 'proficiencia', v: 'katana' }], resumo: 'Katana conta como arma simples; com proficiência em armas marciais, +1 na margem de ameaça com ela' },
    'transmissao-da-loucura': { efeitos: [{ t: 'magia', id: 'sussurros-insanos', atr: 'car' }] }, // "(CD Car)"
    // conferir: o texto diz "enxerga perfeitamente no escuro, incluindo em magias de escuridão"
    'visao-nas-trevas': { efeitos: [{ t: 'sentido', v: 'visão no escuro' }], resumo: 'Enxerga perfeitamente no escuro, inclusive em magias de escuridão' },
    'voz-da-civilizacao': { resumo: 'Sempre sob efeito de Compreensão' },
    'voz-da-natureza': { efeitos: [{ t: 'magia', id: 'acalmar-animal', atr: 'sab' }], resumo: 'Fala com animais; Acalmar Animal só contra animais' },

    // ---------------- Concedidos (Deuses de Arton pp. 42–47 e deuses menores pp. 231–233) ----------------
    'abraco-da-fenix': { efeitos: [{ t: 'imunidade', v: 'fogo' }], resumo: 'Imune a fogo; dano mágico de fogo cura metade' },
    'armas-da-destruicao': { efeitos: [{ t: 'armaCond', alvo: 'todas', dano: 1 }], resumo: '+1 no dano e no multiplicador de crítico com armas em que é proficiente' },
    'armas-da-selvageria': { efeitos: [{ t: 'armaCond', alvo: 'natural', dano: 2 }] },
    'biblioteca-divina': { escolhas: (n) => [{ id: 'pericias', tipo: 'pericias', quantidade: patamar(n), rotulo: 'Uma perícia treinada, mais uma por patamar acima de iniciante' }] },
    'chamado-monstruoso': { efeitos: [{ t: 'magia', id: 'conjurar-monstro', atr: 'sab' }] },
    'dom-da-furtividade': { efeitos: [{ t: 'somaAtrPericia', p: 'furtividade', a: 'sab' }] },
    'dom-da-vontade': { efeitos: [{ t: 'pericia', p: 'vontade', v: 2 }] },
    'jurista-divino': { efeitos: [{ t: 'atrPericiaMax', p: 'nobreza', a: 'sab' }], resumo: 'Sab em Nobreza; usa Nobreza no lugar de Diplomacia e Intimidação' },
    'liberdade-irrestrita': { efeitos: [{ t: 'resistContra', contra: 'efeitos mentais, de medo, de metamorfose e de movimento', v: 2 }], resumo: '+2 contra ser agarrado e na resistência contra mentais, medo, metamorfose e movimento; rerola se falhar' },
    'manto-ardiloso': { efeitos: [{ t: 'magia', id: 'disfarce-ilusorio', atr: 'car' }] }, // "(CD Car)"
    'mordida-de-vibora': { efeitos: [{ t: 'armaNatural', nome: 'Mordida', dano: '1d6', critico: 'x2', tipo: 'perfuração' }] },
    'navegador-sagrado': { efeitos: [{ t: 'atrPericiaMax', p: 'pilotagem', a: 'sab' }], resumo: 'Sab em Pilotagem; em embarcação aquática, magias divinas custam –2 PM' },
    'palavra-de-poder': { efeitos: [{ t: 'magia', id: 'comando', atr: 'sab' }] },
    'perceber-farsas': { efeitos: [{ t: 'pericia', p: 'intuicao', v: 5 }, { t: 'imunidade', v: 'ilusão' }] },
    'poder-sem-limites': { efeitos: (n) => [{ t: 'cdHabilidades', v: patamar(n) }], resumo: 'CD e limite de PM das habilidades (não magias) + patamar' },
    'terror-profundo': { efeitos: [{ t: 'pericia', p: 'intimidacao', v: 2 }], resumo: '+2 em Intimidação e na CD dos seus efeitos de medo' },
    'trilha-desimpedida': { efeitos: [{ t: 'magia', id: 'caminhos-da-natureza', atr: 'sab' }] },

    // ---------------- Tormenta (LB pp. 136–137, Heróis p. 83) ----------------
    antenas: { efeitos: (n, E, c) => pericias(['iniciativa', 'percepcao', 'vontade'], 1 + cadaDois(c)) },
    'articulacoes-flexiveis': { efeitos: (n, E, c) => pericias(['acrobacia', 'furtividade', 'reflexos'], 1 + cadaDois(c)) },
    carapaca: { efeitos: (n, E, c) => [{ t: 'defesa', v: 1 + cadaDois(c) }] },
    'dentes-afiados': { efeitos: [{ t: 'armaNatural', nome: 'Mordida', dano: '1d4', critico: 'x2', tipo: 'corte' }] },
    'maos-membranosas': { efeitos: (n, E, c) => pericias(['atletismo', 'fortitude'], 1 + cadaDois(c)), resumo: 'O mesmo bônus vale em testes de agarrar' },
    'membros-estendidos': { resumo: 'Alcance natural +1,5m (+1,5m a cada quatro outros poderes da Tormenta)' },
    'membros-extras': { efeitos: [{ t: 'armaNatural', nome: 'Patas insetoides (duas)', dano: '1d4', critico: 'x2', tipo: 'corte' }], resumo: '2 PM: um ataque extra com cada pata ao agredir' },
    'mente-aberrante': { efeitos: (n, E, c) => [{ t: 'resistContra', contra: 'efeitos mentais', v: 1 + cadaDois(c) }] },
    'olhos-vermelhos': { efeitos: (n, E, c) => [{ t: 'sentido', v: 'visão no escuro' }, { t: 'pericia', p: 'intimidacao', v: 1 + cadaDois(c) }] },
    'pele-corrompida': { efeitos: (n, E, c) => ['acido', 'eletricidade', 'fogo', 'frio', 'luz', 'trevas'].map((tipo) => ({ t: 'rd', v: 2 + 2 * cadaDois(c), tipo })) },
    'bolsoes-insanos': { efeitos: (n, E, c) => [{ t: 'carga', v: 2 + outrosT(c) }], resumo: '+5 em Ladinagem para ocultar itens nesses espaços' },
    'carapaca-corrompida': { efeitos: (n, E, c) => [{ t: 'rd', v: 1 + cadaDois(c) }] },

    // ---------------- Heróis de Arton (pp. 78–83, 309) ----------------
    'precisao-letal': { efeitos: [{ t: 'armaCond', alvo: 'todas', margem: 1 }] },
    // conferir: "aumenta em +1 para cada outro poder que tenha Encouraçado como pré-requisito" (Heróis p. 78);
    // o motor só escala o Encouraçado, então aqui fica a RD base
    encastelado: { efeitos: [{ t: 'rd', v: 2, soPesada: true }], resumo: 'RD 2 com armadura pesada, +1 por outro poder que pede Encouraçado' },
    'pose-assustadora': { efeitos: [{ t: 'pericia', p: 'intimidacao', v: 2 }], resumo: '+2 em Intimidação; 1 PM: assustar como ação de movimento' },
    grandao: { efeitos: [{ t: 'carga', v: 5 }], resumo: 'Conta como uma categoria maior para Furtividade, manobras, espaço e alcance; +5 espaços de carga' },
    'heroi-dos-sete-instrumentos': { resumo: '+1 em perícias não treinadas (+2 no 7º nível, +3 no 15º)' },
    'foco-em-habilidade': { resumo: '+2 na CD para resistir à habilidade escolhida (não magias)' },
    'especializacao-em-magia': { parametro: { tipo: 'magia', rotulo: 'Magia' }, resumo: '+2 na CD para resistir à magia escolhida' },
    'bom-de-garfo': { efeitos: (n) => [{ t: 'pv1', v: 3 * patamar(n) }], resumo: '+3 PV por patamar; come dois pratos especiais por dia' },

    // ---------------- Outros livros ----------------
    'adestrar-montaria': { efeitos: [{ t: 'pericia', p: 'adestramento', v: 2 }] }, // Ameaças p. 223
    'coracao-de-dragao': { efeitos: [{ t: 'pv1', v: 2 }, { t: 'pm', v: 2 }] }, // Ameaças p. 67
    // conferir: For ou Sab, o que for maior, nos PM (CdR p. 80) — o esquema não tem "maior de dois atributos"
    'mahou-jutsu': { resumo: 'Soma For ou Sab (o maior) nos PM; +2 no ataque desarmado que leva magia de toque' },
  });
})(typeof window !== 'undefined' ? window : globalThis);
