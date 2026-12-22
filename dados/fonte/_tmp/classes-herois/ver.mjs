import fs from 'fs';
const d = JSON.parse(fs.readFileSync('dados/fonte/classes-herois.texto.json','utf8'));
const [cls, ...ids] = process.argv.slice(2);
const c = d.classes.find(x=>x.id===cls);
if (ids[0]==='tab') { for (const r of c.tabela) console.log(r.nivel+': '+r.habilidades); process.exit(); }
if (ids[0]==='magias') { console.log(JSON.stringify(c.regrasVariante||'',null,1)); process.exit(); }
for (const h of c.habilidades) if (!ids.length || ids.includes(h.id)) console.log('## '+h.id+(h.comoBase?' [base]':'')+'\n'+h.texto+'\n');
