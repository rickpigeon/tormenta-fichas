// Gera dados/fonte/racas.texto.json a partir dos planos de recorte (rode na pasta do projeto).
import fs from 'node:fs';
import path from 'node:path';
import { montar, editar, cortar, limpar, comSubs, kebab, paginaEm } from './motor.mjs';
import { racasLB } from './plano-lb.mjs';
import { racasHerois, poderesRaca, poderesRacaPlano } from './plano-herois.mjs';

let racasAmeacas = [];
try { ({ racasAmeacas } = await import('./plano-ameacas.mjs')); } catch (e) { if (!/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e))) throw e; }

const SAIDA = path.resolve('dados/fonte/racas.texto.json');
const so = process.argv[2]; // filtro opcional por id

// Índice editado → página: procura um pedaço do trecho no texto original, em ordem.
function localizador(orig, mapa) {
  let pos = 0;
  return (texto, i) => {
    for (const len of [40, 24, 14]) {
      const trecho = texto.slice(i, i + len).replace(/^\n+/, '');
      if (trecho.length < 6) continue;
      const k = orig.indexOf(trecho, pos);
      if (k >= 0) { pos = k; return paginaEm(mapa, k); }
    }
    return paginaEm(mapa, pos);
  };
}

const PRE = /\s*Pré-requisitos?:\s*([\s\S]+?)\s*$/;
function separarPre(texto) {
  const m = texto.match(PRE);
  if (!m) return { texto, pre: null };
  return { texto: texto.slice(0, m.index).trim(), pre: m[1].replace(/\.$/, '') };
}

const normalizaHab = (c) => (typeof c === 'string' ? { t: 'hab', nome: c, m: c + '.' } : c);

const RACA_ID = {
  'Qareen': ['qareen'], 'Anão': ['anao'], 'Hobgoblin': ['hobgoblin'], 'Elfo': ['elfo'], 'Dahllan': ['dahllan'], 'Harpia': ['harpia'],
  'Kallyanach': ['kallyanach'], 'Pteros': ['pteros'], 'Suraggel': ['suraggel'], 'Goblin': ['goblin'], 'Kliren': ['kliren'],
  'Sereia/Tritão': ['sereia'], 'Trog': ['trog', 'trog-anao'], 'Centauro': ['centauro'], 'Minotauro': ['minotauro'], 'Sátiro': ['satiro'],
  'Golem': ['golem', 'golem-desperto'], 'Humano': ['humano'], 'Hynne': ['hynne'], 'Meio-Elfo': ['meio-elfo'], 'Medusa': ['medusa'],
  'Duende': ['duende'], 'Sílfide': ['silfide'], 'Suraggel (Aggelus)': ['suraggel'], 'Suraggel (Sulfure)': ['suraggel'], 'Gnoll': ['gnoll'],
  'Kaijin': ['kaijin'], 'Lefou': ['lefou'], 'Orc': ['orc'], 'Kobolds': ['kobolds'], 'Eiradaan': ['eiradaan'], 'Nagah (fêmea)': ['nagah'],
  'Osteon': ['osteon', 'soterrado'], 'Qareen da Água, Ar, Fogo ou Terra': ['qareen'], 'Aggelus': ['suraggel'], 'Qareen da Luz': ['qareen'],
  'Sulfure': ['suraggel'], 'Qareen das Trevas': ['qareen'], 'Moreau do Lobo': ['moreau'], 'Moreau da Serpente': ['moreau'], 'Galokk': ['galokk'],
  'Ogro': ['ogro'], 'Nagah': ['nagah'], 'Naidora': [],
};
function racasDe(txt) {
  if (txt === 'Várias') return [];
  const partes = txt === 'Qareen da Água, Ar, Fogo ou Terra' ? [txt] : txt.split(/,\s*/);
  const ids = [];
  for (const p of partes) {
    const r = RACA_ID[p];
    if (!r) throw new Error('raça sem id: ' + p);
    for (const id of r) if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

const poderes = [];

function processarRaca(spec) {
  const { texto: orig, mapa } = montar(spec.segs);
  const texto = editar(orig, spec.remover, spec.trocas);
  const pg = localizador(orig, mapa);
  const pecas = cortar(texto, spec.cortes.map(normalizaHab), spec.id);
  const raca = {
    id: spec.id, nome: spec.nome, fonte: spec.fonte, pagina: spec.pagina,
    descricao: '', atributosTexto: spec.atributosTexto || '', tamanho: spec.tamanho, deslocamento: spec.deslocamento, tipo: spec.tipo,
    longevidade: spec.longevidade, habilidades: [],
  };
  const desc = [];
  const alvos = {};
  const adiados = [];
  const juntar = (p, add) => {
    const alvo = alvos[p.alvo];
    if (!alvo) throw new Error(`${spec.id}: alvo de ${p.t} não achado: ${p.alvo}`);
    const ultima = alvo.texto.split('\n').pop();
    alvo.texto += (ultima.startsWith('- ') && add.startsWith('- ') ? '\n' : '\n\n') + add;
  };
  for (const p of pecas) {
    const onde = pg(texto, p.i);
    const corpo = p.subs ? comSubs(p.raw, p.subs) : limpar(p.raw);
    if (p.t === 'x') continue;
    if (p.t === 'desc') { if (corpo) desc.push({ o: p.ordem || 0, t: p.titulo ? `**${p.titulo}**\n\n${corpo}` : corpo }); continue; }
    if (p.t === 'atr') { if (!spec.atributosTexto) raca.atributosTexto = corpo; continue; }
    if (p.t === 'lon') { raca.longevidadeTexto = corpo; continue; }
    if (p.t === 'dev') { raca.devocaoTexto = corpo; continue; }
    if (p.t === 'hab') {
      const h = { id: p.id || kebab(p.nome), nome: p.nome, pagina: onde.pagina, texto: corpo };
      if (onde.livro !== spec.fonte) h.fonte = onde.livro;
      if (p.aplica) h.aplica = p.aplica;
      raca.habilidades.push(h); alvos[h.id] = h; continue;
    }
    if (p.t === 'poder') {
      const { texto: tx, pre } = separarPre(corpo);
      const po = { id: p.id || kebab(p.nome), nome: p.nome, fonte: onde.livro, pagina: onde.pagina, grupo: 'raca', texto: tx,
        preRequisito: p.racas + (pre ? '; ' + pre : ''), racas: [spec.id], racasTexto: p.racas, opcaoDe: spec.id };
      if (p.preRequisito) po.preRequisito = p.preRequisito;
      poderes.push(po); alvos[po.id] = po; continue;
    }
    if (p.t === 'anexo' || p.t === 'cont') {
      const add = p.t === 'anexo' ? `**${p.titulo}**\n\n${corpo}` : corpo;
      if (p.alvo === 'desc') { desc.push({ o: 0, t: add }); continue; }
      if (p.adiar) { adiados.push([p, add]); continue; }
      juntar(p, add); continue;
    }
    throw new Error('tipo de peça desconhecido: ' + p.t);
  }
  for (const [p, add] of adiados) juntar(p, add);
  raca.descricao = desc.map((d, i) => ({ ...d, i })).sort((a, b) => a.o - b.o || a.i - b.i).map((d) => d.t).join('\n\n');
  for (const c of spec.copiar || []) {
    const fonteRaca = racas.find((r) => r.id === c.de);
    if (!fonteRaca) throw new Error('copiar: raça não processada ainda: ' + c.de);
    for (const hid of c.habs) {
      const h = fonteRaca.habilidades.find((x) => x.id === hid);
      if (!h) throw new Error(`copiar: ${c.de}.${hid} não achada`);
      const copia = { ...h, fonte: h.fonte || fonteRaca.fonte };
      const at = c.antes ? raca.habilidades.findIndex((x) => x.id === c.antes) : -1;
      if (at >= 0) raca.habilidades.splice(at, 0, copia); else raca.habilidades.push(copia);
    }
  }
  if (spec.ordem) raca.habilidades.sort((a, b) => spec.ordem.indexOf(a.id) - spec.ordem.indexOf(b.id));
  for (const k of ['descricao', 'atributosTexto']) if (!raca[k]) throw new Error(`${spec.id}: ${k} vazio`);
  for (const h of raca.habilidades) if (!h.texto) throw new Error(`${spec.id}: habilidade sem texto: ${h.id}`);
  const ids = raca.habilidades.map((h) => h.id);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) throw new Error(`${spec.id}: habilidades repetidas: ${dup}`);
  return raca;
}

function processarPoderesRaca() {
  const { segs, remover, extras } = poderesRacaPlano;
  const { texto: orig, mapa } = montar(segs);
  const texto = editar(orig, remover);
  const pg = localizador(orig, mapa);
  // marcador: nome + raças na linha seguinte ou na mesma linha
  const cortes = [];
  let pos = 0;
  for (const [nome, racasTxt, nomeOficial] of poderesRaca) {
    if (extras.antes[nome]) cortes.push(extras.antes[nome]);
    const cands = ['\n' + nome + '\n' + racasTxt + '\n', '\n' + nome + ' ' + racasTxt + '\n']
      .map((m) => ({ m, i: texto.indexOf(m, pos) })).filter((c) => c.i >= 0).sort((a, b) => a.i - b.i);
    if (!cands.length) throw new Error('poder de raça não achado: ' + nome);
    pos = cands[0].i + 1;
    cortes.push({ t: 'poder', nome: nomeOficial || nome, racas: racasTxt, m: cands[0].m });
    if (extras.anexoDepois[nome]) cortes.push({ t: 'anexo', ...extras.anexoDepois[nome] });
  }
  const pecas = cortar(texto, cortes, 'poderes-de-raca');
  const lista = [];
  const alvos = {};
  for (const p of pecas) {
    if (p.t === 'x') continue;
    const corpo = limpar(p.raw);
    if (p.t === 'anexo') { const a = alvos[p.alvo]; if (!a) throw new Error('anexo sem alvo ' + p.alvo); a.texto += `\n\n**${p.titulo}**\n\n${corpo}`; continue; }
    const onde = pg(texto, p.i + 1);
    const { texto: tx, pre } = separarPre(corpo);
    const varias = p.racas === 'Várias';
    const po = { id: kebab(p.nome), nome: p.nome, fonte: 'herois', pagina: onde.pagina, grupo: 'raca', texto: tx,
      preRequisito: varias ? pre : p.racas + (pre ? '; ' + pre : ''), racas: racasDe(p.racas), racasTexto: p.racas };
    lista.push(po); alvos[po.id] = po;
  }
  return lista;
}

const racas = [];
for (const spec of [...racasLB, ...racasHerois, ...racasAmeacas]) {
  if (so && spec.id !== so) continue;
  racas.push(processarRaca(spec));
}
if (!so) {
  poderes.unshift(...processarPoderesRaca());
  const ids = poderes.map((p) => p.id);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) throw new Error('poderes repetidos: ' + dup);
  for (const p of poderes) if (/escolher (este|esta) (poder|bênção|habilidade) (outras vezes|mais de uma vez)/.test(p.texto)) p.repetivel = true;
  fs.writeFileSync(SAIDA, JSON.stringify({ racas, poderes }, null, 1) + '\n');
  console.log(`racas: ${racas.length}, poderes: ${poderes.length} → ${SAIDA}`);
} else {
  console.log(JSON.stringify({ racas, poderes }, null, 1));
}
