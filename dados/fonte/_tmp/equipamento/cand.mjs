import fs from 'node:fs';
const f = process.argv[2];
let pag = '';
for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
  const m = l.match(/^===== \S+ p\. (\d+)/); if (m) { pag = m[1]; console.log('--- p.' + pag); continue; }
  const c = l.match(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ][^.:]{1,45}?)\.\s+\S/);
  if (c && c[1].split(' ').length <= 7) console.log(c[1]);
  else if (l.trim() && l.trim().length < 40 && !/[.,;:]$/.test(l.trim()) && /^[A-ZÁÉÍÓÚ]/.test(l.trim())) console.log('   [linha] ' + l.trim());
}
