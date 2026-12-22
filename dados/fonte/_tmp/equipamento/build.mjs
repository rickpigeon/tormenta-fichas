// Monta dados/fonte/equipamento.texto.json a partir do texto bruto (fatiar.mjs) + tabelas conferidas nas páginas.
// Uso: node dados/fonte/_tmp/equipamento/build.mjs [--rever]
import fs from 'node:fs';
import path from 'node:path';
import { AQUI, RAIZ, slug, norm, fatiarComFaltas, limpar, suspeitas, REMOVER } from './lib.mjs';
import * as LB from './lb.mjs';
import * as HE from './herois.mjs';
import * as AM from './ameacas.mjs';
import * as DE from './deuses.mjs';
import * as OU from './outros.mjs';

const REVER = process.argv.includes('--rever');
const avisos = [];

// Recorta um plano. '!' = só corta (tabela/legenda). Nomes com '#' são cabeçalhos/tabelas (só cortam a entrada anterior);
// '>' idem, mas os parágrafos que começam em minúscula (frase partida pelo quadro/tabela) voltam para a entrada anterior.
const secoesBrutas = []; // cabeçalhos com texto próprio (viram regrasEquipamento.secoes)
function recortar(plano) {
  const nomes = plano.nomes.map((n) => n.replace(/^[#>*!]/, ''));
  const { res, err } = fatiarComFaltas([{ ...plano, nomes }]);
  if (err && err.trim()) avisos.push(`[${plano.livro} ${plano.de}-${plano.ate}] ${err.trim()}`);
  const reais = new Set(plano.nomes.filter((n) => !/^[#>!]/.test(n)).map(norm));
  const m = new Map();
  let ultimo = null, j = 0;
  for (const r of res) {
    const k = norm(r.nome);
    while (j < plano.nomes.length && norm(nomes[j]) !== k) j++;
    const t = /^[#>!]/.test(plano.nomes[j] || '') ? plano.nomes[j][0] : '';
    j++;
    if (t === '>' && ultimo) {
      const ps = r.texto.split(/\n\n+/);
      const cont = ps.filter((p) => /^[a-zà-ú]/.test(p) && p.length > 30);
      if (cont.length) ultimo.texto += '\n\n' + cont.join('\n\n');
      r.texto = ps.filter((p) => !cont.includes(p)).join('\n\n');
    }
    if (t) {
      m.set(t + k, r);
      // cabeçalho de seção com texto próprio (não é tabela nem linha/legenda repetindo o nome de uma entrada)
      if (t !== '!' && !/^tabela /.test(k) && !reais.has(k)) secoesBrutas.push(r);
      continue;
    }
    if (m.has(k)) avisos.push(`título repetido no plano: ${r.nome}`);
    m.set(k, r); ultimo = r;
  }
  return m;
}
function pegar(mapa, titulo, ctx) {
  const r = mapa.get(norm(titulo));
  if (!r) { avisos.push(`sem texto: ${ctx} (${titulo})`); return null; }
  return r;
}

REMOVER.push(
  'Atacar com um objeto que não tenha sido feito para lutar', // quadro "Armas Improvisadas" (LB p. 147)
  'Itens superiores só podem ser fabricados', 'Por exemplo, o preço de uma couraça', 'É possível adicionar melhorias', // quadro "Fabricando Itens Superiores" (LB p. 167)
  '* Materiais não listados são raros', // rodapé da Tabela 3-4 de Ameaças
);

const saida = { armas: [], armaduras: [], itens: [], melhorias: [], materiais: [], regrasEquipamento: { secoes: [], habilidadesArma: [] }, dinheiroInicial: {} };
const ids = { armas: new Set(), armaduras: new Set(), itens: new Set(), melhorias: new Set(), materiais: new Set() };
function por(col, obj) {
  if (ids[col].has(obj.id)) avisos.push(`id repetido em ${col}: ${obj.id}`);
  ids[col].add(obj.id); saida[col].push(obj);
  return obj;
}
const revisao = [];
function texto(r, opts) {
  if (!r) return '';
  const t = limpar(r.texto, opts);
  const s = suspeitas(t);
  if (s.length) revisao.push(`${r.nome} (${r.livro} ${r.pagina}): ${s.join(' | ')}`);
  return t;
}
// "Pré-requisito: X." no fim do texto vira campo próprio
function preReq(obj) {
  if (!('preRequisito' in obj)) obj.preRequisito = undefined;
  const m = obj.texto.match(/\s*Pré-requisitos?: ([^.]+)\.\s*$/);
  if (m) { obj.preRequisito = m[1].trim(); obj.texto = obj.texto.slice(0, m.index).trim(); }
  return obj;
}

// Habilidades de arma citadas na descrição ("é uma arma ágil e versátil", "pode ser arremessada")
const PAL = { 'adaptável': 'adaptavel', 'ágil': 'agil', 'alongada': 'alongada', 'alongado': 'alongada', 'desbalanceada': 'desbalanceada', 'dupla': 'dupla', 'versátil': 'versatil', 'ocultável': 'ocultavel', 'surpreendente': 'surpreendente', 'híbrida': 'hibrida' };
function habilidadesDoTexto(t) {
  const h = new Set();
  for (const f of t.split(/(?<=[.!?])\s+/)) {
    if (/\b(é|são|conta como) (uma )?arma|\barmas? (ágil|alongada|adaptável|desbalanceada|dupla|versátil|ocultável|surpreendente|híbrida)|^Arma |^Exótica/i.test(f)) {
      for (const [p, id] of Object.entries(PAL)) if (new RegExp(`(^|[^\\p{L}])${p}([^\\p{L}]|$)`, 'iu').test(f)) h.add(id);
    }
    if (/pode ser arremessad|arma de arremesso|\bArremesso\b/i.test(f)) h.add('arremesso');
  }
  return [...h];
}
function arma(fonte, linha, r, idForcado) {
  const [nome, categoria, proposito, empunhadura, preco, dano, critico, alcance, tipo, espacos, hab, extra = {}] = linha;
  const t = texto(r);
  const habilidades = hab || habilidadesDoTexto(t);
  return por('armas', { id: idForcado || slug(nome), nome, fonte, pagina: r ? r.pagina : null, categoria, proposito, empunhadura, preco, dano, critico, alcance, tipo, espacos, habilidades, ...extra, texto: t });
}

// ===================== Livro Básico =====================
const mA = recortar(LB.PLANO_ARMAS);
for (const linha of LB.ARMAS) {
  const a = arma('lb', linha, pegar(mA, linha[0], 'arma lb'));
  const det = habilidadesDoTexto(a.texto).sort().join(','), mao = [...a.habilidades].sort().join(',');
  if (det !== mao) avisos.push(`habilidades lb ${a.id}: tabela=${mao} texto=${det}`);
}
// Heróis p. 217: "A adaga (Tormenta20, p. 146) é uma arma ocultável."
saida.armas.find((a) => a.id === 'adaga').habilidades.push('ocultavel');
const mR = recortar(LB.PLANO_ARMADURAS);
for (const [nome, categoria, preco, defesa, penalidade, espacos] of LB.ARMADURAS) {
  const r = pegar(mR, nome, 'armadura lb');
  por('armaduras', { id: slug(nome), nome, fonte: 'lb', pagina: r ? r.pagina : null, categoria, preco, defesa, penalidade, espacos, texto: texto(r) });
}
function itens(fonte, lista, mapa, mapaMunicao, pagPadrao) {
  for (const [categoria, grupo, nome, preco, espacos, titulo, extra = {}] of lista) {
    const r = pegar(categoria === 'municao' && mapaMunicao ? mapaMunicao : mapa, titulo || nome, 'item ' + fonte);
    const { pagina, id, ...resto } = extra;
    const it = preReq({ id: id || slug(nome), nome, fonte, pagina: pagina || (r ? r.pagina : pagPadrao), categoria, grupo, preco, espacos, ...resto, texto: texto(r) });
    if (it.preRequisito === undefined) delete it.preRequisito;
    // bebidas (Heróis p. 236–237): o texto termina com a CD do teste de Fortitude do quadro "Eu Bebo Sim"
    if (grupo === 'bebida') { const m = it.texto.match(/ CD (\d+)\.(?: Não é possível fabricar este item\.)?$/); if (m) it.cdFortitude = +m[1]; else if (/não exige teste de Fortitude/.test(it.texto)) it.cdFortitude = null; else avisos.push('bebida sem CD: ' + it.id); }
    por('itens', it);
  }
}
const mI = recortar(LB.PLANO_ITENS);
itens('lb', LB.ITENS, mI, mA, 155);
const mS = recortar(LB.PLANO_SUPERIORES);
for (const [nome, para] of LB.MELHORIAS) {
  const r = pegar(mS, nome, 'melhoria lb');
  por('melhorias', preReq({ id: slug(nome), nome, fonte: 'lb', pagina: r ? r.pagina : null, para, preRequisito: null, texto: texto(r) }));
}
for (const [nome, para, precos] of LB.MATERIAIS) {
  const r = pegar(mS, nome, 'material lb');
  por('materiais', { id: slug(nome), nome, fonte: 'lb', pagina: r ? r.pagina : null, para, preRequisito: null, precos, texto: texto(r) });
}
// Couro de dragão (LB p. 312, Recompensas): material especial obtido de dragões
{
  const { res, err } = fatiarComFaltas([{ livro: 'lb', de: 312, ate: 312, nomes: ['Couro de Dragão'], fim: 'Aura Aterradora' }]);
  if (err && err.trim()) avisos.push('[couro de dragão] ' + err.trim());
  if (res[0]) por('materiais', { id: 'couro-de-dragao', nome: 'Couro de dragão', fonte: 'lb', pagina: res[0].pagina, para: ['armadura', 'escudo', 'esoterico'], preRequisito: null, precos: null, texto: texto(res[0]) });
}

// ===================== Heróis de Arton =====================
const hA = recortar(HE.PLANO_ARMAS);
for (const linha of HE.ARMAS) arma('herois', linha, pegar(hA, linha[0], 'arma herois'));
for (const [nome, preco, espacos, quantidade, titulo] of HE.MUNICOES) {
  const r = pegar(hA, titulo, 'munição herois');
  por('itens', { id: slug(nome), nome, fonte: 'herois', pagina: r ? r.pagina : 223, categoria: 'municao', grupo: null, preco, espacos, quantidade, texto: texto(r) });
}
const hR = recortar(HE.PLANO_ARMADURAS);
for (const [nome, categoria, preco, defesa, penalidade, espacos, extra = {}] of HE.ARMADURAS) {
  const r = pegar(hR, nome, 'armadura herois');
  por('armaduras', { id: slug(nome), nome, fonte: 'herois', pagina: r ? r.pagina : null, categoria, preco, defesa, penalidade, espacos, ...extra, texto: texto(r) });
}
const hI = recortar(HE.PLANO_ITENS);
itens('herois', HE.ITENS, hI, null, 227);
for (const nome of HE.MERCENARIOS) {
  const r = pegar(hI, nome, 'mercenário herois');
  const t = texto(r);
  const tipo = (/veja Capangas/.test(t) ? 'capangas' : 'parceiro') + '-' + (/veteran[oa]\.?/.test(t.split('.').slice(-3).join('.')) ? 'veterano' : 'iniciante');
  por('itens', { id: slug(nome), nome: nome[0] + nome.slice(1).toLowerCase(), fonte: 'herois', pagina: r ? r.pagina : 238, categoria: 'servico', grupo: 'mercenario', preco: HE.PRECO_MERCENARIO[tipo], espacos: 0, unidade: 'por cena', tipoMercenario: tipo, texto: t });
}
for (const [nome, para, extra = {}] of HE.MELHORIAS) {
  const r = pegar(hI, nome, 'melhoria herois');
  por('melhorias', preReq({ id: slug(nome), nome, fonte: 'herois', pagina: r ? r.pagina : null, para, preRequisito: null, ...extra, texto: texto(r) }));
}
const hV = recortar(HE.PLANO_VEICULOS);
for (const [nome, preco] of HE.VEICULOS) {
  const r = pegar(hV, nome, 'veículo herois');
  const id = ids.itens.has(slug(nome)) ? slug(nome) + '-herois' : slug(nome);
  por('itens', { id, nome, fonte: 'herois', pagina: r ? r.pagina : 243, categoria: 'veiculo', grupo: null, preco, espacos: 0, texto: texto(r) });
}

// ===================== Ameaças de Arton =====================
const aA = recortar(AM.PLANO_ARMAS);
for (const linha of AM.ARMAS) arma('ameacas', linha, pegar(aA, linha[0], 'arma ameacas'));
for (const [nome, preco, espacos, quantidade] of AM.MUNICOES) {
  const r = pegar(aA, 'Zarabatana', 'dardos');
  por('itens', { id: slug(nome), nome, fonte: 'ameacas', pagina: r ? r.pagina : 394, categoria: 'municao', grupo: null, preco, espacos, quantidade, texto: texto(r) });
}
const aR = recortar(AM.PLANO_ARMADURAS);
for (const [nome, categoria, preco, defesa, penalidade, espacos] of AM.ARMADURAS) {
  const r = pegar(aR, nome, 'armadura ameacas');
  por('armaduras', { id: slug(nome), nome, fonte: 'ameacas', pagina: r ? r.pagina : null, categoria, preco, defesa, penalidade, espacos, texto: texto(r) });
}
const aI = recortar(AM.PLANO_ITENS);
itens('ameacas', AM.ITENS, aI, null, 396);
for (const [nome, para] of AM.MELHORIAS) {
  const r = pegar(aI, nome, 'melhoria ameacas');
  por('melhorias', preReq({ id: slug(nome), nome, fonte: 'ameacas', pagina: r ? r.pagina : null, para, preRequisito: null, texto: texto(r) }));
}
for (const [nome, para, precos, extra = {}] of AM.MATERIAIS) {
  const r = pegar(aI, nome, 'material ameacas');
  por('materiais', { id: slug(nome), nome, fonte: 'ameacas', pagina: r ? r.pagina : null, para, preRequisito: null, precos, ...extra, texto: texto(r) });
}

// ===================== Deuses de Arton =====================
const dI = recortar(DE.PLANO_ITENS);
// Lantejoula: o título vem colado ("Lantejoula.Um pequeno…") e fica dentro do Frasco de Luz
{
  const fl = dI.get(norm('Frasco de Luz'));
  if (fl) {
    const i = fl.texto.indexOf('Lantejoula.');
    if (i >= 0) { dI.set(norm('Lantejoula'), { ...fl, nome: 'Lantejoula', texto: fl.texto.slice(i + 'Lantejoula.'.length).trim() }); fl.texto = fl.texto.slice(0, i).trim(); }
  }
}
itens('deuses', DE.ITENS, dI, null, 48);
for (const it of saida.itens.filter((x) => x.fonte === 'deuses' && x.grupo === 'prato')) {
  const m = it.texto.match(/\s([A-ZÀ-Ú][\p{L}]+(?:-[A-ZÀ-Ú][\p{L}]+)?)\.$/u);
  if (m) it.deus = m[1]; else avisos.push('prato sem deus: ' + it.id);
}
for (const [nome, para] of DE.MELHORIAS) {
  const r = pegar(dI, nome, 'melhoria deuses');
  por('melhorias', preReq({ id: slug(nome), nome, fonte: 'deuses', pagina: r ? r.pagina : null, para, preRequisito: null, texto: texto(r) }));
}

// ===================== Atlas de Arton e Coração de Rubi =====================
const oM = new Map();
for (const p of OU.PLANOS) for (const [k, v] of recortar(p)) oM.set(k, v);
for (const [fonte, categoria, grupo, nome, preco, espacos, titulo, extra = {}] of OU.ITENS) {
  const r = pegar(oM, titulo, 'item ' + fonte);
  por('itens', { id: slug(nome), nome, fonte, pagina: r ? r.pagina : null, categoria, grupo, preco, espacos, ...extra, texto: texto(r) });
}
for (const [fonte, nome, id, categoria, proposito, empunhadura, preco, dano, critico, alcance, tipo, espacos, habilidades, extra] of OU.ARMAS) {
  arma(fonte, [nome, categoria, proposito, empunhadura, preco, dano, critico, alcance, tipo, espacos, habilidades, extra], pegar(oM, nome, 'arma ' + fonte), id);
}

// ===================== Regras (texto) =====================
const regrasLB = [];
for (const p of LB.PLANOS_REGRAS) {
  const nomes = p.nomes.map((n) => n.replace(/^[*]/, ''));
  const { res, err } = fatiarComFaltas([{ ...p, nomes }]);
  if (err && err.trim()) avisos.push(`[regras lb ${p.de}] ${err.trim()}`);
  for (const r of res) regrasLB.push({ ...r, hab: p.nomes.includes('*' + r.nome) });
}
const SECOES_FORA = new Set(['ocultavel', 'surpreendente', 'nova-habilidade-de-armas-hibrida', 'novas-habilidades-de-armas']);
const vistos = new Set();
function secao(r) {
  const t = limpar(r.texto, { global: false });
  if (t.length < 40) return; // cabeçalho sem texto próprio
  let id = slug(r.nome);
  if (SECOES_FORA.has(id)) return;
  if (vistos.has(id)) id += '-' + r.livro;
  vistos.add(id);
  saida.regrasEquipamento.secoes.push({ id, nome: r.nome, fonte: r.livro, pagina: r.pagina, texto: t });
}
for (const r of regrasLB) if (!r.hab) secao(r);
for (const r of secoesBrutas) secao(r);
saida.regrasEquipamento.secoes.sort((a, b) => ['lb', 'herois', 'ameacas', 'deuses'].indexOf(a.fonte) - ['lb', 'herois', 'ameacas', 'deuses'].indexOf(b.fonte) || a.pagina - b.pagina);
// habilidades de armas
const habs = saida.regrasEquipamento.habilidadesArma;
for (const r of regrasLB.filter((x) => x.hab)) habs.push({ id: slug(r.nome), nome: r.nome, fonte: 'lb', pagina: r.pagina, texto: limpar(r.texto, { global: false }) });
{
  const armas = regrasLB.find((x) => x.nome === 'Armas');
  const par = armas && armas.texto.split(/\n\n+/).find((p) => p.startsWith('Arremesso.'));
  if (par) habs.push({ id: 'arremesso', nome: 'Arremesso', fonte: 'lb', pagina: 142, texto: par.slice('Arremesso.'.length).trim() });
  else avisos.push('sem parágrafo Arremesso');
}
for (const [mapa, chave, nome, fonte] of [[hA, '#ocultavel', 'Ocultável', 'herois'], [hA, '#surpreendente', 'Surpreendente', 'herois'], [aA, '>nova habilidade de armas: hibrida', 'Híbrida', 'ameacas']]) {
  const r = mapa.get(chave);
  if (!r) { avisos.push('sem habilidade ' + nome); continue; }
  habs.push({ id: slug(nome), nome, fonte, pagina: r.pagina, texto: limpar(r.texto, { global: false }) });
}

// ===================== Dinheiro inicial (LB Tabela 3-1, p. 140) =====================
saida.dinheiroInicial = { 1: '4d6', 2: 300, 3: 600, 4: 1000, 5: 2000, 6: 3000, 7: 5000, 8: 7000, 9: 10000, 10: 13000, 11: 19000, 12: 27000, 13: 36000, 14: 49000, 15: 66000, 16: 88000, 17: 110000, 18: 150000, 19: 200000, 20: 260000 };

for (const col of ['armas', 'armaduras', 'itens', 'melhorias', 'materiais']) for (const e of saida[col]) {
  if (!e.texto) avisos.push(`texto vazio: ${col}/${e.id}`);
  if (typeof e.pagina !== 'number') avisos.push(`sem página: ${col}/${e.id}`);
}

const destino = path.join(RAIZ, 'dados', 'fonte', 'equipamento.texto.json');
fs.writeFileSync(path.join(AQUI, '_saida.json'), JSON.stringify(saida, null, 1));
// O validador lê "habilidades" como lista de {id, texto}; as palavras das habilidades de armas
// vão para M.armas[id].propriedades em js/dados/mec-equipamento.js (como fez o Skyfall), via _habilidades-armas.json.
const habArmas = {};
const semHab = (o) => { const { habilidades, ...resto } = o; return resto; };
for (const a of saida.armas) habArmas[a.id] = { habilidades: a.habilidades || [], modos: (a.modos || []).map((m) => m.habilidades || []) };
const limpa = { ...saida, armas: saida.armas.map((a) => ({ ...semHab(a), ...(a.modos ? { modos: a.modos.map(semHab).map((m, i) => ({ ...m, ...(a.modos[i].habilidades ? { propriedades: a.modos[i].habilidades } : {}) })) } : {}) })) };
// js/dados/montar.js lê regrasEquipamento como lista (seções); as habilidades de armas viram a lista habilidadesArma
limpa.regrasEquipamento = saida.regrasEquipamento.secoes;
limpa.habilidadesArma = saida.regrasEquipamento.habilidadesArma;
const ordem = ['armas', 'armaduras', 'itens', 'melhorias', 'materiais', 'regrasEquipamento', 'habilidadesArma', 'dinheiroInicial'];
const ordenada = Object.fromEntries(ordem.map((k) => [k, limpa[k]]));
fs.writeFileSync(path.join(AQUI, '_habilidades-armas.json'), JSON.stringify(habArmas, null, 1));
fs.writeFileSync(destino, JSON.stringify(ordenada, null, 1) + "\n");
console.log('avisos:\n' + avisos.join('\n'));
const cont = {};
for (const col of ['armas', 'armaduras', 'itens', 'melhorias', 'materiais']) for (const e of saida[col]) { cont[e.fonte] ??= {}; cont[e.fonte][col] = (cont[e.fonte][col] || 0) + 1; }
console.log('\ncontagem:', JSON.stringify(cont), 'secoes', saida.regrasEquipamento.secoes.length, 'habilidades', habs.length);
if (REVER) {
  console.log('\nrevisão:\n' + revisao.join('\n'));
  for (const col of ['armas', 'armaduras', 'itens', 'melhorias', 'materiais']) for (const e of saida[col]) if (e.fonte !== 'lb') console.log(`${col}/${e.id} p${e.pagina} [${e.texto.length}]${e.habilidades ? ' {' + e.habilidades.join(',') + '}' : ''} …${e.texto.slice(-80).replace(/\n/g, '¶')}`);
}
