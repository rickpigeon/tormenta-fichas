import fs from 'node:fs';
const fat = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const labels = new Map(), prefixos = new Map(), soltos = [], semFim = [];
for (const f of fat) {
  const P = f.texto.split('\n\n');
  const campos = P[1] || '';
  for (const m of campos.matchAll(/(?:^|[;.]\s*)([A-ZÀ-Úa-zà-ú ]+?)\s*:/g)) labels.set(m[1], (labels.get(m[1]) || 0) + 1);
  let viuApr = false;
  for (let i = 2; i < P.length; i++) {
    const m = P[i].match(/^([^:]{1,40}?):\s/);
    if (/^(\+|Truque)/.test(P[i])) { viuApr = true; prefixos.set(m ? m[1] : P[i].slice(0, 30), (prefixos.get(m ? m[1] : P[i].slice(0, 30)) || 0) + 1); }
    else if (viuApr) soltos.push(`${f.nome} [${i}]: ${P[i].slice(0, 90)}`);
    if (!/[.!?:)”»"]$/.test(P[i])) semFim.push(`${f.nome} [${i}]: ...${P[i].slice(-70)}  || next: ${(P[i + 1] || '').slice(0, 40)}`);
  }
  if (!/^(arcana|divina|universal)/i.test(P[0])) console.log('CAB?', f.nome, P[0]);
  if (!/^Execução/.test(campos)) console.log('CAMPOS?', f.nome, campos.slice(0, 80));
}
console.log('LABELS', [...labels]);
console.log('PREFIXOS', [...prefixos].sort());
console.log('SOLTOS APÓS APRIMORAMENTO:\n' + soltos.join('\n'));
console.log('SEM PONTUAÇÃO FINAL:\n' + semFim.join('\n'));
