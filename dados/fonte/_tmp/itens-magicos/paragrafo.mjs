// imprime o parágrafo (linha) que contém o termo na página impressa do livro
import path from 'node:path'; import os from 'node:os';
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/'));
const [livro, pag, ...termos] = process.argv.slice(2);
const p = paginas(livro).find((x) => x.impressa === +pag);
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
for (const t of termos) {
  const linhas = p.texto.split('\n');
  linhas.forEach((l, i) => { if (norm(l).includes(norm(t))) console.log(`[${livro} ${pag} L${i}] ${l}\n`); });
}
