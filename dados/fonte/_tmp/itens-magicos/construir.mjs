// Monta dados/fonte/itens-magicos.texto.json a partir de bruto.json (saída de fatiar-tudo.mjs)
// e de trechos literais do texto bruto (skill `tormenta`). Rodar: node construir.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PROJ = path.resolve(AQUI, '..', '..', '..', '..');
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import('file:///' + path.join(SKILL, 'scripts', 'livros.mjs').replace(/\\/g, '/'));
const bruto = JSON.parse(fs.readFileSync(path.join(AQUI, 'bruto.json'), 'utf8'));
const avisos = [];

// ---------------- utilidades ----------------
const idDe = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const num = (s) => +String(s).replace(/\./g, '');
const CAT = { menor: 'menor', 'média': 'medio', 'médio': 'medio', media: 'medio', medio: 'medio', maior: 'maior' };
const cat = (s) => CAT[norm(s)] || null;

/** Junta parágrafos quebrados por coluna/página e converte marcadores. */
function juntar(t) {
  return t
    .replace(/\n{3,}/g, '\n\n')
    .replace(/-\n\n(?=[a-zà-ú])/g, '')
    .replace(/([^.:;!?)\]”"…])\n\n(?=[a-zà-ú(])/g, '$1 ')
    .replace(/(^|\n\n)• /g, '$1- ')
    .replace(/ {2,}/g, ' ')
    .trim();
}
/** Remove do texto o bloco que vai de `ini` até o fim de `fim` (inclusive). Devolve [texto, bloco]. */
function cortar(t, ini, fim) {
  const a = t.indexOf(ini);
  if (a < 0) throw new Error('cortar: não achei início "' + ini + '"');
  const b = t.indexOf(fim, a);
  if (b < 0) throw new Error('cortar: não achei fim "' + fim + '"');
  return [(t.slice(0, a) + t.slice(b + fim.length)).replace(/\n{3,}/g, '\n\n'), t.slice(a, b + fim.length)];
}
/** Tira "Pré-requisito: X." do texto. */
function preReq(t) {
  const m = t.match(/\s*Pré-requisitos?:\s*([^\n]+?)\.(?=\s*$|\n)/);
  if (!m) return [t, null];
  return [(t.slice(0, m.index) + t.slice(m.index + m[0].length)).trim(), m[1].trim()];
}

/** Texto de páginas como o fatiar.mjs o vê (sem rodapés), parágrafos juntados. */
function textoPaginas(livro, de, ate) {
  const linhas = [];
  for (const p of paginas(livro).filter((x) => x.impressa >= de && x.impressa <= (ate || de))) {
    const n = String(p.impressa);
    for (const bruta of p.texto.split('\n')) {
      const t = bruta.replace(/\u00ad/g, '').trim();
      if (t.length < 60 && (t === n || t.startsWith(n + ' ') || t.endsWith(' ' + n)) && !/[.:;,]$/.test(t) && t.split(' ').length <= 6) continue;
      linhas.push(t);
    }
  }
  return linhas.join('\n').replace(/-\n(?=[a-zà-ú])/g, '').replace(/([^.:;!?)\]\n”"…])\n+(?=[a-zà-ú(])/g, '$1 ').replace(/[ \t]+/g, ' ');
}
/** Trecho literal: de `de` até o fim de `ate` (inclusive). */
function trecho(livro, pag, de, ate, pagFim) {
  const t = textoPaginas(livro, pag, pagFim || pag);
  const a = t.indexOf(de);
  if (a < 0) throw new Error(`trecho ${livro} ${pag}: não achei "${de}"`);
  const b = t.indexOf(ate, a);
  if (b < 0) throw new Error(`trecho ${livro} ${pag}: não achei fim "${ate}"`);
  return t.slice(a, b + ate.length).split(/\n+/).map((x) => x.trim()).filter(Boolean).join('\n\n').replace(/(^|\n\n)• /g, '$1- ');
}
/** Linhas compactas de uma página (para ler tabelas). */
const compacto = (livro, pag) => textoPaginas(livro, pag).split('\n').map((x) => x.trim()).filter(Boolean).join(' ');

// ---------------- fatias ----------------
const fatias = bruto.map((x) => ({ ...x }));
function pega(livro, nome) {
  const i = fatias.findIndex((x) => x.livro === livro && x.nome === nome && !x.usada);
  if (i < 0) throw new Error(`fatia não achada: ${livro} ${nome}`);
  fatias[i].usada = true;
  return fatias[i];
}
function fatiasEntre(livro, primeiro, ultimo) {
  const a = fatias.findIndex((x) => x.livro === livro && x.nome === primeiro);
  const b = fatias.findIndex((x, i) => i >= a && x.livro === livro && x.nome === ultimo);
  if (a < 0 || b < 0) throw new Error(`intervalo não achado: ${livro} ${primeiro}..${ultimo}`);
  return fatias.slice(a, b + 1).filter((x) => !x.descarte).map((x) => { x.usada = true; return x; });
}

// correções pontuais antes de juntar
function corrigir(f) {
  let t = f.texto;
  const k = f.livro + '|' + f.nome;
  if (k === 'lb|Relampejante') t = cortar(t, 'Tabela 8-10: Armaduras & Escudos Mágicos', 'Para itens menores, role novamente.')[0];
  if (k === 'lb|Zeloso') t = cortar(t, 'd% 01-10 11-20', '94-100')[0];
  if (k === 'herois|Colar da Perseverança') t = t.slice(0, t.indexOf('\n\nAcessório Algibeira mordedora'));
  if (k === 'herois|Besta Estelar') {
    const cont = fatias.find((x) => x.livro === 'herois' && x.nome === 'Punhal das profundezas').texto;
    t = t + ' ' + cont.replace(/^Maior\n\nT\$ 36\.000\n\n/, '');
  }
  if (k === 'herois|Surrupiado') {
    const box = fatias.find((x) => x.livro === 'herois' && x.nome === 'Maldições ou Bênçãos?').texto;
    t = t + ' ' + box.slice(box.indexOf('você o roubou do tesouro pessoal dela'));
  }
  if (k === 'herois|Maldições ou Bênçãos?') t = t.slice(0, t.indexOf('\n\nvocê o roubou do tesouro pessoal dela'));
  if (k === 'deuses|A Coroa da União Púrpura') t = t.replace('Clareira dos\n\nMistérios.', 'Clareira dos Mistérios.');
  if (k === 'lb|o Olho de Sszzaas') t = t.replace(/\n\nArtefatos estiveram presentes em muitas das maiores batalhas de Arton\s*$/, '');
  return juntar(t);
}
let baralhoTabela = '';
{
  const f = fatias.find((x) => x.livro === 'lb' && x.nome === 'o Baralho do caos');
  const [t, bloco] = cortar(f.texto, 'O Baralho do Caos\n\nD% Carta', 'Ganhe 10.000 XP ou saque mais duas cartas');
  f.texto = t;
  const linha = bloco.replace(/^O Baralho do Caos\s+D% Carta\s+/, '').replace(/\s+/g, ' ').replace(' Efeito ', ' ');
  const linhas = [...linha.matchAll(/(\d{2}-\d{2,3}) (\S+) (.+?)(?= \d{2}-\d{2,3} |$)/g)].map((m) => `| ${m[1]} | ${m[2]} | ${m[3]} |`);
  if (linhas.length !== 22) avisos.push('Baralho do Caos: ' + linhas.length + ' cartas na tabela (esperado 22)');
  baralhoTabela = '| d% | Carta | Efeito |\n|---|---|---|\n' + linhas.join('\n');
}

// ---------------- tabelas de preço / rolagem ----------------
// LB 8-8 (encantos de armas) e 8-10 (encantos de armaduras): d%, nome, efeito
function tabelaEncantos(pag, ini, fim) {
  let s = compacto('lb', pag);
  s = s.slice(s.indexOf(ini) + ini.length, s.indexOf(fim));
  const out = {};
  for (const m of s.matchAll(/(\d{2}(?:-\d{2,3})?) ([A-ZÀ-Ú][a-zà-ú]+)(\*|1|2)? (.+?)(?= \d{2}(?:-\d{2,3})? [A-ZÀ-Ú]|$)/g)) {
    out[idDe(m[2])] = { rolagem: m[1], resumo: m[4].trim(), marca: m[3] || '' };
  }
  return out;
}
const T88 = tabelaEncantos(336, 'd% Encanto Efeito', '91-100 Arma específica');
const T810 = tabelaEncantos(339, 'd% Encanto Efeito', '91-100 Item específico');
// LB 8-9 (armas específicas) e 8-13/14/15 (acessórios): d%, nome, preço
function tabelaPrecos(pag, ini, fim) {
  let s = compacto('lb', pag);
  s = s.slice(s.indexOf(ini) + ini.length, fim ? s.indexOf(fim) : undefined).replace(/d% |Acessório |Preço /g, '').replace(/\| ?/g, '');
  const out = {};
  for (const m of s.matchAll(/(\d{2}(?:-\d{2,3})?) (.+?) T\$ ([\d.]+)/g)) out[idDe(m[2])] = { rolagem: m[1], preco: num(m[3]) };
  return out;
}
const T89 = tabelaPrecos(337, 'Tabela 8-9: Armas Específicas', 'Cajado do Poder.');
const T813 = tabelaPrecos(342, 'Tabela 8-13: Acessórios Menores', 'Bola de Cristal.');
const T814 = tabelaPrecos(343, 'Tabela 8-14: Acessórios Médios', 'Tabela 8-15');
const T815 = tabelaPrecos(343, 'Tabela 8-15: Acessórios Maiores', 'Brincos de Marah.');
// LB 8-11: faixas numa linha, nomes e preços em seguida
const T811 = {};
{
  const s340 = compacto('lb', 340);
  const faixas = s340.slice(s340.indexOf('d% ') + 3, s340.indexOf('Tabela 8-11')).trim().split(' ');
  const corpo = s340.slice(s340.indexOf('Armadura/Escudo Preço') + 21, s340.indexOf('Armaduras Específicas'));
  const pares = [...corpo.matchAll(/([A-ZÀ-Ú][^T]+?) T\$ ([\d.]+)/g)];
  if (pares.length !== faixas.length) avisos.push(`Tabela 8-11: ${pares.length} itens × ${faixas.length} faixas`);
  pares.forEach((m, i) => { T811[idDe(m[1])] = { rolagem: faixas[i], preco: num(m[2]) }; });
}
// Heróis 3-8, 3-9, 3-10: nome, categoria, preço (texto limpo no bruto)
function tabelaHerois(pag, ini, fim) {
  let s = compacto('herois', pag);
  s = s.slice(s.indexOf(ini) + ini.length, s.indexOf(fim));
  const out = {};
  for (const m of s.matchAll(/([A-ZÀ-Ú][^T]+?) (Menor|Média|Maior) T\$ ([\d.]+)/g)) out[idDe(m[1].replace(/^(Arma|Armadura\/Escudo|Esotérico) Categoria Preço /, ''))] = { categoria: cat(m[2]), preco: num(m[3]) };
  return out;
}
const T38 = tabelaHerois(257, 'Tabela 3-8: Armas Específicas', 'Clava de Lava.');
const T39 = tabelaHerois(259, 'Tabela 3-9: Armaduras & Escudos Específicos', 'Armaduras Específicas');
const T310 = tabelaHerois(262, 'Tabela 3-10: Esotéricos Específicos', 'Esotéricos específicos');
// Heróis 3-11: o bruto da p. 265 sai embaralhado; valores lidos na página renderizada (PDF 267), iguais ao resumo herois-04.
const T311_LISTA = [
  ['Algibeira mordedora', 'Menor', '1.000'], ['Algibeira provedora', 'Menor', '6.000'], ['Ampulheta da harmonia temporal', 'Média', '10.500'],
  ['Amuleto da visão etérea', 'Menor', '3.000'], ['Amuleto do amparo', 'Média', '10.500'], ['Anel da beleza ilusória', 'Média', '21.000'],
  ['Anel da chama dançante', 'Maior', '30.000'], ['Anel da proteção mental', 'Menor', '9.000'], ['Anel do pacto oneroso', 'Média', '15.000'],
  ['Bastão da grande harmonia', 'Média', '25.500'], ['Bastão do sonhador', 'Média', '21.000'], ['Berço das fadas', 'Menor', '9.000'],
  ['Botas do andarilho das sombras', 'Média', '15.000'], ['Braçadeiras da força do colosso', 'Maior', '120.000'], ['Bracelete do coração vivaz', 'Média', '27.000'],
  ['Braceletes da amizade intensa', 'Maior', '36.000'], ['Caixa dos ecos perdidos', 'Média', '10.500'], ['Cálice das marés', 'Média', '15.000'],
  ['Capa nebulosa', 'Média', '16.500'], ['Chapéu dos truques infinitos', 'Menor', '9.000'], ['Chapéu pensador', 'Maior', '30.000'],
  ['Chave dos planos', 'Maior', '60.000'], ['Cinto da desmaterialização', 'Maior', '60.000'], ['Cinto da flecha veloz', 'Maior', '30.000'],
  ['Cinto da leveza graciosa', 'Menor', '9.000'], ['Cinto dos caminhos cruzados', 'Média', '15.000'], ['Cinturão do trobo', 'Menor', '3.000'],
  ['Colar da fúria monstruosa', 'Média', '21.000'], ['Colar da perseverança', 'Média', '10.500'], ['Colar do tirano', 'Média', '10.500'],
  ['Colar das bolas de fogo', 'Média', '12.000'], ['Coração do inverno', 'Maior', '45.000'], ['Corda da resignação', 'Menor', '7.500'],
  ['Coroa da floresta sussurrante', 'Média', '21.000'], ['Coroa da majestade distorcida', 'Média', '25.500'], ['Cristal da voz silenciosa', 'Menor', '9.000'],
  ['Cristal do tempo célere', 'Menor', '9.000'], ['Elixir da eternidade', 'Menor', '3.000'], ['Elixir da mente dividida', 'Menor', '1.500'],
  ['Espelho da verdade', 'Média', '21.000'], ['Espelho do outro lado', 'Média', '18.000'], ['Frigideira do chef anão', 'Média', '24.000'],
  ['Gaiola dos arcanos', 'Menor', '6.000'], ['Gema da profanação', 'Maior', '30.000'], ['Gema da purificação', 'Média', '18.000'],
  ['Gema da santificação', 'Média', '24.000'], ['Instrumentos da celeridade', 'Média', '22.500'], ['Lâmpada da ilusão impecável', 'Menor', '6.000'],
  ['Máscara da raposa', 'Média', '18.000'], ['Máscara do predador', 'Média', '22.500'], ['Monóculo da franqueza', 'Menor', '4.500'],
  ['Ocarina da melodia distante', 'Menor', '9.000'], ['Óculos da revelação', 'Média', '10.500'], ['Olhos do corvo', 'Menor', '9.000'],
  ['Papiro das estrelas', 'Menor', '1.500'], ['Pedra da passagem', 'Média', '15.000'], ['Pena da criação', 'Menor', '6.000'],
  ['Pergaminho da verdade cósmica', 'Menor', '9.000'], ['Pérola da nulificação', 'Menor', '3.000'], ['Pingente da dor partilhada', 'Média', '15.000'],
  ['Saco dos ventos silenciosos', 'Menor', '3.000'], ['Sandálias de Valkaria', 'Média', '12.000'], ['Tomo da técnica definitiva', 'Maior', '30.000'],
  ['Tomo dos companheiros', 'Maior', '45.000'],
];
const T311 = {};
T311_LISTA.forEach(([n, c, p]) => { T311[idDe(n)] = { categoria: cat(c), preco: num(p) }; });
T311['perola-da-nulificacao-magica'] = T311['perola-da-nulificacao']; // a tabela abrevia o nome do título

// ---------------- coleções ----------------
const encantos = [];
const itensMagicos = [];
const artefatos = [];
const secoes = [];
const maldicoes = [];
const nomeBonito = (n) => n.replace(/^(o|os|a|as|O|Os|A|As) (?=[A-ZÀ-Úa-zà-ú])/, '').replace(/^./, (c) => c.toUpperCase()).replace(/\b(caos)\b/, 'Caos');

function secao(livro, nome, nomeFinal) {
  const f = pega(livro, nome);
  const texto = corrigir(f);
  if (!texto) return null;
  const s = { id: idDe(nomeFinal || nome), nome: nomeFinal || nome, fonte: f.livro, pagina: f.pagina, texto };
  secoes.push(s);
  return s;
}
function encanto(f, para, extra) {
  let texto = corrigir(f);
  let pr;
  [texto, pr] = preReq(texto);
  const e = { id: idDe(f.nome), nome: f.nome, fonte: f.livro, pagina: f.pagina, para, preRequisito: pr, texto, ...(extra || {}) };
  encantos.push(e);
  return e;
}
function item(f, campos) {
  const texto = corrigir(f);
  const nome = campos.nome || f.nome;
  const x = { id: idDe(nome), nome, fonte: f.livro, pagina: f.pagina, tipo: campos.tipo, categoria: campos.categoria ?? null, preco: campos.preco ?? null, texto, ...campos, nome };
  x.texto = campos.texto || texto;
  itensMagicos.push(x);
  return x;
}
function artefato(f, campos) {
  const nome = (campos && campos.nome) || nomeBonito(f.nome);
  const x = { id: idDe(nome), nome, fonte: f.livro, pagina: f.pagina, tipo: (campos && campos.tipo) || null, texto: corrigir(f), ...(campos || {}), nome };
  artefatos.push(x);
  return x;
}

// ===== LB =====
['Itens Mágicos', 'Usando Itens mágicos', 'Fabricando itens mágicos', 'Itens de uso único'].forEach((n) => secao('lb', n));
{
  const s = secao('lb', 'Itens Permanentes');
  const c = pega('lb', 'Custo em Pontos de Mana');
  s.texto += '\n\nCusto em Pontos de Mana. ' + corrigir(c);
}
secao('lb', 'Destruindo Itens mágicos');
secao('lb', 'Armas', 'Armas Mágicas');
// encantos de armas
const CONTA_DOIS = new Set(['energetica', 'lancinante', 'magnifica', 'guardiao']);
for (const f of fatiasEntre('lb', 'Ameaçadora', 'Venenosa')) {
  const t = T88[idDe(f.nome)];
  if (!t) avisos.push('sem linha na Tabela 8-8: ' + f.nome);
  encanto(f, ['arma'], { rolagem: t ? t.rolagem : null, resumo: t ? t.resumo : null, ...(CONTA_DOIS.has(idDe(f.nome)) ? { contaComoDois: true } : {}) });
}
// armas específicas
for (const f of fatiasEntre('lb', 'Arco do Poder', 'Vingadora Sagrada')) {
  const t = T89[idDe(f.nome)];
  if (!t) avisos.push('sem preço na Tabela 8-9: ' + f.nome);
  item(f, { tipo: 'arma', categoria: 'maior', preco: t ? t.preco : null, rolagem: t ? t.rolagem : null, especifico: true });
}
secao('lb', 'Armaduras & Escudos', 'Armaduras & Escudos Mágicos');
for (const f of fatiasEntre('lb', 'Abascanto', 'Zeloso')) {
  const id = idDe(f.nome);
  const t = T810[id];
  if (!t) avisos.push('sem linha na Tabela 8-10: ' + f.nome);
  const soEscudo = t && t.marca === '1';
  encanto(f, soEscudo ? ['escudo'] : ['armadura', 'escudo'], { rolagem: t ? t.rolagem : null, resumo: t ? t.resumo : null, ...(soEscudo ? { soEscudo: true } : {}), ...(CONTA_DOIS.has(id) ? { contaComoDois: true } : {}) });
}
for (const f of fatiasEntre('lb', 'Armadura da Luz', 'Escudo do Leão')) {
  const t = T811[idDe(f.nome)];
  if (!t) avisos.push('sem preço na Tabela 8-11: ' + f.nome);
  item(f, { tipo: /^Escudo/.test(f.nome) ? 'escudo' : 'armadura', categoria: 'maior', preco: t ? t.preco : null, rolagem: t ? t.rolagem : null, especifico: true });
}
secao('lb', 'Poções & Pergaminhos');
// poções e pergaminhos genéricos
{
  const regra = 'Preço T$ 30 × (custo em PM)²; categoria pelo círculo da magia: 1º ou 2º menor, 3º ou 4º médio, 5º maior (LB p. 333 e 341).';
  item(pega('lb', 'Poções'), { nome: 'Poção', tipo: 'pocao', categoria: null, preco: null, generico: true, regraPreco: regra });
  item(pega('lb', 'Pergaminhos'), { nome: 'Pergaminho', tipo: 'pergaminho', categoria: null, preco: null, generico: true, regraPreco: regra });
}
// Tabela 8-12: poções
const POCOES = [];
{
  const s = compacto('lb', 341);
  const faixas = s.slice(s.indexOf('d% ') + 3, s.indexOf('Tabela 8-12')).trim().split(' ');
  const nomesTxt = s.slice(s.indexOf('Poção ') + 6, s.indexOf(' Preço T$'));
  const precos = [...s.slice(s.indexOf('Preço T$')).matchAll(/T\$ ([\d.]+)/g)].map((m) => num(m[1]));
  // separa os nomes casando, a cada passo, o nome de magia mais longo conhecido + parênteses opcionais
  const magiasTxt = JSON.parse(fs.readFileSync(path.join(PROJ, 'dados', 'fonte', 'magias.texto.json'), 'utf8')).magias;
  const nomesMagia = magiasTxt.map((m) => m.nome).sort((x, y) => y.length - x.length);
  const nomes = [];
  let resto = nomesTxt.trim();
  while (resto) {
    const nm = nomesMagia.find((n) => resto.startsWith(n) && (resto.length === n.length || /[ (]/.test(resto[n.length])));
    if (!nm) { avisos.push('Tabela 8-12: não reconheci "' + resto.slice(0, 40) + '"'); break; }
    let fim = nm.length;
    if (resto.slice(fim).startsWith(' (')) fim = resto.indexOf(')', fim) + 1;
    nomes.push(resto.slice(0, fim));
    resto = resto.slice(fim).trim();
  }
  if (nomes.length !== 38 || faixas.length !== 38 || precos.length !== 38) avisos.push(`Tabela 8-12: ${nomes.length} nomes, ${faixas.length} faixas, ${precos.length} preços`);
  nomes.forEach((n, i) => {
    const base = n.replace(/\s*\(.*$/, '');
    const det = (n.match(/\((.*)\)$/) || [])[1] || '';
    const mag = magiasTxt.find((m) => m.id === idDe(base));
    if (!mag) avisos.push('poção sem magia conhecida: ' + n);
    const pm = Math.round(Math.sqrt(precos[i] / 30));
    const circulo = mag ? mag.circulo : null;
    const categoria = circulo ? (circulo <= 2 ? 'menor' : circulo <= 4 ? 'medio' : 'maior') : null;
    const forma = /óleo/.test(det) ? 'oleo' : /granada/.test(det) ? 'granada' : 'pocao';
    const x = {
      id: idDe('Poção de ' + n), nome: 'Poção de ' + n, fonte: 'lb', pagina: 341, tipo: 'pocao', categoria, preco: precos[i],
      texto: `Tabela 8-12: Poções — ${n}, T$ ${precos[i].toLocaleString('pt-BR')} (d% ${faixas[i]}).`,
      magia: mag ? mag.id : idDe(base), circulo, pm, forma, rolagem: faixas[i],
    };
    if (det.replace(/^(óleo|granada);?\s*/, '')) x.aprimoramento = det.replace(/^(óleo|granada);?\s*/, '');
    itensMagicos.push(x);
    POCOES.push({ rolagem: faixas[i], id: x.id, preco: precos[i] });
  });
}
secao('lb', 'Acessórios', 'Acessórios Mágicos');
for (const f of fatiasEntre('lb', 'Amuleto da Robustez', 'Vassoura Voadora')) {
  const id = idDe(f.nome);
  const [t, c] = T813[id] ? [T813[id], 'menor'] : T814[id] ? [T814[id], 'medio'] : T815[id] ? [T815[id], 'maior'] : [null, null];
  if (!t) avisos.push('sem preço nas Tabelas 8-13/14/15: ' + f.nome);
  item(f, { tipo: 'acessorio', categoria: c, preco: t ? t.preco : null, rolagem: t ? t.rolagem : null });
}
secao('lb', 'Artefatos');
for (const n of ['A Espada-Deus', 'A Joia da Alma', 'o Baralho do caos', 'o Olho de Sszzaas', 'os Rubis da Virtude']) {
  const a = artefato(pega('lb', n));
  if (a.id === 'baralho-do-caos') a.texto += '\n\n' + baralhoTabela;
}

// ===== Heróis =====
for (const f of fatiasEntre('herois', 'Alvorada', 'Vampírica')) encanto(f, ['arma']);
for (const f of fatiasEntre('herois', 'Adaga da Bruma', 'Punhal das Profundezas')) {
  const t = T38[idDe(f.nome)];
  if (!t) avisos.push('sem preço na Tabela 3-8: ' + f.nome);
  item(f, { tipo: 'arma', categoria: t ? t.categoria : null, preco: t ? t.preco : null, especifico: true });
}
for (const f of fatiasEntre('herois', 'Abissal', 'Vórtice')) encanto(f, ['armadura', 'escudo']);
for (const f of fatiasEntre('herois', 'Armadura das Sombras Profundas', 'Escudo do Trovão')) {
  const t = T39[idDe(f.nome)];
  if (!t) avisos.push('sem preço na Tabela 3-9: ' + f.nome);
  item(f, { tipo: /^Escudo/.test(f.nome) ? 'escudo' : 'armadura', categoria: t ? t.categoria : null, preco: t ? t.preco : null, especifico: true });
}
secao('herois', 'Esotéricos', 'Esotéricos Mágicos');
const EXCLUI = { khalmyrita: ['nimbico'], nimbico: ['khalmyrita'], pulverizante: ['contido'], contido: ['pulverizante'] };
for (const f of fatiasEntre('herois', 'Abafador', 'Verdugo')) { const e = encanto(f, ['esoterico']); if (EXCLUI[e.id]) e.exclui = EXCLUI[e.id]; }
for (const f of fatiasEntre('herois', 'Cajado das Marés', 'Varinha Milenar')) {
  const t = T310[idDe(f.nome)];
  if (!t) avisos.push('sem preço na Tabela 3-10: ' + f.nome);
  item(f, { tipo: 'esoterico', categoria: t ? t.categoria : null, preco: t ? t.preco : null, especifico: true });
}
secao('herois', 'Acessórios', 'Acessórios Mágicos (Heróis)');
secao('herois', 'Encantos para Acessórios');
const PARA_ACESSORIO = { aconchegante: ['vestuario'], ajudante: ['ferramenta'], autoritario: ['vestuario'], compacto: ['ferramenta', 'vestuario'], imaculado: ['vestuario'], insinuante: ['vestuario'], ligeiro: ['ferramenta', 'vestuario'], prontidao: ['ferramenta', 'vestuario'] };
for (const f of fatiasEntre('herois', 'Aconchegante', 'Prontidão')) encanto(f, PARA_ACESSORIO[idDe(f.nome)], { acessorio: true });
for (const f of fatiasEntre('herois', 'Algibeira Mordedora', 'Tomo dos Companheiros')) {
  const t = T311[idDe(f.nome)];
  if (!t) avisos.push('sem preço na Tabela 3-11: ' + f.nome);
  item(f, { tipo: 'acessorio', categoria: t ? t.categoria : null, preco: t ? t.preco : null });
}
const inteligentes = { secoes: [] };
for (const n of ['Itens Inteligentes', 'Criando um Item Mágico Inteligente', 'Ego']) { const s = secao('herois', n); secoes.pop(); inteligentes.secoes.push(s); }
inteligentes.capacidades = { tabela: 'Tabela 3-12: Capacidades de Itens Mágicos Inteligentes', fonte: 'herois', pagina: 270, linhas: [
  { rolagem: '01-25', atributos: 'Int –1, Sab +0, Car –2', sentidos: 'Visão e audição normais', comunicacao: 'Empatia', poderes: 'Um menor' },
  { rolagem: '26-50', atributos: 'Int +0, Sab +1, Car –1', sentidos: 'Visão e audição normais', comunicacao: 'Empatia', poderes: 'Dois menores' },
  { rolagem: '51-75', atributos: 'Int +1, Sab +2, Car +0', sentidos: 'Visão no escuro', comunicacao: 'Fala', poderes: 'Dois menores e um maior' },
  { rolagem: '76-90', atributos: 'Int +2, Sab +3, Car +1', sentidos: 'Percepção às cegas (curto)', comunicacao: 'Fala', poderes: 'Três menores e um maior' },
  { rolagem: '91-00', atributos: 'Int +3, Sab +4, Car +2', sentidos: 'Percepção às cegas (médio)', comunicacao: 'Telepatia', poderes: 'Três menores e dois maiores' },
] };
inteligentes.poderes = { tabela: 'Tabela 3-13: Poderes de Itens Mágicos Inteligentes', fonte: 'herois', pagina: 270, nota: 'Se um mesmo poder for rolado mais de uma vez, ignore e role novamente.',
  menores: [['01-10', 'Pode lançar Adaga Mental'], ['11-15', 'Pode lançar Bênção (apenas no usuário)'], ['16-19', 'Pode lançar Compreensão'], ['20-22', 'Pode lançar Controlar Plantas'],
    ['23-26', 'Pode lançar Criar Ilusão'], ['27-31', 'Pode lançar Disfarce Ilusório'], ['32-33', 'Pode lançar Escuridão'], ['34-36', 'Pode lançar Hipnotismo'], ['37-40', 'Pode lançar Visão Mística'],
    ['41-45', 'Pode lançar Vitalidade Fantasma'], ['46-55', 'Treinado em Conhecimento e Religião'], ['56-65', 'Treinado em Diplomacia e Nobreza'], ['66-75', 'Treinado em Enganação e Jogatina'],
    ['76-80', 'Treinado em Intimidação e Sobrevivência'], ['81-90', 'Treinado em Intuição e Percepção'], ['91-100', 'Treinado em Misticismo']].map(([rolagem, poder]) => ({ rolagem, poder })),
  maiores: [['01-08', 'Pode lançar Augúrio'], ['09-14', 'Pode lançar Campo de Força'], ['15-20', 'Pode lançar Círculo da Justiça'], ['21-26', 'Pode lançar Condição'], ['27-31', 'Pode lançar Controlar Fogo'],
    ['32-40', 'Pode lançar Curar Ferimentos'], ['41-45', 'Pode lançar Desespero Esmagador'], ['46-50', 'Pode lançar Globo da Verdade de Gwen'], ['51-55', 'Pode lançar Ligação Telepática'],
    ['56-60', 'Pode lançar Localização'], ['61-65', 'Pode lançar Purificação'], ['66-75', 'Pode lançar Raio Solar'], ['76-80', 'Pode lançar Soco de Arsenal'], ['81-85', 'Pode lançar Sopro das Uivantes'],
    ['86-90', 'Pode lançar Velocidade'], ['91-100', 'Fornece +1 em um atributo do usuário (defina aleatoriamente)']].map(([rolagem, poder]) => ({ rolagem, poder })) };
inteligentes.ego = { tabela: 'Tabela 3-14: Ego', fonte: 'herois', pagina: 270, linhas: [
  ['Item menor', '5'], ['Item médio', '10'], ['Item maior', '15'], ['Artefato', '20'], ['Cada ponto de atributo', '+1'], ['Cada poder menor', '+1'], ['Cada poder maior', '+2'],
  ['Comunicação por fala', '+1'], ['Comunicação por telepatia', '+2']].map(([caracteristica, pontos]) => ({ caracteristica, pontos })) };
// maldições
const amaldicoados = [];
for (const n of ['Itens Amaldiçoados', 'Removendo Maldições']) { const s = secao('herois', n); secoes.pop(); amaldicoados.push(s); }
for (const f of fatiasEntre('herois', 'Acalentadora', 'Vaidosa')) maldicoes.push({ id: idDe(f.nome), nome: f.nome, fonte: f.livro, pagina: f.pagina, para: ['arma'], texto: corrigir(f) });
for (const f of fatiasEntre('herois', 'Amargo', 'Surrupiado')) maldicoes.push({ id: idDe(f.nome), nome: f.nome, fonte: f.livro, pagina: f.pagina, para: ['armadura', 'escudo', 'acessorio'], texto: corrigir(f) });
{ const s = secao('herois', 'Maldições ou Bênçãos?'); secoes.pop(); amaldicoados.push(s); }
// artefatos de Heróis
const TIPO_ART = {
  'armadura-de-cranio-negro': 'armadura', 'escudo-impervio': 'escudo', kailash: 'arma', 'lorde-enxame': 'arma', 'monoculo-da-verdade': 'acessorio', 'slash-calliber': 'arma',
  'vinganca-de-khinlanas': 'arma', 'wakizashi-da-morte': 'arma', 'espada-deus': 'arma', 'joia-da-alma': 'acessorio', 'baralho-do-caos': 'acessorio', 'olho-de-sszzaas': 'acessorio',
  'rubis-da-virtude': 'outro', 'armadura-risonha': 'armadura', 'calice-dos-deuses': 'acessorio', 'holy-avenger': 'arma', 'rhumnam-a-espada-pistola': 'arma', 'toga-do-reitor': 'acessorio',
  'coroa-da-uniao-purpura': 'acessorio', 'amuleto-do-abutre': 'acessorio', 'rompedor-da-realidade': 'arma',
};
for (const n of ['A Armadura de Crânio Negro', 'O Escudo Impérvio', 'O Kailash', 'Lorde Enxame', 'O Monóculo da Verdade', 'Slash Calliber', 'A Vingança de Khinlanas', 'Wakizashi da Morte']) artefato(pega('herois', n));

// ===== Deuses =====
const DEUSES = ['Aharadak', 'Allihanna', 'Arsenal', 'Azgher', 'Hyninn', 'Kallyadranoch', 'Khalmyr', 'Lena', 'Lin-Wu', 'Marah', 'Megalokk', 'Nimb', 'Oceano', 'Sszzaas', 'Tanna-Toh', 'Tenebra', 'Thwor', 'Thyatis', 'Valkaria', 'Wynna'];
const TIPO_PRECO = /(Acessório|Arma específica|Armadura específica|Escudo específico)\s+(menor|médio|média|maior)(?:,\s*(?:preço\s*)?T\$\s*([\d.]+))?/;
const TIPO_DE = { 'Acessório': 'acessorio', 'Arma específica': 'arma', 'Armadura específica': 'armadura', 'Escudo específico': 'escudo' };
secao('deuses', 'Itens Litúrgicos');
for (const f of fatiasEntre('deuses', 'Cilício Vivo', 'Varinha da Generosidade')) {
  let nome = f.nome, deus = null;
  const fim = DEUSES.find((d) => nome.endsWith(' ' + d));
  if (fim) { deus = fim; nome = nome.slice(0, -fim.length - 1); }
  let texto = corrigir(f);
  const primeiro = texto.split('\n\n')[0];
  if (DEUSES.includes(primeiro)) { if (deus && deus !== primeiro) avisos.push('deus duplo em ' + nome); deus = primeiro; texto = texto.slice(primeiro.length).trim(); }
  if (/Nimb/.test(nome)) deus = 'Nimb';
  if (!deus) avisos.push('item litúrgico sem deus: ' + nome);
  const m = texto.match(TIPO_PRECO);
  if (!m) avisos.push('item litúrgico sem tipo/preço: ' + nome);
  itensMagicos.push({ id: idDe(nome), nome, fonte: 'deuses', pagina: f.pagina, tipo: m ? TIPO_DE[m[1]] : 'outro', categoria: m ? cat(m[2]) : null, preco: m && m[3] ? num(m[3]) : null, texto, liturgico: true, deus, ...(m && m[1] !== 'Acessório' ? { especifico: true } : {}) });
}
// armas e itens dos avatares (artefatos) e itens em quadros de ameaças divinas
const TIPO_AVATAR = { 'armadura-de-arsenal': 'armadura', 'martelo-dos-trovoes': 'arma', labareda: 'arma', 'mensageiro-do-deserto': 'arma', 'raio-de-sol': 'arma', 'falso-amigo': 'arma', kaminari: 'arma', 'veu-do-desejo': 'acessorio', 'dente-do-leviata': 'arma', inoculadora: 'arma', 'robe-professoral': 'acessorio', exploradora: 'arma', 'belo-presente': 'arma' };
const DEUS_AVATAR = { 'armadura-de-arsenal': 'Arsenal', 'martelo-dos-trovoes': 'Arsenal', labareda: 'Azgher', 'mensageiro-do-deserto': 'Azgher', 'raio-de-sol': 'Azgher', 'falso-amigo': 'Hyninn', kaminari: 'Lin-Wu', 'veu-do-desejo': 'Marah', 'dente-do-leviata': 'Oceano', inoculadora: 'Sszzaas', 'robe-professoral': 'Tanna-Toh', exploradora: 'Valkaria', 'belo-presente': 'Wynna' };
for (const n of ['Armadura de Arsenal', 'Martelo dos Trovões', 'Labareda', 'Mensageiro do Deserto', 'Raio de Sol', 'Falso Amigo', 'Kaminari', 'Véu do Desejo', 'Dente do Leviatã', 'Inoculadora', 'Robe Professoral', 'Exploradora', 'Belo Presente']) {
  const a = artefato(pega('deuses', n));
  a.tipo = TIPO_AVATAR[a.id]; a.deus = DEUS_AVATAR[a.id]; a.avatar = true;
}
{
  const k = pega('deuses', 'Kazidhaan');
  item(k, { tipo: 'arma', categoria: null, preco: null, especifico: true });
  const n = pega('deuses', 'Armadura dos Neladriel');
  const t = corrigir(n); const m = t.match(TIPO_PRECO);
  item(n, { tipo: 'armadura', categoria: m ? cat(m[2]) : null, preco: m && m[3] ? num(m[3]) : null, especifico: true });
}
for (const n of ['A Armadura Risonha', 'O Cálice dos Deuses', 'Holy Avenger', 'Rhumnam, a Espada-Pistola', 'A Toga do Reitor', 'A Coroa da União Púrpura']) artefato(pega('deuses', n));

// ===== Ameaças =====
for (const n of ['Chifre de Unicórnio', 'Fragmento de Filactério', 'Grilhão de Descrença', 'pilão ConspurcadO', 'Pistola Demoníaca', 'Uyzrrak Da’ukthra']) {
  const f = pega('ameacas', n);
  const nome = n === 'pilão ConspurcadO' ? 'Pilão Conspurcado' : n;
  const t = corrigir(f); const m = t.match(TIPO_PRECO);
  if (!m) avisos.push('Ameaças sem tipo/preço: ' + nome);
  item(f, { nome, tipo: m ? TIPO_DE[m[1]] : 'outro', categoria: m ? cat(m[2]) : null, preco: m && m[3] ? num(m[3]) : null, ...(m && m[1] !== 'Acessório' ? { especifico: true } : {}) });
}
for (const n of ['Amuleto do Abutre', 'Rompedor da Realidade']) artefato(pega('ameacas', n));
{
  const f = pega('ameacas', 'Lancinante Revisado');
  encanto(f, ['arma'], { opcional: true, substitui: 'lancinante' });
}
// Adaga da Tormenta (LB p. 315, repetida em Ameaças p. 56)
itensMagicos.push({ id: 'adaga-da-tormenta', nome: 'Adaga da Tormenta', fonte: 'lb', pagina: 315, tipo: 'arma', categoria: null, preco: null,
  texto: trecho('lb', 315, 'Esta é uma arma mágica específica', 'gasta uma ação de movimento.'), especifico: true, outrasMencoes: [{ fonte: 'ameacas', pagina: 56 }] });

// ===== Coração de Rubi =====
{
  for (const [n, tipo] of [['Pingente da Sereia Adormecida', 'acessorio'], ['Cálices Encantados de Mulk', 'acessorio'], ['Adaga do Último Suspiro', 'arma'], ['Manoplas do Mestre Moldador', 'acessorio']])
    item(pega('cdr', n), { tipo, categoria: null, preco: null, ...(tipo === 'arma' ? { especifico: true } : {}) });
  const p60 = pega('cdr', 'Pulmão da Montanha');
  const p66 = pega('cdr', 'Parvathar, o Pulmão da Montanha');
  artefatos.push({ id: 'parvathar-o-pulmao-da-montanha', nome: 'Parvathar, o Pulmão da Montanha', fonte: 'cdr', pagina: 66, tipo: 'acessorio', texto: corrigir(p60) + '\n\n' + corrigir(p66), outrasMencoes: [{ fonte: 'cdr', pagina: 60 }] });
  item(pega('cdr', 'As Armaduras Rubras'), { nome: 'Armaduras Rubras', tipo: 'armadura', categoria: null, preco: null });
  item(pega('cdr', 'As Armas de Rhond'), { nome: 'Armas de Rhond', tipo: 'arma', categoria: null, preco: null });
  itensMagicos.push({ id: 'manopla-ana-de-aco-rubi', nome: 'Manopla anã de aço-rubi', fonte: 'cdr', pagina: 39, tipo: 'arma', categoria: null, preco: null,
    texto: trecho('cdr', 39, 'Aqui há uma manopla anã de aço-rubi', 'por uma rodada).') });
  itensMagicos.push({ id: 'apito-da-nuvem-de-raisenzan', nome: 'Apito da nuvem de Raisenzan', fonte: 'cdr', pagina: 68, tipo: 'acessorio', categoria: null, preco: null,
    texto: trecho('cdr', 68, 'O dragão entrega ao grupo um apito', 'retornar até Ozora.') });
  itensMagicos.push({ id: 'hariken', nome: 'Hariken', fonte: 'cdr', pagina: 92, tipo: 'arma', categoria: null, preco: null, especifico: true,
    texto: trecho('cdr', 92, 'Muramune está muito cansado', 'formidável e veloz.') });
  itensMagicos.push({ id: 'espada-da-tormenta', nome: 'Espada da Tormenta', fonte: 'cdr', pagina: 123, tipo: 'arma', categoria: null, preco: null, especifico: true,
    texto: trecho('cdr', 123, 'Esta arma possui lâmina', 'ser desarmada.') });
  artefatos.push({ id: 'coracao-de-rubi', nome: 'Coração de Rubi', fonte: 'cdr', pagina: 127, tipo: 'arma',
    texto: trecho('cdr', 127, 'Este artefato era o coração', 'por 1d4 rodadas.') });
}

// ===== Atlas (menções; só a Tatuagem Mística tem regra) =====
const lore = (campos, partes) => {
  const texto = partes.map(([l, p, de, ate, pf]) => trecho(l, p, de, ate, pf)).join('\n\n');
  return { ...campos, texto, semRegras: true };
};
itensMagicos.push(
  lore({ id: 'espada-de-tahafett', nome: 'Espada de Tahafett', fonte: 'atlas', pagina: 141, tipo: 'arma', categoria: null, preco: null },
    [['atlas', 141, 'Tahafett adotou como “arma eleita”', 'desbravar o selvagem território local.'], ['atlas', 141, 'Supõe-se que o feitiço será desfeito', 'novo portador da arma.']]),
  lore({ id: 'chaethllan', nome: 'Chaethllan', fonte: 'atlas', pagina: 153, tipo: 'arma', categoria: null, preco: null },
    [['atlas', 153, 'No comando do exército está o gigante Nollyan', 'não passa de uma ferramenta.']]),
  lore({ id: 'pingente-de-cristal-de-gardillon', nome: 'Pingente de cristal de Gardillon', fonte: 'atlas', pagina: 156, tipo: 'acessorio', categoria: null, preco: null },
    [['atlas', 156, 'Sabendo que o humano era um bardo', 'ideias para suas obras.']]),
  lore({ id: 'chave-de-wynna', nome: 'Chave de Wynna', fonte: 'atlas', pagina: 162, tipo: 'acessorio', categoria: null, preco: null },
    [['atlas', 162, 'Há também o item mágico Chave de Wynna', 'mesmo efeito e propósito.']]),
  lore({ id: 'carthalkan', nome: 'Carthalkan', fonte: 'atlas', pagina: 29, tipo: 'arma', categoria: null, preco: null, outrasMencoes: [{ fonte: 'atlas', pagina: 178 }, { fonte: 'atlas', pagina: 236 }] },
    [['atlas', 29, 'Von Krauser sobreviveu, mas teve sua espinha partida', 'e precisou recuar.'], ['atlas', 178, 'O golpe, infligido por Lothar Algherulff', 'jamais teria curado.'],
      ['atlas', 236, 'Séculos após sua fundação', 'a poderosa Espada Cristalina.']]),
  lore({ id: 'tomo-da-travessia', nome: 'Tomo da Travessia', fonte: 'atlas', pagina: 197, tipo: 'outro', categoria: null, preco: null },
    [['atlas', 197, 'De capa ordinária', 'bruxa louca Hangpharstyth.']]),
  lore({ id: 'avir', nome: 'Avir', fonte: 'atlas', pagina: 204, tipo: 'arma', categoria: null, preco: null },
    [['atlas', 204, 'Narsogg carrega sempre consigo Avir', 'fêmur de sua própria irmã.']]),
  lore({ id: 'anel-de-zharifor', nome: 'Anel de Zharifor', fonte: 'atlas', pagina: 261, tipo: 'acessorio', categoria: null, preco: null },
    [['atlas', 261, 'Atualmente, sabe-se de dois itens', 'território da Supremacia Purista.']]),
  lore({ id: 'disco-dos-tres', nome: 'Disco dos Três', fonte: 'atlas', pagina: 304, tipo: 'outro', categoria: null, preco: null, outrasMencoes: [{ fonte: 'atlas', pagina: 354 }] },
    [['atlas', 304, 'Aqui também se situam as Cavernas Escuras', 'mítico Disco dos Três.'], ['atlas', 354, 'Ainda, aqui também estaria uma das peças', 'entre outras sagas heroicas.']]),
  lore({ id: 'artefato-de-cross', nome: 'Artefato de Cross', fonte: 'atlas', pagina: 311, tipo: 'arma', categoria: null, preco: null },
    [['atlas', 311, 'Dizem que, alguns anos atrás', 'pistoleiros bêbados…']]),
  lore({ id: 'anel-da-libertacao', nome: 'Anel da Libertação', fonte: 'atlas', pagina: 319, tipo: 'acessorio', categoria: null, preco: null },
    [['atlas', 319, 'Rumou disfarçado a Triunphus', 'o Anel da Libertação.'], ['atlas', 319, 'A maior ironia (e maior crueldade)', 'de volta à vida infinitamente.']]),
  lore({ id: 'furia', nome: 'Fúria', fonte: 'atlas', pagina: 358, tipo: 'arma', categoria: null, preco: null },
    [['atlas', 358, 'Carrega sempre consigo Fúria', 'outras criaturas marinhas.', 359]]),
  lore({ id: 'espada-de-luz-de-norm', nome: 'Espada de luz de Norm', fonte: 'atlas', pagina: 433, tipo: 'arma', categoria: null, preco: null },
    [['atlas', 433, 'Mas então, muito perto do Castelo Donovan', 'Khalmyr o trouxera de volta para casa.']]),
  lore({ id: 'machado-zakharin', nome: 'Machado Zakharin', fonte: 'atlas', pagina: 466, tipo: 'arma', categoria: null, preco: null, outrasMencoes: [{ fonte: 'atlas', pagina: 141 }] },
    [['atlas', 466, '17) Fabricar ou ostentar réplicas', 'machado Zakharin.'], ['atlas', 141, 'Como a capital Zakharin abriga o famoso machado', 'maior o status da cidade.']]),
);
{
  const a = trecho('atlas', 91, 'Suas armas e armaduras são tratadas', 'conchas encantadas, que');
  const b = trecho('atlas', 91, 'podem soprar para chamar', 'reforços magicamente.');
  itensMagicos.push({ id: 'conchas-encantadas-da-patrulha-costeira', nome: 'Conchas encantadas da Patrulha Costeira', fonte: 'atlas', pagina: 91, tipo: 'acessorio', categoria: null, preco: null, texto: a + ' ' + b, semRegras: true });
}
{
  // Tatuagem Mística: único item do Atlas com regra. O bruto traz "1o círculo" e "atributochave" (perda de formatação); corrigido para "1º" e "atributo-chave".
  const t = trecho('atlas', 479, 'Os tatuadores tamalus de Khubar', 'e assim progressivamente).').replace('1o círculo', '1º círculo').replace('atributochave', 'atributo-chave');
  itensMagicos.push({ id: 'tatuagem-mistica', nome: 'Tatuagem Mística', fonte: 'atlas', pagina: 479, tipo: 'acessorio', categoria: null, preco: 1000, texto: t, regraPreco: 'T$ 1.000 × número de tatuagens místicas (a 1ª custa T$ 1.000, a 2ª T$ 2.000...)' });
}
artefatos.push(
  lore({ id: 'taca-da-centelha', nome: 'Taça da Centelha', fonte: 'atlas', pagina: 116, tipo: 'acessorio' }, [['atlas', 116, 'O campeão de cada modalidade é premiado', 'a seu conquistador.']]),
  lore({ id: 'globo-de-pedra-esverdeada', nome: 'Globo de pedra esverdeada', fonte: 'atlas', pagina: 153, tipo: 'outro' }, [['atlas', 153, 'Embora esteja dentro da árvore', 'esverdeada e reluzente.']]),
  lore({ id: 'rosa-de-cristal', nome: 'Rosa de Cristal', fonte: 'atlas', pagina: 153, tipo: 'outro' }, [['atlas', 153, 'Talvez a mais notória e poderosa seja a Rosa de Cristal', 'tornando a flor um artefato único.']]),
  lore({ id: 'lanca-rubra', nome: 'Lança Rubra', fonte: 'atlas', pagina: 261, tipo: 'arma' }, [['atlas', 261, 'Atualmente, sabe-se de dois itens', 'território da Supremacia Purista.']]),
  lore({ id: 'coracao-de-allihanna', nome: 'Coração de Allihanna', fonte: 'atlas', pagina: 280, tipo: 'outro' },
    [['atlas', 280, 'Gavius Satenius Pellerius', 'ansiava pela conquista como poucos.'], ['atlas', 280, 'O poder do Coração de Allihanna', 'vindas do Reino de Allihanna.']]),
  lore({ id: 'coracao-do-oceano', nome: 'Coração do Oceano', fonte: 'atlas', pagina: 358, tipo: 'outro', outrasMencoes: [{ fonte: 'deuses', pagina: 197 }, { fonte: 'deuses', pagina: 199 }] },
    [['atlas', 358, 'Em tempos recentes, espalhou-se', 'especialmente nos tesouros.'], ['deuses', 197, 'Rumores sobre um artefato chamado Coração do Oceano', 'ainda mais o enigma.'],
      ['deuses', 199, 'Encontrar o suposto Coração do Oceano', 'é a chave para a resposta.']]),
  lore({ id: 'lamparinas-de-sattar', nome: 'Lamparinas de Sattar', fonte: 'atlas', pagina: 376, tipo: 'outro' },
    [['atlas', 376, 'Encomendou seis lamparinas de ouro', 'atender a todos os desejos de seu portador.'], ['atlas', 376, 'Em seu ato final antes da derrota', 'recantos desconhecidos de Arton.']]),
  lore({ id: 'taca-de-kally', nome: 'Taça de Kally', fonte: 'atlas', pagina: 441, tipo: 'acessorio' }, [['atlas', 441, 'Durante o festival ocorre um torneio', 'associado ao Deus dos Dragões.']]),
);

// tipos e menções dos artefatos com regra
const MENCOES = {
  'joia-da-alma': [{ fonte: 'atlas', pagina: 18 }], 'rubis-da-virtude': [{ fonte: 'atlas', pagina: 20 }, { fonte: 'deuses', pagina: 247 }], 'espada-deus': [{ fonte: 'atlas', pagina: 37 }],
  'olho-de-sszzaas': [{ fonte: 'atlas', pagina: 40 }], 'rhumnam-a-espada-pistola': [{ fonte: 'lb', pagina: 382 }, { fonte: 'atlas', pagina: 41 }, { fonte: 'atlas', pagina: 408 }],
  'coroa-da-uniao-purpura': [{ fonte: 'atlas', pagina: 274 }],
};
for (const a of artefatos) {
  if (!a.tipo && TIPO_ART[a.id]) a.tipo = TIPO_ART[a.id];
  if (!a.tipo) avisos.push('artefato sem tipo: ' + a.id);
  if (MENCOES[a.id]) a.outrasMencoes = MENCOES[a.id];
}

// ---------------- conferências ----------------
const sobras = fatias.filter((x) => !x.usada && !x.descarte && !['Punhal das profundezas'].includes(x.nome));
if (sobras.length) avisos.push('fatias não usadas: ' + sobras.map((x) => x.livro + ' ' + x.nome).join(', '));
for (const col of [encantos, itensMagicos, artefatos]) {
  const vistos = new Set();
  col.forEach((x) => { if (vistos.has(x.id)) avisos.push('id repetido: ' + x.id); vistos.add(x.id); if (!x.texto) avisos.push('sem texto: ' + x.id); });
}
for (const x of [...encantos, ...itensMagicos, ...artefatos, ...secoes, ...maldicoes]) {
  if (/Pré-requisito:/.test(x.texto) && x.preRequisito) avisos.push('pré-requisito ainda no texto: ' + x.id);
  if (/Tabela \d+-\d+:/.test(x.texto) && !/(role|veja|Veja|na Tabela|da Tabela|pela Tabela|^Tabela 8-12)/.test(x.texto)) avisos.push('resto de tabela? ' + x.id);
  x.texto.split('\n\n').forEach((p) => { if (/^[a-zà-ú]/.test(p)) avisos.push(`parágrafo minúsculo em ${x.id}: ${p.slice(0, 50)}`); });
}

// ---------------- regras ----------------
const regrasItensMagicos = {
  secoes,
  categorias: {
    fonte: 'lb', paginas: [333, 334],
    menor: { encantos: 1, cdFabricar: 30, sacrificioPM: 1, bonusPVRD: 10, resistencia: 5 },
    medio: { encantos: 2, cdFabricar: 40, sacrificioPM: 2, bonusPVRD: 20, resistencia: 10 },
    maior: { encantos: 3, cdFabricar: 50, sacrificioPM: 3, bonusPVRD: 40, resistencia: 20 },
  },
  precoEncantos: { tabela: 'Tabela 8-7: Preço de Encantos', fonte: 'lb', pagina: 334, linhas: [{ encantos: 1, preco: 18000, cd: 10 }, { encantos: 2, preco: 36000, cd: 15 }, { encantos: 3, preco: 72000, cd: 20 }] },
  usoUnico: {
    fonte: 'lb', paginas: [333, 341], precoPorPM: 'T$ 30 × PM²', cdFabricar: '20 + PM', categoriaPorCirculo: { 1: 'menor', 2: 'menor', 3: 'medio', 4: 'medio', 5: 'maior' },
    leituraPergaminho: 'conhecer a magia ou Misticismo CD 20 + custo em PM',
  },
  tabelas: {
    encantosArmas: { tabela: 'Tabela 8-8: Armas Mágicas', fonte: 'lb', pagina: 336, nota: '*Conta como dois encantos. Para itens menores, role novamente. 91-100: arma específica (Tabela 8-9).',
      linhas: Object.entries(T88).map(([id, v]) => ({ rolagem: v.rolagem, id, resumo: v.resumo })) },
    armasEspecificas: { tabela: 'Tabela 8-9: Armas Específicas', fonte: 'lb', pagina: 337, linhas: Object.entries(T89).map(([id, v]) => ({ rolagem: v.rolagem, id, preco: v.preco })) },
    encantosArmaduras: { tabela: 'Tabela 8-10: Armaduras & Escudos Mágicos', fonte: 'lb', pagina: 339, nota: '1Apenas escudos. Para armaduras, role novamente. 2Conta como dois encantos. Para itens menores, role novamente. 91-100: item específico (Tabela 8-11).',
      linhas: Object.entries(T810).map(([id, v]) => ({ rolagem: v.rolagem, id, resumo: v.resumo })) },
    armadurasEspecificas: { tabela: 'Tabela 8-11: Armaduras & Escudos Específicos', fonte: 'lb', pagina: 340, linhas: Object.entries(T811).map(([id, v]) => ({ rolagem: v.rolagem, id, preco: v.preco })) },
    pocoes: { tabela: 'Tabela 8-12: Poções', fonte: 'lb', pagina: 341, linhas: POCOES },
    acessoriosMenores: { tabela: 'Tabela 8-13: Acessórios Menores', fonte: 'lb', pagina: 342, linhas: Object.entries(T813).map(([id, v]) => ({ rolagem: v.rolagem, id, preco: v.preco })) },
    acessoriosMedios: { tabela: 'Tabela 8-14: Acessórios Médios', fonte: 'lb', pagina: 343, linhas: Object.entries(T814).map(([id, v]) => ({ rolagem: v.rolagem, id, preco: v.preco })) },
    acessoriosMaiores: { tabela: 'Tabela 8-15: Acessórios Maiores', fonte: 'lb', pagina: 343, linhas: Object.entries(T815).map(([id, v]) => ({ rolagem: v.rolagem, id, preco: v.preco })) },
  },
  itensInteligentes: inteligentes,
  itensAmaldicoados: { secoes: amaldicoados, maldicoes },
};

const saida = { encantos, itensMagicos, artefatos, regrasItensMagicos };
fs.writeFileSync(path.join(PROJ, 'dados', 'fonte', 'itens-magicos.texto.json'), JSON.stringify(saida, null, 1) + '\n');
const porLivro = {};
for (const [nomeCol, col] of [['encantos', encantos], ['itensMagicos', itensMagicos], ['artefatos', artefatos], ['maldicoes', maldicoes]]) col.forEach((x) => { porLivro[x.fonte] = porLivro[x.fonte] || {}; porLivro[x.fonte][nomeCol] = (porLivro[x.fonte][nomeCol] || 0) + 1; });
console.log('encantos', encantos.length, 'itensMagicos', itensMagicos.length, 'artefatos', artefatos.length, 'secoes', secoes.length, 'maldicoes', maldicoes.length);
console.log(JSON.stringify(porLivro));
console.log('sem preço:', itensMagicos.filter((x) => x.preco == null && !x.semRegras && !x.generico).map((x) => x.id).join(', '));
if (avisos.length) console.log('AVISOS:\n' + avisos.join('\n'));
