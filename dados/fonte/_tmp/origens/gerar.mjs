// Gera dados/fonte/origens.texto.json a partir do texto bruto (via ferramentas/fatiar.mjs).
// Uso (na pasta do projeto): node dados/fonte/_tmp/origens/gerar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const kebab = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- planos ----------
// LB: origem e poder único alternados (nome no livro → nome exibido)
const LB = [
  ['Acólito', 'Membro da Igreja'], ['Amigo dos Animais', 'Amigo Especial'], ['Amnésico', 'Lembranças Graduais'],
  ['Aristocrata', ['SangueAzul', 'Sangue Azul']], ['Artesão', 'Frutos do Trabalho'], ['Artista', ['Dom artístico', 'Dom Artístico']],
  ['Assistente de Laboratório', 'Esse Cheiro...'], ['Batedor', 'À Prova de Tudo'], ['Capanga', 'Confissão'],
  ['Charlatão', 'Alpinista Social'], ['Circense', 'Truque de Mágica'], ['Criminoso', 'Punguista'], ['Curandeiro', 'Médico de Campo'],
  ['Eremita', 'Busca Interior'], ['Escravo', 'Desejo de Liberdade'], ['Estudioso', 'Palpite Fundamentado'],
  ['Fazendeiro', 'Água no Feijão'], ['Forasteiro', 'Cultura Exótica'], ['Gladiador', 'Pão e Circo'], ['Guarda', 'Detetive'],
  ['Herdeiro', 'Herança'], ['Herói Camponês', 'Coração Heroico'], ['Marujo', 'Passagem de Navio'], ['Mateiro', 'Vendedor de Carcaças'],
  ['Membro de Guilda', 'Rede de Contatos'], ['Mercador', 'Negociação'], ['Minerador', 'Escavador'], ['Nômade', 'Mochileiro'],
  ['Pivete', ['Quebra-galho', 'Quebra-Galho']], ['Refugiado', 'Estoico'], ['Seguidor', 'Antigo Mestre'], ['Selvagem', 'Vida Rústica'],
  ['Soldado', 'Influência Militar'], ['Taverneiro', 'Gororoba'], ['Trabalhador', 'Esforçado'],
];
const HEROIS = ['Bacharel', 'Boticário', 'Caçador de Ratos', 'Cão de Briga', 'Carcereiro', 'Carpinteiro de Guilda', 'Catador da Catástrofe',
  'Chef Hynne', 'Cirurgião-Barbeiro', 'Citadino Abastado', '#Ofícios Variados', 'Cocheiro', 'Construtor', 'Contrabandista', 'Coureiro', 'Escriba',
  'Espião', 'Ferreiro Guerreiro', 'Freira', 'Goradista', 'Insciente', 'Interrogador', 'Ladrão de Túmulos', 'Menestrel', 'Mensageiro',
  'Náufrago', 'Padeiro', 'Pedinte', 'Pescador', 'Servo', 'Suporte de Tropas'];
// Atlas: [linha do título no livro, nome exibido]; '#' = quadro; '!' = tabela (descartada)
const ATLAS = [
  ['Agricultor Sambur Sambúrdia', 'Agricultor Sambur'], 'Amazona de Hippion', ['Amoque Púrpura Ermos Púrpuras', 'Amoque Púrpura'], 'Anão de Armas',
  'Andarilho Ubaneri', 'Aprendiz de Dragoeiro', ['Aprendiz de Drogadora Galrasia', 'Aprendiz de Drogadora'],
  ['Aristocrata Dai’zenshi Tamu-ra', 'Aristocrata Dai’zenshi'], 'Armeiro Armado', ['Aspirante a herói', 'Aspirante a Herói'], 'Assistente Forense',
  '#Alikunhá', 'Bandoleiro da Fortaleza', 'Barão Arruinado', 'Catador da Cidade Velha', '#Personagens Puristas', 'Cativo das Fadas',
  'Competidor do Circuito', 'Cosmopolita', 'Cria da Favela', ['Criado pelas Voracis Galrasia', 'Criado pelas Voracis'], 'De Outro Mundo',
  '!Região Academia Arcana', ['Descendente colleniano', 'Descendente Colleniano'], 'Desertor da Supremacia', '#Encontrando-se Consigo Mesmo',
  'Duplo Feérico', ['Duyshidakk Infiltrado Tyrondir', 'Duyshidakk Infiltrado'], 'Emissário Ubaneri', 'Escudeiro da Luz',
  ['Escudeiro Solitário Bielefeld', 'Escudeiro Solitário'], ['Estandarte Vivo Ermos Púrpuras', 'Estandarte Vivo'], 'Estudante da Academia',
  'Estudante do Colégio Real', ['Explorador de Ruínas Tyrondir', 'Explorador de Ruínas'], 'Filhote da Revoada', 'Futura Lenda',
  ['Ginete de Tumarkhân Khubar', 'Ginete de Tumarkhân'], 'Grumete Pirata', 'Guardião Glacial',
  ['Iniciado dos Caça-Monstros Sanguinárias', 'Iniciado dos Caça-Monstros'], 'Insurgente Tapistano', 'Irmão sem Esporas', 'Legionário',
  'Lenhador de Tollon', ['Liricista de Lenórienn Lamnor', 'Liricista de Lenórienn'], ['Membro do Principado Sambúrdia', 'Membro do Principado'],
  'Nitamuraniano', ['Nobre Zakharoviano Zakharov', 'Nobre Zakharoviano'], 'Nômade Sar-Allan', 'Pescador Parrudo', 'Plebeu Arcano',
  'Prisioneiro das Catacumbas', 'Procurado: Vivo ou Morto', '#Por um Punhado de Tibares', 'Profeta do Akzath', 'Querido Filho',
  'Rebelde Agitador', ['Receptador das Nuvens Vectora', 'Receptador das Nuvens'], 'Recruta Arcano', 'Recruta da Fênix', 'Sábio Matemático',
  'Selvagem Sanguinário', 'Sucateiro de Batalhas', 'Tamalu', 'Tocado pela Dama Altiva', 'Tocado pelo Indomável', 'Tradicionalista Svalano',
  ['Trapaceiro Ahleniense Ahlen', 'Trapaceiro Ahleniense'], 'Turista da Academia', '#Tatuagem Mística', 'Um com os Kami',
];
// Tabela: Origens Regionais (Atlas p. 473), conferida com o título de região de cada origem
const TABELA_REGIOES = {
  'Academia Arcana': ['Estudante da Academia', 'Turista da Academia'], Ahlen: ['Descendente Colleniano', 'Trapaceiro Ahleniense'],
  Aslothia: ['Querido Filho'], Bielefeld: ['Escudeiro da Luz', 'Escudeiro Solitário'], 'Catacumbas de Leverick': ['Prisioneiro das Catacumbas'],
  'Conflagração do Aço': ['Sucateiro de Batalhas'], Deheon: ['Amazona de Hippion', 'Aspirante a Herói'], Doherimm: ['Anão de Armas'],
  'Ermos Púrpuras': ['Amoque Púrpura', 'Estandarte Vivo'], 'Éter Divino': ['De Outro Mundo'], 'Feudos de Trebuck': ['Barão Arruinado', 'Competidor do Circuito'],
  'Floresta de Tollon': ['Lenhador de Tollon'], Galrasia: ['Aprendiz de Drogadora', 'Criado pelas Voracis'], 'Halak-Tûr': ['Nômade Sar-Allan', 'Sábio Matemático'],
  'Império de Tauron': ['Insurgente Tapistano', 'Legionário'], Khalifor: ['Bandoleiro da Fortaleza'], Khubar: ['Ginete de Tumarkhân', 'Pescador Parrudo', 'Tamalu'],
  Lamnor: ['Filhote da Revoada', 'Liricista de Lenórienn', 'Profeta do Akzath'], 'Montanhas Sanguinárias': ['Iniciado dos Caça-Monstros', 'Selvagem Sanguinário'],
  'Montanhas Uivantes': ['Guardião Glacial'], Moreania: ['Tocado pela Dama Altiva', 'Tocado pelo Indomável'], Namalkah: ['Amazona de Hippion', 'Irmão sem Esporas'],
  'Nova Malpetrim': ['Catador da Cidade Velha', 'Futura Lenda'], Pondsmânia: ['Cativo das Fadas', 'Duplo Feérico'],
  'Repúblicas Livres de Sambúrdia': ['Agricultor Sambur', 'Membro do Principado'], 'Ruínas de Tyrondir': ['Duyshidakk Infiltrado', 'Explorador de Ruínas'],
  Salistick: ['Assistente Forense', 'Estudante do Colégio Real'], Sckharshantallas: ['Aprendiz de Dragoeiro', 'Rebelde Agitador'],
  Smokestone: ['Procurado: Vivo ou Morto'], 'Supremacia Purista': ['Desertor da Supremacia'], Svalas: ['Tradicionalista Svalano'],
  'Tamu-ra': ['Aristocrata Dai’zenshi', 'Um com os Kami'], 'Três Mares': ['Grumete Pirata'], Triunphus: ['Recruta da Fênix'],
  Ubani: ['Andarilho Ubaneri', 'Emissário Ubaneri'], Valkaria: ['Cosmopolita', 'Cria da Favela', 'Nitamuraniano'], Vectora: ['Receptador das Nuvens'],
  Wynlla: ['Plebeu Arcano', 'Recruta Arcano'], Zakharov: ['Armeiro Armado', 'Nobre Zakharoviano'],
};
// quadros do Atlas ligados a origens
const QUADRO_DE = { 'Alikunhá': ['Andarilho Ubaneri', 'Emissário Ubaneri'], 'Personagens Puristas': ['Desertor da Supremacia'], 'Encontrando-se Consigo Mesmo': ['Duplo Feérico'], 'Por um Punhado de Tibares': ['Procurado: Vivo ou Morto'], 'Tatuagem Mística': ['Tamalu'] };

const nomeLivro = (x) => (Array.isArray(x) ? x[0] : x).replace(/^[#!]/, '');
const nomeExib = (x) => (Array.isArray(x) ? x[1] : x).replace(/^[#!]/, '');
const plano = [
  { livro: 'lb', de: 85, ate: 95, nomes: ['Origens', ...LB.flatMap(([o, p]) => [o, nomeLivro(p)]), 'Sua Própria Origem'] },
  { livro: 'herois', de: 46, ate: 53, nomes: ['Novas origens', ...HEROIS.map(nomeLivro)] },
  { livro: 'atlas', de: 470, ate: 479, nomes: ['Origens Regionais', ...ATLAS.map(nomeLivro)] },
];
const arqPlano = path.join(AQUI, 'plano.json');
fs.writeFileSync(arqPlano, JSON.stringify(plano, null, 1));
let saida;
try {
  saida = execFileSync('node', [path.join(RAIZ, 'ferramentas', 'fatiar.mjs'), '--plano', arqPlano], { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
} catch (e) { console.error(e.stderr || e.message); process.exit(1); }
const fatias = JSON.parse(saida);
fs.writeFileSync(path.join(AQUI, 'fatias.json'), JSON.stringify(fatias, null, 1));
const pega = (livro, nome) => {
  const f = fatias.find((x) => x.livro === livro && x.nome === nome);
  if (!f) throw new Error(`não achei ${livro}: ${nome}`);
  return f;
};

// ---------- limpeza ----------
// legendas de arte e quadros que caem no meio das entradas
const LEGENDAS = [
  'Ledd. Ele não conhece seu passado, mas isso não vai pará-lo',
  'A origem de um herói pode ser sua força ou sua fraqueza',
  'Uma forasteira do longínquo Império de Jade',
  'Ingram Brassbones. Uma guilda pode ser valiosa ou um estorvo',
  'Aventureiros podem ter as origens mais surpreendentes',
];
const ROTULO = /^(\*\*|Itens\.|Benefícios?\.|Perícias\.|Poderes\.|Poder Único\.)/;
function paragrafos(texto) {
  let t = texto;
  for (const l of LEGENDAS) t = t.split(l + ' ').join('').split(l).join('');
  let ps = t.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  // Tabela 1-19 (LB p. 87) no meio do Artista
  ps = ps.filter((p) => !/^Origem Acólito Amigo dos Animais/.test(p) && p !== 'Tabela 1-19: Origens' && !/^Benefícios Cura, Religião, Vontade; Medicina/.test(p));
  return ps;
}
function juntar(ps) {
  const out = [];
  for (const p of ps) {
    const ant = out[out.length - 1];
    if (ant && !/[.!?:;)”"…]$/.test(ant) && !/\*\*$/.test(ant) && !ROTULO.test(p)) {
      out[out.length - 1] = /-$/.test(ant) && /^[a-zà-ú]/.test(p) ? ant.slice(0, -1) + p : ant + ' ' + p;
    } else out.push(p);
  }
  // "atributochave": o hífen de fim de linha some no texto bruto (Atlas p. 479)
  return out.map((p) => p.replace(/ {2,}/g, ' ').replace(/ ,/g, ',').replace(/ \./g, '.').replace(/(\d)o círculo/g, '$1º círculo').replace(/atributochave/g, 'atributo-chave'));
}
const tirar = (p, rot) => p.replace(rot, '').trim();

// ---------- LB ----------
const origens = [];
const poderes = [];
for (const [o, pu] of LB) {
  const fo = pega('lb', o);
  const fp = pega('lb', nomeLivro(pu));
  const ps = juntar(paragrafos(fo.texto));
  const iI = ps.findIndex((p) => /^Itens\. /.test(p));
  const iB = ps.findIndex((p) => /^Benefícios\. /.test(p));
  if (iI < 0 || iB < 0 || iB !== ps.length - 1) console.error('LB: estrutura estranha em', o, ps.length, iI, iB);
  const pid = kebab(nomeExib(pu));
  const puTexto = juntar(paragrafos(fp.texto)).join('\n\n');
  const id = kebab(o);
  origens.push({
    id, nome: o, fonte: 'lb', pagina: fo.pagina, tipo: 'comum',
    descricao: ps.slice(0, iI).join('\n\n'),
    itensTexto: tirar(ps[iI], /^Itens\. /),
    beneficiosTexto: tirar(ps[iB], /^Benefícios\. /),
    poderUnico: { id: pid, nome: nomeExib(pu), pagina: fp.pagina, texto: puTexto },
  });
  const pod = { id: pid, nome: nomeExib(pu), fonte: 'lb', pagina: fp.pagina, grupo: 'destino', texto: puTexto, preRequisito: null, origem: id };
  if (pid === 'heranca') pod.repetivel = true; // "Você pode escolher este poder duas vezes" (LB p. 91)
  poderes.push(pod);
}

// ---------- Heróis ----------
const quadrosHerois = [];
const heroisFatias = HEROIS.map((n) => ({ n, f: pega('herois', nomeLivro(n)) }));
// o quadro "Ofícios Variados" (p. 49) corta o Citadino Abastado: o que vem depois do quadro volta para a origem
{
  const iq = heroisFatias.findIndex((x) => x.n === '#Ofícios Variados');
  const q = heroisFatias[iq], cit = heroisFatias[iq - 1];
  const pq = paragrafos(q.f.texto);
  quadrosHerois.push({ nome: 'Ofícios Variados', pagina: q.f.pagina, texto: pq[0] });
  cit.f = { ...cit.f, texto: cit.f.texto + '\n\n' + pq.slice(1).join('\n\n') };
}
for (const { n, f } of heroisFatias) {
  if (n.startsWith('#')) continue;
  const ps = juntar(paragrafos(f.texto));
  const iB = ps.findIndex((p) => /^Benefícios?\. /.test(p));
  const iI = ps.findIndex((p) => /^Itens\. /.test(p));
  if (iI < 0 || iB < 0 || iI !== ps.length - 1 || iB !== iI - 1) console.error('Heróis: estrutura estranha em', n, ps.length, iB, iI);
  origens.push({
    id: kebab(n), nome: n, fonte: 'herois', pagina: f.pagina, tipo: 'heroica',
    descricao: ps.slice(0, iB).join('\n\n'),
    itensTexto: tirar(ps[iI], /^Itens\. /),
    beneficiosTexto: tirar(ps[iB], /^Benefícios?\. /),
  });
}

// ---------- Atlas ----------
const regiaoDe = {};
for (const [r, lista] of Object.entries(TABELA_REGIOES)) for (const o of lista) (regiaoDe[o] = regiaoDe[o] || []).push(r);
const atlasFatias = ATLAS.map((x) => ({ x, n: nomeExib(x), f: { ...pega('atlas', nomeLivro(x)) } }));
const quadros = {};
// conserta os pedaços que os quadros cortaram
const porNome = (n) => atlasFatias.find((a) => a.n === n);
{
  // Alikunhá (p. 471) fica entre o Benefício e os Itens do Assistente Forense
  const q = porNome('Alikunhá'); const pq = paragrafos(q.f.texto);
  quadros['Alikunhá'] = { nome: 'Alikunhá', pagina: q.f.pagina, texto: pq[0] };
  const af = porNome('Assistente Forense'); af.f.texto += '\n\n' + pq.slice(1).join('\n\n');
  // Personagens Puristas (p. 472) corta o Benefício do Catador da Cidade Velha no meio da frase
  const q2 = porNome('Personagens Puristas'); const pq2 = paragrafos(q2.f.texto);
  const k = pq2.findIndex((p) => /^disso ele aumenta/.test(p));
  quadros['Personagens Puristas'] = { nome: 'Personagens Puristas', pagina: q2.f.pagina, texto: juntar(pq2.slice(0, k)).join('\n\n') };
  const cat = porNome('Catador da Cidade Velha'); cat.f.texto += '\n\n' + pq2.slice(k).join('\n\n');
  for (const n of ['Encontrando-se Consigo Mesmo', 'Por um Punhado de Tibares', 'Tatuagem Mística']) {
    const qq = porNome(n); quadros[n] = { nome: n, pagina: qq.f.pagina, texto: juntar(paragrafos(qq.f.texto)).join('\n\n') };
  }
}
const CABECALHOS = new Set(['Deheon, Namalkah', 'Doherimm', 'Ubani', 'Sckharshantallas', 'Zakharov', 'Deheon', 'Salistick', 'Khalifor', 'Trebuck', 'Nova Malpetrim',
  'Pondsmânia', 'Valkaria', 'Éter Divino', 'Ahlen', 'Supremacia', 'Bielefeld', 'Academia Arcana', 'Lamnor', 'Três Mares', 'Uivantes', 'Império de Tauron', 'Namalkah',
  'Tollon', 'Halak-Tûr', 'Khubar', 'Wynlla', 'Leverick', 'Smokestone', 'Aslothia', 'Triunphus', 'sanguinárias', 'Conflagração do Aço', 'Moreania', 'Svalas', 'Tamu-ra']);
for (const { x, n, f } of atlasFatias) {
  const bruto = nomeLivro(x);
  if (bruto.startsWith('Região') || ['Alikunhá', 'Personagens Puristas', 'Encontrando-se Consigo Mesmo', 'Por um Punhado de Tibares', 'Tatuagem Mística'].includes(n)) continue;
  let ps0 = paragrafos(f.texto);
  let cab = bruto !== n ? bruto.slice(n.length).trim() : null; // região na mesma linha do título
  if (!cab) { if (!CABECALHOS.has(ps0[0])) console.error('Atlas: sem cabeçalho de região em', n, '→', ps0[0]); cab = ps0.shift(); }
  const ps = juntar(ps0);
  const iB = ps.findIndex((p) => /^Benefícios?\. /.test(p));
  const iI = ps.findIndex((p) => /^Itens\. /.test(p));
  if (iI < 0 || iB < 0 || iI !== ps.length - 1 || iB !== iI - 1) console.error('Atlas: estrutura estranha em', n, ps.length, iB, iI, ps);
  const regioes = regiaoDe[n];
  if (!regioes) console.error('Atlas: origem fora da tabela', n);
  const reg = {
    id: kebab(n), nome: n, fonte: 'atlas', pagina: f.pagina, tipo: 'regional', regiao: regioes.join(', '), regioes, regiaoCabecalho: cab,
    descricao: ps.slice(0, iB).join('\n\n'),
    itensTexto: tirar(ps[iI], /^Itens\. /),
    beneficiosTexto: tirar(ps[iB], /^Benefícios?\. /),
  };
  const qs = Object.entries(QUADRO_DE).filter(([, l]) => l.includes(n)).map(([q]) => quadros[q]);
  if (qs.length) reg.quadros = qs;
  origens.push(reg);
}

// ---------- regras gerais ----------
function regraLB() {
  const f = pega('lb', 'Origens');
  let t = f.texto;
  t = t.replace(/^Itens de Origem$/m, '**Itens de Origem**').replace(/^Benefícios de Origem$/m, '**Benefícios de Origem**');
  let ps = juntar(paragrafos(t)).map((p) => p.replace(/^(Perícias|Poderes|Poder Único)\. /, '**$1.** '));
  return { fonte: 'lb', pagina: f.pagina, texto: ps.join('\n\n') };
}
const sp = pega('lb', 'Sua Própria Origem');
const fh = pega('herois', 'Novas origens');
const fa = pega('atlas', 'Origens Regionais');
const regraOrigens = {
  id: 'regra-origens', nome: 'Origens',
  comum: { nome: 'Origens', ...regraLB() },
  suaPropriaOrigem: { nome: 'Sua Própria Origem', fonte: 'lb', pagina: sp.pagina, texto: juntar(paragrafos(sp.texto)).join('\n\n') },
  heroica: { nome: 'Novas origens', fonte: 'herois', pagina: fh.pagina, texto: juntar(paragrafos(fh.texto)).join('\n\n'), quadros: quadrosHerois },
  regional: { nome: 'Origens Regionais', fonte: 'atlas', pagina: fa.pagina, texto: juntar(paragrafos(fa.texto)).join('\n\n'), quadros: [quadros['Personagens Puristas']] },
};

// ---------- consertos pontuais (conferidos no texto bruto) ----------
{
  const mg = origens.find((o) => o.id === 'membro-de-guilda');
  // a legenda da arte (Ingram Brassbones) partia a pergunta em dois parágrafos
  mg.descricao = mg.descricao.replace('vasta organização?\n\nOu deixou', 'vasta organização? Ou deixou');
  const dc = origens.find((o) => o.id === 'descendente-colleniano');
  // "–1 PM. e" — letra solta no PDF (Atlas p. 473)
  dc.beneficiosTexto = dc.beneficiosTexto.replace(/ e$/, '');
}

const out = { regraOrigens, origens, poderes };
const destino = path.join(RAIZ, 'dados', 'fonte', 'origens.texto.json');
fs.writeFileSync(destino, JSON.stringify(out, null, 1) + '\n');
const cont = origens.reduce((a, o) => ((a[o.fonte] = (a[o.fonte] || 0) + 1), a), {});
console.log('origens', origens.length, cont, 'poderes', poderes.length, '→', destino);
