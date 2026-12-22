// Utilidades do domínio classes-herois (rascunho; não faz parte do app).
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'livros.mjs')).href);
export { paginas };
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[“”"']/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
export const idDe = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Linhas do intervalo (páginas impressas), sem rodapés, sem hifens moles.
export function linhas(livro, de, ate) {
  const out = [];
  for (const p of paginas(livro).filter((p) => p.impressa >= de && p.impressa <= ate)) {
    const n = String(p.impressa);
    for (const bruta of p.texto.split('\n')) {
      const l = bruta.replace(/\u00ad\s?/g, '').replace(/\s+$/, '');
      const t = l.trim();
      if (t.length < 60 && (t === n || t.startsWith(n + ' ') || t.endsWith(' ' + n)) && !/[.:;,]$/.test(t) && t.split(' ').length <= 6) continue;
      out.push({ pagina: p.impressa, t });
    }
  }
  return out;
}

// Junta linhas em parágrafos (mesma regra do fatiar.mjs).
export function juntar(partes) {
  // Linha sem pontuação final continua na seguinte (mesmo com linha vazia no meio: quebra de coluna);
  // hífen no fim + minúscula = palavra partida; ". e" no fim = ícone de habilidade mágica (fecha o parágrafo).
  const out = [];
  let cur = '';
  for (const bruta of partes) {
    const l = String(bruta).replace(/ {2,}/g, ' ').trim();
    if (!l) continue;
    if (!cur) { cur = l; continue; }
    const icone = /[.)!?”]\s?e$/.test(cur);
    if (/\p{Ll}-$/u.test(cur) && /^\p{Ll}/u.test(l)) cur = cur.slice(0, -1) + l;
    else if (!icone && !/[.:;!?)\]”…]$/.test(cur) && !/^[•-]\s/.test(l)) cur += ' ' + l;
    else { out.push(cur); cur = l; }
  }
  if (cur) out.push(cur);
  return out.join('\n\n');
}

const casa = (t, alvo, modo) => {
  const n = norm(t);
  const semB = n.replace(/^• /, '');
  if (modo !== 'corrida' && (n === alvo || n === alvo + '.' || n === alvo + ':')) return 'titulo';
  if (modo !== 'titulo') {
    for (const x of [n, semB]) if (x.startsWith(alvo + '. ') || x.startsWith(alvo + ': ') || (x.startsWith(alvo + ' (') && /^[^)]*\)[.:] /.test(x.slice(alvo.length + 1)))) return 'corrida';
  }
  return null;
};
const bate = (x, padroes) => padroes.some((p) => (typeof p === 'function' ? p(x) : p instanceof RegExp ? p.test(x.t) : norm(x.t) === norm(p) || norm(x.t).startsWith(norm(p))));

// Extrai entradas de L. entradas: [{nome, modo?:'titulo'|'corrida', apos?: texto âncora}]
// O texto vai até o início da próxima entrada (em qualquer ordem) ou de uma "parada"; linhas de "ruido" são puladas.
export function extrair(L, { entradas, paradas = [], ruido = [], ruidoIdx = new Set() }) {
  const inicios = [];
  for (const e of entradas) {
    const alvo = norm(e.nome);
    let de = 0;
    if (e.apos) { const k = L.findIndex((x) => norm(x.t).includes(norm(e.apos))); if (k >= 0) de = k; }
    let achou = -1, tipo = null;
    if (e.inicio) { const k = L.findIndex((x, i) => i >= de && norm(x.t).startsWith(norm(e.inicio))); if (k >= 0) { achou = k; tipo = 'inicio'; } }
    else for (let i = de; i < L.length; i++) { const r = casa(L[i].t, alvo, e.modo); if (r) { achou = i; tipo = r; break; } }
    inicios.push({ e, i: achou, tipo });
  }
  const faltas = inicios.filter((x) => x.i < 0).map((x) => x.e.nome);
  const marcos = new Set(inicios.filter((x) => x.i >= 0).map((x) => x.i));
  const res = [];
  for (const x of inicios) {
    if (x.i < 0) continue;
    const partes = [];
    if (x.tipo === 'inicio') partes.push(L[x.i].t);
    if (x.tipo === 'corrida') {
      let t = L[x.i].t.replace(/^• /, '');
      // corta "Nome." / "Nome:" / "Nome (...)."
      const m = t.match(new RegExp('^.{' + Math.max(0, x.e.nome.length - 2) + ',}?[.:]\\s'));
      partes.push(m ? t.slice(m[0].length) : t);
      if (m) x.cabeca = m[0].trim();
    }
    let j = x.i + 1;
    for (; j < L.length; j++) {
      if (marcos.has(j)) break;
      if (ruidoIdx.has(j) || bate(L[j], ruido)) continue;
      if (bate(L[j], paradas)) break;
      partes.push(L[j].t);
    }
    res.push({ nome: x.e.nome, cabeca: x.cabeca || null, pagina: L[x.i].pagina, texto: juntar(partes), fim: j });
  }
  return { res, faltas };
}

// Separa "Pré-requisito(s): ..." do fim do texto e o ícone "e" de habilidade mágica.
export function limpar(texto) {
  let t = texto.trim();
  let magico = false;
  if (/(\s|\.|\))e$/.test(t) || /\.e$/.test(t)) { t = t.replace(/\s*e$/, '').trim(); magico = true; }
  let pre = null;
  const m = t.match(/\s*Pr[ée]-?\s?requisitos?:\s*([^\n]+?)\s*$/);
  if (m) { pre = m[1].replace(/\.$/, '').trim(); t = t.slice(0, m.index).trim(); }
  if (/(\s|\.)e$/.test(t)) { t = t.replace(/\s*e$/, '').trim(); magico = true; }
  return { texto: t, preRequisito: pre, magico };
}

// Candidatos a título: linhas curtas sem ponto final.
export function titulos(L) {
  return L.map((x, i) => ({ ...x, i })).filter((x) => x.t.length > 2 && x.t.length < 48 && !/[.,;:]$/.test(x.t) && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ•“]/.test(x.t) && x.t.split(' ').length <= 7);
}

// Converte "• item" em lista Markdown e junta itens seguidos com uma quebra só.
export function listas(texto) {
  const ps = texto.split('\n\n').map((p) => p.replace(/^•\s*/, '- '));
  let out = '';
  ps.forEach((p, i) => { out += (i === 0 ? '' : (p.startsWith('- ') && ps[i - 1].startsWith('- ') ? '\n' : '\n\n')) + p; });
  return out;
}
// Tira ícones "e" de habilidade mágica soltos no meio do texto.
export function semIcones(texto) {
  let achou = false;
  const t = texto.replace(/([.)])\s?e(?=\n|$)/g, (m, p) => { achou = true; return p; });
  return { texto: t, achou };
}
// Entrada final: {id, nome, pagina, texto, preRequisito?, magico?}
export function entrada(r, { nome, comPre = true, extra = {} } = {}) {
  const n = nome || r.nome;
  let { texto, preRequisito, magico } = limpar(r.texto);
  const s = semIcones(texto); texto = s.texto; magico = magico || s.achou;
  texto = listas(texto);
  const o = { id: idDe(n), nome: n, pagina: r.pagina, texto };
  if (comPre) o.preRequisito = preRequisito;
  else if (preRequisito) o.texto += ' Pré-requisito' + (/,/.test(preRequisito) ? 's' : '') + ': ' + preRequisito + '.';
  if (magico) o.magico = true;
  return Object.assign(o, extra);
}

// Remendos: troca o texto de uma linha (livro já filtrado). r: [{pagina, de, para}] (de = texto exato da linha ou RegExp)
export function remendar(L, remendos) {
  for (const r of remendos) {
    const k = L.findIndex((x) => x.pagina === r.pagina && (r.de instanceof RegExp ? r.de.test(x.t) : x.t === r.de));
    if (k < 0) throw new Error('remendo não achado: p. ' + r.pagina + ' ' + r.de);
    L[k] = { ...L[k], t: typeof r.para === 'function' ? r.para(L[k].t) : r.para };
  }
  return L;
}

// Tabelas de progressão "Tabela 1-N: O X": devolve {tabelas: {titulo: [{nivel, habilidades}]}, idx: Set de linhas da tabela}
const soNiveis = (t) => /^(Nível)?(\s*\d{1,2}º)*\s*$/.test(t) && t.length > 0;
export function tabelas(L, filtro = /^Tabela 1-\d+: O /) {
  const out = {}; const idx = new Set();
  L.forEach((x, k) => {
    if (!filtro.test(x.t)) return;
    idx.add(k);
    let b = k - 1;
    while (b >= 0 && (L[b].t === '' || soNiveis(L[b].t))) { if (soNiveis(L[b].t)) idx.add(b); b--; }
    const coletadas = [];
    let f = k + 1, blob = false;
    for (; f < L.length; f++) {
      const t = L[f].t;
      if (t === '') continue;
      if (/^Nível\b/.test(t) || /^Habilidades de Classe/.test(t) || /^\d{1,2}º /.test(t) || (coletadas.length && /^Habilidades de Classe$/.test(L[f - 1].t))) {
        idx.add(f); coletadas.push(t);
        if (/^Habilidades de Classe .+/.test(t) && !/1º/.test(t)) { blob = true; break; }
        if (/(^|\s)20º /.test(t)) break;
        continue;
      }
      // primeira linha depois de "Habilidades de Classe" sozinha (forma B)
      const ant = L.slice(0, f).reverse().find((y) => y.t !== '');
      if (ant && ant.t === 'Habilidades de Classe') { idx.add(f); coletadas.push(t); continue; }
      break;
    }
    let txt = coletadas.join(' ').replace(/^Nível\s*/, '').replace(/\bNível\b/g, '').replace(/Habilidades de Classe/g, '').replace(/\s+/g, ' ').trim();
    let linhasT;
    if (blob) {
      linhasT = txt.split(/(?<=[a-zà-ú0-9)])\s+(?=[A-ZÁÉÍÓÚ])/).map((h, i) => ({ nivel: i + 1, habilidades: h.trim() }));
    } else {
      if (!/^1º/.test(txt)) txt = '1º ' + txt;
      const partes = txt.split(/(?:^|\s)(\d{1,2})º\s+/).slice(1);
      linhasT = [];
      for (let i = 0; i < partes.length; i += 2) linhasT.push({ nivel: +partes[i], habilidades: partes[i + 1].trim() });
    }
    out[x.t] = linhasT;
  });
  return { tabelas: out, idx };
}
