/*
 * Motor de regras do Tormenta Fichas: recebe o estado das escolhas e devolve a ficha calculada.
 * Segue o Tormenta20 Jogo do Ano (LB) e os suplementos ligados no passo Início (Heróis, Deuses, Ameaças,
 * Atlas, Coração de Rubi e, se marcado, o Skyfall). Páginas nos comentários. É o motor do Ghanor Fichas
 * (que deriva de T20) adaptado: devoção, origens de T20, distinções, trilhas, legados, maldições e regras opcionais.
 */
(function (raiz) {
  const G = raiz.T20;
  const D = () => G.dados;

  const ATRS = ['for', 'des', 'con', 'int', 'sab', 'car'];
  const NOME_ATR = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma' };
  const ABREV = { for: 'For', des: 'Des', con: 'Con', int: 'Int', sab: 'Sab', car: 'Car' };
  // compra por pontos (LB p. 17): custo 1/2/4/7 para 1/2/3/4; –1 devolve 1 ponto
  const CUSTO_PONTOS = { '-1': -1, 0: 0, 1: 1, 2: 2, 3: 4, 4: 7 };
  const PONTOS_TOTAL = 10;
  // Tabela 1-1 (LB p. 17)
  const converterRolagem = (n) => (n <= 7 ? -2 : n <= 9 ? -1 : n <= 11 ? 0 : n <= 13 ? 1 : n <= 15 ? 2 : n <= 17 ? 3 : 4);
  // conversão do método de Nimb (Heróis p. 281): 1–3 = –3, 18–19 = 4, 20 = 5, o resto pela Tabela 1-1
  const converterNimb = (n) => (n <= 3 ? -3 : n >= 20 ? 5 : n >= 18 ? 4 : converterRolagem(n));
  // custo por círculo (Tabela 4-1, LB p. 170)
  const CUSTO_CIRCULO = { 1: 1, 2: 3, 3: 6, 4: 10, 5: 15 };
  const OFICIOS = [
    ['alquimista', 'Alquimista'], ['armeiro', 'Armeiro'], ['artesao', 'Artesão'], ['alfaiate', 'Alfaiate'], ['cozinheiro', 'Cozinheiro'],
    ['escriba', 'Escriba'], ['estalajadeiro', 'Estalajadeiro'], ['fazendeiro', 'Fazendeiro'], ['ferreiro', 'Ferreiro'], ['joalheiro', 'Joalheiro'],
    ['marceneiro', 'Marceneiro'], ['minerador', 'Minerador'], ['pedreiro', 'Pedreiro'], ['pescador', 'Pescador'], ['engenhoqueiro', 'Engenhoqueiro'],
  ];
  const NOME_OFICIO = Object.fromEntries(OFICIOS);
  const PROFICIENCIAS = { marcial: 'Armas marciais', exotica: 'Armas exóticas', fogo: 'Armas de fogo', pesada: 'Armaduras pesadas', escudo: 'Escudos' };
  const ESCOLAS = { abjuracao: 'Abjuração', adivinhacao: 'Adivinhação', convocacao: 'Convocação', encantamento: 'Encantamento', evocacao: 'Evocação', ilusao: 'Ilusão', necromancia: 'Necromancia', transmutacao: 'Transmutação' };
  const TAMANHOS = ['Minúsculo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'];
  const NIVEL_MAX = 20;
  const LIVROS_LIGAVEIS = ['herois', 'deuses', 'ameacas', 'atlas', 'cdr', 'db'];

  const dec = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
  const treinoBonus = (nivel) => (nivel >= 15 ? 6 : nivel >= 7 ? 4 : 2); // Tabela 1-4, LB p. 35
  const sinal = (n) => (n >= 0 ? '+' + n : '–' + Math.abs(n));
  const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x);
  const lista = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
  const milhar = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  /** Rola "NdM", "NdM+K" ou um número. */
  const rolar = (expr) => {
    if (typeof expr === 'number') return expr;
    const m = /^(\d+)d(\d+)\s*([+-]\s*\d+)?$/.exec(String(expr).replace('–', '-').trim());
    if (!m) return Number(expr) || 0;
    let t = 0;
    for (let i = 0; i < Number(m[1]); i++) t += 1 + Math.floor(Math.random() * Number(m[2]));
    return t + (m[3] ? Number(m[3].replace(/\s/g, '')) : 0);
  };
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  // Patamares (LB p. 35)
  const patamar = (n) => (n <= 4 ? 'Iniciante' : n <= 10 ? 'Veterano' : n <= 16 ? 'Campeão' : 'Lenda');
  const patamarIndice = (n) => (n <= 4 ? 1 : n <= 10 ? 2 : n <= 16 ? 3 : 4);
  const chaveVaga = (k) => `nivel.${k}:poder`;
  /** Nome de melhoria, material ou encanto comparável com o texto de um pré-requisito: "banhada em ouro" = "Banhado a ouro". */
  const normTraco = (nome) => D().semAcento(String(nome || '').toLowerCase().replace(/\s*\(.*?\)/g, '')).replace(/[^a-z]+/g, ' ').split(' ')
    .filter((w) => w && !['a', 'o', 'de', 'da', 'do', 'em'].includes(w)).map((w) => w.replace(/s$/, '').replace(/[ao]$/, '')).join(' ');

  // ---------- livros e regras opcionais ligados ----------
  // o Skyfall começa desligado; os outros livros (o Guia de Deuses Menores incluído) começam ligados
// material da mesa para o Skyfall (mesa: true): não está no livro; aparece assim no lugar de "Skyfall p. N"
const LIVRO_MESA = 'Skyfall, regra da mesa';
const livroAtivo = (estado, fonte) => !fonte || fonte === 'lb' || (fonte === 'skyfall' ? !!(estado.fontes || {}).skyfall : (estado.fontes || {})[fonte] !== false);
  const ativo = (estado, x) => !!x && livroAtivo(estado, x.fonte);
  const opcional = (estado, id) => !!(estado.opcionais || {})[id];
  /** Escolha "treinamento" da regra da casa dos papéis: "pericia:<id>", "prof:<proficiência>" ou "arma:<arma exótica>".
   *  Texto sem prefixo conhecido conta como perícia. Devolve [tipo, valor]; valor vazio = falta escolher. */
  const treinamentoDe = (v) => {
    if (typeof v !== 'string' || !v) return [null, ''];
    const m = /^(pericia|prof|arma):(.*)$/.exec(v);
    return m ? [m[1], m[2]] : ['pericia', v];
  };
  const skyfallLigado = (estado) => !!(estado.fontes || {}).skyfall;

  /** Faixa etária (Idades Variadas, Heróis p. 288), ou null quando a regra está desligada. */
  function faixaDe(estado) {
    if (!opcional(estado, 'idades-variadas')) return null;
    const fx = D().opcionais.faixasPorId;
    return fx[(estado.idade || {}).faixa] || fx.jovem || null;
  }
  const nivelDoGrupo = (estado) => Math.max(1, Math.min(NIVEL_MAX, Math.round(Number(estado.nivel) || 1)));
  /** Nível do personagem: o do grupo, mais os níveis da faixa etária (maduro +1, velho +2, ancião +3). */
  const nivelDe = (estado) => { const f = faixaDe(estado); return Math.min(NIVEL_MAX, nivelDoGrupo(estado) + ((f && f.niveisExtras) || 0)); };
  const racaAtiva = (estado) => { const r = D().racasPorId[estado.raca]; return r && ativo(estado, r) ? r : null; };

  // ---------- magias de classe ----------
  /** Regras de magia da classe já com o caminho escolhido (arcanista: bruxo, feiticeiro ou mago; LB p. 37). */
  function magiasDe(classe, E) {
    if (!classe || !classe.magias) return null;
    const m = classe.magias;
    const cam = m.escolha && m.caminhos ? m.caminhos[(E || {})[m.escolha]] : null;
    return cam ? { ...m, ...cam } : m;
  }
  /** Maior círculo de magia que a classe lança no nível n (0 se não lança). magias.circulos = níveis do 2º ao 5º. */
  const circuloNoNivel = (classe, n, E) => { const m = magiasDe(classe, E); return m && n >= 1 ? 1 + m.circulos.filter((k) => k <= n).length : 0; };
  /** Magias conhecidas no nível n de classe: as iniciais, mais uma por nível (todo, par ou ímpar), mais as de círculo novo (mago). */
  function magiasDaClasseNoNivel(classe, n, E) {
    const m = magiasDe(classe, E);
    if (!m || n < 1 || m.aprende === 'nenhuma') return 0;
    let q = m.iniciais;
    if (m.aprende === 'par') q += Math.floor(n / 2);
    else if (m.aprende === 'impar') q += Math.floor((n - 1) / 2);
    else if (typeof m.aprende === 'number') q += Math.floor((n - 1) / m.aprende);
    else q += n - 1;
    if (m.extraPorCirculo) q += m.extraPorCirculo * (circuloNoNivel(classe, n, E) - 1);
    return q;
  }
  /** Chave da escolha das escolas de magia (bardo, druida): uma por classe. */
  const chaveEscolas = (cid, principal) => (cid === principal ? 'classe:escolas' : `classe@${cid}:escolas`);

  /**
   * Classe de cada nível (multiclasse, LB p. 35). O 1º nível é sempre da classe principal (estado.classe);
   * os outros seguem estado.classeNoNivel[k] quando ele aponta outra classe.
   */
  function progressao(estado) {
    const d = D();
    const n = nivelDe(estado);
    const principal = d.classesPorId[estado.classe] ? estado.classe : null;
    const trocas = estado.classeNoNivel || {};
    const porNivel = [null];
    const nivelNaClasse = [0];
    const niveis = {};
    for (let k = 1; k <= n; k++) {
      const t = k > 1 && principal ? trocas[k] : null;
      const c = principal ? (t && d.classesPorId[t] ? t : principal) : null;
      porNivel.push(c);
      if (c) niveis[c] = (niveis[c] || 0) + 1;
      nivelNaClasse.push(c ? niveis[c] : 0);
    }
    const ordem = [...new Set(porNivel.filter(Boolean))];
    const noNivel = (cid, k) => { let t = 0; for (let j = 1; j <= Math.min(k, n); j++) if (porNivel[j] === cid) t++; return t; };
    return { n, principal, porNivel, nivelNaClasse, niveis, ordem, multiclasse: ordem.length > 1, noNivel };
  }
  /** Vagas de poder por nível: do 2º nível na classe daquele nível em diante (LB p. 35). */
  // o vassalo (Heróis p. 42) não tem vaga aberta: os poderes vêm das habilidades
  const vagasDaProgressao = (prog) => { const v = []; for (let k = 2; k <= prog.n; k++) if (prog.nivelNaClasse[k] >= 2 && !(D().classesPorId[prog.porNivel[k]] || {}).semVagaDePoder) v.push(k); return v; };
  const magiasEscolhidasDe = (estado, cid) => (cid === estado.classe ? estado.magias || [] : ((estado.magiasDe || {})[cid] || []));

  function estadoNovo() {
    return {
      versao: 1,
      nivel: 1,
      // livros ligados; o LB é sempre usado. Skyfall começa desligado (marque no passo Início)
      fontes: { herois: true, deuses: true, guia: true, ameacas: true, atlas: true, cdr: true, db: true, skyfall: false },
      opcionais: {},
      atributos: { metodo: 'pontos', base: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 }, rolagens: [], atribuicao: {}, pontosTotal: null, dados: [], distribuicao: {} },
      raca: null, classe: null, origem: null, maldicao: null, divindade: null, fundamentalista: false,
      classeNoNivel: {},
      escolhas: {},
      complicacao: null, complicacoesIdade: [], idade: { faixa: 'jovem' }, objetivo: { id: null, concluido: false }, papeis: [], papeisCasa: false,
      idiomas: '', skyfall: { ps: 5, pc: 0 },
      equipamento: { armaSimples: null, armaMarcial: null, armadura: null, dinheiroInicial: null, origem: {}, compras: [], emUso: {}, extras: [], possuidos: [], vendidos: {} },
      magias: [],
      magiasDe: {},
      ataquesManuais: [],
      ataquesNaFicha: null,
      descricao: { personagem: '', jogador: '', idade: '', aparencia: '', personalidade: '', historico: '', objetivo: '' },
    };
  }
  /** Completa um estado salvo com os campos novos (estados de versões anteriores do app). */
  function normalizarEstado(e) {
    const n = estadoNovo();
    const r = { ...n, ...e };
    r.fontes = { ...n.fontes, ...(e.fontes || {}) };
    r.opcionais = { ...(e.opcionais || {}) };
    r.atributos = { ...n.atributos, ...(e.atributos || {}) };
    r.equipamento = { ...n.equipamento, ...(e.equipamento || {}) };
    r.descricao = { ...n.descricao, ...(e.descricao || {}) };
    r.idade = { ...n.idade, ...(e.idade || {}) };
    r.objetivo = { ...n.objetivo, ...(e.objetivo || {}) };
    r.skyfall = { ...n.skyfall, ...(e.skyfall || {}) };
    r.escolhas = e.escolhas || {};
    // papéis no grupo: a ficha antiga guardava um só (papel: 'id', escolhas 'papel:…'); hoje é uma lista
    // (papeis: [...], escolhas 'papel.<id>:…'), pela regra da mesa de mais de um papel
    r.papeis = [...new Set((Array.isArray(e.papeis) ? e.papeis : []).filter((x) => typeof x === 'string' && x))];
    if (typeof e.papel === 'string' && e.papel) {
      if (!r.papeis.includes(e.papel)) r.papeis.unshift(e.papel);
      const velhas = Object.keys(r.escolhas).filter((k) => k.startsWith('papel:'));
      if (velhas.length) {
        r.escolhas = { ...r.escolhas };
        velhas.forEach((k) => { const nova = 'papel.' + e.papel + k.slice(5); if (r.escolhas[nova] == null) r.escolhas[nova] = r.escolhas[k]; delete r.escolhas[k]; });
      }
    }
    delete r.papel;
    r.papeisCasa = !!e.papeisCasa;
    return r;
  }

  // ---------- atributos (LB p. 17; métodos alternativos, Heróis pp. 280–281) ----------
  const metodoDe = (estado) => {
    const m = (estado.atributos || {}).metodo || 'pontos';
    const alternativo = !['pontos', 'rolagem', 'livre'].includes(m);
    return alternativo && !opcional(estado, 'atributos-variados') ? 'pontos' : m;
  };
  const metodoInfo = (id) => (D().opcionais.metodosPorId || {})[id] || {};
  const ARRANJO_KHALMYR = [3, 3, 2, 1, 0, -1];
  /** Rola os valores de um método: rolagem 4d6 menos o menor; clássica 3d6; épica 3d6 + 6 menos o menor; Nimb 7d20 menos o menor; Valkaria 7d6. */
  function rolarMetodo(metodo) {
    const dado = (lados) => 1 + Math.floor(Math.random() * lados);
    if (metodo === 'valkaria') return Array.from({ length: 7 }, () => dado(6));
    if (metodo === 'nimb') { const v = Array.from({ length: 7 }, () => dado(20)).sort((a, b) => b - a); return v.slice(0, 6); }
    const um = () => {
      const q = metodo === 'rolagem' ? 4 : 3;
      const ds = Array.from({ length: q }, () => dado(6));
      if (metodo === 'epica') ds.push(6);
      ds.sort((a, b) => b - a);
      const manter = metodo === 'classica' ? 3 : 3;
      return ds.slice(0, manter).reduce((s, x) => s + x, 0);
    };
    return Array.from({ length: 6 }, um);
  }
  const ehRolagem = (m) => ['rolagem', 'classica', 'epica', 'nimb'].includes(m);
  function atributosBase(estado) {
    const a = estado.atributos;
    const metodo = metodoDe(estado);
    const base = {};
    if (ehRolagem(metodo)) {
      const conv = metodo === 'nimb' ? converterNimb : converterRolagem;
      ATRS.forEach((k) => { const i = (a.atribuicao || {})[k]; base[k] = i == null || (a.rolagens || [])[i] == null ? 0 : conv(a.rolagens[i]); });
    } else if (metodo === 'khalmyr') {
      ATRS.forEach((k) => { const i = (a.atribuicao || {})[k]; base[k] = i == null ? 0 : ARRANJO_KHALMYR[i]; });
    } else if (metodo === 'valkaria') {
      // atributos começam em 8; cada d6 vai inteiro para um atributo; o total é convertido, no máximo 4 (Heróis p. 280)
      ATRS.forEach((k) => {
        const soma = 8 + Object.entries(a.distribuicao || {}).filter(([, atr]) => atr === k).reduce((s, [i]) => s + ((a.dados || [])[i] || 0), 0);
        base[k] = Math.min(4, converterRolagem(soma));
      });
    } else ATRS.forEach((k) => { base[k] = Number((a.base || {})[k]) || 0; });
    return base;
  }
  const pontosGastos = (base) => ATRS.reduce((s, k) => s + (CUSTO_PONTOS[base[k]] ?? 99), 0);
  const pontosDoMetodo = (estado) => (metodoDe(estado) === 'pontos-variados' ? Number(estado.atributos.pontosTotal) || 15 : PONTOS_TOTAL);

  // ---------- poderes: parâmetro, coleções ----------
  const ch = (prefixo, id) => prefixo + ':' + id;

  /** Efeitos que o parâmetro escolhido de um poder acrescenta (perícia, arma, atributo, magia, opção...). */
  function efeitosDoParametro(p, param) {
    const tipo = p.parametro ? p.parametro.tipo : null;
    const id = p.id;
    if (param == null || param === '' || !tipo) return [];
    if (id === 'treinamento-em-pericia' || (tipo === 'pericia' && p.parametro.treino)) return [{ t: 'treino', p: param, escolhida: true }];
    if (tipo === 'proficiencia' || id === 'proficiencia') return PROFICIENCIAS[param] || D().catalogo[param] ? [{ t: 'proficiencia', v: param }] : [];
    if (id === 'foco-em-arma') return [{ t: 'armaBonus', arma: param, ataque: 2, dano: 0 }];
    if (id === 'especializacao-em-arma') return [{ t: 'armaBonus', arma: param, ataque: 0, dano: 2, especializacao: true }];
    if (id === 'mestre-em-arma') return [{ t: 'armaPasso', arma: param, v: 1 }];
    if (id === 'aumento-de-atributo' || (tipo === 'atributo' && p.parametro.aumento)) return ATRS.includes(param) ? [{ t: 'atr', a: param, v: 1, aumento: true }] : [];
    if (id === 'foco-em-magia') return [{ t: 'custoMagias', v: 1, magia: param, cumulativo: true }];
    if (id === 'especialista-em-escola') return [{ t: 'cdMagiaEscola', escola: param, v: 2 }];
    if (id === 'mestre-em-escola') return [{ t: 'custoMagias', v: 1, escolas: [param] }];
    if (tipo === 'magia' || tipo === 'magiaArcana1' || tipo === 'magiaDivina1') return [{ t: 'magia', id: param, atr: p.parametro.atr || 'chave' }];
    if (tipo === 'periciasClasse' || tipo === 'pericias') return lista(param).filter(Boolean).map((x) => ({ t: 'treino', p: x, escolhida: true }));
    if (tipo === 'opcao') {
      const efs = [...lista((p.parametro.efeitosPorOpcao || {})[param])];
      const mg = (p.parametro.magiaPorOpcao || {})[param];
      if (mg) efs.push(typeof mg === 'string' ? { t: 'magia', id: mg, atr: p.parametro.atributo || 'chave' } : mg);
      return efs;
    }
    if (p.parametro.efeitos) return lista(val(p.parametro.efeitos, param));
    return [];
  }
  const parametroCompleto = (p, param) => {
    if (!p.parametro) return true;
    if (p.parametro.quantidade) return Array.isArray(param) && param.filter(Boolean).length >= p.parametro.quantidade;
    return param != null && param !== '';
  };

  /** O poder de uma escolha: de classe, de distinção, de trilha, do Skyfall ou geral. */
  function resolverPoder(pe) {
    const d = D();
    if (pe.deClasse) { const c = d.classesPorId[pe.deClasse]; return c ? c.poderesClassePorId[pe.id] || null : null; }
    if (pe.colecao === 'distincao') { const x = d.distincoesPorId[pe.de]; return x ? x.poderesPorId[pe.id] || null : null; }
    if (pe.colecao === 'trilha') { const x = d.trilhasPorId[pe.de]; return x ? x.poderesPorId[pe.id] || null : null; }
    if (pe.colecao === 'skyfall') return d.poderesSkyfallPorId[pe.id] || null;
    return d.poderesPorId[pe.id] || d.poderesSkyfallPorId[pe.id] || null;
  }

  // ---------- devoção (LB p. 96; Deuses pp. 11, 24–35) ----------
  // devoções sem um deus único: contam como devoção, sem poder concedido (Devoção Ampla, Deuses p. 11)
  const DEVOCOES_ESPECIAIS = {
    panteao: { id: 'panteao', nome: 'Panteão', classes: ['clerigo', 'frade'], fonte: 'lb', pagina: 57, obrigacoes: 'Não usa armas cortantes nem perfurantes; arma preferida maça; canaliza energia positiva ou negativa (escolha permanente).' },
    'paladino-do-bem': { id: 'paladino-do-bem', nome: 'Paladino do bem', classes: ['paladino'], fonte: 'lb', pagina: 82, obrigacoes: 'Nenhuma além do Código do Herói.' },
    arton: { id: 'arton', nome: 'Arton (druida de Arton)', classes: ['druida'], fonte: 'deuses', pagina: 26, obrigacoes: 'Jamais matar seres que não ameacem sua sobrevivência ou a dos aliados; arma preferida foice.' },
  };
  // deuses que o Deuses de Arton acrescenta aos campeões (Deuses pp. 24–28)
  const DEUSES_EXTRAS = { druida: ['aharadak', 'tenebra'] };

  /** Deuses que a classe pode servir (devoção obrigatória), ou null se a classe não restringe. */
  function deusesDaClasse(estado, c) {
    const d = D();
    const dv = c && c.devoto;
    if (!dv) return null;
    const ok = (x) => ativo(estado, x) && !x.skyfall;
    // "Todos os deuses menores podem ter clérigos e frades" (Deuses p. 230; Guia p. 4)
    if (dv.deuses === 'maior') return d.divindades.filter((x) => ok(x) && !x.proibidoJogadores && (!x.menor || livroAtivo(estado, 'deuses') || x.fonte === 'guia')).map((x) => x.id);
    // "Conforme suas naturezas, também podem ter druidas e paladinos" (Deuses p. 230): os que trazem a classe entre os devotos
    const menores = d.divindades.filter((x) => ok(x) && x.menor && !x.proibidoJogadores && lista((x.devotos || {}).classes).some((k) => k === c.id || k === c.varianteDe)).map((x) => x.id);
    if (Array.isArray(dv.deuses)) return [...dv.deuses, ...(livroAtivo(estado, 'deuses') ? DEUSES_EXTRAS[c.id] || [] : []), ...menores].filter((id, i, a) => d.divindadesPorId[id] && a.indexOf(id) === i);
    return null;
  }
  /** Pode ser devoto de deus? {ok, motivo}. Raça ou classe na lista de devotos; humanos, meios-elfos, clérigos e frades, qualquer um. */
  function podeSerDevotoDe(estado, deus) {
    const d = D();
    if (!deus) return { ok: false, motivo: '' };
    if (!ativo(estado, deus)) return { ok: false, motivo: `livro ${d.sigla(deus.fonte)} desligado` };
    // a página da proibição vem no aviso (Sartan: ficha na p. 41, proibição na p. 42 do Guia)
    if (deus.proibidoJogadores) { const pg = /p\.\s*(\d+)/.exec(deus.aviso || ''); return { ok: false, motivo: `${deus.nome} não é permitido para jogadores (${d.sigla(deus.fonte)} p. ${pg ? pg[1] : deus.pagina})` }; }
    const prog = progressao(estado);
    const devota = prog.ordem.map((cid) => d.classesPorId[cid]).find((c) => c && c.devoto && c.devoto.obrigatorio);
    if (devota) {
      const l = deusesDaClasse(estado, devota);
      if (l && !l.includes(deus.id) && !deus.skyfall) return { ok: false, motivo: `${devota.nome} só serve a ${l.map((id) => d.divindadesPorId[id].nome).join(', ')}` };
      return { ok: true, motivo: devota.nome };
    }
    if (opcional(estado, 'devocoes-abertas')) return { ok: true, motivo: 'Devoções abertas (Heróis p. 281)' };
    if (deus.skyfall) return { ok: true, motivo: 'deusa do Skyfall' };
    const dv = deus.devotos || {};
    if (dv.qualquer) return { ok: true, motivo: 'qualquer devoto' };
    const raca = racaAtiva(estado);
    const rid = raca ? raca.id : null;
    const livres = (d.textos.regrasDevocao || {}).livres || {};
    if (rid && [...(livres.racas || []), ...(livres.outrasRacas || [])].includes(rid)) return { ok: true, motivo: raca.nome };
    // suraggel: sempre pode servir ao deus da sua herança planar (Deuses p. 34)
    const planar = (estado.escolhas || {})['raca:planar'];
    if (rid === 'suraggel' && planar && /^Herança de/.test(planar)) return { ok: true, motivo: `suraggel com ${planar}: vale se ${deus.nome} for o deus desse plano (Deuses p. 34; o mestre confere)` };
    const cls = prog.ordem.find((c) => (livres.classes || []).includes(c));
    if (cls) return { ok: true, motivo: d.classesPorId[cls].nome };
    const herancaDe = (r) => r.split(':')[1];
    const minhaHeranca = rid ? herancaEscolhida(estado) : null;
    const comoRaca = rid ? [rid, ...lista(raca.contaComo)] : [];
    if (rid && [...(dv.racas || []), ...(dv.outrasRacas || [])].some((r) => comoRaca.includes(r.split(':')[0]) && (!herancaDe(r) || !minhaHeranca || d.slug(minhaHeranca).includes(herancaDe(r))))) return { ok: true, motivo: raca.nome };
    const cl = prog.ordem.find((c) => (dv.classes || []).includes(c) || (dv.classes || []).includes(d.classesPorId[c].varianteDe));
    if (cl) return { ok: true, motivo: d.classesPorId[cl].nome };
    return { ok: false, motivo: `${deus.devotosTexto || 'sua raça e sua classe não estão entre os devotos'}` };
  }
  /** Herança escolhida pela raça (suraggel: aggelus ou sulfure), se houver. */
  function herancaEscolhida(estado) {
    const E = estado.escolhas || {};
    const k = Object.keys(E).find((x) => /^raca[.:]/.test(x) && /heranca/.test(x) && typeof E[x] === 'string');
    return k ? E[k] : null;
  }
  /** Devoção do personagem: deus, devoção especial (Panteão, paladino do bem, druida de Arton) e poderes concedidos. */
  function devocaoDe(estado) {
    const d = D();
    const prog = progressao(estado);
    const id = estado.divindade;
    const especial = DEVOCOES_ESPECIAIS[id] && DEVOCOES_ESPECIAIS[id].classes.some((c) => prog.ordem.includes(c) || prog.ordem.some((x) => (d.classesPorId[x] || {}).varianteDe === c)) && livroAtivo(estado, DEVOCOES_ESPECIAIS[id].fonte) ? DEVOCOES_ESPECIAIS[id] : null;
    const deus = especial ? null : (d.divindadesPorId[id] && ativo(estado, d.divindadesPorId[id]) ? d.divindadesPorId[id] : null);
    const classeDevota = prog.ordem.map((cid) => d.classesPorId[cid]).find((c) => c && c.devoto && c.devoto.obrigatorio) || null;
    const devoto = !!(deus || especial);
    let concedidos = 0;
    const doisDaClasse = !!(classeDevota && classeDevota.devoto.poderesConcedidos >= 2);
    // deus menor: "oferece um único poder concedido"; quem teria dois recebe 1 + status PM, limitados pelo nível (Deuses p. 231)
    const menor = !!(deus && deus.menor);
    if (deus) concedidos = menor ? 1 : classeDevota && classeDevota.devoto.poderesConcedidos ? classeDevota.devoto.poderesConcedidos : 1;
    const pmMenor = menor && doisDaClasse ? Math.min(1 + (Number(deus.status) || 0), prog.n || 1) : 0;
    const fundamentalista = devoto && livroAtivo(estado, 'deuses') && !!estado.fundamentalista;
    // o deus menor só tem um poder: o adicional do fundamentalista não tem o que dar (fica com o mestre)
    if (fundamentalista && deus && !menor) concedidos += 1;
    const ampla = !!especial && livroAtivo(estado, 'deuses');
    return { devoto, deus, especial, concedidos, fundamentalista, ampla, classeDevota, menor, pmMenor, poderGeralFundamentalista: fundamentalista && !!especial };
  }
  /** Poderes concedidos que a divindade oferece. Com o Skyfall ligado, cada deusa de Opath oferece os três dela
   *  e os dos deuses de Arton que o mapa da mesa põe sob ela (deuses do Panteão e menores com o livro ligado). */
  function concedidosDe(estado, deus) {
    const d = D();
    if (!deus) return [];
    const ids = lista(deus.poderes).slice();
    if (!deus.skyfall || !deus.opath || !skyfallLigado(estado)) return ids;
    [...lista(deus.opath.deuses), ...lista(deus.opath.menores)].forEach((gid) => {
      const g = d.divindadesPorId[gid];
      if (g && ativo(estado, g)) lista(g.poderes).forEach((pid) => { if (!ids.includes(pid)) ids.push(pid); });
    });
    return ids;
  }
  /** Quem concede o poder na lista da divindade: a própria e, para a deusa de Opath, os deuses do mapa que também o têm. */
  function deusesDoConcedido(estado, deus, pid) {
    const d = D();
    if (!deus) return [];
    const sob = deus.skyfall && deus.opath && skyfallLigado(estado) ? [...lista(deus.opath.deuses), ...lista(deus.opath.menores)].map((g) => d.divindadesPorId[g]).filter((g) => g && ativo(estado, g)) : [];
    return [deus, ...sob].filter((g) => lista(g.poderes).includes(pid));
  }

  // ---------- fontes de efeitos ----------
  function coletarFontes(estado) {
    const d = D();
    const E = estado.escolhas || {};
    const fontes = [];
    const add = (f) => { const x = { efeitos: [], escolhas: [], ...f }; x.efeitos = lista(x.efeitos).filter(Boolean); x.escolhas = lista(x.escolhas).filter(Boolean); fontes.push(x); return x; };
    const comChave = (prefixo, escolhas) => lista(escolhas).filter(Boolean).map((e) => ({ ...e, chave: ch(prefixo, e.id) }));
    const nivel = nivelDe(estado);
    const prog = progressao(estado);
    const classe = d.classesPorId[prog.principal];
    const vagas = vagasDaProgressao(prog);
    const faixa = faixaDe(estado);
    const sky = skyfallLigado(estado);
    const poderesEscolhidos = [];
    const complicacao = opcional(estado, 'complicacoes') ? d.opcionais.complicacoesPorId[estado.complicacao] || null : null;
    // complicações que tiram habilidades de classe (Trabalhador Ocupado: protótipo; Filantropo: espólio)
    const semHabilidade = new Set(lista(complicacao && complicacao.semHabilidade));

    // raça ou legado (Skyfall)
    const raca = racaAtiva(estado);
    if (raca) {
      let efs = lista(val(raca.efeitos, nivel, E));
      let escs = lista(val(raca.escolhas, nivel, E));
      // Raças abertas (Heróis p. 281): cada modificador fixo de atributo vai para qualquer atributo, um por atributo
      if (opcional(estado, 'racas-abertas')) {
        const fixos = efs.filter((e) => e.t === 'atr');
        if (fixos.length) {
          const sel = E['raca:abertas'];
          const ok = Array.isArray(sel) && sel.length === fixos.length && sel.every((a) => ATRS.includes(a)) && new Set(sel).size === sel.length;
          if (ok) efs = efs.filter((e) => e.t !== 'atr').concat(fixos.map((e, i) => ({ ...e, a: sel[i] })));
          escs = escs.concat({ id: 'abertas', tipo: 'atributosAbertos', valores: fixos.map((e) => e.v), padrao: fixos.map((e) => e.a), rotulo: 'Raças abertas: para onde vai cada modificador' });
        }
      }
      add({ chave: 'raca', tipo: 'raca', nome: raca.nome, livro: d.sigla(raca.fonte), pagina: raca.pagina, efeitos: efs, escolhas: comChave('raca', escs), raca: true });
      raca.habilidades.forEach((h) => {
        if (h.soCom && E[h.soCom.escolha] !== h.soCom.valor) return;
        // habilidade que só vale com uma escolha (heranças do moreau e do suraggel, chassis...)
        if (typeof h.aplica === 'function' && !h.aplica(nivel, E)) return;
        add({
          chave: 'raca.' + h.id, tipo: 'habilidade-raca', nome: h.nome, pagina: h.pagina || raca.pagina, livro: d.sigla(h.fonte || raca.fonte), resumo: val(h.resumo, nivel, E), texto: h.texto,
          efeitos: val(h.efeitos, nivel, E), escolhas: comChave(raca.legado ? 'legado.' + h.id : 'raca.' + h.id, val(h.escolhas, nivel, E)), rd: h.rd, raca: true, concede: h.concede || null, dom: raca.legado && lista(raca.dom).includes(h.id),
        });
      });
      // legado: dois poderes de legado na criação (Skyfall p. 8)
      if (raca.legado) lista(E['raca:poderesLegado']).slice(0, raca.poderesNaCriacao || 2).forEach((pe, i) => { if (pe && pe.id) poderesEscolhidos.push({ chave: 'raca:poderesLegado.' + i, id: pe.id, param: pe.param, colecao: 'skyfall', de: 'Legado ' + raca.nome, tipoFonte: 'legado-poder' }); });
    }
    // maldição (Skyfall p. 22): as habilidades da maldição; os poderes vêm pelas vagas de nível
    const maldicao = sky ? d.maldicoesPorId[estado.maldicao] || null : null;
    if (maldicao) maldicao.habilidades.forEach((h) => add({
      chave: 'maldicao.' + h.id, tipo: 'maldicao', nome: h.nome, pagina: h.pagina || maldicao.pagina, livro: maldicao.mesa ? LIVRO_MESA : 'Skyfall', mesa: !!maldicao.mesa, resumo: val(h.resumo, nivel, E), texto: h.texto,
      efeitos: val(h.efeitos, nivel, E), escolhas: comChave('maldicao.' + h.id, val(h.escolhas, nivel, E)), porPoderDeMaldicao: h.porPoderDeMaldicao || null, maldicaoId: maldicao.id,
    }));
    // regra da mesa: dois poderes da maldição na criação, como os de legado

    // classes: cada uma com as habilidades do seu nível de classe (multiclasse, LB p. 35)
    const chavesUsadas = new Set();
    prog.ordem.forEach((cid) => {
      const c = d.classesPorId[cid];
      const nc = prog.niveis[cid];
      const circulo = circuloNoNivel(c, nc, E);
      const v = (x) => val(x, nc, E, circulo);
      const escsClasse = cid === prog.principal ? lista(v(c.escolhas)) : lista(v(c.escolhas)).filter((e) => e.tipo !== 'oficio');
      const mg = magiasDe(c, E);
      const escolasEsc = mg && mg.escolas ? [{ id: 'escolas', tipo: 'escolas', quantidade: mg.escolas, rotulo: `${c.nome}: ${mg.escolas} escolas de magia (escolha permanente)` }] : [];
      add({
        chave: cid === prog.principal ? 'classe' : 'classe@' + cid, tipo: 'classe', nome: c.nome, livro: d.sigla(c.fonte), pagina: c.pagina,
        efeitos: v(c.efeitos), escolhas: [...comChave('classe', escsClasse.filter((e) => !semHabilidade.has(e.id))), ...escolasEsc.map((e) => ({ ...e, chave: chaveEscolas(cid, prog.principal) }))],
        classeId: cid, nivelClasse: nc,
      });
      c.habilidades.filter((h) => h.desde <= nc && !h.poder).forEach((h) => {
        if (h.soCom && E[h.soCom.escolha] !== h.soCom.valor) return;
        if (semHabilidade.has(h.id)) return;
        // a mesma habilidade em duas classes (Evasão do bucaneiro e do ladino) ganha chave própria
        let chaveH = 'classe.' + h.id;
        if (chavesUsadas.has(chaveH)) chaveH = 'classe.' + cid + '.' + h.id;
        chavesUsadas.add(chaveH);
        add({
          chave: chaveH, tipo: 'habilidade-classe', nome: h.nome, desde: h.desde, pagina: h.pagina, livro: d.sigla(h.fonte || c.fonte),
          resumo: v(h.resumo), texto: h.texto, efeitos: v(h.efeitos), escolhas: comChave(chaveH, v(h.escolhas)), item: v(h.item) || null, concede: h.concede || null,
          classeId: cid, habId: h.id, nivelClasse: nc, nivelGanho: prog.porNivel.findIndex((x, k) => x === cid && prog.nivelNaClasse[k] === h.desde),
        });
      });
    });
    // Skyfall: três linhagens de feiticeiro a mais (Skyfall p. 30)
    if (sky) fontes.filter((f) => f.habId === 'linhagens-sobrenaturais').forEach((f) => {
      const extras = Object.values(d.linhagensFeiticeiro).map((l) => l.opcao);
      f.escolhas = f.escolhas.map((e) => (e.id === 'linhagem' && e.opcoes ? { ...e, opcoes: [...new Set([...e.opcoes, ...extras])] } : e));
      const lin = Object.entries(d.linhagensFeiticeiro).find(([, l]) => l.opcao === E['classe.linhagens-sobrenaturais:linhagem']);
      if (!lin) return;
      const [lid, l] = lin;
      const txt = d.linhagensFeiticeiroTexto.find((x) => x.id === lid) || {};
      const b = l.basica || {};
      const efs = lista(val(b.efeitos, nivel, E));
      if (b.cdEscolas) lista(b.cdEscolas.escolas).forEach((escola) => efs.push({ t: 'cdMagiaEscola', escola, v: b.cdEscolas.v }));
      add({ chave: 'linhagem.' + lid, tipo: 'habilidade-classe', nome: txt.nome || 'Linhagem ' + l.opcao, pagina: txt.pagina, livro: 'Skyfall', resumo: val(b.resumo, nivel, E), texto: txt.texto || '', efeitos: efs, escolhas: comChave('linhagem.' + lid, val(b.escolhas, nivel, E)), classeId: f.classeId, linhagemSkyfall: lid, magiaMenos1PM: !!b.magiaMenos1PM });
    });

    // devoção
    const dev = devocaoDe(estado);
    if (dev.devoto) {
      const alvo = dev.deus || dev.especial;
      const efs = [];
      // Devoção Ampla (Deuses p. 11): +2 PM por patamar
      if (dev.ampla) efs.push({ t: 'pm', v: 2 * patamarIndice(nivel) });
      if (dev.pmMenor) efs.push({ t: 'pm', v: dev.pmMenor });
      const escs = [];
      if (dev.poderGeralFundamentalista) escs.push({ id: 'poderGeral', tipo: 'poder', rotulo: 'Fundamentalista: um poder geral (em vez de um concedido)' });
      add({ chave: 'devocao', tipo: 'devocao', nome: 'Devoto: ' + alvo.nome, pagina: alvo.pagina, livro: d.sigla(alvo.fonte), resumo: dev.ampla ? `Devoção Ampla: sem poderes concedidos, +${2 * patamarIndice(nivel)} PM (+2 por patamar, Deuses p. 11)` : dev.pmMenor ? `Deus menor: um único poder concedido; no lugar do segundo, +${dev.pmMenor} PM (1 + status ${dev.deus.status}, limitado pelo nível; Deuses p. 231)` : dev.fundamentalista ? 'Fundamentalista: +1 poder concedido; segue também os dogmas (Deuses p. 11)' : null, texto: alvo.obrigacoes || '', efeitos: efs, escolhas: comChave('devocao', escs), divindade: alvo });
      lista(E['devocao:poderes']).slice(0, dev.concedidos).forEach((pe, i) => { if (pe && pe.id) poderesEscolhidos.push({ chave: 'devocao:poderes.' + i, id: pe.id, param: pe.param, de: 'Devoção', concedidoDevocao: true }); });
    }

    // origem (LB p. 85; Heróis p. 46; Atlas p. 470). Criança não tem origem (Heróis p. 289)
    // golem: Propósito de Criação, sem origem (LB p. 25)
    const semOrigem = (faixa && faixa.semOrigem) || (raca && raca.semOrigem);
    const origem = semOrigem ? null : d.origensPorId[estado.origem] && ativo(estado, d.origensPorId[estado.origem]) ? d.origensPorId[estado.origem] : null;
    if (origem) {
      if (origem.comum) {
        // dois benefícios da lista: duas perícias, dois poderes ou um de cada (adolescente: um só, Heróis p. 289)
        const max = faixa && faixa.origemParcial ? 1 : 2;
        add({ chave: 'origem', tipo: 'origem', nome: origem.nome, pagina: origem.pagina, livro: d.sigla(origem.fonte), resumo: null, texto: origem.beneficiosTexto, origem: true, origemId: origem.id });
        const unico = origem.poderUnico && origem.poderUnico.id;
        lista(E['origem:beneficios']).slice(0, max).forEach((b, i) => {
          if (!b) return;
          if (b.tipo === 'pericia') {
            const p = b.id === 'oficio' ? (E['origem:oficio'] ? 'oficio:' + E['origem:oficio'] : null) : b.id;
            if (p) add({ chave: 'origem.pericia.' + i, tipo: 'origem-pericia', nome: 'Origem: ' + nomePericia(p), efeitos: [{ t: 'treino', p }], origem: true, deOrigem: true, oculta: true });
          } else if (b.tipo === 'poder' && b.id) {
            poderesEscolhidos.push({ chave: 'origem:beneficios.' + i, id: b.id, param: b.param, de: 'Origem ' + origem.nome, deOrigem: true, unico: b.id === unico ? origem.poderUnico : null });
          }
        });
      } else {
        // contexto para origens que dependem da classe (Duplo Feérico, Atlas p. 474)
        const ctxOrigem = { classe: estado.classe, classes: prog.ordem.slice(), ativo: (fonte) => livroAtivo(estado, fonte) };
        const v = (x) => val(x, nivel, E, ctxOrigem);
        add({ chave: 'origem', tipo: 'origem', nome: origem.nome, pagina: origem.pagina, livro: d.sigla(origem.fonte), resumo: v(origem.resumo), texto: origem.beneficiosTexto, efeitos: v(origem.efeitos), escolhas: comChave('origem', v(origem.escolhas)), concede: v(origem.concede) || null, origem: true, deOrigem: true, origemId: origem.id, fixa: true });
        lista(origem.poderes).forEach((id, i) => poderesEscolhidos.push({ chave: 'origem:poderes.' + i, id, de: 'Origem ' + origem.nome, deOrigem: true, unico: origem.poderUnico && origem.poderUnico.id === id ? origem.poderUnico : null }));
        lista(origem.poderesClasse).forEach((pc, i) => poderesEscolhidos.push({ chave: 'origem:poderesClasse.' + i, id: pc.id, deClasse: pc.classe, de: 'Origem ' + origem.nome, deOrigem: true }));
        // benefício que treina perícia já treinada: outra perícia de classe no lugar (Heróis p. 46; Atlas p. 470)
        const subs = lista(E['origem:substitutas']).filter(Boolean);
        if (subs.length) add({ chave: 'origem.substitutas', tipo: 'origem-pericia', nome: 'Origem: perícia de classe no lugar de uma repetida', efeitos: subs.map((p) => ({ t: 'treino', p, substituta: true })), origem: true, oculta: true });
      }
    }

    // Skyfall: trilha a partir do 2º nível; no 5º, continua (avançado) ou troca de trilha (Skyfall p. 24)
    if (sky && nivel >= 2) {
      // ctx: livros ligados (o Herdeiro Ancestral só oferece a Linhagem Abençoada com Deuses de Arton) e a lista de
      // poderes concedidos de uma divindade com o mapa da mesa (Devoto Verdadeiro)
      const ctxTrilha = { ativo: (fonte) => livroAtivo(estado, fonte), concedidos: (g) => concedidosDe(estado, g) };
      const t1 = d.trilhasPorId[E['trilha:2']] || null;
      const id5 = nivel >= 5 ? E['trilha:5'] : null;
      const avancado = !!(t1 && id5 && id5 === t1.id);
      const t5 = !avancado && id5 ? d.trilhasPorId[id5] || null : null;
      [[t1, 2], [t5, 5]].filter(([t]) => t).forEach(([t, desde]) => {
        const efs = lista(t.proficiencias).map((v) => ({ t: 'proficiencia', v }));
        const escs = [];
        if (t.pericia && t.pericia.p) efs.push({ t: 'treino', p: t.pericia.p, ouMais2: true });
        if (t.pericia && t.pericia.lista) {
          escs.push({ id: 'pericia', tipo: 'pericia', lista: t.pericia.lista, rotulo: `Trilha ${t.nome}: perícia (treinado, ou +2 se já for)` });
          const p = E[`trilha.${t.id}:pericia`];
          if (p) efs.push({ t: 'treino', p, ouMais2: true });
        }
        add({ chave: 'trilha.' + t.id, tipo: 'trilha', nome: 'Trilha: ' + t.nome, pagina: t.pagina, livro: 'Skyfall', resumo: [t.proficienciasTexto, t.periciaTexto].filter(Boolean).join(' · '), texto: t.texto || t.descricao || '', efeitos: efs, escolhas: comChave('trilha.' + t.id, escs).map((e) => ({ ...e, chave: `trilha.${t.id}:pericia` })), trilhaId: t.id, desde });
        const h = t.habilidade || {};
        add({ chave: 'trilha.' + t.id + '.habilidade', tipo: 'habilidade-trilha', nome: h.nome || t.nome, pagina: h.pagina || t.pagina, livro: 'Skyfall', resumo: val(h.resumo, nivel, E, ctxTrilha), texto: h.texto || '', efeitos: val(h.efeitos, nivel, E, ctxTrilha), escolhas: comChave('trilha.' + t.id, val(h.escolhas, nivel, E, ctxTrilha)), trilhaId: t.id, desde, concede: h.concede || null });
      });
      if (avancado && t1.avancado) {
        const a = t1.avancado;
        add({ chave: 'trilha.' + t1.id + '.avancado', tipo: 'habilidade-trilha', nome: (a.nome || t1.nome) + ' (membro avançado)', pagina: a.pagina || t1.pagina, livro: 'Skyfall', resumo: val(a.resumo, nivel, E, ctxTrilha), texto: a.texto || '', efeitos: val(a.efeitos, nivel, E, ctxTrilha), escolhas: comChave('trilha.' + t1.id + '.avancado', val(a.escolhas, nivel, E, ctxTrilha)), trilhaId: t1.id, desde: 5, concede: a.concede || null });
        // poderes que o membro avançado recebe direto (Skyfall p. 24)
        lista(a.concedePoderes).forEach((id, i) => poderesEscolhidos.push({ chave: `trilha.${t1.id}.avancado:poder.${i}`, id, colecao: 'trilha', de: t1.id }));
      }
    }

    // regras opcionais: complicação (Heróis p. 282), faixa etária (p. 288), objetivo (p. 292), papel no grupo (p. 294)
    if (complicacao) {
      add({ chave: 'complicacao', tipo: 'complicacao', nome: 'Complicação: ' + complicacao.nome, pagina: complicacao.pagina, livro: d.sigla(complicacao.fonte), resumo: val(complicacao.resumo, nivel, E), texto: complicacao.texto, efeitos: val(complicacao.efeitos, nivel, E), escolhas: comChave('complicacao', [...lista(val(complicacao.escolhas, nivel, E)), { id: 'poder', tipo: 'poder', rotulo: 'Poder geral da complicação' }]), complicacao });
    }
    if (faixa) {
      const efs = Object.entries(faixa.atributos || {}).map(([a, v]) => ({ t: 'atr', a, v }));
      if (faixa.pm) efs.push({ t: 'pm', v: faixa.pm });
      if (faixa.defesa) efs.push({ t: 'defesa', v: faixa.defesa });
      if (faixa.resist) efs.push({ t: 'resist', v: faixa.resist });
      if (faixa.tamanho) efs.push({ t: 'tamanhoRelativo', v: faixa.tamanho });
      const escs = faixa.poderGeral ? [{ id: 'poder', tipo: 'poder', opcional: !!faixa.opcional, rotulo: 'Já Vi Coisas: poder geral (com uma complicação de idade)' }] : [];
      add({ chave: 'idade', tipo: 'idade', nome: 'Faixa etária: ' + faixa.nome, pagina: faixa.pagina, livro: d.sigla(faixa.fonte || 'herois'), resumo: faixa.resumo, texto: faixa.texto, efeitos: efs, escolhas: comChave('idade', escs), faixa });
      const qtd = faixa.opcional ? (E['idade:poder'] && E['idade:poder'].id ? faixa.complicacoesIdade : 0) : faixa.complicacoesIdade || 0;
      lista(estado.complicacoesIdade).slice(0, qtd).forEach((id) => {
        const c = d.opcionais.complicacoesPorId[id];
        if (c) add({ chave: 'idade.complicacao.' + id, tipo: 'complicacao', nome: c.nome + ' (idade)', pagina: c.pagina, livro: d.sigla(c.fonte), resumo: val(c.resumo, nivel, E), texto: c.texto, efeitos: val(c.efeitos, nivel, E), escolhas: comChave('idade.' + id, val(c.escolhas, nivel, E)), complicacao: c, deIdade: true });
      });
    } else {
      // Envelhecimento (LB p. 108): maduro e velho, cumulativos; raças longevas multiplicam as idades
      const ib = d.opcionais.idadeBasica;
      const anos = Number(String((estado.descricao || {}).idade || '').replace(/[^\d]/g, ''));
      if (ib && anos && raca) {
        const fator = (ib.fatores || {})[raca.id] || 1;
        const cats = (ib.categorias || []).filter((c) => anos >= c.idade * fator);
        if (cats.length) {
          const soma = {};
          cats.forEach((c) => Object.entries(c.atributos).forEach(([a, v]) => { soma[a] = (soma[a] || 0) + v; }));
          add({ chave: 'envelhecimento', tipo: 'idade', nome: `Envelhecimento: ${cats[cats.length - 1].id}`, pagina: 108, livro: 'LB', resumo: `${anos} anos${fator > 1 ? ` (${raca.nome}: idades ×${fator})` : ''}: ` + Object.entries(soma).map(([a, v]) => `${ABREV[a]} ${sinal(v)}`).join(', '), efeitos: Object.entries(soma).map(([a, v]) => ({ t: 'atr', a, v })) });
        }
      }
    }
    if (opcional(estado, 'objetivos-heroicos') && estado.objetivo && estado.objetivo.id) {
      const o = d.opcionais.objetivosPorId[estado.objetivo.id];
      if (o) {
        const fim = !!estado.objetivo.concluido;
        add({ chave: 'objetivo', tipo: 'objetivo', nome: 'Objetivo heroico: ' + o.nome + (fim ? ' (concluído)' : ''), pagina: o.pagina, livro: d.sigla(o.fonte), resumo: o.resumo, texto: o.texto, efeitos: fim ? val((o.conclusao || {}).efeitos, nivel, E) : [], escolhas: fim ? comChave('objetivo', val((o.conclusao || {}).escolhas, nivel, E)) : [] });
      }
    }
    // regra da mesa: mais de um papel (o livro dá um só, Heróis p. 294); o papel da mesa "Poder extra (só pro chicoteado)"
    // dá um poder geral. Regra da casa (estado.papeisCasa): o papel do livro não dá o bônus, e sim um treinamento à escolha
    if (opcional(estado, 'papeis-no-grupo')) {
      lista(estado.papeis).forEach((id) => {
        const p = d.opcionais.papeisPorId[id];
        if (!p || !livroAtivo(estado, p.fonte || 'herois')) return;
        const chave = 'papel.' + id;
        const casa = !!estado.papeisCasa && !p.mesa;
        add({
          chave, tipo: 'papel', nome: 'Papel no grupo: ' + p.nome, pagina: p.pagina, livro: p.mesa ? 'Regra da mesa' : d.sigla(p.fonte), mesa: !!p.mesa,
          resumo: casa ? 'Regra da casa: um treinamento à escolha (perícia ou proficiência) no lugar do bônus' : p.resumo, texto: p.texto,
          efeitos: casa ? [] : val(p.efeitos, nivel, E), escolhas: comChave(chave, casa ? lista(p.escolhasCasa) : val(p.escolhas, nivel, E)),
        });
      });
    }

    // escolhas que viram efeitos ou poderes
    const expandir = (f) => {
      f.escolhas.forEach((e) => {
        // escolha com valor fixo (Ofício do alquimista): vale sem o jogador marcar
        const v = E[e.chave] != null ? E[e.chave] : e.fixo != null ? e.fixo : null;
        if (v == null) return;
        if (e.tipo === 'atributos') {
          // diferenteDe: escolhas irmãs da mesma fonte (+2/+1/–1 dos legados, Skyfall p. 9)
          const outros = new Set(lista(e.diferenteDe).flatMap((id) => lista(E[e.chave.replace(/:[^:]+$/, ':' + id)])));
          [...new Set(lista(v))].slice(0, e.quantidade).filter((a) => !(e.excluir || []).includes(a) && !outros.has(a)).forEach((a) => f.efeitos.push({ t: 'atr', a, v: e.valor }));
        } else if (e.bonus) { /* perícia escolhida para um bônus: o efeito vem da própria fonte, não treina */ }
        else if (e.tipo === 'pericias') lista(v).slice(0, e.quantidade).forEach((p) => f.efeitos.push({ t: 'treino', p, escolhida: true }));
        else if (e.tipo === 'pericia' && e.treina && v) f.efeitos.push({ t: 'treino', p: v, escolhida: true });
        else if (e.tipo === 'oficio' && v) f.efeitos.push({ t: 'treino', p: String(v).startsWith('oficio') ? v : 'oficio:' + v });
        else if (e.tipo === 'proficiencias') [...new Set(lista(v))].forEach((p) => f.efeitos.push({ t: 'proficiencia', v: p, doMestre: true }));
        else if (e.tipo === 'proficiencia' && v) f.efeitos.push({ t: 'proficiencia', v });
        else if (e.tipo === 'treinamento' && typeof v === 'string') {
          // regra da casa dos papéis: "pericia:<id>" treina; "prof:<proficiência>" ou "arma:<arma exótica>" dá a proficiência
          const [t, x] = treinamentoDe(v);
          if (x && t === 'pericia') f.efeitos.push({ t: 'treino', p: x, escolhida: true });
          else if (x) f.efeitos.push({ t: 'proficiencia', v: x });
        }
        else if (e.tipo === 'magia' && v && v.id && !(e.excluirMagias || []).includes(v.id)) f.efeitos.push({ t: 'magia', id: v.id, atr: v.atr || (e.atributos || ['chave'])[0] });
        else if (e.tipo === 'poder' && v && v.id) poderesEscolhidos.push({ chave: e.chave, id: v.id, param: v.param, deClasse: v.classe || null, colecao: v.colecao || null, de: f.nome, deOrigem: !!f.deOrigem, semDevocao: !!e.semDevocao });
        else if (e.tipo === 'opcao' && typeof v === 'string') {
          // Tesoureiro: +1 na perícia escolhida (Heróis p. 295)
          if (e.valor && (d.periciasPorId[v.split(':')[0]])) f.efeitos.push({ t: 'pericia', p: v, v: e.valor });
          // Menestrel: a opção escolhida é um poder de classe (Heróis p. 51)
          if (e.ids && e.poderClasse) { const i = (e.opcoes || []).indexOf(v); if (i >= 0 && e.ids[i]) poderesEscolhidos.push({ chave: e.chave, id: e.ids[i], deClasse: e.poderClasse, de: f.nome, deOrigem: !!f.deOrigem }); }
        } else if (e.tipo === 'versatil') {
          lista(v.pericias).forEach((p) => f.efeitos.push({ t: 'treino', p, escolhida: true }));
          if (v.poder && v.poder.id) poderesEscolhidos.push({ chave: e.chave + '.poder', id: v.poder.id, param: v.poder.param, de: f.nome });
        }
      });
    };
    fontes.forEach(expandir);
    vagas.forEach((k) => {
      const v = E[chaveVaga(k)];
      if (v && v.id) poderesEscolhidos.push({ chave: chaveVaga(k), id: v.id, param: v.param, colecao: v.colecao || null, de: v.de || null, origemTxt: `${k}º nível`, nivelVaga: k, deClasse: v.fonte === 'classe' ? prog.porNivel[k] : null, deSlot: true });
    });

    // concede: habilidade, poder ou magia de T20 que vem junto (variantes de Heróis, trilhas e poderes do Skyfall).
    // Se o personagem já tem, vale seJaTem (efeitos) no lugar.
    const circuloGeral = prog.ordem.reduce((m, cid) => Math.max(m, circuloNoNivel(d.classesPorId[cid], prog.niveis[cid], E)), 0);
    const temHab = (cid, hid) => fontes.some((f) => f.habId === hid && (!cid || f.classeId === cid || f.classeConcedida === cid));
    const temPoderId = (id) => fontes.some((f) => f.poder && f.poder.id === id) || poderesEscolhidos.some((pe) => pe.id === id);
    const temMagiaId = (id) => fontes.some((f) => f.efeitos.some((e) => e.t === 'magia' && e.id === id));
    const concedidosFeitos = new Set();
    function aplicarConcede(f) {
      lista(f.concede).forEach((c, i) => {
        const k = f.chave + '#' + i;
        if (!c || concedidosFeitos.has(k)) return;
        concedidosFeitos.add(k);
        if (c.nivel && nivel < c.nivel) return;
        const circ = c.requer && /(\d)º círculo/.exec(c.requer);
        if (circ && circuloGeral < Number(circ[1])) return;
        const jaTem = c.tipo === 'habilidade' ? temHab(c.classe, c.id) : c.tipo === 'poder' ? temPoderId(c.id) : c.tipo === 'magia' ? temMagiaId(c.id) : false;
        if (jaTem) {
          if (Array.isArray(c.seJaTem)) f.efeitos.push(...c.seJaTem);
          else if (c.seJaTem) f.notaConcede = c.seJaTem;
          return;
        }
        if (c.tipo === 'magia') f.efeitos.push({ t: 'magia', id: c.id, atr: c.atr || 'chave', nota: c.simulada ? 'magia simulada (não é habilidade mágica)' : null });
        else if (c.tipo === 'poder') poderesEscolhidos.push({ chave: 'concede.' + k, id: c.id, deClasse: c.classe || null, de: f.nome, concedidoPor: f.nome });
        else if (c.tipo === 'habilidade') {
          const cl = d.classesPorId[c.classe];
          const h = cl && cl.habilidades.find((x) => x.id === c.id);
          if (!h) return;
          // a habilidade vem como no nível em que a classe a ganha
          const nn = Math.max(1, h.desde || 1);
          const nova = add({
            chave: 'concede.' + k, tipo: 'habilidade-classe', nome: h.nome + (c.simulada ? ' (simulada)' : ''), pagina: h.pagina, livro: d.sigla(h.fonte || cl.fonte),
            resumo: [val(h.resumo, nn, E, 1), `vem de ${f.nome}`].filter(Boolean).join(' — '), texto: h.texto, efeitos: val(h.efeitos, nn, E, 1), escolhas: comChave('classe.' + h.id, val(h.escolhas, nn, E, 1)),
            habId: h.id, classeConcedida: c.classe, concedidaPor: f.nome,
          });
          expandir(nova);
        }
      });
    }
    fontes.forEach(aplicarConcede);

    // poderes: primeiro resolve todos (para contar os da Tormenta), depois cria as fontes; escolhas de poder podem trazer outros
    const cPoder = (qtdTormenta) => ({ poderesTormenta: qtdTormenta, circulo: circuloGeral });
    const resolvidos = [];
    // poder guardado que não existe mais nos dados (ex.: Memória Póstuma, que virou habilidade do Retornado): vira aviso
    const poderesPerdidos = [];
    let fila = poderesEscolhidos.splice(0);
    for (let volta = 0; volta < 5 && fila.length; volta++) {
      const tentados = fila.map((pe) => ({ pe, p: resolverPoder(pe) }));
      tentados.forEach((x) => { if (!x.p && x.pe && x.pe.id) poderesPerdidos.push(x.pe); });
      const novos = tentados.filter((x) => x.p);
      resolvidos.push(...novos);
      const qtdT = resolvidos.filter((x) => x.p.grupo === 'tormenta' || x.p.tormenta).length;
      const criadas = [];
      novos.forEach(({ pe, p }) => {
        const nivelP = pe.deClasse ? prog.niveis[pe.deClasse] || nivel : nivel;
        // o mesmo poder escolhido de novo (repetível) guarda as escolhas próprias em poder.<id>#2:<escolha>
        const inst = fontes.filter((f) => f.poder && f.poder.id === p.id).length;
        const prefixo = inst ? `poder.${p.id}#${inst + 1}` : 'poder.' + p.id;
        const c = { ...cPoder(qtdT), prefixo };
        let efeitos = lista(val(p.efeitos, nivelP, E, c));
        let nome = p.nome;
        const temParam = p.parametro && (Array.isArray(pe.param) ? pe.param.some(Boolean) : pe.param != null && pe.param !== '');
        if (temParam) {
          efeitos = efeitos.concat(efeitosDoParametro(p, pe.param));
          nome += ' (' + rotuloParametro(p.parametro, pe.param) + ')';
        }
        let concede = lista(p.concede);
        // Autoridade Eclesiástica (Deuses p. 22): o benefício do deus do devoto
        if (p.porDivindade && dev.deus && p.porDivindade[dev.deus.id]) {
          const x = p.porDivindade[dev.deus.id];
          efeitos = efeitos.concat(lista(x.efeitos));
          concede = concede.concat(lista(x.concede));
        }
        // Mascote do treinador (Heróis p. 19): efeitos pela opção
        if (p.porOpcao && pe.param != null) efeitos = efeitos.concat(lista(p.porOpcao[pe.param]).filter((e) => e && typeof e === 'object'));
        // poder único da origem: os efeitos e itens do mec da origem (LB p. 85)
        const unico = pe.unico || null;
        if (unico) efeitos = efeitos.concat(lista(val(unico.efeitos, nivel, E)));
        const tipoFonte = pe.tipoFonte || (p.grupo === 'maldicao' ? 'maldicao' : 'poder');
        criadas.push(add({
          chave: 'poder.' + pe.chave, tipo: tipoFonte, nome, pagina: p.pagina, livro: p.mesa ? LIVRO_MESA : d.sigla(p.fonte || p.livro), mesa: !!p.mesa, resumo: val(p.resumo, nivelP, E, c) || (unico && unico.resumo) || null, texto: p.texto,
          efeitos, escolhas: comChave(prefixo, [...lista(val(p.escolhas, nivelP, E, c)), ...lista(unico && val(unico.escolhas, nivel, E))]), poder: p, param: pe.param, de: pe.de, escolhaChave: pe.chave,
          nivelVaga: pe.nivelVaga || null, classeId: pe.deClasse || null, deOrigem: !!pe.deOrigem, concedidoDevocao: !!pe.concedidoDevocao, semDevocao: !!pe.semDevocao, deSlot: !!pe.deSlot, unico, concede, concedidoPor: pe.concedidoPor || null,
        }));
      });
      criadas.forEach((f) => { expandir(f); aplicarConcede(f); });
      fila = poderesEscolhidos.splice(0);
    }
    // Herança Aprimorada com linhagem do Skyfall: a parte aprimorada da linhagem
    fontes.filter((f) => f.linhagemSkyfall && fontes.some((g) => g.poder && g.poder.id === 'heranca-aprimorada')).forEach((f) => {
      const l = d.linhagensFeiticeiro[f.linhagemSkyfall];
      if (l && l.aprimorada) add({ chave: f.chave + '.aprimorada', tipo: 'habilidade-classe', nome: f.nome + ' (aprimorada)', pagina: f.pagina, livro: 'Skyfall', resumo: val(l.aprimorada.resumo, nivel, E), efeitos: val(l.aprimorada.efeitos, nivel, E), classeId: f.classeId });
    });

    // marca de distinção: vem com o primeiro poder da distinção (Heróis p. 104)
    const distincoes = [...new Set(fontes.filter((f) => f.poder && f.poder.distincao).map((f) => f.poder.distincao))];
    distincoes.forEach((id) => {
      const x = d.distincoesPorId[id];
      if (!x) return;
      const m = x.marca || {};
      const qtd = fontes.filter((f) => f.poder && f.poder.distincao === id).length;
      add({ chave: 'distincao.' + id, tipo: 'marca', nome: (m.nome || 'Marca') + ` (${x.nome})`, pagina: m.pagina || x.pagina, livro: d.sigla(x.fonte), resumo: val(m.resumo, nivel, E, { poderes: qtd }), texto: m.texto, efeitos: val(m.efeitos, nivel, E, { poderes: qtd }), distincao: x, qtdPoderes: qtd });
    });
    // poderes de maldição pioram a maldição (aetherídeo: –1 por poder, Skyfall p. 22)
    const qtdMaldicao = fontes.filter((f) => f.poder && f.poder.grupo === 'maldicao').length;
    fontes.filter((f) => f.porPoderDeMaldicao && qtdMaldicao).forEach((f) => { for (let i = 0; i < qtdMaldicao; i++) f.efeitos.push(...lista(f.porPoderDeMaldicao)); });
    // poderes da Tormenta: –1 Car no primeiro e mais –1 a cada dois outros (LB p. 136); Afinidade com a Tormenta não conta o primeiro
    const tormenta = fontes.filter((f) => f.poder && (f.poder.grupo === 'tormenta' || f.poder.tormenta));
    if (tormenta.length) {
      const afinidade = fontes.some((f) => f.poder && f.poder.id === 'afinidade-com-a-tormenta');
      const n = tormenta.length - (afinidade ? 1 : 0);
      const perda = n > 0 ? 1 + Math.floor((n - 1) / 2) : 0;
      if (perda) add({ chave: 'tormenta', tipo: 'tormenta', nome: 'Poderes da Tormenta', pagina: 136, livro: 'LB', resumo: `${tormenta.length} poder(es) da Tormenta${afinidade ? ' (Afinidade: o primeiro não conta)' : ''}: Car –${perda}`, efeitos: [{ t: 'atr', a: 'car', v: -perda }], oculta: true, qtdTormenta: tormenta.length });
    }
    // Virtudes Paladinescas (LB p. 84): PM extras pela quantidade de virtudes
    prog.ordem.forEach((cid) => {
      const c = d.classesPorId[cid];
      if (!c.virtudesPM) return;
      const q = fontes.filter((f) => f.poder && f.poder.virtude && f.classeId === cid).length;
      const v = c.virtudesPM[Math.min(q, c.virtudesPM.length - 1)] || 0;
      if (v) add({ chave: 'virtudes.' + cid, tipo: 'virtudes', nome: 'Virtudes Paladinescas', pagina: 84, livro: 'LB', resumo: `${q} virtude(s): +${v} PM`, efeitos: [{ t: 'pm', v }], oculta: true });
    });

    // perícias de classe (só da classe do 1º nível: multiclasse não dá perícias nem proficiências, LB p. 35) e de Inteligência
    if (classe) {
      const efs = [];
      classe.fixas.forEach((p) => efs.push({ t: 'treino', p, fixa: true }));
      classe.ou.forEach((par, i) => { const v = E['classe:ou' + i]; if (v) efs.push({ t: 'treino', p: v, fixa: true }); });
      lista(E['classe:pericias']).forEach((p) => efs.push({ t: 'treino', p, escolhida: true }));
      add({ chave: 'classe.pericias', tipo: 'pericias-classe', nome: 'Perícias de ' + classe.nome, efeitos: efs, oculta: true });
    }
    const intEscolhidas = lista(E['int:pericias']);
    if (intEscolhidas.length) add({ chave: 'int.pericias', tipo: 'pericias-int', nome: 'Perícias por Inteligência', efeitos: intEscolhidas.map((p) => ({ t: 'treino', p, escolhida: true })), oculta: true });
    fontes.poderesPerdidos = poderesPerdidos;
    return fontes;
  }

  function rotuloParametro(par, v) {
    const d = D();
    const tipo = par && par.tipo;
    if (tipo === 'pericia') return nomePericia(v);
    if (tipo === 'proficiencia') return PROFICIENCIAS[v] || (d.catalogo[v] || {}).nome || v;
    if (tipo === 'arma' || tipo === 'armadura') return (d.catalogo[v] || {}).nome || v;
    if (tipo === 'magia' || tipo === 'magiaArcana1' || tipo === 'magiaDivina1') return (d.magias[v] || {}).nome || v;
    if (tipo === 'atributo') return NOME_ATR[v] || v;
    if (tipo === 'escola') return ESCOLAS[v] || v;
    if (tipo === 'periciasClasse' || tipo === 'pericias') return lista(v).filter(Boolean).map(nomePericia).join(' e ');
    return String(v);
  }
  function nomePericia(id) {
    const [base, esp] = String(id).split(':');
    const p = D().periciasPorId[base];
    // especialidade fora da lista (carpinteiro, escultor, digitada à mão…): inicial maiúscula, como as da lista
    return (p ? p.nome : base) + (esp ? ' (' + (NOME_OFICIO[esp] || esp.charAt(0).toUpperCase() + esp.slice(1)) + ')' : '');
  }

  // ---------- equipamento ----------
  /** Dinheiro inicial: 4d6 tibares no 1º nível; acima dele, a tabela de dinheiro por nível (LB p. 136). */
  function dinheiroInicialDoNivel(nivel) { return nivel > 1 ? D().dinheiroPorNivel[nivel] || null : null; }

  function montarItens(estado, ctx) {
    const d = D();
    const eq = estado.equipamento;
    const E = estado.escolhas || {};
    const itens = [];
    const add = (o) => itens.push({ qtd: 1, ...o });
    const doCatalogo = (ref, extra) => {
      const c = d.catalogo[ref];
      if (!c) return null;
      return { ref, nome: c.nome, espacosUn: c.espacos || 0, categoria: c.categoria, dados: c, ...extra };
    };
    const comEfeitos = (it, efs) => { const l = lista(val(efs, ctx.nivel, E)); return l.length ? { ...it, efeitosProprios: l } : it; };

    d.kitInicial.forEach((r) => { const it = doCatalogo(typeof r === 'string' ? r : r.ref); if (it) add({ ...it, chave: 'kit.' + it.ref, origem: 'Equipamento inicial', qtd: (r && r.qtd) || 1 }); });
    const semArmadura = ctx.classe && ctx.classe.semArmadura;
    if (eq.armaSimples) { const it = doCatalogo(eq.armaSimples); if (it) add({ ...it, chave: 'inicial.simples', origem: 'Equipamento inicial' }); }
    if (eq.armaMarcial && ctx.prof.has('marcial')) { const it = doCatalogo(eq.armaMarcial); if (it) add({ ...it, chave: 'inicial.marcial', origem: 'Equipamento inicial' }); }
    if (eq.armadura && !semArmadura) { const it = doCatalogo(eq.armadura); if (it) add({ ...it, chave: 'inicial.armadura', origem: 'Equipamento inicial' }); }
    if (ctx.prof.has('escudo') && !semArmadura && d.catalogo['escudo-leve']) add({ ...doCatalogo('escudo-leve'), chave: 'inicial.escudo', origem: 'Equipamento inicial' });

    const partesDinheiro = [];
    let dinheiro = 0;
    if (ctx.nivel > 1 && dinheiroInicialDoNivel(ctx.nivel) != null) { dinheiro = dinheiroInicialDoNivel(ctx.nivel); partesDinheiro.push({ de: `Dinheiro inicial do ${ctx.nivel}º nível`, v: dinheiro }); }
    else { dinheiro = Number(eq.dinheiroInicial) || 0; partesDinheiro.push({ de: 'Dinheiro inicial (4d6)', v: dinheiro }); }
    const origem = ctx.origem;
    if (origem) {
      // itens do poder único só se ele foi escolhido como benefício
      const unicoEscolhido = ctx.fontes.some((f) => f.unico && origem.poderUnico && f.unico.id === origem.poderUnico.id);
      const itensOrigem = [...lista(origem.itens), ...(unicoEscolhido ? lista(origem.poderUnico.itens) : [])];
      itensOrigem.forEach((it, i) => {
        const k = 'origem.' + i;
        const esc = (eq.origem || {})[i];
        const o = { origem: 'Origem: ' + origem.nome };
        const sufixo = it.deEscolha && E['origem:' + it.deEscolha] ? ' (' + (typeof E['origem:' + it.deEscolha] === 'string' ? nomeDaEscolha(E['origem:' + it.deEscolha]) : '') + ')' : '';
        if (it.ref) { const c = doCatalogo(it.ref); if (c) add(comEfeitos({ ...c, ...o, chave: k, qtd: it.qtd || 1, nome: (it.nome || c.nome) + sufixo, melhorias: it.melhorias || null }, it.efeitos)); else add({ nome: it.nome || it.ref, espacosUn: 1, categoria: 'item', ...o, chave: k }); }
        else if (it.arma) { const c = doCatalogo(it.arma); if (c) add({ ...c, ...o, chave: k, nome: it.nome || c.nome }); }
        else if (it.nome) add(comEfeitos({ nome: it.nome + sufixo, espacosUn: it.espacos != null ? it.espacos : 1, categoria: 'item', ...o, chave: k, qtd: it.qtd || 1, venda: it.venda, precoTabela: it.preco }, it.efeitos));
        else if (it.escolha) { if (esc && d.catalogo[esc]) add({ ...doCatalogo(esc), ...o, chave: k, nome: d.catalogo[esc].nome + (it.superior ? ' (superior)' : ''), superior: !!it.superior }); }
        else if (it.alternativa) {
          if (esc != null && it.alternativa[esc]) it.alternativa[esc].forEach((a, j) => {
            const ch = k + '.' + j;
            if (a.ref) { const c = doCatalogo(a.ref); if (c) add({ ...c, ...o, chave: ch, qtd: a.qtd || 1, nome: a.nome || c.nome }); }
            else if (a.arma) { const c = doCatalogo(a.arma); if (c) add({ ...c, ...o, chave: ch, nome: a.nome || c.nome }); }
            else if (a.escolha === 'arma') { const id = (eq.origem || {})[i + '.arma']; if (id && d.catalogo[id]) add({ ...doCatalogo(id), ...o, chave: ch }); }
          });
        }
        else if (it.livre) { if (esc && (esc.texto || esc.ref)) add(esc.ref && d.catalogo[esc.ref] ? { ...doCatalogo(esc.ref), ...o, chave: k, nome: d.catalogo[esc.ref].nome + (esc.texto ? ' — ' + esc.texto : '') } : { nome: esc.texto, espacosUn: Number(esc.espacos) || 0, categoria: 'item', ...o, chave: k }); }
        else if (it.dinheiro != null) {
          const v = typeof it.dinheiro === 'number' ? it.dinheiro : Number(esc) || 0;
          dinheiro += v; partesDinheiro.push({ de: `Origem ${origem.nome} (${typeof it.dinheiro === 'number' ? 'T$ ' + it.dinheiro : it.dinheiro})`, v });
        }
      });
    }
    // itens livres de habilidades de classe (Espólio do nobre, Protótipo e Fabricar Item Superior do inventor)
    ctx.fontes.forEach((f) => f.escolhas.filter((e) => e.tipo === 'itemLivre' && f.tipo !== 'origem').forEach((e) => {
      const esc = E[e.chave];
      if (!esc || !(esc.texto || esc.ref)) return;
      // só um item comum do catálogo pode ser vendido pelo preço dele (Espólio); item superior ou lote de itens alquímicos, não
      const vendavel = !e.superior && !e.melhorias && !e.quantidade && !/superior|alquímicos/i.test(e.rotulo || '');
      add(esc.ref && d.catalogo[esc.ref] ? { ...doCatalogo(esc.ref), chave: 'livre.' + e.chave, origem: f.nome, nome: d.catalogo[esc.ref].nome + (esc.texto ? ' — ' + esc.texto : ''), vendavel } : { nome: esc.texto, espacosUn: Number(esc.espacos) || 0, categoria: 'item', chave: 'livre.' + e.chave, origem: f.nome });
    }));
    // armas naturais e itens de habilidades (montaria do cavaleiro)
    ctx.efeitos.filter((e) => e.t === 'armaNatural').forEach((e, i) => add({ nome: e.nome, espacosUn: 0, categoria: 'arma', dados: { id: 'natural-' + i, nome: e.nome, dano: e.dano, critico: e.critico || 'x2', tipo: e.tipo || '', proposito: 'corpo', empunhadura: 'leve', proficiencia: 'natural', propriedades: e.propriedades || [] }, chave: 'natural.' + i + '.' + (e.fonte ? e.fonte.chave : ''), origem: e.fonte ? e.fonte.nome : 'natural', natural: true }));
    ctx.fontes.filter((f) => f.item).forEach((f) => add({ nome: f.item.nome, espacosUn: f.item.espacos || 0, categoria: 'item', chave: 'hab.' + f.chave, origem: f.nome }));
    // compras
    let gasto = 0;
    (eq.compras || []).forEach((c, i) => {
      const it = doCatalogo(c.ref);
      if (!it) return;
      add({ ...it, chave: 'compra.' + i, qtd: Number(c.qtd) || 1, origem: 'Comprado' });
      gasto += (it.dados.preco || 0) * (Number(c.qtd) || 1);
    });
    // item anotado à mão; com preço, sai do dinheiro (fabricado, encomendado, fora do catálogo)
    (eq.extras || []).forEach((x, i) => {
      if (!x.nome) return;
      const preco = Math.max(0, Number(x.preco) || 0);
      add({ nome: x.nome, espacosUn: Number(x.espacos) || 0, categoria: 'item', chave: 'extra.' + i, origem: preco ? `Anotado à mão, T$ ${milhar(preco)}` : 'Anotado à mão' });
      gasto += preco;
    });
    // itens que o personagem já tinha (superiores, de material especial, mágicos); só saem do dinheiro se marcados
    (eq.possuidos || []).forEach((p, i) => {
      const it = montarPossuido(p, i);
      if (!it) return;
      add(it);
      if (it.pagar && it.valor) gasto += it.valor;
    });

    // venda do que o personagem já começa tendo (kit, armas e armadura iniciais, itens da origem, Espólio, itens que já tinha)
    const venda = taxaDeVenda(ctx);
    const vendidosE = eq.vendidos || {};
    const vendidos = [];
    let recebido = 0;
    for (let k = itens.length - 1; k >= 0; k--) {
      const it = itens[k];
      const base = valorDeVenda(it);
      if (!base) continue;
      it.vendaUn = Math.floor(base.un * venda.mult * 10 + 1e-6) / 10;
      it.riqueza = base.riqueza;
      it.idVenda = it.ref || it.nome;
      if (!(it.vendaUn > 0)) { it.vendaUn = 0; continue; }
      let q = 0;
      if (it.possuido) q = (eq.possuidos[it.indice] || {}).vendido ? it.qtd : 0;
      else { const v = vendidosE[it.chave]; if (v && v.id === it.idVenda) q = Math.min(it.qtd, Math.max(0, Math.floor(Number(v.qtd) || 0))); }
      if (!q) continue;
      const total = Math.round(it.vendaUn * q * 10) / 10;
      recebido += total;
      vendidos.unshift({ chave: it.chave, nome: it.nome, qtd: q, un: it.vendaUn, total, riqueza: base.riqueza, possuido: !!it.possuido, indice: it.indice, origem: it.origem });
      it.qtd -= q;
      if (it.qtd <= 0) itens.splice(k, 1);
    }
    if (recebido) { recebido = Math.round(recebido * 10) / 10; dinheiro += recebido; partesDinheiro.push({ de: `Itens vendidos (${vendidos.reduce((s, v) => s + v.qtd, 0)})`, v: recebido }); }

    itens.forEach((it) => {
      it.espacos = (it.espacosUn || 0) * it.qtd;
      if (!it.possuido) {
        const mec = (it.ref && d.efeitosItens[it.ref]) || null;
        it.uso = mec ? mec.uso || 'outro' : it.categoria === 'armadura' || it.categoria === 'escudo' ? 'armadura' : it.efeitosProprios ? 'vestido' : null;
        it.efeitosItem = [...(mec ? lista(mec.efeitos).filter((e) => e.p !== 'param') : []), ...lista(it.efeitosProprios)];
        it.eso = mec && mec.eso ? mec.eso : null;
        it.notas = mec ? mec.notas || [] : [];
        if (lista(it.melhorias).length) { const ap = aplicarMelhoriasMundanas(it); Object.assign(it, ap); }
      }
      const temEfeito = (it.efeitosItem || []).length || it.eso || (it.notas || []).length;
      const usavel = it.categoria === 'armadura' || it.categoria === 'escudo' || (it.uso && it.uso !== 'sem' && !!temEfeito);
      it.usavel = usavel;
      if (usavel) it.emUso = it.possuido ? it.emUsoSalvo !== false : eq.emUso[it.chave] !== undefined ? !!eq.emUso[it.chave] : true;
    });
    return { itens, dinheiro: Math.round((dinheiro - gasto) * 10) / 10, gasto, dinheiroBruto: dinheiro, partesDinheiro, vendidos, recebido, venda };
  }
  /** Quanto rende vender: metade do preço (LB p. 140); Negociação (Mercador, LB p. 93) e Comerciante (inventor, LB p. 70)
   *  vendem 10% mais caro. São fontes diferentes, então se somam (LB p. 226). Barganha pede teste e fica com o mestre. */
  function taxaDeVenda(ctx) {
    const de = [];
    if (ctx.fontes.some((f) => (f.poder && f.poder.id === 'negociacao') || (f.unico && f.unico.id === 'negociacao'))) de.push('Negociação');
    if (ctx.fontes.some((f) => f.habId === 'comerciante')) de.push('Comerciante');
    return { mult: 1 + 0.1 * de.length, de };
  }
  /** Valor de venda de um item com que o personagem começa, por unidade, antes de Negociação: { un, riqueza } ou null.
   *  Equipamento sai pela metade do preço (LB p. 140); riqueza da origem (joia, gemas, mercadorias) tem valor de venda
   *  próprio (LB p. 330). Compras e itens anotados à mão não entram: o jogador desfaz a compra ou apaga a linha. */
  function valorDeVenda(it) {
    if (it.natural) return null;
    const ch = String(it.chave || '');
    if (it.possuido) {
      if (it.ancestral || it.pagar || !it.valor || lista(it.encantos).length) return null;
      return { un: it.valor / (it.qtd || 1) / 2, riqueza: false };
    }
    const inicial = /^(kit|inicial|origem)\./.test(ch);
    if (!inicial && !(ch.startsWith('livre.') && it.vendavel)) return null;
    if (it.venda != null) return { un: Number(it.venda) || 0, riqueza: true };
    if (it.superior) return null;
    let preco = it.precoTabela != null ? Number(it.precoTabela) : it.dados && it.dados.preco != null ? Number(it.dados.preco) : null;
    if (preco != null && lista(it.melhorias).length && it.dados) preco = valorSuperior(it.dados, lista(it.melhorias).length);
    return preco > 0 ? { un: preco / 2, riqueza: false } : null;
  }
  /** Rótulo de uma escolha guardada como id (perícia, ofício, item) ou texto. */
  function nomeDaEscolha(v) {
    const d = D();
    if (d.periciasPorId[String(v).split(':')[0]]) return nomePericia(v);
    if (d.catalogo[v]) return d.catalogo[v].nome;
    return v;
  }
  /** Melhorias de um item que vem com elas (origens): soma na arma ou na armadura. */
  function aplicarMelhoriasMundanas(it) {
    const d = D();
    const mods = { ataque: 0, dano: 0, margem: 0, mult: 0, alcance: 0, extra: [], notas: [] };
    let dados = it.dados ? { ...it.dados } : null;
    lista(it.melhorias).forEach((id) => {
      const m = d.melhoriasPorId[id];
      if (!m) return;
      if (m.arma) { mods.ataque += m.arma.ataque || 0; mods.dano += m.arma.dano || 0; mods.margem += m.arma.margem || 0; mods.mult += m.arma.mult || 0; }
      if (m.armadura && dados) dados = { ...dados, defesa: (dados.defesa || 0) + (m.armadura.defesa || 0), penalidade: Math.min(0, (dados.penalidade || 0) + (m.armadura.pen || 0)) };
    });
    return { mods, dados, nome: it.nome + ' (' + lista(it.melhorias).map((id) => ((d.melhoriasPorId[id] || {}).nome || id).toLowerCase()).join(', ') + ')' };
  }

  // ---------- itens superiores, materiais especiais e mágicos (LB pp. 160–167, 330–347) ----------
  const ALCANCES = ['Curto', 'Médio', 'Longo'];
  // Tabela 3-7 (LB p. 164): preço extra por quantidade de melhorias
  const PRECO_MELHORIAS_PADRAO = [0, 300, 3000, 9000, 18000];
  const precoMelhorias = () => D().equipamento.precoMelhorias || PRECO_MELHORIAS_PADRAO;
  function categoriasMelhoria(base) {
    if (!base || !base.catMelhoria) return [];
    const mec = D().efeitosItens[base.id] || {};
    return mec.instrumento ? [base.catMelhoria, 'esoterico'] : [base.catMelhoria];
  }
  function periciaDoItem(base, param) {
    const mec = (base && D().efeitosItens[base.id]) || {};
    if (mec.ferramenta) return mec.ferramenta === 'param' ? param || null : mec.ferramenta;
    return mec.pericia || null;
  }
  /** Melhorias que cabem num item (LB p. 164): para cada uma, se pode marcar e por que não. Até 4. */
  function melhoriasDoItem(p) {
    const d = D();
    const base = d.catalogo[p.ref];
    const cats = categoriasMelhoria(base);
    const marcadas = (p.melhorias || []).filter((id) => d.melhoriasPorId[id]);
    const total = marcadas.length;
    const disparo = base && base.categoria === 'arma' && base.proposito === 'distancia' && !(base.propriedades || []).includes('arremesso');
    return d.melhorias.filter((m) => !m.material && !m.encanto && lista(m.cat).some((c) => cats.includes(c))).map((m) => {
      const on = marcadas.includes(m.id);
      let motivo = null;
      if (!on) {
        if (total >= 4) motivo = 'já tem 4 melhorias';
        else if (m.req && !marcadas.includes(m.req)) motivo = 'exige ' + (d.melhoriasPorId[m.req] || { nome: m.req }).nome;
        else if (m.excl && marcadas.includes(m.excl)) motivo = 'não combina com ' + (d.melhoriasPorId[m.excl] || { nome: m.excl }).nome;
        else if (m.reqQualquer && !marcadas.length) motivo = 'exige outra melhoria';
        else if (m.soPesada && base.peso !== 'pesada') motivo = 'só armadura pesada';
        else if (m.soDisparo && !disparo) motivo = 'só arma de disparo';
        else if (m.soPericia && !periciaDoItem(base, p.param)) motivo = 'o item não dá bônus em perícia';
      }
      return { id: m.id, nome: m.nome, resumo: m.resumo, on, motivo, melhoria: m };
    });
  }
  function dependentesDe(id, marcadas) {
    const d = D();
    const fora = new Set([id]);
    let mudou = true;
    while (mudou) {
      mudou = false;
      marcadas.forEach((x) => {
        const m = d.melhoriasPorId[x];
        if (!m || fora.has(x)) return;
        const resta = marcadas.filter((y) => !fora.has(y));
        if ((m.req && fora.has(m.req)) || (m.reqQualquer && resta.filter((y) => y !== x).length === 0)) { fora.add(x); mudou = true; }
      });
    }
    return [...fora];
  }
  /** Preço de um item superior (Tabela 3-7) e de material especial (LB p. 166). */
  function valorSuperior(base, qtdMelhorias, material) {
    const d = D();
    const tab = precoMelhorias();
    let v = (base.preco || 0) + (tab[Math.min(4, qtdMelhorias)] || 0);
    const mat = material ? d.melhoriasPorId[material] : null;
    if (mat) { const pm = mat.preco; v += typeof pm === 'number' ? pm : pm && typeof pm === 'object' ? pm[chaveMaterial(base)] || pm[base.catMelhoria] || pm[base.categoria] || 0 : 0; }
    return v;
  }
  /** Chave dos preços e efeitos de material por categoria (Tabela 3-9, LB p. 166): armadura leve e pesada são separadas. */
  const chaveMaterial = (base) => (base && base.categoria === 'armadura' ? (base.peso === 'pesada' ? 'armaduraPesada' : 'armaduraLeve') : base ? base.catMelhoria : null);
  /** Um item que o personagem já tinha: mundano (superior, de material especial) ou mágico. */
  function montarPossuido(p, i) {
    const d = D();
    const mag = p.magico ? d.itensMagicosPorId[p.magico] : null;
    if (p.magico && !mag) return null;
    const baseRef = mag ? mag.base || p.ref || null : p.ref;
    const base = baseRef ? d.catalogo[baseRef] : null;
    if (!mag && !base) return null;
    const mec = (base && d.efeitosItens[base.id]) || {};
    const cats = categoriasMelhoria(base);
    const catM = base ? base.catMelhoria : null;
    const melhoriasIds = (p.melhorias || []).filter((id) => d.melhoriasPorId[id] && lista(d.melhoriasPorId[id].cat).some((c) => cats.includes(c)));
    const material = p.material && d.melhoriasPorId[p.material] ? p.material : null;
    const encantos = (p.encantos || []).filter((id) => d.melhoriasPorId[id]);

    const categoria = mag ? (mag.armaduraPropria ? 'armadura' : base ? base.categoria : 'item') : base.categoria;
    let dados = base ? { ...base } : mag && mag.armaduraPropria ? { id: 'magico-' + mag.id, nome: mag.nome, ...mag.armaduraPropria } : null;
    const comParam = (e) => (e.p === 'param' ? (p.param ? { ...e, p: p.param } : null) : e);
    const efeitosItem = [...lista(mec.efeitos), ...lista(mag && mag.efeitos)].map(comParam).filter(Boolean);
    const notas = [...lista(mec.notas), ...lista(mag && mag.notas)];
    const mods = { ataque: 0, dano: 0, margem: 0, mult: 0, alcance: 0, extra: [], notas: [] };
    const somaArma = (a) => {
      if (!a) return;
      mods.ataque += a.ataque || 0; mods.dano += a.dano || 0; mods.margem += a.margem || 0; mods.mult += a.mult || 0; mods.alcance += a.alcance || 0;
      if (a.extra) mods.extra.push(a.extra);
      if (a.danoBase) mods.danoBase = a.danoBase;
      if (a.tipo) mods.tipo = a.tipo;
      lista(a.notas).forEach((n) => mods.notas.push(n));
    };
    somaArma(mag && mag.arma);
    // encanto Ameaçadora: margem de ameaça duplicada (LB p. 335)
    if ((mag && mag.arma && mag.arma.margemDobra) || encantos.some((id) => (d.melhoriasPorId[id].arma || {}).margemDobra)) mods.margemDobra = true;
    let espacosExtra = 0;
    let armDef = (mag && mag.armadura && mag.armadura.defesa) || 0;
    let armPen = 0;
    const eso = [...lista(mec.eso), ...lista(mag && mag.eso)].map((x) => ({ ...x }));
    // encantos com valor diferente em armadura e em escudo (Invulnerável, Fortificado)
    if (mag && mag.efeitosPor && mag.efeitosPor[categoria]) lista(mag.efeitosPor[categoria]).forEach((e) => efeitosItem.push(e));
    let periciaMais = 0;
    const nomes = [];
    const aplicar = (m) => {
      somaArma(m.arma);
      if (m.armadura) { armDef += m.armadura.defesa || 0; armPen += m.armadura.pen || 0; }
      if (m.eso) eso.push({ ...m.eso });
      lista(m.efeitos).forEach((e) => efeitosItem.push(e));
      if (m.efeitosPor && m.efeitosPor[categoria]) lista(m.efeitosPor[categoria]).forEach((e) => efeitosItem.push(e));
      if (m.pericia) periciaMais += m.pericia;
      if (m.nota) notas.push(m.nota);
      if (m.resumo && !m.arma && !m.armadura && !m.eso && !lista(m.efeitos).length && !m.pericia) notas.push(`${m.nome}: ${m.resumo}`);
    };
    melhoriasIds.forEach((id) => { const m = d.melhoriasPorId[id]; aplicar(m); nomes.push(m.nome.replace(/\s*\(.*\)$/, '').toLowerCase()); });
    let desNaDefesa = 0;
    if (material) {
      const m = d.melhoriasPorId[material];
      const pc = m.porCategoria ? m.porCategoria[chaveMaterial(base)] || m.porCategoria[catM] || {} : {};
      aplicar({ ...m, ...pc });
      if (pc.desNaDefesa) desNaDefesa = Math.max(desNaDefesa, pc.desNaDefesa);
      if (m.espacos) espacosExtra += m.espacos;
    }
    // Delicada (LB p. 164): armadura pesada que aplica 1 ponto de Des na Defesa
    if (melhoriasIds.some((id) => (d.melhoriasPorId[id].armadura || {}).delicada)) desNaDefesa = Math.max(desNaDefesa, 1);
    encantos.forEach((id) => { const m = d.melhoriasPorId[id]; aplicar(m); });
    const periciaItem = periciaDoItem(base, p.param);
    if (periciaMais && periciaItem) {
      if (mec.parcial) notas.push(`+${periciaMais} em ${nomePericia(periciaItem)} ${mec.parcial}`);
      else efeitosItem.push({ t: 'pericia', p: periciaItem, v: periciaMais });
    }
    if (dados && (categoria === 'armadura' || categoria === 'escudo')) {
      const penBase = mag && mag.armadura && mag.armadura.penalidade != null ? mag.armadura.penalidade : dados.penalidade || 0;
      dados = { ...dados, defesa: (dados.defesa || 0) + armDef, penalidade: Math.min(0, penBase + armPen), peso: (mag && mag.armadura && mag.armadura.peso) || dados.peso, desNaDefesa: desNaDefesa || dados.desNaDefesa || 0 };
    }
    let espacosUn = mag && mag.espacos != null ? mag.espacos : base ? base.espacos || 0 : 1;
    if (melhoriasIds.includes('discreto')) espacosUn = Math.max(Math.min(espacosUn, 1), espacosUn - 1);
    if (espacosExtra) espacosUn = Math.max(Math.min(espacosUn, 1), espacosUn + espacosExtra);
    let uso = mag ? mag.uso || (mag.tipo === 'arma' ? 'empunhado' : categoria === 'armadura' || categoria === 'escudo' ? 'armadura' : 'vestido') : mec.uso || (categoria === 'arma' || catM === 'esoterico' || catM === 'ferramenta' ? 'empunhado' : categoria === 'armadura' || categoria === 'escudo' ? 'armadura' : catM === 'vestuario' ? 'vestido' : 'outro');
    if (uso === 'sem' && (efeitosItem.length || notas.length)) uso = 'vestido';
    const matNome = material ? ' de ' + d.melhoriasPorId[material].nome.toLowerCase() : '';
    const encNome = encantos.length ? ' ' + encantos.map((id) => d.melhoriasPorId[id].nome.toLowerCase()).join(' ') : '';
    // arma ancestral do samurai (DB): "Katana ancestral", "Wakizashi ancestral"
    const nomeBase = p.ancestral && base ? (p.nome || base.nome) + ' ancestral' : base ? base.nome : '';
    const nome = mag ? mag.nome + (base && !/\b/.test('') ? '' : '') : nomeBase + matNome + encNome + (nomes.length ? ` (${nomes.join(', ')})` : '');
    let valor = null;
    let valorTexto = '';
    // item mágico com preço de tabela pode sair do dinheiro, se marcado (comprado agora; LB p. 326 e 333);
    // poção e pergaminho (T$ 30 × PM²) também têm quantidade
    const comPreco = !!(mag && Number(mag.preco) > 0);
    const consumivel = comPreco && (mag.tipo === 'pocao' || mag.tipo === 'pergaminho');
    const qtd = consumivel ? Math.max(1, Math.floor(Number(p.qtd) || 1)) : 1;
    if (comPreco) { valor = mag.preco * qtd; valorTexto = `T$ ${milhar(valor)}${qtd > 1 ? ` (${qtd} × T$ ${milhar(mag.preco)})` : ''}`; }
    else if (mag) valorTexto = mag.preco ? `T$ ${milhar(mag.preco)}` : mag.categoria ? `item ${mag.categoria}` : '';
    else {
      valor = valorSuperior(base, melhoriasIds.length, material);
      valorTexto = `T$ ${milhar(valor)}${encantos.length ? ' + encantos (preço com o mestre)' : ''}`;
    }
    return {
      chave: 'possuido.' + i, indice: i, possuido: true, origem: p.ancestral ? 'Arma ancestral' : !!p.pagar && comPreco ? 'Comprado' : 'Já tinha', nome, ref: baseRef, categoria, dados, espacosUn, qtd, consumivel, comPreco,
      ancestral: !mag && p.ancestral ? p.ancestral : null,
      // melhorias da arma ancestral: o material especial é uma melhoria (LB p. 166), mesmo sem a marcada
      qtdMelhorias: melhoriasIds.length + (material && !melhoriasIds.includes('material-especial') ? 1 : 0),
      magico: mag, melhorias: melhoriasIds, material, encantos,
      uso, efeitosItem, eso: eso.length ? eso : null, mods, notas, valor, valorTexto: p.ancestral && !mag ? 'arma ancestral, não sai do dinheiro' : valorTexto, pagar: !p.ancestral && !!p.pagar && (!mag || comPreco) && !encantos.length, emUsoSalvo: p.emUso,
      param: p.param || null, parametro: mec.parametro || null, catMelhoria: mag ? null : catM,
    };
  }

  /** Texto curto de um efeito de item, para a ficha. */
  function descreverEfeito(e) {
    const s = (v) => (v >= 0 ? '+' : '–') + String(Math.abs(v)).replace('.', ',');
    switch (e.t) {
      case 'atr': return `${s(e.v)} em ${NOME_ATR[e.a]}`;
      case 'pericia': return `${s(e.v)} em ${nomePericia(e.p)}`;
      case 'defesa': return `${s(e.v)} na Defesa`;
      case 'resist': return `${s(e.v)} nos testes de resistência`;
      case 'pm': return `${s(e.v)} PM`;
      case 'pv': return `${s(e.v)} PV`;
      case 'desloc': return `${s(e.v)}m de deslocamento`;
      case 'deslocArmadura': return `${s(e.v)}m de deslocamento`;
      case 'rd': return `redução de dano ${e.tipo ? e.tipo + ' ' : ''}${e.v}`;
      case 'carga': return `${s(e.v)} espaços de carga`;
      case 'danoCorpo': return `${s(e.v)} no dano corpo a corpo`;
      case 'ataque': return `${s(e.v)} nos testes de ataque`;
      case 'penArmadura': return `penalidade de armadura ${s(e.v)}`;
      case 'defesaSomaAtr': return `soma ${NOME_ATR[e.a]} na Defesa`;
      case 'danoExtraCorpo': return `+${e.texto} nos ataques corpo a corpo`;
      default: return e.t;
    }
  }

  /**
   * Efeitos dos itens em uso, pela regra de acúmulo (LB p. 226): bônus de itens na mesma característica
   * não se somam (vale o maior); penalidades somam; o mesmo item soma tudo o que dá. Itens vestidos além do
   * limite (4, LB p. 141) não dão benefício.
   */
  function efeitosDeItens(itens, ctx) {
    const ativos = itens.filter((i) => i.usavel && i.emUso);
    let vestidos = 0;
    ativos.forEach((i) => { if (i.uso === 'vestido') { vestidos += 1; i.foraDoLimite = vestidos > ctx.limiteVestidos; } });
    const vale = (e) => !(e.classe && !ctx.classesIds.includes(e.classe)) && !(e.semClasse && ctx.classesIds.includes(e.semClasse)) && !(e.semProf && ctx.prof.has(e.semProf));
    const melhor = {};
    const penal = [];
    const ignorados = [];
    ativos.forEach((i) => {
      i.relatorio = { aplicados: [], ignorados: [] };
      if (i.foraDoLimite) return;
      const porChave = {};
      (i.efeitosItem || []).filter(vale).forEach((e0) => {
        let l = [e0];
        if (e0.t === 'periciaCirculo') l = ctx.circuloMax ? [{ t: 'pericia', p: e0.p, v: ctx.circuloMax }] : [];
        l.forEach((e) => {
          const k = e.t + '|' + (e.p || e.a || e.tipo || e.texto || '') + '|' + (e.contra || '');
          if (porChave[k] && typeof e.v === 'number') porChave[k] = { ...porChave[k], v: porChave[k].v + e.v };
          else if (!porChave[k]) porChave[k] = { ...e };
        });
      });
      Object.entries(porChave).forEach(([k, e]) => {
        if (typeof e.v === 'number' && e.v === 0) return;
        if (typeof e.v === 'number' && e.v < 0) { penal.push({ e, i }); return; }
        const atual = melhor[k];
        if (!atual) { melhor[k] = { e, i }; return; }
        if (typeof e.v === 'number' && e.v > atual.e.v) { ignorados.push({ e: atual.e, i: atual.i, por: i }); melhor[k] = { e, i }; }
        else ignorados.push({ e, i, por: atual.i });
      });
    });
    const fonteDe = (i) => ({ nome: i.nome, tipo: 'item', chave: 'item.' + i.chave, escolhas: [], efeitos: [] });
    const efeitos = [...Object.values(melhor), ...penal].map(({ e, i }) => { i.relatorio.aplicados.push(descreverEfeito(e)); return { ...e, fonte: fonteDe(i) }; });
    ignorados.forEach(({ e, i, por }) => i.relatorio.ignorados.push(`${descreverEfeito(e)}: não soma com ${por.nome} (bônus de itens não se acumulam)`));
    return { efeitos, vestidos };
  }
  /** O melhor esotérico em uso para as magias de uma classe (uma magia recebe só um, LB p. 152). */
  function melhorEsoterico(itens, c, tipo) {
    let melhor = null;
    itens.filter((i) => i.eso && i.usavel && i.emUso && !i.foraDoLimite).forEach((i) => {
      let cd = 0;
      let limite = 0;
      i.eso.forEach((x) => { if ((x.classe && x.classe !== c.id) || (x.tipo && x.tipo !== tipo)) return; cd += x.cd || 0; limite += x.limite || 0; });
      if (!(cd || limite)) return;
      if (!melhor || cd + limite > melhor.cd + melhor.limite || (cd + limite === melhor.cd + melhor.limite && cd > melhor.cd)) melhor = { cd, limite, nome: i.nome, chave: i.chave };
    });
    return melhor;
  }
  /** Margem de ameaça duplicada (Ameaçadora, LB p. 335): 19 vira 17, 20 vira 19. */
  function dobrarMargem(critico) {
    const m = /^(\d+)/.exec(critico || '');
    const atual = m ? Number(m[1]) : 20;
    return aumentarMargem(critico, 21 - atual);
  }
  function aumentarMargem(critico, v) {
    if (!critico || !v) return critico;
    const m = /^(\d+)/.exec(critico);
    const novo = Math.max(2, (m ? Number(m[1]) : 20) - v);
    const resto = m ? critico.slice(m[0].length) : '/' + critico;
    return novo + (resto === '/x2' ? '' : resto);
  }
  // Tabela 3-3 (LB p. 145): o dano um passo acima
  const PASSO_DANO = { 1: '1d2', '1d2': '1d3', '1d3': '1d4', '1d4': '1d6', '1d6': '1d8', '1d8': '1d10', '2d4': '1d10', '1d10': '1d12', '1d12': '3d6', '2d6': '3d6', '3d4': '3d6', '3d6': '4d6', '4d6': '4d8', '2d8': '3d8', '3d8': '4d8', '4d8': '4d10', '2d10': '3d10', '3d10': '4d10', '4d10': '4d12' };
  const passoDano = (dados, n) => String(dados).split('/').map((x0) => { let x = x0; for (let k = 0; k < n; k++) x = PASSO_DANO[x] || x; return x; }).join('/');
  const passoAlcance = (alcance, v) => { const k = ALCANCES.indexOf(alcance); return k < 0 || !v ? alcance : ALCANCES[Math.min(ALCANCES.length - 1, k + v)]; };
  function aumentarMultiplicador(critico, v) {
    const m = /x(\d+)/.exec(critico);
    if (m) return critico.replace(/x\d+/, 'x' + (Number(m[1]) + v));
    return critico + '/x' + (2 + v);
  }

  // ---------- pré-requisitos ----------
  /*
   * f: { atributos, treinadas, nivel, classe, niveisClasse?, prof, conjurador, circuloMax, poderesIds, magiasIds?,
   *      escolhas?, raca?, divindade?, qtdTormenta?, caminho? }
   * Devolve ok: true (cumpre), false (falta algo) ou null (o mestre confere).
   */
  let INDICE_PRE = null;
  /** Índice (montado uma vez) dos poderes, habilidades de classe e de raça e raças, pelos ids. */
  function indicePreRequisitos() {
    if (INDICE_PRE) return INDICE_PRE;
    const d = D();
    const poderes = new Set([...d.poderes, ...d.poderesSkyfall, ...d.classes.flatMap((c) => c.poderesClasse), ...d.distincoes.flatMap((x) => x.poderes), ...d.trilhas.flatMap((t) => t.poderes)].map((p) => p.id));
    const habilidades = new Set([...d.classes.flatMap((c) => c.habilidades.map((h) => h.id)), ...d.racas.flatMap((r) => r.habilidades.map((h) => h.id))].filter((h) => !poderes.has(h)));
    const racas = {};
    d.racas.forEach((r) => { racas[r.id] = r.id; racas[d.slug(r.nome)] = r.id; });
    INDICE_PRE = { poderes, habilidades, racas };
    return INDICE_PRE;
  }
  const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, três: 3, quatro: 4, cinco: 5 };
  function avaliarPreRequisito(texto, f, ignorarPoder) {
    if (!texto || /^—/.test(texto)) return { ok: true, faltas: [], desconhecidos: [] };
    const faltas = [];
    const desconhecidos = [];
    const d = D();
    // "arma ancestral profana ou sagrada", "arma ancestral congelante, corrosiva, elétrica, flamejante ou tumular" (samurai, DB):
    // uma das armas ancestrais com uma dessas melhorias, materiais ou encantos. Sai do texto antes de separar as cláusulas.
    let txt = texto;
    const mAnc = /arma ancestral (.+?)(?=,\s*Ronin\b|\.?\s*$)/i.exec(texto);
    if (mAnc) {
      txt = (texto.slice(0, mAnc.index) + texto.slice(mAnc.index + mAnc[0].length)).replace(/,\s*,/g, ',').replace(/^\s*,\s*|\s*,\s*$/g, '').trim();
      const alts = mAnc[1].split(/\s*,\s*|\s+ou\s+/).map(normTraco).filter(Boolean);
      const armas = lista(f.ancestrais);
      const tem = armas.some((tr) => tr.some((t) => alts.some((a) => t === a || t.startsWith(a + ' '))));
      if (!tem) faltas.push('arma ancestral ' + mAnc[1] + (armas.length ? '' : ' (crie a arma ancestral no passo Equipamento)'));
      if (!txt) return { ok: faltas.length === 0, faltas, desconhecidos };
    }
    const treinado = (nome) => {
      const n = d.semAcento(nome.trim()).toLowerCase();
      const of = /^oficio\s*\((.+)\)$/.exec(n);
      if (of) {
        if (/qualquer/.test(of[1])) return f.treinadas.some((t) => t.startsWith('oficio'));
        return f.treinadas.some((t) => d.semAcento(t) === 'oficio:' + d.slug(of[1]));
      }
      const id = d.slug(nome);
      return f.treinadas.some((t) => t.split(':')[0] === id);
    };
    const poderesIds = (f.poderesIds || []).filter((x) => x !== ignorarPoder);
    const temPoder = (nome) => poderesIds.includes(d.slug(nome));
    const ix = indicePreRequisitos();
    const ehRaca = (rid) => !!f.raca && (f.raca.id === rid || lista(f.raca.contaComo).includes(rid));
    const conhecido = (nome0) => {
      const nome = nome0.replace(/^(ser |raça |possuir |ter )/i, '').trim();
      const id = d.slug(nome);
      // nome com parêntese: "Herança Superior (linhagem rubra)", "Suraggel (Aggelus)", "Golem (Mashin)"
      const par = /^(.+?)\s*\((.+)\)$/.exec(nome);
      if (par) {
        const a = d.slug(par[1]);
        const b = d.slug(par[2].replace(/^linhagem /i, ''));
        if (ix.racas[a] && ix.racas[b]) return { tipo: 'raca', ok: ehRaca(ix.racas[a]) || ehRaca(ix.racas[b]) };
        if (ix.racas[a]) return { tipo: 'raca', ok: ehRaca(ix.racas[a]) && (!f.heranca || d.slug(f.heranca).includes(b)) };
        if (ix.poderes.has(a)) return { tipo: 'poder', ok: poderesIds.includes(a) };
      }
      if (ix.poderes.has(id)) return { tipo: 'poder', ok: poderesIds.includes(id) };
      if (ix.habilidades.has(id)) return { tipo: 'habilidade', ok: lista(f.habilidadesIds).includes(id) };
      // "Canalizar Energia Positiva ou Negativa": a habilidade ou poder cujo nome começa assim
      const pref = [...ix.habilidades].find((h) => id.startsWith(h + '-')) || [...ix.poderes].find((h) => id.startsWith(h + '-'));
      if (pref) return { tipo: 'habilidade', ok: lista(f.habilidadesIds).includes(pref) || poderesIds.includes(pref) };
      if (d.magias[id]) return { tipo: 'magia', ok: (f.magiasIds || []).includes(id) };
      if (ix.racas[id]) return { tipo: 'raca', ok: ehRaca(ix.racas[id]) };
      if (/^(aggelus|sulfure)$/.test(id)) return { tipo: 'raca', ok: ehRaca('suraggel') && d.slug(f.heranca || '') === id };
      if (id === 'nao-humano') return { tipo: 'raca', ok: !!f.raca && !ehRaca('humano') };
      const dru = /^druida de (.+)$/i.exec(nome);
      if (dru) return { tipo: 'devoto', ok: (f.niveisClasse || {}).druida > 0 && !!f.divindade && d.slug(dru[1]) === f.divindade.id };
      const dev = !/deus maior/.test(nome) && /^devoto (?:de |do |da )?(.+)$/i.exec(nome);
      if (dev) {
        const alvos = dev[1].split(/\s*(?:,| ou )\s*/).map((x) => d.slug(x.replace(/^(de|do|da) /, '')));
        return { tipo: 'devoto', ok: !!f.divindade && alvos.some((a) => a === f.divindade.id || a === d.slug(f.divindade.nome)) };
      }
      if (/^devoto$/i.test(nome)) return { tipo: 'devoto', ok: !!f.divindade };
      if (/^devoto de um deus maior$/i.test(nome)) return { tipo: 'devoto', ok: !!f.divindade && !f.divindade.menor && !f.divindade.skyfall && !DEVOCOES_ESPECIAIS[f.divindade.id] };
      if (/^(bruxo|feiticeiro|mago)$/i.test(nome)) return { tipo: 'caminho', ok: f.caminho === id };
      if (id === 'montaria' || id === 'bastiao') return { tipo: 'caminho', ok: f.escolhas ? d.slug(f.escolhas['classe.caminho-do-cavaleiro:caminho'] || '') === id : false };
      return null;
    };
    const avaliar = (c) => {
      let m;
      if ((m = /^(For|Des|Con|Int|Sab|Car)\s+(-?–?\d+)$/i.exec(c))) {
        const a = m[1].toLowerCase();
        const v = Number(m[2].replace('–', '-'));
        return f.atributos[a] >= v ? true : `${ABREV[a]} ${v} (você tem ${f.atributos[a]})`;
      }
      if ((m = /^treinad[oa] (?:em|na perícia) (.+)$/i.exec(c))) {
        if (/perícia escolhida/.test(c)) return true;
        const partes = m[1].split(/\s+e\s+/);
        const falta = partes.filter((p) => !p.split(/\s+ou\s+/).map((x) => x.replace(/\(.*?(parceiro).*?\)/, '').trim()).some(treinado));
        return falta.length ? 'treinado em ' + falta.join(' e ') : true;
      }
      if ((m = /^(\d+)[º°] nível(?: de personagem)?$/.exec(c))) return f.nivel >= Number(m[1]) ? true : c;
      if ((m = /^treinamento em (.+)$/i.exec(c))) return treinado(m[1]) ? true : 'treinado em ' + m[1];
      if ((m = /^(?:habilidade (?:de classe )?Magias|(?:capacidade de )?lançar (?:pelo menos uma )?magias?)\s*\(?(arcanas?|divinas?)\)?$/i.exec(c))) {
        const tipo = /^arcana/i.test(m[1]) ? 'arcana' : 'divina';
        return lista(f.tiposMagia).includes(tipo) ? true : c;
      }
      if ((m = /^(\d+)º nível(?: de| em)? (.+)$/.exec(c))) {
        const cid = d.slug(m[2]);
        if (!d.classesPorId[cid]) return null;
        const nv = f.niveisClasse ? f.niveisClasse[cid] || 0 : f.classe && f.classe.id === cid ? f.nivel : 0;
        return nv >= Number(m[1]) ? true : c + (f.niveisClasse && nv && nv !== f.nivel ? ` (você tem ${nv})` : '');
      }
      if (/^proficiência com armaduras pesadas$/i.test(c)) return f.prof.has('pesada') ? true : c;
      if (/^proficiência com escudos$/i.test(c)) return f.prof.has('escudo') ? true : c;
      if (/^proficiência com armas marciais$/i.test(c)) return f.prof.has('marcial') ? true : c;
      if (/^proficiência com armas de fogo$/i.test(c)) return f.prof.has('fogo') ? true : c;
      if (/^proficiência com a arma$/i.test(c)) return true;
      if (/^(lançar magias|habilidade de classe Magias|capacidade de lançar magias)/i.test(c)) {
        const circ = /(\d)º círculo/.exec(c);
        if (!f.conjurador) return 'lançar magias';
        return circ && f.circuloMax < Number(circ[1]) ? c : true;
      }
      if ((m = /^(?:possuir )?(?:(um|uma|dois|duas|tr[eê]s|quatro|cinco|\d+) )?(?:outros? )?poder(?:es)? da Tormenta$/i.exec(c))) {
        // o poder sendo avaliado não entra na conta (qtdTormenta = poderes da Tormenta anteriores)
        const q = m[1] ? NUMEROS[m[1].toLowerCase()] || Number(m[1]) || 1 : 1;
        return (f.qtdTormenta || 0) >= q ? true : c + ` (você tem ${f.qtdTormenta || 0})`;
      }
      if ((m = /^(?:(um|uma|dois|duas|tr[eê]s|quatro|cinco) )?(?:outros? )?poder(?:es)? da distinção$/i.exec(c))) {
        const q = m[1] ? NUMEROS[m[1].toLowerCase()] || 1 : 1;
        return (f.qtdDistincao || 0) >= q ? true : c + ` (você tem ${f.qtdDistincao || 0})`;
      }
      if ((m = /^(?:(um|uma|dois|duas|tr[eê]s) )?outros? poder(?:es)? de (.+)$/i.exec(c))) {
        // "outro poder de Combinação", "outro poder de brado": poderes cujo nome começa assim
        const q = m[1] ? NUMEROS[m[1].toLowerCase()] || 1 : 1;
        const pref = d.slug(m[2]);
        return poderesIds.filter((x) => x.startsWith(pref)).length >= q ? true : c;
      }
      if ((m = /^(um|uma|dois|duas|tr[eê]s|qualquer) poder(?:es)? de (.+)$/i.exec(c))) {
        const pref = d.slug(m[2]) + '-';
        const q = NUMEROS[m[1].toLowerCase()] || 1;
        const cid = d.slug(m[2]);
        if (d.classesPorId[cid]) return (f.poderesDeClasse || {})[cid] >= q ? true : c;
        return poderesIds.filter((x) => x.startsWith(pref)).length >= q ? true : c;
      }
      const k = conhecido(c);
      if (k) return k.ok ? true : c;
      return null;
    };
    const clausulas = txt.replace(/\.$/, '').replace(/°/g, 'º').replace(/(\d+º nível (?:de |em )?)([a-zà-ú]+) ou ([a-zà-ú]+)\b/gi, '$1$2 ou $1$3').split(/,\s*|;\s*|\s+e\s+(?=(?:For|Des|Con|Int|Sab|Car|treinad|\d+º|devoto|poder)\b)/);
    for (const c0 of clausulas) {
      const c = c0.trim().replace(/ com a arma escolhida$/, '').replace(/^e\s+/, '');
      if (!c) continue;
      const alternativas = c.split(/\s+ou\s+/);
      const r = alternativas.length > 1 && !/^treinad|^devoto/i.test(c) ? alternativas.map(avaliar) : [avaliar(c)];
      if (r.some((x) => x === true)) continue;
      if (r.every((x) => x === null)) desconhecidos.push(c);
      else faltas.push(r.find((x) => typeof x === 'string') || c);
    }
    return { ok: faltas.length === 0 && desconhecidos.length === 0 ? true : faltas.length ? false : null, faltas, desconhecidos };
  }

  /** Atributo-chave de uma classe: o das magias (com o caminho) ou o primeiro da linha "Atributo-chave". */
  function atributoChaveDaClasse(c, E, atributos) {
    if (!c) return null;
    const m = magiasDe(c, E);
    if (m) return m.atributo;
    const op = String(c.atributo || '').toLowerCase().match(/for|des|con|int|sab|car/g) || [];
    if (!op.length) return null;
    if (/ ou /.test(c.atributo) && atributos) return op.reduce((x, y) => (atributos[y] > atributos[x] ? y : x), op[0]);
    return op[0];
  }

  // ---------- cálculo principal ----------
  function calcular(estado0) {
    const estado = normalizarEstado(estado0);
    const d = D();
    const nivel = nivelDe(estado);
    const avisos = [];
    const pendencias = [];
    const E = estado.escolhas;
    const fontes = coletarFontes(estado);
    const poderesPerdidos = fontes.poderesPerdidos || [];
    poderesPerdidos.forEach((pe) => avisos.push(`O poder "${pe.id}" escolhido ${pe.origemTxt ? 'no ' + pe.origemTxt + ' ' : pe.de ? 'em ' + pe.de + ' ' : ''}não existe mais nos dados do app: escolha outro no lugar.`));
    const efeitos = [];
    fontes.forEach((f) => f.efeitos.forEach((e) => efeitos.push({ ...e, fonte: f })));
    const somar = (t, filtro) => efeitos.filter((e) => e.t === t && (!filtro || filtro(e))).reduce((s, e) => s + (e.v || 0), 0);
    const tem = (t) => efeitos.some((e) => e.t === t);
    const prog = progressao(estado);
    const classe = d.classesPorId[prog.principal] || null;
    const raca = racaAtiva(estado);
    const faixa = faixaDe(estado);
    const sky = skyfallLigado(estado);
    const dev = devocaoDe(estado);
    const origem = fontes.find((f) => f.chave === 'origem') ? d.origensPorId[estado.origem] : null;
    const classesFicha = prog.ordem.map((cid) => ({ classe: d.classesPorId[cid], nivel: prog.niveis[cid] }));
    const rotuloClasses = classesFicha.map((x) => x.classe.nome + ' ' + x.nivel).join(' / ');
    const vagasNivel = vagasDaProgressao(prog);
    const nivelDoEfeito = (e) => (e.fonte && e.fonte.classeId ? prog.niveis[e.fonte.classeId] || 0 : nivel);

    // livros desligados com escolhas ainda marcadas
    [[raca, 'raça'], [classe, 'classe'], [origem, 'origem']].forEach(([x, o]) => { if (x && !ativo(estado, x)) avisos.push(`${x.nome} (${o}) é de ${d.sigla(x.fonte)}, que está desligado no passo Início.`); });

    // atributos: base e efeitos (antes, o atributo-chave das classes é usado para resolver 'chave')
    const base = atributosBase(estado);
    const atrPrevio = { ...base };
    efeitos.filter((e) => e.t === 'atr').forEach((e) => { atrPrevio[e.a] = (atrPrevio[e.a] || 0) + e.v; });
    // 'chave' = atributo-chave da classe da fonte (ou da primeira classe que lança magias)
    const conjuradoras = classesFicha.filter((x) => x.classe.magias);
    const chavePadrao = conjuradoras.length ? magiasDe(conjuradoras[0].classe, E).atributo : atributoChaveDaClasse(classe, E, atrPrevio) || 'car';
    efeitos.forEach((e, k) => {
      if (e.a !== 'chave' && e.atr !== 'chave') return;
      const c = e.fonte && e.fonte.classeId ? d.classesPorId[e.fonte.classeId] : null;
      const a = (c && atributoChaveDaClasse(c, E, atrPrevio)) || chavePadrao;
      efeitos[k] = { ...e, ...(e.a === 'chave' ? { a } : {}), ...(e.atr === 'chave' ? { atr: a } : {}) };
    });

    // proficiências (as da classe do 1º nível, LB p. 35)
    const prof = new Set();
    (classe ? classe.proficiencias : []).forEach((p) => prof.add(p));
    efeitos.filter((e) => e.t === 'proficiencia').forEach((e) => prof.add(e.v));
    // regra da casa dos papéis: arma exótica só para quem já tem armas marciais (como o poder Proficiência, LB p. 129)
    fontes.filter((f) => f.tipo === 'papel').forEach((f) => f.escolhas.filter((e) => e.tipo === 'treinamento').forEach((e) => {
      const [t, x] = treinamentoDe(E[e.chave]);
      if (t === 'arma' && x && !prof.has('marcial')) avisos.push(`${f.nome}: arma exótica só para quem já é proficiente em armas marciais (regra da casa, como o poder Proficiência, LB p. 129).`);
    }));

    // magia: atributo-chave e círculo de cada classe que lança magias
    const altArcana = efeitos.find((e) => e.t === 'atrMagiaArcana');
    const conjuracoes = classesFicha.filter((x) => x.classe.magias).map((x) => {
      const m = magiasDe(x.classe, E);
      let atr = m.atributo;
      if (altArcana && m.tipo === 'arcana') atr = altArcana.a;
      return { classe: x.classe, nivel: x.nivel, atr, tipo: m.tipo, regras: m, circuloMax: circuloNoNivel(x.classe, x.nivel, E) };
    });
    const atrMagia = conjuracoes.length ? conjuracoes[0].atr : null;
    const conjurador = conjuracoes.length > 0;
    const circuloMax = conjuracoes.reduce((m, x) => Math.max(m, x.circuloMax), 0);

    // equipamento, antes dos atributos: itens mágicos podem aumentá-los
    const ctxEq = { prof, classe, fontes, efeitos, nivel, classesIds: prog.ordem, origem };
    const eq = montarItens(estado, ctxEq);
    const limiteVestidos = 4 + somar('vestidos');
    const doItens = efeitosDeItens(eq.itens, { limiteVestidos, prof, classesIds: prog.ordem, circuloMax });
    doItens.efeitos.forEach((e) => efeitos.push(e));
    if (doItens.vestidos > limiteVestidos) avisos.push(`${doItens.vestidos} itens vestidos com efeito; só ${limiteVestidos} dão benefício (LB p. 141). Desmarque "em uso" nos que sobram.`);

    // atributos
    const atributos = { ...base };
    const atrDetalhe = Object.fromEntries(ATRS.map((a) => [a, [{ de: 'Base', v: base[a], tipo: 'base' }]]));
    efeitos.filter((e) => e.t === 'atr').forEach((e) => { atributos[e.a] += e.v; atrDetalhe[e.a].push({ de: e.fonte.nome, v: e.v, tipo: e.fonte.tipo }); });
    const metodo = metodoDe(estado);
    const gastos = ['pontos', 'pontos-variados'].includes(metodo) ? pontosGastos(base) : null;
    const pontosTotal = pontosDoMetodo(estado);
    ATRS.forEach((a) => { if (atributos[a] < -5) avisos.push(`${NOME_ATR[a]} abaixo de –5 tem efeito extremo (LB p. 17)${a === 'car' ? ': com Car menor que –5 por poderes da Tormenta, o personagem vira NPC (LB p. 136)' : ''}.`); });

    // treinamento (ordem: classe fixa → origem → o resto)
    const treinadas = [];
    const treinoFonte = {};
    const treinoChave = {};
    const repetidas = [];
    const maisDois = [];
    const origemRepetida = [];
    const fasesTreino = [
      efeitos.filter((e) => e.t === 'treino' && e.fixa),
      efeitos.filter((e) => e.t === 'treino' && e.fonte.origem),
      efeitos.filter((e) => e.t === 'treino' && !e.fixa && !e.fonte.origem && !e.ouMais2),
      // a trilha vem no 2º nível, depois das perícias do 1º: já treinada, vira +2 (Skyfall p. 24)
      efeitos.filter((e) => e.t === 'treino' && !e.fixa && !e.fonte.origem && e.ouMais2),
    ];
    fasesTreino.forEach((l) => l.forEach((e) => {
      if (treinadas.includes(e.p)) {
        // Skyfall: a perícia da trilha já treinada vira +2 (Skyfall p. 24)
        if (e.ouMais2) maisDois.push({ p: e.p, de: e.fonte.nome });
        // origem heroica ou regional: treina outra perícia de classe no lugar (Heróis p. 46; Atlas p. 470)
        else if (e.fonte.origem && e.fonte.fixa) origemRepetida.push(e.p);
        else repetidas.push({ p: e.p, de: e.fonte.nome });
        return;
      }
      treinadas.push(e.p);
      treinoFonte[e.p] = e.fonte.nome;
      treinoChave[e.p] = e.fonte.tipo === 'pericias-classe' ? 'classe' : e.fonte.tipo === 'pericias-int' ? 'int' : e.fonte.origem ? 'origem' : e.fonte.raca ? 'raca' : 'outro';
    }));
    repetidas.forEach((r) => avisos.push(`${nomePericia(r.p)} foi escolhida duas vezes (${r.de}). Troque uma das escolhas.`));
    const qtdSubstitutas = Math.max(0, origemRepetida.length - lista(E['origem:substitutas']).length) + lista(E['origem:substitutas']).length;
    if (origemRepetida.length) {
      const subs = lista(E['origem:substitutas']).filter(Boolean);
      if (subs.length < origemRepetida.length) pendencias.push({ passo: 'origem', texto: `A origem treina ${origemRepetida.map(nomePericia).join(', ')}, que você já tinha: escolha outra perícia de classe no lugar` });
    }

    // Especialista do ladino (LB p. 74): perícias treinadas em número igual à Int
    const qtdEspecialista = Math.max(1, atributos.int);
    const fonteEspecialista = fontes.find((f) => f.habId === 'especialista' && f.classeId === 'ladino');
    const especialistaEscolhidas = fonteEspecialista ? [...new Set(lista(E['classe:especialista']))] : [];
    const especialistas = especialistaEscolhidas.filter((p) => treinadas.includes(p)).slice(0, qtdEspecialista);
    if (fonteEspecialista) {
      fonteEspecialista.especialistas = especialistas;
      if (especialistas.length) fonteEspecialista.resumo = `${fonteEspecialista.resumo} (${especialistas.map(nomePericia).join(', ')})`;
      else pendencias.push({ passo: 'pericias', texto: `Especialista: escolha ${qtdEspecialista} perícia(s) treinada(s)` });
    }

    // armadura e escudo vestidos
    const emUso = eq.itens.filter((i) => i.usavel && i.emUso);
    const armadura = emUso.find((i) => i.categoria === 'armadura');
    const escudo = emUso.find((i) => i.categoria === 'escudo');
    if (emUso.filter((i) => i.categoria === 'armadura').length > 1) avisos.push('Mais de uma armadura marcada como "em uso"; só a primeira conta.');
    if (emUso.filter((i) => i.categoria === 'escudo').length > 1) avisos.push('Mais de um escudo marcado como "em uso"; só o primeiro conta.');
    const pesada = !!(armadura && armadura.dados && armadura.dados.peso === 'pesada');
    if (pesada && !prof.has('pesada')) avisos.push(`Você não é proficiente com armaduras pesadas: a penalidade de ${armadura.nome} vale também nos testes de ataque e em todas as perícias de For e Des (LB p. 152).`);
    if (escudo && !prof.has('escudo')) avisos.push(`Você não é proficiente com escudos: a penalidade de ${escudo.nome} vale também nos testes de ataque e em todas as perícias de For e Des (LB p. 152).`);
    if (classe && classe.semArmadura && armadura) avisos.push(`${classe.nome} começa sem armadura.`);
    if (complicacaoTem(fontes, 'semArmadura') && armadura) avisos.push('De Peito Aberto: você não usa armadura (Heróis p. 285).');

    // efeitos que dependem da armadura vestida
    const condicaoOk = (e) => !(e.semPesada && pesada) && !(e.soPesada && !pesada) && !(e.comArmadura && !armadura) && !(e.semArmadura && armadura) && !(e.armadura && !(armadura && armadura.ref === e.armadura));
    for (let i = efeitos.length - 1; i >= 0; i--) if (!condicaoOk(efeitos[i])) efeitos.splice(i, 1);
    // Encouraçado (LB p. 128): +2 por outro poder que tenha Encouraçado como pré-requisito
    {
      const iEnc = efeitos.findIndex((e) => e.t === 'defesa' && e.fonte && e.fonte.poder && e.fonte.poder.id === 'encouracado');
      if (iEnc >= 0) {
        const dependentes = fontes.filter((f) => f.tipo === 'poder' && f.poder && /Encouraçado/.test(f.poder.preRequisito || '')).length;
        if (dependentes) efeitos[iEnc] = { ...efeitos[iEnc], v: efeitos[iEnc].v + 2 * dependentes };
      }
    }

    // carga (LB p. 141): 10 espaços + 2 por ponto de Força (–1 por ponto negativo)
    const forca = atributos.for;
    const limiteCargaDet = [{ de: 'base', v: 10 }, { de: 'For', v: forca >= 0 ? 2 * forca : forca }];
    efeitos.filter((e) => e.t === 'carga').forEach((e) => limiteCargaDet.push({ de: e.fonte ? e.fonte.nome : 'carga', v: e.v }));
    efeitos.filter((e) => e.t === 'cargaAtr').forEach((e) => limiteCargaDet.push({ de: `${ABREV[e.a]} (${e.fonte ? e.fonte.nome : ''})`, v: atributos[e.a] }));
    const limiteCarga = limiteCargaDet.reduce((s, x) => s + x.v, 0);
    const carga = eq.itens.reduce((s, i) => s + (i.espacos || 0), 0);
    // regra da mesa, opcional: não contar carga (a mesa ignora peso); a carga continua anotada, sem penalidade
    const cargaIgnorada = !!(estado.equipamento && estado.equipamento.ignorarCarga);
    const sobrecarregado = !cargaIgnorada && carga > limiteCarga;
    if (cargaIgnorada) { /* sem aviso */ }
    else if (carga > 2 * limiteCarga) avisos.push(`Carga ${dec(carga)} passa do dobro do limite (${2 * limiteCarga}): impossível carregar tudo.`);
    else if (sobrecarregado) avisos.push(`Sobrecarregado: ${dec(carga)} de ${limiteCarga} espaços (penalidade de armadura –5 e –3m de deslocamento).`);

    // penalidade de armadura
    const penArmadura = (armadura ? armadura.dados.penalidade || 0 : 0) + (escudo ? escudo.dados.penalidade || 0 : 0) + (sobrecarregado ? -5 : 0) + somar('penArmadura');
    const penNaoProf = (pesada && !prof.has('pesada') ? armadura.dados.penalidade || 0 : 0) + (escudo && !prof.has('escudo') ? escudo.dados.penalidade || 0 : 0);

    // perícias (LB p. 114): ½ nível + atributo + treino (+2/+4/+6) + outros
    const metade = Math.floor(nivel / 2);
    const treinoV = treinoBonus(nivel);
    // Turrão (Heróis p. 287): sem o ½ nível nas não treinadas
    const turrao = complicacaoTem(fontes, 'semMeioNivelNaoTreinadas');
    const linhasPericia = [];
    const atrDaPericia = (p) => {
      let a = p.atributo;
      const troca = efeitos.find((e) => e.t === 'atrPericia' && e.p === p.id);
      if (troca) a = troca.a;
      efeitos.filter((e) => e.t === 'atrPericiaMax' && e.p === p.id).forEach((e) => { if (atributos[e.a] > atributos[a]) a = e.a; });
      return a;
    };
    const resistContra = efeitos.filter((e) => e.t === 'resistContra');
    const linhaDe = (p, idCompleto) => {
      const a = atrDaPericia(p);
      const treinada = treinadas.includes(idCompleto);
      const det = [];
      let outros = 0;
      efeitos.filter((e) => e.t === 'pericia' && (e.p === p.id || e.p === idCompleto)).forEach((e) => { outros += e.v; det.push({ de: e.fonte.nome, v: e.v }); });
      maisDois.filter((x) => x.p === idCompleto).forEach((x) => { outros += 2; det.push({ de: x.de + ' (já treinada)', v: 2 }); });
      efeitos.filter((e) => e.t === 'somaAtrPericia' && e.p === p.id).forEach((e) => { const v = e.limitadoNivel ? Math.min(atributos[e.a], nivel) : atributos[e.a]; outros += v; det.push({ de: `${e.fonte.nome} (${ABREV[e.a]})`, v }); });
      if (['fortitude', 'reflexos', 'vontade'].includes(p.id)) efeitos.filter((e) => e.t === 'resist').forEach((e) => { outros += e.v; det.push({ de: e.fonte.nome, v: e.v }); });
      if (penArmadura && p.penalidadeArmadura) { outros += penArmadura; det.push({ de: 'Penalidade de armadura', v: penArmadura }); }
      else if (penNaoProf && ['for', 'des'].includes(a)) { outros += penNaoProf; det.push({ de: 'Armadura/escudo sem proficiência', v: penNaoProf }); }
      const treino = treinada ? treinoV : 0;
      const meio = !treinada && turrao ? 0 : metade;
      return {
        id: idCompleto, base: p.id, nome: nomePericia(idCompleto), atributo: a, metadeNivel: meio, atrValor: atributos[a],
        treinada, treino, outros, total: meio + atributos[a] + treino + outros, detalhes: det,
        somenteTreinada: p.somenteTreinada, penalidadeArmadura: p.penalidadeArmadura, fonteTreino: treinoFonte[idCompleto] || null,
        utilizavel: treinada || !p.somenteTreinada,
        notas: ['fortitude', 'reflexos', 'vontade'].includes(p.id) ? resistContra.map((e) => `${sinal(e.v)} contra ${e.contra} (${e.fonte.nome})`) : [],
      };
    };
    d.pericias.forEach((p) => {
      if (p.id === 'oficio') {
        const ofs = treinadas.filter((t) => t.startsWith('oficio:'));
        if (!ofs.length) linhasPericia.push(linhaDe(p, 'oficio'));
        ofs.forEach((o) => linhasPericia.push(linhaDe(p, o)));
      } else linhasPericia.push(linhaDe(p, p.id));
    });
    const pericia = (id) => linhasPericia.find((l) => l.id === id) || linhasPericia.find((l) => l.base === id);

    // PV (LB p. 35): PV iniciais + Con no 1º nível; PV por nível + Con nos seguintes (mínimo 1 por nível)
    let pv = null;
    const pvDet = [];
    if (classe) {
      const con = atributos.con;
      pvDet.push({ de: `${classe.nome} (1º nível)`, v: classe.pv1 }, { de: 'Constituição', v: con });
      let total = classe.pv1 + con;
      classesFicha.forEach(({ classe: c, nivel: nc }) => {
        const q = c.id === classe.id ? nc - 1 : nc;
        if (q <= 0) return;
        const v = q * Math.max(1, c.pvNivel + con);
        total += v;
        const cada = `${c.pvNivel} ${con >= 0 ? '+' : '–'} ${Math.abs(con)} Con cada${c.pvNivel + con < 1 ? ', mínimo 1' : ''}`;
        pvDet.push({ de: prog.multiclasse ? `${c.nome}, ${q} ${q > 1 ? 'níveis' : 'nível'}${c.id === classe.id ? ' seguinte' + (q > 1 ? 's' : '') : ''} (${cada})` : `Níveis 2 a ${nivel} (${cada})`, v });
      });
      efeitos.filter((e) => e.t === 'pv1' || e.t === 'pv').forEach((e) => { total += e.v; pvDet.push({ de: e.fonte.nome, v: e.v }); });
      efeitos.filter((e) => e.t === 'pvNivel').forEach((e) => { const v = e.v * nivelDoEfeito(e); total += v; pvDet.push({ de: e.fonte.nome, v }); });
      efeitos.filter((e) => e.t === 'pvNivelSeguinte').forEach((e) => { if (nivel > 1) { total += e.v * (nivel - 1); pvDet.push({ de: e.fonte.nome, v: e.v * (nivel - 1) }); } });
      efeitos.filter((e) => e.t === 'pvAtr').forEach((e) => { total += atributos[e.a]; pvDet.push({ de: `${e.fonte.nome} (${ABREV[e.a]})`, v: atributos[e.a] }); });
      efeitos.filter((e) => e.t === 'pvAtrNivel').forEach((e) => { const v = atributos[e.a] * nivelDoEfeito(e); total += v; pvDet.push({ de: `${e.fonte.nome} (${ABREV[e.a]} × nível)`, v }); });
      pv = Math.max(1, total);
    }

    // PM (LB p. 35): PM por nível de cada classe somados; quem lança magias soma o atributo-chave
    let pm = null;
    const pmDet = [];
    if (classe) {
      let total = 0;
      classesFicha.forEach(({ classe: c, nivel: nc }) => {
        const v = c.pmNivel * nc;
        total += v;
        pmDet.push({ de: nc > 1 || prog.multiclasse ? `${c.nome} (${c.pmNivel} × ${nc} níve${nc > 1 ? 'is' : 'l'})` : c.nome, v });
      });
      const atrsNosPM = new Set();
      conjuracoes.forEach((x) => { if (atrsNosPM.has(x.atr)) return; atrsNosPM.add(x.atr); total += atributos[x.atr]; pmDet.push({ de: `Magias (${ABREV[x.atr]})`, v: atributos[x.atr] }); });
      efeitos.filter((e) => e.t === 'pm').forEach((e) => { total += e.v; pmDet.push({ de: e.fonte.nome, v: e.v }); });
      efeitos.filter((e) => e.t === 'pmNivel').forEach((e) => { const v = e.v * nivelDoEfeito(e); total += v; pmDet.push({ de: e.fonte.nome, v }); });
      efeitos.filter((e) => e.t === 'pmMeioNivel').forEach((e) => { const v = e.v * Math.floor(nivelDoEfeito(e) / 2); if (v) { total += v; pmDet.push({ de: e.fonte.nome, v }); } });
      // o mesmo atributo não soma duas vezes nos PM (LB p. 226)
      efeitos.filter((e) => e.t === 'pmAtr').forEach((e) => {
        if (atrsNosPM.has(e.a)) return;
        atrsNosPM.add(e.a);
        total += atributos[e.a]; pmDet.push({ de: `${e.fonte.nome} (${ABREV[e.a]})`, v: atributos[e.a] });
      });
      pm = Math.max(0, total);
    }

    // Defesa (LB p. 106): 10 + Des + armadura + escudo + outros
    const somasDeAtributo = (atrBase) => {
      const porAtr = {};
      const guardar = (a, v, de) => { if (a === atrBase || !v) return; if (!porAtr[a] || v > porAtr[a].v) porAtr[a] = { v, de: `${de} (${ABREV[a]})` }; };
      if (!pesada) efeitos.filter((e) => e.t === 'defesaAtrLimitado').forEach((e) => guardar(e.a, Math.max(0, Math.min(atributos[e.a], nivel)), e.fonte.nome));
      efeitos.filter((e) => e.t === 'defesaSomaAtr').forEach((e) => guardar(e.a, atributos[e.a], e.fonte.nome));
      return Object.values(porAtr);
    };
    const somaCom = (a) => (a ? atributos[a] : 0) + somasDeAtributo(a).reduce((s, x) => s + x.v, 0);
    let atrDef = 'des';
    const alternativo = efeitos.find((e) => e.t === 'defesaAtrAlternativo');
    if (alternativo && !pesada && somaCom(alternativo.a) > somaCom('des')) atrDef = alternativo.a;
    let valorAtrDef = atributos[atrDef];
    if (pesada) {
      // armadura pesada não soma Destreza na Defesa (LB p. 152), salvo efeitos que dizem que sim
      const brilhante = efeitos.find((e) => e.t === 'defesaAtrPesada');
      const limiteDes = armadura.dados.desNaDefesa || 0;
      if (brilhante && atributos[brilhante.a] > 0) { atrDef = brilhante.a; valorAtrDef = atributos[brilhante.a]; }
      // mitral, casco de monstro ou Delicada: até N pontos de Des mesmo com armadura pesada (LB pp. 164–166)
      else if (limiteDes) { atrDef = 'des'; valorAtrDef = Math.min(atributos.des, limiteDes); }
      else { atrDef = null; valorAtrDef = 0; }
    }
    const bonusArmadura = armadura ? armadura.dados.defesa || 0 : 0;
    const bonusEscudo = escudo ? (escudo.dados.defesa || 0) + somar('escudoBonus') : 0;
    let defOutros = 0;
    const defDet = [];
    efeitos.filter((e) => e.t === 'defesa').forEach((e) => { defOutros += e.v; defDet.push({ de: e.fonte.nome, v: e.v }); });
    somasDeAtributo(atrDef).forEach((x) => { defOutros += x.v; defDet.push(x); });
    const defesa = { total: 10 + valorAtrDef + bonusArmadura + bonusEscudo + defOutros, atributo: atrDef, valorAtributo: valorAtrDef, armadura: bonusArmadura, escudo: bonusEscudo, outros: defOutros, detalhes: defDet, nomeArmadura: armadura && armadura.nome, nomeEscudo: escudo && escudo.nome, penalidade: penArmadura, pesada };

    // tamanho (raça, efeitos e faixa etária relativa)
    let tamanho = (efeitos.filter((e) => e.t === 'tamanho').pop() || {}).v || (raca && /^(Minúsculo|Pequeno|Médio|Grande|Enorme)/.exec(raca.tamanho || '') ? /^(Minúsculo|Pequeno|Médio|Grande|Enorme)/.exec(raca.tamanho)[1] : 'Médio');
    const relTam = somar('tamanhoRelativo');
    if (relTam) { const k = TAMANHOS.indexOf(tamanho); if (k >= 0) tamanho = TAMANHOS[Math.max(0, Math.min(TAMANHOS.length - 1, k + relTam))]; }

    // deslocamento (LB p. 106): da raça, –3m com armadura pesada ou sobrecarregado
    const deslRaca = raca && typeof raca.deslocamento === 'number' ? raca.deslocamento : raca && /(\d+)\s*m/.exec(raca.deslocamento || '') ? Number(/(\d+)\s*m/.exec(raca.deslocamento)[1]) : 9;
    const baseDesl = (efeitos.filter((e) => e.t === 'deslocBase').pop() || {}).v || deslRaca;
    let deslocamento = baseDesl + somar('desloc');
    const semReducao = tem('semReducaoArmadura');
    if (pesada && !semReducao && !tem('semReducaoArmaduraPesada')) deslocamento -= 3;
    if (!semReducao) deslocamento += somar('deslocArmadura');
    if (sobrecarregado && !semReducao) deslocamento -= 3;
    if (complicacaoTem(fontes, 'deslocamentoMetade')) deslocamento = Math.floor(deslocamento / 2 / 1.5) * 1.5;
    const deslocamentosEspeciais = [];
    efeitos.filter((e) => e.t === 'deslocTipo').forEach((e) => { const x = deslocamentosEspeciais.find((y) => y.tipo === e.tipo); if (x) x.v = Math.max(x.v, e.v); else deslocamentosEspeciais.push({ tipo: e.tipo, v: e.v, de: e.fonte.nome }); });
    deslocamentosEspeciais.forEach((x) => { x.tipo = { natacao: 'natação', escalada: 'escalada', voo: 'voo', escavacao: 'escavação' }[x.tipo] || x.tipo; });

    // ataques
    const ataqueGeral = somar('ataque');
    const danoCorpo = somar('danoCorpo');
    const danoTodos = somar('danoTodos');
    const danoDistancia = somar('danoDistancia');
    const critMais = somar('criticoCorpo');
    const danoAtrLim = efeitos.filter((e) => e.t === 'danoAtrLimitado');
    const acuidade = tem('acuidade');
    const arremessoPotente = tem('arremessoPotente');
    const extrasCorpo = efeitos.filter((e) => e.t === 'danoExtraCorpo').map((e) => e.texto);
    const luta = pericia('luta');
    const pontaria = pericia('pontaria');
    // armas, e itens que servem de arma (pé de cabra, tocha, cajado arcano; LB pp. 155–160)
    const armaDe = (i) => (i.categoria === 'arma' ? i.dados : i.dados && i.dados.armaDados ? i.dados.armaDados : null);
    const ataques = eq.itens.filter((i) => { const w = armaDe(i); return w && w.dano; }).map((i) => {
      const w = armaDe(i);
      const props = w.propriedades || [];
      const distancia = w.proposito === 'distancia';
      const arremesso = props.includes('arremesso');
      let atrAtaque = distancia ? 'des' : 'for';
      let atrDano = distancia ? (arremesso ? 'for' : null) : 'for';
      const leveOuAgil = w.empunhadura === 'leve' || props.includes('agil');
      // Acuidade com Arma (LB p. 125): Des no ataque e no dano com armas leves, ágeis ou de arremesso
      if (acuidade && (leveOuAgil || arremesso) && atributos.des > atributos.for) { atrAtaque = 'des'; atrDano = 'des'; }
      if (arremesso && arremessoPotente && atributos.for > atributos[atrAtaque]) atrAtaque = 'for';
      const pericia_ = distancia ? pontaria : luta;
      let teste = pericia_.total - atributos[pericia_.atributo] + atributos[atrAtaque];
      const notas = [];
      teste += ataqueGeral;
      let proficiente = w.proficiencia === 'simples' || w.proficiencia === 'natural' || prof.has(w.proficiencia) || prof.has(w.id);
      // machado de pedra: só as armas da lista (Heróis p. 34); inovador: só itens superiores ou mágicos (Heróis p. 32)
      if (classe && classe.armasPermitidas && !i.natural) proficiente = classe.armasPermitidas.includes(w.id) || prof.has(w.id);
      if (classe && classe.soProficienteSuperior && !i.natural && !(i.possuido && (lista(i.melhorias).length || i.magico))) proficiente = false;
      if (!proficiente) { teste -= 5; notas.push('não proficiente –5'); }
      if (armadura && pesada && !prof.has('pesada')) { teste += armadura.dados.penalidade || 0; notas.push('armadura sem proficiência'); }
      let danoBonus = atrDano ? atributos[atrDano] : 0;
      if (!distancia) danoBonus += danoCorpo;
      else danoBonus += danoDistancia;
      danoBonus += danoTodos;
      danoAtrLim.forEach((e) => {
        const vale = e.arma === 'distancia' ? distancia : e.arma === 'leveAgil' ? !distancia && leveOuAgil : !distancia && leveOuAgil;
        const v = vale ? Math.max(0, Math.min(atributos[e.a], nivel)) : 0;
        if (v) { danoBonus += v; notas.push(`${e.fonte.nome} +${v}`); }
      });
      efeitos.filter((e) => e.t === 'armaBonus' && e.arma === w.id).forEach((e) => { teste += e.ataque || 0; danoBonus += e.dano || 0; });
      const tipoArma = { todas: true, disparo: distancia && !arremesso, duasMaos: !distancia && w.empunhadura === 'duas', alongada: props.includes('alongada'), arremesso, exotica: w.proficiencia === 'exotica', fogo: w.proficiencia === 'fogo' || w.categoriaArma === 'fogo', umaMaoCorpo: !distancia && !i.natural && (w.empunhadura === 'leve' || w.empunhadura === 'uma'), natural: !!i.natural, corpo: !distancia, distancia, leve: w.empunhadura === 'leve', ancestral: !!i.ancestral, ancestralCorpo: !!i.ancestral && !distancia };
      let margemPoderes = 0;
      let multPoderes = 0;
      efeitos.filter((e) => e.t === 'armaCond').forEach((e) => {
        const nome = e.fonte ? e.fonte.nome : '';
        const at = e.ataque || 0;
        const dn = (e.dano || 0) + (e.danoAtr ? atributos[e.danoAtr] : 0);
        const partes = (x, y) => [x ? `${sinal(x)} no ataque` : '', y ? `${sinal(y)} no dano` : ''].filter(Boolean).join(' e ');
        if (!tipoArma[e.alvo]) return;
        if (e.nota) { notas.push(`${nome}: ${e.nota}`); return; }
        // outro atributo no teste de ataque, se for maior (Kyudo: Sab em vez de Des à distância)
        if (e.atrAtaque) { if (atributos[e.atrAtaque] > atributos[atrAtaque]) { teste += atributos[e.atrAtaque] - atributos[atrAtaque]; notas.push(`${nome}: ${ABREV[e.atrAtaque]} no ataque`); atrAtaque = e.atrAtaque; } return; }
        // atributo no dano, limitado pelo nível (Ataque Disciplinado); duasMaos: só empunhando com as duas mãos (Avalanche das Três Mãos)
        if (e.danoAtrLim) {
          const v = Math.max(0, Math.min(atributos[e.danoAtrLim], nivel));
          if (!v) return;
          if (e.duasMaos && w.empunhadura !== 'duas') { if (String(w.dano).includes('/')) notas.push(`${nome}: +${v} no dano usando com as duas mãos`); return; }
          danoBonus += v; notas.push(`${nome} +${v} no dano`); return;
        }
        // multiplicador de crítico (Espírito Incisivo, Shogun)
        if (e.mult) { multPoderes += e.mult; notas.push(`${nome}: multiplicador +${e.mult}`); return; }
        teste += at; danoBonus += dn; margemPoderes += e.margem || 0;
        const txt = [partes(at, dn), e.margem ? `margem de ameaça +${e.margem}` : ''].filter(Boolean).join(', ');
        if (txt) notas.push(`${nome} ${txt}`);
      });
      const mods = i.mods || {};
      teste += mods.ataque || 0;
      danoBonus += mods.dano || 0;
      const extras = [...(w.extra ? [w.extra] : []), ...(mods.extra || []), ...(distancia ? [] : extrasCorpo)];
      const passosArma = efeitos.filter((e) => e.t === 'armaPasso' && e.arma === w.id).reduce((s, e) => s + e.v, 0);
      const dadosBase = passoDano(mods.danoBase || w.dano, passosArma);
      efeitos.filter((e) => e.t === 'armaPasso' && e.arma === w.id).forEach((e) => notas.push(`${e.fonte.nome}: dano +1 passo`));
      const dano = dadosBase + (danoBonus ? (danoBonus > 0 ? '+' : '') + danoBonus : '') + extras.map((x) => '+' + x.split(' ')[0]).join('');
      extras.filter((x) => / /.test(x)).forEach((x) => notas.push('+' + x));
      (mods.notas || []).forEach((n) => notas.push(n));
      let critico = w.critico || 'x2';
      if (mods.margemDobra) critico = dobrarMargem(critico);
      if (mods.margem) critico = aumentarMargem(critico, mods.margem);
      if (margemPoderes) critico = aumentarMargem(critico, margemPoderes);
      if (critMais && (!distancia || arremesso)) critico = aumentarMultiplicador(critico, critMais);
      if (mods.mult) critico = aumentarMultiplicador(critico, mods.mult);
      if (multPoderes) critico = aumentarMultiplicador(critico, multPoderes);
      if (props.includes('arremessavel')) notas.push(`arremesso: Pontaria ${sinal(pontaria.total - atributos[pontaria.atributo] + atributos[acuidade && atributos.des > atributos.for ? 'des' : 'des'] + ataqueGeral + (mods.ataque || 0))}`);
      return {
        nome: i.nome, teste, testeTexto: sinal(teste), dano, critico, alcance: passoAlcance(w.alcance, mods.alcance) || '—',
        tipo: mods.tipo || w.tipo || '', espacos: i.espacosUn, notas, distancia, chave: i.chave,
        base: { dados: dadosBase, bonus: danoBonus, extras, atrAtaque, atrDano, corpo: !distancia, distancia, arremesso: arremesso || props.includes('arremessavel'), tipo: mods.tipo || w.tipo || '', leveOuAgil, magica: !!(mods.ataque || mods.dano || i.magico) },
      };
    });

    // magias (LB pp. 170–173): cada classe com sua lista, seu círculo, suas magias e limite de PM igual ao nível nela
    const magiasConhecidas = [];
    const cdBase = 10 + Math.floor(nivel / 2);
    const cdArcana = somar('cdArcana');
    const cdFortalecida = tem('cdMagiaFortalecida') ? (circuloMax >= 4 ? 2 : 1) : 0;
    const cdTodas = somar('cdMagias', (e) => !e.tipoMagia);
    const cdPorTipo = (tipo) => somar('cdMagias', (e) => e.tipoMagia === tipo);
    const daConjuracao = (t, cj, i) => efeitos.filter((e) => e.t === t && (e.fonte.classeId ? e.fonte.classeId === cj.classe.id : i === 0)).reduce((s, e) => s + (e.v || 0), 0);
    conjuracoes.forEach((cj, i) => {
      const c = cj.classe;
      cj.lista = listaDeMagiasDaClasse(estado, c, cj.circuloMax);
      cj.qtd = magiasDaClasseNoNivel(c, cj.nivel, E) + daConjuracao('magiasExtras', cj, i);
      cj.foraPermitidas = daConjuracao('magiasForaLista', cj, i);
      cj.cd = cdBase + atributos[cj.atr] + (cj.tipo === 'arcana' ? cdArcana : 0) + cdFortalecida + cdTodas + cdPorTipo(cj.tipo);
      const nomeDe = (t) => { const e = efeitos.find((x) => x.t === t); return e ? e.fonte.nome : t; };
      cj.cdDet = [{ de: ABREV[cj.atr], v: atributos[cj.atr] }];
      if (cj.tipo === 'arcana') efeitos.filter((e) => e.t === 'cdArcana').forEach((e) => cj.cdDet.push({ de: e.fonte.nome, v: e.v }));
      if (cdFortalecida) cj.cdDet.push({ de: nomeDe('cdMagiaFortalecida'), v: cdFortalecida });
      efeitos.filter((e) => e.t === 'cdMagias' && (!e.tipoMagia || e.tipoMagia === cj.tipo)).forEach((e) => cj.cdDet.push({ de: e.fonte.nome, v: e.v }));
      cj.limitePM = cj.nivel;
      cj.limiteDet = [];
      if (tem('limitePMAtr')) { cj.limitePM = Math.max(1, cj.limitePM + atributos[cj.atr]); cj.limiteDet.push({ de: `${ABREV[cj.atr]} (${nomeDe('limitePMAtr')})`, v: atributos[cj.atr] }); }
      cj.esoterico = melhorEsoterico(eq.itens, c, cj.tipo);
      if (cj.esoterico) {
        cj.cd += cj.esoterico.cd; cj.limitePM += cj.esoterico.limite;
        if (cj.esoterico.cd) cj.cdDet.push({ de: cj.esoterico.nome.toLowerCase(), v: cj.esoterico.cd });
        if (cj.esoterico.limite) cj.limiteDet.push({ de: cj.esoterico.nome.toLowerCase(), v: cj.esoterico.limite });
      }
      // escolas (bardo, druida: três, escolha permanente; LB pp. 44, 62)
      if (cj.regras.escolas) {
        const ch2 = chaveEscolas(c.id, prog.principal);
        const esc = lista(E[ch2]);
        if (esc.length < cj.regras.escolas) pendencias.push({ passo: 'magias', texto: `${c.nome}: escolha ${cj.regras.escolas} escolas de magia` });
      }
      cj.escolhidas = magiasEscolhidasDe(estado, c.id).filter((id) => d.magias[id]);
      const quando = prog.multiclasse ? `com ${cj.nivel} níve${cj.nivel > 1 ? 'is' : 'l'} de ${c.nome.toLowerCase()}` : `no ${nivel}º nível`;
      const deQuem = conjuracoes.length > 1 ? ` de ${c.nome.toLowerCase()}` : '';
      let foraUsadas = 0;
      cj.escolhidas.forEach((id) => {
        const m = d.magias[id];
        const circ = m.circulo || 1;
        const naLista = !cj.lista || cj.lista.ids.includes(id);
        if (magiasConhecidas.find((x) => x.id === id)) avisos.push(`${m.nome} foi escolhida em duas classes; troque uma delas no passo Magias.`);
        // divina aprendida pela Linhagem Abençoada: continua divina (fora da lista arcana daquele círculo)
        const soDivina = cj.tipo === 'arcana' && !lista((d.listas.arcana || {})[String(circ)]).includes(id) && lista((d.listas.divina || {})[String(circ)]).includes(id);
        magiasConhecidas.push({ id, nome: m.nome, circulo: circ, custo: CUSTO_CIRCULO[circ], atributo: cj.atr, cd: cj.cd, de: c.nome, classeId: c.id, magia: m, foraDaLista: !naLista, tipo: soDivina ? 'divina' : cj.tipo });
        if (circ > cj.circuloMax) avisos.push(`${m.nome} é de ${circ}º círculo; ${quando} você lança até o ${cj.circuloMax}º.`);
        else if (!naLista && cj.lista) { foraUsadas++; if (foraUsadas > cj.foraPermitidas) avisos.push(`${m.nome} não está na sua lista de magias (${cj.lista.nome}).`); }
        if (!ativo(estado, m)) avisos.push(`${m.nome} é de ${d.sigla(m.fonte)}, que está desligado.`);
      });
      if (c.id === 'arcanista' && divinasDaLinhagemAbencoada(estado) && !livroAtivo(estado, 'deuses')) avisos.push('A Linhagem Abençoada é de Deuses de Arton, que está desligado.');
      if (cj.escolhidas.length < cj.qtd) pendencias.push({ passo: 'magias', texto: `Escolha ${cj.qtd - cj.escolhidas.length} magia(s)${deQuem}` });
      if (cj.escolhidas.length > cj.qtd) avisos.push(`Você escolheu ${cj.escolhidas.length} magias${deQuem}, mas conhece ${cj.qtd} ${quando}.`);
    });
    const cj0 = conjuracoes[0] || null;
    const qtdMagias = cj0 ? cj0.qtd : 0;
    const magiasForaPermitidas = cj0 ? cj0.foraPermitidas : somar('magiasForaLista');
    const reducoes = efeitos.filter((e) => e.t === 'custoMagias');
    efeitos.filter((e) => e.t === 'magia').forEach((e) => {
      const m = d.magias[e.id];
      if (!m) return;
      const repetida = magiasConhecidas.find((x) => x.id === e.id);
      // Skyfall: magia de legado aprendida de novo custa –1 PM (Skyfall p. 8)
      const menos1 = e.fonte.magiaMenos1PM || (e.fonte.poder && e.fonte.poder.magiaMenos1PM);
      if (repetida && menos1) { reducoes.push({ t: 'custoMagias', v: 1, magia: e.id, cumulativo: true, fonte: e.fonte }); return; }
      if (repetida) avisos.push(`${m.nome} já vem de ${e.fonte.nome}; troque essa escolha de magia de classe.`);
      // magia de trilha ou de legado: quem já lança magias usa o seu atributo-chave (Skyfall p. 24)
      const atr = e.atr && ATRS.includes(e.atr) ? (atrMagia && /trilha/.test(e.fonte.tipo) ? atrMagia : e.atr) : atrMagia || chavePadrao;
      const arc = m.tipo === 'arcana';
      magiasConhecidas.push({ id: e.id, nome: m.nome, circulo: m.circulo || 1, custo: CUSTO_CIRCULO[m.circulo || 1], atributo: atr, cd: cdBase + atributos[atr] + (arc ? cdArcana : 0) + cdFortalecida + cdTodas, de: e.fonte.nome, magia: m, concedida: true, nota: e.nota || null, tipo: m.tipo });
    });
    const cdEscola = efeitos.filter((e) => e.t === 'cdMagiaEscola');
    /** CD e custo de uma magia: reduções de custo não acumulam (salvo as que dizem), nada custa menos de 1 PM (LB p. 226). */
    function ajusteDaMagia(m) {
      const notas = [];
      let cd = 0;
      cdEscola.filter((e) => e.escola === m.escola).forEach((e) => { cd += e.v; notas.push(`${sinal(e.v)} na CD (${e.fonte.nome})`); });
      const base0 = CUSTO_CIRCULO[m.circulo || 1];
      const valem = reducoes.filter((r) => (!r.escolas || r.escolas.includes(m.escola)) && (!r.magia || r.magia === m.id) && (!r.tipoMagia || r.tipoMagia === m.tipo));
      const naoCumul = valem.filter((r) => !r.cumulativo);
      const maior = naoCumul.reduce((x, r) => (!x || r.v > x.v ? r : x), null);
      const cumul = valem.filter((r) => r.cumulativo);
      const reducao = (maior ? maior.v : 0) + cumul.reduce((t, r) => t + r.v, 0);
      const custo = Math.max(1, base0 - reducao);
      if (reducao && custo < base0) notas.push(`custa ${custo} PM em vez de ${base0} (${[maior, ...cumul].filter(Boolean).map((r) => r.fonte.nome).join(' e ')})`);
      else if (reducao) notas.push(`–${reducao} PM (${[maior, ...cumul].filter(Boolean).map((r) => r.fonte.nome).join(' e ')}) só ao usar aprimoramentos: nada custa menos de 1 PM`);
      return { cd, custo, notas };
    }
    magiasConhecidas.forEach((mg) => {
      const a = ajusteDaMagia(mg.magia);
      mg.cd += a.cd;
      mg.cdExtra = a.cd;
      mg.custo = a.custo;
      mg.ajustes = a.notas.concat(mg.nota ? [mg.nota] : []);
    });
    const cdMagiasClasse = cj0 ? cj0.cd : null;

    // poderes: pré-requisitos conferidos no nível em que cada um foi escolhido
    const poderes = fontes.filter((f) => f.poder);
    const magiasIds = magiasConhecidas.map((m) => m.id);
    const idsDePoder = (k) => poderes.filter((f) => (f.nivelVaga || 1) < k || (f.nivelVaga || 1) === 1).map((f) => f.poder.id);
    const caminho = d.slug(E['classe.caminho-do-arcanista:caminho'] || '') || null;
    // armas ancestrais (samurai, DB): os nomes das melhorias, do material e dos encantos de cada uma
    const tracosAncestrais = eq.itens.filter((i) => i.ancestral).map((i) => [...lista(i.melhorias), ...(i.material ? [i.material] : []), ...lista(i.encantos)].map((id) => normTraco((d.melhoriasPorId[id] || {}).nome || id)));
    function contextoNoNivel(k) {
      const atrs = { ...atributos };
      efeitos.filter((e) => e.t === 'atr' && e.fonte.nivelVaga && e.fonte.nivelVaga >= k).forEach((e) => { atrs[e.a] -= e.v; });
      const niveisClasse = Object.fromEntries(prog.ordem.map((cid) => [cid, prog.noNivel(cid, k)]));
      prog.ordem.forEach((cid) => { const b = (d.classesPorId[cid] || {}).varianteDe; if (b) niveisClasse[b] = (niveisClasse[b] || 0) + prog.noNivel(cid, k); });
      const lancadoras = prog.ordem.filter((cid) => d.classesPorId[cid].magias && niveisClasse[cid] > 0);
      const poderesAntes = poderes.filter((f) => (f.nivelVaga || 1) < k || (f.nivelVaga || 1) === 1);
      const poderesDeClasse = {};
      poderesAntes.filter((f) => f.classeId).forEach((f) => { poderesDeClasse[f.classeId] = (poderesDeClasse[f.classeId] || 0) + 1; const b = (d.classesPorId[f.classeId] || {}).varianteDe; if (b) poderesDeClasse[b] = (poderesDeClasse[b] || 0) + 1; });
      return {
        atributos: atrs, treinadas, nivel: k, classe: d.classesPorId[prog.porNivel[k]] || classe, niveisClasse, prof,
        conjurador: lancadoras.length > 0, circuloMax: lancadoras.reduce((m, cid) => Math.max(m, circuloNoNivel(d.classesPorId[cid], niveisClasse[cid], E)), 0),
        poderesIds: idsDePoder(k), magiasIds, escolhas: E, raca, divindade: dev.deus || dev.especial || null, caminho,
        qtdTormenta: poderesAntes.filter((f) => f.poder.grupo === 'tormenta' || f.poder.tormenta).length, poderesDeClasse,
        habilidadesIds: fontes.filter((f) => f.habId && (!f.nivelGanho || f.nivelGanho <= k || f.nivelGanho < 0)).map((f) => f.habId).concat(fontes.filter((f) => f.tipo === 'habilidade-raca').map((f) => f.chave.split('.').pop())),
        heranca: herancaEscolhida(estado), poderesAntes, ancestrais: tracosAncestrais,
        tiposMagia: [...new Set([...lancadoras.map((cid) => magiasDe(d.classesPorId[cid], E).tipo), ...magiasConhecidas.filter((x) => x.concedida).map((x) => x.tipo)])],
      };
    }
    poderes.forEach((p) => {
      const k = p.nivelVaga || 1;
      const ctxK = contextoNoNivel(k);
      if (p.poder.distincao) ctxK.qtdDistincao = ctxK.poderesAntes.filter((f) => f.poder.distincao === p.poder.distincao && f !== p).length;
      const r = p.concedidoPor ? { ok: true, faltas: [], desconhecidos: [] } : avaliarPreRequisito(p.poder.preRequisito, ctxK, p.poder.id);
      p.preReq = r;
      const onde = p.nivelVaga ? `${k}º nível` : p.de || '';
      if (r.ok === false) avisos.push(`${p.poder.nome} (${onde}): pré-requisito não cumprido (${r.faltas.join('; ')}).`);
      if (!parametroCompleto(p.poder, p.param)) pendencias.push({ passo: 'poderes', texto: `${p.poder.nome}: escolha ${(p.poder.parametro.rotulo || '').toLowerCase()}` });
      if (!ativo(estado, p.poder) && p.poder.fonte) avisos.push(`${p.poder.nome} é de ${d.sigla(p.poder.fonte)}, que está desligado.`);
      // poder concedido: só para devotos de um deus que o conceda (LB p. 96)
      if (p.poder.grupo === 'concedido') {
        const deus = dev.deus;
        // Linhagem Abençoada (Deuses p. 33): o poder concedido vem sem precisar ser devoto
        if (p.semDevocao) { /* vale sem devoção */ }
        else if (!deus) avisos.push(`${p.poder.nome} é um poder concedido: exige ser devoto de um deus que o conceda.`);
        else if (!concedidosDe(estado, deus).includes(p.poder.id)) avisos.push(`${p.poder.nome} não está entre os poderes concedidos de ${deus.nome}.`);
        if (complicacaoTem(fontes, 'semPoderesConcedidos')) avisos.push(`Crise de Fé: você não usa poderes concedidos (${p.poder.nome}).`);
      }
      // poder de raça (Heróis): só para a raça
      if (p.poder.grupo === 'raca' && lista(p.poder.racas).length && !(raca && lista(p.poder.racas).includes(raca.id))) avisos.push(`${p.poder.nome} é poder de ${lista(p.poder.racas).map((id) => (d.racasPorId[id] || { nome: id }).nome).join(' ou ')}.`);
      // poder único de origem: só pela origem (LB p. 85)
      if (p.poder.origem && !p.deOrigem) avisos.push(`${p.poder.nome} é o poder único da origem ${(d.origensPorId[p.poder.origem] || { nome: p.poder.origem }).nome}: só se escolhe como benefício dela.`);
      // distinção: a partir do patamar veterano (5º nível, Heróis p. 104)
      if (p.poder.distincao && k < 5) avisos.push(`${p.poder.nome}: poderes de distinção só a partir do 5º nível (Heróis p. 104).`);
      // trilha: o poder é da trilha que você segue (Skyfall p. 24)
      if (p.poder.trilha && p.deSlot) {
        const t2 = E['trilha:2'];
        const t5 = E['trilha:5'];
        const segue = (p.poder.trilha === t2 && k >= 2) || (p.poder.trilha === t5 && k >= 5);
        if (!segue) avisos.push(`${p.poder.nome} é poder da trilha ${(d.trilhasPorId[p.poder.trilha] || {}).nome}, que você não segue ${t2 === p.poder.trilha || t5 === p.poder.trilha ? 'nesse nível' : ''}.`.replace(/ \.$/, '.'));
      }
      // poder de legado ou de maldição (Skyfall)
      if (p.poder.grupo === 'legado' && !(raca && raca.id === p.poder.de)) avisos.push(`${p.poder.nome} é poder do legado ${(d.racasPorId[p.poder.de] || {}).nome || p.poder.de}.`);
      if (p.poder.grupo === 'maldicao' && estado.maldicao !== p.poder.de) avisos.push(`${p.poder.nome} é poder da maldição ${(d.maldicoesPorId[p.poder.de] || {}).nome || p.poder.de}.`);
      // Velho e Ancião: sem Aumento de Atributo em For, Des e Con (Heróis p. 290)
      if (faixa && faixa.bloqueiaAumentoFisico && p.poder.id === 'aumento-de-atributo' && ['for', 'des', 'con'].includes(p.param)) avisos.push(`${faixa.nome}: não pode usar Aumento de Atributo em ${NOME_ATR[p.param]} (Heróis p. 290).`);
    });
    // repetições: só poderes que dizem que podem ser escolhidos de novo
    const vistos = {};
    poderes.forEach((p) => {
      const id = p.poder.id + '|' + (p.poder.distincao || p.poder.trilha || '');
      const chaveRep = p.poder.repetivel ? id + '|' + JSON.stringify(p.param || '') : id;
      if (p.poder.repetivel && !p.poder.parametro) return;
      if (vistos[chaveRep] && p.poder.id !== 'aumento-de-atributo') avisos.push(`O poder ${p.poder.nome} foi escolhido duas vezes${p.poder.repetivel ? ' com a mesma escolha' : ''}.`);
      vistos[chaveRep] = true;
    });
    // repetível com limite (repetivel: N): aviso a partir da (N+1)ª vez
    const vezes = {};
    poderes.forEach((p) => { if (typeof p.poder.repetivel !== 'number') return; vezes[p.poder.id] = (vezes[p.poder.id] || 0) + 1; if (vezes[p.poder.id] === p.poder.repetivel + 1) avisos.push(`${p.poder.nome} pode ser escolhido no máximo ${p.poder.repetivel} vezes.`); });
    // grupo de poderes que só se escolhe uma vez por patamar (Despertar Ancestral do samurai, DB)
    const porPatamar = {};
    poderes.filter((p) => p.poder.porPatamar).forEach((p) => {
      const k = p.poder.porPatamar + '|' + patamar(p.nivelVaga || 1);
      const curto = (nm) => nm.replace(/^[^:]+:\s*/, ''); // "Despertar: Essência Fluida" -> "Essência Fluida"
      if (porPatamar[k]) avisos.push(`${p.poder.porPatamar}: só um por patamar (${curto(porPatamar[k])} e ${curto(p.poder.nome)} no patamar ${patamar(p.nivelVaga || 1)}).`);
      else porPatamar[k] = p.poder.nome;
    });
    // Aumento de Atributo: uma vez por patamar para o mesmo atributo (LB p. 37)
    const aumentos = {};
    poderes.filter((p) => p.poder.id === 'aumento-de-atributo' && p.param).forEach((p) => {
      const k = patamar(p.nivelVaga || 1) + '|' + p.param;
      if (aumentos[k]) avisos.push(`Aumento de Atributo em ${NOME_ATR[p.param]} duas vezes no patamar ${patamar(p.nivelVaga || 1)}; o limite é uma vez por patamar.`);
      aumentos[k] = true;
    });
    vagasNivel.forEach((k) => { const v = E[chaveVaga(k)]; if (!v || !v.id || poderesPerdidos.some((pe) => pe.chave === chaveVaga(k))) pendencias.push({ passo: 'poderes', texto: `Poder do ${k}º nível` }); });

    // devoção: classes devotas, concedidos, restrições
    if (dev.classeDevota && !dev.devoto) pendencias.push({ passo: 'devocao', texto: `${dev.classeDevota.nome} é devoto: escolha a divindade` });
    if (dev.deus) {
      const r = podeSerDevotoDe(estado, dev.deus);
      if (!r.ok) avisos.push(`Devoção a ${dev.deus.nome}: ${r.motivo}.`);
      const esc = lista(E['devocao:poderes']).filter((x) => x && x.id).length;
      if (esc < dev.concedidos) pendencias.push({ passo: 'devocao', texto: `Escolha ${dev.concedidos - esc} poder(es) concedido(s) de ${dev.deus.nome}` });
      const cria = fontes.find((f) => f.complicacao && f.complicacao.proibidoDevotoDe);
      if (cria && cria.complicacao.proibidoDevotoDe === dev.deus.id) avisos.push(`${cria.complicacao.nome}: não pode ser devoto de ${dev.deus.nome}.`);
      if (complicacaoTem(fontes, 'impedeDevocao')) avisos.push('Sua complicação impede a devoção (Heróis p. 284).');
      // devoto de deus menor em classe divina: só até o círculo que o deus oferece. O livro não traz a tabela;
      // aqui vale círculo = status divino, deduzido do exemplo da p. 230 (status 2 não dá o 4º círculo)
      if (dev.menor && Number(dev.deus.status)) conjuracoes.filter((cj) => cj.tipo === 'divina' && cj.circuloMax > Number(dev.deus.status)).forEach((cj) => avisos.push(`${dev.deus.nome} tem status divino ${dev.deus.status}: devotos de deus menor lançam magias divinas só até o círculo que o deus oferece (Deuses p. 230); como ${cj.classe.nome} você chegaria ao ${cj.circuloMax}º. O livro não traz a tabela: aqui considero até o ${dev.deus.status}º círculo; confira com o mestre.`));
      if (dev.menor && dev.fundamentalista) avisos.push(`Fundamentalista de deus menor: ${dev.deus.nome} só oferece um poder concedido (Deuses p. 231), então o poder adicional não tem de onde vir; combine com o mestre.`);
    }
    const proibida = prog.ordem.map((cid) => d.classesPorId[cid]).find((c) => c && c.devoto && c.devoto.proibido);
    if (proibida && dev.devoto) avisos.push(`${proibida.nome} não pode ser devoto (Inimigo dos Deuses).`);
    if (estado.divindade && !dev.devoto) avisos.push('A divindade marcada não vale para esta ficha (livro desligado ou devoção de outra classe). Confira o passo Devoção.');

    // pendências de escolhas
    fontes.forEach((f) => f.escolhas.forEach((e) => {
      const v = E[e.chave] != null ? E[e.chave] : e.fixo != null ? e.fixo : null;
      const passo = f.tipo === 'origem' || f.chave.startsWith('concede.origem') ? 'origem' : f.raca || f.tipo === 'maldicao' ? 'raca' : ['classe', 'habilidade-classe'].includes(f.tipo) ? 'classe' : f.tipo === 'devocao' ? 'devocao' : ['trilha', 'habilidade-trilha'].includes(f.tipo) ? 'trilha' : ['complicacao', 'idade', 'objetivo', 'papel'].includes(f.tipo) ? 'inicio' : 'poderes';
      const faltando = () => pendencias.push({ passo: e.tipo === 'poder' ? 'poderes' : e.tipo === 'versatil' ? 'pericias' : e.tipo === 'itemLivre' ? 'equipamento' : e.tipo === 'escolas' ? 'magias' : passo, texto: e.rotulo || f.nome });
      if (e.opcional) return;
      if (e.tipo === 'atributos') { if (!v || lista(v).filter((a) => !(e.excluir || []).includes(a)).length < e.quantidade) faltando(); }
      else if (e.tipo === 'atributosAbertos') { if (!Array.isArray(v) || v.filter(Boolean).length < e.valores.length || new Set(v).size < v.length) faltando(); }
      else if (e.tipo === 'pericias') { if (!v || v.length < e.quantidade) faltando(); }
      else if (e.tipo === 'escolas') { /* pendência própria nas magias */ }
      else if (e.tipo === 'versatil') { if (!v || lista(v.pericias).length + (v.poder && v.poder.id ? 1 : 0) < 2) pendencias.push({ passo: 'pericias', texto: 'Versátil: duas perícias (ou uma perícia e um poder geral)' }); }
      else if (e.tipo === 'itemLivre') { if (!v || !(v.texto || v.ref)) faltando(); }
      else if (e.tipo === 'magia') { if (!v || !v.id || (e.excluirMagias || []).includes(v.id)) faltando(); }
      else if (e.tipo === 'poder') { if (!v || !v.id) faltando(); }
      else if (e.tipo === 'treinamento') { if (typeof v !== 'string' || !treinamentoDe(v)[1]) faltando(); }
      // opção salva que saiu da lista (livro desligado, classe trocada): conta como não escolhida
      else if (e.tipo === 'opcao' && Array.isArray(e.opcoes) && v != null && v !== '' && !e.opcoes.includes(v)) faltando();
      else if (v == null || v === '' || (Array.isArray(v) && !v.length)) faltando();
    }));

    // perícias de classe e de Int
    let qtdInt = 0;
    const qtdClasse = classe ? Math.max(0, classe.quantidade - (complicacaoValor(fontes, 'periciasMenos') || 0)) : 0;
    if (classe) {
      classe.ou.forEach((par, i) => { if (!E['classe:ou' + i]) pendencias.push({ passo: 'pericias', texto: par.map(nomePericia).join(' ou ') }); });
      const esc = lista(E['classe:pericias']).length;
      if (esc < qtdClasse) pendencias.push({ passo: 'pericias', texto: `Escolha ${qtdClasse - esc} perícia(s) de classe` });
      if (esc > qtdClasse) avisos.push(`Você marcou ${esc} perícias de classe, mas a classe dá ${qtdClasse}.`);
      qtdInt = Math.max(0, atributos.int);
      const ei = lista(E['int:pericias']).length;
      if (ei < qtdInt) pendencias.push({ passo: 'pericias', texto: `Escolha ${qtdInt - ei} perícia(s) por Inteligência` });
      if (ei > qtdInt) avisos.push(`Você marcou ${ei} perícias por Inteligência, mas sua Int é ${atributos.int}.`);
    }
    // origem comum: dois benefícios
    if (origem && origem.comum) {
      const max = faixa && faixa.origemParcial ? 1 : 2;
      const bens = lista(E['origem:beneficios']).filter(Boolean);
      if (bens.length < max) pendencias.push({ passo: 'origem', texto: `Escolha ${max - bens.length} benefício(s) da origem ${origem.nome}` });
      if (bens.some((b) => b.tipo === 'pericia' && b.id === 'oficio') && !E['origem:oficio']) pendencias.push({ passo: 'origem', texto: 'Origem: qual Ofício?' });
    }

    // atributos
    if (['pontos', 'pontos-variados'].includes(metodo)) {
      if (gastos > pontosTotal) avisos.push(`Você gastou ${gastos} pontos de atributo; o limite é ${pontosTotal}.`);
      if (gastos < pontosTotal) pendencias.push({ passo: 'atributos', texto: `Sobram ${pontosTotal - gastos} pontos de atributo` });
    } else if (ehRolagem(metodo)) {
      const r = estado.atributos;
      const conv = metodo === 'nimb' ? converterNimb : converterRolagem;
      const vals = lista(r.rolagens);
      if (vals.filter((n) => n != null).length < 6) pendencias.push({ passo: 'atributos', texto: 'Role os seis valores' });
      else if ((metodoInfo(metodo).somaMinima || (metodo === 'nimb' ? null : 6)) && vals.reduce((s, n) => s + (n == null ? 0 : conv(n)), 0) < 6 && metodo !== 'nimb') pendencias.push({ passo: 'atributos', texto: 'Os atributos rolados somam menos de 6: role de novo o menor valor (LB p. 17)' });
      else if (ATRS.some((k) => (r.atribuicao || {})[k] == null)) pendencias.push({ passo: 'atributos', texto: 'Distribua os valores rolados' });
    } else if (metodo === 'khalmyr') {
      if (ATRS.some((k) => (estado.atributos.atribuicao || {})[k] == null)) pendencias.push({ passo: 'atributos', texto: 'Distribua 3, 3, 2, 1, 0 e –1' });
    } else if (metodo === 'valkaria') {
      const a = estado.atributos;
      if (lista(a.dados).length < 7) pendencias.push({ passo: 'atributos', texto: 'Role os 7d6' });
      else if (Object.keys(a.distribuicao || {}).length < 7) pendencias.push({ passo: 'atributos', texto: 'Distribua os sete dados' });
    }
    if (!raca) pendencias.push({ passo: 'raca', texto: sky ? 'Escolha a raça ou o legado' : 'Escolha a raça' });
    if (raca && raca.legado) { const q = lista(E['raca:poderesLegado']).filter((x) => x && x.id).length; if (q < (raca.poderesNaCriacao || 2)) pendencias.push({ passo: 'raca', texto: `Escolha ${(raca.poderesNaCriacao || 2) - q} poder(es) de legado` }); }
    if (!classe) pendencias.push({ passo: 'classe', texto: 'Escolha a classe' });
    if (!estado.origem && !(faixa && faixa.semOrigem) && !(raca && raca.semOrigem)) pendencias.push({ passo: 'origem', texto: 'Escolha a origem' });
    if (estado.origem && raca && raca.semOrigem) avisos.push(`${raca.nome} não tem origem (Propósito de Criação): a origem marcada não conta.`);
    if (sky && nivel >= 2 && !E['trilha:2']) pendencias.push({ passo: 'trilha', texto: 'Skyfall: escolha a trilha (a partir do 2º nível)' });
    if (sky && nivel >= 5 && E['trilha:2'] && !E['trilha:5']) pendencias.push({ passo: 'trilha', texto: 'Skyfall: no 5º nível, continue na trilha (membro avançado) ou troque' });
    if (opcional(estado, 'complicacoes') && estado.complicacao) {
      const c = d.opcionais.complicacoesPorId[estado.complicacao];
      // poder de complicação de classe: metade dos níveis na classe (Heróis p. 282)
      // a variante conta como a classe-base (o alquimista é inventor: Heróis p. 22)
      const niveisNaClasse = c && c.classe ? prog.ordem.filter((cid) => cid === c.classe || (d.classesPorId[cid] || {}).varianteDe === c.classe).reduce((s, cid) => s + (prog.niveis[cid] || 0), 0) : 0;
      if (c && c.classe && niveisNaClasse * 2 < nivel) avisos.push(`${c.nome} é complicação de ${(d.classesPorId[c.classe] || { nome: c.classe }).nome}: o poder dela só vale com pelo menos metade dos níveis nessa classe (Heróis p. 282).`);
      if (c && c.classe && c.classe !== prog.principal && c.classe !== (classe && classe.varianteDe)) avisos.push(`${c.nome} é complicação de outra classe: escolha uma geral ou da classe do 1º nível.`);
    }
    if (faixa && !faixa.opcional && (faixa.complicacoesIdade || 0) > lista(estado.complicacoesIdade).length) pendencias.push({ passo: 'inicio', texto: `${faixa.nome}: escolha ${faixa.complicacoesIdade - lista(estado.complicacoesIdade).length} complicação(ões) de idade` });

    // equipamento: pendências
    const eqE = estado.equipamento;
    if (classe) {
      if (d.armas.some((a) => a.categoria === 'simples') && !eqE.armaSimples) pendencias.push({ passo: 'equipamento', texto: 'Escolha uma arma simples' });
      if (prof.has('marcial') && !eqE.armaMarcial) pendencias.push({ passo: 'equipamento', texto: 'Escolha uma arma marcial' });
      if (!classe.semArmadura && d.armadurasIniciais.length && !eqE.armadura) pendencias.push({ passo: 'equipamento', texto: 'Escolha a armadura inicial' });
      if (nivel === 1 && (eqE.dinheiroInicial == null || eqE.dinheiroInicial === '')) pendencias.push({ passo: 'equipamento', texto: 'Role ou anote os T$ 4d6 iniciais' });
    }
    if (origem) {
      const unicoEscolhido = fontes.some((f) => f.unico && origem.poderUnico && f.unico.id === origem.poderUnico.id);
      [...lista(origem.itens), ...(unicoEscolhido ? lista(origem.poderUnico.itens) : [])].forEach((it, i) => {
        const v = (eqE.origem || {})[i];
        if (it.escolha && !v) pendencias.push({ passo: 'equipamento', texto: it.rotulo || 'Item da origem' });
        if (it.alternativa && v == null) pendencias.push({ passo: 'equipamento', texto: it.rotulo || 'Item da origem' });
        if (it.alternativa && v != null && lista(it.alternativa[v]).some((a) => a.escolha === 'arma') && !(eqE.origem || {})[i + '.arma']) pendencias.push({ passo: 'equipamento', texto: 'Escolha a arma da origem' });
        if (it.livre && !(v && (v.texto || v.ref))) pendencias.push({ passo: 'equipamento', texto: it.rotulo || 'Item da origem' });
        if (it.dinheiro != null && typeof it.dinheiro !== 'number' && (v == null || v === '')) pendencias.push({ passo: 'equipamento', texto: `Role ${it.dinheiro} T$ da origem` });
      });
    }
    if (eq.dinheiro < 0) avisos.push(`As compras custam mais do que você tem (faltam T$ ${dec(-eq.dinheiro)}).`);

    // arma ancestral (samurai, DB): uma katana superior que ganha melhorias no 1º, 4º, 6º e 8º nível na classe e encantos no 10º, 12º e 14º
    const ancestrais = eq.itens.filter((i) => i.ancestral);
    const clsAnc = prog.ordem.map((cid) => d.classesPorId[cid]).find((c) => c && c.ancestral);
    if (clsAnc) {
      const an = clsAnc.ancestral;
      const nA = prog.niveis[clsAnc.id] || 0;
      const maxM = an.melhorias(nA);
      const maxE = an.encantos(nA);
      const temPoderDaClasse = (id) => fontes.some((f) => f.poder && f.poder.classe === clsAnc.id && f.poder.id === id);
      const ronin = temPoderDaClasse('ronin');
      const nomeArma = (id) => ((d.catalogo[id] || {}).nome || id).toLowerCase();
      const vagas = { principal: 1, adicional: temPoderDaClasse('arma-ancestral-adicional') ? 1 : 0, daisho: temPoderDaClasse('daisho') ? 1 : 0 };
      const ROTULO = { principal: 'a arma ancestral', adicional: 'a arma ancestral adicional', daisho: 'a wakizashi do Daisho' };
      Object.keys(vagas).forEach((tipo) => {
        const q = ancestrais.filter((i) => i.ancestral === tipo).length;
        if (q < vagas[tipo]) pendencias.push({ passo: 'equipamento', texto: `Crie ${ROTULO[tipo]} (${clsAnc.nome.toLowerCase()})` });
        if (q > vagas[tipo]) avisos.push(vagas[tipo] ? `Arma ancestral: só uma do tipo "${tipo}"; remova a sobra no passo Equipamento.` : `${ROTULO[tipo][0].toUpperCase() + ROTULO[tipo].slice(1)} exige o poder ${tipo === 'daisho' ? 'Daisho' : 'Arma Ancestral Adicional'}.`);
      });
      ancestrais.forEach((it) => {
        if (it.qtdMelhorias > maxM) avisos.push(`${it.nome}: ${it.qtdMelhorias} melhorias; no ${nA}º nível de ${clsAnc.nome.toLowerCase()} a arma ancestral tem ${maxM}.`);
        else if (it.qtdMelhorias < maxM) pendencias.push({ passo: 'equipamento', texto: `${it.nome}: escolha mais ${maxM - it.qtdMelhorias} melhoria${maxM - it.qtdMelhorias > 1 ? 's' : ''}` });
        const qE = lista(it.encantos).length;
        if (qE > maxE) avisos.push(`${it.nome}: ${qE} encanto${qE > 1 ? 's' : ''}; ${maxE ? `no ${nA}º nível a Arma Espiritual dá ${maxE}` : 'encantos só a partir do 10º nível (Arma Espiritual)'}.`);
        else if (qE < maxE) pendencias.push({ passo: 'equipamento', texto: `${it.nome}: escolha mais ${maxE - qE} encanto${maxE - qE > 1 ? 's' : ''} (Arma Espiritual)` });
        if (it.ancestral === 'principal' && it.ref !== an.arma && !ronin) avisos.push(`${it.nome}: a arma ancestral é uma ${nomeArma(an.arma)}; outro tipo só com o poder Ronin.`);
        if (it.ancestral === 'daisho' && it.ref !== an.daisho) avisos.push(`${it.nome}: a arma do Daisho é uma wakizashi (${nomeArma(an.daisho)}).`);
        if (nA < 4 && it.ancestral === 'principal' && it.valor > an.precoInicial) avisos.push(`${it.nome}: a arma ancestral começa com preço total de até T$ ${an.precoInicial}; esta vale T$ ${milhar(it.valor)}.`);
      });
    } else if (ancestrais.length) avisos.push(`${ancestrais[0].nome}: arma ancestral sem níveis de samurai; funciona como uma arma comum.`);

    // notas de regra das escolhas
    classesFicha.forEach((x) => { if (x.classe.nota) avisos.push(x.classe.nota); });
    if (origem && origem.nota) avisos.push(origem.nota);
    if (fontes.some((f) => f.tipo === 'marca')) avisos.push('Distinções: a admissão é narrativa e acontece em jogo, nunca no passado do personagem; confirme com o mestre (Heróis p. 104).');
    if (raca && raca.nota) avisos.push(raca.nota);

    // redução de dano: geral e por tipo
    const rdDet = [];
    const rdFonte = fontes.find((f) => f.rd);
    if (rdFonte) { const v = Math.max(0, Math.min(atributos[rdFonte.rd], nivel)); if (v) rdDet.push({ de: rdFonte.nome, v }); }
    efeitos.filter((e) => e.t === 'rd' && !e.tipo).forEach((e) => rdDet.push({ de: e.fonte.nome, v: e.v }));
    const rd = rdDet.reduce((s, x) => s + x.v, 0);
    const rdTipos = {};
    efeitos.filter((e) => e.t === 'rd' && e.tipo).forEach((e) => { rdTipos[e.tipo] = (rdTipos[e.tipo] || 0) + e.v; });
    const NOME_DANO = { acido: 'ácido', eletricidade: 'eletricidade', fogo: 'fogo', frio: 'frio', trevas: 'trevas', luz: 'luz', impacto: 'impacto', corte: 'corte', perfuracao: 'perfuração', psiquico: 'psíquico', essencia: 'essência' };
    const rdTexto = [rd ? String(rd) : '', ...Object.entries(rdTipos).map(([t, v]) => `${NOME_DANO[t] || t} ${v}`)].filter(Boolean).join('; ');
    const imunidades = [...new Set(efeitos.filter((e) => e.t === 'imunidade').map((e) => e.v))];

    // ---------- formas de ataque (variações de cada arma) e ataques montados ----------
    const idsPoderes = new Set(poderes.map((f) => f.poder.id));
    const habsClasse = fontes.filter((f) => f.tipo === 'habilidade-classe');
    const temId = (id) => idsPoderes.has(id) || habsClasse.some((f) => f.habId === id);
    const ctxBase = { nivel, tem: temId, pesada, limitePM: nivel };
    const ctxDaForma = (forma) => {
      const de = forma.de || {};
      if (de.situacao) return { ...ctxBase, n: nivel };
      if (de.poder) return idsPoderes.has(de.poder) ? { ...ctxBase, n: nivel } : null;
      if (de.habilidade) return habsClasse.some((f) => f.classeId === de.classe && f.habId === de.habilidade) ? { ...ctxBase, n: prog.niveis[de.classe] || nivel } : null;
      if (de.magia) {
        const mg = magiasConhecidas.find((m) => m.id === de.magia);
        if (!mg) return null;
        const cj = conjuracoes.find((x) => x.classe.id === mg.classeId);
        return { ...ctxBase, n: nivel, magia: { custo: mg.custo, atributo: mg.atributo, circulo: mg.circulo, de: mg.de }, circulo: Math.max(cj ? cj.circuloMax : circuloMax, mg.circulo || 1), limitePM: cj ? cj.limitePM : nivel };
      }
      return null;
    };
    const formasDisponiveis = (d.formasAtaque || []).map((forma) => ({ forma, ctx: ctxDaForma(forma) })).filter((x) => x.ctx);
    const acoesExtras = (d.acoesExtras || []).filter((x) => ctxDaForma(x)).map((x) => ({ id: x.id, nome: x.nome, texto: x.texto }));
    const valeNaArma = (x, at) => !x.forma.vale || x.forma.vale(at.base, x.ctx);
    const textoQuando = (x, at) => (typeof x.forma.quando === 'function' ? x.forma.quando(at.base, x.ctx) : x.forma.quando || '');
    function lerDanoExtra(texto) {
      const r = { bonus: 0, dados: [] };
      String(texto || '').replace(/–/g, '-').split(/(?=[+-])/).map((x) => x.trim()).filter(Boolean).forEach((t) => {
        if (/^[+-]?\s*\d+$/.test(t)) r.bonus += Number(t.replace(/\s/g, ''));
        else r.dados.push(t.replace(/^\+\s*/, ''));
      });
      return r;
    }
    function aplicarFormas(at, itens, extra = {}) {
      const b = at.base;
      let teste = at.teste;
      let bonus = b.bonus;
      let passos = 0;
      let dadoArma = 0;
      let margem = 0;
      let pmF = 0;
      let investida = false;
      let flanco = false;
      const dados = [];
      const notas = [];
      const quando = [];
      const magAt = [];
      const magDn = [];
      const atrsAt = [];
      const atrsDn = [];
      itens.forEach(({ forma, ef, ctx }) => {
        let a = ef.ataque || 0;
        if (ef.investida) { if (investida) a -= 2; investida = true; }
        if (ef.flanco) { if (flanco) a -= 2; flanco = true; }
        if (ef.magia && !ef.cumulativa) { magAt.push(a); magDn.push(ef.dano || 0); } else { teste += a; bonus += ef.dano || 0; }
        if (ef.dados) dados.push(...ef.dados);
        passos += ef.passos || 0;
        dadoArma += ef.dadoArma || 0;
        margem += ef.margem || 0;
        pmF += ef.pm || 0;
        if (ef.atrAtaque) atrsAt.push(ef.atrAtaque);
        if (ef.atrDano) atrsDn.push(ef.atrDano);
        (ef.notas || []).forEach((n) => notas.push(itens.length > 1 ? `${forma.nome}: ${n}` : n));
        const q = textoQuando({ forma, ctx }, at);
        if (q) quando.push(itens.length > 1 ? `${forma.nome}: ${q}` : q);
      });
      if (magAt.length) { teste += Math.max(...magAt); bonus += Math.max(...magDn); if (magAt.length > 1) notas.push('bônus de magias não se somam: vale o maior (LB p. 226)'); }
      const melhorAt = atrsAt.reduce((m, x) => (atributos[x] > atributos[m] ? x : m), b.atrAtaque);
      if (melhorAt !== b.atrAtaque) { teste += atributos[melhorAt] - atributos[b.atrAtaque]; notas.push(`${ABREV[melhorAt]} no lugar de ${ABREV[b.atrAtaque]} no ataque`); }
      if (b.atrDano) {
        const melhorDn = atrsDn.reduce((m, x) => (atributos[x] > atributos[m] ? x : m), b.atrDano);
        if (melhorDn !== b.atrDano) { bonus += atributos[melhorDn] - atributos[b.atrDano]; notas.push(`${ABREV[melhorDn]} no lugar de ${ABREV[b.atrDano]} no dano`); }
      }
      teste += Number(extra.ataque) || 0;
      const ex = lerDanoExtra(extra.dano);
      bonus += ex.bonus;
      dados.push(...ex.dados);
      margem += Number(extra.margem) || 0;
      let dadosArma = passoDano(b.dados, passos);
      const m = /^(\d+)d(\d+)$/.exec(dadosArma);
      if (dadoArma && m) dadosArma = `${Number(m[1]) + dadoArma}d${m[2]}`;
      else if (dadoArma) dados.push(`${dadoArma}d?`);
      const dano = dadosArma + (bonus ? (bonus > 0 ? '+' : '') + bonus : '') + [...b.extras.map((x) => x.split(' ')[0]), ...dados].map((x) => '+' + x).join('');
      return { teste, testeTexto: sinal(teste), dano, critico: aumentarMargem(at.critico, margem), alcance: at.alcance, tipo: at.tipo, espacos: at.espacos, notas, quando, pm: pmF, custo: pmF ? `${pmF} PM` : '' };
    }
    ataques.forEach((at, k) => {
      if (!at.chave) at.chave = 'arma.' + k;
      at.formas = formasDisponiveis.filter((x) => !x.forma.de.situacao && valeNaArma(x, at)).map((x) => ({
        ...aplicarFormas(at, [{ forma: x.forma, ef: x.forma.efeito(at.base, x.ctx), ctx: x.ctx }]),
        chave: at.chave + '|' + x.forma.id, formaId: x.forma.id, nome: x.forma.nome, nomeLinha: `${at.nome} + ${x.forma.nome}`, arma: at.nome,
        nomesPdf: [`${at.nome} + ${x.forma.nome}`, `${at.nome.split(' ')[0]} + ${x.forma.nome}`, `${at.nome.split(' ')[0]} + ${x.forma.curto || x.forma.nome}`],
        pagina: x.forma.pagina, livro: x.forma.livro || 'LB', variacao: true,
      }));
    });
    const ataquesManuais = (estado.ataquesManuais || []).map((m, k) => {
      const chave = 'manual.' + (m.id || k);
      const nota = (m.nota || '').trim();
      if (m.modo === 'livre') {
        const l = m.livre || {};
        const t = Number(String(l.teste || '').replace('–', '-').replace('+', ''));
        const temNum = String(l.teste || '').trim() !== '' && !Number.isNaN(t);
        return { chave, id: m.id, manual: true, livre: true, nome: (m.nome || '').trim() || 'Ataque', nomeLinha: (m.nome || '').trim() || 'Ataque', teste: temNum ? t : null, testeTexto: temNum ? sinal(t) : (l.teste || '—'), dano: l.dano || '—', critico: l.critico || '—', alcance: l.alcance || '—', tipo: l.tipo || '', espacos: '', notas: nota ? [nota] : [], quando: [], pm: Number(m.pm) || 0, custo: Number(m.pm) ? `${Number(m.pm)} PM` : '' };
      }
      const at = ataques.find((a) => a.chave === m.arma) || ataques[0];
      if (!at) return { chave, id: m.id, manual: true, erro: 'sem arma', nome: (m.nome || '').trim() || 'Ataque', nomeLinha: (m.nome || '').trim() || 'Ataque', testeTexto: '—', dano: '—', critico: '—', alcance: '—', tipo: '', espacos: '', notas: ['escolha uma arma no passo Equipamento'], quando: [], pm: 0, custo: '' };
      const grupos = new Set();
      const escolhidas = (m.formas || []).map((id) => formasDisponiveis.find((x) => x.forma.id === id)).filter((x) => {
        if (!x || !valeNaArma(x, at)) return false;
        if (x.forma.grupo) { if (grupos.has(x.forma.grupo)) return false; grupos.add(x.forma.grupo); }
        return true;
      });
      const r = aplicarFormas(at, escolhidas.map((x) => ({ forma: x.forma, ef: x.forma.efeito(at.base, x.ctx), ctx: x.ctx })), { ataque: m.ataque, dano: m.dano, margem: m.margem });
      const pmExtra = Number(m.pm) || 0;
      const nomeAuto = [at.nome, ...escolhidas.map((x) => x.forma.nome)].join(' + ');
      const nome = (m.nome || '').trim() || nomeAuto;
      const curtas = escolhidas.map((x) => x.forma.curto || x.forma.nome);
      const nomesPdf = (m.nome || '').trim() ? [nome] : [nomeAuto, [at.nome.split(' ')[0], ...escolhidas.map((x) => x.forma.nome)].join(' + '), [at.nome.split(' ')[0], ...curtas].join(' + '), curtas.join(' + ') || at.nome];
      return { ...r, chave, id: m.id, manual: true, arma: at.nome, armaChave: at.chave, formas: escolhidas.map((x) => x.forma.id), nome, nomeLinha: nome, nomesPdf, notas: [...r.notas, ...(nota ? [nota] : [])], pm: r.pm + pmExtra, custo: r.pm + pmExtra ? `${r.pm + pmExtra} PM` : '' };
    });
    // linhas da ficha: armas, variações e ataques montados; a ficha de T20 tem 5 linhas
    const linhasAtaque = [];
    ataques.forEach((at) => { linhasAtaque.push({ ...at, nomeLinha: at.nome, arma: at.nome }); at.formas.forEach((v) => linhasAtaque.push(v)); });
    ataquesManuais.forEach((m) => linhasAtaque.push(m));
    const LINHAS_PDF = 5;
    const ataquesNaFicha = Array.isArray(estado.ataquesNaFicha)
      ? linhasAtaque.filter((l) => estado.ataquesNaFicha.includes(l.chave)).slice(0, LINHAS_PDF)
      : [...linhasAtaque.filter((l) => !l.variacao && !l.manual), ...ataquesManuais, ...linhasAtaque.filter((l) => l.variacao)].slice(0, LINHAS_PDF);

    // habilidades para a ficha
    const TIPOS_HAB = ['habilidade-raca', 'legado-poder', 'maldicao', 'habilidade-classe', 'origem', 'poder', 'marca', 'trilha', 'habilidade-trilha', 'devocao', 'complicacao', 'idade', 'objetivo', 'papel'];
    const habilidades = fontes.filter((f) => !f.oculta && TIPOS_HAB.includes(f.tipo));
    const sentidos = [...new Set(efeitos.filter((e) => e.t === 'sentido').map((e) => e.v))];
    const idiomas = [...new Set([...efeitos.filter((e) => e.t === 'idioma').map((e) => e.v), ...String(estado.idiomas || '').split(/[,;]/).map((x) => x.trim()).filter(Boolean)])];
    const concedidos = poderes.filter((f) => f.poder.grupo === 'concedido').map((f) => ({ nome: f.nome, id: f.poder.id }));
    const parceiros = fontes.filter((f) => /companheiro|familiar|montaria|parceiro|aliado animal/i.test(f.nome) && !f.oculta && ['poder', 'habilidade-classe'].includes(f.tipo)).map((f) => f.nome);
    const notasOpcionais = [];
    if (opcional(estado, 'atributos-variados') && !['pontos', 'rolagem', 'livre'].includes(metodo)) notasOpcionais.push(`Atributos variados: ${(metodoInfo(metodo).nome || metodo)} (Heróis p. 280)`);
    if (opcional(estado, 'racas-abertas')) notasOpcionais.push('Raças abertas (Heróis p. 281)');
    if (opcional(estado, 'devocoes-abertas')) notasOpcionais.push('Devoções abertas (Heróis p. 281)');
    if (opcional(estado, 'papeis-no-grupo') && fontes.some((f) => f.tipo === 'papel')) notasOpcionais.push('Papéis no grupo (Heróis p. 294). Regra da mesa: mais de um papel' + (estado.papeisCasa ? '. Regra da casa: cada papel do livro dá um treinamento à escolha (perícia ou proficiência) no lugar do bônus' : ''));
    if (dev.ampla) notasOpcionais.push(`Devoção Ampla: +${2 * patamarIndice(nivel)} PM (Deuses p. 11)`);
    if (dev.fundamentalista) notasOpcionais.push('Fundamentalista: +1 poder concedido; segue os dogmas (Deuses p. 11)');
    if (faixa) notasOpcionais.push(`Idades variadas: ${faixa.nome}${faixa.niveisExtras ? ` (personagem ${nivel}º nível, grupo ${nivelDoGrupo(estado)}º)` : ''} (Heróis p. 288)`);
    if (sky) notasOpcionais.push('Skyfall RPG: legados, maldições, trilhas, Pontos de Sombra e de Catarse (' + d.SKYFALL_URL + ')');
    const trilhaF = fontes.find((f) => f.tipo === 'trilha');
    const caminhoNome = E['classe.caminho-do-arcanista:caminho'] || null;

    return {
      nivel, nivelGrupo: nivelDoGrupo(estado), patamar: patamar(nivel), base, atributos, atrDetalhe, pontosGastos: gastos, pontosTotal, metodo,
      classes: classesFicha, rotuloClasses, multiclasse: prog.multiclasse, progressao: prog, conjuracoes,
      raca: raca ? { ...raca, livro: d.sigla(raca.fonte) } : null, classe, origem, maldicao: fontes.some((f) => f.tipo === 'maldicao') ? d.maldicoesPorId[estado.maldicao] : null,
      heranca: herancaEscolhida(estado), caminho: caminhoNome, trilha: trilhaF ? d.trilhasPorId[trilhaF.trilhaId] : null,
      // quem trocou de trilha no 5º nível tem as duas (Skyfall p. 24)
      trilhas: [...new Set(fontes.filter((f) => f.tipo === 'trilha').map((f) => f.trilhaId))].map((id) => d.trilhasPorId[id]).filter(Boolean),
      divindade: dev.deus ? { ...dev.deus, livro: d.sigla(dev.deus.fonte) } : dev.especial ? { ...dev.especial, livro: d.sigla(dev.especial.fonte) } : null, devocao: dev, poderesConcedidos: concedidos,
      fontes, efeitos, treinadas, treinoBonus: treinoV, pericias: linhasPericia, pericia, especialistas, qtdEspecialista,
      treinadasPor: (tipo) => treinadas.filter((p) => treinoChave[p] === tipo),
      origemRepetida, qtdSubstitutas,
      pv, pvDet, pm, pmDet, limitePM: nivel, defesa, deslocamento, deslocamentosEspeciais, tamanho, sentidos, rd, rdDet, rdTexto, imunidades, idiomas,
      prof, proficiencias: [...prof].map((p) => PROFICIENCIAS[p] || (d.catalogo[p] || {}).nome || p),
      ataques, ataquesManuais, linhasAtaque, ataquesNaFicha, linhasAtaquePDF: LINHAS_PDF, acoesExtras,
      formasParaMontar: (chaveArma) => { const at = ataques.find((a) => a.chave === chaveArma); return at ? formasDisponiveis.filter((x) => valeNaArma(x, at)).map((x) => ({ id: x.forma.id, nome: x.forma.nome, grupo: x.forma.grupo || null, situacao: !!x.forma.de.situacao, pagina: x.forma.pagina, quando: textoQuando(x, at) })) : []; },
      magias: magiasConhecidas, ajusteDaMagia, atrMagia, cdBase, cdMagiasClasse, conjurador, circuloMax, qtdMagias, magiasForaPermitidas,
      habilidades, poderes, vagasNivel, contextoNoNivel, equipamento: eq, carga, limiteCarga, limiteCargaDet, sobrecarregado, cargaIgnorada, limiteVestidos, vestidos: doItens.vestidos,
      itensComEfeito: eq.itens.filter((i) => i.usavel && (i.relatorio || (i.notas || []).length)),
      qtdInt, qtdClasse, avisos, pendencias,
      idade: { faixa: faixa ? { ...faixa, niveis: faixa.niveisExtras || 0 } : null, complicacoes: fontes.filter((f) => f.deIdade).map((f) => ({ nome: f.complicacao.nome, id: f.complicacao.id })) },
      complicacoes: fontes.filter((f) => f.tipo === 'complicacao' && !f.deIdade).map((f) => ({ nome: f.complicacao.nome, id: f.complicacao.id })),
      notasOpcionais, parceiros,
      skyfall: sky ? { ps: Number(estado.skyfall.ps) || 0, pc: Number(estado.skyfall.pc) || 0, dom: raca && raca.legado ? lista(raca.dom).map((id) => (raca.habilidades.find((h) => h.id === id) || { nome: id }).nome).join(', ') : '', melancolia: raca && raca.melancolia ? raca.melancolia.nome : '' } : null,
    };
  }
  /** A complicação (ou complicação de idade) em uso tem esta marca? */
  const complicacaoTem = (fontes, campo) => fontes.some((f) => f.complicacao && f.complicacao[campo]);
  const complicacaoValor = (fontes, campo) => fontes.filter((f) => f.complicacao && f.complicacao[campo]).reduce((s, f) => s + (Number(f.complicacao[campo]) || 0), 0);

  /** Lista (ids) das magias que a classe pode aprender até o círculo indicado: arcana ou divina, filtrada pelas escolas. */
  function listaDeMagiasDaClasse(estado, classe, circuloMax) {
    const d = D();
    const m = magiasDe(classe, estado.escolhas);
    if (!m) return null;
    const lista0 = d.listas[m.tipo];
    if (!lista0) return null;
    const prog = progressao(estado);
    const escolas = m.escolas ? lista((estado.escolhas || {})[chaveEscolas(classe.id, prog.principal)]) : null;
    const max = circuloMax || Math.max(1, circuloNoNivel(classe, prog.niveis[classe.id] || 0, estado.escolhas));
    const porCirculo = {};
    for (let c = 1; c <= max; c++) porCirculo[c] = magiasDoCirculo(m.tipo, c, estado).filter((id) => !escolas || !escolas.length || escolas.includes(d.magias[id].escola));
    let nome = (m.tipo === 'arcana' ? 'arcanas' : 'divinas') + (escolas && escolas.length ? ' de ' + escolas.map((e) => ESCOLAS[e] || e).join(', ') : '');
    const ate = classe.id === 'arcanista' ? divinasDaLinhagemAbencoada(estado) : 0;
    if (ate && m.tipo === 'arcana') {
      for (let c = 1; c <= Math.min(max, ate); c++) porCirculo[c] = [...new Set([...porCirculo[c], ...magiasDoCirculo('divina', c, estado)])];
      nome += ` e divinas até o ${ate}º círculo (Linhagem Abençoada)`;
    }
    return { id: m.tipo, nome, ids: Object.values(porCirculo).flat(), porCirculo, escolas };
  }
  /** Linhagem Abençoada (Deuses p. 33): até que círculo o feiticeiro aprende magias divinas como de feiticeiro (0 = não é abençoado).
   *  Básica: 1º; Herança Aprimorada: 2º e 3º; Herança Superior: 4º e 5º. */
  function divinasDaLinhagemAbencoada(estado) {
    const E = estado.escolhas || {};
    if (E['classe.caminho-do-arcanista:caminho'] !== 'feiticeiro' || E['classe.linhagens-sobrenaturais:linhagem'] !== 'abençoada') return 0;
    const tem = (id) => Object.values(E).some((v) => v && v.id === id);
    return tem('heranca-superior') ? 5 : tem('heranca-aprimorada') ? 3 : 1;
  }
  /** Magias de um círculo numa lista (arcana ou divina; as universais estão nas duas), dos livros ligados. */
  function magiasDoCirculo(tipo, circulo, estado) {
    const d = D();
    const l = d.listas[tipo] || {};
    return [...new Set(lista(l[String(circulo)]).filter((id) => { const m = d.magias[id]; return m && (m.circulo || circulo) === circulo && (!estado || ativo(estado, m)); }))];
  }

  G.regras = {
    ATRS, NOME_ATR, ABREV, CUSTO_PONTOS, PONTOS_TOTAL, CUSTO_CIRCULO, OFICIOS, NOME_OFICIO, PROFICIENCIAS, ESCOLAS, TAMANHOS, NIVEL_MAX, LIVROS_LIGAVEIS, ARRANJO_KHALMYR, DEVOCOES_ESPECIAIS,
    converterRolagem, converterNimb, pontosGastos, pontosDoMetodo, atributosBase, metodoDe, rolarMetodo, ehRolagem, treinoBonus, sinal, rolar, patamar, patamarIndice, nivelDe, nivelDoGrupo, faixaDe, chaveVaga, progressao, vagasDaProgressao, magiasEscolhidasDe,
    melhoriasDoItem, dependentesDe, montarPossuido, valorSuperior, circuloNoNivel, magiasDaClasseNoNivel, magiasDe, chaveEscolas, dinheiroInicialDoNivel, parametroCompleto, resolverPoder,
    livroAtivo, ativo, opcional, skyfallLigado, racaAtiva, devocaoDe, concedidosDe, deusesDoConcedido, podeSerDevotoDe, deusesDaClasse, herancaEscolhida, atributoChaveDaClasse,
    estadoNovo, normalizarEstado, treinamentoDe, calcular, coletarFontes, passoDano, avaliarPreRequisito, listaDeMagiasDaClasse, magiasDoCirculo, nomePericia, rotuloParametro, efeitosDoParametro,
  };
})(typeof window !== 'undefined' ? window : globalThis);
