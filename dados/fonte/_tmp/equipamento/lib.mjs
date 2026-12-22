// Ajudantes do rascunho do domínio "equipamento": recorta com ferramentas/fatiar.mjs e limpa o texto.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
export const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

// Recorta um plano [{livro, de, ate, nomes, fim}] e devolve [{nome, livro, pagina, texto}].
let n = 0;
export function fatiar(planos) {
  const arq = path.join(AQUI, `_plano${n++}.json`);
  fs.writeFileSync(arq, JSON.stringify(planos));
  const saida = execFileSync('node', [path.join(RAIZ, 'ferramentas', 'fatiar.mjs'), '--plano', arq], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
  fs.unlinkSync(arq);
  return JSON.parse(saida);
}
// versão que também devolve os não achados (stderr)
export function fatiarComFaltas(planos) {
  const arq = path.join(AQUI, `_plano${n++}.json`);
  fs.writeFileSync(arq, JSON.stringify(planos));
  let out = '', err = '';
  try {
    const r = execFileSync('node', [path.join(RAIZ, 'ferramentas', 'fatiar.mjs'), '--plano', arq], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
    out = r;
  } catch (e) { out = e.stdout; err = e.stderr; }
  fs.unlinkSync(arq);
  return { res: JSON.parse(out), err };
}

const TERMINAL = /[.!?:;)”"»…]$/;
// Parágrafos de quadros laterais e legendas que vazam para dentro das entradas (por prefixo).
export const REMOVER = [];
export function limpar(texto, { remover = [], manter = false, global = true } = {}) {
  let ps = texto.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  const rem = [...(global ? REMOVER : []), ...remover];
  ps = ps.filter((p) => !rem.some((r) => p.startsWith(r)));
  // legendas de ilustração, cabeçalhos de tabela e números soltos
  // (não é legenda se a frase continua no parágrafo seguinte e o anterior terminou)
  const legenda = (p, i) => p.length < 70 && !TERMINAL.test(p) && !/^[a-zà-ú(–]/.test(p) && !/^- /.test(p) && !/^\|/.test(p)
    && !(/^[a-zà-ú]/.test(ps[i + 1] || '') && (i === 0 || TERMINAL.test(ps[i - 1])));
  if (!manter) ps = ps.filter((p, i) => !legenda(p, i));
  // frases partidas por quebra de coluna/página
  for (let i = 0; i < ps.length - 1; i++) {
    if (!TERMINAL.test(ps[i]) && /^[a-zà-ú(0-9–+]/.test(ps[i + 1])) {
      ps[i] = /[a-zà-ú]-$/.test(ps[i]) ? ps[i].slice(0, -1) + ps[i + 1] : ps[i] + ' ' + ps[i + 1];
      ps.splice(i + 1, 1); i--;
    }
  }
  return ps.join('\n\n').replace(/([a-zà-ú)])\.([A-ZÀ-Ú][a-zà-ú])/g, '$1. $2').replace(/\u00ad/g, '').replace(/Recarr­egar/g, 'Recarregar');
}

// Marca problemas prováveis no texto já limpo.
export function suspeitas(t) {
  const s = [];
  for (const p of t.split('\n\n')) {
    if (!TERMINAL.test(p) && !/^- /.test(p)) s.push('sem pontuação final: …' + p.slice(-50));
    if (/^[a-zà-ú]/.test(p)) s.push('começa minúscula: ' + p.slice(0, 50));
    if (/Tabela \d|Capítulo|T\$ \d+\s*$/.test(p)) s.push('tabela/cabeçalho: ' + p.slice(0, 60));
  }
  return s;
}
