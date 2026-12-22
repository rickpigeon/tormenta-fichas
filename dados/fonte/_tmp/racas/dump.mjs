import { linhas } from './motor.mjs';
import fs from 'node:fs';
const [livro, de, ate, saida] = process.argv.slice(2);
const ls = linhas(livro, +de, +ate, livro === 'ameacas');
fs.writeFileSync(saida, ls.map(l => l.pagina + '| ' + l.t).join('\n'));
console.log(ls.length);
