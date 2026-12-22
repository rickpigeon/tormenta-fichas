import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('dados/fonte/racas.texto.json', 'utf8'));
const so = process.argv[2];
const ab = (s, n = 140) => s.length <= 2 * n ? s : s.slice(0, n) + ' […] ' + s.slice(-n);
for (const r of d.racas) {
  if (so && !so.split(',').includes(r.id)) continue;
  console.log(`\n=== ${r.id} (${r.fonte} p${r.pagina}) lon=${r.longevidade} | ${r.longevidadeTexto || '-'} | dev: ${r.devocaoTexto || '-'}`);
  console.log('ATR:', r.atributosTexto);
  console.log('DESC:', ab(r.descricao, 160).replace(/\n/g, '¶'));
  for (const h of r.habilidades) console.log(`  - ${h.id} [${h.fonte || ''}p${h.pagina}]: ${ab(h.texto, 110).replace(/\n/g, '¶')}`);
}
if (!so || so === 'poderes') for (const p of d.poderes) console.log(`P ${p.id} [${p.fonte} p${p.pagina}] pre=${p.preRequisito} racas=${p.racas}: ${ab(p.texto, 90).replace(/\n/g, '¶')}`);
