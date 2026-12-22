import { lerBlocos, arvore } from './base.mjs';
const src = process.argv[2];
const r = arvore(lerBlocos(src));
(function mostra(n, ind) { for (const f of n.filhos) { console.log(ind + '#'.repeat(f.nivel) + ' ' + f.titulo + ' (p.' + f.pagina + ', ' + f.blocos.length + ' blocos)'); mostra(f, ind + '  '); } })(r, '');
