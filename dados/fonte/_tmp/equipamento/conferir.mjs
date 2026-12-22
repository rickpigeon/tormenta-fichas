// Confere as referências de js/dados/mec-equipamento.js contra dados/fonte/equipamento.texto.json
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { RAIZ } from './lib.mjs';
const require = createRequire(import.meta.url);
globalThis.window = undefined;
require(path.join(RAIZ, 'js/dados/mec-base.js'));
require(path.join(RAIZ, 'js/dados/mec-equipamento.js'));
const M = globalThis.T20.mec;
const j = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/fonte/equipamento.texto.json'), 'utf8'));
const ids = (c) => new Set(j[c].map((x) => x.id));
const armas = ids('armas'), armad = ids('armaduras'), itens = ids('itens'), melh = ids('melhorias'), mat = ids('materiais');
const cat = new Set([...armas, ...armad, ...itens]);
const err = [];
for (const k of Object.keys(M.efeitosItens)) if (!cat.has(k)) err.push('efeitosItens sem item: ' + k);
for (const k of Object.keys(M.melhorias)) if (!melh.has(k)) err.push('melhoria sem texto: ' + k);
for (const k of melh) if (!M.melhorias[k]) err.push('melhoria sem mecânica: ' + k);
for (const k of Object.keys(M.materiais)) if (!mat.has(k)) err.push('material sem texto: ' + k);
for (const k of mat) if (!M.materiais[k]) err.push('material sem mecânica: ' + k);
const todas = { ...M.melhorias, ...M.materiais };
for (const [k, m] of Object.entries(todas)) {
  for (const c of ['req', 'excl']) if (m[c] && !todas[m[c]]) err.push(`${k}.${c} desconhecida: ${m[c]}`);
  for (const r of m.reqUm || []) if (!todas[r]) err.push(`${k}.reqUm desconhecida: ${r}`);
}
for (const k of Object.keys(M.armas)) if (!armas.has(k)) err.push('M.armas sem arma: ' + k);
for (const [k, v] of Object.entries(M.itensArma)) { if (!cat.has(k)) err.push('itensArma sem item: ' + k); if (v.comoArma && !cat.has(v.comoArma)) err.push('itensArma comoArma desconhecida: ' + v.comoArma); }
const E = M;
for (const k of [...E.kitInicial, ...E.armadurasIniciais, ...E.equipamentoInicial.armaduraPesada.opcoes, E.equipamentoInicial.escudo.item]) if (!cat.has(k)) err.push('inicial sem item: ' + k);
for (let n = 2; n <= 20; n++) if (E.dinheiroPorNivel[n] !== j.dinheiroInicial[n]) err.push('dinheiro diverge no nível ' + n);
// efeitos aninhados (porCategoria) com os tipos do validador
const fonteVal = fs.readFileSync(path.join(RAIZ, 'ferramentas/validar.mjs'), 'utf8');
const EF = new Set(/const EFEITOS = new Set\('([^']+)'/.exec(fonteVal)[1].split(' '));
const PER = new Set(/const PERICIAS = new Set\('([^']+)'/.exec(fonteVal)[1].split(' '));
for (const [k, m] of Object.entries(M.materiais)) {
  const txtM = j.materiais.find((x) => x.id === k);
  const pT = JSON.stringify(txtM.precos || { arma: null, armaduraLeve: null, armaduraPesada: null, escudo: null, esoterico: null });
  if (JSON.stringify(m.preco) !== pT) err.push('preço de ' + k + ' difere do texto: ' + JSON.stringify(m.preco) + ' x ' + pT);
  for (const [c, x] of Object.entries(m.porCategoria || {})) {
    if (!['arma', 'armadura', 'armaduraLeve', 'armaduraPesada', 'escudo', 'esoterico'].includes(c)) err.push(k + ': categoria ' + c);
    const base = c.startsWith('armadura') ? 'armadura' : c;
    if (!txtM.para.includes(base)) err.push(k + ': porCategoria.' + c + ' fora do "para" ' + txtM.para);
    for (const e of x.efeitos || []) { if (!EF.has(e.t)) err.push(k + '.' + c + ': efeito ' + e.t); if (e.t === 'pericia' && !PER.has(e.p)) err.push(k + '.' + c + ': perícia ' + e.p); }
  }
}
// texto de cada categoria de item com efeito: vestuário/esotérico/ferramenta sem entrada
const semMec = j.itens.filter((i) => ['vestuario', 'esoterico', 'ferramenta'].includes(i.categoria) && !M.efeitosItens[i.id]).map((i) => i.id);
console.log(err.length ? err.join('\n') : 'referências ok');
console.log('vestuário/esotérico/ferramenta sem mecânica (só texto):', semMec.join(' ') || 'nenhum');
const porCat = {};
for (const k of Object.keys(M.efeitosItens)) { const it = [...j.itens, ...j.armaduras].find((x) => x.id === k); const c = it ? it.categoria : '?'; porCat[c] = (porCat[c] || 0) + 1; }
const comEfeito = Object.values(M.efeitosItens).filter((e) => (e.efeitos || []).length || e.eso).length;
console.log('efeitosItens por categoria:', JSON.stringify(porCat), '| com número fixo (efeitos/eso):', comEfeito);
