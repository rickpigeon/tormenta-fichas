// Embute o PDF da ficha em js/ficha-modelo.js, para o app funcionar
// abrindo o index.html direto do disco (file://), onde fetch() não lê arquivos.
// Uso: node ferramentas/embutir-ficha.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pdf = fs.readFileSync(path.join(RAIZ, 'assets', 'ficha-tormenta20-jda.pdf'));
const js = '/* Gerado por ferramentas/embutir-ficha.mjs: a ficha editável de Tormenta20 em base64. */\n'
  + '(function (raiz) { raiz.T20 = raiz.T20 || {}; raiz.T20.fichaModeloBase64 = "' + pdf.toString('base64') + '"; })(typeof window !== "undefined" ? window : globalThis);\n';
fs.writeFileSync(path.join(RAIZ, 'js', 'ficha-modelo.js'), js);
console.log('js/ficha-modelo.js:', Math.round(js.length / 1024), 'KB');
