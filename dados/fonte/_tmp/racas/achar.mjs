import { linhas } from './motor.mjs';
const [livro, re, de = 1, ate = 999] = process.argv.slice(2);
const r = new RegExp(re);
for (const l of linhas(livro, +de, +ate, false)) if (r.test(l.t)) console.log(l.pagina + '| ' + l.t.slice(0, 140));
