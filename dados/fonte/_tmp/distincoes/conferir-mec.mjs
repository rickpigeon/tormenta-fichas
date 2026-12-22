// Confere js/dados/mec-distincoes.js contra o texto: ids de distinção e de poder, tipos de efeito, perícias, atributos, magias.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const RAIZ = 'C:/Users/Ricardo/deliverables/tormenta-fichas/';
globalThis.window = undefined;
require(RAIZ + 'js/dados/mec-base.js');
require(RAIZ + 'js/dados/mec-distincoes.js');
const M = globalThis.T20.mec.distincoes;
const tx = JSON.parse(fs.readFileSync(RAIZ + 'dados/fonte/distincoes.texto.json', 'utf8')).distincoes;
const magias = new Set(JSON.parse(fs.readFileSync(RAIZ + 'dados/fonte/magias.texto.json', 'utf8')).magias.map((m) => m.id));
const val = fs.readFileSync(RAIZ + 'ferramentas/validar.mjs', 'utf8');
const lista = (nome) => new Set(val.match(new RegExp(`const ${nome} = new Set\\(('[^']+')`))[1].slice(1, -1).split(' '));
const EFEITOS = lista('EFEITOS'), PERICIAS = lista('PERICIAS');
const ATRS = new Set(['for', 'des', 'con', 'int', 'sab', 'car', 'chave']);
const erros = [];
let nEf = 0, nRes = 0;
for (const d of tx) {
  const m = M[d.id];
  if (!m) { erros.push(`sem mecânica: ${d.id}`); continue; }
  if (!m.marca || !m.marca.resumo) erros.push(`${d.id}: marca sem resumo`);
  for (const p of d.poderes) { if (!m.poderes || !m.poderes[p.id]) erros.push(`${d.id}: poder sem mecânica ${p.id}`); }
  for (const pid of Object.keys(m.poderes || {})) if (!d.poderes.find((p) => p.id === pid)) erros.push(`${d.id}: poder inexistente no texto ${pid}`);
  const regs = [['marca', m.marca], ...Object.entries(m.poderes || {})];
  for (const [k, r] of regs) {
    if (!r) continue;
    if (r.resumo) nRes++; else erros.push(`${d.id}.${k}: sem resumo`);
    for (const e of r.efeitos || []) {
      nEf++;
      if (!EFEITOS.has(e.t)) erros.push(`${d.id}.${k}: efeito desconhecido ${e.t}`);
      if (['pericia', 'treino', 'atrPericia', 'somaAtrPericia'].includes(e.t) && !PERICIAS.has(String(e.p).split(':')[0])) erros.push(`${d.id}.${k}: perícia ${e.p}`);
      if (['atr', 'atrPericia', 'somaAtrPericia', 'pvAtr', 'pmAtr'].includes(e.t) && !ATRS.has(e.a)) erros.push(`${d.id}.${k}: atributo ${e.a}`);
      if (e.t === 'magia' && !magias.has(e.id)) erros.push(`${d.id}.${k}: magia ${e.id}`);
    }
  }
}
for (const id of Object.keys(M)) if (!tx.find((d) => d.id === id)) erros.push(`mecânica sem texto: ${id}`);
console.log(erros.join('\n') || 'ok', `\n${Object.keys(M).length} distinções, ${nRes} resumos, ${nEf} efeitos`);
