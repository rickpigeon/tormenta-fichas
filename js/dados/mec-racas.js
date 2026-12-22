/* Mecânica das raças (LB, Heróis, Ameaças, Deuses) e dos poderes de raça (Heróis pp. 84–91).
 *
 * Convenções deste arquivo (para o motor):
 * - efeitos/escolhas/resumo podem ser funções (n, E): n = nível de personagem; E = mapa de escolhas do motor
 *   (escolha da raça em E['raca:<id>'], escolha de habilidade em E['raca.<hid>:<id>'], como no regras.js).
 *   As funções devolvem [] quando a escolha ainda não foi feita (o validador chama com E = {}).
 * - aplica: (n, E) => bool marca a habilidade que só vale com uma escolha (herança, chassi...). Os efeitos
 *   dessas habilidades já devolvem [] quando não se aplicam, então ignorar `aplica` não erra número.
 * - escolha `poder` com `lista: [ids]` limita a escolha a poderes de raça deste arquivo (presentes do duende,
 *   bênçãos do kallyanach, talentos dos kobolds, maravilhas do mashin). Uma escolha por vaga.
 * - escolha `magia` com `lista: [ids]` limita a magia às da lista (Canção dos Mares, Magia das Fadas).
 * - escolha `pericias`/`oficio` com `bonus: v` NÃO treina: o bônus +v vem da função `efeitos` da habilidade.
 * - contaComo: [ids] = a raça conta como estas para efeitos de raça (pré-requisitos de poderes de raça etc.).
 * - semOrigem: true = sem origem (Propósito de Criação), com um poder geral no lugar.
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const per = H ? H.per : (p, v) => ({ t: 'pericia', p, v });

  const at = (a, v) => ({ t: 'atr', a, v });
  const atrs = (texto) => texto.split(',').map((s) => s.trim()).map((s) => { const m = s.match(/^(For|Des|Con|Int|Sab|Car) ([+–-])(\d)$/); return at(m[1].toLowerCase(), (m[2] === '+' ? 1 : -1) * +m[3]); });
  const sent = (v) => ({ t: 'sentido', v });
  const escuro = sent('visão no escuro');
  const penumbra = sent('visão na penumbra');
  const faro = sent('faro');
  const tipo = (v) => ({ t: 'tipoCriatura', v });
  const tam = (v) => ({ t: 'tamanho', v });
  const imu = (v) => ({ t: 'imunidade', v });
  const rd = (v, t) => (t ? { t: 'rd', v, tipo: t } : { t: 'rd', v });
  const mag = (id, atr) => ({ t: 'magia', id, atr });
  const arma = (nome, dano, tipoDano, critico = 'x2') => ({ t: 'armaNatural', nome, dano, critico, tipo: tipoDano });
  const desl = (tp, v) => ({ t: 'deslocTipo', tipo: tp, v });
  const nota = (v) => ({ t: 'nota', v });
  const atrPer = (p, a) => ({ t: 'atrPericiaMax', p, a });
  const esc = (E, k) => (E || {})[k];
  const patamar = (n) => (n <= 4 ? 1 : n <= 10 ? 2 : n <= 16 ? 3 : 4);
  const escAtr = (quantidade, extra = {}) => ({ id: 'atributos', tipo: 'atributos', quantidade, valor: 1, rotulo: `+1 em ${quantidade === 1 ? 'um atributo' : quantidade === 2 ? 'dois atributos' : 'três atributos diferentes'}`, ...extra });
  const opcao = (id, rotulo, opcoes) => ({ id, tipo: 'opcao', rotulo, opcoes });
  const tipoDe = (rotulo) => { const m = String(rotulo || '').match(/\(([^)]+)\)/); return m ? m[1] : null; };
  const comBonus = (E, k, v) => (esc(E, k) || []).map((p) => per(p, v));
  // perícias originalmente baseadas em Carisma e em Inteligência (LB, Tabela 2-1)
  const periciasCar = ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina'];
  const periciasInt = ['conhecimento', 'guerra', 'investigacao', 'misticismo', 'nobreza', 'oficio'];

  // ---------------------------------------------------------------- Livro Básico (pp. 18–31)
  const lb = {
    humano: {
      atributos: '+1 em três atributos diferentes', tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      escolhas: [escAtr(3)],
      habilidades: {
        versatil: { resumo: 'Treinado em 2 perícias à escolha (pode trocar 1 por um poder geral)', escolhas: [{ id: 'versatil', tipo: 'versatil' }] },
      },
    },
    anao: {
      atributos: 'Con +2, Sab +1, Des –1', efeitos: atrs('Con +2, Sab +1, Des –1'), tamanho: 'Médio', deslocamento: 6, tipo: 'humanoide',
      habilidades: {
        'conhecimento-das-rochas': { resumo: 'Visão no escuro; +2 em Percepção e Sobrevivência no subterrâneo', efeitos: [escuro] },
        'devagar-e-sempre': { resumo: 'Deslocamento 6m, não reduzido por armadura ou carga', efeitos: [{ t: 'deslocBase', v: 6 }, { t: 'semReducaoArmadura' }] },
        'duro-como-pedra': { resumo: '+3 PV no 1º nível e +1 PV por nível seguinte', efeitos: [{ t: 'pv1', v: 3 }, { t: 'pvNivelSeguinte', v: 1 }] },
        // machados, martelos, marretas e picaretas viram armas simples (ids das armas do LB e de Heróis)
        'tradicao-de-heredrimm': {
          resumo: 'Machados, martelos, marretas e picaretas são armas simples; +2 em ataques com elas',
          efeitos: ['machadinha', 'machado-de-batalha', 'machado-de-guerra', 'machado-anao', 'machado-taurico', 'machado-de-haste', 'martelo-leve', 'martelo-de-guerra', 'martelo-longo', 'marreta', 'picareta'].map((v) => ({ t: 'proficiencia', v })),
        },
      },
    },
    dahllan: {
      atributos: 'Sab +2, Des +1, Int –1', efeitos: atrs('Sab +2, Des +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        'amiga-das-plantas': { resumo: 'Lança Controlar Plantas (Sab); –1 PM se aprender de novo', efeitos: [mag('controlar-plantas', 'sab')] },
        'armadura-de-allihanna': { resumo: 'Movimento + 1 PM: +2 na Defesa até o fim da cena' },
        'empatia-selvagem': { resumo: 'Comunica-se com animais; Adestramento para mudar atitude e persuasão de animais' },
      },
    },
    elfo: {
      atributos: 'Int +2, Des +1, Con –1', efeitos: atrs('Int +2, Des +1, Con –1'), tamanho: 'Médio', deslocamento: 12, tipo: 'humanoide',
      habilidades: {
        'graca-de-glorienn': { resumo: 'Deslocamento 12m', efeitos: [{ t: 'deslocBase', v: 12 }] },
        'sangue-magico': { resumo: '+1 PM por nível', efeitos: [{ t: 'pmNivel', v: 1 }] },
        'sentidos-elficos': { resumo: 'Visão na penumbra; +2 em Misticismo e Percepção', efeitos: [penumbra, per('misticismo', 2), per('percepcao', 2)] },
      },
    },
    goblin: {
      atributos: 'Des +2, Int +1, Car –1', efeitos: atrs('Des +2, Int +1, Car –1'), tamanho: 'Pequeno', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        engenhoso: { resumo: 'Sem penalidade por não usar ferramentas; +2 com a ferramenta necessária' },
        // escalada "igual ao seu deslocamento terrestre": 9m
        espelunqueiro: { resumo: 'Visão no escuro; escalada igual ao deslocamento terrestre', efeitos: [escuro, desl('escalada', 9)] },
        'peste-esguia': { resumo: 'Tamanho Pequeno, mas deslocamento 9m', efeitos: [tam('Pequeno')] },
        'rato-das-ruas': { resumo: '+2 em Fortitude; recuperação de PV e PM nunca menor que o nível', efeitos: [per('fortitude', 2)] },
      },
    },
    lefou: {
      atributos: '+1 em três atributos (exceto Car), Car –1', efeitos: [at('car', -1)], tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      escolhas: [escAtr(3, { excluir: ['car'], rotulo: '+1 em três atributos diferentes (exceto Carisma)' })],
      habilidades: {
        'cria-da-tormenta': { resumo: 'Tipo monstro; +5 em resistência contra lefeu e a Tormenta', efeitos: [tipo('monstro'), { t: 'resistContra', contra: 'efeitos de lefeu e da Tormenta', v: 5 }] },
        deformidade: {
          resumo: '+2 em duas perícias (cada uma conta como poder da Tormenta); pode trocar um bônus por um poder da Tormenta',
          escolhas: (n, E) => {
            const troca = esc(E, 'raca.deformidade:troca') === 'Uma perícia +2 e um poder da Tormenta';
            return [opcao('troca', 'Deformidade', ['Duas perícias +2', 'Uma perícia +2 e um poder da Tormenta']),
              { id: 'pericias', tipo: 'pericias', quantidade: troca ? 1 : 2, bonus: 2, rotulo: 'Deformidade: +2 em perícias' }]
              .concat(troca ? [{ id: 'poder', tipo: 'poder', grupo: 'tormenta', rotulo: 'Poder da Tormenta (Deformidade)' }] : []);
          },
          efeitos: (n, E) => comBonus(E, 'raca.deformidade:pericias', 2).slice(0, esc(E, 'raca.deformidade:troca') === 'Uma perícia +2 e um poder da Tormenta' ? 1 : 2),
        },
      },
    },
    minotauro: {
      atributos: 'For +2, Con +1, Sab –1', efeitos: atrs('For +2, Con +1, Sab –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        chifres: { resumo: 'Chifres 1d6, x2, perfuração; 1 PM para ataque extra ao agredir', efeitos: [arma('Chifres', '1d6', 'perfuração')] },
        'couro-rigido': { resumo: '+1 na Defesa', efeitos: [{ t: 'defesa', v: 1 }] },
        faro: { resumo: 'Faro: não fica desprevenido contra quem não vê em alcance curto; camuflagem total só 20%', efeitos: [faro] },
        'medo-de-altura': { resumo: 'Abalado se adjacente a queda de 3m ou mais' },
      },
    },
    qareen: {
      atributos: 'Car +2, Int +1, Sab –1', efeitos: atrs('Car +2, Int +1, Sab –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        desejos: { resumo: 'Magia pedida por alguém desde seu último turno custa –1 PM' },
        'resistencia-elemental': {
          resumo: 'Redução 10 a um tipo de dano conforme a ascendência',
          escolhas: [opcao('ascendencia', 'Ascendência do qareen', ['Água (frio)', 'Ar (eletricidade)', 'Fogo (fogo)', 'Terra (ácido)', 'Luz (luz)', 'Trevas (trevas)'])],
          efeitos: (n, E) => { const t = tipoDe(esc(E, 'raca.resistencia-elemental:ascendencia')); return t ? [rd(10, t)] : []; },
        },
        'tatuagem-mistica': { resumo: 'Uma magia de 1º círculo à escolha (Car); –1 PM se aprender de novo', escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['car'], rotulo: 'Tatuagem Mística: magia de 1º círculo' }] },
      },
    },
    golem: {
      atributos: 'For +2, Con +1, Car –1', efeitos: atrs('For +2, Con +1, Car –1'), tamanho: 'Médio', deslocamento: 6, tipo: 'construto', semOrigem: true,
      habilidades: {
        chassi: { resumo: 'Deslocamento 6m sem redução por armadura/carga; +2 na Defesa; penalidade de armadura –2; armadura leva 1 dia e não conta no limite de itens', efeitos: [{ t: 'deslocBase', v: 6 }, { t: 'semReducaoArmadura' }, { t: 'defesa', v: 2 }, nota('Penalidade de armadura –2 (Chassi)')] },
        'criatura-artificial': { resumo: 'Construto; visão no escuro; imune a cansaço, metabolismo e veneno; sem cura mundana; Ofício (artesão) no lugar de Cura', efeitos: [tipo('construto'), escuro, imu('cansaço, efeitos metabólicos e veneno')] },
        'fonte-elemental': {
          resumo: 'Imune ao dano do elemento; dano mágico dele cura metade',
          escolhas: [opcao('elemento', 'Fonte Elemental', ['Água (frio)', 'Ar (eletricidade)', 'Fogo (fogo)', 'Terra (ácido)'])],
          efeitos: (n, E) => { const t = tipoDe(esc(E, 'raca.fonte-elemental:elemento')); return t ? [imu(t)] : []; },
        },
        'proposito-de-criacao': { resumo: 'Sem origem; recebe um poder geral', escolhas: [{ id: 'poder', tipo: 'poder', rotulo: 'Poder geral (Propósito de Criação)' }] },
      },
    },
    hynne: {
      atributos: 'Des +2, Car +1, For –1', efeitos: atrs('Des +2, Car +1, For –1'), tamanho: 'Pequeno', deslocamento: 6, tipo: 'humanoide',
      habilidades: {
        arremessador: { resumo: 'Funda ou arma de arremesso: dano aumenta um passo' },
        'pequeno-e-rechonchudo': { resumo: 'Pequeno, deslocamento 6m; +2 em Enganação; Des em Atletismo', efeitos: [tam('Pequeno'), { t: 'deslocBase', v: 6 }, per('enganacao', 2), atrPer('atletismo', 'des')] },
        'sorte-salvadora': { resumo: '1 PM: rola de novo um teste de resistência' },
      },
    },
    kliren: {
      atributos: 'Int +2, Car +1, For –1', efeitos: atrs('Int +2, Car +1, For –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        hibrido: { resumo: 'Treinado em uma perícia à escolha', escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 1, rotulo: 'Híbrido: perícia treinada' }] },
        engenhosidade: { resumo: '2 PM: soma Int num teste de perícia (exceto ataque)' },
        'ossos-frageis': { resumo: '+1 de dano por dado de dano de impacto sofrido' },
        vanguardista: {
          resumo: 'Proficiência em armas de fogo; +2 em um Ofício à escolha',
          escolhas: [{ id: 'oficio', tipo: 'oficio', bonus: 2, rotulo: 'Vanguardista: +2 em um Ofício' }],
          efeitos: (n, E) => { const o = esc(E, 'raca.vanguardista:oficio'); return [{ t: 'proficiencia', v: 'fogo' }].concat(o ? [per(String(o).startsWith('oficio') ? o : 'oficio:' + o, 2)] : []); },
        },
      },
    },
    medusa: {
      atributos: 'Des +2, Car +1', efeitos: atrs('Des +2, Car +1'), tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      habilidades: {
        'cria-de-megalokk': { resumo: 'Tipo monstro; visão no escuro', efeitos: [tipo('monstro'), escuro] },
        'natureza-venenosa': { resumo: 'Resistência a veneno +5; movimento + 1 PM envenena arma (1d12 PV)', efeitos: [{ t: 'resistContra', contra: 'veneno', v: 5 }] },
        'olhar-atordoante': { resumo: 'Movimento + 1 PM: atordoa 1 rodada (Fort CD Car evita; 1×/cena por alvo)' },
      },
    },
    osteon: {
      atributos: '+1 em três atributos (exceto Con), Con –1', efeitos: [at('con', -1)], tamanho: 'Médio', deslocamento: 9, tipo: 'morto-vivo',
      escolhas: [escAtr(3, { excluir: ['con'], rotulo: '+1 em três atributos diferentes (exceto Constituição)' })],
      habilidades: {
        'armadura-ossea': { resumo: 'Redução de corte, frio e perfuração 5', efeitos: [rd(5, 'corte'), rd(5, 'frio'), rd(5, 'perfuração')] },
        'memoria-postuma': memoriaPostuma('memoria-postuma'),
        'natureza-esqueletica': { resumo: 'Morto-vivo; visão no escuro; imune a cansaço, metabolismo, trevas e veneno; cura de luz causa dano, trevas cura', efeitos: [tipo('morto-vivo'), escuro, imu('cansaço, efeitos metabólicos, trevas e veneno')] },
        'preco-da-nao-vida': { resumo: 'Descansa 8h sob estrelas ou no subterrâneo; senão sofre fome' },
      },
    },
    sereia: {
      atributos: '+1 em três atributos diferentes', tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      escolhas: [escAtr(3)],
      habilidades: {
        'cancao-dos-mares': {
          resumo: 'Duas magias entre Amedrontar, Comando, Despedaçar, Enfeitiçar, Hipnotismo e Sono (Car)',
          escolhas: [1, 2].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['car'], lista: ['amedrontar', 'comando', 'despedacar', 'enfeiticar', 'hipnotismo', 'sono'], rotulo: `Canção dos Mares: magia ${k}` })),
        },
        'mestre-do-tridente': { resumo: 'Tridente é arma simples; +2 no dano com azagaias, lanças e tridentes', efeitos: [{ t: 'proficiencia', v: 'tridente' }] },
        'transformacao-anfibia': { resumo: 'Respira na água; natação 12m; sem PM no descanso após 1 dia sem água', efeitos: [desl('natacao', 12)] },
      },
    },
    silfide: {
      atributos: 'Car +2, Des +1, For –2', efeitos: atrs('Car +2, Des +1, For –2'), tamanho: 'Minúsculo', deslocamento: 9, tipo: 'espírito',
      habilidades: {
        'asas-de-borboleta': { resumo: 'Minúsculo; paira a 1,5m com 9m; 1 PM/rodada: voo 12m', efeitos: [tam('Minúsculo')] },
        'espirito-da-natureza': { resumo: 'Tipo espírito; visão na penumbra; fala com animais', efeitos: [tipo('espírito'), penumbra] },
        'magia-das-fadas': {
          resumo: 'Duas magias entre Criar Ilusão, Enfeitiçar, Luz (arcana) e Sono (Car)',
          escolhas: [1, 2].map((k) => ({ id: 'magia' + k, tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', atributos: ['car'], lista: ['criar-ilusao', 'enfeiticar', 'luz', 'sono'], rotulo: `Magia das Fadas: magia ${k}` })),
        },
      },
    },
    suraggel: suraggel(),
    trog: {
      atributos: 'Con +2, For +1, Int –1', efeitos: atrs('Con +2, For +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      habilidades: trogComum({
        reptiliano: { resumo: 'Tipo monstro; visão no escuro; +1 na Defesa; +5 em Furtividade sem armadura ou roupas pesadas', efeitos: [tipo('monstro'), escuro, { t: 'defesa', v: 1 }, { t: 'pericia', p: 'furtividade', v: 5, semArmadura: true }] },
      }),
    },
  };

  function trogComum(extra) {
    return Object.assign({
      'mau-cheiro': { resumo: 'Padrão + 2 PM: enjoa em alcance curto por 1d6 rodadas (Fort CD Con)' },
      mordida: { resumo: 'Mordida 1d6, x2, perfuração; 1 PM para ataque extra ao agredir', efeitos: [arma('Mordida', '1d6', 'perfuração')] },
    }, extra, { 'sangue-frio': { resumo: '+1 de dano por dado de dano de frio sofrido' } });
  }

  // Memória Póstuma (osteon) e Natureza Orgânica (yidishan) têm a mesma estrutura
  function memoriaPostuma(hid) {
    const OP = ['Treinado em uma perícia', 'Um poder geral', 'Uma habilidade de outra raça humanoide (não humana)'];
    return {
      resumo: 'Treinado em uma perícia ou um poder geral; ou uma habilidade de outra raça humanoide (e o tamanho dela)',
      escolhas: (n, E) => {
        const v = esc(E, `raca.${hid}:memoria`);
        return [opcao('memoria', 'Escolha', OP)]
          .concat(v === OP[0] ? [{ id: 'pericias', tipo: 'pericias', quantidade: 1, rotulo: 'Perícia treinada' }] : [])
          .concat(v === OP[1] ? [{ id: 'poder', tipo: 'poder', rotulo: 'Poder geral' }] : []);
      },
      efeitos: (n, E) => (esc(E, `raca.${hid}:memoria`) === OP[2] ? [nota('Anote a habilidade da raça de origem (e o tamanho dela, se não for Médio)')] : []),
    };
  }

  function suraggel() {
    const her = (E) => esc(E, 'raca:heranca');
    const pl = (E) => esc(E, 'raca:planar');
    const PADRAO = 'Luz Sagrada / Sombras Profanas (padrão)';
    const PLANOS = ['Al-Gazara', 'Arbória', 'Chacina', 'Deathok', 'Drashantyr', 'Kundali', 'Magika', 'Nivenciuén', 'Odisseia', 'Ordine', 'Pelágia', 'Pyra', 'Ramknal', 'Serena', 'Skerry', 'Solaris', 'Sombria', 'Sora', 'Terápolis', 'Venomia', 'Vitalia', 'Werra'];
    const semPlanar = (E) => !pl(E) || pl(E) === PADRAO;
    // herança planar (Deuses p. 36): substitui Luz Sagrada ou Sombras Profanas
    const planar = (nome, def) => {
      const ok = (E) => pl(E) === 'Herança de ' + nome;
      const r = { aplica: (n, E) => ok(E), resumo: def.resumo };
      if (def.efeitos) r.efeitos = (n, E) => (ok(E) ? (typeof def.efeitos === 'function' ? def.efeitos(n, E) : def.efeitos) : []);
      if (def.escolhas) r.escolhas = (n, E) => (ok(E) ? (typeof def.escolhas === 'function' ? def.escolhas(n, E) : def.escolhas) : []);
      return r;
    };
    const k = (hid) => `raca.${hid}:`;
    const tiposDrash = ['ácido', 'eletricidade', 'fogo', 'frio', 'luz', 'trevas'];
    return {
      atributos: 'Sab +2, Car +1 (aggelus) ou Des +2, Int +1 (sulfure)', tamanho: 'Médio', deslocamento: 9, tipo: 'espírito',
      escolhas: [opcao('heranca', 'Herança divina', ['Aggelus', 'Sulfure']), opcao('planar', 'Herança planar (Deuses p. 36, opcional)', [PADRAO].concat(PLANOS.map((p) => 'Herança de ' + p)))],
      efeitos: (n, E) => (her(E) === 'Aggelus' ? atrs('Sab +2, Car +1') : her(E) === 'Sulfure' ? atrs('Des +2, Int +1') : []),
      habilidades: {
        'heranca-divina': { resumo: 'Tipo espírito; visão no escuro', efeitos: [tipo('espírito'), escuro] },
        'luz-sagrada-aggelus': {
          aplica: (n, E) => her(E) === 'Aggelus' && semPlanar(E),
          resumo: '+2 em Diplomacia e Intuição; lança Luz (divina, Car)',
          efeitos: (n, E) => (her(E) === 'Aggelus' && semPlanar(E) ? [per('diplomacia', 2), per('intuicao', 2), mag('luz', 'car')] : []),
        },
        'sombras-profanas-sulfure': {
          aplica: (n, E) => her(E) === 'Sulfure' && semPlanar(E),
          resumo: '+2 em Enganação e Furtividade; lança Escuridão (divina, Int)',
          efeitos: (n, E) => (her(E) === 'Sulfure' && semPlanar(E) ? [per('enganacao', 2), per('furtividade', 2), mag('escuridao', 'int')] : []),
        },
        'suraggel-variantes': { resumo: 'Pode trocar Luz Sagrada ou Sombras Profanas por uma das 22 heranças planares' },
        'heranca-de-al-gazara': planar('Al-Gazara', { resumo: '+1 em um atributo aleatório', escolhas: [{ id: 'atributos', tipo: 'atributos', quantidade: 1, valor: 1, rotulo: '+1 em um atributo aleatório (role)' }] }),
        'heranca-de-arboria': planar('Arbória', { resumo: 'Forma Selvagem com uma forma (Ágil, Sorrateira ou Veloz)', escolhas: [opcao('forma', 'Forma Selvagem', ['Ágil', 'Sorrateira', 'Veloz'])] }),
        'heranca-de-chacina': planar('Chacina', { resumo: 'Forma Selvagem com uma forma (Feroz ou Resistente)', escolhas: [opcao('forma', 'Forma Selvagem', ['Feroz', 'Resistente'])] }),
        'heranca-de-deathok': planar('Deathok', {
          resumo: '+2 em duas perícias (pode trocar a cada manhã)',
          escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 2, bonus: 2, rotulo: 'Herança de Deathok: +2 em duas perícias' }],
          efeitos: (n, E) => comBonus(E, k('heranca-de-deathok') + 'pericias', 2).slice(0, 2),
        }),
        'heranca-de-drashantyr': planar('Drashantyr', { resumo: '+1 PM; redução 5 de ácido, eletricidade, fogo, frio, luz e trevas', efeitos: [{ t: 'pm', v: 1 }].concat(tiposDrash.map((t) => rd(5, t))) }),
        'heranca-de-kundali': planar('Kundali', { resumo: '+2 na Defesa e em manobras de combate', efeitos: [{ t: 'defesa', v: 2 }] }),
        'heranca-de-magika': planar('Magika', { resumo: 'Uma magia arcana de 1º círculo (Int ou Car)', escolhas: [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'arcana', atributos: ['int', 'car'], rotulo: 'Herança de Magika: magia arcana de 1º círculo' }] }),
        'heranca-de-nivenciuen': planar('Nivenciuén', {
          resumo: '+2 em Misticismo; Graça de Glórienn (12m) ou Sangue Mágico (+1 PM/nível)',
          escolhas: [opcao('elfica', 'Habilidade élfica', ['Graça de Glórienn', 'Sangue Mágico'])],
          efeitos: (n, E) => [per('misticismo', 2)].concat(esc(E, k('heranca-de-nivenciuen') + 'elfica') === 'Graça de Glórienn' ? [{ t: 'deslocBase', v: 12 }] : esc(E, k('heranca-de-nivenciuen') + 'elfica') === 'Sangue Mágico' ? [{ t: 'pmNivel', v: 1 }] : []),
        }),
        'heranca-de-odisseia': planar('Odisseia', { resumo: '+2 em Iniciativa e Percepção; +2 espaços de carga', efeitos: [per('iniciativa', 2), per('percepcao', 2), { t: 'carga', v: 2 }] }),
        'heranca-de-ordine': planar('Ordine', { resumo: '+2 em Intuição, Investigação e testes sem rolagem (0, 10 ou 20)', efeitos: [per('intuicao', 2), per('investigacao', 2)] }),
        'heranca-de-pelagia': planar('Pelágia', { resumo: 'Três perícias: 1 PM para escolher 10 em qualquer situação (exceto ataque)' }),
        'heranca-de-pyra': planar('Pyra', { resumo: '2 PM: rola de novo um teste de resistência ou de atributo para remover condição' }),
        'heranca-de-ramknal': planar('Ramknal', { resumo: 'Duas perícias entre Acrobacia, Enganação, Furtividade, Jogatina e Ladinagem: 2 PM para +5' }),
        'heranca-de-serena': planar('Serena', { resumo: '+2 na Defesa e em resistência contra quem você não feriu nessa cena' }),
        'heranca-de-skerry': planar('Skerry', { resumo: 'Ofício: 1 PM para ser treinado ou rolar dois dados' }),
        'heranca-de-solaris': planar('Solaris', { resumo: 'De dia, +1 em perícias (+2 sob o sol)' }),
        'heranca-de-sombria': planar('Sombria', { resumo: 'À noite, +1 em perícias (+2 sem luz artificial)' }),
        'heranca-de-sora': planar('Sora', { resumo: '+2 em Nobreza, Vontade e testes estendidos', efeitos: [per('nobreza', 2), per('vontade', 2)] }),
        'heranca-de-terapolis': planar('Terápolis', { resumo: '+2 em Intuição e Vontade; testa contra ilusões sem interagir', efeitos: [per('intuicao', 2), per('vontade', 2)] }),
        'heranca-de-venomia': planar('Venomia', { resumo: '+2 em Enganação e para evitar manobras e efeitos de movimento', efeitos: [per('enganacao', 2)] }),
        // "+5 PV por patamar": pv1 aqui é um bônus fixo único que cresce com o patamar
        'heranca-de-vitalia': planar('Vitalia', { resumo: (n) => `+5 PV por patamar (+${5 * patamar(n)}); recuperação de PV com descanso uma categoria acima`, efeitos: (n) => [{ t: 'pv1', v: 5 * patamar(n) }] }),
        'heranca-de-werra': planar('Werra', {
          resumo: '+1 em ataques com armas; proficiência em armas marciais ou em duas armas exóticas',
          escolhas: (n, E) => [opcao('proficiencia', 'Herança de Werra', ['Armas marciais', 'Duas armas exóticas'])]
            .concat(esc(E, k('heranca-de-werra') + 'proficiencia') === 'Duas armas exóticas' ? [1, 2].map((i) => ({ id: 'arma' + i, tipo: 'arma', filtro: 'exotica', rotulo: `Arma exótica ${i} (Herança de Werra)` })) : []),
          efeitos: (n, E) => [{ t: 'armaCond', alvo: 'todas', ataque: 1 }].concat(esc(E, k('heranca-de-werra') + 'proficiencia') === 'Armas marciais' ? [{ t: 'proficiencia', v: 'marcial' }] : []),
        }),
      },
    };
  }

  // ---------------------------------------------------------------- Heróis de Arton (pp. 8–15)
  const PRESENTES = ['afinidade-elemental', 'encantar-objetos', 'enfeiticar', 'invisibilidade', 'lingua-da-natureza', 'maldicao', 'mais-la-do-que-aqui', 'metamorfose-animal', 'sonhos-profeticos', 'velocidade-do-pensamento', 'visao-feerica', 'voo'];
  const herois = {
    duende: {
      atributos: '+1 em dois atributos diferentes (e +1 se animal); tamanho e natureza à escolha', tamanho: 'Médio', deslocamento: 9, tipo: 'espírito',
      habilidades: {
        natureza: {
          resumo: 'Espírito; animal (+1 em um atributo), vegetal (imune a atordoamento e metamorfose; Florescer Feérico) ou mineral (imune a metabolismo; RD corte, fogo e perfuração 5)',
          escolhas: (n, E) => [opcao('natureza', 'Natureza', ['Animal', 'Vegetal', 'Mineral'])]
            .concat(esc(E, 'raca.natureza:natureza') === 'Animal' ? [{ id: 'atributo', tipo: 'atributos', quantidade: 1, valor: 1, rotulo: '+1 em um atributo (natureza animal)' }] : []),
          efeitos: (n, E) => {
            const v = esc(E, 'raca.natureza:natureza');
            return [tipo('espírito')]
              .concat(v === 'Vegetal' ? [imu('atordoamento e metamorfose (Natureza Vegetal)')] : [])
              .concat(v === 'Mineral' ? [imu('efeitos de metabolismo'), rd(5, 'corte'), rd(5, 'fogo'), rd(5, 'perfuração')] : []);
          },
        },
        tamanho: {
          resumo: 'Minúsculo (6m, For –1), Pequeno (6m), Médio (9m) ou Grande (9m, Des –1)',
          escolhas: [opcao('tamanho', 'Tamanho', ['Minúsculo', 'Pequeno', 'Médio', 'Grande'])],
          efeitos: (n, E) => ({
            Minúsculo: [tam('Minúsculo'), { t: 'deslocBase', v: 6 }, at('for', -1)],
            Pequeno: [tam('Pequeno'), { t: 'deslocBase', v: 6 }],
            Médio: [tam('Médio'), { t: 'deslocBase', v: 9 }],
            Grande: [tam('Grande'), { t: 'deslocBase', v: 9 }, at('des', -1)],
          }[esc(E, 'raca.tamanho:tamanho')] || []),
        },
        'sonhos-malucos': {
          resumo: 'Criação aleatória (1d3, 1d4, 2d6, 3d12): +2 PM',
          escolhas: [opcao('aleatorio', 'Criação aleatória?', ['Não', 'Sim (+2 PM)'])],
          efeitos: (n, E) => (esc(E, 'raca.sonhos-malucos:aleatorio') === 'Sim (+2 PM)' ? [{ t: 'pm', v: 2 }] : []),
        },
        dons: { resumo: '+1 em dois atributos diferentes', escolhas: [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: 'Dons: +1 em dois atributos diferentes' }] },
        'presentes-de-magia-e-de-caos': {
          resumo: 'Três presentes (CD Car); um presente no lugar de um poder de classe uma vez por patamar',
          escolhas: [1, 2, 3].map((i) => ({ id: 'presente' + i, tipo: 'poder', grupo: 'raca', lista: PRESENTES, rotulo: `Presente ${i}` })),
        },
        limitacoes: { resumo: 'Aversão a Ferro, Aversão a Sinos e Tabu' },
        'aversao-a-ferro': { resumo: '+1 de dano por dado de armas de ferro; 1d6/rodada empunhando ou vestindo ferro (aço incluso)' },
        'aversao-a-sinos': { resumo: 'Ouvir sino: alquebrado e esmorecido até o fim da cena' },
        tabu: {
          resumo: '–5 em Diplomacia, Iniciativa, Luta ou Percepção; desrespeitar o tabu: fatigado, exausto, morte',
          escolhas: [opcao('pericia', 'Perícia penalizada pelo tabu', ['Diplomacia', 'Iniciativa', 'Luta', 'Percepção'])],
          efeitos: (n, E) => { const p = { Diplomacia: 'diplomacia', Iniciativa: 'iniciativa', Luta: 'luta', Percepção: 'percepcao' }[esc(E, 'raca.tabu:pericia')]; return p ? [per(p, -5)] : []; },
        },
      },
    },
    eiradaan: {
      atributos: 'Sab +2, Car +1, For –1', efeitos: atrs('Sab +2, Car +1, For –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'espírito',
      habilidades: {
        'essencia-feerica': { resumo: 'Tipo espírito; visão na penumbra; fala com animais', efeitos: [tipo('espírito'), penumbra] },
        'magia-instintiva': { resumo: 'Sab no lugar do atributo-chave de magias arcanas e de Misticismo; +1 PM para aprimoramentos', efeitos: [atrPer('misticismo', 'sab')] },
        'sentidos-misticos': { resumo: 'Sempre sob o efeito básico de Visão Mística' },
        'cancao-da-melancolia': { resumo: 'Vontade contra efeitos mentais: rola dois dados e usa o pior' },
      },
    },
    galokk: {
      // conferir: o livro não diz se o "+1 em um atributo" pode repetir For ou Con
      atributos: 'For +1, Con +1, +1 em um atributo, Car –1', efeitos: atrs('For +1, Con +1, Car –1'), tamanho: 'Grande', deslocamento: 9, tipo: 'humanoide (gigante)',
      escolhas: [escAtr(1)],
      habilidades: {
        'forca-dos-titas': { resumo: '1 PM ao acertar: dado máximo de dano rola dado extra (até For dados)' },
        'meio-gigante': { resumo: 'Humanoide (gigante), Grande; For em Intimidação', efeitos: [tipo('humanoide (gigante)'), tam('Grande'), atrPer('intimidacao', 'for')] },
        'infancia-entre-os-pequenos': { resumo: 'Treinado em uma perícia', escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 1, rotulo: 'Infância entre os Pequenos: perícia treinada' }] },
      },
    },
    'meio-elfo': {
      atributos: 'Int +1, +1 em dois atributos (exceto Con)', efeitos: [at('int', 1)], tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide', contaComo: ['elfo'],
      escolhas: [escAtr(2, { excluir: ['con'], rotulo: '+1 em dois atributos (exceto Constituição)' })],
      habilidades: {
        'ambicao-herdada': { resumo: 'Um poder geral ou poder único de origem', escolhas: [{ id: 'poder', tipo: 'poder', origemUnico: true, rotulo: 'Poder geral ou poder único de origem (Ambição Herdada)' }] },
        'entre-dois-mundos': { resumo: '+1 em perícias baseadas em Carisma', efeitos: periciasCar.map((p) => per(p, 1)) },
        // +1 PM a cada nível ímpar, incluindo o 1º
        'sangue-elfico': { resumo: (n) => `Visão na penumbra; +1 PM por nível ímpar (+${Math.ceil(n / 2)}); conta como elfo`, efeitos: (n) => [penumbra, { t: 'pm', v: Math.ceil(n / 2) }] },
      },
    },
    satiro: {
      atributos: 'Car +2, Des +1, Sab –1', efeitos: atrs('Car +2, Des +1, Sab –1'), tamanho: 'Médio', deslocamento: 12, tipo: 'espírito',
      habilidades: {
        'festeiro-feerico': { resumo: 'Tipo espírito; visão na penumbra; +2 em Atuação e Fortitude', efeitos: [tipo('espírito'), penumbra, per('atuacao', 2), per('fortitude', 2)] },
        'instrumentista-magico': { resumo: 'Com instrumento musical: Amedrontar, Enfeitiçar, Hipnotismo e Sono (Car)', efeitos: ['amedrontar', 'enfeiticar', 'hipnotismo', 'sono'].map((id) => mag(id, 'car')) },
        marrada: { resumo: 'Marrada 1d6, x2, impacto; 1 PM para ataque extra ao agredir', efeitos: [arma('Marrada', '1d6', 'impacto')] },
        'pernas-caprinas': { resumo: 'Deslocamento 12m; Des em Atletismo', efeitos: [{ t: 'deslocBase', v: 12 }, atrPer('atletismo', 'des')] },
      },
    },
  };

  // ---------------------------------------------------------------- Ameaças de Arton (Tabela A-1, p. 416)
  const sentidosSelvagens = { resumo: '+2 em Sobrevivência; visão na penumbra; faro', efeitos: [per('sobrevivencia', 2), penumbra, faro] };
  const medoDeAltura = { resumo: 'Abalado se adjacente a queda de 3m ou mais' };
  const MARAVILHAS = ['adaptacao-elemental', 'arma-acoplada', 'arma-elemental', 'auxilio-de-mira', 'caminho-da-perfeicao', 'canalizar-reparos', 'canhao-energetico', 'dinamo-de-mana', 'pernas-aprimoradas', 'reservatorio-alquimico'];
  const BENCAOS = ['armamento-kallyanach', 'asas-draconicas', 'escamas-elementais', 'pratica-arcana', 'sentidos-draconicos', 'sopro-de-dragao'];
  const TALENTOS = ['amontoados', 'armadilha-terrivel', 'diferentao', 'ex-familiar', 'o-ousado', 'os-do-fundo', 'organizadinhos', 'pestes-oportunistas', 'somos-explosivos', 'tatica-de-enxame'];
  const CHASSIS = ['Barro', 'Bronze', 'Carne', 'Espelhos', 'Ferro', 'Gelo Eterno', 'Pedra', 'Sucata', 'Mashin'];
  const chassiDe = (E) => esc(E, 'raca.chassi:chassi');
  const seisSemReducao = [{ t: 'deslocBase', v: 6 }, { t: 'semReducaoArmadura' }];

  const ameacas = {
    bugbear: {
      atributos: 'For +2, Des +1, Car –1', efeitos: atrs('For +2, Des +1, Car –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        'empunhadura-poderosa': { resumo: 'Arma de uma categoria maior: penalidade de ataque cai para –2' },
        'saborear-pavor': { resumo: 'For em Intimidação; contra alvo abalado/apavorado em alcance curto, bônus de ataque igual à penalidade dele', efeitos: [atrPer('intimidacao', 'for')] },
        'sentidos-de-predador': { resumo: 'Faro e visão no escuro', efeitos: [faro, escuro] },
      },
    },
    centauro: {
      atributos: 'Sab +2, For +1, Int –1', efeitos: atrs('Sab +2, For +1, Int –1'), tamanho: 'Grande', deslocamento: 12, tipo: 'humanoide',
      habilidades: {
        avantajado: { resumo: 'Grande; deslocamento 12m', efeitos: [tam('Grande'), { t: 'deslocBase', v: 12 }] },
        cascos: { resumo: 'Cascos 1d8, x2, impacto; 1 PM para ataque extra ao agredir', efeitos: [arma('Cascos', '1d8', 'impacto')] },
        'ginete-natural': { resumo: 'Conta como montado para investidas e armas; pode ter Carga de Cavalaria sem pré-requisitos; não usa montaria' },
        'medo-de-altura': medoDeAltura,
      },
    },
    ceratops: {
      atributos: 'Con +2, For +1, Des –1, Int –1', efeitos: atrs('Con +2, For +1, Des –1, Int –1'), tamanho: 'Grande', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        chifres: { resumo: 'Chifres 1d8, x2, perfuração; 1 PM para ataque extra ao agredir', efeitos: [arma('Chifres', '1d8', 'perfuração')] },
        'papel-tribal': { resumo: 'Treinado em Cura, Intimidação, Ofício ou Sobrevivência', escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 1, lista: ['cura', 'intimidacao', 'oficio', 'sobrevivencia'], rotulo: 'Papel Tribal: perícia treinada' }] },
        paquidermico: { resumo: 'Grande; +1 na Defesa; For em Intimidação', efeitos: [tam('Grande'), { t: 'defesa', v: 1 }, atrPer('intimidacao', 'for')] },
        'medo-de-altura': medoDeAltura,
      },
    },
    'elfo-do-mar': {
      atributos: 'Des +2, Con +1, Int –1', efeitos: atrs('Des +2, Con +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        'arsenal-do-oceano': { resumo: 'Proficiência em arpão, rede e tridente; +2 em ataques com eles', efeitos: ['arpao', 'rede', 'tridente'].map((v) => ({ t: 'proficiencia', v })) },
        'cria-das-aguas': { resumo: 'Natação igual ao deslocamento; visão na penumbra; na água: percepção às cegas, +2 na Defesa, Furtividade e Sobrevivência', efeitos: [desl('natacao', 9), penumbra] },
        'dependencia-de-agua': { resumo: 'Sem PM no descanso após 1 dia sem contato com água' },
      },
    },
    finntroll: {
      atributos: 'Int +2, Con +1, For –1', efeitos: atrs('Int +2, Con +1, For –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      habilidades: {
        'corpo-vegetal': { resumo: 'Tipo monstro; natureza vegetal; visão no escuro', efeitos: [tipo('monstro'), escuro, imu('atordoamento e metamorfose (natureza vegetal)')] },
        'presenca-arcana': { resumo: '+2 em Misticismo; resistência a magia +2', efeitos: [per('misticismo', 2), { t: 'resistContra', contra: 'magia', v: 2 }] },
        'regeneracao-vegetal': { resumo: '1×/rodada, 1 PM: recupera 5 PV (não cura ácido ou fogo)' },
        'intolerancia-a-luz': { resumo: 'Sensibilidade a luz; sob o sol não ativa a Regeneração Vegetal', efeitos: [nota('Sensibilidade a luz')] },
      },
    },
    gnoll: {
      atributos: 'Con +2, Sab +1, Int –1', efeitos: atrs('Con +2, Sab +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        faro: { resumo: 'Faro', efeitos: [faro] },
        mordida: { resumo: 'Mordida 1d6, x2, perfuração; 1 PM para ataque extra ao agredir', efeitos: [arma('Mordida', '1d6', 'perfuração')] },
        oportunista: { resumo: '+2 no dano contra quem sofreu dano de outros desde seu último turno' },
        rendicao: { resumo: 'Inimigo se rende: 1d4 PM temporários; a 1/4 dos PV, rende-se ou fica alquebrado' },
      },
    },
    'golem-desperto': {
      atributos: 'For +1, Car –1 (+ chassi e tamanho)', efeitos: atrs('For +1, Car –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'construto', contaComo: ['golem'], semOrigem: true,
      habilidades: {
        chassi: {
          resumo: 'Armadura acoplada (1 dia para vestir; não conta no limite de itens); material do chassi',
          escolhas: (n, E) => [opcao('chassi', 'Chassi', CHASSIS)].concat(chassiDe(E) === 'Bronze' ? [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: 'Bronze: +1 em dois atributos' }] : []),
          efeitos: (n, E) => ({
            Barro: atrs('Con +2'),
            Bronze: [{ t: 'semReducaoArmadura' }],
            Carne: atrs('Con +2, For +1, Car –1').concat(seisSemReducao, [imu('metamorfose e trevas')]),
            Espelhos: atrs('Car +2, Sab +1, Con –1'),
            Ferro: atrs('For +1, Con +1').concat(seisSemReducao, [{ t: 'defesa', v: 2 }, nota('Penalidade de armadura –2 (chassi de ferro)')]),
            'Gelo Eterno': atrs('Con +2').concat(seisSemReducao, [imu('frio'), rd(10, 'fogo')]),
            Pedra: atrs('Con +2').concat(seisSemReducao, [rd(5, 'corte'), rd(5, 'fogo'), rd(5, 'perfuração'), nota('Não pode correr (chassi de pedra)')]),
            Sucata: atrs('For +1, Con +1').concat(seisSemReducao),
          }[chassiDe(E)] || []),
        },
        'criatura-artificial': { resumo: 'Construto; visão no escuro; imune a cansaço, metabolismo e veneno; sem cura mundana; Ofício (artesão) no lugar de Cura', efeitos: [tipo('construto'), escuro, imu('cansaço, efeitos metabólicos e veneno')] },
        'fonte-de-energia': {
          resumo: 'Alquímica (item alquímico: +1 PM), elemental (imune ao elemento), sagrada (magia divina de 1º círculo, Sab) ou vapor (imune a fogo; jato de vapor)',
          escolhas: (n, E) => {
            const f = esc(E, 'raca.fonte-de-energia:fonte');
            return [opcao('fonte', 'Fonte de energia', ['Alquímica', 'Elemental', 'Sagrada', 'Vapor'])]
              .concat(f === 'Elemental' ? [opcao('elemento', 'Elemento', ['Água (frio)', 'Ar (eletricidade)', 'Fogo (fogo)', 'Terra (ácido)'])] : [])
              .concat(f === 'Sagrada' ? [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'divina', atributos: ['sab'], rotulo: 'Fonte sagrada: magia divina de 1º círculo' }] : []);
          },
          efeitos: (n, E) => {
            const f = esc(E, 'raca.fonte-de-energia:fonte');
            const t = tipoDe(esc(E, 'raca.fonte-de-energia:elemento'));
            return f === 'Elemental' && t ? [imu(t)] : f === 'Vapor' ? [imu('fogo')] : [];
          },
        },
        'proposito-de-criacao': { resumo: 'Sem origem; recebe um poder geral', escolhas: [{ id: 'poder', tipo: 'poder', rotulo: 'Poder geral (Propósito de Criação)' }] },
        tamanho: {
          resumo: 'Pequeno (Des +1), Médio ou Grande (Des –1); mashin é sempre Médio',
          escolhas: (n, E) => (chassiDe(E) === 'Mashin' ? [] : [opcao('tamanho', 'Tamanho', ['Pequeno', 'Médio', 'Grande'])]),
          efeitos: (n, E) => (chassiDe(E) === 'Mashin' ? [] : { Pequeno: [tam('Pequeno'), at('des', 1)], Médio: [tam('Médio')], Grande: [tam('Grande'), at('des', -1)] }[esc(E, 'raca.tamanho:tamanho')] || []),
        },
        mashin: {
          aplica: (n, E) => chassiDe(E) === 'Mashin',
          resumo: 'Chassi mashin: +1 em dois atributos; treinado em duas perícias (uma pode virar maravilha mecânica); sempre Médio',
          escolhas: (n, E) => {
            if (chassiDe(E) !== 'Mashin') return [];
            const troca = esc(E, 'raca.mashin:troca') === 'Uma perícia e uma maravilha mecânica';
            return [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: 'Mashin: +1 em dois atributos' },
              opcao('troca', 'Mashin', ['Duas perícias', 'Uma perícia e uma maravilha mecânica']),
              { id: 'pericias', tipo: 'pericias', quantidade: troca ? 1 : 2, rotulo: 'Mashin: perícias treinadas' }]
              .concat(troca ? [{ id: 'maravilha', tipo: 'poder', grupo: 'raca', lista: MARAVILHAS, rotulo: 'Maravilha mecânica' }] : []);
          },
          efeitos: (n, E) => (chassiDe(E) === 'Mashin' ? [tam('Médio')] : []),
        },
      },
    },
    harpia: {
      atributos: 'Des +2, Car +1, Int –1', efeitos: atrs('Des +2, Car +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      habilidades: {
        'asas-de-abutre': { resumo: 'Asas no lugar dos braços; paira a 1,5m com 12m; sem armadura pesada, 1 PM/rodada: voo 12m' },
        'cria-de-masmorra': { resumo: 'Tipo monstro; visão no escuro; +2 em Intimidação e Sobrevivência', efeitos: [tipo('monstro'), escuro, per('intimidacao', 2), per('sobrevivencia', 2)] },
        'grito-aterrorizante': { resumo: 'Padrão + 1 PM: abala criaturas em alcance curto (Von CD Car evita)' },
        'pes-rapinantes': { resumo: 'Pés como mãos ou duas garras 1d6, x2, corte; 1 PM para ataque extra ao agredir', efeitos: [arma('Garras (pés)', '1d6', 'corte')] },
      },
    },
    hobgoblin: {
      atributos: 'Con +2, Des +1, Car –1', efeitos: atrs('Con +2, Des +1, Car –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        'arte-da-guerra': { resumo: 'Treinado em Guerra; proficiência em armas marciais (se já tiver, +2 no dano com elas)', efeitos: [{ t: 'treino', p: 'guerra' }, { t: 'proficiencia', v: 'marcial' }] },
        'metalurgia-hobgoblin': { resumo: '+2 em Ofício (armeiro); treinado, fabrica armas e armaduras superiores com uma melhoria', efeitos: [per('oficio:armeiro', 2)] },
        'taticas-de-guerrilha': { resumo: 'Visão no escuro; +2 em Furtividade', efeitos: [escuro, per('furtividade', 2)] },
      },
    },
    kaijin: {
      atributos: 'For +2, Con +1, Car –2', efeitos: atrs('For +2, Con +1, Car –2'), tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      habilidades: {
        'couraca-rubra': { resumo: 'Redução de dano 2 (conta como poder da Tormenta, exceto para perda de Carisma)', efeitos: [rd(2)] },
        'cria-da-tormenta': { resumo: 'Tipo monstro; +5 em resistência contra lefeu e a Tormenta', efeitos: [tipo('monstro'), { t: 'resistContra', contra: 'efeitos de lefeu e da Tormenta', v: 5 }] },
        disforme: { resumo: 'Só empunha ou veste itens mágicos ou adaptados (1 dia, 50% do preço); itens iniciais já adaptados; conta como poder da Tormenta' },
        'terror-vivo': { resumo: 'For em Intimidação; um poder da Tormenta (não conta para perda de Carisma)', efeitos: [atrPer('intimidacao', 'for')], escolhas: [{ id: 'poder', tipo: 'poder', grupo: 'tormenta', rotulo: 'Poder da Tormenta (Terror Vivo)' }] },
      },
    },
    kallyanach: {
      atributos: '+2 em um atributo ou +1 em dois atributos', tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      escolhas: (n, E) => [opcao('modo', 'Atributos', ['+2 em um atributo', '+1 em dois atributos'])]
        .concat(esc(E, 'raca:modo') === '+2 em um atributo' ? [{ id: 'atributos', tipo: 'atributos', quantidade: 1, valor: 2, rotulo: '+2 em um atributo' }] : [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: '+1 em dois atributos' }]),
      habilidades: {
        'heranca-draconica': {
          resumo: 'Tipo monstro; redução 5 a um tipo de dano',
          escolhas: [opcao('tipo', 'Herança Dracônica', ['ácido', 'eletricidade', 'fogo', 'frio', 'luz', 'trevas'])],
          efeitos: (n, E) => [tipo('monstro')].concat(esc(E, 'raca.heranca-draconica:tipo') ? [rd(5, esc(E, 'raca.heranca-draconica:tipo'))] : []),
        },
        'bencao-de-kallyadranoch': {
          resumo: 'Duas bênçãos; uma bênção no lugar de um poder de classe uma vez por patamar',
          escolhas: [1, 2].map((i) => ({ id: 'bencao' + i, tipo: 'poder', grupo: 'raca', lista: BENCAOS, rotulo: `Bênção de Kallyadranoch ${i}` })),
        },
        'feiticeiros-draconicos': { resumo: 'Feiticeiro dracônico: Car no Sopro de Dragão e na Prática Arcana; o sopro conta como magia de feiticeiro' },
      },
    },
    kappa: {
      atributos: 'Des +2, Con +1, Car –1', efeitos: atrs('Des +2, Con +1, Car –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'espírito',
      habilidades: {
        'alma-da-agua': { resumo: 'Tipo espírito; natação igual ao deslocamento terrestre', efeitos: [tipo('espírito'), desl('natacao', 9)] },
        // se já somar Con na Defesa (Casca Grossa), +2 na Defesa: o motor decide
        'carapaca-kappa': { resumo: 'Não pode ser flanqueado; cobertura leve submerso ou caído; Con na Defesa (limitada pelo nível, sem armadura pesada)', efeitos: [{ t: 'defesaAtrLimitado', a: 'con' }] },
        'cura-das-aguas': { resumo: 'Lança Curar Ferimentos (Sab) se a tigela estiver cheia', efeitos: [mag('curar-ferimentos', 'sab')] },
        'tigela-d-agua': { resumo: 'Falha por 5+ contra agarrar, derrubar ou empurrar: derrama a água e fica enjoado' },
      },
    },
    kobolds: {
      atributos: 'Des +2, For –1', efeitos: atrs('Des +2, For –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'monstro',
      habilidades: {
        'ajuntamento-escamoso': { resumo: 'Um bando: criatura Média de dois braços que passa por espaços de Pequeno; dois dados contra efeitos de alvo único sem dano; vulnerável a dano de área', efeitos: [tam('Médio')] },
        'praga-monstruosa': { resumo: 'Tipo monstro; visão no escuro; +2 em Sobrevivência', efeitos: [tipo('monstro'), escuro, per('sobrevivencia', 2)] },
        'sensibilidade-a-luz': { resumo: 'Ofuscados sob luz do sol ou similar', efeitos: [nota('Sensibilidade a luz')] },
        'talentos-do-bando': {
          resumo: 'Dois talentos; um talento no lugar de um poder de classe uma vez por patamar',
          escolhas: [1, 2].map((i) => ({ id: 'talento' + i, tipo: 'poder', grupo: 'raca', lista: TALENTOS, rotulo: `Talento do Bando ${i}` })),
        },
      },
    },
    'meio-orc': {
      atributos: 'For +2, +1 em outro atributo (exceto Car)', efeitos: [at('for', 2)], tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide', contaComo: ['orc'],
      escolhas: [escAtr(1, { excluir: ['for', 'car'], rotulo: '+1 em outro atributo (exceto Carisma)' })],
      habilidades: {
        adaptavel: { resumo: '+2 em Intimidação; treinado em uma perícia', efeitos: [per('intimidacao', 2)], escolhas: [{ id: 'pericias', tipo: 'pericias', quantidade: 1, rotulo: 'Adaptável: perícia treinada' }] },
        'criatura-das-profundezas': { resumo: 'Visão no escuro; +2 em Percepção e Sobrevivência no subterrâneo', efeitos: [escuro] },
        // conferir: alvo 'arremesso' no armaCond cobre as armas de arremesso
        'sangue-orc': { resumo: '+1 no dano com armas corpo a corpo e de arremesso; conta como orc', efeitos: [{ t: 'danoCorpo', v: 1 }, { t: 'armaCond', alvo: 'arremesso', dano: 1 }] },
      },
    },
    minauro: {
      atributos: 'For +1, +1 em dois atributos', efeitos: [at('for', 1)], tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      escolhas: [escAtr(2, { excluir: ['for'] })],
      habilidades: {
        faro: { resumo: 'Faro', efeitos: [faro] },
        'mente-aberta': { resumo: '+2 em Diplomacia e Investigação', efeitos: [per('diplomacia', 2), per('investigacao', 2)] },
        plurivalente: { resumo: 'Um poder geral', escolhas: [{ id: 'poder', tipo: 'poder', rotulo: 'Poder geral (Plurivalente)' }] },
      },
    },
    moreau: moreau(),
    nagah: {
      atributos: 'For +1, Des +1, Con +1 (macho) ou Int +1, Sab +1, Car +1 (fêmea)', tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      escolhas: [opcao('sexo', 'Nagah', ['Macho', 'Fêmea'])],
      efeitos: (n, E) => (esc(E, 'raca:sexo') === 'Macho' ? atrs('For +1, Des +1, Con +1') : esc(E, 'raca:sexo') === 'Fêmea' ? atrs('Int +1, Sab +1, Car +1') : []),
      habilidades: {
        cauda: { resumo: 'Cauda 1d6, x2, impacto; 1 PM para ataque extra ao agredir', efeitos: [arma('Cauda', '1d6', 'impacto')] },
        'inocencia-dissimulada': { resumo: '+2 em Enganação; 2 PM: Enganação no lugar de perícia de Int, Sab ou Car', efeitos: [per('enganacao', 2)] },
        'presentes-de-sszzaas': { resumo: 'Visão na penumbra; +1 na Defesa; resistência a veneno +5', efeitos: [penumbra, { t: 'defesa', v: 1 }, { t: 'resistContra', contra: 'veneno', v: 5 }] },
        'fraquezas-ofidicas': { resumo: '+1 de dano por dado de frio sofrido; –5 em resistência contra Músicas de bardo' },
      },
    },
    nezumi: {
      atributos: 'Con +2, Des +1, Int –1', efeitos: atrs('Con +2, Des +1, Int –1'), tamanho: 'Pequeno', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        'empunhadura-poderosa': { resumo: 'Arma de uma categoria maior: penalidade de ataque cai para –2' },
        'pequeno-mas-nao-metade': { resumo: 'Pequeno, mas deslocamento 9m; resistência a medo +5 contra criaturas maiores; +2 em Intimidação', efeitos: [tam('Pequeno'), per('intimidacao', 2), { t: 'resistContra', contra: 'medo de criaturas maiores', v: 5 }] },
        roedor: { resumo: 'Mordida 1d6, x2, corte; 1 PM para ataque extra; crítico avaria a armadura', efeitos: [arma('Mordida', '1d6', 'corte')] },
        'sentidos-murideos': { resumo: 'Faro e visão na penumbra', efeitos: [faro, penumbra] },
      },
    },
    ogro: {
      atributos: 'For +3, Con +2, Int –1, Car –1', efeitos: atrs('For +3, Con +2, Int –1, Car –1'), tamanho: 'Grande', deslocamento: 9, tipo: 'humanoide (gigante)',
      habilidades: {
        'quanto-maior-o-tamanho': { resumo: 'Humanoide (gigante), Grande; visão na penumbra', efeitos: [tipo('humanoide (gigante)'), tam('Grande'), penumbra] },
        'maior-a-porrada': { resumo: 'Ao acertar corpo a corpo, 1 PM: +1d8 de dano' },
        'camada-de-ingenuidade': { resumo: '–5 em Intuição e Vontade', efeitos: [per('intuicao', -5), per('vontade', -5)] },
      },
    },
    orc: {
      atributos: 'For +2, Con +1, Int –1', efeitos: atrs('For +2, Con +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        feroz: { resumo: '+2 no dano com armas corpo a corpo e de arremesso (+4 até o fim do próximo turno ao sofrer dano)', efeitos: [{ t: 'danoCorpo', v: 2 }, { t: 'armaCond', alvo: 'arremesso', dano: 2 }] },
        'habitante-das-cavernas': { resumo: 'Visão no escuro; +2 em Percepção e Sobrevivência no subterrâneo; sensibilidade a luz', efeitos: [escuro, nota('Sensibilidade a luz')] },
        'vigor-brutal': { resumo: '+2 em Fortitude; soma For nos PV', efeitos: [per('fortitude', 2), { t: 'pvAtr', a: 'for' }] },
      },
    },
    pteros: {
      atributos: 'Sab +2, Des +1, Int –1', efeitos: atrs('Sab +2, Des +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        'ligacao-natural': { resumo: 'Ligação mental com uma criatura inteligente: comunicação e localização' },
        'maos-rudimentares': { resumo: 'Só empunha itens mágicos ou adaptados (1 dia, 50% do preço); itens iniciais já adaptados' },
        'pes-rapinantes': { resumo: 'Duas garras 1d6, x2, corte; 1 PM para ataque extra ao agredir', efeitos: [arma('Garras (pés)', '1d6', 'corte')] },
        'senhor-dos-ceus': { resumo: 'Paira a 1,5m com 9m; sem armadura pesada, 1 PM/rodada: voo 12m' },
        'sentidos-rapinantes': { resumo: 'Visão na penumbra; +2 em Percepção e Sobrevivência', efeitos: [penumbra, per('percepcao', 2), per('sobrevivencia', 2)] },
      },
    },
    soterrado: {
      atributos: '+1 em três atributos (exceto Con), Con –1', efeitos: [at('con', -1)], tamanho: 'Médio', deslocamento: 9, tipo: 'morto-vivo', contaComo: ['osteon'],
      escolhas: [escAtr(3, { excluir: ['con'], rotulo: '+1 em três atributos diferentes (exceto Constituição)' })],
      habilidades: {
        'abraco-gelido': { resumo: '+2 em testes para agarrar; ataques desarmados e naturais causam +2 de frio' },
        'esquife-de-gelo': { resumo: 'Redução de corte e perfuração 5 e de frio 10; +1 de dano por dado de fogo sofrido', efeitos: [rd(5, 'corte'), rd(5, 'perfuração'), rd(10, 'frio')] },
        'natureza-esqueletica': lb.osteon.habilidades['natureza-esqueletica'],
        'preco-da-nao-vida': lb.osteon.habilidades['preco-da-nao-vida'],
      },
    },
    tabrachi: {
      atributos: 'Con +2, For +1, Car –1', efeitos: atrs('Con +2, For +1, Car –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        batraquio: { resumo: 'Visão na penumbra; natação igual ao deslocamento terrestre', efeitos: [penumbra, desl('natacao', 9)] },
        linguarudo: { resumo: 'Língua 1d4, x2, impacto, alcance 3m, versátil (+2 desarmar e derrubar); 1 PM para ataque extra', efeitos: [arma('Língua', '1d4', 'impacto')] },
        saltador: { resumo: '+10 em Atletismo para saltar' },
      },
    },
    tengu: {
      atributos: 'Des +2, Int +1', efeitos: atrs('Des +2, Int +1'), tamanho: 'Médio', deslocamento: 9, tipo: 'espírito',
      habilidades: {
        'asas-desorientadoras': { resumo: 'Sem voar: benefícios de Finta Aprimorada (se já tiver, +5 em Enganação para fintar)' },
        'caminhante-do-ceu': { resumo: 'Paira a 1,5m com 9m; 1 PM/rodada: voo 12m' },
        'espirito-corvino': { resumo: 'Tipo espírito; visão no escuro; +2 em Percepção', efeitos: [tipo('espírito'), escuro, per('percepcao', 2)] },
      },
    },
    'trog-anao': {
      atributos: 'Con +2, For +1, Des –1, Int –1', efeitos: atrs('Con +2, For +1, Des –1, Int –1'), tamanho: 'Médio', deslocamento: 6, tipo: 'monstro', contaComo: ['trog'],
      habilidades: trogComum({
        'quase-anao': { resumo: 'Tipo monstro; visão no escuro; +1 PV por nível; deslocamento 6m sem redução por armadura ou carga', efeitos: [tipo('monstro'), escuro, { t: 'pvNivel', v: 1 }].concat(seisSemReducao) },
      }),
    },
    velocis: {
      atributos: 'Des +2, Sab +1, Int –1', efeitos: atrs('Des +2, Sab +1, Int –1'), tamanho: 'Médio', deslocamento: 12, tipo: 'humanoide',
      habilidades: {
        'atraves-de-espinheiros': { resumo: 'Redução de corte e perfuração 2; terreno difícil natural não reduz o deslocamento', efeitos: [rd(2, 'corte'), rd(2, 'perfuração')] },
        'sentidos-selvagens': sentidosSelvagens,
        'velocista-da-planicie': { resumo: 'Deslocamento 12m; Des em Atletismo; dois dados para correr ou saltar', efeitos: [{ t: 'deslocBase', v: 12 }, atrPer('atletismo', 'des')] },
      },
    },
    voracis: {
      atributos: 'Des +2, Con +1, Int –1', efeitos: atrs('Des +2, Con +1, Int –1'), tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide',
      habilidades: {
        garras: { resumo: 'Duas garras 1d6, x2, corte; 1 PM para ataque extra ao agredir', efeitos: [arma('Garras', '1d6', 'corte')] },
        'rainha-da-selva': { resumo: 'Escalada 9m; +2 em Atletismo; +1 PV por nível ao descansar', efeitos: [desl('escalada', 9), per('atletismo', 2)] },
        'sentidos-selvagens': sentidosSelvagens,
      },
    },
    yidishan: {
      atributos: '+1 em três atributos (exceto Car), Car –2', efeitos: [at('car', -2)], tamanho: 'Médio', deslocamento: 9, tipo: 'construto',
      escolhas: [escAtr(3, { excluir: ['car'], rotulo: '+1 em três atributos diferentes (exceto Carisma)' })],
      habilidades: {
        'hibrido-mecanico': { resumo: 'Construto; visão no escuro; imune a cansaço, metabolismo e veneno; cura mundana pela metade', efeitos: [tipo('construto'), escuro, imu('cansaço, efeitos metabólicos e veneno')] },
        'natureza-organica': memoriaPostuma('natureza-organica'),
        'pecas-metalicas': { resumo: '+2 na Defesa; penalidade de armadura –2', efeitos: [{ t: 'defesa', v: 2 }, nota('Penalidade de armadura –2 (Peças Metálicas)')] },
      },
    },
  };

  function moreau() {
    const her = (E) => esc(E, 'raca:heranca');
    const H12 = {
      Coruja: ['heranca-da-coruja', 'sab', [escuro, per('percepcao', 2), per('vontade', 2), arma('Garras', '1d6', 'corte')], 'Visão no escuro; +2 em Percepção e Vontade; garras 1d6; magia de adivinhação de 1º círculo (Sab)',
        [{ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['adivinhacao'], atributos: ['sab'], rotulo: 'Sapiência: magia de adivinhação de 1º círculo' }]],
      Hiena: ['heranca-da-hiena', 'sab', [faro, arma('Mordida', '1d6', 'perfuração')], '+2 em dano e resistência contra criaturas maiores; faro; mordida 1d6'],
      Raposa: ['heranca-da-raposa', 'int', [{ t: 'deslocBase', v: 12 }, penumbra, faro], 'Deslocamento 12m; visão na penumbra; +2 em duas perícias de Int ou Car; faro',
        [{ id: 'pericias', tipo: 'pericias', quantidade: 2, bonus: 2, lista: periciasInt.concat(periciasCar), rotulo: 'Esperteza Vulpina: +2 em duas perícias' }]],
      Serpente: ['heranca-da-serpente', 'int', [desl('escalada', 6), per('furtividade', 2), escuro, per('diplomacia', 2)], 'Escalada 6m; +2 em Furtividade; +2 para agarrar e no dano contra agarrados; visão no escuro; +2 em Diplomacia e na CD de efeitos mentais'],
      Búfalo: ['heranca-do-bufalo', 'for', [arma('Chifres', '1d6', 'perfuração'), faro, atrPer('intimidacao', 'for')], 'Chifres 1d6; faro; +2 em investidas e para empurrar; For em Intimidação'],
      Coelho: ['heranca-do-coelho', 'des', [{ t: 'deslocBase', v: 12 }, penumbra, per('percepcao', 2), per('reflexos', 2)], 'Deslocamento 12m; Pé de Coelho; visão na penumbra; +2 em Percepção e Reflexos'],
      Crocodilo: ['heranca-do-crocodilo', 'con', [arma('Mordida', '1d6', 'perfuração'), desl('natacao', 6), { t: 'defesa', v: 1 }, per('furtividade', 2)], 'Mordida 1d6 (+2 para agarrar); natação 6m; +1 na Defesa e +2 em Furtividade; 1 PM: ação de movimento extra 1×/cena'],
      Gato: ['heranca-do-gato', 'car', [{ t: 'somaAtrPericia', p: 'acrobacia', a: 'car' }, arma('Garras', '1d6', 'corte'), penumbra, per('furtividade', 2), per('percepcao', 2)], 'Car em Acrobacia e para estabilizar; queda –3d6; garras 1d6; visão na penumbra; +2 em Furtividade e Percepção'],
      Leão: ['heranca-do-leao', 'for', [arma('Mordida', '1d8', 'perfuração'), penumbra, per('intimidacao', 2), per('percepcao', 2)], 'Mordida 1d8; rugido (movimento + 1 PM); visão na penumbra; +2 em Intimidação e Percepção'],
      Lobo: ['heranca-do-lobo', 'car', [faro, arma('Mordida', '1d6', 'perfuração')], 'Faro; mordida 1d6; +2 no dano e na margem de ameaça contra flanqueados'],
      Morcego: ['heranca-do-morcego', 'des', [escuro, per('furtividade', 2), per('percepcao', 2)], 'Paira a 1,5m com 9m (1 PM/rodada: voo 12m sem armadura pesada); visão no escuro; +2 em Furtividade e Percepção; ecolocalização'],
      Urso: ['heranca-do-urso', 'con', [tam('Grande'), atrPer('intimidacao', 'con'), faro, arma('Mordida', '1d8', 'perfuração')], 'Grande; Con em Intimidação; faro; mordida 1d8'],
    };
    const habilidades = {
      heranca: { resumo: 'Escolha uma herança animal; conta como humano', escolhas: [opcao('heranca', 'Herança', Object.keys(H12))] },
    };
    for (const [nome, [hid, a, efs, resumo, extras]] of Object.entries(H12)) {
      const ok = (E) => esc(E, 'raca.heranca:heranca') === nome || her(E) === nome;
      habilidades[hid] = {
        aplica: (n, E) => ok(E),
        resumo: `${a.charAt(0).toUpperCase() + a.slice(1)} +1 e +1 em dois atributos. ${resumo}`,
        escolhas: (n, E) => (ok(E) ? [{ id: 'atributos', tipo: 'atributos', quantidade: 2, valor: 1, rotulo: '+1 em dois atributos (herança)' }].concat(extras || []) : []),
        efeitos: (n, E) => (ok(E) ? [at(a, 1)].concat(efs, hid === 'heranca-da-raposa' ? comBonus(E, 'raca.heranca-da-raposa:pericias', 2).slice(0, 2) : []) : []),
      };
    }
    return {
      atributos: '+1 no atributo da herança e +1 em dois atributos', tamanho: 'Médio', deslocamento: 9, tipo: 'humanoide', contaComo: ['humano'],
      habilidades,
    };
  }

  Object.assign((M.racas = M.racas || {}), lb, herois, ameacas);

  // ---------------------------------------------------------------- Poderes de raça (Heróis pp. 84–91) e opções raciais
  Object.assign((M.poderes = M.poderes || {}), {
    'arma-amada': { parametro: { tipo: 'arma', rotulo: 'Arma amada' }, resumo: 'Com a arma escolhida: +2 no dano e +5 para resistir a desarmar e quebrar' },
    'arquearia-elfica': { resumo: 'Arcos são armas simples; +2 no dano com arcos', efeitos: ['arco-curto', 'arco-longo', 'arco-montado', 'arco-de-guerra'].map((v) => ({ t: 'proficiencia', v })) },
    // conferir: o poder não diz o atributo-chave; Sab, como Amiga das Plantas
    'arsenal-de-lisandra': { resumo: 'Lança Armamento da Natureza; Armadura de Allihanna dá +1 na Defesa por patamar', efeitos: [mag('armamento-da-natureza', 'sab')] },
    'asas-de-aco': { resumo: '+2 na Defesa; asas 2d4, x2, impacto; 1 PM para ataque extra ao agredir', efeitos: [{ t: 'defesa', v: 2 }, arma('Asas', '2d4', 'impacto')] },
    'atracao-pela-polvora': { resumo: '+1 no ataque e +2 no dano com armas de fogo; bombas +1 por dado', efeitos: [{ t: 'armaCond', alvo: 'fogo', ataque: 1, dano: 2 }] },
    'canto-da-sereia': { resumo: '+2 em Atuação; magias de encantamento com alcance maior e CD +2', efeitos: [per('atuacao', 2)] },
    'chassi-gracioso': { resumo: '+2 em Diplomacia; sem a penalidade de armadura do Chassi', efeitos: [per('diplomacia', 2)] },
    citadino: { resumo: '+2 em perícias de Carisma (exceto Adestramento)', efeitos: periciasCar.filter((p) => p !== 'adestramento').map((p) => per(p, 2)) },
    'conforto-do-aco': { resumo: 'Sem penalidade de armadura (escudo ainda penaliza); +2 na Defesa com armadura pesada', efeitos: [{ t: 'defesa', v: 2, soPesada: true }] },
    'coracao-de-pedra': { resumo: '+1 PV por nível; imune a petrificação', efeitos: [{ t: 'pvNivel', v: 1 }, imu('petrificação')] },
    // o bônus racial vai de +2 para +5: +3 sobre a Luz Sagrada / Sombras Profanas
    'crianca-da-luz': { resumo: 'Diplomacia e Intuição raciais +5; redução de eletricidade e frio 5', efeitos: [per('diplomacia', 3), per('intuicao', 3), rd(5, 'eletricidade'), rd(5, 'frio')] },
    'crianca-das-trevas': { resumo: 'Enganação e Furtividade raciais +5; redução de fogo e trevas 5', efeitos: [per('enganacao', 3), per('furtividade', 3), rd(5, 'fogo'), rd(5, 'trevas')] },
    'devocao-iluminada': { resumo: '+2 em Vontade; perde a sensibilidade a luz racial; não fica ofuscado', efeitos: [per('vontade', 2)] },
    'dupla-prontidao': { resumo: '+2 em Percepção; nunca desprevenido; não pode ser flanqueado', efeitos: [per('percepcao', 2)] },
    'duro-como-aco': { resumo: 'Com armadura pesada, soma Con (e não Des) na Defesa', efeitos: [{ t: 'defesaAtrPesada', a: 'con', soPesada: true }] },
    'esgrima-elfica': { resumo: '+1 no ataque com espadas; espadas são armas ágeis' },
    'estirpe-arcana': { resumo: (n) => `+2 PM por patamar (+${2 * patamar(n)}); +2 em Misticismo`, efeitos: (n) => [{ t: 'pm', v: 2 * patamar(n) }, per('misticismo', 2)] },
    'falatorio-criativo': { parametro: { tipo: 'pericia', rotulo: 'Perícia de Carisma', lista: periciasCar }, resumo: 'Int como atributo-chave de uma perícia de Carisma' },
    'faro-aprimorado': { resumo: '+2 em Intuição, Investigação e Percepção; faro detecta e rastreia', efeitos: [per('intuicao', 2), per('investigacao', 2), per('percepcao', 2)] },
    'fragrancia-de-rosas': { resumo: '+2 em Diplomacia; padrão + 2 PM: pasma 1 rodada (Fort CD Car)', efeitos: [per('diplomacia', 2)] },
    'heranca-erudita': { parametro: { tipo: 'pericia', rotulo: 'Perícia de Inteligência', lista: periciasInt }, resumo: 'Soma Car numa perícia de Inteligência' },
    'ossos-afiados': { resumo: '+2 em Intimidação; +2 no dano com armas naturais e desarmado', efeitos: [per('intimidacao', 2), { t: 'armaCond', alvo: 'natural', dano: 2 }] },
    'pirata-oceanico': { resumo: 'Mestre do Tridente vale para arpões; +2 no ataque com essas armas, que são ágeis', efeitos: [{ t: 'proficiencia', v: 'arpao' }] },
    'valentia-nata': { resumo: 'Imune a medo; +5 em Iniciativa', efeitos: [imu('medo'), per('iniciativa', 5)] },
    'tradicao-de-ayrelynn': { resumo: 'Proficiência com armas de fogo; Sab no ataque com elas', efeitos: [{ t: 'proficiencia', v: 'fogo' }] },
    'tradicao-perdida': { parametro: { tipo: 'atributo', rotulo: 'Atributo da tradição' }, resumo: 'Soma o atributo escolhido nos PM de uma classe com Magias (até 6, +2 por patamar acima do iniciante)' },
    'vitalidade-das-fadas': { resumo: 'Soma Car nos PV iniciais e em Fortitude; +1 PV por nível a partir do 2º', efeitos: [{ t: 'pvAtr', a: 'car' }, { t: 'somaAtrPericia', p: 'fortitude', a: 'car' }, { t: 'pvNivelSeguinte', v: 1 }] },
    // presentes de duende (Heróis pp. 9–11)
    'afinidade-elemental': { parametro: { tipo: 'opcao', rotulo: 'Elemento', opcoes: ['Água', 'Fogo', 'Vegetação'] }, resumo: 'Água: natação e Criar Elementos/Névoa; fogo: RD fogo 5 e Criar Elementos/Explosão de Chamas; vegetação: terreno natural e Armamento da Natureza/Controlar Plantas (Car)' },
    enfeiticar: { resumo: 'Lança Enfeitiçar com aprimoramentos de arcanista do seu nível (Car)', efeitos: [mag('enfeiticar', 'car')] },
    invisibilidade: { resumo: 'Lança Invisibilidade com aprimoramentos de arcanista do seu nível (Car)', efeitos: [mag('invisibilidade', 'car')] },
    'lingua-da-natureza': { resumo: '+2 em Adestramento e Sobrevivência; fala com animais e plantas', efeitos: [per('adestramento', 2), per('sobrevivencia', 2)] },
    maldicao: { parametro: { tipo: 'opcao', rotulo: 'Maldição', opcoes: ['Apatia Profunda', 'Coração de Geleia', 'Envelhecimento Súbito', 'Loucura do Verão', 'Mil Verrugas', 'Ruína do Corpo'] }, resumo: 'Padrão + 3 PM: amaldiçoa em alcance curto (Fort ou Von, à escolha ao criar)' },
    'visao-feerica': { resumo: 'Visão na penumbra; Visão Mística permanente (vê invisíveis)', efeitos: [penumbra] },
    voo: { resumo: 'Paira a 1,5m com deslocamento +3m; 1 PM/rodada: voo com deslocamento +6m' },
    // maravilhas mecânicas (Ameaças pp. 160–161)
    'caminho-da-perfeicao': { parametro: { tipo: 'pericia', rotulo: 'Perícia treinada' }, resumo: '+2 numa perícia treinada' },
    // bênçãos de Kallyadranoch (Ameaças p. 151)
    'armamento-kallyanach': { parametro: { tipo: 'opcao', rotulo: 'Arma natural', opcoes: ['Cauda (impacto)', 'Chifres (perfuração)', 'Mordida (perfuração)'] }, resumo: 'Arma natural 1d6, x2; 1 PM para ataque extra ao agredir' },
    // RD da Herança Dracônica vai de 5 para 10: +5 no mesmo tipo
    'escamas-elementais': { resumo: '+2 na Defesa; RD da Herança Dracônica 10', efeitos: (n, E) => [{ t: 'defesa', v: 2 }].concat(esc(E, 'raca.heranca-draconica:tipo') ? [rd(5, esc(E, 'raca.heranca-draconica:tipo'))] : []) },
    'pratica-arcana': { resumo: 'Magia arcana de 1º círculo do tipo da Herança Dracônica (Int)' },
    'sentidos-draconicos': { resumo: 'Faro e visão no escuro', efeitos: [faro, escuro] },
    'sopro-de-dragao': { resumo: (n) => `Padrão + 1 PM: cone de 6m, 1d12 do tipo da herança (Ref CD Con); +1 PM por +1d12 (até +${Math.floor((n - 1) / 4)}d12)` },
    // talentos do bando (Ameaças p. 183)
    'ex-familiar': { resumo: '+2 PM e um familiar básico de arcanista', efeitos: [{ t: 'pm', v: 2 }] },
    organizadinhos: { resumo: 'Des no limite de carga; +1 item vestido', efeitos: [{ t: 'cargaAtr', a: 'des' }, { t: 'vestidos', v: 1 }] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
