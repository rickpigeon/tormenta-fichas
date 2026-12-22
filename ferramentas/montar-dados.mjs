// Junta dados/fonte/*.texto.json em js/dados/gerado.js (T20.gerado).
// Coleções em lista (racas, classes, poderes...) são concatenadas; objetos (listas de magias, regras) são mesclados.
// Uso: node ferramentas/montar-dados.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pasta = path.join(raiz, 'dados', 'fonte');
const arquivos = fs.readdirSync(pasta).filter((f) => f.endsWith('.texto.json')).sort();

const gerado = {};
const deOnde = {}; // coleção -> id -> arquivo
const problemas = [];

for (const arq of arquivos) {
  let dados;
  try { dados = JSON.parse(fs.readFileSync(path.join(pasta, arq), 'utf8')); } catch (e) { problemas.push(`${arq}: JSON inválido (${e.message})`); continue; }
  for (const [col, val] of Object.entries(dados)) {
    if (col.startsWith('_')) continue; // metadados do agente
    if (Array.isArray(val)) {
      gerado[col] = gerado[col] || [];
      if (!Array.isArray(gerado[col])) { problemas.push(`${arq}: "${col}" é lista aqui e objeto em outro arquivo`); continue; }
      deOnde[col] = deOnde[col] || {};
      for (const x of val) {
        // poderes de classe repetem id entre classes: a chave inclui a classe
        const chave = col === 'poderesClasse' ? `${x.classe}/${x.id}` : x.id;
        if (chave && deOnde[col][chave]) { problemas.push(`${col}: id "${chave}" em ${deOnde[col][chave]} e em ${arq}`); continue; }
        if (chave) deOnde[col][chave] = arq;
        gerado[col].push(x);
      }
    } else if (val && typeof val === 'object') {
      gerado[col] = gerado[col] || {};
      if (Array.isArray(gerado[col])) { problemas.push(`${arq}: "${col}" é objeto aqui e lista em outro arquivo`); continue; }
      for (const [k, v] of Object.entries(val)) {
        if (k in gerado[col]) {
          // listas de magias: duas fontes podem acrescentar magias à mesma lista e círculo
          const a = gerado[col][k];
          if (a && v && typeof a === 'object' && typeof v === 'object' && !Array.isArray(a)) {
            for (const [kk, vv] of Object.entries(v)) {
              if (Array.isArray(a[kk]) && Array.isArray(vv)) a[kk] = [...new Set([...a[kk], ...vv])];
              else if (!(kk in a)) a[kk] = vv;
              else if (JSON.stringify(a[kk]) !== JSON.stringify(vv)) problemas.push(`${col}.${k}.${kk}: valores diferentes em ${arq}`);
            }
            continue;
          }
          if (JSON.stringify(a) !== JSON.stringify(v)) problemas.push(`${col}.${k}: valores diferentes em ${arq}`);
          continue;
        }
        gerado[col][k] = v;
      }
    } else {
      gerado[col] = val;
    }
  }
}

const json = JSON.stringify(gerado);
const saida = `/* Gerado por ferramentas/montar-dados.mjs a partir de dados/fonte/*.texto.json. Não edite à mão: edite o .texto.json e rode de novo. */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  T.gerado = ${json};
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(raiz, 'js', 'dados', 'gerado.js'), saida);

const resumo = Object.entries(gerado).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : Object.keys(v || {}).length}`).join(' · ');
console.log(`${arquivos.length} arquivo(s) → js/dados/gerado.js (${(saida.length / 1024).toFixed(0)} KB)`);
console.log(resumo);
if (problemas.length) { console.log(`\n${problemas.length} problema(s):`); problemas.forEach((p) => console.log(' - ' + p)); process.exitCode = 1; }
