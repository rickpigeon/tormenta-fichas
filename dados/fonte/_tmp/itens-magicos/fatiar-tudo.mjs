// Roda ferramentas/fatiar.mjs com o PLANO e grava bruto.json: [{secao, nome, livro, pagina, texto, descarte}].
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PLANO } from './plano.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PROJ = path.resolve(AQUI, '..', '..', '..', '..');
const planoLimpo = PLANO.map((p) => ({ ...p, nomes: p.nomes.map((n) => n.replace(/^~/, '')) }));
const arqPlano = path.join(AQUI, 'plano.json');
fs.writeFileSync(arqPlano, JSON.stringify(planoLimpo, null, 1));
let stderr = '';
let saida;
try {
  saida = execFileSync(process.execPath, ['ferramentas/fatiar.mjs', '--plano', arqPlano], { cwd: PROJ, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { saida = e.stdout; stderr = String(e.stderr || ''); }
const res = JSON.parse(saida);
// casa cada resultado com seu plano, na ordem
const fila = {};
res.forEach((r) => { (fila[r.livro + '|' + r.nome] = fila[r.livro + '|' + r.nome] || []).push(r); });
const out = [];
const faltas = [];
PLANO.forEach((p, si) => p.nomes.forEach((n) => {
  const nome = n.replace(/^~/, '');
  const q = fila[p.livro + '|' + nome];
  if (!q || !q.length) { faltas.push(`${p.livro} ${p.de}-${p.ate}: ${nome}`); return; }
  const r = q.shift();
  out.push({ secao: si, nome, livro: r.livro, pagina: r.pagina, texto: r.texto, descarte: n.startsWith('~') });
}));
fs.writeFileSync(path.join(AQUI, 'bruto.json'), JSON.stringify(out, null, 1));
console.log('fatias:', out.length, 'faltas:', faltas.length);
if (faltas.length) console.log(faltas.join('\n'));
if (stderr) console.log('stderr:', stderr.trim());
