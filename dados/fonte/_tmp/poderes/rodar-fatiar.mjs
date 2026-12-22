// Gera os planos em JSON e roda o recortador; saída em fatias-poderes.json e fatias-deuses.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PLANO, PLANO_DEUSES } from './plano.mjs';
const AQUI = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const RAIZ = path.resolve(AQUI, '../../../..');
for (const [nome, plano] of [['poderes', PLANO], ['deuses', PLANO_DEUSES]]) {
  const arq = path.join(AQUI, `plano-${nome}.json`);
  fs.writeFileSync(arq, JSON.stringify(plano.map(({ livro, de, ate, nomes, fim }) => ({ livro, de, ate, nomes, fim })), null, 1));
  const out = execFileSync('node', [path.join(RAIZ, 'ferramentas/fatiar.mjs'), '--plano', arq], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'inherit'] });
  fs.writeFileSync(path.join(AQUI, `fatias-${nome}.json`), out);
  console.log(nome, JSON.parse(out).length, 'fatias');
}
