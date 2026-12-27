/*
 * Exporta a ficha calculada para a ficha editável de Tormenta20 (versão da comunidade "Submundo de Valkaria",
 * editada por Vinicius Soares Lima, v3.0). Os campos continuam editáveis. A ficha tem cálculos em JavaScript
 * (totais de perícia, Defesa, CD de magia, carga): o app preenche as entradas desses cálculos de forma coerente,
 * para que um leitor que recalcule (Acrobat) chegue aos mesmos números. Opcionalmente acrescenta páginas de
 * anexo com o texto completo de habilidades, poderes e magias.
 */
(function (raiz) {
  const T = raiz.T20;

  // campos que entram nos cálculos da ficha precisam do hífen ASCII ("-2"), não do sinal tipográfico
  const num = (n) => (n == null ? '' : String(n));
  const dec = (n) => String(n).replace('.', ',').replace('-', '–');
  const sinal = (n) => (n == null ? '' : n >= 0 ? '+' + n : '–' + Math.abs(n));
  const moeda = (n) => (Math.round((Number(n) || 0) * 10) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  // ordem das 30 linhas de perícia da ficha (duas de Ofício)
  const LINHAS_PERICIA = ['acrobacia', 'adestramento', 'atletismo', 'atuacao', 'cavalgar', 'conhecimento', 'cura', 'diplomacia', 'enganacao', 'fortitude', 'furtividade', 'guerra', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'jogatina', 'ladinagem', 'luta', 'misticismo', 'nobreza', 'oficio', 'oficio', 'percepcao', 'pilotagem', 'pontaria', 'reflexos', 'religiao', 'sobrevivencia', 'vontade'];
  // atributo que a ficha já traz em cada linha (o cálculo da ficha usa esse)
  const ATR_PADRAO = ['des', 'car', 'for', 'car', 'des', 'int', 'sab', 'car', 'car', 'con', 'des', 'int', 'des', 'car', 'sab', 'int', 'car', 'des', 'for', 'int', 'int', 'int', 'int', 'sab', 'des', 'des', 'des', 'sab', 'sab', 'sab'];
  // linhas em que o cálculo da ficha soma a penalidade de armadura (Acrobacia, Furtividade, Ladinagem)
  const LINHAS_PENALIDADE = new Set([0, 10, 17]);
  const TAMANHOS = { 'Minúsculo': ['1', -5, 5], Pequeno: ['2', -2, 2], 'Médio': ['3', 0, 0], Grande: ['4', 2, -2], Enorme: ['5', 5, -5], Colossal: ['6', 10, -10] };
  // Tabela 1-4 (LB p. 35): XP para chegar a cada nível
  const XP = [0, 0, 1000, 3000, 6000, 10000, 15000, 21000, 28000, 36000, 45000, 55000, 66000, 78000, 91000, 105000, 120000, 136000, 153000, 171000, 190000];

  function base64ParaBytes(b64) {
    const bin = raiz.atob ? raiz.atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function carregarModelo() {
    if (T.fichaModeloBase64) return base64ParaBytes(T.fichaModeloBase64);
    const r = await fetch('assets/ficha-tormenta20-jda.pdf');
    return new Uint8Array(await r.arrayBuffer());
  }

  /** Troca caracteres que a Helvetica padrão (WinAnsi) não tem. */
  function saneador(fonte) {
    const cache = new Map();
    const TROCAS = { '−': '-', '≥': '>=', '≤': '<=', '→': '->', '↳': '>', '✓': 'v', '★': '*', ' ': ' ', ' ': ' ', ' ': ' ', 'ª': 'a', '½': '1/2', '¼': '1/4' };
    return (s) => {
      let out = '';
      for (const ch of String(s ?? '')) {
        // quebra de linha dos campos multilinha: a Helvetica não codifica "\n", mas o campo precisa dela (senão vira "?")
        if (ch === '\n') { out += ch; continue; }
        if (cache.has(ch)) { out += cache.get(ch); continue; }
        let r = TROCAS[ch];
        if (r === undefined) {
          try { fonte.encodeText(ch); r = ch; } catch (e) { r = ch.normalize('NFD').replace(/[̀-ͯ]/g, ''); try { fonte.encodeText(r); } catch (e2) { r = '?'; } }
        }
        cache.set(ch, r);
        out += r;
      }
      return out;
    };
  }

  /** Quebra o texto em linhas que cabem na largura. */
  function quebrar(texto, fonte, tamanho, largura) {
    const linhas = [];
    for (const par of String(texto).split('\n')) {
      const palavras = par.split(/\s+/).filter(Boolean);
      let atual = '';
      for (const p of palavras) {
        const teste = atual ? atual + ' ' + p : p;
        if (fonte.widthOfTextAtSize(teste, tamanho) <= largura) atual = teste;
        else {
          if (atual) linhas.push(atual);
          atual = p;
          while (fonte.widthOfTextAtSize(atual, tamanho) > largura && atual.length > 1) {
            let k = atual.length - 1;
            while (k > 1 && fonte.widthOfTextAtSize(atual.slice(0, k), tamanho) > largura) k--;
            linhas.push(atual.slice(0, k));
            atual = atual.slice(k);
          }
        }
      }
      linhas.push(atual);
    }
    return linhas;
  }

  const semMarkdown = (s) => String(s || '')
    .replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1')
    .replace(/^- /gm, '• ').replace(/\[mágico\]/gi, '(mágico)').replace(/^> ?/gm, '').replace(/^\s*(-{3,}|\*{3,})\s*$/gm, '');

  async function gerarPDF(ficha, estado, opcoes = {}) {
    const { PDFDocument, StandardFonts, rgb, PDFTextField, PDFCheckBox, PDFDropdown } = raiz.PDFLib;
    const pdf = await PDFDocument.load(await carregarModelo());
    const helv = await pdf.embedFont(StandardFonts.Helvetica);
    const helvB = await pdf.embedFont(StandardFonts.HelveticaBold);
    const helvI = await pdf.embedFont(StandardFonts.HelveticaOblique);
    const limpar = saneador(helv);
    const form = pdf.getForm();
    const campos = new Map();
    form.getFields().forEach((f) => campos.set(f.getName(), f));
    const faltando = [];
    const retangulo = (nome) => { const f = campos.get(nome); return f ? f.acroField.getWidgets()[0].getRectangle() : null; };
    const set = (nome, valor, tamanho) => {
      const f = campos.get(nome);
      if (!f || !(f instanceof PDFTextField)) { faltando.push(nome); return; }
      f.setText(limpar(valor == null ? '' : String(valor)));
      if (tamanho) {
        // alguns campos da ficha não têm aparência padrão (/DA): cria uma com Helvetica
        if (!f.acroField.getDefaultAppearance()) f.acroField.setDefaultAppearance(`/Helv ${tamanho} Tf 0 g`);
        f.setFontSize(tamanho);
      }
    };
    const marcar = (nome, on) => {
      const f = campos.get(nome);
      if (!f || !(f instanceof PDFCheckBox)) { faltando.push(nome); return; }
      if (on) f.check(); else f.uncheck();
    };
    /** Lista suspensa: guarda o valor que o cálculo da ficha usa ("modSab") e mostra o rótulo ("sab"). */
    const selecionar = (nome, valor, rotulo) => {
      const f = campos.get(nome);
      if (!f || !(f instanceof PDFDropdown)) { faltando.push(nome); return; }
      f.select(valor);
      f.getSelected = () => [limpar(rotulo)];
      f.updateAppearances(helv);
      delete f.getSelected;
    };
    /** Texto de várias linhas num campo multilinha: diminui a letra até caber; o que sobrar vai para o anexo. */
    const encaixar = (nome, linhas, { max = 8, min = 5, aviso } = {}) => {
      const r = retangulo(nome);
      if (!r) { faltando.push(nome); return; }
      const texto = linhas.filter((l) => l != null).join('\n');
      let tam = max;
      let quebradas = [];
      for (tam = max; tam >= min; tam -= 0.5) {
        quebradas = quebrar(limpar(texto), helv, tam, r.width - 6);
        if (quebradas.length * tam * 1.18 <= r.height - 4) break;
      }
      if (tam < min) {
        tam = min;
        const cabem = Math.max(1, Math.floor((r.height - 4) / (tam * 1.18)));
        quebradas = quebradas.slice(0, cabem - 1);
        quebradas.push(aviso || (opcoes.anexo !== false ? '(continua no anexo)' : '(não coube tudo: gere com o anexo)'));
      }
      set(nome, quebradas.join('\n'), tam);
    };

    const d = T.dados;
    const R = T.regras;
    const desc = estado.descricao || {};
    const NOME_ATR = R.ABREV;

    // ---------- página 1: cabeçalho ----------
    set('Nome', desc.personagem);
    set('Jogador', desc.jogador);
    const rotuloRaca = ficha.raca ? ficha.raca.nome + (ficha.heranca ? ` (${ficha.heranca})` : '') + (ficha.maldicao ? ` · ${ficha.maldicao.nome}` : '') : '';
    set('Raca', rotuloRaca, 8);
    set('Origem', ficha.origem ? ficha.origem.nome : '', 8);
    let classe = ficha.classe ? (ficha.multiclasse ? ficha.rotuloClasses : ficha.classe.nome + (ficha.caminho ? ` (${ficha.caminho})` : '')) : '';
    if ((ficha.trilhas || []).length > 1) classe += ' · ' + ficha.trilhas.map((t) => t.nome).join(' e ');
    else if (ficha.trilha) classe += ' · ' + ficha.trilha.nome;
    const larguraClasse = (retangulo('Classe') || { width: 120 }).width - 4;
    let tamClasse = 7;
    for (const t of [10, 9, 8, 7]) if (helv.widthOfTextAtSize(limpar(classe), t) <= larguraClasse) { tamClasse = t; break; }
    set('Classe', classe, tamClasse);
    set('nivel', ficha.nivel);
    set('Divindade', ficha.divindade ? ficha.divindade.nome : '', 8);

    // atributos
    R.ATRS.forEach((a) => set('mod' + a[0].toUpperCase() + a.slice(1), num(ficha.atributos[a])));

    // PV, PM
    set('vidaMax', ficha.pv); set('vidaAtual', ficha.pv);
    set('manaMax', ficha.pm); set('manaAtual', ficha.pm);

    // ---------- ataques (5 linhas) ----------
    const larguraAtaque = (retangulo('ataque1') || { width: 100 }).width - 4;
    const nomeQueCabe = (a) => {
      const ops = a.nomesPdf || [a.nomeLinha || a.nome];
      const cabe = (nome, tam) => helv.widthOfTextAtSize(limpar(nome), tam) <= larguraAtaque;
      for (const nome of ops) for (const tam of [9, 8, 7, 6]) if (cabe(nome, tam)) return [nome, tam];
      let nome = ops[ops.length - 1];
      while (nome.length > 4 && !cabe(nome + '…', 6)) nome = nome.slice(0, -1).trimEnd();
      return [nome + '…', 6];
    };
    const LINHAS_ATAQUE = 5;
    (ficha.ataquesNaFicha || ficha.ataques || []).slice(0, LINHAS_ATAQUE).forEach((a, i) => {
      const n = i + 1;
      const [nomeA, tam] = nomeQueCabe(a);
      set('ataque' + n, nomeA, tam);
      set('tAtak' + n, a.testeTexto, 9);
      set('dano' + n, a.dano, a.dano && a.dano.length > 9 ? 6 : 8);
      set('critico' + n, a.critico, 8);
      set('tipo' + n, (a.tipo || '').replace('Perfuração', 'Perf.').replace('Impacto', 'Imp.').replace(' e ', '/'), 7);
      set('alcance' + n, a.alcance && a.alcance !== '—' ? a.alcance : '—', 7);
    });

    // ---------- Defesa ----------
    // cálculo da ficha: 10 + mod(Des) + defesa1 + defesa2 + outros; com "armadura pesada" marcada, o atributo vale
    // no máximo o limite (0). Atributo trocado (Car, Sab…) ou somado na pesada vai para "outros".
    const df = ficha.defesa;
    const pesada = !!df.pesada;
    const atrNaFicha = pesada ? 0 : ficha.atributos.des;
    const outrosDef = df.total - 10 - atrNaFicha - df.armadura - df.escudo;
    marcar('checkPesada', pesada);
    set('attLimit', '0');
    set('defesa1', df.armadura || '');
    set('defesa2', df.escudo || '');
    set('defesaOutros', outrosDef || '');
    set('Texto13', df.total);
    const protecoes = ficha.equipamento.itens.filter((i) => i.usavel && i.emUso && (i.categoria === 'armadura' || i.categoria === 'escudo'));
    const arm = protecoes.find((p) => p.categoria === 'armadura');
    const esc = protecoes.find((p) => p.categoria === 'escudo');
    if (arm) { set('armadura1', arm.nome, 8); set('penalidade1', arm.dados.penalidade ? num(arm.dados.penalidade) : ''); }
    if (esc) { set('armadura2', esc.nome, 8); set('penalidade2', esc.dados.penalidade ? num(esc.dados.penalidade) : ''); }
    // penalidade além da armadura e do escudo (sobrecarga, itens): o cálculo da ficha soma as três
    const penItens = (arm ? arm.dados.penalidade || 0 : 0) + (esc ? esc.dados.penalidade || 0 : 0);
    const penExtra = (df.penalidade || 0) - penItens;
    set('penalidadeDeArmadura', penExtra ? num(penExtra) : '', 7);

    // ---------- perícias ----------
    const metade = Math.floor(ficha.nivel / 2);
    set('metadeDoNivel', metade);
    const oficios = ficha.pericias.filter((p) => p.base === 'oficio');
    let usoOficio = 0;
    LINHAS_PERICIA.forEach((pid, i) => {
      let p;
      if (pid === 'oficio') {
        p = oficios[usoOficio];
        set(usoOficio === 0 ? 'Texto8' : 'Texto9', p && p.id.includes(':') ? p.id.split(':')[1] : '', 6);
        usoOficio++;
      } else p = ficha.pericias.find((x) => x.id === pid);
      const n = i + 1;
      const totalCampo = n === 23 ? 'tota23' : 'total' + n;
      if (!p) { if (pid !== 'oficio') faltando.push('perícia ' + pid); return; }
      marcar('treinado' + n, p.treinada);
      set('treino' + (n - 1), p.treino || 0);
      // "outros" da ficha: o que falta para o total depois de ½ nível, treino, o atributo da linha e (nas linhas
      // com penalidade) a penalidade de armadura que o cálculo da ficha já soma
      const atrLinha = ficha.atributos[ATR_PADRAO[i]];
      const penLinha = LINHAS_PENALIDADE.has(i) ? (df.penalidade || 0) : 0;
      const outros = p.total - metade - (p.treino || 0) - atrLinha - penLinha;
      set('outros' + n, outros ? num(outros) : '', 7);
      set(totalCampo, p.utilizavel ? p.total : 'ND');
    });

    // ---------- proficiências e características ----------
    const linhasProf = [];
    linhasProf.push(['Armas simples', ...ficha.proficiencias.map((x) => x.toLowerCase())].join(', ') + '.');
    if (ficha.sentidos.length) linhasProf.push('Sentidos: ' + ficha.sentidos.join(', ') + '.');
    // RD só de alguns tipos (Armadura Óssea do osteon e do Retornado) também entra: rd geral é 0, rdTexto traz os tipos
    if (ficha.rd || ficha.rdTexto) linhasProf.push(`RD ${ficha.rdTexto || ficha.rd}.`);
    if ((ficha.imunidades || []).length) linhasProf.push('Imunidade: ' + ficha.imunidades.join(', ') + '.');
    if ((ficha.idiomas || []).length) linhasProf.push('Idiomas: ' + ficha.idiomas.join(', ') + '.');
    if (ficha.limiteVestidos !== 4) linhasProf.push(`Itens vestidos: até ${ficha.limiteVestidos}.`);
    encaixar('caracteristicas', linhasProf, { max: 7, min: 4.5 });

    // tamanho, manobras e furtividade
    const tam = TAMANHOS[ficha.tamanho] || TAMANHOS['Médio'];
    selecionar('modTamanho', tam[0], ficha.tamanho);
    set('manobras', tam[1]);
    set('tFurtividade', tam[2]);
    const desloc = [`${dec(ficha.deslocamento)}m`, ...(ficha.deslocamentosEspeciais || []).map((x) => `${x.tipo} ${dec(x.v)}m`)].join(', ');
    set('deslocamento', desloc, desloc.length > 6 ? 8 : 14);
    set('Pontos de Experiencia', XP[ficha.nivel].toLocaleString('pt-BR'));
    set('Entre aventuras', '');

    // ---------- equipamento ----------
    const fmtItem = (i) => `${i.nome}${i.qtd > 1 ? ' x' + i.qtd : ''} (${dec(i.espacos || 0)})`;
    const vestidos = ficha.equipamento.itens.filter((i) => i.usavel && i.emUso && i.uso === 'vestido');
    const empunhados = ficha.equipamento.itens.filter((i) => i.categoria === 'arma' && !i.natural);
    const resto = ficha.equipamento.itens.filter((i) => !vestidos.includes(i) && !empunhados.includes(i) && !i.natural);
    encaixar('item1', ['====Armas e itens====', ...empunhados.map(fmtItem), ...resto.map(fmtItem)], { max: 8, min: 5 });
    encaixar('item2', [`====Itens Vestidos (${vestidos.length}/${ficha.limiteVestidos})====`, ...vestidos.map((i, k) => `${k + 1}: ${i.nome}`), '', '====Extras====', ...(ficha.equipamento.partesDinheiro || []).map((x) => `${x.de}: T$ ${moeda(x.v)}`)], { max: 8, min: 5 });
    set('cargaAtual', dec(ficha.carga));
    set('cargaMaxima', ficha.limiteCarga);
    set('levantar', ficha.limiteCarga * 2);
    set('T$', moeda(ficha.equipamento.dinheiro));
    set('TO', '');

    // ---------- página 2: descrição ----------
    const descr = [['Idade', desc.idade], ['Aparência', desc.aparencia], ['Personalidade', desc.personalidade], ['Objetivo', desc.objetivo]].filter(([, v]) => v && String(v).trim()).map(([k, v]) => `${k}: ${v}`);
    encaixar('Descrição', descr.length ? descr : [''], { max: 8, min: 5 });

    // raça e origem
    const lr = ['========Racial========'];
    if (ficha.raca) {
      lr.push(`- ${rotuloRaca}: ${ficha.raca.atributos || ''}`);
      ficha.habilidades.filter((h) => ['habilidade-raca', 'maldicao', 'legado-poder'].includes(h.tipo)).forEach((h) => lr.push(`- ${h.nome}${h.resumo ? ': ' + h.resumo : ''}`));
    }
    lr.push('', '========Origem========');
    if (ficha.origem) {
      const ben = ficha.fontes.filter((f) => f.deOrigem).map((f) => f.nome.replace(/^Origem: /, ''));
      lr.push(`- ${ficha.origem.nome}${ben.length ? ': ' + ben.join(', ') : ''}`);
      ficha.habilidades.filter((h) => h.tipo === 'origem').forEach((h) => { if (h.resumo) lr.push(`- ${h.resumo}`); });
    }
    encaixar('Habilidades de Raça e Origem', lr, { max: 8, min: 4.5 });

    // classe e poderes
    const lc = [];
    lc.push('====Devoto========');
    lc.push(`- Divindade: ${ficha.divindade ? ficha.divindade.nome : '—'}`);
    (ficha.poderesConcedidos || []).forEach((p) => lc.push(`- Poder Concedido: ${p.nome}`));
    lc.push('', '====Classe========');
    if (ficha.classe) {
      const deClasse = ficha.treinadasPor ? ficha.treinadasPor('classe') : [];
      const deInt = ficha.treinadasPor ? ficha.treinadasPor('int') : [];
      lc.push(`- Perícias de Classe: ${deClasse.map(R.nomePericia).join(', ') || '—'}`);
      lc.push(`- Perícias de Inteligência: ${deInt.map(R.nomePericia).join(', ') || '—'}`);
    }
    lc.push('', '====Habilidades de Classe por Nível====');
    ficha.habilidades.filter((h) => h.tipo === 'habilidade-classe').forEach((h) => {
      const deOutra = ficha.multiclasse && h.classeId !== ficha.classe.id ? ` (${d.classesPorId[h.classeId].nome.toLowerCase()})` : '';
      lc.push(`${h.nivelGanho > 0 ? h.nivelGanho : h.desde || 1} - ${h.nome}${deOutra}${h.resumo ? ': ' + h.resumo : ''}`);
    });
    lc.push('', '====Poderes por Nível==');
    ficha.habilidades.filter((h) => ['poder', 'distincao'].includes(h.tipo) || (h.tipo === 'trilha')).forEach((h) => {
      const k = h.nivelVaga || 1;
      lc.push(`${k} - ${h.nome}${h.tipo === 'distincao' ? ' (distinção)' : ''}`);
    });
    encaixar('Habilidades de classe e poderes', lc, { max: 8, min: 4.5 });

    // magias
    const cj0 = (ficha.conjuracoes || [])[0];
    const ATR_CAMPO = { for: 'modFor', des: 'modDes', con: 'modCon', int: 'modInt', sab: 'modSab', car: 'modCar' };
    if (cj0) {
      selecionar('modSelectMagia', ATR_CAMPO[cj0.atr], cj0.atr);
      set('modificadorMagia', ficha.atributos[cj0.atr]);
      set('Resistencia', cj0.cd);
    } else {
      set('modificadorMagia', '');
      set('Resistencia', '');
    }
    const lm = [];
    const CUSTO = R.CUSTO_CIRCULO;
    for (let c = 1; c <= 5; c++) {
      const ms = ficha.magias.filter((m) => (m.circulo || 1) === c);
      if (!ms.length) continue;
      lm.push(`=====${c}º Círculo===== ${CUSTO[c]} PM`);
      ms.forEach((mg) => {
        const m = mg.magia;
        const partes = [m.escola && m.escola.slice(0, 4) + '.', m.execucao, m.alcance, m.area || m.alvo, m.duracao, m.resistencia].filter(Boolean).join(' · ');
        lm.push(`${mg.nome}${mg.custo !== CUSTO[c] ? ` (${mg.custo} PM)` : ''}${mg.concedida ? ' [' + mg.de + ']' : ''} — ${partes}${mg.cd !== (cj0 && cj0.cd) ? ` · CD ${mg.cd}` : ''}`);
      });
      lm.push('');
    }
    if (ficha.conjuracoes && ficha.conjuracoes.length > 1) lm.push(...ficha.conjuracoes.map((c) => `${c.classe.nome}: CD ${c.cd} (${NOME_ATR[c.atr]}), limite ${c.limitePM} PM`));
    encaixar('Magias', lm.length ? lm : [''], { max: 8, min: 4.5 });

    // anotações
    const la = [];
    if (ficha.skyfall) {
      la.push('========Skyfall========');
      la.push(`- Pontos de Sombra: ${ficha.skyfall.ps} · Pontos de Catarse: ${ficha.skyfall.pc} (máx. ${ficha.skyfall.ps})`);
      if (ficha.skyfall.dom) la.push(`- Dom: ${ficha.skyfall.dom}`);
      if (ficha.skyfall.melancolia) la.push(`- Melancolia: ${ficha.skyfall.melancolia}`);
      la.push('');
    }
    if (ficha.idade && ficha.idade.faixa) {
      la.push('========Idade========');
      la.push(`- ${ficha.idade.faixa.nome}${ficha.idade.faixa.niveis ? ` (${sinal(ficha.idade.faixa.niveis)} ${Math.abs(ficha.idade.faixa.niveis) > 1 ? 'níveis' : 'nível'})` : ''}`);
      (ficha.idade.complicacoes || []).forEach((c) => la.push(`- ${c.nome}`));
      la.push('');
    }
    if ((ficha.complicacoes || []).length) {
      la.push('========Complicações========');
      ficha.complicacoes.forEach((c) => la.push(`- ${c.nome}`));
      la.push('');
    }
    if ((ficha.notasOpcionais || []).length) { la.push('========Regras opcionais========'); ficha.notasOpcionais.forEach((n) => la.push('- ' + n)); la.push(''); }
    la.push('========Parceiros========');
    (ficha.parceiros || []).forEach((p) => la.push('- ' + p));
    encaixar('Anotações', la, { max: 8, min: 5 });

    // páginas 3 e 4
    encaixar('Historico', [desc.historico || ''], { max: 9, min: 6 });
    set('Atualização', '');

    if (opcoes.anexo !== false) desenharAnexo(pdf, ficha, estado, { helv, helvB, helvI, limpar, rgb });

    const bytes = await pdf.save({ updateFieldAppearances: true });
    return { bytes, faltando };
  }

  // ---------- anexo ----------
  function desenharAnexo(pdf, ficha, estado, { helv, helvB, helvI, limpar, rgb }) {
    const d = T.dados;
    const R = T.regras;
    const L = 581, A = 779, M = 44, COL = (L - 2 * M - 18) / 2;
    const vermelho = rgb(0.58, 0.18, 0.16), preto = rgb(0.1, 0.1, 0.1), cinza = rgb(0.35, 0.35, 0.35);
    let pagina, x, y, coluna;
    const nova = () => {
      pagina = pdf.addPage([L, A]);
      coluna = 0; x = M; y = A - M;
      const titulo = limpar(`Anexo — ${estado.descricao.personagem || 'Personagem'} · Tormenta20${ficha.skyfall ? ' + Skyfall' : ''}`);
      pagina.drawText(titulo, { x: M, y: A - 30, size: 8, font: helvI, color: cinza });
      pagina.drawLine({ start: { x: M, y: A - 34 }, end: { x: L - M, y: A - 34 }, thickness: 0.5, color: vermelho });
      y = A - M - 4;
    };
    const proximaColuna = () => {
      if (coluna === 0) { coluna = 1; x = M + COL + 18; y = A - M - 4; } else nova();
    };
    const espaco = (h) => { if (y - h < M) proximaColuna(); };
    const texto = (t, { fonte = helv, tamanho = 8, cor = preto, recuo = 0, depois = 2 } = {}) => {
      const linhas = quebrar(limpar(t), fonte, tamanho, COL - recuo);
      for (const l of linhas) {
        espaco(tamanho + 2);
        pagina.drawText(l, { x: x + recuo, y: y - tamanho, size: tamanho, font: fonte, color: cor });
        y -= tamanho + 2;
      }
      y -= depois;
    };
    const secao = (t) => { espaco(40); y -= 6; texto(t.toUpperCase(), { fonte: helvB, tamanho: 11, cor: vermelho, depois: 4 }); };
    const item = (titulo, corpo, extra) => {
      espaco(30);
      texto(titulo, { fonte: helvB, tamanho: 9, depois: 1 });
      if (extra) texto(extra, { fonte: helvI, tamanho: 7.5, cor: cinza, depois: 1 });
      semMarkdown(corpo).split(/\n+/).filter((p) => p.trim()).forEach((p) => texto(p, { tamanho: 8, depois: 2 }));
      y -= 3;
    };
    const ref = (f) => [f.livro, f.pagina ? 'p. ' + f.pagina : ''].filter(Boolean).join(' ');

    nova();
    texto(limpar(estado.descricao.personagem || 'Personagem sem nome'), { fonte: helvB, tamanho: 16, depois: 2 });
    const linhaClasse = [ficha.raca && ficha.raca.nome, ficha.classe && `${ficha.rotuloClasses}${ficha.multiclasse ? `, personagem de ${ficha.nivel}º nível` : ''} (${ficha.patamar.toLowerCase()})`, ficha.origem && 'origem ' + ficha.origem.nome, ficha.divindade && 'devoto de ' + ficha.divindade.nome].filter(Boolean).join(' · ');
    texto(linhaClasse, { tamanho: 9, cor: cinza, depois: 8 });

    const dsc = estado.descricao;
    const camposDesc = [['Idade', dsc.idade], ['Aparência', dsc.aparencia], ['Personalidade', dsc.personalidade], ['Histórico', dsc.historico], ['Objetivo', dsc.objetivo]].filter(([, v]) => v && String(v).trim());
    if (camposDesc.length) { secao('Descrição'); camposDesc.forEach(([k, v]) => item(k, String(v))); }

    if ((ficha.notasOpcionais || []).length || (ficha.idade && ficha.idade.faixa)) {
      secao('Regras opcionais em uso');
      (ficha.notasOpcionais || []).forEach((n) => texto('• ' + n, { tamanho: 8, depois: 1 }));
      ficha.fontes.filter((f) => ['idade', 'complicacao'].includes(f.tipo)).forEach((f) => item(f.nome, f.texto || f.resumo || '', ref(f)));
    }

    if (ficha.raca) {
      secao((ficha.raca.skyfall ? 'Legado: ' : 'Raça: ') + ficha.raca.nome + (ficha.maldicao ? ' · maldição ' + ficha.maldicao.nome : ''));
      texto(`${ficha.raca.atributos || ''}. ${ficha.raca.livro || ''} p. ${ficha.raca.pagina}.`, { fonte: helvI, tamanho: 7.5, cor: cinza, depois: 4 });
      ficha.fontes.filter((f) => ['habilidade-raca', 'legado-poder', 'maldicao'].includes(f.tipo)).forEach((f) => item(f.nome, f.texto, ref(f)));
      // prejuízos e contrapesos da maldição (os da mesa, como o Retornado, trazem esta parte à parte)
      if (ficha.maldicao) (ficha.maldicao.prejuizos || []).forEach((p) => item(`${p.nome} (prejuízo de ${ficha.maldicao.nome})`, p.texto, ficha.maldicao.mesa ? 'Skyfall, regra da mesa' : 'Skyfall'));
    }
    // uma seção por classe; em multiclasse cada uma com o seu nível de classe (LB p. 35)
    ficha.classes.forEach(({ classe: c, nivel: nc }, i) => {
      const multi = ficha.multiclasse;
      const deC = multi ? ' de ' + c.nome.toLowerCase() : '';
      secao('Classe: ' + c.nome + (multi ? ` (${nc} níve${nc > 1 ? 'is' : 'l'})` : ''));
      const totais = `${ficha.pv} PV, ${ficha.pm} PM${ficha.rd ? ', RD ' + ficha.rd : ''}${ficha.conjurador ? ', magias até o ' + ficha.circuloMax + 'º círculo' : ''}`;
      const cab = i === 0
        ? `PV ${c.pv1} + Con (+${c.pvNivel} + Con por nível) · ${c.pmNivel} PM por nível. ${multi ? `${ficha.rotuloClasses}, personagem de ${ficha.nivel}º nível: ${totais}.` : `No ${ficha.nivel}º nível: ${totais}.`}`
        : `Multiclasse (LB p. 35): ${c.pvNivel} + Con PV por nível, inclusive no 1º nível desta classe · ${c.pmNivel} PM por nível, somados · sem as perícias e proficiências desta classe. Entrou no ${ficha.progressao.porNivel.indexOf(c.id)}º nível de personagem.`;
      texto(cab, { fonte: helvI, tamanho: 7.5, cor: cinza, depois: 4 });
      ficha.fontes.filter((f) => f.tipo === 'habilidade-classe' && f.classeId === c.id).forEach((f) => item(f.nome, (f.resumo && nc > 1 ? `No ${nc}º nível${deC}: ${f.resumo}.\n` : '') + (f.texto || ''), `${ref(f)}${f.desde > 1 ? ` · a partir do ${f.desde}º nível${deC}` : ''}`));
    });
    ficha.fontes.filter((f) => f.tipo === 'trilha' || f.tipo === 'habilidade-trilha').forEach((f, i) => { if (i === 0) secao('Trilha (Skyfall)'); item(f.nome, f.texto || f.resumo || '', ref(f)); });
    if (ficha.origem) {
      secao('Origem: ' + ficha.origem.nome);
      ficha.fontes.filter((f) => f.tipo === 'origem' || f.deOrigem).forEach((f) => item(f.nome, f.texto || f.resumo || '', ref(f)));
      if (ficha.origem.itensTexto) item('Itens', ficha.origem.itensTexto);
    }
    if (ficha.divindade) {
      const dv = ficha.divindade;
      secao('Devoção: ' + dv.nome);
      item(dv.nome + (dv.titulo ? ', ' + dv.titulo : ''), [dv.crencas && 'Crenças e objetivos. ' + dv.crencas, dv.simbolo && 'Símbolo sagrado. ' + dv.simbolo, dv.energia && 'Canalizar energia. ' + dv.energia, dv.armaPreferida && 'Arma preferida. ' + dv.armaPreferida, dv.obrigacoes && 'Obrigações & restrições. ' + dv.obrigacoes].filter(Boolean).join('\n'), `${dv.livro || ''} p. ${dv.pagina}`);
    }
    if ((ficha.linhasAtaque || []).length) {
      secao('Ataques');
      texto('Teste de ataque · dano · crítico. As variações já somam o efeito na conta; a condição e o custo estão em cada uma.', { fonte: helvI, tamanho: 7.5, cor: cinza, depois: 4 });
      const linha = (l) => [l.testeTexto, l.dano, l.critico, l.alcance && l.alcance !== '—' ? 'alcance ' + l.alcance.toLowerCase() : '', l.custo].filter(Boolean).join(' · ');
      const corpoDe = (l) => [...(l.quando || []).map((q) => 'Quando: ' + q), ...(l.notas || [])].join('\n');
      ficha.ataques.forEach((at) => {
        item(at.nome, [linha(at), ...(at.notas || [])].join('\n'), 'arma');
        (at.formas || []).forEach((v) => item('   + ' + v.nome, [linha(v), corpoDe(v)].filter(Boolean).join('\n'), `${v.livro} p. ${v.pagina}`));
      });
      (ficha.ataquesManuais || []).forEach((m) => item(m.nome, [linha(m), corpoDe(m)].filter(Boolean).join('\n'), m.livre ? 'escrito à mão' : 'montado'));
    }
    const poderes = ficha.fontes.filter((f) => ['poder', 'distincao', 'poder-concedido'].includes(f.tipo));
    if (poderes.length) {
      secao('Poderes');
      poderes.forEach((p) => item(p.nome, (p.texto || '') + (p.poder && p.poder.preRequisito ? `\nPré-requisito: ${p.poder.preRequisito}.` : ''), [p.rotuloTipo || (p.tipo === 'distincao' ? 'Poder de distinção' : 'Poder'), ref(p), p.nivelVaga ? 'escolhido no ' + p.nivelVaga + 'º nível' : p.de ? 'de ' + p.de : ''].filter(Boolean).join(' · ')));
    }
    if (ficha.magias.length) {
      secao('Magias');
      ficha.magias.forEach((mg) => {
        const m = mg.magia;
        const stats = [['Execução', m.execucao], ['Alcance', m.alcance], ['Alvo', m.alvo], ['Área', m.area], ['Efeito', m.efeito], ['Duração', m.duracao], ['Resistência', m.resistencia]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('; ');
        const aprim = (m.aprimoramentos || []).map((a) => (a.custo ? `• ${a.custo}: ` : '') + a.texto).join('\n');
        item(`${m.nome} (${m.circulo || 1}º círculo, ${m.escolaNome || m.escola || ''})`, [stats + '.', m.descricao, aprim].filter(Boolean).join('\n'), `${m.livro || ''} p. ${m.pagina} · ${mg.custo} PM · CD ${mg.cd} · de ${mg.de}`);
      });
    }
    secao('Equipamento');
    ficha.equipamento.itens.forEach((i) => {
      texto(`• ${i.nome}${i.qtd > 1 ? ' x' + i.qtd : ''} — ${dec(i.espacos || 0)} esp. (${i.origem}${i.valorTexto && i.possuido ? ', ' + i.valorTexto : ''})`, { tamanho: 8, depois: 1 });
      if (!i.usavel) return;
      const sub = (t) => texto(t, { fonte: helvI, tamanho: 7.5, cor: cinza, recuo: 8, depois: 1 });
      if (!i.emUso) { if (i.relatorio && i.relatorio.aplicados.length) sub('guardado: não conta na ficha enquanto não estiver em uso'); return; }
      if (i.foraDoLimite) sub(`passa do limite de ${ficha.limiteVestidos} itens vestidos: sem benefício`);
      if (i.relatorio && i.relatorio.aplicados.length) sub('na ficha: ' + i.relatorio.aplicados.join('; '));
      if (i.relatorio && i.relatorio.ignorados.length) sub(i.relatorio.ignorados.join('; '));
      const notas = [...(i.notas || []), ...((i.mods && i.mods.notas) || [])];
      if (notas.length) sub('também: ' + notas.join('; '));
    });
    texto(`Dinheiro: T$ ${moeda(ficha.equipamento.dinheiro)} · Carga ${dec(ficha.carga)}/${ficha.limiteCarga}${ficha.cargaIgnorada ? ' (não contada: regra da mesa)' : ''} · Itens vestidos ${ficha.vestidos}/${ficha.limiteVestidos}`, { fonte: helvB, tamanho: 8, depois: 4 });
    const especiais = ficha.equipamento.itens.filter((i) => i.possuido && (i.magico || (i.melhorias || []).length || i.material));
    if (especiais.length) {
      secao('Itens mágicos e superiores');
      especiais.forEach((i) => {
        const partes = [];
        if (i.magico) partes.push(i.magico.texto);
        (i.melhorias || []).map((id) => d.melhoriasPorId[id]).filter(Boolean).forEach((m) => partes.push(`${m.nome}. ${m.texto}`));
        if (i.material && d.melhoriasPorId[i.material]) partes.push(`${d.melhoriasPorId[i.material].nome}. ${d.melhoriasPorId[i.material].texto}`);
        const extra = i.magico ? `Item mágico · ${i.magico.livro || ''} p. ${i.magico.pagina}` : `Item superior${i.valorTexto ? ' · ' + i.valorTexto : ''}`;
        item(i.nome, partes.join('\n'), extra);
      });
    }
    if (ficha.avisos.length) {
      secao('Observações');
      ficha.avisos.forEach((a) => texto('• ' + a, { tamanho: 8, depois: 1 }));
    }
  }

  T.pdf = { gerarPDF, quebrar, LINHAS_PERICIA };
})(typeof window !== 'undefined' ? window : globalThis);
