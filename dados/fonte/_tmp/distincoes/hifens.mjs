// Palavras partidas em fim de linha ("Pré-\nrequisitos", "tornando-\nse"): o fatiar.mjs junta sem hífen.
// Aqui decidimos quais têm hífen de verdade: a forma com hífen aparece inteira em outro lugar do livro,
// ou a segunda parte é pronome enclítico. Exporta hifenar(texto) e a lista de pares para conferência.
import os from 'node:os';
import path from 'node:path';
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);
const ENCL = new Set('o a os as lo la los las no na nos nas se me te lhe lhes vos'.split(' '));
const L = '[A-Za-zÀ-ÿ]';
export const pares = [];
for (const [lv, de, ate] of [['herois', 104, 213], ['deuses', 68, 141]]) {
  const todas = paginas(lv);
  const corpo = todas.map((p) => p.texto).join('\n');
  const linhas = todas.filter((p) => p.impressa >= de && p.impressa <= ate).flatMap((p) => p.texto.split('\n').map((l) => l.trim()));
  for (let i = 0; i < linhas.length; i++) {
    const m = linhas[i].match(new RegExp(`(${L}+)-$`)); if (!m) continue;
    let j = i + 1; while (j < linhas.length && !linhas[j]) j++;
    const n = (linhas[j] || '').match(new RegExp(`^([a-zà-ÿ]${L}*)`)); if (!n) continue;
    const a = m[1], b = n[1];
    const comHifen = new RegExp(`(^|[^A-Za-zÀ-ÿ])${a}-${b}($|[^A-Za-zÀ-ÿ])`, 'i').test(corpo);
    const semHifen = new RegExp(`(^|[^A-Za-zÀ-ÿ\\-])${a}${b}($|[^A-Za-zÀ-ÿ])`, 'i').test(corpo);
    const enc = ENCL.has(b.toLowerCase());
    const manter = enc || (comHifen && !semHifen);
    pares.push({ lv, a, b, comHifen, semHifen, enc, manter });
  }
}
const troca = new Map(pares.filter((p) => p.manter).map((p) => [p.a + p.b, p.a + '-' + p.b]));
export function hifenar(t) {
  for (const [j, h] of troca) t = t.replace(new RegExp(`(^|[^A-Za-zÀ-ÿ\\-])${j}(?=$|[^A-Za-zÀ-ÿ])`, 'g'), (_, x) => x + h);
  return t;
}
if (process.argv[1] && process.argv[1].endsWith('hifens.mjs')) {
  for (const p of pares) if (p.manter || p.comHifen) console.log(p.lv, `${p.a}-${p.b}`, p.manter ? 'MANTÉM' : 'tira', p.enc ? '(enclítico)' : '', p.comHifen ? '[com]' : '', p.semHifen ? '[sem]' : '');
  console.log(pares.length, 'pares;', pares.filter((p) => p.manter).length, 'com hífen');
}
