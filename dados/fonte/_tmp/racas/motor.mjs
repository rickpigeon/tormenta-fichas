// Motor de recorte das raças: junta páginas do texto bruto, corta por marcadores em ordem
// e limpa os parágrafos. Usado por extrair.mjs (rascunho do domínio racas).
import os from 'node:os';
import path from 'node:path';

const SKILL = process.env.T20_SKILL || path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);

export const kebab = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Linhas de um intervalo de páginas impressas, sem rodapés/cabeçalhos numerados e sem linhas vazias.
// semCabecalho: descarta a primeira linha não vazia de cada página (cabeçalho corrido do Ameaças).
export function linhas(livro, de, ate, semCabecalho) {
  const out = [];
  for (const p of paginas(livro).filter((p) => p.impressa >= de && p.impressa <= ate)) {
    const n = String(p.impressa);
    let primeira = true;
    for (const bruta of p.texto.split('\n')) {
      const t = bruta.replace(/\u00ad/g, '').replace(/\s+$/, '').trim();
      if (!t) continue;
      if (semCabecalho && primeira) { primeira = false; continue; }
      primeira = false;
      if (t.length < 60 && (t === n || t.startsWith(n + ' ') || t.endsWith(' ' + n)) && !/[.:;,]$/.test(t) && t.split(' ').length <= 6) continue;
      if (t === 'e') continue; // ícone de magia solto
      out.push({ pagina: p.impressa, livro, t });
    }
  }
  return out;
}

const CLITICOS = /^(se|lhe|lhes|lo|la|los|las|nos|me|te)(?![a-zà-ú])/;
const fimFrase = (s) => /[.!?:…][”"’)]*$/.test(s) && !/\b(p|ex|pág)\.$/.test(s);
const inicioBloco = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇÀ0-9“"—–+(…\[]/;

// Limpa um trecho bruto em parágrafos (\n\n) e listas ("- ", itens separados por \n).
export function limpar(raw) {
  const ls = String(raw).replace(/\u00ad/g, '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l && l !== 'e');
  const blocos = [];
  let cur = '';
  const fecha = () => { if (cur) blocos.push(cur); cur = ''; };
  for (const l of ls) {
    const bullet = /^•/.test(l);
    const item = bullet ? '- ' + l.replace(/^•\s*/, '') : l;
    if (!cur) { cur = item; continue; }
    if (bullet || /^—/.test(cur)) { fecha(); cur = item; continue; }
    if (fimFrase(cur) && inicioBloco.test(l)) { fecha(); cur = item; continue; }
    if (/[A-Za-zÀ-ú]-$/.test(cur) && /^[a-zà-ú]/.test(l)) {
      cur = CLITICOS.test(l) ? cur + l : cur.slice(0, -1) + l;
      continue;
    }
    cur += ' ' + l;
  }
  fecha();
  const limpos = blocos.map((b) => b.replace(/([.!?)”:])\s+e$/, '$1').replace(/ {2,}/g, ' ').trim()).filter(Boolean);
  let txt = '';
  limpos.forEach((b, i) => {
    if (i) txt += b.startsWith('- ') && limpos[i - 1].startsWith('- ') ? '\n' : '\n\n';
    txt += b;
  });
  return txt;
}

// Monta o texto de uma lista de segmentos [{livro, de, ate, semCabecalho}] com o mapa índice → página.
export function montar(segs) {
  let texto = '';
  const mapa = []; // [início, livro, página]
  for (const s of segs) {
    for (const l of linhas(s.livro, s.de, s.ate, s.semCabecalho ?? s.livro === 'ameacas')) {
      mapa.push([texto.length, l.livro, l.pagina]);
      texto += l.t + '\n';
    }
  }
  return { texto, mapa };
}

export function paginaEm(mapa, idx) {
  let r = mapa[0];
  for (const m of mapa) { if (m[0] <= idx) r = m; else break; }
  return { livro: r[1], pagina: r[2] };
}

// Aplica remoções e trocas mantendo o mapa coerente o bastante (só encurta; o mapa é recalculado por busca de linha).
export function editar(texto, remover = [], trocas = []) {
  let t = texto;
  for (const r of remover) {
    if (r instanceof RegExp) { if (!r.test(t)) throw new Error('remover não achou ' + r); t = t.replace(r, ''); continue; }
    if (!t.includes(r)) throw new Error('remover não achou: ' + JSON.stringify(r.slice(0, 80)));
    t = t.split(r).join('');
  }
  for (const [a, b] of trocas) {
    if (a instanceof RegExp) { if (!a.test(t)) throw new Error('troca não achou ' + a); t = t.replace(a, b); continue; }
    if (!t.includes(a)) throw new Error('troca não achou: ' + JSON.stringify(a.slice(0, 80)));
    t = t.split(a).join(b);
  }
  return t;
}

// Corta o texto por marcadores em ordem. cortes: [{t, m, nome?, inc?, ...}] (t: desc atr hab poder lon dev anexo cont x)
export function cortar(texto, cortes, onde) {
  let pos = 0;
  const achados = cortes.map((c) => {
    const i = texto.indexOf(c.m, pos);
    if (i < 0) throw new Error(`${onde}: marcador não achado depois de ${pos}: ${JSON.stringify(c.m)}`);
    pos = i + c.m.length;
    return { ...c, i };
  });
  return achados.map((c, k) => {
    const ini = c.inc ? c.i : c.i + c.m.length;
    const fim = k + 1 < achados.length ? achados[k + 1].i : texto.length;
    return { ...c, raw: texto.slice(ini, fim) };
  });
}

// Divide um trecho bruto em sub-habilidades nomeadas (negrito), na ordem.
export function comSubs(raw, subs) {
  let pos = 0;
  const idx = subs.map((s) => {
    const m = typeof s === 'string' ? s + '.' : s.m;
    const i = raw.indexOf(m, pos);
    if (i < 0) throw new Error('sub não achada: ' + m);
    pos = i + m.length;
    return { nome: typeof s === 'string' ? s : s.nome, m, i };
  });
  const partes = [];
  const antes = raw.slice(0, idx.length ? idx[0].i : raw.length);
  if (limpar(antes)) partes.push(limpar(antes));
  idx.forEach((s, k) => {
    const fim = k + 1 < idx.length ? idx[k + 1].i : raw.length;
    const corpo = limpar(raw.slice(s.i + s.m.length, fim));
    partes.push(`**${s.nome}.** ${corpo}`);
  });
  return partes.join('\n\n');
}
