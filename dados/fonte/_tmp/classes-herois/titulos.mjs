import { linhas, titulos } from './lib.mjs';
const [livro, de, ate] = process.argv.slice(2);
for (const x of titulos(linhas(livro, +de, +ate))) console.log(x.pagina, '|', x.t);
