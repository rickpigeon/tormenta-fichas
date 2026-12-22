import { linhas, tabelas } from './lib.mjs';
const L = linhas('herois', 16, 45);
const { tabelas: T, idx } = tabelas(L);
for (const [k, v] of Object.entries(T)) console.log(k, v.length, v.map((r) => r.nivel).join(',') === Array.from({ length: 20 }, (_, i) => i + 1).join(',') ? 'ok' : 'NIVEIS?', '|', v[0].habilidades, '|', v[19] && v[19].habilidades);
console.log(idx.size);
