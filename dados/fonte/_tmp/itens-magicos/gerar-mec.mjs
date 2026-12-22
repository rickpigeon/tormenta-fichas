// Preenche o bloco <gerado> de js/dados/mec-itens-magicos.js com entradas vazias (só `uso`) para os itens sem efeito fixo.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const PROJ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const ARQ = path.join(PROJ, 'js', 'dados', 'mec-itens-magicos.js');
const dados = JSON.parse(fs.readFileSync(path.join(PROJ, 'dados', 'fonte', 'itens-magicos.texto.json'), 'utf8'));
// carrega a versão atual para saber quais ids já têm entrada
globalThis.window = undefined;
require(path.join(PROJ, 'js', 'dados', 'mec-base.js'));
const src = fs.readFileSync(ARQ, 'utf8');
const semBloco = src.replace(/(\/\/ <gerado>[^\n]*\n)[\s\S]*?(\s*\/\/ <\/gerado>)/, '$1$2');
new Function('window', 'globalThis', semBloco.replace(/\(typeof window !== 'undefined' \? window : globalThis\)\s*;?\s*$/, '(globalThis);'))(undefined, globalThis);
const I = globalThis.T20.mec.itensMagicos;
const VESTIDO = /^(anel|amuleto|colar|pingente|manto|capa|botas|sandálias|cinto|cinturão|luvas|manoplas|braçadeiras|bracelete|braceletes|pulseiras|brincos|coroa|tiara|elmo|chapéu|máscara|óculos|monóculo|olhos|estola|medalhão|robe|torque|faixas|véu|vestido|argolas|cilício|ossos|conchas|tatuagem)\b/i;
const EMPUNHADO = /^(bastão|varinha|cajado|orbe|cálice|flauta|ocarina|instrumentos?|frigideira|espelho|lanterna|lâmpada|tapeçaria|jarro|chifre|caveira|estatueta|pira|pilão|relógio|gema|bola|gaiola|caixa|cristal|ampulheta|chave|pena|apito|coração do inverno)\b/i;
const grupos = { meioEspaco: [], vestido: [], empunhado: [], outro: [], vazio: [] };
for (const x of dados.itensMagicos) {
  if (I[x.id]) continue;
  if (x.tipo === 'pocao' || x.tipo === 'pergaminho') grupos.meioEspaco.push(x.id);
  else if (x.semRegras) grupos.vazio.push(x.id);
  else if (x.tipo === 'arma' || x.tipo === 'esoterico') grupos.empunhado.push(x.id);
  else if (x.tipo === 'armadura' || x.tipo === 'escudo') grupos.vazio.push(x.id);
  else if (VESTIDO.test(x.nome)) grupos.vestido.push(x.id);
  else if (EMPUNHADO.test(x.nome)) grupos.empunhado.push(x.id);
  else grupos.outro.push(x.id);
}
const lista = (ids) => '[\n' + ids.map((id) => `    '${id}',`).join('\n').replace(/,\n    /g, (m, i) => m) + '\n  ]';
const quebra = (ids) => { const linhas = []; let l = '   '; for (const id of ids) { const p = ` '${id}',`; if ((l + p).length > 140) { linhas.push(l); l = '   '; } l += p; } if (l.trim()) linhas.push(l); return '[\n' + linhas.join('\n') + '\n  ]'; };
const bloco = `  // poções e pergaminhos: meio espaço, não vestidos
  ${'quebra'}
`;
const out = [
  `  const SEM_EFEITO = {`,
  `    meioEspaco: ${quebra(grupos.meioEspaco).replace(/\n/g, '\n  ')},`,
  `    vestido: ${quebra(grupos.vestido).replace(/\n/g, '\n  ')},`,
  `    empunhado: ${quebra(grupos.empunhado).replace(/\n/g, '\n  ')},`,
  `    outro: ${quebra(grupos.outro).replace(/\n/g, '\n  ')},`,
  `    vazio: ${quebra(grupos.vazio).replace(/\n/g, '\n  ')}, // menções sem regra (Atlas) e itens sem base definida`,
  `  };`,
  `  SEM_EFEITO.meioEspaco.forEach((id) => { I[id] = I[id] || { uso: 'outro', espacos: 0.5 }; });`,
  `  ['vestido', 'empunhado', 'outro'].forEach((uso) => SEM_EFEITO[uso].forEach((id) => { I[id] = I[id] || { uso }; }));`,
  `  SEM_EFEITO.vazio.forEach((id) => { I[id] = I[id] || {}; });\n`,
].join('\n');
const novo = src.replace(/(\/\/ <gerado>[^\n]*\n)[\s\S]*?(\s*\/\/ <\/gerado>)/, `$1${out}$2`);
fs.writeFileSync(ARQ, novo);
const sem = dados.itensMagicos.filter((x) => !I[x.id] && !Object.values(grupos).flat().includes(x.id));
console.log(Object.fromEntries(Object.entries(grupos).map(([k, v]) => [k, v.length])), 'sem entrada:', sem.length);
const sobra = Object.keys(I).filter((id) => !dados.itensMagicos.find((x) => x.id === id));
if (sobra.length) console.log('mec sem texto:', sobra);
