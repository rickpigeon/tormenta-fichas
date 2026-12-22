// Recorta do texto bruto dos livros (skill `tormenta`) o texto literal de cada entrada.
// Uso:
//   node ferramentas/fatiar.mjs <livro> <pág-inicial> <pág-final> "Nome 1" "Nome 2" ... [--fim "texto que encerra a última"] [--skill <pasta>]
//   node ferramentas/fatiar.mjs --plano plano.json [--skill <pasta>]   (plano = [{livro, de, ate, nomes:[...], fim?}])
// Páginas IMPRESSAS. Livros: lb, herois, deuses, ameacas, atlas, cdr.
// Sai em JSON: [{ nome, livro, pagina, texto }] e, no stderr, os nomes não achados.
// A entrada pode ser título numa linha própria ("Presença Aterradora") ou em linha corrida ("Orgulho. Quando faz...").
// Cabeçalhos e rodapés de página (linhas curtas com o número da página) saem do texto.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
function opt(nome) { const i = args.indexOf(nome); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; }
const SKILL = opt('--skill') || process.env.T20_SKILL || path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const planoArq = opt('--plano');
const fimGlobal = opt('--fim');
const { LIVROS, paginas } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);

export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[“”"']/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();

function linhasDoIntervalo(livro, de, ate) {
  const out = [];
  for (const p of paginas(livro).filter((p) => p.impressa >= de && p.impressa <= ate)) {
    const n = String(p.impressa);
    for (const bruta of p.texto.split('\n')) {
      const l = bruta.replace(/\u00ad/g, '').replace(/\s+$/, '');
      const t = l.trim();
      // rodapé/cabeçalho: "128 Capítulo Dois", "Regras Opcionais 291", "291"
      if (t.length < 60 && (t === n || t.startsWith(n + ' ') || t.endsWith(' ' + n)) && !/[.:;,]$/.test(t) && t.split(' ').length <= 6) continue;
      out.push({ pagina: p.impressa, t });
    }
  }
  return out;
}

function fatiar(livro, de, ate, nomes, fim) {
  const L = linhasDoIntervalo(livro, de, ate);
  const achados = [];
  let pos = 0;
  for (const nome of nomes) {
    const alvo = norm(nome);
    let achou = -1, corrida = false;
    for (let i = pos; i < L.length; i++) {
      const t = norm(L[i].t);
      if (t === alvo || t === alvo + '.' || t === alvo + ':') { achou = i; break; }
      if (t.startsWith(alvo + '. ') || t.startsWith(alvo + ': ') || t.startsWith(alvo + ' (')) { achou = i; corrida = true; break; }
    }
    if (achou < 0) { achados.push({ nome, faltou: true }); continue; }
    achados.push({ nome, i: achou, corrida });
    pos = achou + 1;
  }
  const validos = achados.filter((a) => !a.faltou);
  const res = [];
  for (let k = 0; k < validos.length; k++) {
    const a = validos[k];
    let fimI = k + 1 < validos.length ? validos[k + 1].i : L.length;
    if (k + 1 === validos.length && fim) {
      const f = norm(fim);
      for (let i = a.i + 1; i < L.length; i++) if (norm(L[i].t).startsWith(f)) { fimI = i; break; }
    }
    const partes = [];
    if (a.corrida) {
      const t = L[a.i].t;
      const corte = t.indexOf('.', a.nome.length - 1) >= 0 ? t.slice(t.indexOf('.', Math.max(0, a.nome.length - 1)) + 1).trim() : t;
      partes.push(corte);
    }
    for (let i = a.i + 1; i < fimI; i++) partes.push(L[i].t);
    const texto = partes.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '')
      .replace(/-\n(?=[a-zà-ú])/g, '').replace(/([^.:;!?)\]\n])\n(?=[a-zà-ú(])/g, '$1 ').split(/\n+/).map((p) => p.replace(/ {2,}/g, ' ').trim()).filter(Boolean).join('\n\n');
    res.push({ nome: a.nome, livro, pagina: L[a.i].pagina, texto });
  }
  return { res, faltaram: achados.filter((a) => a.faltou).map((a) => a.nome) };
}

let planos;
if (planoArq) planos = JSON.parse(fs.readFileSync(planoArq, 'utf8'));
else { const [livro, de, ate, ...nomes] = args; planos = [{ livro, de: +de, ate: +ate, nomes, fim: fimGlobal }]; }
const tudo = []; const faltas = [];
for (const p of planos) {
  if (!LIVROS[p.livro]) throw new Error('livro desconhecido: ' + p.livro);
  const { res, faltaram } = fatiar(p.livro, p.de, p.ate, p.nomes, p.fim);
  tudo.push(...res); faltas.push(...faltaram.map((n) => `${p.livro} ${p.de}-${p.ate}: ${n}`));
}
process.stdout.write(JSON.stringify(tudo, null, 1) + '\n');
if (faltas.length) process.stderr.write('NÃO ACHADOS:\n' + faltas.join('\n') + '\n');
