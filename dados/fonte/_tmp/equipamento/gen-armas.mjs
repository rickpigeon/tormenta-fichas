// Gera o bloco M.armas de js/dados/mec-equipamento.js: palavras das habilidades (do texto, via build.mjs)
// + etiquetas do motor tiradas do texto de cada arma. Uso: node gen-armas.mjs (depois de build.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { AQUI, RAIZ } from './lib.mjs';

const hab = JSON.parse(fs.readFileSync(path.join(AQUI, '_habilidades-armas.json'), 'utf8'));
// etiquetas do motor, cada uma com a frase do livro
const TAGS = {
  // corpo a corpo que "pode ser arremessada" (LB pp. 146–148; Heróis pp. 218, 221)
  arremessavel: ['adaga', 'lanca', 'machadinha', 'tridente', 'martelo-leve', 'lanca-de-falange'],
  // "aplica sua Força a rolagens de dano" (funda, arco longo LB p. 147–149; arco de guerra, balestra Heróis p. 222)
  somaFor: ['funda', 'arco-longo', 'arco-de-guerra', 'balestra'],
  // "pode ser usada como uma arma marcial de duas mãos" (LB p. 150; Heróis p. 221)
  marcialDuasMaos: ['espada-bastarda', 'katana', 'machado-anao', 'lanca-de-falange', 'machado-de-haste'],
};
const EXTRA = {
  'arco-curto': { arco: true }, 'arco-longo': { arco: true, naoMontado: true }, 'arco-montado': { arco: true }, 'arco-de-guerra': { arco: true, naoMontado: true },
  'lanca-montada': { montado: 'com uma mão se montado; +2d8 em investida montada' },
};
// "Recarregar … é uma ação X" no texto
const txt = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados', 'fonte', 'equipamento.texto.json'), 'utf8'));
for (const a of txt.armas) {
  const m = a.texto.match(/[Rr]ecarreg[aá]-?(?:l[oa])?[^.]*?(?:é|exige) uma ação (padrão|de movimento|completa|livre)/);
  if (m) (EXTRA[a.id] ??= {}).recarga = m[1].replace('de movimento', 'movimento');
}
const linhas = [];
for (const a of txt.armas) {
  const props = [...new Set([...(hab[a.id] ? hab[a.id].habilidades : []), ...Object.entries(TAGS).filter(([, l]) => l.includes(a.id)).map(([t]) => t)])];
  const ex = EXTRA[a.id];
  if (!props.length && !ex) continue;
  const p = '[' + props.map((x) => `'${x}'`).join(', ') + ']';
  const k = /^[a-z]+$/.test(a.id) ? a.id : `'${a.id}'`;
  linhas.push(ex ? `    ${k}: { propriedades: ${p}, ${Object.entries(ex).map(([c, v]) => `${c}: ${typeof v === 'string' ? `'${v}'` : v}`).join(', ')} },` : `    ${k}: ${p},`);
}
for (const [t, l] of Object.entries(TAGS)) for (const id of l) if (!txt.armas.find((a) => a.id === id)) throw new Error('arma desconhecida ' + id);
const bloco = '  M.armas = {\n' + linhas.join('\n') + '\n  };\n';
const f = path.join(RAIZ, 'js', 'dados', 'mec-equipamento.js');
let s = fs.readFileSync(f, 'utf8');
const i = s.indexOf('  M.armas = {');
const j = s.indexOf('  };\n', i) + 5;
if (i < 0 || j < 5) throw new Error('bloco M.armas não encontrado');
s = s.slice(0, i) + bloco + s.slice(j);
fs.writeFileSync(f, s);
console.log(linhas.length, 'armas com propriedades');
