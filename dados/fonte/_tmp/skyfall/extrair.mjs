// Gera dados/fonte/skyfall.texto.json a partir do skyfall.md (texto literal recortado por títulos e negritos).
// Uso: node dados/fonte/_tmp/skyfall/extrair.mjs <skyfall.md> <saida.json>
import fs from 'node:fs';
import { lerBlocos, arvore, achar, textoDe, itens, poder, idDe, limparPoder, RELATO } from './base.mjs';

const [, , SRC, SAIDA] = process.argv;
const R = arvore(lerBlocos(SRC));
const F = 'skyfall';
const avisos = [];
const sec = (...t) => achar(R, ...t);
const txt = (no) => textoDe(no.blocos);
const sub = (no, pred) => no.filhos.find((f) => pred(f.titulo));
const tiraItalico = (s) => s.replace(/(?<!\*)\*(?!\*)/g, '').replace(/ {2,}/g, ' ').trim();

// ---------- tabela de tamanho e deslocamento (p. 9) ----------
const bonus = sec('Bônus de Atributo, Tipo, Tamanho e Deslocamento');
const linhasTab = bonus.blocos.filter((b) => b.k === 'tr').slice(1);
const TAB = {};
for (const [leg, tam, desl] of linhasTab.map((b) => b.celulas)) TAB[idDe(leg.replace(/\s*\(.*\)/, ''))] = { tamanho: tam, deslocamentoTexto: desl };

// ---------- legados ----------
const NOME_LEGADO = { Anuro: 'Anuro', Draco: 'Draco', Elfe: 'Elfe', Gnomo: 'Gnomo', 'Humani Maresia': 'Humani Maresia', 'Humani Mortalha': 'Humani Mortalha', Kishin: 'Kishin', Sanguirs: 'Sanguir', 'Tôra': 'Tôra', Urodelos: 'Urodelo', Walshie: 'Walshie', Tatsunokos: 'Tatsunoko' };
const CABEC_TAB_COR = '| Cor | Efeito |'; // a tabela do livro repete o cabeçalho "Legado | Tamanho" por engano (Tabelas 1-2 e 1-3)

function lerMelancolia(b) {
  // "**Melancolia: O Peso do Coração.** *“...”*" | "**Sede por Poder (Melancolia):** “*...”*" | "**Melancolia: Inexorável*** “...”*"
  const m = b.texto.match(/^\*\*([^*]+?)\*\*([\s\S]*)$/);
  let rot = m[1].trim();
  let nome = /^Melancolia:/.test(rot) ? rot.replace(/^Melancolia:\s*/, '') : rot.replace(/\s*\(Melancolia\)\s*:?$/, '');
  nome = nome.replace(/[.:]$/, '').trim();
  const citacao = m[2].replace(/\*/g, '').replace(/ {2,}/g, ' ').trim();
  return { nome, citacao, pagina: b.pagina };
}

function lerLegado(no, base) {
  const nomeL = NOME_LEGADO[no.titulo];
  const id = idDe(nomeL);
  const blocos = no.blocos.map((b) => (b.k === 'p' && /^Tabela 1-[23]:/.test(b.texto) ? { ...b, texto: '**' + b.texto + '**' } : b));
  // a linha de cabeçalho da tabela vem com "Legado | Tamanho": troca pelo cabeçalho certo
  let primeiraLinha = true;
  const blocos2 = blocos.map((b) => { if (b.k === 'tr' && primeiraLinha) { primeiraLinha = false; return { ...b, celulas: ['Cor', 'Efeito'] }; } return b; });
  const iMel = blocos2.findIndex((b) => b.k === 'p' && /^\*\*[^*]*Melancolia/.test(b.texto));
  const intro = blocos2.slice(0, iMel);
  const mel = lerMelancolia(blocos2[iMel]);
  const resto = blocos2.slice(iMel + 1);
  const { intro: explic, lista } = itens(resto);
  const habilidades = lista.map((it) => poder(it));
  habilidades.forEach((h) => delete h.preRequisito);
  const noPod = sub(no, (t) => t.startsWith('Poderes de'));
  const poderes = itens(noPod.blocos).lista.map((it) => poder(it));
  const tabId = id.startsWith('humani') ? 'humani' : id;
  const tab = TAB[tabId];
  if (!tab) avisos.push('legado sem linha na tabela de tamanho: ' + id);
  const desl = /^(\d+)m$/.exec(tab.deslocamentoTexto);
  const r = {
    id, nome: nomeL, fonte: F, pagina: no.pagina,
    descricao: [base ? textoDe(base.intro) : null, textoDe(intro)].filter(Boolean).join('\n\n'),
    atributosTexto: ATR_TEXTO,
    tamanho: tab.tamanho, deslocamento: desl ? +desl[1] : null, deslocamentoTexto: tab.deslocamentoTexto,
    tipo: 'humanoide', longevidade: null,
    melancolia: { nome: mel.nome, pagina: mel.pagina, citacao: mel.citacao, texto: textoDe(explic) },
    dom: [...(base ? base.habilidades.map((h) => h.id) : []), ...habilidades.map((h) => h.id)],
    habilidades: [...(base ? base.habilidades : []), ...habilidades],
    poderes,
  };
  if (base) r.variante = { de: 'humani', nome: 'Humani', pagina: base.pagina };
  if (no.titulo !== nomeL) r.titulo = no.titulo;
  return r;
}

const bonusItens = bonus.blocos.filter((b) => b.k === 'li').map((b) => b.texto.replace(/,? ou;$/, '').replace(/\.$/, ''));
const ATR_TEXTO = bonusItens.join(' ou ').replace(/-1/, '–1'); // "+1 em três atributos diferentes ou +2 em um atributo, +1 em outro e –1 em um terceiro"

const noLeg = sec('Legados');
const legados = [];
let baseHumani = null;
for (const f of noLeg.filhos) {
  if (f.titulo === 'Humani') {
    const { intro, lista } = itens(f.blocos);
    baseHumani = { intro, pagina: f.pagina, habilidades: lista.map((it) => { const p = poder(it); delete p.preRequisito; return p; }) };
    continue;
  }
  if (f.titulo === 'Duas Melancolias') continue;
  legados.push(lerLegado(f, f.titulo.startsWith('Humani ') ? baseHumani : null));
}

const regraAtributosLegado = {
  id: 'regra-atributos-legado', nome: 'Bônus de atributo dos legados', fonte: F, pagina: bonus.pagina,
  texto: textoDe(bonus.blocos.filter((b) => b.k === 'p' && !/^Painéis decorativos/.test(b.texto) && !/^Legados: tamanho/.test(b.texto) && !/^Além disso, é importante/.test(b.texto)).concat(bonus.blocos.filter((b) => b.k === 'li'))),
  opcoes: [
    { id: 'tres-mais-um', nome: bonusItens[0], bonus: [1, 1, 1] },
    { id: 'mais-dois-mais-um-menos-um', nome: bonusItens[1].replace(/-1/, '–1'), bonus: [2, 1, -1] },
  ],
};
// o texto acima junta a frase de abertura e as duas opções (na ordem do livro)
regraAtributosLegado.texto = textoDe([bonus.blocos.find((b) => b.k === 'p' && /^Ao criar um personagem/.test(b.texto)), ...bonus.blocos.filter((b) => b.k === 'li')]);

// ---------- maldições ----------
const noMal = sec('Maldições');
const maldicoes = noMal.filhos.map((f) => {
  const { intro, lista } = itens(f.blocos);
  const noPod = sub(f, (t) => t.startsWith('Poderes de'));
  return {
    id: idDe(f.titulo), nome: f.titulo, fonte: F, pagina: f.pagina, descricao: textoDe(intro),
    habilidades: lista.map((it) => { const p = poder(it); delete p.preRequisito; return p; }),
    poderes: itens(noPod.blocos).lista.map((it) => poder(it)),
  };
});

// ---------- trilhas ----------
const noTr = sec('Trilhas');
const EXTRAS = new Set(['Escolhendo Novas Trilhas', 'Talento Prestigiado', 'Linhagens de Feiticeiros Adicionais', 'Protótipos', 'Maestria Bélica', 'Favores de Pactuado']);
const ID_TRILHA = { Necromante: 'necromante-skyfall' }; // mesmo nome da classe variante Necromante (Heróis p. 34)
const trilhas = [];
const filhosTr = noTr.filhos;
for (let k = 0; k < filhosTr.length; k++) {
  const f = filhosTr[k];
  if (EXTRAS.has(f.titulo)) continue;
  const car = sub(f, (t) => t === 'Características da trilha');
  const pod = sub(f, (t) => t.startsWith('Poderes de'));
  let ava = sub(f, (t) => t.endsWith('Avançado'));
  if (!ava && filhosTr[k + 1] && filhosTr[k + 1].titulo === 'Favores de Pactuado') ava = sub(filhosTr[k + 1], (t) => t.endsWith('Avançado'));
  const ci = itens(car.blocos).lista;
  const prof = ci.find((i) => /^Proficiências?$/.test(i.nome));
  const per = ci.find((i) => i.nome === 'Perícia');
  const hab = ci.filter((i) => i !== prof && i !== per);
  if (hab.length !== 1) avisos.push(`trilha ${f.titulo}: ${hab.length} habilidades de trilha`);
  const h = poder(hab[0]); delete h.preRequisito;
  const av = itens(ava.blocos);
  const avLimpo = limparPoder(ava.titulo, av.intro);
  const t = {
    id: ID_TRILHA[f.titulo] || idDe(f.titulo), nome: f.titulo, fonte: F, pagina: f.pagina,
    descricao: txt(f),
    proficienciasTexto: prof ? textoDe(prof.blocos) : null,
    periciaTexto: textoDe(per.blocos),
    habilidade: h,
    poderes: itens(pod.blocos).lista.map((it) => poder(it)),
    avancado: { nome: ava.titulo, pagina: ava.pagina, texto: avLimpo.texto, ...(avLimpo.magico ? { magico: true } : {}), poderes: av.lista.map((it) => { const p = poder(it); delete p.preRequisito; return p; }) },
  };
  if (ava.titulo !== f.titulo + ' Avançado') t.avancado.titulo = ava.titulo;
  if (pod.titulo !== 'Poderes de ' + f.titulo) t.poderesTitulo = pod.titulo;
  trilhas.push(t);
}
const trilha = (id) => trilhas.find((x) => x.id === id);

// Talento Prestigiado (fim da trilha Artesão de Guilda)
{
  const no = sec('Talento Prestigiado');
  const OFICIO = { 'Armeiro Prestigiado': 'oficio:armeiro', 'Artesão Prestigiado': 'oficio:artesao', 'Alfaiate Prestigiado': 'oficio:alfaiate' };
  trilha('artesao-de-guilda').talentoPrestigiado = {
    nome: no.titulo, pagina: no.pagina, texto: txt(no),
    talentos: no.filhos.map((f) => {
      const desc = f.blocos.filter((b) => b.k === 'p');
      const nivel = (rot) => { const b = f.blocos.find((x) => x.k === 'li' && x.texto.startsWith('**' + rot)); return b.texto.replace(/^\*\*[^*]+\*\*\s*/, '').trim(); };
      return { id: idDe(f.titulo), nome: f.titulo, pagina: f.pagina, oficio: OFICIO[f.titulo], texto: textoDe(desc), basico: nivel('Básico'), avancado: nivel('Avançado') };
    }),
  };
}

// Linhagens de Feiticeiros Adicionais (herdeiro ancestral e arcanista feiticeiro)
const noLin = sec('Linhagens de Feiticeiros Adicionais');
const linhagensFeiticeiro = noLin.filhos.map((f) => {
  const nivel = (rot) => { const b = f.blocos.find((x) => x.k === 'li' && x.texto.startsWith('**' + rot)); return b.texto.replace(/^\*\*[^*]+\*\*\s*/, '').trim(); };
  return { id: idDe(f.titulo), nome: f.titulo, fonte: F, pagina: f.pagina, para: ['herdeiro-ancestral', 'arcanista:feiticeiro'], texto: textoDe(f.blocos.filter((b) => b.k === 'p')), basica: nivel('Básica'), aprimorada: nivel('Aprimorada') };
});
trilha('herdeiro-ancestral').linhagens = { nome: noLin.titulo, pagina: noLin.pagina, texto: txt(noLin), ids: linhagensFeiticeiro.map((l) => l.id) };

// "Ofício (Magitec)" está no bloco do Magitec Avançado, mas descreve o Ofício novo (a perícia da trilha): sai da lista de poderes
{
  const t = trilha('magitecnico');
  const i = t.avancado.poderes.findIndex((p) => p.id === 'oficio-magitec');
  t.oficio = t.avancado.poderes.splice(i, 1)[0];
}

// Protótipos (fim da trilha Magitécnico)
{
  const no = sec('Protótipos');
  const { intro, lista } = itens(no.blocos);
  trilha('magitecnico').prototipos = {
    nome: no.titulo, pagina: no.pagina, texto: textoDe(intro).replace(/listados$/, 'listados.'),
    lista: lista.map((it) => { const p = poder(it); delete p.preRequisito; p.tipo = it.nome.match(/^Protótipo (\S+):/)[1]; return p; }),
  };
}
// Maestria Bélica (fim da trilha Mestre das Armas)
{
  const no = sec('Maestria Bélica');
  const { intro, lista } = itens(no.blocos);
  trilha('mestre-das-armas').maestrias = {
    nome: no.titulo, pagina: no.pagina, texto: textoDe(intro),
    lista: lista.map((it) => { const p = poder(it); delete p.preRequisito; p.habilidadeArma = p.id; return p; }),
  };
}
// Favores de Pactuado
{
  const no = sec('Favores de Pactuado');
  const ps = no.blocos;
  const iMen = ps.findIndex((b) => b.texto === '**Favores Menores**');
  const iMai = ps.findIndex((b) => b.texto === '**Favores Maiores**');
  trilha('pactuado').favores = {
    nome: no.titulo, pagina: no.pagina, texto: textoDe(ps.slice(0, iMen)),
    menores: ps.slice(iMen + 1, iMai).map((b) => b.texto),
    maiores: ps.slice(iMai + 1).filter((b) => b.k === 'li').map((b) => b.texto),
  };
}

// ---------- deusas e poderes concedidos ----------
const noDeu = sec('Deusas');
const noCon = sec('Poderes Concedidos');
const concedidos = itens(noCon.blocos).lista.map((it) => ({ ...poder(it), fonte: F, grupo: 'concedido', deuses: [] }));
const conPorId = new Map(concedidos.map((p) => [p.id, p]));
const ARMA_ID = { 'Machado de batalha': 'machado-de-batalha', 'Tridente.': 'tridente', 'Foice e corrente.': 'foice-e-corrente', 'Yedo.': 'yedo', 'Malho (martelo de guerra)': 'martelo-de-guerra', 'Bordão.': 'bordao', 'Espada longa.': 'espada-longa' };
const ENERGIA = (s) => (/^Positiva ou negativa/.test(s) ? 'escolha' : /^Ao acaso/.test(s) ? 'acaso' : /^Positiva/.test(s) ? 'positiva' : /^Negativa/.test(s) ? 'negativa' : null);
const deusas = noDeu.filhos.map((f) => {
  const campos = Object.fromEntries(itens(f.blocos).lista.map((it) => [it.nome, textoDe(it.blocos)]));
  const dg = sub(f, (t) => t === 'Dogmas');
  const di = itens(dg.blocos);
  const outros = Object.fromEntries(di.lista.map((it) => [it.nome, textoDe(it.blocos)]));
  const dogmasLista = di.intro.filter((b) => b.k === 'li').map((b) => b.texto);
  const poderesTexto = outros['Poderes Concedidos'] || campos['Poderes Concedidos'];
  const nomes = poderesTexto.replace(/\.$/, '').split(/[,;]\s*/).map((s) => s.trim()).filter(Boolean);
  const id = idDe(f.titulo);
  const ids = nomes.map((n) => { const pid = idDe(n); if (!conPorId.has(pid)) avisos.push(`deusa ${f.titulo}: poder "${n}" não achado`); else conPorId.get(pid).deuses.push(id); return pid; });
  // cada dogma corresponde a um poder (p. 39): liga pelo nome
  const dogmas = dogmasLista.map((d) => {
    const nd = idDe(d);
    let melhor = null, nota = 0;
    for (const pid of ids) { const pal = pid.split('-').filter((w) => w.length > 2 && !['que', 'com', 'para'].includes(w)); const n = pal.filter((w) => nd.includes(w)).length / pal.length; if (n > nota) { nota = n; melhor = pid; } }
    return { texto: d, poder: melhor };
  });
  const arma = campos['Arma Preferida'];
  return {
    id, nome: f.titulo, fonte: F, pagina: f.pagina,
    ritos: campos['Ritos de Devoção'], simbolo: campos['Símbolo Sagrado'],
    energiaTexto: campos['Canalizar Energia'], energia: ENERGIA(campos['Canalizar Energia']),
    armaPreferida: arma, armaPreferidaId: ARMA_ID[arma] || null,
    dogmas, expiacao: outros['Expiação'], poderesTexto, poderesConcedidos: ids,
  };
});
for (const p of concedidos) if (!p.deuses.length) avisos.push('concedido sem deusa: ' + p.id);
const poderes = concedidos.map(({ id, nome, fonte, pagina, grupo, texto, preRequisito, deuses, magico }) => ({ id, nome, fonte, pagina, grupo, texto, preRequisito, deuses, ...(magico ? { magico } : {}) }));

// ---------- idiomas ----------
const noId = achar(R, 'Idiomas', 'Idiomas');
const idiomas = [
  { id: 'comum', nome: 'Comum', fonte: F, pagina: sec('Idiomas').pagina, inicial: true, texto: 'Todo personagem inicia sua carreira falando o idioma comum e um número adicional igual a 1 + Inteligência.' },
  ...noId.blocos.map((b) => { const m = b.texto.match(/^([^.]+)\.(.*)$/); return { id: idDe(m[1]), nome: m[1].trim(), fonte: F, pagina: b.pagina, texto: m[2].trim().replace(/([^.])$/, '$1.') }; }),
];

// ---------- armas ----------
const noArm = sec('Armas');
const armas = [];
{
  let tabela = null, grupo = null;
  for (const b of noArm.blocos) {
    if (b.k === 'p' && /^Tabela 2-2/.test(b.texto)) { tabela = 'fogo'; continue; }
    if (b.k === 'p' && /^Tabela 2-3/.test(b.texto)) { tabela = 'regional'; continue; }
    if (b.k !== 'tr') continue;
    const c = b.celulas;
    if (c.length === 1) { grupo = /Duas/.test(c[0]) ? 'duas' : 'uma'; continue; }
    if (c[1] === 'Preço') continue;
    const [nome, preco, dano, critico, alcance, tipo, espacos] = c;
    armas.push({
      id: idDe(nome), nome, fonte: F, pagina: b.pagina,
      categoria: tabela === 'fogo' ? 'fogo' : 'marcial', proposito: tabela === 'fogo' ? 'distancia' : 'corpo', // as regionais são de corpo a corpo; bumerangue e foice e corrente têm alcance por serem de arremesso
      empunhadura: grupo, preco: +preco.replace(/[^\d]/g, ''), dano, critico: critico.toLowerCase(), alcance: alcance === '-' ? null : alcance, tipo, espacos: +espacos,
      habilidades: [], texto: null, ...(tabela === 'fogo' ? { substituiArmasDeFogoT20: true } : {}),
    });
  }
  const desc = itens(noArm.blocos.filter((b) => b.k === 'p' && lerDesc(b))).lista;
  function lerDesc(b) { return /^\*\*[^*]+:\*\*/.test(b.texto); }
  for (const it of desc) {
    const a = armas.find((x) => x.id === idDe(it.nome));
    if (!a) { avisos.push('descrição sem arma: ' + it.nome); continue; }
    a.texto = textoDe(it.blocos);
  }
  for (const a of armas) if (!a.texto) avisos.push('arma sem descrição: ' + a.id);
}
// habilidades de arma pelo texto (palavras em itálico ou "É uma arma ágil")
const HAB_ARMA = { agil: /(?<!\p{L})ágil(?!\p{L})/iu, alongada: /(?<!\p{L})alongada(?!\p{L})/iu, dupla: /(?<!\p{L})dupla(?!\p{L})/iu, versatil: /(?<!\p{L})versátil(?!\p{L})/iu, desbalanceada: /(?<!\p{L})desbalanceada(?!\p{L})/iu, leve: /\*leve\*|\*level\*/i, arremesso: /arremess/i };
for (const a of armas) for (const [h, re] of Object.entries(HAB_ARMA)) if (re.test(a.texto || '')) a.habilidades.push(h);
// validar.mjs trata toda lista "habilidades" como lista de objetos com id: as palavras vão para a mecânica
// (M.armasSkyfall[id].propriedades, em mec-skyfall.js) e saem do texto.json. Lista conferida em propriedades-armas.json.
const PROPRIEDADES = Object.fromEntries(armas.map((a) => [a.id, a.habilidades]));
for (const a of armas) delete a.habilidades;

// ---------- materiais ----------
const noMat = sec('Materiais Especiais');
const linhasMat = noMat.blocos.filter((b) => b.k === 'tr').map((b) => b.celulas);
const cabMat = linhasMat[0]; // ['', 'Aço-Índigo', 'Estofamento', 'Ferro Vahmaniano', 'Nácar', 'Magmatita', 'Espaços'] — "Espaços" = Ossada de Sauros (erro do livro)
const COL_MAT = { 'aco-indigo': 1, estofamento: 2, 'ferro-varmahniano': 3, nacar: 4, magmatita: 5, 'ossada-de-sauros': 6 };
const LIN_MAT = { 'Arma': 'arma', 'Armadura Leve': 'armaduraLeve', 'Armadura Pesada': 'armaduraPesada', 'Escudo': 'escudo', 'Esotéricos': 'esoterico' };
const materiais = noMat.filhos.map((f) => {
  const { intro, lista } = itens(f.blocos);
  const id = idDe(f.titulo);
  const precos = {};
  for (const l of linhasMat.slice(1)) { const v = l[COL_MAT[id]]; precos[LIN_MAT[l[0]]] = v === '-' ? null : +v.replace(/[^\d]/g, ''); }
  const para = new Set();
  for (const it of lista) {
    const n = it.nome.toLowerCase();
    if (/^arma$/.test(n)) para.add('arma');
    if (/armadura/.test(n)) para.add('armadura');
    if (/escudo/.test(n)) para.add('escudo');
    if (/esotérico/.test(n)) para.add('esoterico');
  }
  return {
    id, nome: f.titulo, fonte: F, pagina: f.pagina, para: [...para], preRequisito: null,
    texto: [textoDe(intro), ...lista.map((it) => `**${it.nome}.** ${textoDe(it.blocos)}`)].join('\n\n'),
    precos,
  };
});

// ---------- aposentadoria ----------
const noApo = sec('Lista de Benefícios de Aposentadoria');
const aposentadoria = itens(noApo.blocos).lista.map((it) => {
  const pat = {};
  const outros = [];
  for (const b of it.blocos) {
    const m = b.texto.match(/^\*(Iniciante|Veterano|Campeão ou Lenda)\s*:?\s*\*\s*:?\s*([\s\S]*)$/);
    if (m) pat[{ Iniciante: 'iniciante', Veterano: 'veterano', 'Campeão ou Lenda': 'campeaoOuLenda' }[m[1]]] = m[2].trim();
    else outros.push(b);
  }
  const r = { id: idDe(it.nome), nome: it.nome, fonte: F, pagina: it.pagina, texto: textoDe(outros) };
  if (Object.keys(pat).length) {
    r.patamares = pat;
    r.texto += '\n\n' + Object.entries(pat).map(([k, v]) => `*${{ iniciante: 'Iniciante', veterano: 'Veterano', campeaoOuLenda: 'Campeão ou Lenda' }[k]}:* ${v}`).join('\n\n');
  }
  return r;
});

// ---------- regras ----------
const regra = (nome, no, extra = {}) => ({ nome, pagina: no.pagina, texto: txt(no), ...extra });
const juntar = (...nos) => nos.map((n) => (n.blocos.length ? (n.nivel >= 3 ? `**${n.titulo}**\n\n` : '') + txt(n) : '')).filter(Boolean).join('\n\n');
const tabelaSombra = sec('Consumindo Sua Sombra').blocos.filter((b) => b.k === 'tr').slice(1).map((b) => ({ custo: +b.celulas[0], pedido: b.celulas[1] }));
const consumindo = sec('Consumindo Sua Sombra');
const noSkyT20 = sec('Skyfall e T20');
const regrasSkyfall = {
  skyfallET20: { nome: 'Skyfall e T20', pagina: noSkyT20.pagina, texto: juntar(noSkyT20, sub(noSkyT20, (t) => t === 'Isso é proposital.')), nivelMaximoConhecido: 13 },
  passoAPasso: regra('Passo a Passo', sec('Passo a Passo')),
  legadosEMaldicoes: regra('Legados e Maldições', sec('Legados e Maldições')),
  idiomas: regra('Idiomas', sec('Idiomas'), { idiomasAdicionais: '1 + Inteligência', idiomaInicial: 'comum' }),
  melancoliaECatarse: { nome: 'Melancolia e Catarse', pagina: sec('Melancolia e Catarse').pagina, texto: juntar(sec('Melancolia e Catarse'), sec('Tensionar a Melancolia')), pcIniciais: 0, pcMaximo: 'igual à reserva de Pontos de Sombra' },
  pontosDeCatarse: regra('Pontos de Catarse', sec('Pontos de Catarse')),
  aSombra: regra('A Sombra', sec('A Sombra')),
  pontosDeSombra: regra('Pontos de Sombra', sec('Pontos de Sombra'), { psIniciais: 5 }),
  consumindoSuaSombra: {
    nome: 'Consumindo Sua Sombra', pagina: consumindo.pagina,
    texto: textoDe(consumindo.blocos.filter((b) => b.k !== 'tr' && !/^Tabela 1-1/.test(b.texto))),
    tabela: { nome: 'Tabela 1-1: Pedidos à Sombra', pagina: consumindo.pagina, linhas: tabelaSombra, texto: textoDe([{ k: 'p', texto: '**Tabela 1-1: Pedidos à Sombra**' }, ...consumindo.blocos.filter((b) => b.k === 'tr')]) },
  },
  substituindoRacasPorLegados: regra('Substituindo Raças por Legados', achar(R, 'A Sombra', 'Substituindo Raças por Legados')),
  corredorDaMorte: regra('Corredor da Morte', sec('Corredor da Morte'), { cdEstabilizar: 10 }),
  donsEPoderes: regra('Dons e Poderes', sec('Dons e Poderes'), { poderesDeLegadoNaCriacao: 2 }),
  magiasDeLegadoEMaldicao: regra('Magias de Legado e Maldição', sec('Magias de Legado e Maldição'), { atributosPossiveis: ['car', 'int', 'sab'] }),
  bonusDeAtributo: {
    nome: bonus.titulo, pagina: bonus.pagina,
    texto: textoDe(bonus.blocos.filter((b) => !/^Painéis decorativos/.test(b.texto || '')).map((b) => (b.k === 'p' && /^Legados: tamanho/.test(b.texto) ? { ...b, texto: '**' + b.texto + '**' } : b))),
    tabela: linhasTab.map((b) => ({ legado: b.celulas[0], tamanho: b.celulas[1], deslocamento: b.celulas[2] })),
  },
  habilidadesEPoderesMagicos: { ...regra('Habilidades e Poderes Mágicos', sec('Habilidades e Poderes Mágicos')), marcador: '**[mágico]**' },
  legados: regra('Legados', sec('Legados')),
  duasMelancolias: regra('Duas Melancolias', sec('Duas Melancolias')),
  maldicoes: regra('Maldições', sec('Maldições'), { maximo: 1 }),
  trilhas: regra('Trilhas', sec('Trilhas'), { nivelTrilha: 2, nivelEscolhaNova: 5 }),
  escolhendoNovasTrilhas: regra('Escolhendo Novas Trilhas', sec('Escolhendo Novas Trilhas')),
  deusas: regra('Deusas', sec('Deusas'), { substituiDevocaoT20: true }),
  equipamento: regra('Equipamento', sec('Capítulo 2 Equipamento')),
  riquezaEMoedas: {
    ...regra('Riqueza e Moedas', sec('Riqueza e Moedas')),
    moedas: [{ sigla: 'T$', nome: 'Trocado', valorEmT: 1 }, { sigla: 'P$', nome: 'Pilar', valorEmT: 10 }, { sigla: 'K$', nome: 'K', valorEmT: 10000 }],
  },
  armas: { nome: 'Armas', pagina: noArm.pagina, texto: textoDe(noArm.blocos.filter((b) => b.k === 'p' && !/^\*\*/.test(b.texto) && !/^Tabela/.test(b.texto))), substituiArmasDeFogoT20: ['pistola', 'mosquete'] },
  materiaisEspeciais: {
    nome: 'Materiais Especiais', pagina: noMat.pagina,
    texto: textoDe(noMat.blocos.filter((b) => b.k === 'p' && !/^Tabela/.test(b.texto))), substituiMateriaisT20: true,
    tabela: textoDe([{ k: 'p', texto: '**Tabela 2-4: Materiais Especiais**' }, ...noMat.blocos.filter((b) => b.k === 'tr').map((b, i) => (i === 0 ? { ...b, celulas: ['', 'Aço-Índigo', 'Estofamento', 'Ferro Varmahniano', 'Nácar', 'Magmatita', 'Ossada de Sauros'] } : b))]),
  },
  aposentadoria: {
    nome: 'Aposentadoria', pagina: sec('Capítulo 3 Aposentadoria').pagina,
    texto: juntar(sec('Capítulo 3 Aposentadoria'), sec('Benefícios de Aposentadoria')),
  },
};
// Riqueza e Moedas: o parágrafo de legenda vira negrito
regrasSkyfall.riquezaEMoedas.texto = textoDe(sec('Riqueza e Moedas').blocos.map((b) => (b.k === 'p' && /^Tabela 2-1/.test(b.texto) ? { ...b, texto: '**' + b.texto + '**' } : b)));
regrasSkyfall.consumindoSuaSombra.texto = textoDe(consumindo.blocos.filter((b) => b.k !== 'tr' && !/^Tabela 1-1/.test(b.texto)));

// Mesmo nome de algo de T20 com outra regra (índice da skill tormenta, ver colisoes.mjs): sufixo -skyfall
const SUFIXO = {
  'legado:kishin': ['mente-analitica'], // poder concedido Mente Analítica (LB p. 134)
  'legado:tatsunoko': ['a-ferramenta-certa'], // poder concedido A Ferramenta Certa (Deuses p. 42)
  'trilha:comandante': ['voz-poderosa'], // poder de nobre Voz Poderosa (LB p. 79)
  'trilha:devoto-verdadeiro': ['abencoar-arma'], // poder de clérigo Abençoar Arma (LB p. 57)
  'trilha:malandro': ['acrobatico'], // poder geral Acrobático (LB p. 129)
  'trilha:necromante-skyfall': ['armadura-de-ossos'], // poder concedido Armadura de Ossos (Deuses p. 42)
};
for (const [chave, ids] of Object.entries(SUFIXO)) {
  const [tipo, id] = chave.split(':');
  const dono = (tipo === 'legado' ? legados : trilhas).find((x) => x.id === id);
  for (const pid of ids) { const p = dono.poderes.find((x) => x.id === pid); if (!p) throw new Error('sufixo: ' + chave + ' ' + pid); p.id = pid + '-skyfall'; }
}
armas.find((a) => a.id === 'leque').id = 'leque-skyfall'; // item Leque (Heróis p. 230)
PROPRIEDADES['leque-skyfall'] = PROPRIEDADES.leque; delete PROPRIEDADES.leque;

const out = { regrasSkyfall, regraAtributosLegado, legados, maldicoes, trilhas, linhagensFeiticeiro, deusas, poderes, idiomas, armas, materiais, aposentadoria };
fs.writeFileSync(SAIDA, JSON.stringify(out, null, 1) + '\n');
fs.writeFileSync(new URL('./propriedades-armas.json', import.meta.url), JSON.stringify(PROPRIEDADES, null, 1) + '\n');
console.log('legados', legados.length, 'maldicoes', maldicoes.length, 'trilhas', trilhas.length, 'deusas', deusas.length, 'concedidos', poderes.length, 'idiomas', idiomas.length, 'armas', armas.length, 'materiais', materiais.length, 'aposentadoria', aposentadoria.length);
console.log('poderes de legado', legados.reduce((s, l) => s + l.poderes.length, 0), '| de maldição', maldicoes.reduce((s, l) => s + l.poderes.length, 0), '| de trilha', trilhas.reduce((s, l) => s + l.poderes.length, 0));
console.log('"++" tirado de:', RELATO.maisMais.join(', '));
console.log('ponto final acrescentado (texto acabava no pré-requisito):', RELATO.semPonto.join(', '));
for (const a of avisos) console.log('AVISO', a);
