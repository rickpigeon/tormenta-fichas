/* Mecânica dos itens mágicos (texto em dados/fonte/itens-magicos.texto.json).
   Fontes: LB cap. 8 (p. 333–349), Heróis de Arton cap. 3 (p. 256–277), Deuses de Arton (itens litúrgicos p. 55–59;
   quadros p. 261 e 282), Ameaças de Arton p. 56 e 402–403, Coração de Rubi, Atlas de Arton p. 479.

   Regras que o motor precisa saber (LB p. 333–334):
   - "Bônus por encantos não se acumulam" (p. 334): entre encantos vale o MAIOR valor de cada campo
     (formidável +2 e magnífica +4 dão +4; defensor +2 e guardião +4 dão +4). Melhorias somam com encantos.
   - Bônus de item mundano e de item mágico na mesma característica não se acumulam; vestir mais de 4 itens não dá
     o benefício do 5º (p. 333). Acessórios ocupam 1 espaço; poções e pergaminhos, meio espaço.

   Formato (o mesmo do Ghanor, mecanica.js):
   - M.encantos[id] = { para, arma?, armadura?, efeitos?, efeitosPor?, eso?, pericia?, notas? } — só o que muda número fixo;
     arma = { ataque, dano, margem, mult, extra (dano extra em texto), notas }; armadura = { defesa };
     efeitosPor = { armadura: [...], escudo: [...] } quando o valor muda entre armadura e escudo (Invulnerável, Fortificado);
     eso = { cd } (esotérico). `margemDobra: true` = a margem de ameaça da arma duplica (Ameaçadora; antes dos aumentos).
   - M.itensMagicos[id] = { base?, melhorias?, material?, encantos?, arma?, armadura?, efeitos?, eso?, notas?, uso?, espacos? }.
     base/melhorias/material = ids do equipamento (regra de ids comum). `encantos` lista os encantos do item; a função
     `esp` abaixo já soma os números deles em arma/armadura/efeitos (não reaplique os encantos de novo).
     uso: 'vestido' | 'empunhado' | 'outro' (aproximação pelo tipo de objeto; os acessórios sem efeito fixo também têm entrada).
     Bônus que só valem para devotos, em condições ou ativados ficam em `notas`.
   - M.faixaMagico: categorias menor/médio/maior (preços das tabelas do LB, encantos, CD e PM de fabricação). */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const per = H.per;
  const DIA = 'funciona depois de um dia de uso';

  // ---------------- encantos ----------------
  const E = (M.encantos = M.encantos || {});
  const rdTipo = (...tipos) => tipos.map((tipo) => ({ t: 'rd', v: 10, tipo }));
  Object.assign(E, {
    // armas (LB p. 335–336)
    ameacadora: { para: ['arma'], arma: { margemDobra: true, notas: ['margem de ameaça duplicada (antes de aumentos)'] } },
    congelante: { para: ['arma'], arma: { extra: '1d6 de frio' } },
    corrosiva: { para: ['arma'], arma: { extra: '1d6 de ácido' } },
    defensora: { para: ['arma'], efeitos: [{ t: 'defesa', v: 2 }] },
    dilacerante: { para: ['arma'], arma: { notas: ['+10 de dano em acertos críticos'] } },
    eletrica: { para: ['arma'], arma: { extra: '1d6 de eletricidade' } },
    energetica: { para: ['arma'], arma: { ataque: 4, tipo: 'Essência', notas: ['ignora 20 de redução de dano'] } },
    flamejante: { para: ['arma'], arma: { extra: '1d6 de fogo' } },
    formidavel: { para: ['arma'], arma: { ataque: 2, dano: 2 } },
    magnifica: { para: ['arma'], arma: { ataque: 4, dano: 4 } },
    piedosa: { para: ['arma'], arma: { extra: '1d8 (todo o dano não letal)' } },
    tumular: { para: ['arma'], arma: { extra: '1d8 de trevas' } },
    // armas (Heróis p. 256–257)
    cantante: { para: ['arma'], efeitos: [per('atuacao', 2)], notas: ['só enquanto empunha a arma'] },
    ciclonica: { para: ['arma'], notas: ['+2 em testes contra manobras'] },
    cristalina: { para: ['arma'], arma: { extra: '1d6 de luz' } },
    horrenda: { para: ['arma'], efeitos: [per('intimidacao', 2)], notas: ['habilidades de medo custam –1 PM'] },
    sombria: { para: ['arma'], efeitos: [per('furtividade', 2)], notas: ['só enquanto empunha a arma'] },
    // armaduras e escudos (LB p. 338–339)
    abascanto: { para: ['armadura', 'escudo'], efeitos: [{ t: 'resistContra', contra: 'magia', v: 5 }] },
    abencoado: { para: ['armadura', 'escudo'], efeitos: [{ t: 'rd', v: 10, tipo: 'trevas' }, { t: 'resistContra', contra: 'necromancia', v: 5 }] },
    acrobatico: { para: ['armadura', 'escudo'], efeitos: [per('acrobacia', 5)], notas: ['ignora a penalidade de armadura do item em Acrobacia'] },
    caustica: { para: ['armadura', 'escudo'], efeitos: rdTipo('ácido') },
    defensor: { para: ['armadura', 'escudo'], armadura: { defesa: 2 } },
    escorregadio: { para: ['armadura', 'escudo'], notas: ['+10 em Acrobacia para escapar e em manobras contra agarrar'] },
    esmagador: { para: ['escudo'], arma: { ataque: 2, dano: 2, notas: ['dano do escudo +1 passo'] } },
    fortificado: { para: ['armadura', 'escudo'], efeitosPor: { armadura: [{ t: 'nota', v: '50% de chance de ignorar o dano extra de críticos e ataques furtivos' }], escudo: [{ t: 'nota', v: '25% de chance de ignorar o dano extra de críticos e ataques furtivos' }] } },
    gelido: { para: ['armadura', 'escudo'], efeitos: rdTipo('frio') },
    guardiao: { para: ['armadura', 'escudo'], armadura: { defesa: 4 } },
    incandescente: { para: ['armadura', 'escudo'], efeitos: rdTipo('fogo') },
    invulneravel: { para: ['armadura', 'escudo'], efeitosPor: { armadura: [{ t: 'rd', v: 5 }], escudo: [{ t: 'rd', v: 2 }] } },
    opaco: { para: ['armadura', 'escudo'], efeitos: rdTipo('ácido', 'eletricidade', 'fogo', 'frio') },
    protetor: { para: ['armadura', 'escudo'], efeitos: [{ t: 'resist', v: 2 }] },
    relampejante: { para: ['armadura', 'escudo'], efeitos: rdTipo('eletricidade') },
    sombrio: { para: ['armadura', 'escudo'], efeitos: [per('furtividade', 5)], notas: ['ignora a penalidade de armadura do item em Furtividade'] },
    // armaduras e escudos (Heróis p. 258–259)
    abissal: { para: ['armadura', 'escudo'], efeitos: rdTipo('ácido', 'fogo') },
    ancorada: { para: ['armadura', 'escudo'], notas: ['+5 em Atletismo para escalar'] },
    arboreo: { para: ['armadura', 'escudo'], efeitos: [{ t: 'resistContra', contra: 'magia divina', v: 5 }] },
    astuto: { para: ['armadura', 'escudo'], efeitos: [per('intuicao', 5), per('percepcao', 5)] },
    egide: { para: ['armadura', 'escudo'], notas: ['bônus na Defesa do item +5 contra ataques à distância'] },
    enraizada: { para: ['armadura', 'escudo'], notas: ['+5 para resistir a derrubar e empurrar'] },
    esmerico: { para: ['armadura', 'escudo'], efeitos: [{ t: 'rd', v: 10, tipo: 'ácido' }, { t: 'resistContra', contra: 'veneno', v: 5 }] },
    geomantico: { para: ['armadura', 'escudo'], efeitos: [{ t: 'rd', v: 10, tipo: 'impacto' }], notas: ['fortificação 25%'] },
    pristino: { para: ['armadura', 'escudo'], efeitos: [{ t: 'resistContra', contra: 'necromancia', v: 5 }, { t: 'resistContra', contra: 'veneno', v: 5 }] },
    purificador: { para: ['armadura', 'escudo'], efeitos: [{ t: 'resistContra', contra: 'medo', v: 5 }, { t: 'resistContra', contra: 'efeitos mentais', v: 5 }] },
    resiliente: { para: ['armadura', 'escudo'], efeitos: [{ t: 'resistContra', contra: 'atordoamento, paralisia e petrificação', v: 5 }] },
    // esotéricos (Heróis p. 260–261)
    majestoso: { para: ['esoterico'], eso: { cd: 2 } },
    belico: { para: ['esoterico'], notas: ['magias de dano: +1d10 de essência'] },
    // acessórios (Heróis p. 262)
    ajudante: { para: ['ferramenta'], pericia: 2 },
    autoritario: { para: ['vestuario'], efeitos: [per('intimidacao', 2)], notas: ['+2 na CD dos seus efeitos de medo'] },
    compacto: { para: ['ferramenta', 'vestuario'], espacos: 0 },
    imaculado: { para: ['vestuario'], efeitos: [per('diplomacia', 2)], notas: ['+2 na CD de Aparência Inofensiva, Presença Aristocrática e efeitos similares'] },
    insinuante: { para: ['vestuario'], efeitos: [per('enganacao', 2)], notas: ['+2 na CD dos seus efeitos mentais'] },
  });

  /** Arma/armadura específica: soma os encantos (maior valor de cada campo, LB p. 334) e junta o resto. */
  function esp(base, melhorias, encantos, mais) {
    const arma = {}, armadura = {}, efeitos = [], notas = [], extras = [];
    let tipoItem = null;
    for (const id of encantos) {
      const e = E[id];
      if (!e) continue; // encanto só de texto (ativado ou situacional)
      if (e.arma) {
        for (const k of ['ataque', 'dano', 'margem', 'mult']) if (e.arma[k] != null) arma[k] = Math.max(arma[k] || 0, e.arma[k]);
        if (e.arma.margemDobra) arma.margemDobra = true;
        if (e.arma.tipo) arma.tipo = e.arma.tipo;
        if (e.arma.extra) extras.push(e.arma.extra);
        (e.arma.notas || []).forEach((n) => notas.push(n));
      }
      if (e.armadura) armadura.defesa = Math.max(armadura.defesa || 0, e.armadura.defesa || 0);
      (e.efeitos || []).forEach((x) => efeitos.push(x));
      if (e.efeitosPor) tipoItem = tipoItem || (/^escudo-/.test(base) ? 'escudo' : 'armadura');
      if (e.efeitosPor) (e.efeitosPor[tipoItem] || []).forEach((x) => efeitos.push(x));
      (e.notas || []).forEach((n) => notas.push(n));
    }
    if (extras.length) arma.extra = extras.join(' + ');
    const r = { base, encantos };
    if (melhorias && melhorias.length) r.melhorias = melhorias;
    if (Object.keys(arma).length) r.arma = arma;
    if (Object.keys(armadura).length) r.armadura = armadura;
    const m = mais || {};
    if (m.arma) r.arma = { ...(r.arma || {}), ...m.arma, notas: [...((r.arma || {}).notas || []), ...(m.arma.notas || [])] };
    if (m.material) { r.material = m.material; r.melhorias = [...(r.melhorias || []), 'material-especial']; }
    const ef = [...efeitos, ...(m.efeitos || [])];
    if (ef.length) r.efeitos = ef;
    const nt = [...notas, ...(m.notas || [])];
    if (nt.length) r.notas = nt;
    if (m.eso) r.eso = m.eso;
    if (r.arma && r.arma.notas && !r.arma.notas.length) delete r.arma.notas;
    return r;
  }
  const atr = (a, v, mais) => ({ uso: 'vestido', efeitos: [{ t: 'atr', a, v }], notas: [DIA, ...((mais && mais.notas) || [])], ...(mais && mais.efeitos ? { efeitos: [{ t: 'atr', a, v }, ...mais.efeitos] } : {}) });
  const vest = (efeitos, notas) => ({ uso: 'vestido', ...(efeitos && efeitos.length ? { efeitos } : {}), ...(notas && notas.length ? { notas } : {}) });
  const emp = (efeitos, notas) => ({ uso: 'empunhado', ...(efeitos && efeitos.length ? { efeitos } : {}), ...(notas && notas.length ? { notas } : {}) });
  const nota = (uso, ...notas) => ({ uso, notas });
  const manual = (a) => ({ uso: 'outro', notas: [`lido (uma semana): +1 em ${a} permanente; cada atributo só sobe uma vez com um Manual`] });

  const I = (M.itensMagicos = M.itensMagicos || {});
  Object.assign(I, {
    // ===== LB: armas específicas (p. 336–338) — todas maiores =====
    'arco-do-poder': esp('arco-longo', [], ['formidavel'], { notas: ['não usa flechas: cria projéteis de energia (Flecha-Rede e outras opções no texto)'] }),
    avalanche: esp('machado-de-guerra', [], ['congelante', 'formidavel'], { material: 'gelo-eterno', efeitos: [{ t: 'rd', v: 10, tipo: 'fogo' }] }),
    'azagaia-dos-relampagos': esp('azagaia', [], [], { notas: ['arremessada vira Relâmpago (8d6 de eletricidade em linha)'] }),
    'besta-explosiva': esp('besta-pesada', [], ['formidavel']),
    'cajado-da-destruicao': esp('bordao', [], ['formidavel']),
    'cajado-da-vida': esp('bordao', [], ['formidavel']),
    'cajado-do-poder': esp('bordao', [], ['defensora', 'magnifica']),
    'espada-baronial': esp('espada-longa', [], [], { arma: { ataque: 1, dano: 1, notas: ['+1 a mais para cada: código de conduta, devoto de Khalmyr, treinado em Nobreza (até +4)'] } }),
    'espada-sortuda': esp('espada-curta', [], ['formidavel']),
    'florete-fugaz': esp('florete', [], ['formidavel']),
    'lamina-da-luz': esp('espada-bastarda', [], ['formidavel']),
    'lanca-animalesca': esp('lanca', [], ['formidavel']),
    'lingua-do-deserto': esp('cimitarra', [], ['formidavel']),
    'maca-do-terror': esp('maca', [], ['formidavel']),
    'machado-silvestre': esp('machado-de-batalha', [], ['formidavel']),
    'martelo-de-doherimm': esp('martelo-de-guerra', [], ['formidavel']),
    'punhal-sszzaazita': esp('adaga', [], ['assassina', 'formidavel', 'venenosa']),
    'vingadora-sagrada': esp('espada-longa', [], ['formidavel'], { notas: ['poderes extras nas mãos de um paladino (ver texto)'] }),
    // ===== LB: armaduras e escudos específicos (p. 340) — todos maiores =====
    'armadura-da-luz': esp('armadura-completa', ['banhado-a-ouro', 'reforcada'], ['guardiao', 'zeloso']),
    'baluarte-anao': esp('armadura-completa', ['reforcada'], ['defensor'], { material: 'adamante' }),
    'carapaca-demoniaca': esp('armadura-completa', ['macabro', 'reforcada'], ['guardiao']),
    'cota-elfica': esp('cota-de-malha', [], ['defensor'], { material: 'mitral' }),
    'couraca-do-comando': esp('couraca', ['banhado-a-ouro', 'sob-medida'], ['defensor']),
    'couro-de-monstro': esp('gibao-de-peles', [], ['defensor'], { notas: ['Ataque Poderoso ou investida: +2d6 de dano'] }),
    'loriga-do-centuriao': esp('loriga-segmentada', [], ['defensor']),
    'manto-da-noite': esp('couro-batido', ['ajustada'], ['defensor', 'sombrio']),
    'escudo-de-azgher': esp('escudo-pesado', [], ['guardiao']),
    'escudo-do-conjurador': esp('escudo-leve', [], ['defensor']),
    'escudo-do-eclipse': esp('escudo-pesado', [], ['defensor']),
    'escudo-espinhoso': esp('escudo-pesado', [], ['defensor']),
    'escudo-do-leao': esp('escudo-pesado', [], ['defensor']),
    // ===== Heróis: armas específicas (p. 257–258) =====
    'adaga-da-bruma': esp('adaga', [], ['formidavel']),
    'arco-das-sombras': esp('arco-curto', [], ['sombria']), // o texto diz "arco curto sombrio": encanto de arma Sombria
    'arco-do-crepusculo': esp('arco-longo', [], ['formidavel']),
    'azagaia-fantasma': esp('azagaia', [], ['cacadora']),
    'besta-estelar': esp('besta-leve', ['cravejado-de-gemas'], ['formidavel']),
    'clava-de-lava': esp('clava', ['macica'], ['flamejante', 'formidavel']),
    'espada-da-tempestade': esp('espada-longa', ['precisa'], ['formidavel', 'trovejante']),
    'espada-do-guardiao': esp('espada-longa', [], ['defensora', 'formidavel']),
    'espada-solar': esp('espada-bastarda', [], ['magnifica']),
    'florete-do-vendaval': esp('florete', [], ['formidavel'], { material: 'mitral' }),
    'lanca-da-fenix': esp('lanca', [], ['flamejante', 'magnifica']),
    'machado-da-natureza': esp('machado-de-batalha', ['precisa'], ['formidavel']),
    'machado-do-abismo': esp('machado-de-batalha', ['macabro'], ['formidavel']),
    'machado-do-vulcao': esp('machado-de-guerra', ['macica'], ['flamejante', 'formidavel']),
    'martelo-da-terra': esp('martelo-de-guerra', ['cravejado-de-gemas'], ['formidavel'], { material: 'adamante' }),
    'martelo-do-tita': esp('martelo-de-guerra', [], ['formidavel']),
    'punhal-das-profundezas': esp('adaga', [], ['formidavel']),
    // ===== Heróis: armaduras e escudos específicos (p. 259–260) =====
    'armadura-das-sombras-profundas': esp('cota-de-malha', ['sob-medida'], ['defensor', 'sombrio']),
    'armadura-do-dragao-anciao': esp('armadura-completa', [], ['guardiao', 'invulneravel']),
    'armadura-do-inverno-perene': esp('couraca', [], ['defensor', 'gelido'], { material: 'gelo-eterno' }),
    'cota-da-serpente-marinha': esp('cota-de-malha', ['ajustada'], ['guardiao']),
    'couraca-do-guardiao-celeste': esp('couraca', ['banhado-a-ouro'], ['defensor', 'protetor']),
    'escudo-da-luz-estelar': esp('escudo-leve', [], ['defensor']),
    'escudo-da-ira-vulcanica': esp('escudo-pesado', [], ['guardiao'], { efeitos: [{ t: 'rd', v: 10, tipo: 'fogo' }] }),
    'escudo-da-natureza-viva': esp('escudo-leve', [], ['defensor'], { material: 'madeira-tollon' }),
    'escudo-do-grifo': esp('escudo-pesado', [], ['defensor']),
    'escudo-do-trovao': esp('escudo-pesado', [], ['guardiao'], { material: 'mitral' }),
    // ===== Heróis: esotéricos específicos (p. 262) =====
    'cajado-das-mares': { ...esp('cajado-arcano', [], ['glacial']), uso: 'empunhado', efeitos: [{ t: 'deslocTipo', tipo: 'natacao', v: 9 }], notas: ['se já tem natação, ela aumenta +3m'] },
    'calice-sagrado': nota('empunhado', 'magias divinas custam –2 PM e efeitos variáveis +1 por dado'),
    'relogio-do-arcanista': nota('empunhado', '+4 PM: magia arcana de movimento, padrão ou completa vira ação livre'),
    // conferir: "conta como uma varinha arcana, mas aumenta a CD ... em +4" — lido como +4 no lugar do bônus da varinha
    'varinha-milenar': { base: 'varinha-arcana', uso: 'empunhado', eso: { cd: 4, tipo: 'arcana' }, notas: ['dados de dano das magias arcanas +1 passo; inimigo que passa na resistência: você perde 1 PV por PM gasto'] },

    // ===== LB: acessórios (p. 342–345) =====
    'amuleto-da-robustez': atr('con', 2),
    'anel-da-energia': vest([{ t: 'pm', v: 5 }], [DIA]),
    'anel-da-protecao': vest([{ t: 'defesa', v: 2 }]),
    'anel-da-vitalidade': vest([{ t: 'pv1', v: 10 }], ['+10 PV (soma fixa)', DIA]),
    'anel-do-escudo-mental': vest([{ t: 'imunidade', v: 'magias de adivinhação' }]),
    'botas-velozes': vest([{ t: 'desloc', v: 3 }], ['pode lançar Velocidade (só em si)']),
    'bracadeiras-do-arqueiro': vest([{ t: 'armaCond', alvo: 'disparo', dano: 2 }, { t: 'armaCond', alvo: 'arremesso', dano: 2 }], ['+2 no dano com armas de ataque à distância (cumulativo com outros itens)']),
    // conferir: "cumulativo com outros itens mágicos, mas não com armaduras" — aproximado como "só sem armadura"
    'braceletes-de-bronze': vest([{ t: 'defesa', v: 4, semArmadura: true }], ['não acumula com o bônus de armadura']),
    'braceletes-de-ouro': vest([{ t: 'defesa', v: 8, semArmadura: true }], ['não acumula com o bônus de armadura nem com braceletes de bronze']),
    'brincos-da-sagacidade': atr('int', 1),
    'cinto-da-forca-do-gigante': atr('for', 2),
    'cinto-do-campeao': atr('for', 1, { notas: ['recebe a habilidade Briga; com Torcida, o bônus dela vira +3'] }),
    'colar-guardiao': vest([{ t: 'defesa', v: 5 }]),
    'coroa-majestosa': atr('car', 2),
    'estola-da-serenidade': atr('sab', 2),
    'faixas-do-pugilista': vest([], ['+2 no ataque e no dano desarmado (cumulativo com outros itens)']),
    'luvas-da-delicadeza': atr('des', 1),
    'manoplas-da-forca-do-ogro': atr('for', 1),
    'manto-da-aranha': vest([{ t: 'resistContra', contra: 'veneno', v: 5 }, { t: 'imunidade', v: 'teias mundanas ou mágicas' }], ['deslocamento de escalada igual ao terrestre']),
    'manto-da-resistencia': vest([{ t: 'resist', v: 2 }]),
    'manto-do-fascinio': atr('car', 1),
    'manto-do-morcego': vest([per('furtividade', 5)], ['pode virar morcego (Minúsculo, voo 12m, mordida 1d4)']),
    'manto-elfico': vest([], ['+5 em Furtividade com o capuz cobrindo o rosto']),
    'manual-do-bom-exercicio': manual('Força'),
    'manual-dos-movimentos-precisos': manual('Destreza'),
    'manual-da-saude-corporal': manual('Constituição'),
    'mochila-de-carga': { uso: 'outro', espacos: 0, efeitos: [{ t: 'carga', v: 10 }] },
    'pingente-da-saude': vest([{ t: 'imunidade', v: 'doenças e venenos' }]),
    'pingente-da-sensatez': atr('sab', 1),
    'pulseiras-da-celeridade': atr('des', 2),
    'robe-do-arquimago': vest([], ['conjurador arcano: Defesa +5 + círculo mais alto; resistências + metade desse bônus']),
    'simbolo-abencoado': emp([], ['devoto do deus: magias divinas –1 PM']),
    'tiara-da-sapiencia': atr('int', 2),
    'tomo-da-compreensao': manual('Sabedoria'),
    'tomo-da-lideranca-e-influencia': manual('Carisma'),
    'tomo-dos-grandes-pensamentos': manual('Inteligência'),
    'torque-do-vigor': atr('con', 1),

    // ===== Heróis: acessórios (p. 263–268) =====
    'amuleto-da-visao-eterea': vest([{ t: 'resistContra', contra: 'ilusões', v: 5 }], ['pode lançar Visão Mística']),
    // perícias de Carisma, exceto Intimidação (LB cap. 4): Adestramento, Atuação, Diplomacia, Enganação, Jogatina
    'anel-da-beleza-ilusoria': vest([per('adestramento', 5), per('atuacao', 5), per('diplomacia', 5), per('enganacao', 5), per('jogatina', 5)], ['pode lançar Enfeitiçar']),
    'anel-da-protecao-mental': vest([{ t: 'resistContra', contra: 'efeitos mentais', v: 5 }]),
    'botas-do-andarilho-das-sombras': vest([], ['+5 em Furtividade em ambientes urbanos ou escuros']),
    'bracadeiras-da-forca-do-colosso': atr('for', 4, { notas: ['1/cena, 5 PM: +8 em Força por 1 rodada'] }),
    'bracelete-do-coracao-vivaz': vest([{ t: 'pv1', v: 10 }], ['+10 PV (soma fixa)', DIA, 'ao cair a 0 PV: 2 PM cura 2d8+2']),
    'cinto-da-leveza-graciosa': vest([per('acrobacia', 5)], ['sempre sob o efeito básico de Queda Suave']),
    'cinturao-do-trobo': vest([{ t: 'carga', v: 5 }], ['+5 em Atletismo para erguer peso']),
    'colar-da-perseveranca': vest([per('vontade', 5)], ['+2 em todos os testes estendidos']),
    'colar-das-bolas-de-fogo': vest([{ t: 'rd', v: 10, tipo: 'fogo' }], ['pode lançar Bola de Fogo']),
    'coroa-da-majestade-distorcida': atr('car', 1, { notas: ['pode lançar Comando (ação de movimento, CD +2)'] }),
    'frigideira-do-chef-anao': emp([per('oficio:cozinheiro', 5)]),
    'monoculo-da-franqueza': vest([], ['+10 em Intuição para perceber mentiras']),
    'ocarina-da-melodia-distante': emp([per('atuacao', 2)], ['tocada por bardo: +5 em Atuação e alcance das Músicas +1 passo']),
    'papiro-das-estrelas': nota('outro', '+5 em Sobrevivência para orientar-se e rastrear e em Percepção contra surpresa nos ermos'),
    'mascara-do-predador': vest([], ['+5 em Investigação para procurar e em Sobrevivência para rastrear']),
    'sandalias-de-valkaria': vest([], ['ignora terreno difícil; caminha sobre líquidos']),
    'elixir-da-eternidade': nota('outro', 'até o fim da aventura: resistência a trevas +5, imune a envelhecimento mágico; com a regra opcional de idades, ignora as complicações de idade'),

    // ===== Deuses: itens litúrgicos (p. 55–59). Efeito fixo só da parte que vale para qualquer usuário. =====
    'cilicio-vivo': vest([{ t: 'pvNivel', v: -1 }], ['+1 em todos os testes (devoto de Aharadak: +2; campeão: +1 PM por nível)']),
    'coroa-de-flores': vest([], ['devoto de Allihanna: +1 em Sabedoria (após 1 dia) e +1 por dado em magias de efeito variável']),
    'cajado-das-matas': esp('bordao', [], [], { notas: ['devoto de Allihanna: bordão formidável (+2/+2); campeão: magnífico'] }),
    'tapecaria-da-guerra': emp([per('guerra', 2)], ['ferramenta aprimorada; analisar exige as duas mãos']),
    'machado-da-bravura': esp('machado-de-batalha', ['certeira', 'cruel'], [], { notas: ['devoto de Arsenal: também formidável; investida dá 1 PM temporário'] }),
    'alfange-dourado': esp('alfange', ['macica'], [], { arma: { ataque: -2, danoBase: '2d6', notas: ['devoto de Azgher: sacrificar ouro tira a penalidade e dá +2 a +5'] } }),
    'cimitarra-solar': esp('cimitarra', ['pungente'], [], { notas: ['devoto de Azgher: pungente flamejante formidável'] }),
    'adaga-sorrateira': esp('adaga', [], [], { notas: ['devoto de Hyninn: adaga formidável'] }),
    'cubo-armadilha': nota('outro', 'devoto de Hyninn: armadilha de 10d8 em alcance curto'),
    'lanca-da-dominacao': esp('lanca', ['macica'], [], { notas: ['devoto de Kallyadranoch: +1 a +6 em ataque e dano e +1d10 de energia'] }),
    'ossos-draconicos': vest([per('intimidacao', 4), per('diplomacia', -2)], ['devoto de Kallyadranoch: +2 em Força, +2 em Carisma e +2 na CD das habilidades']),
    'espada-monastica': esp('espada-longa', ['certeira'], [], { notas: ['devoto de Khalmyr: versículo + Religião torna a arma melhor até o fim da cena'] }),
    'armadura-do-julgamento': esp('armadura-completa', ['polida', 'reforcada'], [], { notas: ['devoto de Khalmyr: também defensora (+2)'] }),
    'caldeirao-da-vida': nota('outro', 'comida do caldeirão: +2 nas resistências por um dia (devotos de Lena: +10 PV temporários)'),
    'alabarda-da-coragem': esp('alabarda', ['certeira', 'precisa'], [], { notas: ['devoto de Lin-Wu: formidável e +5 em Iniciativa'] }),
    'katana-da-determinacao': esp('katana', ['precisa', 'pungente'], [], { notas: ['devoto de Lin-Wu: formidável'] }),
    'instrumento-da-alegria': emp([per('atuacao', 1)], ['instrumento aprimorado']),
    'veu-diafano': vest([], ['veste de seda aprimorada; devoto de Marah: +1 em Carisma (após 1 dia) e +2 na Defesa']),
    'colar-de-presas': vest([per('intimidacao', 2), per('diplomacia', -2)], ['devoto de Megalokk: +2 no ataque e no dano com armas naturais']),
    'maca-monstruosa': esp('maca', ['atroz'], [], { notas: ['devoto de Megalokk: formidável e dano +2 passos'] }),
    'alguma-coisa-de-nimb': nota('empunhado', 'devoto de Nimb: arma corpo a corpo simples de uma mão formidável veloz'),
    'jarro-das-profundezas': nota('empunhado', 'devoto do Oceano: 1 PM cria 2 litros de água salgada'),
    'tridente-aquoso': esp('tridente', ['pungente'], [], { notas: ['devoto do Oceano: pungente congelante formidável'] }),
    'adaga-ofidica': esp('adaga', ['cruel'], [], { notas: ['veneno reposto a cada golpe'] }),
    'bordao-sabichao': esp('bordao', ['macica'], [], { notas: ['devoto de Tanna-Toh: formidável piedoso'] }), // "cravejado de gemas" aqui é descrição; o texto não chama de melhoria
    'escrivaninha-consagrada': { uso: 'outro', espacos: 2, notas: ['devoto de Tanna-Toh: estudar 1 hora dobra o bônus de treinamento numa perícia'] },
    'vestido-noturno': vest([per('enganacao', 2), per('reflexos', 2)], ['veste de seda aprimorada cravejada de gemas; devoto de Tenebra: 5 PM para invisibilidade']),
    'machado-lamnoriano': esp('machado-de-guerra', ['atroz'], [], { notas: ['devoto de Thwor: formidável; em fúria, dano +1 passo'] }),
    'espada-imaculada': esp('espada-longa', ['precisa'], [], { notas: ['devoto de Thyatis: formidável'] }),
    'pira-postera': nota('outro', 'devoto de Thyatis: +1 em Sabedoria (após 1 dia de posse)'),
    'botas-inquietas': vest([], ['devoto de Valkaria: +1 em Constituição (após 1 dia) e +5 em Fortitude para marcha forçada']),
    'mangual-aventureiro': esp('mangual', ['certeira', 'cruel'], [], { notas: ['devoto de Valkaria: mangual dançarino formidável'] }),
    'argolas-misticas': vest([], ['devoto de Wynna: +2 PM para aprimoramentos ao lançar magia']),
    'varinha-da-generosidade': { base: 'varinha-arcana', melhorias: ['poderoso', 'material-especial'], material: 'madeira-tollon', uso: 'empunhado', notas: ['devoto de Wynna: redução de dano 5'] },

    // ===== Deuses: itens em quadros (p. 261 e 282) =====
    kazidhaan: esp('montante', ['atroz', 'pungente'], ['magnifica', 'profana']),
    'armadura-dos-neladriel': esp('meia-armadura', ['reforcada'], ['guardiao'], { material: 'mitral', notas: ['conta como armadura leve'] }),

    // ===== Ameaças (p. 56, 402–403) =====
    'adaga-da-tormenta': esp('adaga', [], ['formidavel', 'tumular'], { notas: ['+5 contra desarmar'] }),
    'fragmento-de-filacterio': { uso: 'empunhado', efeitos: [{ t: 'pm', v: 20 }], notas: ['conta como costela de lich poderosa', DIA] },
    'grilhao-de-descrenca': esp('armadura-completa', ['reforcada', 'selada'], [], { notas: ['amaldiçoada: não pode ser retirada'] }),
    'pistola-demoniaca': esp('pistola', [], ['ameacadora', 'formidavel', 'profana']),
    // o texto diz também "aumentado" (melhoria de outro livro): fica fora da lista de melhorias
    'uyzrrak-da-ukthra': esp('machado-de-guerra', ['atroz'], ['magnifica'], { material: 'adamante', notas: ['arma aumentada'] }),
    'chifre-de-unicornio': nota('empunhado', 'pode lançar Curar Ferimentos e Purificação'),
    'pilao-conspurcado': nota('empunhado', 'conta como costela de lich; encantamento e necromancia –1 PM e CD +2'),

    // ===== Coração de Rubi =====
    'adaga-do-ultimo-suspiro': esp('adaga', [], ['formidavel', 'assassina', 'sanguinaria']),
    hariken: esp('katana', [], ['formidavel', 'veloz'], { material: 'mitral' }),
    'espada-da-tormenta': esp('espada-bastarda', ['atroz'], ['ameacadora', 'magnifica'], { material: 'materia-vermelha', notas: ['arma aumentada', '+5 contra desarmar'] }),
    'manopla-ana-de-aco-rubi': { base: 'manopla', melhorias: ['material-especial'], material: 'aco-rubi', uso: 'empunhado', notas: ['1 PM: +4 em Força por uma rodada'] },
    'pingente-da-sereia-adormecida': vest([{ t: 'imunidade', v: 'sono' }], ['descanso sempre confortável']),

    // ===== Atlas =====
    'tatuagem-mistica': vest([], ['um benefício por tatuagem: +1 na Defesa, resistência a magia +2 ou uma magia de 1º círculo (Sab); precisa estar visível']),
  });

  // Poções e pergaminhos ocupam meio espaço (LB p. 333) e não são vestidos.
  // <gerado> entradas vazias para os itens sem efeito fixo (o motor quer uma entrada por item) — gerado por _tmp/itens-magicos/gerar-mec.mjs
  const SEM_EFEITO = {
    meioEspaco: [
      'pocao', 'pergaminho', 'pocao-de-abencoar-alimentos-oleo', 'pocao-de-area-escorregadia-granada', 'pocao-de-arma-magica-oleo',
      'pocao-de-compreensao', 'pocao-de-curar-ferimentos-2d8-2-pv', 'pocao-de-disfarce-ilusorio', 'pocao-de-escuridao-oleo',
      'pocao-de-luz-oleo', 'pocao-de-nevoa-granada', 'pocao-de-primor-atletico', 'pocao-de-protecao-divina', 'pocao-de-resistencia-a-energia',
      'pocao-de-sono', 'pocao-de-suporte-ambiental', 'pocao-de-tranca-arcana-oleo', 'pocao-de-visao-mistica', 'pocao-de-vitalidade-fantasma',
      'pocao-de-escudo-da-fe-aprimoramento-para-duracao-cena', 'pocao-de-alterar-tamanho', 'pocao-de-aparencia-perfeita',
      'pocao-de-armamento-da-natureza-oleo', 'pocao-de-bola-de-fogo-granada', 'pocao-de-camuflagem-ilusoria',
      'pocao-de-concentracao-de-combate-aprimoramento-para-duracao-cena', 'pocao-de-curar-ferimentos-4d8-4-pv', 'pocao-de-fisico-divino',
      'pocao-de-mente-divina', 'pocao-de-metamorfose', 'pocao-de-purificacao', 'pocao-de-velocidade', 'pocao-de-vestimenta-da-fe-oleo',
      'pocao-de-voz-divina', 'pocao-de-arma-magica-oleo-aprimoramento-para-bonus-3', 'pocao-de-curar-ferimentos-7d8-7-pv',
      'pocao-de-fisico-divino-aprimoramento-para-tres-atributos', 'pocao-de-invisibilidade-aprimoramento-para-duracao-cena',
      'pocao-de-bola-de-fogo-granada-aprimoramento-para-10d6-de-dano', 'pocao-de-curar-ferimentos-11d8-11-pv',
    ],
    vestido: [
      'anel-da-liberdade', 'anel-da-regeneracao', 'anel-de-invisibilidade', 'anel-de-telecinesia', 'anel-do-sustento', 'anel-refletor',
      'botas-aladas', 'brincos-de-marah', 'chapeu-do-disfarce', 'elmo-do-teletransporte', 'medalhao-de-lena', 'amuleto-do-amparo',
      'anel-da-chama-dancante', 'anel-do-pacto-oneroso', 'braceletes-da-amizade-intensa', 'capa-nebulosa', 'chapeu-dos-truques-infinitos',
      'chapeu-pensador', 'cinto-da-desmaterializacao', 'cinto-da-flecha-veloz', 'cinto-dos-caminhos-cruzados', 'colar-da-furia-monstruosa',
      'colar-do-tirano', 'coroa-da-floresta-sussurrante', 'mascara-da-raposa', 'oculos-da-revelacao', 'olhos-do-corvo',
      'pingente-da-dor-partilhada', 'manoplas-do-mestre-moldador',
    ],
    empunhado: [
      'bola-de-cristal', 'caveira-maldita', 'espelho-da-oposicao', 'espelho-do-aprisionamento', 'estatueta-animista', 'flauta-fantasma',
      'gema-da-luminosidade', 'gema-da-telepatia', 'gema-elemental', 'lanterna-da-revelacao', 'orbe-das-tempestades',
      'ampulheta-da-harmonia-temporal', 'bastao-da-grande-harmonia', 'bastao-do-sonhador', 'caixa-dos-ecos-perdidos', 'calice-das-mares',
      'chave-dos-planos', 'coracao-do-inverno', 'cristal-da-voz-silenciosa', 'cristal-do-tempo-celere', 'espelho-da-verdade',
      'espelho-do-outro-lado', 'gaiola-dos-arcanos', 'gema-da-profanacao', 'gema-da-purificacao', 'gema-da-santificacao',
      'instrumentos-da-celeridade', 'lampada-da-ilusao-impecavel', 'pena-da-criacao', 'armas-de-rhond', 'apito-da-nuvem-de-raisenzan',
    ],
    outro: [
      'bainha-magica', 'corda-da-escalada', 'ferraduras-da-velocidade', 'garrafa-da-fumaca-eterna', 'tapete-voador', 'vassoura-voadora',
      'algibeira-mordedora', 'algibeira-provedora', 'berco-das-fadas', 'corda-da-resignacao', 'elixir-da-mente-dividida', 'pedra-da-passagem',
      'pergaminho-da-verdade-cosmica', 'perola-da-nulificacao-magica', 'saco-dos-ventos-silenciosos', 'tomo-da-tecnica-definitiva',
      'tomo-dos-companheiros', 'coracao-corrompido', 'calices-encantados-de-mulk',
    ],
    vazio: [
      'armaduras-rubras', 'espada-de-tahafett', 'chaethllan', 'pingente-de-cristal-de-gardillon', 'chave-de-wynna', 'carthalkan',
      'tomo-da-travessia', 'avir', 'anel-de-zharifor', 'disco-dos-tres', 'artefato-de-cross', 'anel-da-libertacao', 'furia',
      'espada-de-luz-de-norm', 'machado-zakharin', 'conchas-encantadas-da-patrulha-costeira',
    ], // menções sem regra (Atlas) e itens sem base definida
  };
  SEM_EFEITO.meioEspaco.forEach((id) => { I[id] = I[id] || { uso: 'outro', espacos: 0.5 }; });
  ['vestido', 'empunhado', 'outro'].forEach((uso) => SEM_EFEITO[uso].forEach((id) => { I[id] = I[id] || { uso }; }));
  SEM_EFEITO.vazio.forEach((id) => { I[id] = I[id] || {}; });
  // </gerado>

  // Categorias (LB p. 333–334): encantos por item, CD de fabricação e PM sacrificados. Preços: faixa das tabelas de acessórios
  // do LB (8-13: T$ 3.000–9.000; 8-14: T$ 10.500–25.500; 8-15: T$ 30.000–150.000). Os outros livros têm itens fora dessas faixas
  // (ex.: algibeira mordedora, menor, T$ 1.000; armas litúrgicas "menores" de T$ 22.500–27.000), por isso o preço de cada item vem do texto.
  M.faixaMagico = {
    menor: { nome: 'menor', de: 3000, ate: 9000, encantos: 1, cd: 30, pm: 1 },
    medio: { nome: 'médio', de: 10500, ate: 25500, encantos: 2, cd: 40, pm: 2 },
    maior: { nome: 'maior', de: 30000, ate: null, encantos: 3, cd: 50, pm: 3 },
  };
  // Tabela 8-7 (LB p. 334): preço e CD a mais por número de encantos num item encantado.
  M.precoEncantos = { 1: { preco: 18000, cd: 10 }, 2: { preco: 36000, cd: 15 }, 3: { preco: 72000, cd: 20 } };
  // Poções e pergaminhos (LB p. 333): preço T$ 30 × PM², CD 20 + PM.
  M.precoUsoUnico = (pm) => ({ preco: 30 * Math.max(1, pm) ** 2, cd: 20 + Math.max(1, pm) });
})(typeof window !== 'undefined' ? window : globalThis);
