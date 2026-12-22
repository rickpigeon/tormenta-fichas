// node ver.mjs "Distinção" "parte" -> mostra o texto fatiado da parte (k titulo/adm/marca ou nome do poder/quadro)
import fs from 'node:fs';
const f = JSON.parse(fs.readFileSync(new URL('./fatias.json', import.meta.url), 'utf8'));
const [dn, pn] = process.argv.slice(2);
const d = f.find((x) => x.nome === dn);
for (const p of d.partes) if (!pn || p.nome === pn || p.k === pn) console.log(`--- ${p.k} ${p.nome} p.${p.pagina}\n${p.texto}\n`);
