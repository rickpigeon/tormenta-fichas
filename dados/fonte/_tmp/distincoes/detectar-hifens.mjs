// Procura palavras que perderam o hífen na extração (ex.: "Prérequisitos"): W não aparece com frequência,
// mas "a-b" (W partida em algum ponto) aparece inteira nos livros.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas, LIVROS } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);
const corpo = Object.keys(LIVROS).map((k) => paginas(k).map((p) => p.texto).join('\n')).join('\n').toLowerCase();
const freq = new Map();
for (const m of corpo.matchAll(/[a-zà-ÿ]+(?:-[a-zà-ÿ]+)*/g)) freq.set(m[0], (freq.get(m[0]) || 0) + 1);
const saida = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const textos = JSON.stringify(saida).toLowerCase();
const vistos = new Set();
const ENCL = /^(se|lo|la|los|las|lhe|lhes|me|nos|o|a|os|as)$/;
for (const m of textos.matchAll(/[a-zà-ÿ]{4,}/g)) {
  const w = m[0]; if (vistos.has(w)) continue; vistos.add(w);
  const fw = freq.get(w) || 0;
  let melhor = null;
  for (let k = 2; k <= w.length - 1; k++) {
    const h = w.slice(0, k) + '-' + w.slice(k);
    const fh = freq.get(h) || 0;
    if (fh > fw && (!melhor || fh > melhor.fh)) melhor = { h, fh };
  }
  const enc = w.match(/^(.+[áéêíóô])(lo|la|los|las)$/);
  if (melhor) console.log(`${w} (${fw}) -> ${melhor.h} (${melhor.fh})`);
  else if (enc) console.log(`${w} (${fw}) -> ${enc[1]}-${enc[2]} (enclítico?)`);
}
