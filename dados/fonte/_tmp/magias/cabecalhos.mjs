// Acha os cabeçalhos de magia (linha de nome seguida de "Tipo N (Escola)") num intervalo de páginas.
import path from 'node:path'; import os from 'node:os';
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);
const [livro, de, ate] = process.argv.slice(2);
const RE = /^(arcana|divina|universal)\s*(\d)\s*\(([^)]+)\)\s*$/i;
const out = [];
for (const p of paginas(livro).filter(p => p.impressa >= +de && p.impressa <= +ate)) {
  const L = p.texto.split('\n').map(s => s.replace(/\u00ad/g, '').trim());
  for (let i = 0; i < L.length; i++) {
    const m = L[i].match(RE);
    if (!m) continue;
    let j = i - 1; while (j >= 0 && !L[j]) j--;
    out.push({ nome: L[j], pagina: p.impressa, tipo: m[1], circulo: +m[2], escola: m[3] });
  }
}
console.log(JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{'));
console.error(out.length);
