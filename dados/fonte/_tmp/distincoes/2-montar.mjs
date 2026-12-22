// Passo 2 (distinções): monta dados/fonte/distincoes.texto.json a partir de fatias.json (passo 1),
// das correções à mão em correcoes.mjs e da classificação de pré-requisitos do data12.json (sessão anterior).
// Uso (pasta do projeto): node dados/fonte/_tmp/distincoes/2-montar.mjs [--revisar]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const GER = path.join(os.homedir(), 'deliverables', 't20-distincoes-gerador');
const fatias = JSON.parse(fs.readFileSync(path.join(AQUI, 'fatias.json'), 'utf8'));
const dist2 = JSON.parse(fs.readFileSync(path.join(GER, 'dist2.json'), 'utf8'));
const data12 = JSON.parse(fs.readFileSync(path.join(GER, 'data12.json'), 'utf8')).filter((x) => x.livro === 'Heróis' || x.livro === 'Deuses');
const { CORRECOES, PREREQ, REGRAS } = await import(new URL('file:///' + path.join(AQUI, 'correcoes.mjs').replace(/\\/g, '/')).href);
const revisar = process.argv.includes('--revisar');

const kebab = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ICONE = /([.)!?”…])\s+e$/; // ícone de espiral (habilidade mágica) vira um "e" solto no fim do parágrafo

function paragrafos(texto) { return texto.split(/\n\n+/).map((p) => p.trim()).filter(Boolean); }
// palavras que perderam o hífen na extração do PDF (detectar-hifens.mjs)
const HIFENS = [['Prérequisito', 'Pré-requisito'], ['Dedicandose', 'Dedicando-se'], ['dedicandose', 'dedicando-se'], ['Tornamse', 'Tornam-se'], ['tornamse', 'tornam-se'], ['DragãoReal', 'Dragão-Real'], ['TannaToh', 'Tanna-Toh'], ['Tannatoh', 'Tanna-Toh']];
// parágrafo partido por quebra de coluna/página: o seguinte começa em minúscula -> junta
function juntarQuebrados(ps) {
  const out = [];
  for (const p of ps) {
    const ant = out[out.length - 1];
    if (ant != null && /^[a-zà-ú]/.test(p) && !/^e agora\?/.test(p)) out[out.length - 1] = /[a-zà-ú]-$/.test(ant) ? ant.slice(0, -1) + p : ant + ' ' + p;
    else out.push(p);
  }
  return out;
}
function limpar(texto, emQuadro = false) {
  let magico = false;
  const opcoesMagicas = []; // opções em lista (•) com o ícone: o ícone vale só para a opção
  const ps = juntarQuebrados(paragrafos(texto)).map((p) => {
    const item = /^•/.test(p) ? p.replace(/^•\s*/, '').split('.')[0].trim() : emQuadro && (p.match(/^([^.,]{2,30})\. /) || [])[1];
    if (ICONE.test(p)) { if (item) opcoesMagicas.push(item); else magico = true; p = p.replace(ICONE, '$1'); }
    p = p.replace(/\s+e\n/g, '\n');
    p = p.replace(/^•\s*/, '- ').replace(/\n•\s*/g, '\n- ');
    return p;
  });
  return { ps, magico, opcoesMagicas };
}
// Texto remontado à mão (só reordenar pedaços): toda palavra nova tem de existir no texto original.
function conferirTexto(dnome, parte, velho, novo, permitir = []) {
  const plano = velho.replace(/-\s*\n+\s*/g, '').replace(/\s+/g, ' ');
  const faltam = novo.split(/\s+/).filter((w) => w && !permitir.includes(w) && !plano.includes(w.replace(/^[“"(]+|[”"),.;:!?]+$/g, '')));
  if (faltam.length) throw new Error(`texto remontado com palavras que não estão no original (${dnome} / ${parte}): ${faltam.join(' ')}`);
  const tirou = [...new Set(velho.split(/\s+/).map((w) => w.replace(/^[“"(]+|[”"),.;:!?-]+$/g, '')).filter((w) => w.length > 3 && !novo.includes(w)))];
  if (tirou.length) console.log(`(conferência) ${dnome} / ${parte}: saíram ${tirou.join(' ')}`);
}
// Correções: [{dist, parte ('conceito'|'admissao'|'marca'|<nome do poder>|'quadro:<nome>'), de, para}] aplicadas no texto bruto da parte;
// {dist, mover: {de: parte, para: parte, trecho}} move um trecho (continuação de parágrafo interrompida por quadro).
function aplicar(dnome, partes) {
  const achar = (nome) => partes.find((p) => p.chave === nome);
  for (const c of CORRECOES.filter((c) => c.dist === dnome)) {
    const falhou = (m) => { throw new Error(`correção não aplicou (${m}): ${dnome} ${JSON.stringify(c).slice(0, 160)}`); };
    if (c.trocar) { // duas partes com o mesmo título (poder e quadro "Informantes"): o localizador trocou os textos
      const [a, b] = c.trocar.map(achar); if (!a || !b) falhou('trocar');
      [a.texto, b.texto] = [b.texto, a.texto]; [a.pagina, b.pagina] = [b.pagina, a.pagina]; continue;
    }
    if (c.legenda) { // legenda de ilustração no meio do texto: sai, com o espaço que vem depois
      const ps = partes.filter((p) => p.texto.includes(c.legenda)); if (ps.length !== 1) falhou(ps.length + ' partes com a legenda');
      const p = ps[0]; const i = p.texto.indexOf(c.legenda); if (p.texto.indexOf(c.legenda, i + 1) >= 0) falhou('legenda repetida');
      p.texto = (p.texto.slice(0, i) + p.texto.slice(i + c.legenda.length).replace(/^[ \t]+/, '').replace(/^\n(?!\n)/, '')).replace(/\n{3,}/g, '\n\n').trim(); continue;
    }
    if (c.mover) { // trecho de uma parte que pertence a outra (quadro que interrompe o texto, item de quadro que vazou para um poder)
      const de = achar(c.mover.de), para = achar(c.mover.para); if (!de || !para) falhou('parte');
      let trecho;
      if (c.mover.desde) { const i = de.texto.indexOf(c.mover.desde); if (i < 0) falhou('desde'); trecho = de.texto.slice(i); de.texto = de.texto.slice(0, i); }
      else { if (!de.texto.includes(c.mover.trecho)) falhou('trecho'); trecho = c.mover.trecho; de.texto = de.texto.replace(trecho, ''); }
      de.texto = de.texto.replace(/\n{3,}/g, '\n\n').trim();
      para.texto = (para.texto.replace(/\s+$/, '') + (c.mover.junta === false ? '\n\n' : ' ') + trecho.trim()).trim(); continue;
    }
    const p = achar(c.parte); if (!p) falhou('parte');
    if (c.texto != null) { conferirTexto(dnome, c.parte, p.texto, c.texto, c.permitir); p.texto = c.texto; continue; }
    if (!p.texto.includes(c.de)) falhou('de');
    p.texto = p.texto.split(c.de).join(c.para);
  }
}

const RE_PRE = /\s*Pré-requisitos?:\s*([^\n]*?)\.?\s*$/;
const avisos = [];
const saida = [];
for (const f of fatias) {
  const d2 = dist2.find((x) => x.nome === f.nome);
  const d12 = data12.find((x) => x.nome === f.nome);
  const partes = f.partes.map((p) => ({ ...p, texto: HIFENS.reduce((t, [a, b]) => t.split(a).join(b), p.texto), chave: p.k === 'titulo' ? 'conceito' : p.k === 'adm' ? 'admissao' : p.k === 'marca' ? 'marca' : p.k === 'quadro' ? 'quadro:' + p.nome : p.k === 'poder' ? p.nome : p.k }));
  aplicar(f.nome, partes);
  const parte = (k) => partes.find((p) => p.k === k);
  const conc = limpar(parte('titulo').texto);
  const adm = limpar(parte('adm').texto);
  const mc = limpar(parte('marca').texto);
  const id = kebab(f.nome);
  const reg = {
    id, nome: f.nome, fonte: f.livro, pagina: f.ini,
    conceito: conc.ps.join('\n\n'),
    admissao: adm.ps.join('\n\n'), admissaoPagina: parte('adm').pagina,
    // a marca tem uma frase de sabor (itálico) antes da regra; três não têm (um parágrafo só)
    marca: { nome: parte('marca').nome, pagina: parte('marca').pagina, sabor: mc.ps.length > 1 ? mc.ps[0] : null, texto: (mc.ps.length > 1 ? mc.ps.slice(1) : mc.ps).join('\n\n'), ...(mc.magico ? { magico: true } : {}) },
    preRequisitos: PREREQ(f.nome, d12),
    poderes: [],
    quadros: [],
  };
  for (const p of partes.filter((p) => p.k === 'poder')) {
    const p2 = d2.poderes[p.i];
    let { ps, magico, opcoesMagicas } = limpar(p.texto);
    let tormenta = p.rotulo === 'Tormenta';
    if (ps[0] === 'Tormenta') { tormenta = true; ps = ps.slice(1); }
    const sabor = ps[0];
    let corpo = ps.slice(1);
    // pré-requisito: a última frase "Pré-requisito(s): ..." do último parágrafo de regra
    let pre = null;
    // (opções em lista, como as do Círculo Interno do exegeta, têm pré-requisito próprio: ficam no texto)
    const iPre = corpo.findLastIndex((x) => /Pré-requisitos?:/.test(x) && !/^- /.test(x));
    if (iPre >= 0) {
      const m = corpo[iPre].match(RE_PRE);
      if (m) { pre = m[1].trim(); corpo[iPre] = corpo[iPre].replace(RE_PRE, '').trim(); if (!corpo[iPre]) corpo.splice(iPre, 1); }
      else avisos.push(`${f.nome} / ${p.nome}: "Pré-requisito" no meio do parágrafo`);
      if (iPre < corpo.length - 1 && m) avisos.push(`${f.nome} / ${p.nome}: ${corpo.length - 1 - iPre} parágrafo(s) depois do pré-requisito: ${corpo.slice(iPre + 1).map((x) => JSON.stringify(x.slice(0, 80))).join(' | ')}`);
    } else avisos.push(`${f.nome} / ${p.nome}: sem pré-requisito`);
    if (!!p2.magico !== magico) avisos.push(`${f.nome} / ${p.nome}: ícone mágico no texto=${magico}, dist2=${!!p2.magico}`);
    if (!!p2.tormenta !== tormenta) avisos.push(`${f.nome} / ${p.nome}: Tormenta no texto=${tormenta}, dist2=${!!p2.tormenta}`);
    if (p2.preBruto && pre && p2.preBruto.replace(/\.$/, '') !== pre) avisos.push(`${f.nome} / ${p.nome}: pré difere do dist2: "${pre}" × "${p2.preBruto}"`);
    reg.poderes.push({
      id: kebab(p.nome), nome: p.nome, pagina: p.pagina, sabor, texto: corpo.join('\n\n'), preRequisito: pre,
      ...(p2.entrada ? { entrada: true } : {}), ...(magico || p2.magico ? { magico: true } : {}), ...(tormenta ? { tormenta: true } : {}), ...(p.rotulo === 'Aprimoramento' || p2.aprimoramento ? { aprimoramento: true } : {}), ...(opcoesMagicas.length ? { opcoesMagicas } : {}),
    });
  }
  for (const q of partes.filter((p) => p.k === 'quadro')) {
    const { ps, magico, opcoesMagicas } = limpar(q.texto, true);
    reg.quadros.push({ nome: q.nome, pagina: q.pagina, texto: ps.join('\n\n'), ...(magico ? { magico: true } : {}), ...(opcoesMagicas.length ? { opcoesMagicas } : {}) });
  }
  if (!reg.quadros.length) delete reg.quadros;
  saida.push(reg);

  if (revisar) {
    // sinais de texto quebrado: parágrafo que começa em minúscula, que termina sem pontuação, ou curto demais (legenda?)
    const olhar = (onde, ps, curto = 90) => ps.forEach((x, j) => {
      const s = [];
      if (j > 0 && /^[a-zà-ú]/.test(x)) s.push('MINUSC');
      if (!/[.!?…:”")»*]$/.test(x)) s.push('SEMPONTO');
      if (x.length < curto && !/^- /.test(x)) s.push('CURTO');
      if (s.length) avisos.push(`  [${s.join(',')}] ${f.nome} / ${onde} §${j}: ${JSON.stringify(x.length > 160 ? x.slice(0, 70) + ' … ' + x.slice(-70) : x)}`);
    });
    olhar('conceito', conc.ps); olhar('admissao', adm.ps); olhar('marca', mc.ps.slice(1), 40);
    for (const p of reg.poderes) { olhar(p.nome + ' (texto)', paragrafos(p.texto), 40); if (!/[.!?…”]$/.test(p.sabor || '')) avisos.push(`  [SABOR] ${f.nome} / ${p.nome}: ${JSON.stringify(p.sabor)}`); }
    for (const q of reg.quadros || []) olhar('quadro ' + q.nome, paragrafos(q.texto), 40);
  }
}

const regras = REGRAS();
const out = { regrasDistincoes: regras, distincoes: saida };
fs.writeFileSync(path.join(RAIZ, 'dados', 'fonte', 'distincoes.texto.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`${saida.length} distinções, ${saida.reduce((n, d) => n + d.poderes.length, 0)} poderes, ${saida.reduce((n, d) => n + (d.quadros || []).length, 0)} quadros.`);
if (avisos.length) console.log(avisos.join('\n'));
