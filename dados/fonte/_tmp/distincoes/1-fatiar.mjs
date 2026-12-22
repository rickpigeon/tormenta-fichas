// Passo 1 (distinções): acha a ordem dos títulos de cada distinção no texto bruto e roda o fatiar.mjs.
// Esqueleto (nomes, páginas, marca, poderes, quadros) = dist2.json da sessão anterior + quadros extras abaixo.
// Uso (pasta do projeto): node dados/fonte/_tmp/distincoes/1-fatiar.mjs  -> dados/fonte/_tmp/distincoes/fatias.json
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);
const dist = JSON.parse(fs.readFileSync(path.join(os.homedir(), 'deliverables', 't20-distincoes-gerador', 'dist2.json'), 'utf8'));
const extras = JSON.parse(fs.readFileSync(path.join(AQUI, 'extras.json'), 'utf8'));

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[“”"']/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
function linhas(livro, de, ate) {
  const out = [];
  for (const p of paginas(livro).filter((p) => p.impressa >= de && p.impressa <= ate)) {
    const n = String(p.impressa);
    for (const bruta of p.texto.split('\n')) {
      const t = bruta.replace(/\u00ad/g, '').replace(/\s+$/, '').trim();
      if (t.length < 60 && (t === n || t.startsWith(n + ' ') || t.endsWith(' ' + n)) && !/[.:;,]$/.test(t) && t.split(' ').length <= 6) continue;
      out.push({ pagina: p.impressa, t });
    }
  }
  return out;
}
const casa = (linha, nome) => {
  const t = norm(linha), a = norm(nome);
  return t === a || t === a + '.' || t === a + ':' || t.startsWith(a + '. ') || t.startsWith(a + ': ') || t.startsWith(a + ' (');
};

// mesma junção de linhas do fatiar.mjs (só para o conceito das distinções cujo título não está no texto bruto)
const juntar = (partes) => partes.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '')
  .replace(/-\n(?=[a-zà-ú])/g, '').replace(/([^.:;!?)\]\n])\n(?=[a-zà-ú(])/g, '$1 ').split(/\n+/).map((p) => p.replace(/ {2,}/g, ' ').trim()).filter(Boolean).join('\n\n');
const saida = [];
const problemas = [];
for (const d of dist) {
  const ex = extras[d.nome] || {};
  const L = linhas(d.livro, d.ini, d.fim);
  const usados = new Set();
  const achar1 = (nome, desde) => { for (let i = desde; i < L.length; i++) if (!usados.has(i) && casa(L[i].t, nome)) { usados.add(i); return i; } return -1; };
  // título com rótulo na mesma linha ("Abraçar Anticriação Tormenta", "Magia Traiçoeira Aprimoramento"): o nome passado ao fatiar leva o rótulo
  const rot = {};
  const achar = (nome, desde) => { let i = achar1(nome, desde); if (i >= 0) return i; for (const r of ['Tormenta', 'Aprimoramento']) { i = achar1(nome + ' ' + r, desde); if (i >= 0) { rot[nome] = r; return i; } } return -1; };
  const cab = [];
  const ren = ex.renomear || {};
  d.poderes.forEach((p) => { if (ren[p.nome]) p.nome = ren[p.nome]; });
  const pT = achar(d.nome, 0); cab.push({ k: 'titulo', nome: d.nome, pos: pT });
  const pA = achar('Admissão', pT + 1); cab.push({ k: 'adm', nome: 'Admissão', pos: pA });
  const pMH = achar('Marca da Distinção', pA + 1); cab.push({ k: 'marcaH', nome: 'Marca da Distinção', pos: pMH });
  const pM = achar(d.marca.nome, pMH + 1); cab.push({ k: 'marca', nome: d.marca.nome, pos: pM });
  const pPH = achar('Poderes da distinção', pM + 1); cab.push({ k: 'podH', nome: 'Poderes da distinção', pos: pPH });
  d.poderes.forEach((p, i) => cab.push({ k: 'poder', i, nome: p.nome, pos: achar(p.nome, pPH + 1) }));
  const quadros = [...(d.quadros || []).map((q) => q.titulo), ...(ex.quadros || [])];
  quadros.forEach((q, i) => cab.push({ k: 'quadro', i, nome: q, pos: achar(q, pT + 1) }));
  for (const c of cab) if (c.pos < 0 && !(c.k === 'titulo' && ex.semTitulo)) problemas.push(`${d.nome}: não achei "${c.nome}" (${c.k})`);
  const ord = cab.filter((c) => c.pos >= 0).sort((a, b) => a.pos - b.pos);
  const plano = [{ livro: d.livro, de: d.ini, ate: d.fim, nomes: ord.map((c) => (rot[c.nome] ? c.nome + ' ' + rot[c.nome] : c.nome)) }];
  const arq = path.join(AQUI, '_plano.json');
  fs.writeFileSync(arq, JSON.stringify(plano));
  const r = spawnSync(process.execPath, [path.join(RAIZ, 'ferramentas', 'fatiar.mjs'), '--plano', arq], { encoding: 'utf8', cwd: RAIZ });
  if (r.status !== 0) throw new Error(r.stderr);
  if (r.stderr.trim()) problemas.push(`${d.nome}: fatiar → ${r.stderr.trim()}`);
  const res = JSON.parse(r.stdout);
  if (res.length !== ord.length) problemas.push(`${d.nome}: fatiar devolveu ${res.length} de ${ord.length}`);
  const partes = ord.map((c, j) => ({ k: c.k, i: c.i, nome: c.nome, rotulo: rot[c.nome] || null, pagina: res[j] && res[j].pagina, texto: res[j] ? res[j].texto : '' }));
  // sem título no texto bruto (título em imagem): o conceito vai do começo da página inicial até o primeiro título achado
  if (pT < 0 && ex.semTitulo) partes.unshift({ k: 'titulo', nome: d.nome, pagina: d.ini, texto: juntar(L.slice(0, ord[0].pos).map((l) => l.t)) });
  saida.push({ nome: d.nome, livro: d.livro, ini: d.ini, fim: d.fim, partes });
}
fs.unlinkSync(path.join(AQUI, '_plano.json'));
fs.writeFileSync(path.join(AQUI, 'fatias.json'), JSON.stringify(saida, null, 1));
console.log(`${saida.length} distinções fatiadas.`);
if (problemas.length) console.log('PROBLEMAS:\n' + problemas.join('\n'));
