/* Junta o texto dos livros (gerado.js) com a mecânica (mec-*.js) em T20.dados. */
(function (raiz) {
  const T = raiz.T20;
  const ger = T.gerado;
  const mec = T.mec || {};
  const problemas = [];

  const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const slug = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const listaNomes = (txt) => (Array.isArray(txt) ? txt : String(txt || '').split(',')).map((x) => slug(x.trim())).filter(Boolean);
  const porId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const lista = (x) => (Array.isArray(x) ? x : []);
  const ehLista = Array.isArray;

  // ---- livros ----
  const LIVROS = {
    lb: { sigla: 'LB', nome: 'Tormenta20 — Jogo do Ano' },
    herois: { sigla: 'Heróis', nome: 'Heróis de Arton' },
    deuses: { sigla: 'Deuses', nome: 'Deuses de Arton' },
    ameacas: { sigla: 'Ameaças', nome: 'Ameaças de Arton' },
    atlas: { sigla: 'Atlas', nome: 'Atlas de Arton' },
    cdr: { sigla: 'CdR', nome: 'Coração de Rubi' },
    skyfall: { sigla: 'Skyfall', nome: 'Skyfall RPG: O Mundo das Quedas' },
    // os 60 deuses menores do Guia (texto lido do documento do usuário "Deusas de Skyfall × Deuses de Tormenta20"); livro que se liga no Início
    guia: { sigla: 'Guia', nome: 'Guia de Deuses Menores' },
    // classes da revista Dragão Brasil, com o texto do Tormenta Collab Wiki (a página não diz a edição nem a página)
    db: { sigla: 'DB', nome: 'Dragão Brasil (Tormenta Collab Wiki)' },
  };
  const sigla = (f) => (LIVROS[f] || { sigla: f || 'LB' }).sigla;
  // a página do wiki de onde veio o texto do Samurai (a única classe 'db' por enquanto)
  const DB_URL = 'https://tormenta-collab.fandom.com/pt-br/wiki/Samurai_(Drag%C3%A3o_Brasil)';

  // ---- Skyfall: página HTML com âncoras por título (rickpigeon.github.io/skyfallpdf) ----
  const SKYFALL_URL = 'https://rickpigeon.github.io/skyfallpdf/';
  const ANCORAS_SKYFALL = new Set(('topo sumario creditos introducao sete-verdades skyfall-e-t20 capitulo-1-construcao-de-personagem passo-a-passo legados-e-maldicoes idiomas melancolia-e-catarse tensionar-a-melancolia pontos-de-catarse a-sombra pontos-de-sombra consumindo-sua-sombra corredor-da-morte dons-e-poderes magias-de-legado-e-maldicao bonus-de-atributo-tipo-tamanho-e-deslocamento habilidades-e-poderes-magicos legados anuro draco elfe gnomo humani duas-melancolias humani-maresia humani-mortalha kishin sanguirs tora urodelos walshie tatsunokos maldicoes aetherideo gorgon sombrio trilhas escolhendo-novas-trilhas agente-de-organizacao-secreta artesao-de-guilda talento-prestigiado assassino comandante devoto-verdadeiro elementalista guerreiro-koi herdeiro-ancestral linhagens-de-feiticeiros-adicionais magitecnico prototipos malandro mestre-das-armas maestria-belica mestre-das-feras necromante pactuado favores-de-pactuado protetor-selvagem pugilista deusas a-arquiteta a-caridade a-furia a-mare a-morte a-ordem a-sorte a-terra a-vida o-monitor poderes-concedidos capitulo-2-equipamento riqueza-e-moedas armas materiais-especiais aco-indigo estofamento ferro-varmahniano nacar magmatita ossada-de-sauros capitulo-3-aposentadoria beneficios-de-aposentadoria lista-de-beneficios-de-aposentadoria').split(' '));
  // ids do app que diferem da âncora da página
  const ALIAS_SKYFALL = { sanguir: 'sanguirs', urodelo: 'urodelos', tatsunoko: 'tatsunokos', 'necromante-skyfall': 'necromante' };
  /** Link para a página do Skyfall: a âncora do título quando existe, senão a da página do livro. */
  function skyfallUrl(id, pagina) {
    const a = ALIAS_SKYFALL[id] || id;
    if (a && ANCORAS_SKYFALL.has(a)) return SKYFALL_URL + '#' + a;
    if (pagina) return SKYFALL_URL + '#pag-' + pagina;
    return SKYFALL_URL;
  }

  // ---- perícias ----
  const pericias = lista(ger.pericias);
  const periciasPorId = porId(pericias);
  const checarPericia = (id, onde) => { if (id && typeof id === 'string' && !periciasPorId[String(id).split(':')[0]]) problemas.push(`${onde}: perícia desconhecida "${id}"`); };

  // ---- magias e listas ----
  const magias = porId(lista(ger.magias));
  const listas = ger.listas || {};

  // ---- equipamento ----
  const propsArma = { ...(mec.armas || {}), ...(mec.armasSkyfall || {}) };
  const armas = lista(ger.armas).map((a) => {
    const m = propsArma[a.id] || {};
    const props = ehLista(m) ? m : m.propriedades || [];
    return { ...a, ...(ehLista(m) ? {} : m), propriedades: [...new Set([...props, ...lista(a.habilidades)])], proficiencia: a.proficiencia || a.categoria };
  });
  const armaduras = lista(ger.armaduras).map((a) => ({ ...a, peso: a.peso || (a.categoria === 'pesada' ? 'pesada' : a.categoria === 'leve' ? 'leve' : null), categoria: a.categoria === 'escudo' ? 'escudo' : 'armadura', tipoArmadura: a.categoria }));
  const itens = lista(ger.itens);
  const catalogo = porId([...armas.map((a) => ({ ...a, categoria: 'arma', categoriaArma: a.categoria })), ...armaduras, ...itens]);
  // categoria para as melhorias: arma, armadura, escudo, esotérico, ferramenta ou vestuário
  Object.values(catalogo).forEach((c) => {
    if (c.categoria === 'arma' || c.categoria === 'armadura' || c.categoria === 'escudo') c.catMelhoria = c.categoria;
    else c.catMelhoria = { esotericos: 'esoterico', esoterico: 'esoterico', ferramentas: 'ferramenta', ferramenta: 'ferramenta', vestuario: 'vestuario' }[slug(c.categoria || '')] || null;
  });
  // itens que servem de arma (pé de cabra como clava, tocha, ankh solar...; LB p. 155–160)
  Object.entries(mec.itensArma || {}).forEach(([id, x]) => {
    const c = catalogo[id];
    if (!c) { problemas.push('item como arma sem item: ' + id); return; }
    const base = x.comoArma ? catalogo[x.comoArma] : null;
    if (x.comoArma && !base) problemas.push(`item ${id}: arma "${x.comoArma}" desconhecida`);
    const a = base ? { ...base } : x.arma ? { ...x.arma, propriedades: x.arma.propriedades || [], proficiencia: x.arma.categoria || 'simples' } : null;
    if (a) c.armaDados = { ...a, id, nome: c.nome, ...(x.arma && x.arma.extra ? { extra: x.arma.extra } : {}) };
  });
  const efeitosItens = mec.efeitosItens || {};
  Object.keys(efeitosItens).forEach((k) => { if (!catalogo[k]) problemas.push('efeito de item sem item: ' + k); });

  const melhorias = [...lista(ger.melhorias), ...lista(ger.materiais).map((x) => ({ ...x, material: true })), ...lista(ger.encantos).map((x) => ({ ...x, encanto: true }))].map((t) => {
    const m = (t.material ? (mec.materiais || {})[t.id] : t.encanto ? (mec.encantos || {})[t.id] : (mec.melhorias || {})[t.id]) || {};
    return { ...t, ...m, cat: m.cat || lista(t.para), preco: m.preco != null ? m.preco : t.precos || t.preco || null };
  });
  const melhoriasPorId = porId(melhorias);
  const mecMagicos = mec.itensMagicos || {};
  const itensMagicos = lista(ger.itensMagicos).map((t) => {
    const x = { ...t, ...(mecMagicos[t.id] || {}) };
    if (x.base && !catalogo[x.base]) problemas.push(`item mágico ${t.id}: base desconhecida "${x.base}"`);
    return x;
  });
  Object.keys(mecMagicos).forEach((k) => { if (!itensMagicos.find((x) => x.id === k)) problemas.push('mecânica de item mágico sem texto: ' + k); });
  const equipamento = {
    precoMelhorias: mec.precoMelhorias || [0, 300, 3000, 9000, 18000], cdMelhorias: mec.cdMelhorias || null,
    faixaMagico: mec.faixaMagico || {}, precoEncantos: mec.precoEncantos || {}, precoUsoUnico: mec.precoUsoUnico || null,
    equipamentoInicial: mec.equipamentoInicial || null, regras: lista(ger.regrasEquipamento), artefatos: lista(ger.artefatos), regrasItensMagicos: ger.regrasItensMagicos || null,
  };

  // ---- poderes gerais (combate, destino, magia, concedidos, Tormenta, de raça, de grupo, únicos de origem) ----
  const MAGICO = /\.?\s*\*{0,2}\[m[áa]gico\]\*{0,2}\.?/gi;
  const limparPreReq = (s) => (s && typeof s === 'string' ? s.replace(MAGICO, '').replace(/^Pré-requisitos?:\s*/i, '').replace(/\s+$/, '').replace(/\.$/, '') || null : null);
  const REPETIVEL = /pode (escolher|receber) este poder (várias|quantas|outras|mais de uma) vez/i;
  const mecPoderes = { ...(mec.poderesSkyfall || {}), ...(mec.poderes || {}) };
  const comMec = (p, m0, extra) => {
    const m = ehLista(m0) ? { efeitos: m0 } : m0 || {};
    return {
      ...p, ...m, ...extra, preRequisito: limparPreReq(p.preRequisito), magico: !!(p.magico || p.magica || /\[m[áa]gico\]/i.test(p.texto || '')),
      repetivel: p.repetivel || m.repetivel || REPETIVEL.test(p.texto || ''), efeitos: m.efeitos || [], escolhas: m.escolhas || [], parametro: m.parametro || null,
    };
  };
  const poderes = lista(ger.poderes).map((p) => comMec(p, mecPoderes[p.id], {}));
  const poderesPorId = porId(poderes);
  Object.keys(mec.poderes || {}).forEach((k) => { if (!poderesPorId[k]) problemas.push('mecânica de poder sem texto: ' + k); });

  // ---- divindades (deusas do Skyfall incluídas, marcadas) ----
  const divindades = [
    ...lista(ger.divindades).map((d) => ({ ...d, ...((mec.divindades || {})[d.id] || {}), poderes: lista(d.poderes).map((p) => (typeof p === 'string' ? p : p.id)) })),
    ...lista(ger.deusas).map((d) => ({
      ...d, ...((mec.deusas || {})[d.id] || {}), skyfall: true, deusa: true,
      titulo: d.titulo || null, devotos: d.devotos || { qualquer: true }, poderes: lista(d.poderesConcedidos),
      obrigacoes: d.obrigacoes || [lista(d.dogmas).map((x) => (typeof x === 'string' ? x : x.texto)).join(' '), d.expiacao ? 'Expiação: ' + d.expiacao : ''].filter(Boolean).join('\n\n'),
    })),
  ];
  divindades.forEach((d) => d.poderes.forEach((id) => { if (!poderesPorId[id]) problemas.push(`divindade ${d.id}: poder concedido desconhecido "${id}"`); }));
  const divindadesPorId = porId(divindades);
  // mapa da mesa (documento "Deusas de Skyfall × Deuses de Tormenta20"): deuses do Panteão e deuses menores sob cada divindade de Opath.
  // Na deusa: opath = {deuses, menores, comparacao}; no deus: opath = id da deusa.
  const mapaOpath = ger.mapaOpath || {};
  Object.entries(mapaOpath).forEach(([dz, m]) => {
    const deusa = divindadesPorId[dz];
    if (!deusa || !deusa.skyfall) { problemas.push('mapa de Opath: divindade desconhecida ' + dz); return; }
    deusa.opath = { deuses: lista(m.deuses), menores: lista(m.menores), comparacao: m.comparacao || null };
    [...lista(m.deuses), ...lista(m.menores)].forEach((g) => {
      const x = divindadesPorId[g];
      if (!x) problemas.push(`mapa de Opath (${dz}): deus desconhecido "${g}"`);
      else if (x.skyfall) problemas.push(`mapa de Opath (${dz}): "${g}" é deusa do Skyfall`);
      else x.opath = dz;
    });
  });
  divindades.filter((x) => !x.skyfall && !x.opath).forEach((x) => problemas.push('mapa de Opath: deus fora do mapa ' + x.id));

  // ---- raças e legados (Skyfall) ----
  const mecRacas = mec.racas || {};
  const montarRaca = (t, m, extra) => {
    if (!m) { problemas.push('raça sem mecânica: ' + t.id); m = {}; }
    const habilidades = lista(t.habilidades).map((h) => ({ ...h, ...(((m.habilidades || {})[h.id]) || {}) }));
    Object.keys(m.habilidades || {}).forEach((k) => { if (!lista(t.habilidades).find((h) => h.id === k)) problemas.push(`${t.id}: mecânica de habilidade sem texto "${k}"`); });
    const { habilidades: _h, poderes: _p, ...resto } = m;
    return { ...t, ...resto, ...extra, tamanho: m.tamanho || t.tamanho, deslocamento: m.deslocamento != null ? m.deslocamento : t.deslocamento, atributos: m.atributos || t.atributosTexto, efeitos: m.efeitos || [], escolhas: m.escolhas || [], habilidades, poderesTexto: lista(t.poderes) };
  };
  const racasLivros = lista(ger.racas).map((t) => montarRaca(t, mecRacas[t.id]));
  const mecLegados = mec.legados || {};
  const legados = lista(ger.legados).map((t) => montarRaca(t, mecLegados[t.id], { fonte: 'skyfall', skyfall: true, legado: true }));
  const racas = [...racasLivros, ...legados];
  const racasPorId = porId(racas);
  const mecMaldicoes = mec.maldicoes || {};
  // as do livro primeiro; as da mesa (mesa: true, dados/fonte/skyfall-mesa.texto.json) depois
  const maldicoes = lista(ger.maldicoes).map((t) => montarRaca(t, mecMaldicoes[t.id] || {}, { fonte: 'skyfall', skyfall: true, maldicao: true }))
    .sort((x, y) => (x.mesa ? 1 : 0) - (y.mesa ? 1 : 0));
  const maldicoesPorId = porId(maldicoes);

  // poderes de legados e maldições (Skyfall): mecânica em mec.poderesSkyfall (mapa único)
  const poderesSkyfall = [];
  [...legados, ...maldicoes].forEach((r) => r.poderesTexto.forEach((p) => {
    poderesSkyfall.push(comMec(p, (mec.poderesSkyfall || {})[p.id], { grupo: r.legado ? 'legado' : 'maldicao', de: r.id, fonte: 'skyfall', livro: 'skyfall', ...(r.mesa ? { mesa: true } : {}) }));
  }));
  const poderesSkyfallPorId = porId(poderesSkyfall);

  // ---- classes (LB, variantes e Treinador de Heróis, Frade de Deuses) ----
  const mecClasses = mec.classes || {};
  const mecPC = mec.poderesClasse || {};
  const poderesClasseExtra = lista(ger.poderesClasse);
  const classes = lista(ger.classes).map((t) => {
    const m = mecClasses[t.id];
    if (!m) { problemas.push('classe sem mecânica: ' + t.id); return null; }
    const base = t.varianteDe ? lista(ger.classes).find((x) => x.id === t.varianteDe) : null;
    const mBase = t.varianteDe ? mecClasses[t.varianteDe] : null;
    const textoHab = (hid) => lista(t.habilidades).find((x) => x.id === hid) || (base && lista(base.habilidades).find((x) => x.id === hid));
    const habilidades = Object.entries(m.habilidades || {}).map(([hid, hm]) => {
      const h = textoHab(hid);
      if (!h) problemas.push(`classe ${t.id}: habilidade sem texto "${hid}"`);
      return { ...(h || { id: hid, nome: hid }), ...hm, id: hid };
    }).sort((a, b) => a.desde - b.desde);
    lista(t.habilidades).forEach((h) => { if (!(m.habilidades || {})[h.id]) problemas.push(`classe ${t.id}: habilidade sem progressão "${h.id}"`); });
    // poderes: os da página da classe, os de outros livros e, nas variantes, os da classe base (Heróis p. 22)
    const brutos = [...lista(t.poderes), ...poderesClasseExtra.filter((p) => p.classe === t.id)];
    const excluidos = new Set(lista(m.poderesExcluidos));
    if (base && m.poderesDaBase !== false) lista(base.poderes).concat(poderesClasseExtra.filter((p) => p.classe === base.id)).forEach((p) => { if (!brutos.find((x) => x.id === p.id) && !excluidos.has(p.id)) brutos.push({ ...p, daBase: base.id }); });
    const mp = { ...((t.varianteDe && mecPC[t.varianteDe]) || {}), ...(mecPC[t.id] || {}) };
    const poderesClasse = brutos.map((p) => comMec(p, mp[p.id], { grupo: 'classe', classe: t.id, fonte: p.fonte || t.fonte, livro: p.fonte || t.fonte }));
    const c = {
      ...(mBase || {}), ...m, id: t.id, nome: t.nome, fonte: t.fonte, pagina: t.pagina, descricao: t.descricao, descricaoCurta: t.descricaoCurta, tabela: t.tabela, quadros: t.quadros,
      varianteDe: t.varianteDe || null, regrasVariante: t.regrasVariante || null, epigrafe: t.epigrafe || null,
      fixas: listaNomes(m.fixas || (mBase || {}).fixas), ou: (m.ou || (mBase || {}).ou || []).map(listaNomes), lista: listaNomes(m.lista || (mBase || {}).lista),
      quantidade: m.quantidade != null ? m.quantidade : (mBase || {}).quantidade || 0,
      proficiencias: m.proficiencias || (mBase || {}).proficiencias || [],
      habilidades, escolhas: m.escolhas || [], efeitos: m.efeitos || [],
      poderesClasse, poderesClassePorId: porId(poderesClasse),
      semArmadura: m.semArmadura != null ? m.semArmadura : lista((mec.equipamentoInicial || {}).semArmadura).includes(t.varianteDe || t.id),
      textoPericias: t.periciasTexto, textoProficiencias: t.proficienciasTexto, textoPV: t.pvTexto, textoPM: t.pmTexto,
    };
    [...c.fixas, ...c.ou.flat(), ...c.lista].forEach((p) => checarPericia(p, 'classe ' + t.id));
    return c;
  }).filter(Boolean);
  Object.keys(mecClasses).forEach((k) => { if (!classes.find((c) => c.id === k)) problemas.push('mecânica de classe sem texto: ' + k); });
  const classesPorId = porId(classes);
  Object.entries(mecPC).forEach(([cid, mp]) => {
    const c = classesPorId[cid];
    if (!c) { problemas.push('poderes de classe para classe desconhecida: ' + cid); return; }
    Object.keys(mp).forEach((pid) => { if (!c.poderesClassePorId[pid]) problemas.push(`poder de classe ${cid}/${pid}: mecânica sem texto`); });
  });

  // ---- origens ----
  const mecOrigens = mec.origens || {};
  const origens = lista(ger.origens).map((t) => {
    const m = mecOrigens[t.id];
    if (!m) problemas.push('origem sem mecânica: ' + t.id);
    const mm = m || { fixo: t.tipo !== 'comum', resumo: '' };
    if (ehLista(mm.efeitos)) mm.efeitos.forEach((e) => { if (e.p) checarPericia(e.p, 'origem ' + t.id); });
    const ben = mm.beneficios || null;
    if (ben) {
      lista(ben.pericias).forEach((p) => { if (p !== 'oficio') checarPericia(p, 'origem ' + t.id); });
      lista(ben.poderes).forEach((p) => { if (typeof p === 'string' && !poderesPorId[p]) problemas.push(`origem ${t.id}: poder desconhecido "${p}"`); });
    }
    lista(mm.poderes).forEach((p) => { if (!poderesPorId[p]) problemas.push(`origem ${t.id}: poder desconhecido "${p}"`); });
    const poderUnico = t.poderUnico || mm.poderUnico ? { ...(t.poderUnico || {}), ...(mm.poderUnico || {}) } : null;
    return { ...t, ...mm, poderUnico, comum: t.tipo === 'comum' && !mm.fixo, efeitos: mm.efeitos || [], escolhas: mm.escolhas || [], itens: mm.itens || [] };
  });
  Object.keys(mecOrigens).forEach((k) => { if (!origens.find((o) => o.id === k)) problemas.push('mecânica de origem sem texto: ' + k); });
  const origensPorId = porId(origens);

  // ---- distinções ----
  const mecDist = mec.distincoes || {};
  const distincoes = lista(ger.distincoes).map((t) => {
    const m = mecDist[t.id] || {};
    const mp = m.poderes || {};
    const pods = lista(t.poderes).map((p) => comMec(p, mp[p.id], { grupo: 'distincao', distincao: t.id, fonte: t.fonte, livro: t.fonte }));
    Object.keys(mp).forEach((k) => { if (!pods.find((p) => p.id === k)) problemas.push(`distinção ${t.id}: mecânica de poder sem texto "${k}"`); });
    return { ...t, ...m, marca: { ...(t.marca || {}), ...(m.marca || {}) }, poderes: pods, poderesPorId: porId(pods) };
  });
  const distincoesPorId = porId(distincoes);

  // ---- trilhas (Skyfall: a partir do 2º nível) ----
  const mecTrilhas = mec.trilhas || {};
  const trilhas = lista(ger.trilhas).map((t) => {
    const m = mecTrilhas[t.id] || {};
    const mp = { ...(m.poderes || {}), ...(m.poderesAvancado || {}) };
    const extra = { grupo: 'trilha', trilha: t.id, fonte: 'skyfall', livro: 'skyfall' };
    const pods = [
      ...lista(t.poderes).map((p) => comMec(p, mp[p.id], extra)),
      ...lista((t.avancado || {}).poderes).map((p) => comMec(p, mp[p.id], { ...extra, avancado: true })),
    ];
    const { poderes: _p, poderesAvancado: _pa, habilidade: _h, avancado: _a, ...resto } = m;
    return {
      ...t, ...resto, skyfall: true, habilidade: { ...(t.habilidade || {}), ...(m.habilidade || {}) }, avancado: { ...(t.avancado || {}), ...(m.avancado || {}), poderes: undefined },
      poderes: pods, poderesPorId: porId(pods),
    };
  });
  const trilhasPorId = porId(trilhas);

  // magias concedidas existem?
  const verMagia = (e, onde) => { if (e && e.t === 'magia' && typeof e.id === 'string' && !magias[e.id]) problemas.push(`${onde}: magia desconhecida "${e.id}"`); };
  racas.forEach((r) => r.habilidades.forEach((h) => (ehLista(h.efeitos) ? h.efeitos : []).forEach((e) => verMagia(e, 'raça ' + r.id))));
  [...poderes, ...poderesSkyfall].forEach((p) => (ehLista(p.efeitos) ? p.efeitos : []).forEach((e) => verMagia(e, 'poder ' + p.id)));
  classes.forEach((c) => c.poderesClasse.forEach((p) => (ehLista(p.efeitos) ? p.efeitos : []).forEach((e) => verMagia(e, 'poder ' + c.id + '/' + p.id))));

  // ---- regras opcionais ----
  const mecCompl = mec.complicacoes || {};
  const opcionais = {
    regras: lista(ger.regrasOpcionais).map((r) => ({ ...r, ...((mec.regrasOpcionais || {})[r.id] || {}) })),
    complicacoes: lista(ger.complicacoes).map((c) => ({ ...c, ...(mecCompl[c.id] || {}), classe: c.tipo === 'classe' ? c.classe : null })),
    complicacoesIdade: lista(ger.complicacoesIdade).map((c) => ({ ...c, idade: true, ...(mecCompl[c.id] || {}) })),
    faixasEtarias: lista(ger.faixasEtarias).map((f) => ({ ...f, ...((mec.faixasEtarias || {})[f.id] || {}) })),
    metodosAtributos: lista(ger.metodosAtributos).map((x) => ({ ...x, ...((mec.metodosAtributos || {})[x.id] || {}) })),
    objetivosHeroicos: lista(ger.objetivosHeroicos).map((x) => ({ ...x, textoConclusao: x.conclusao, textoBeneficio: x.beneficio, textoPenalidade: x.penalidade, ...((mec.objetivosHeroicos || {})[x.id] || {}) })),
    // regra da casa (caixa no bloco dos papéis): o papel do livro troca o bônus por um treinamento, uma perícia
    // (Ofício só por especialidade) ou uma proficiência; os papéis da mesa vêm depois
    papeis: (() => {
      const listaPericias = [...pericias.filter((p) => p.id !== 'oficio').map((p) => p.id), ...lista(mec.oficiosPapel)];
      return [
        ...lista(ger.papeis).map((x) => {
          const m = { ...x, ...((mec.papeis || {})[x.id] || {}) };
          return { ...m, escolhasCasa: [{ id: 'treino', tipo: 'treinamento', listaPericias, rotulo: `${m.nome}: treinamento (regra da casa)` }] };
        }),
        ...lista(mec.papeisMesa),
      ];
    })(),
    longevidade: mec.longevidade || null,
    idadeBasica: mec.idadeBasica || null,
    converter: (mec.metodosAtributos || {}).converter,
    converterNimb: (mec.metodosAtributos || {}).converterNimb,
  };
  opcionais.regrasPorId = porId(opcionais.regras);
  opcionais.complicacoesPorId = porId([...opcionais.complicacoes, ...opcionais.complicacoesIdade]);
  opcionais.faixasPorId = porId(opcionais.faixasEtarias);
  opcionais.metodosPorId = porId(opcionais.metodosAtributos);
  opcionais.objetivosPorId = porId(opcionais.objetivosHeroicos);
  opcionais.papeisPorId = porId(opcionais.papeis);

  // ---- dinheiro inicial (Tabela 3-1, LB p. 140) ----
  const dinheiroPorNivel = mec.dinheiroPorNivel || Object.fromEntries(Object.entries(ger.dinheiroInicial || {}).filter(([, v]) => typeof v === 'number'));

  T.dados = {
    LIVROS, sigla, skyfallUrl, SKYFALL_URL, DB_URL,
    pericias, periciasPorId, magias, listaMagias: lista(ger.magias), listas, regrasMagia: lista(ger.regrasMagia),
    armas, armaduras, itens, catalogo, efeitosItens, melhorias, melhoriasPorId, itensMagicos, itensMagicosPorId: porId(itensMagicos),
    equipamento, kitInicial: mec.kitInicial || [], armadurasIniciais: mec.armadurasIniciais || [],
    dinheiroPorNivel, terrenos: T.mecBase.TERRENOS,
    racas, racasPorId, maldicoes, maldicoesPorId, legados,
    classes, classesPorId, origens, origensPorId,
    poderes, poderesPorId, poderesSkyfall, poderesSkyfallPorId,
    divindades, divindadesPorId,
    distincoes, distincoesPorId, regrasDistincoes: ger.regrasDistincoes || null,
    trilhas, trilhasPorId, linhagensFeiticeiro: mec.linhagensFeiticeiro || {}, linhagensFeiticeiroTexto: lista(ger.linhagensFeiticeiro),
    idiomas: lista(ger.idiomas), aposentadoria: lista(ger.aposentadoria),
    opcionais,
    textos: {
      regrasDevocao: ger.regrasDevocao || {}, regrasMapaOpath: ger.regrasMapaOpath || {}, regraTormenta: ger.regraTormenta || null, regraGrupo: ger.regraGrupo || null, regrasPoderes: ger.regrasPoderes || {},
      regraOrigens: ger.regraOrigens || {}, regrasSkyfall: ger.regrasSkyfall || {}, regraAtributosLegado: ger.regraAtributosLegado || null, regrasClasses: ger.regrasClasses || null,
      regrasPericias: ger.regrasPericias || null, condicoes: lista(ger.condicoes), regrasCondicoes: ger.regrasCondicoes || null,
    },
    formasAtaque: mec.formasAtaque || [], acoesExtras: mec.acoesExtras || [],
    problemas, slug, semAcento,
  };
  if (problemas.length && raiz.console && raiz.document) console.warn('[tormenta-fichas] problemas nos dados:\n' + problemas.join('\n'));
})(typeof window !== 'undefined' ? window : globalThis);
