// Parser das fatias de magia (saída do ferramentas/fatiar.mjs) para o formato da coleção `magias`.
// Exporta parseMagia(fatia, {nome, fonte}) e juntarParagrafos(texto).

export const idDe = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ESCOLAS = {
  abjuracao: 'abjuracao', adivinhacao: 'adivinhacao', convocacao: 'convocacao', encantamento: 'encantamento',
  evocacao: 'evocacao', ilusao: 'ilusao', necromancia: 'necromancia', transmutacao: 'transmutacao',
  conjuracao: 'convocacao', // Heróis p. 252 (Assobio Perigoso) traz "Conjuração", escola que não existe em T20
};

// Junta parágrafos quebrados por coluna/página: o anterior não termina em pontuação e o seguinte começa minúsculo.
export function juntarParagrafos(texto) {
  const P = texto.split(/\n\n+/);
  const out = [];
  for (const p of P) {
    const ant = out[out.length - 1];
    // também junta quando o seguinte começa maiúsculo (nome próprio, "Vontade; se passar..."), se o anterior é um
    // parágrafo longo sem ponto e o seguinte não é rótulo ("Carniçal: ...", "Componente material: ..."), aprimoramento ou item
    const corrido = ant != null && ant.length >= 60 && /^[A-ZÀ-Ú]/.test(p) && !/^([A-ZÀ-Ú][^.:;]{0,40}[:.](\s|$)|\+|Truque|- |•|“)/.test(p);
    if (ant != null && !/[.!?:)”»"]$/.test(ant) && (/^[a-zà-ú(“"]/.test(p) || corrido)) {
      if (/[a-zà-ú]-$/.test(ant) && /^[a-zà-ú]/.test(p)) out[out.length - 1] = ant.slice(0, -1) + p;
      else out[out.length - 1] = ant + ' ' + p;
    } else out.push(p);
  }
  return out.map((p) => p.replace(/^•\s*/, '- ').replace(/ {2,}/g, ' ').trim()).filter(Boolean);
}

// Itens de lista ("- ") seguidos viram um bloco só (separados por \n).
export function unirListas(P) {
  const out = [];
  for (const p of P) { const ant = out[out.length - 1]; if (ant != null && /^- /.test(p) && /(^|\n)- [^\n]*$/.test(ant) && /^- /.test(ant)) out[out.length - 1] = ant + '\n' + p; else out.push(p); }
  return out;
}

const ROT = '(?:Execução|Alcance|Alvo ou Área|Área ou Alvo|Alvos|Alvo|Área|Efeito|Duração|Resistência)';
const RE_SPLIT = new RegExp(`(?:^|;\\s*|\\.\\s+)(?=${ROT}\\s*:)`);
const RE_CAMPO = new RegExp(`^(${ROT})\\s*:\\s*([\\s\\S]*)$`);
const RE_APR = /^(\+\s?\d+\s?PM|Truque)\s*(\(([^)]*)\))?\s*:\s*/;

export function parseCampos(linha) {
  const c = { execucao: null, alcance: null, alvo: null, area: null, efeito: null, duracao: null, resistencia: null };
  const extra = {};
  for (const parte of linha.split(RE_SPLIT)) {
    const m = parte.trim().match(RE_CAMPO);
    if (!m) { if (parte.trim()) extra.sobra = (extra.sobra ? extra.sobra + ' ' : '') + parte.trim(); continue; }
    const v = m[2].trim().replace(/[;.]$/, '').trim();
    const rot = m[1];
    if (rot === 'Execução') c.execucao = v;
    else if (rot === 'Alcance') c.alcance = v;
    else if (rot === 'Alvo' || rot === 'Alvos') { c.alvo = v; if (rot === 'Alvos') extra.rotuloAlvo = 'Alvos'; }
    else if (rot === 'Área') c.area = v;
    else if (rot === 'Efeito') c.efeito = v;
    else if (rot === 'Duração') c.duracao = v;
    else if (rot === 'Resistência') c.resistencia = v;
    else { c.alvo = v; extra.rotuloAlvo = rot; } // "Alvo ou Área" / "Área ou Alvo": guardado em alvo, com o rótulo do livro
  }
  return { c, extra };
}

export function parseAprimoramento(p) {
  const m = p.match(RE_APR);
  if (!m) return null;
  const custo = m[1] === 'Truque' ? 'Truque' : m[1].replace(/\+\s?(\d+)\s?PM/, '+$1 PM');
  const resto = p.slice(m[0].length).trim();
  const a = { custo, texto: (m[2] ? `(${m[3]}) ` : '') + resto };
  if (m[3]) a.restricao = m[3];
  const r = resto.match(/Requer (\d)\s*[º°o]?\s*círculo/i);
  if (r) a.requerCirculo = +r[1];
  return a;
}

// fatia = {nome, livro, pagina, texto}; meta = {nome, fonte}
export function parseMagia(fatia, meta, avisos = []) {
  const P = juntarParagrafos(fatia.texto);
  const cab = P[0].match(/^(arcana|divina|universal)\s*(\d)\s*\(([^)]+)\)$/i);
  if (!cab) avisos.push(`${meta.nome}: cabeçalho estranho "${P[0]}"`);
  const escolaN = cab && idDe(cab[3]);
  const escola = cab && ESCOLAS[escolaN];
  if (cab && !escola) avisos.push(`${meta.nome}: escola desconhecida "${cab[3]}"`);
  if (cab && escolaN === 'conjuracao') avisos.push(`${meta.nome}: escola "Conjuração" no livro → convocacao`);
  let i = 1;
  let linhaCampos = P[1] || '';
  while (P[i + 1] && new RegExp(`^${ROT}\\s*:`).test(P[i + 1])) { linhaCampos += '; ' + P[i + 1]; i++; }
  if (!/^Execução/.test(linhaCampos)) avisos.push(`${meta.nome}: linha de campos estranha "${linhaCampos.slice(0, 60)}"`);
  const { c, extra } = parseCampos(linhaCampos);
  if (extra.sobra) avisos.push(`${meta.nome}: sobra nos campos "${extra.sobra}"`);
  const desc = [], aprs = [], depois = [];
  for (const p of P.slice(i + 1)) {
    const a = parseAprimoramento(p);
    if (a) { aprs.push(a); continue; }
    if (aprs.length) depois.push(p); else desc.push(p);
  }
  if (depois.length) avisos.push(`${meta.nome}: ${depois.length} parágrafo(s) depois dos aprimoramentos foram para a descrição: ${depois.map((d) => d.slice(0, 40)).join(' | ')}`);
  const descricao = unirListas([...desc, ...depois]).join('\n\n');
  if (!descricao) avisos.push(`${meta.nome}: sem descrição`);
  const r = {
    id: idDe(meta.nome), nome: meta.nome, fonte: meta.fonte, pagina: fatia.pagina,
    tipo: cab ? cab[1].toLowerCase() : null, circulo: cab ? +cab[2] : null, escola,
    ...c, descricao, aprimoramentos: aprs,
  };
  if (extra.rotuloAlvo) r.rotuloAlvo = extra.rotuloAlvo;
  return r;
}
