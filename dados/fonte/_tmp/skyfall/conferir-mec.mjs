// Confere o que o validar.mjs não olha em js/dados/mec-skyfall.js: efeitos/escolhas aninhados
// (trilhas.habilidade/avancado/poderes, linhagens, maestrias…), ids contra skyfall.texto.json,
// magias contra magias.texto.json, armas contra equipamento + armas do Skyfall.
// Uso: node dados/fonte/_tmp/skyfall/conferir-mec.mjs   (da raiz do projeto)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const RAIZ = process.cwd();
const require = createRequire(import.meta.url);
const fonteValidar = fs.readFileSync(path.join(RAIZ, 'ferramentas/validar.mjs'), 'utf8');
const conj = (nome) => new Set(fonteValidar.match(new RegExp(`const ${nome} = new Set\\((?:'([^']+)'\\.split|\\[([^\\]]+)\\])`)).slice(1).find(Boolean).replace(/'/g, '').split(/[\s,]+/).filter(Boolean));
const EFEITOS = conj('EFEITOS'), ESCOLHAS = conj('ESCOLHAS'), PERICIAS = conj('PERICIAS'), ATRS = conj('ATRS');
const periciaOk = (p) => typeof p === 'string' && PERICIAS.has(p.split(':')[0]);

globalThis.window = undefined;
require(path.join(RAIZ, 'js/dados/mec-base.js'));
require(process.env.MEC_SKYFALL || path.join(RAIZ, 'js/dados/mec-skyfall.js'));
const M = globalThis.T20.mec;
const txt = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/fonte/skyfall.texto.json'), 'utf8'));
const ler = (a) => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/fonte', a), 'utf8')); } catch { return null; } };
const magias = new Set((ler('magias.texto.json')?.magias || []).map((m) => m.id));
const equip = ler('equipamento.texto.json');
const armasIds = new Set([...(equip?.armas || []).map((a) => a.id), ...txt.armas.map((a) => a.id)]);
const PROF = new Set(['simples', 'marcial', 'exotica', 'fogo', 'leve', 'pesada', 'escudo']);
const TIPOS_DANO = new Set(['acido', 'eletricidade', 'fogo', 'frio', 'trevas', 'luz', 'psiquico', 'corte', 'impacto', 'perfuracao']);
const DESLOC = new Set(['natacao', 'escalada', 'voo', 'escavacao']);
const TAMANHOS = new Set(['Minúsculo', 'Pequeno', 'Médio', 'Grande', 'Enorme']);
const ESCOLAS = new Set(['abjuracao', 'adivinhacao', 'convocacao', 'encantamento', 'evocacao', 'ilusao', 'necromancia', 'transmutacao']);

const erros = [], avisos = [];
let chamadas = 0;

// pares (chave de E, opções) de todas as escolhas com opções, para exercitar as funções
const pares = [];
function prefixos(caminho) {
  const [col, id, sub, sid] = caminho;
  if (col === 'legados') return sub === 'habilidades' ? [`legado.${sid}`] : ['legado'];
  if (col === 'maldicoes') return [`maldicao.${sid}`];
  if (col === 'poderesSkyfall') return [`poder.${id}`];
  if (col === 'trilhas') {
    if (sub === 'habilidade') return [`trilha.${id}`];
    if (sub === 'avancado') return [`trilha.${id}.avancado`];
    return [`poder.${sid}`];
  }
  return [`${col}.${id}`];
}
function amostra(c) {
  if (c.opcoes) return c.opcoes;
  if (c.tipo === 'pericia' || c.tipo === 'pericias') return c.lista ? c.lista.slice(0, 3) : ['luta'];
  if (c.tipo === 'arma') return ['espada-longa'];
  if (c.tipo === 'oficio') return ['armeiro', 'oficio:alquimista'];
  return [];
}
function coletar(no, caminho) {
  if (!no || typeof no !== 'object') return;
  let esc = no.escolhas;
  if (typeof esc === 'function') { try { esc = esc(10, {}); } catch { esc = null; } }
  if (Array.isArray(esc)) for (const c of esc) if (c && c.id) for (const pre of prefixos(caminho)) pares.push([`${pre}:${c.id}`, amostra(c)]);
  for (const [k, v] of Object.entries(no)) if (v && typeof v === 'object' && !Array.isArray(v) && k !== 'escolhas') coletar(v, [...caminho, k].length > 4 ? caminho : [...caminho, k]);
}
// caminhos: [col, id, sub, sid]
for (const col of ['legados', 'maldicoes', 'poderesSkyfall', 'trilhas', 'linhagensFeiticeiro']) {
  for (const [id, r] of Object.entries(M[col] || {})) {
    coletar(r, [col, id]);
    for (const sub of ['habilidades', 'poderes', 'poderesAvancado', 'talentos', 'maestrias']) for (const [sid, h] of Object.entries((r || {})[sub] || {})) coletar(h, [col, id, sub, sid]);
    for (const sub of ['habilidade', 'avancado', 'basica', 'aprimorada']) if (r && r[sub]) coletar(r[sub], [col, id, sub]);
  }
}
pares.push(['legado:atributo-magias', ['Carisma', 'Inteligência', 'Sabedoria']], ['deusa', []]);
const amostrasE = [{}];
for (const [k, ops] of pares) for (const o of ops) amostrasE.push({ [k]: o });
amostrasE.push(Object.fromEntries(pares.filter(([, o]) => o.length).map(([k, o]) => [k, o[0]])));

function avaliar(onde, f) {
  if (typeof f !== 'function') return [f];
  const saidas = [];
  for (const n of [1, 2, 5, 7, 8, 9, 10, 15, 20]) for (const E of amostrasE) {
    chamadas++;
    try { saidas.push(f(n, E)); } catch (e) { erros.push(`${onde}: função falhou com n=${n} E=${JSON.stringify(E)} (${e.message})`); return saidas; }
  }
  return saidas;
}
function confEfeito(onde, e) {
  if (!e || !EFEITOS.has(e.t)) { erros.push(`${onde}: efeito desconhecido ${JSON.stringify(e)}`); return; }
  if (['pericia', 'treino', 'atrPericia', 'atrPericiaMax', 'somaAtrPericia'].includes(e.t) && !periciaOk(e.p)) erros.push(`${onde}: perícia inválida ${e.p}`);
  if (['atr', 'pvAtr', 'pvAtrNivel', 'pmAtr', 'atrPericia', 'atrPericiaMax', 'somaAtrPericia', 'defesaAtrAlternativo', 'defesaAtrLimitado', 'defesaAtrPesada'].includes(e.t) && !ATRS.has(e.a)) erros.push(`${onde}: atributo inválido ${e.a}`);
  if (['pericia', 'pv1', 'pvNivel', 'pvNivelSeguinte', 'pm', 'pmNivel', 'defesa', 'desloc', 'deslocBase', 'rd', 'resistContra', 'atr'].includes(e.t) && typeof e.v !== 'number') erros.push(`${onde}: v não numérico ${JSON.stringify(e)}`);
  if (e.t === 'magia' && (!magias.has(e.id) || !ATRS.has(e.atr))) (magias.size ? erros : avisos).push(`${onde}: magia ${e.id}/${e.atr} não existe em magias.texto.json ou atributo inválido`);
  if (e.t === 'proficiencia' && !PROF.has(e.v) && !armasIds.has(e.v)) erros.push(`${onde}: proficiência desconhecida ${e.v}`);
  if (e.t === 'rd' && e.tipo && !TIPOS_DANO.has(e.tipo)) erros.push(`${onde}: tipo de rd desconhecido ${e.tipo}`);
  if (e.t === 'deslocTipo' && (!DESLOC.has(e.tipo) || typeof e.v !== 'number')) erros.push(`${onde}: deslocTipo inválido ${JSON.stringify(e)}`);
  if (e.t === 'tamanho' && !TAMANHOS.has(e.v)) erros.push(`${onde}: tamanho inválido ${e.v}`);
  if (e.t === 'armaNatural' && !(e.nome && e.dano && e.critico && e.tipo)) erros.push(`${onde}: arma natural incompleta`);
}
function confEscolha(onde, c) {
  if (!c || !c.id || !ESCOLHAS.has(c.tipo)) { erros.push(`${onde}: escolha inválida ${JSON.stringify(c)}`); return; }
  if (!c.rotulo) avisos.push(`${onde}: escolha ${c.id} sem rótulo`);
  if (c.lista) for (const p of c.lista) if (c.tipo.startsWith('pericia') && !periciaOk(p)) erros.push(`${onde}: perícia inválida na escolha ${p}`);
  if (c.tipo === 'opcao' && !(Array.isArray(c.opcoes) && c.opcoes.length)) erros.push(`${onde}: opcao sem opcoes`);
  if (c.tipo === 'magia') {
    if (!c.circulo || !['arcana', 'divina', 'qualquer'].includes(c.tipoMagia)) erros.push(`${onde}: escolha de magia sem círculo/tipoMagia`);
    for (const s of c.escolas || []) if (!ESCOLAS.has(s)) erros.push(`${onde}: escola desconhecida ${s}`);
    for (const a of c.atributos || []) if (!ATRS.has(a)) erros.push(`${onde}: atributo inválido ${a}`);
  }
  if (c.tipo === 'atributos' && (typeof c.quantidade !== 'number' || typeof c.valor !== 'number')) erros.push(`${onde}: atributos sem quantidade/valor`);
}
// percorre tudo: qualquer chave efeitos/porPoderDeMaldicao/seJaTem/escolhas/resumo em qualquer profundidade
function andar(onde, no) {
  if (!no || typeof no !== 'object') return;
  for (const [k, v] of Object.entries(no)) {
    const aqui = `${onde}.${k}`;
    if (['efeitos', 'porPoderDeMaldicao', 'seJaTem'].includes(k)) {
      for (const s of avaliar(aqui, v)) { if (s == null) continue; if (!Array.isArray(s)) { erros.push(`${aqui}: precisa ser lista`); break; } s.forEach((e) => confEfeito(aqui, e)); }
    } else if (k === 'escolhas') {
      for (const s of avaliar(aqui, v)) { if (s == null) continue; if (!Array.isArray(s)) { erros.push(`${aqui}: precisa ser lista`); break; } s.forEach((c) => confEscolha(aqui, c)); }
    } else if (k === 'resumo') {
      for (const s of avaliar(aqui, v)) if (typeof s !== 'string' || !s || /undefined|NaN|\[object/.test(s)) { erros.push(`${aqui}: resumo ruim ${JSON.stringify(s)}`); break; }
    } else if (typeof v === 'function') {
      erros.push(`${aqui}: função num campo que o motor não chama`);
    } else if (typeof v === 'object') andar(aqui, v);
  }
}
for (const col of Object.keys(M)) if (['legados', 'maldicoes', 'poderesSkyfall', 'trilhas', 'linhagensFeiticeiro', 'armasSkyfall', 'regraAtributosLegado', 'regrasSkyfall'].includes(col)) andar(`mec.${col}`, M[col]);

// ids contra o texto
const porId = (lista) => new Map((lista || []).map((x) => [x.id, x]));
const tLeg = porId(txt.legados), tMal = porId(txt.maldicoes), tTri = porId(txt.trilhas), tLin = porId(txt.linhagensFeiticeiro), tArm = porId(txt.armas);
const todosPoderes = new Map();
for (const l of [...txt.legados, ...txt.maldicoes]) for (const p of l.poderes || []) todosPoderes.set(p.id, `${l.id}`);
for (const p of txt.poderes) todosPoderes.set(p.id, 'concedido');
function bate(col, mapaTxt, obj) {
  for (const id of Object.keys(obj || {})) if (!mapaTxt.has(id)) erros.push(`mec.${col}.${id}: sem texto`);
  for (const id of mapaTxt.keys()) if (!(obj || {})[id]) erros.push(`texto ${col}/${id}: sem mecânica`);
}
bate('legados', tLeg, M.legados); bate('maldicoes', tMal, M.maldicoes); bate('trilhas', tTri, M.trilhas); bate('linhagensFeiticeiro', tLin, M.linhagensFeiticeiro); bate('armasSkyfall', tArm, M.armasSkyfall);
for (const col of ['legados', 'maldicoes']) for (const [id, r] of Object.entries(M[col] || {})) {
  const t = (col === 'legados' ? tLeg : tMal).get(id); if (!t) continue;
  const hs = new Set((t.habilidades || []).map((h) => h.id));
  for (const h of Object.keys(r.habilidades || {})) if (!hs.has(h)) erros.push(`mec.${col}.${id}.habilidades.${h}: sem texto`);
  for (const h of hs) if (!(r.habilidades || {})[h]) erros.push(`texto ${col}/${id}/${h}: sem mecânica`);
}
for (const id of Object.keys(M.poderesSkyfall || {})) if (!todosPoderes.has(id)) erros.push(`mec.poderesSkyfall.${id}: sem texto (legado/maldição/concedido)`);
for (const id of todosPoderes.keys()) if (!M.poderesSkyfall[id]) erros.push(`texto poder ${id} (${todosPoderes.get(id)}): sem mecânica`);
for (const [id, r] of Object.entries(M.trilhas || {})) {
  const t = tTri.get(id); if (!t) continue;
  const ps = new Set((t.poderes || []).map((p) => p.id));
  const pa = new Set((t.avancado?.poderes || []).map((p) => p.id));
  for (const p of Object.keys(r.poderes || {})) if (!ps.has(p)) erros.push(`mec.trilhas.${id}.poderes.${p}: sem texto`);
  for (const p of ps) if (!(r.poderes || {})[p]) erros.push(`texto trilha ${id}/${p}: sem mecânica`);
  for (const p of Object.keys(r.poderesAvancado || {})) if (!pa.has(p)) erros.push(`mec.trilhas.${id}.poderesAvancado.${p}: sem texto`);
  for (const p of pa) if (!(r.poderesAvancado || {})[p]) erros.push(`texto trilha ${id}/avancado/${p}: sem mecânica`);
  if (!r.habilidade || !r.avancado || !r.pericia || !Array.isArray(r.proficiencias)) erros.push(`mec.trilhas.${id}: falta habilidade/avancado/pericia/proficiencias`);
  const cp = (r.avancado && r.avancado.concedePoderes) || [];
  for (const p of cp) if (!(r.poderes || {})[p] && !(r.poderesAvancado || {})[p]) erros.push(`mec.trilhas.${id}.avancado.concedePoderes: ${p} não existe na trilha`);
  for (const p of Object.keys(r.poderesAvancado || {})) if (!cp.includes(p)) erros.push(`mec.trilhas.${id}.poderesAvancado.${p}: falta em avancado.concedePoderes`);
  for (const p of [r.pericia?.p, ...(r.pericia?.lista || [])].filter(Boolean)) if (!periciaOk(p)) erros.push(`mec.trilhas.${id}.pericia: inválida ${p}`);
  for (const p of r.proficiencias || []) if (!PROF.has(p)) erros.push(`mec.trilhas.${id}.proficiencias: ${p}`);
}
// "concede": habilidade/poder de classe de T20 que precisa existir no texto de classes
const classes = [...(ler('classes-lb1.texto.json')?.classes || []), ...(ler('classes-lb2.texto.json')?.classes || []), ...(ler('classes-herois.texto.json')?.classes || [])];
const idsClasse = new Map(classes.map((c) => [c.id, new Set([...(c.habilidades || []), ...(c.poderes || [])].map((h) => h.id))]));
const poderesGerais = new Set((ler('poderes.texto.json')?.poderes || []).map((p) => p.id));
(function acharConcede(onde, no) {
  if (!no || typeof no !== 'object') return;
  if (no.concede && typeof no.concede === 'object') {
    const c = no.concede;
    if (c.classe) { const s = idsClasse.get(c.classe); if (!s) avisos.push(`${onde}: classe ${c.classe} ainda sem texto`); else if (!s.has(c.id)) erros.push(`${onde}: ${c.classe} não tem ${c.id}`); }
    else if (c.tipo === 'poder' && poderesGerais.size && !poderesGerais.has(c.id)) erros.push(`${onde}: poder geral ${c.id} não existe`);
    else if (c.tipo === 'magia' && !magias.has(c.id)) erros.push(`${onde}: magia ${c.id} não existe`);
  }
  if (no.mesmaDe) { const s = idsClasse.get(no.mesmaDe.classe); if (s && !s.has(no.mesmaDe.id)) erros.push(`${onde}: ${no.mesmaDe.classe} não tem ${no.mesmaDe.id}`); }
  for (const [k, v] of Object.entries(no)) if (v && typeof v === 'object') acharConcede(`${onde}.${k}`, v);
})('mec', { legados: M.legados, maldicoes: M.maldicoes, poderesSkyfall: M.poderesSkyfall, trilhas: M.trilhas, linhagensFeiticeiro: M.linhagensFeiticeiro });
// armas: propriedades conhecidas e iguais às lidas do texto
const props = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/fonte/_tmp/skyfall/propriedades-armas.json'), 'utf8'));
for (const [id, l] of Object.entries(props)) { const m = (M.armasSkyfall[id] || {}).propriedades || []; if ([...l].sort().join() !== [...m].sort().join()) erros.push(`mec.armasSkyfall.${id}: propriedades ${m} ≠ texto ${l}`); }

for (const a of avisos) console.log('aviso:', a);
for (const e of erros) console.log('ERRO:', e);
console.log(`\n${erros.length} erro(s), ${avisos.length} aviso(s); ${chamadas} chamadas de função; magias conhecidas ${magias.size}, armas ${armasIds.size}, classes com texto ${idsClasse.size}`);
process.exit(erros.length ? 1 : 0);
