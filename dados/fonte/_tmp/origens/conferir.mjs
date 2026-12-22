// Conferência extra do domínio origens (o validador geral não olha poderUnico, itens nem a lista do LB).
// Uso (na pasta do projeto): node dados/fonte/_tmp/origens/conferir.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const RAIZ = process.cwd();
const ler = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'));
globalThis.window = undefined;
require(path.join(RAIZ, 'js/dados/mec-base.js'));
require(path.join(RAIZ, 'js/dados/mec-origens.js'));
const M = globalThis.T20.mec.origens;
const tx = ler('dados/fonte/origens.texto.json');
const pod = ler('dados/fonte/poderes.texto.json').poderes;
const eq = ler('dados/fonte/_tmp/equipamento/_saida.json');
const catalogo = new Set([...eq.armas, ...eq.armaduras, ...eq.itens].map((x) => x.id));
const armas = new Set(eq.armas.map((x) => x.id));
const melhorias = new Set(eq.melhorias.map((x) => x.id));
const poderesGerais = new Set(pod.map((p) => p.id));
const unicos = new Set(tx.poderes.map((p) => p.id));
const kebab = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PERICIAS = new Set('acrobacia adestramento atletismo atuacao cavalgar conhecimento cura diplomacia enganacao fortitude furtividade guerra iniciativa intimidacao intuicao investigacao jogatina ladinagem luta misticismo nobreza oficio percepcao pilotagem pontaria reflexos religiao sobrevivencia vontade'.split(' '));
const NOMES_PER = { 'oficio (alquimista)': 'oficio:alquimista', 'oficio (minerador)': 'oficio:minerador', 'oficio (cozinheiro)': 'oficio:cozinheiro' };
const erros = [], avisos = [];
const efOk = (onde, ef) => {
  if (typeof ef === 'function') ef = ef(10, {});
  for (const e of ef || []) if (['pericia', 'treino', 'atrPericiaMax'].includes(e.t) && !PERICIAS.has(e.p.split(':')[0])) erros.push(`${onde}: perícia ${e.p}`);
};
const faltaCat = new Map();
const itemOk = (onde, it) => {
  if (it.alternativa) return it.alternativa.flat().forEach((x) => itemOk(onde, x));
  if (it.ref && !catalogo.has(it.ref)) faltaCat.set(it.ref, [...(faltaCat.get(it.ref) || []), onde]);
  if (it.arma && !armas.has(it.arma)) erros.push(`${onde}: arma ${it.arma}`);
  if (it.filtro && it.filtro.ids) for (const i of it.filtro.ids) if (!armas.has(i)) avisos.push(`${onde}: filtro com arma fora do catálogo LB: ${i}`);
  for (const m of it.melhorias || []) if (!melhorias.has(m)) erros.push(`${onde}: melhoria ${m}`);
  if (!it.ref && !it.arma && !it.nome && !it.escolha && !it.livre && it.dinheiro == null) erros.push(`${onde}: item sem forma ${JSON.stringify(it)}`);
  if (it.nome && !it.ref && !it.arma && typeof it.espacos !== 'number') erros.push(`${onde}: item sem espaços ${it.nome}`);
  efOk(onde + ' (item)', it.efeitos);
};
for (const o of tx.origens) {
  const m = M[o.id];
  if (!m) { erros.push(`sem mecânica: ${o.id}`); continue; }
  const fixo = o.tipo !== 'comum' || o.id === 'amnesico';
  if (!!m.fixo !== fixo) erros.push(`${o.id}: fixo errado`);
  if (!m.itens || !m.itens.length) erros.push(`${o.id}: sem itens`);
  (m.itens || []).forEach((it) => itemOk(o.id, it));
  efOk(o.id, m.efeitos);
  if (fixo && !m.resumo) erros.push(`${o.id}: sem resumo`);
  for (const p of m.poderes || []) if (!poderesGerais.has(p) && !unicos.has(p)) erros.push(`${o.id}: poder ${p}`);
  if (o.poderUnico) {
    if (!m.poderUnico || m.poderUnico.id !== o.poderUnico.id) erros.push(`${o.id}: poderUnico ${m.poderUnico && m.poderUnico.id} ≠ ${o.poderUnico.id}`);
    else { efOk(o.id + '.poderUnico', m.poderUnico.efeitos); (m.poderUnico.itens || []).forEach((it) => itemOk(o.id + '.poderUnico', it)); }
  }
  // lista do LB: confere perícias e poderes com o texto "X, Y (perícias); A, B (poderes)."
  if (o.tipo === 'comum' && o.id !== 'amnesico') {
    const mt = o.beneficiosTexto.match(/^(.*) \(perícias\); (.*) \(poder(?:es)?\)\.$/);
    if (!mt) { erros.push(`${o.id}: não li a lista`); continue; }
    const per = mt[1].split(', ').map((n) => NOMES_PER[kebab(n).replace(/-/g, ' ').replace('oficio ', 'oficio (') + (/\(/.test(n) ? ')' : '')] || kebab(n));
    const perMec = m.beneficios.pericias;
    const perTexto = per.map((p) => (p === 'oficio' && o.id === 'fazendeiro' ? 'oficio:fazendeiro' : p.replace(/^oficio-(.*)$/, 'oficio:$1')));
    if (JSON.stringify(perTexto) !== JSON.stringify(perMec)) erros.push(`${o.id}: perícias ${JSON.stringify(perMec)} ≠ texto ${JSON.stringify(perTexto)}`);
    const pds = mt[2].split(', ').map((n) => (/a sua escolha/.test(n) ? 'ESCOLHA:' + (/combate/.test(n) ? 'combate' : 'tormenta') : kebab(n)));
    const pdsMec = m.beneficios.poderes.map((p) => (typeof p === 'string' ? p : 'ESCOLHA:' + p.grupo));
    if (JSON.stringify(pds) !== JSON.stringify(pdsMec)) erros.push(`${o.id}: poderes ${JSON.stringify(pdsMec)} ≠ texto ${JSON.stringify(pds)}`);
    for (const p of pdsMec) if (!p.startsWith('ESCOLHA') && !poderesGerais.has(p) && !unicos.has(p)) erros.push(`${o.id}: poder inexistente ${p}`);
  }
}
for (const id of Object.keys(M)) if (!tx.origens.some((o) => o.id === id)) erros.push(`mecânica sem texto: ${id}`);
for (const [r, onde] of faltaCat) avisos.push(`ref fora do rascunho do catálogo (LB): ${r} ← ${onde.join(', ')}`);
avisos.forEach((a) => console.log('aviso:', a));
erros.forEach((e) => console.log('ERRO:', e));
console.log(`${erros.length} erro(s), ${avisos.length} aviso(s); ${Object.keys(M).length} origens na mecânica`);
