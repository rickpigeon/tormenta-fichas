// Monta dados/fonte/magias.texto.json a partir das fatias (ferramentas/fatiar.mjs) e do texto bruto da skill.
// Rode na pasta do projeto: node dados/fonte/_tmp/magias/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { parseMagia, juntarParagrafos, idDe, parseAprimoramento, unirListas } from './parse.mjs';

const AQUI = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(new URL('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/')).href);
const ler = (f) => JSON.parse(fs.readFileSync(path.join(AQUI, f), 'utf8'));
const avisos = [];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Correções de extração (não de regra): ligaduras, hífens moles que viraram espaço.
const limpar = (s) => s.replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff').replace(/autoc onfiança/g, 'autoconfiança').replace(/LinWu/g, 'Lin-Wu');

// Nomes canônicos (capitalização) pelo índice da skill.
const indice = fs.readFileSync(path.join(SKILL, 'references', 'indice.tsv'), 'utf8').split('\n')
  .map((l) => l.split('\t')).filter((c) => c[1] === 'magia');
const canon = new Map(indice.map((c) => [norm(c[0]), c[0]]));
const nomeCanon = (n) => canon.get(norm(n)) || n;

// Linhas do texto bruto de uma página impressa.
const linhasPag = (livro, pag) => paginas(livro).find((p) => p.impressa === pag).texto.split('\n').map((s) => s.replace(/\u00ad/g, '').trim());
function linha(livro, pag, prefixo) {
  const ls = linhasPag(livro, pag).filter((l) => l.startsWith(prefixo));
  if (ls.length !== 1) throw new Error(`linha "${prefixo}" em ${livro} p. ${pag}: ${ls.length} ocorrências`);
  return ls[0];
}

const magias = [];
function addFatias(fatias, fonte, cabs) {
  const porNome = new Map(cabs.map((c) => [norm(c.nome), c]));
  for (const f of fatias) {
    const nome = nomeCanon(f.nome);
    const m = parseMagia({ ...f, texto: limpar(f.texto) }, { nome, fonte }, avisos);
    const c = porNome.get(norm(f.nome));
    if (c && (c.circulo !== m.circulo || norm(c.tipo) !== m.tipo)) avisos.push(`${nome}: cabeçalho × parse divergem`);
    magias.push(m);
  }
}

// ---------- LB ----------
{
  const fat = ler('fatias-lb.json');
  addFatias(fat, 'lb', ler('cab-lb.json'));
}
// ---------- Heróis e Deuses ----------
{
  const fat = ler('fatias-outros.json');
  const pd = fat.find((f) => f.nome === 'Punição do Profano');
  const ini = pd.texto.indexOf('“Mas é outro deus!”');
  const fimMarca = 'levemente desapontada...';
  const fim = pd.texto.indexOf(fimMarca) + fimMarca.length;
  if (ini < 0 || fim < fimMarca.length) throw new Error('quadro "Mas é outro deus!" não achado');
  global.quadroOutroDeus = pd.texto.slice(ini, fim);
  pd.texto = pd.texto.slice(0, ini).replace(/\n+$/, '') + '\n\n' + pd.texto.slice(fim).replace(/^\n+/, '');
  addFatias(fat.filter((f) => f.livro === 'herois'), 'herois', ler('cab-herois.json'));
  addFatias(fat.filter((f) => f.livro === 'deuses'), 'deuses', ler('cab-deuses.json'));
}
// ---------- Ameaças (p. 404 tem as três colunas embaralhadas no texto bruto: remontado pela página renderizada) ----------
{
  const L = (pag, pre) => linha('ameacas', pag, pre);
  const P = (...ps) => ps.join('\n\n');
  const fat = [
    { nome: 'Açoite Flamejante', pagina: 404, texto: P(
      L(404, 'Arcana 1 (convocação)'),
      L(404, 'Execução: padrão; Alcance: pessoal; Efeito: açoite') + ' ' + L(404, 'em sua mão (veja texto)'),
      L(404, 'Um açoite de fogo surge'),
      L(404, '+2 PM: muda a execução para movimento'), L(404, '+2 PM: muda o dano para 4d6'), L(404, '+5 PM: muda o dano para 6d6')) },
    { nome: 'Dardo Gélido', pagina: 404, texto: P(
      'Arcana 1 (Evocação)',
      L(404, 'Execução: padrão; Alcance: curto; Alvo: 1 criatura; Duração: instantânea; Resistência: Fortitude parcial'),
      L(404, 'Você dispara um dardo de gelo'),
      '+1 PM: aumenta o dano em +1d6.',
      L(404, '+1 PM: aumenta o número de alvos Você dispara um jato').replace(/ Você dispara um jato, que causa 2d6$/, '') + ' ' + L(404, 'em +1 (total de alvos limitado')) },
    { nome: 'Invocar Fagulha Elemental', pagina: 404, texto: P(
      L(404, 'Arcana 2 (Convocação)'),
      L(404, 'Execução: completa; Alcance: curto; Efeito: familiar elemental'),
      L(404, 'Você transforma uma porção'),
      L(404, '+1 PM: além do normal, o elemen').replace(/-$/, '') + L(404, 'tal fornece redução 10'),
      L(404, '+2 PM: em vez do normal, o elemental recebe')) },
    { nome: 'Jato Corrosivo', pagina: 404, texto: P(
      'Arcana 1 (Evocação)',
      L(404, 'Execução: padrão; Alcance: pessoal; Área: linha de 9m'),
      'Você dispara um jato, que causa 2d6 ' + L(404, 'pontos de dano de ácido às criaturas na área'),
      '+1 PM: aumenta o dano em +1d6.',
      L(404, '+1 PM: muda a resistência para Reflexos parcial. Se passar, a criatura reduz o dano à metade; se falhar, fica vulnerável')) },
    { nome: 'Katana Celestial', pagina: 404, texto: P(
      L(404, 'Divina 5 (Evocação)'),
      L(404, 'Execução: padrão; Alcance: pessoal; Área: linha de 60m'),
      L(404, 'Um golpe vindo dos céus'),
      L(404, '+3 PM: aumenta o dano em +2d8'), L(404, '+6 PM: muda a área para uma linha de 120m')) },
    { nome: 'Momento de Tormenta', pagina: 404, texto: P(
      L(404, 'Universal 2 (Convocação)'),
      L(404, 'Execução: completa; Alcance: pessoal; Área: cubo de 30m'),
      L(405, 'Uma nuvem rubra surge'),
      '- ' + L(405, 'Chuva ácida.'), '- ' + L(405, 'Neblina venenosa.'), '- ' + L(405, 'Raios escarlates.'), '- ' + L(405, 'Pesadelos reais.'),
      L(405, 'Esta magia só pode ser aprendida') + ' ' + L(405, 'qualquer outro ponto do Reinado'),
      L(405, '+3 PM: aumenta o dano em +1 dado'), L(405, '+5 PM: além do normal, criaturas na área ficam alquebradas'), L(405, '+5 PM (Apenas Devotos de Aharadak)')) },
    { nome: 'Transformação em Dragão', pagina: 405, texto: P(
      L(405, 'Arcana 4 (Transmutação)'),
      L(405, 'Execução: completa; Alcance: pessoal; Alvo: você; Duração: sustentada.'),
      L(405, 'Esta magia invoca o poder de um dragão') + ' ' + L(405, 'rodada, você pode gastar uma ação padrão para exalar'),
      L(405, '+2 PM: aumenta o dano do sopro'), L(405, '+2 PM: aumenta o bônus na Defesa em +1.'), L(405, '+6 PM: além do normal, asas de couro'),
      L(405, '+3 PM: você recebe uma arma natural de mordida'), L(405, '+3 PM: o bônus em atributos se torna +4.')) },
  ];
  for (const f of fat) {
    const m = parseMagia({ ...f, livro: 'ameacas', texto: limpar(f.texto) }, { nome: f.nome, fonte: 'ameacas' }, avisos);
    magias.push(m);
  }
  // Conjurar Mortos-Vivos: novos aprimoramentos (Ameaças p. 405)
  const cmv = magias.find((m) => m.id === 'conjurar-mortos-vivos');
  const apr = (t) => ({ ...parseAprimoramento(t), fonte: 'ameacas', pagina: 405 });
  const novos = [
    apr(L(405, '+2 PM (Apenas Arcanos): em vez de esqueletos, conjura soterrados')),
    apr(L(405, '+3 PM: em vez de esqueletos, conjura fúrias de Tauron')),
    apr(L(405, '+3 PM (Apenas Devotos de Arsenal)')),
    apr(L(405, '+3 PM (Apenas Devotos de Sszzaas)')),
  ];
  cmv.aprimoramentos.push(...novos);
  cmv.adendos = [{ fonte: 'ameacas', pagina: 405, titulo: 'Conjurar Mortos-vivos: Novos Aprimoramentos', texto: P(
    L(405, 'A critério do mestre, a magia Conjurar Mortos-vivos'),
    L(405, 'Soterrado: como esqueletos'),
    L(405, 'Fúria de Tauron: como esqueletos') + ' ' + L(405, 'desprevenidas por 1 rodada e em chamas'),
    L(405, 'Guerreiro Perpétuo: como esqueletos'),
    L(405, 'Zumbi Peçonha: como esqueletos')) }];
  // Conjurar Monstro: kobolds (Ameaças p. 181, quadro "Conjurando Kobolds")
  const cm = magias.find((m) => m.id === 'conjurar-monstro');
  cm.aprimoramentos.push(
    { ...parseAprimoramento(linha('ameacas', 181, '+1 PM: em vez de um monstro, você invoca 4 kobolds')), fonte: 'ameacas', pagina: 181 },
    { ...parseAprimoramento(linha('ameacas', 181, '+3 PM: como acima, mas cada kobold')), fonte: 'ameacas', pagina: 181 });
  cm.adendos = [{ fonte: 'ameacas', pagina: 181, titulo: 'Conjurando Kobolds (Por que…?!?)', texto: linha('ameacas', 181, 'Personagens realmente desesperados podem conjurar kobolds') }];
}

// ---------- ajustes de formatação revisados à mão ----------
{
  const ao = magias.find((m) => m.id === 'animar-objetos');
  ao.descricao = ao.descricao.replace('\n\nEstatísticas de objetos animados\n\n', '\n\n**Estatísticas de objetos animados**\n\n')
    .replace(/\n\n(Minúsculo|Pequeno|Médio|Grande|Enorme): /g, '\n- $1: ').replace('**\n- Minúsculo', '**\n\n- Minúsculo');
}

// ---------- listas (Tabelas do Cap. 4, LB pp. 174–177) ----------
const porId = new Map(magias.map((m) => [m.id, m]));
const porNorm = new Map(magias.filter((m) => m.fonte === 'lb').map((m) => [norm(m.nome), m]));
function lerLista(pagIni, pagFim) {
  let txt = '';
  for (let p = pagIni; p <= pagFim; p++) txt += '\n' + linhasPag('lb', p).join('\n');
  const partes = txt.split(/\n([1-5])º Círculo\n/);
  const res = {};
  const nomesLB = [...porNorm.values()].map((m) => m.nome).sort((a, b) => b.length - a.length);
  for (let i = 1; i < partes.length; i += 2) {
    const c = +partes[i];
    const corpo = partes[i + 1];
    const achados = [];
    for (const n of nomesLB) {
      // sensível a maiúsculas: "comando.", "escuridão.", "luz." aparecem minúsculos dentro dos resumos das listas
      const re = new RegExp(`(^|[.\\s])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\. `, 'g');
      for (const m of corpo.matchAll(re)) achados.push({ pos: m.index + m[1].length, id: porNorm.get(norm(n)).id, len: n.length });
    }
    achados.sort((a, b) => a.pos - b.pos || b.len - a.len);
    const ids = []; let fimAnt = -1; const val = [];
    for (const a of achados) { if (a.pos < fimAnt) continue; ids.push(a.id); val.push(a); fimAnt = a.pos + a.len; }
    // resumo de uma linha do livro: do fim do "Nome. " até o próximo nome ou o fim da linha
    val.forEach((a, k) => {
      const ini = a.pos + a.len + 2;
      let fim = k + 1 < val.length ? val[k + 1].pos : corpo.length;
      const nl = corpo.indexOf('\n', ini); if (nl >= 0 && nl < fim) fim = nl;
      (resumos[a.id] = resumos[a.id] || {})[tipoDaLista] = corpo.slice(ini, fim).trim();
    });
    res[c] = ids;
  }
  return res;
}
const resumos = {};
let tipoDaLista = 'arcana';
const listaArc = lerLista(174, 175);
tipoDaLista = 'divina';
const listaDiv = lerLista(176, 177);
const listas = { arcana: listaArc, divina: listaDiv };
const resumosDiferentes = [];
for (const m of magias) {
  const r = resumos[m.id];
  m.resumo = r ? (r.arcana || r.divina) : null;
  if (r && r.arcana && r.divina && r.arcana !== r.divina) m.resumoDivina = r.divina;
  if (r && r.arcana && r.divina && r.arcana !== r.divina) resumosDiferentes.push(`${m.nome}: arcana "${r.arcana}" × divina "${r.divina}"`);
}
const contLB = { arcana: Object.values(listas.arcana).flat().length, divina: Object.values(listas.divina).flat().length };
// Conferência lista × cabeçalho (vale o cabeçalho).
const divergencias = [];
for (const [tipoLista, porC] of Object.entries(listas)) for (const [c, ids] of Object.entries(porC)) for (const id of ids) {
  const m = porId.get(id);
  if (m.circulo !== +c) divergencias.push(`${m.nome}: lista ${tipoLista} ${c}º círculo × cabeçalho ${m.circulo}º`);
  if (m.tipo !== tipoLista && m.tipo !== 'universal') divergencias.push(`${m.nome}: na lista ${tipoLista}, cabeçalho ${m.tipo}`);
}
for (const m of magias.filter((m) => m.fonte === 'lb')) {
  for (const t of ['arcana', 'divina']) {
    const deve = m.tipo === t || m.tipo === 'universal';
    const esta = Object.values(listas[t]).flat().includes(m.id);
    if (deve && !esta) divergencias.push(`${m.nome} (${m.tipo} ${m.circulo}): falta na lista ${t}`);
    if (!deve && esta) divergencias.push(`${m.nome} (${m.tipo}): aparece na lista ${t}`);
  }
}
// Suplementos entram nas listas pelo cabeçalho (tipo e círculo), na ordem do livro.
for (const m of magias.filter((m) => m.fonte !== 'lb')) {
  for (const t of ['arcana', 'divina']) if (m.tipo === t || m.tipo === 'universal') (listas[t][m.circulo] = listas[t][m.circulo] || []).push(m.id);
}
for (const t of ['arcana', 'divina']) for (const c of Object.keys(listas[t])) {
  const vistos = new Set(); for (const id of listas[t][c]) { if (vistos.has(id)) divergencias.push(`id repetido na lista ${t} ${c}: ${id}`); vistos.add(id); }
}

// ---------- regras gerais de magia ----------
const regrasMagia = [];
{
  const fat = ler('fatias-regras.json');
  const tira = (t, ...frases) => frases.reduce((s, f) => s.replace('\n\n' + f, '').replace(f + '\n\n', '').replace(f, ''), t);
  const tabela = '**Tabela 4-1: Custo de Magias**\n\n| Círculo | Custo |\n|---|---|\n| 1º | 1 PM |\n| 2º | 3 PM |\n| 3º | 6 PM |\n| 4º | 10 PM |\n| 5º | 15 PM |';
  for (const f of fat) {
    if (f.nome === 'Características de magias') continue;
    let t = limpar(f.texto);
    t = tira(t, 'Mago de batalha de Wynlla. Magia pode ser a arma suprema', 'Uma magia será tão poderosa quanto seu conjurador', 'Os símbolos das oito escolas de magia');
    t = t.replace(/Tabela 4-1: Custo de Magias\n\nCírculo\n\nCusto\n\n1º\n\n1 PM\n\n2º\n\n3 PM\n\n3º\n\n6 PM\n\n4º\n\n10 PM\n\n5º\n\n15 PM/, tabela);
    t = unirListas(juntarParagrafos(t)).join('\n\n');
    const pagina = f.nome === 'Aprimoramentos' ? 171 : f.pagina;
    regrasMagia.push({ id: idDe(f.nome), nome: f.nome, fonte: 'lb', pagina, texto: t });
  }
  // Armaduras e Magia Arcana está dentro de "Lançando Magias" (p. 170–171); também como entrada própria, p. 171.
  const lm = regrasMagia.find((r) => r.id === 'lancando-magias');
  const arm = lm.texto.split('\n\n').find((p) => p.startsWith('Armaduras e Magia Arcana.'));
  regrasMagia.push({ id: 'armaduras-e-magia-arcana', nome: 'Armaduras e Magia Arcana', fonte: 'lb', pagina: 171, texto: arm });
  // Regras gerais de habilidades citadas pelo capítulo (pp. 224–227).
  const pagDe = (livro, pre, de, ate) => { for (let p = de; p <= ate; p++) if (linhasPag(livro, p).some((l) => l.startsWith(pre))) return p; throw new Error('não achei ' + pre); };
  const L = (pre) => { const p = pagDe('lb', pre, 224, 227); return { p, t: linha('lb', p, pre) }; };
  const cpm1 = L('A descrição da habilidade determina se são necessários PM'), cpm2 = L('Para habilidades com custo variável, o máximo de PM');
  regrasMagia.push({ id: 'limite-de-pm', nome: 'Custo de Pontos de Mana (limite de PM)', fonte: 'lb', pagina: cpm1.p, texto: cpm1.t + '\n\n' + cpm2.t });
  const red = L('Reduções de Custo.');
  regrasMagia.push({ id: 'reducoes-de-custo', nome: 'Reduções de Custo', fonte: 'lb', pagina: red.p, texto: red.t });
  const dur = ['A duração indica por quanto tempo a habilidade mantém', 'Instantânea. O efeito da habilidade', 'Cena. A habilidade dura uma cena', 'Sustentada. A habilidade precisa', 'Definida. A duração pode', 'Permanente. A habilidade fica ativa', 'Duração e Áreas.', 'Descarregar. Algumas habilidades', 'Encerrando suas habilidades.', 'Morte e Duração.'].map(L);
  regrasMagia.push({ id: 'duracao-de-habilidades', nome: 'Duração (regras de habilidades)', fonte: 'lb', pagina: dur[0].p, texto: dur.map((d) => d.t).join('\n\n') });
  regrasMagia.push({ id: 'magias-sustentadas', nome: 'Magias Sustentadas', fonte: 'lb', pagina: dur[3].p, texto: dur[3].t });
  // Deuses p. 64, quadro "Mas é outro deus!" (regra opcional)
  const q = juntarParagrafos(global.quadroOutroDeus);
  regrasMagia.push({ id: 'mas-e-outro-deus', nome: q[0].replace(/[“”]/g, ''), fonte: 'deuses', pagina: 64, texto: q.slice(1).join('\n\n'), opcional: true });
}

// ---------- conferências ----------
const ids = new Set();
for (const m of magias) { if (ids.has(m.id)) avisos.push('id repetido: ' + m.id); ids.add(m.id); }
const naLista = new Set([...Object.values(listas.arcana).flat(), ...Object.values(listas.divina).flat()]);
for (const id of naLista) if (!porId.has(id)) divergencias.push('id de lista sem magia: ' + id);
for (const m of magias) if (!naLista.has(m.id)) divergencias.push('magia fora das listas: ' + m.id);
for (const m of magias) {
  for (const p of m.descricao.split('\n\n')) if (!/[.!?:)”»"…]$/.test(p) && !/^\*\*/.test(p)) avisos.push(`${m.nome}: parágrafo sem pontuação final: "${p.slice(-60)}"`);
  for (const a of m.aprimoramentos) if (!/[.!?)”»"…]$/.test(a.texto)) avisos.push(`${m.nome}: aprimoramento sem ponto final: "${a.texto.slice(-60)}"`);
}

const ORDEM = ['id', 'nome', 'fonte', 'pagina', 'tipo', 'circulo', 'escola', 'resumo', 'resumoDivina', 'execucao', 'alcance', 'alvo', 'rotuloAlvo', 'area', 'efeito', 'duracao', 'resistencia', 'descricao', 'aprimoramentos', 'adendos'];
const ordenar = (m) => { const o = {}; for (const k of ORDEM) if (k in m) o[k] = m[k]; for (const k of Object.keys(m)) if (!(k in o)) o[k] = m[k]; return o; };
const saida = { magias: magias.map(ordenar), listas, regrasMagia };
fs.writeFileSync(path.join(RAIZ, 'dados', 'fonte', 'magias.texto.json'), JSON.stringify(saida, null, 1) + '\n');
const cont = {}; for (const m of magias) cont[m.fonte] = (cont[m.fonte] || 0) + 1;
console.log('magias:', magias.length, JSON.stringify(cont), '| listas LB:', JSON.stringify(contLB), '| regras:', regrasMagia.length);
console.log('\nRESUMOS DIFERENTES ENTRE LISTAS:\n' + resumosDiferentes.join('\n'));
console.log('\nDIVERGÊNCIAS LISTA×CABEÇALHO:\n' + (divergencias.join('\n') || '(nenhuma)'));
console.log('\nAVISOS:\n' + avisos.join('\n'));
