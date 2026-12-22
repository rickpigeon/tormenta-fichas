// node perto.mjs "Distinção" "trecho" -> mostra, em todas as partes da distinção, os parágrafos em volta do trecho
import fs from 'node:fs';
const f = JSON.parse(fs.readFileSync(new URL('./fatias.json', import.meta.url), 'utf8'));
const [dn, tr, n = 3] = process.argv.slice(2);
const d = f.find((x) => x.nome === dn);
for (const p of d.partes) {
  const ps = p.texto.split(/\n\n+/);
  ps.forEach((x, j) => { if (x.includes(tr)) { console.log(`=== ${p.k} "${p.nome}" p.${p.pagina} §${j}/${ps.length}`); for (let k = Math.max(0, j - 1); k <= Math.min(ps.length - 1, j + +n); k++) console.log(`  §${k}: ${ps[k]}`); } });
}
