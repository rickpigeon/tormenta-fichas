// Troca o "?v=" dos scripts e estilos do index.html por um carimbo de data e hora, para o navegador
// ler os arquivos novos em vez de uma cópia antiga guardada. Rode depois de mudar js/ ou css/.
// Uso: node ferramentas/versao.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arq = path.join(RAIZ, 'index.html');
const d = new Date();
const p = (n) => String(n).padStart(2, '0');
const v = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
let html = fs.readFileSync(arq, 'utf8');
let n = 0;
html = html.replace(/((?:src|href)="(?:js|css)\/[^"?]+)(?:\?v=[^"]*)?"/g, (m, a) => { n++; return `${a}?v=${v}"`; });
fs.writeFileSync(arq, html);
console.log(`index.html: ${n} arquivo(s) com ?v=${v}`);
