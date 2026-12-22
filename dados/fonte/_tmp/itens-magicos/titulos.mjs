import path from 'node:path'; import os from 'node:os';
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/'));
const [livro, de, ate] = process.argv.slice(2);
for (const p of paginas(livro).filter((x) => x.impressa >= +de && x.impressa <= +(ate || de))) {
  p.texto.split('\n').forEach((l, i) => {
    const t = l.trim();
    if (!t) return;
    const curta = t.length < 48 && /^[A-ZÀ-Úa-zà-ú“"]/.test(t) && !/[.,;:]$/.test(t);
    const corrida = /^[A-ZÀ-Ú][^.]{2,40}\. [A-ZÀ-Ú]/.test(t) && t.length > 60;
    if (curta) console.log(`${p.impressa} L${i} | ${t}`);
    else if (corrida) console.log(`${p.impressa} L${i} >> ${t.slice(0, t.indexOf('.') + 1)}`);
  });
}
