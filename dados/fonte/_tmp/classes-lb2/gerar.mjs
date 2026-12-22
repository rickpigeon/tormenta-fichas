// Gera dados/fonte/classes-lb2.texto.json (classes do LB, pp. 64–84: guerreiro a paladino)
// a partir das fatias do recortador (ferramentas/fatiar.mjs) com o plano.json desta pasta.
// Uso (na pasta do projeto): node dados/fonte/_tmp/classes-lb2/gerar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const fatias = JSON.parse(execFileSync(process.execPath, [path.join(RAIZ, 'ferramentas', 'fatiar.mjs'), '--plano', path.join(AQUI, 'plano.json')], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 26 }));

const slug = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const tiraBola = (n) => n.replace(/^•\s*/, '');

// Limpeza comum: ícone de habilidade mágica (letra "e" solta no fim do parágrafo),
// parágrafos partidos por quebra de coluna/página, "°" no lugar de "º", marcadores "•".
function limpar(texto) {
  let magica = false;
  let ps = texto.split('\n\n').map((p) => {
    const q = p.replace(/([.)!?…])\s+e$/, (m, a) => { magica = true; return a; });
    return q.replace(/(\d)°/g, '$1º').trim();
  }).filter(Boolean);
  let t = ps.join('\n\n')
    .replace(/(\p{Ll})-\n\n(?=\p{Ll})/gu, '$1')
    .replace(/([^.:;!?)\]…])\n\n(?=\p{Ll})/gu, '$1 ');
  t = t.split('\n\n').map((p) => p.replace(/^•\s+/, '- ')).join('\n\n');
  return { texto: t, magica };
}

function separarPre(texto) {
  const ps = texto.split('\n\n');
  for (let i = ps.length - 1; i >= 0; i--) {
    const m = ps[i].match(/^([\s\S]*?)\s*Pré-requisitos?:\s*([\s\S]+?)\.?$/);
    if (m) { ps[i] = m[1].trim(); return { texto: ps.filter(Boolean).join('\n\n'), pre: m[2].trim() }; }
  }
  return { texto, pre: null };
}

// Fatias por classe (na ordem do plano)
const plano = JSON.parse(fs.readFileSync(path.join(AQUI, 'plano.json'), 'utf8'));
const grupos = []; let k = 0;
for (const p of plano) { grupos.push(fatias.slice(k, k + p.nomes.length)); k += p.nomes.length; }
if (k !== fatias.length) throw new Error(`fatias: esperava ${k}, veio ${fatias.length}`);
grupos.forEach((g, i) => g.forEach((f, j) => { if (f.nome !== plano[i].nomes[j]) throw new Error(`fatia fora de ordem: ${f.nome} ≠ ${plano[i].nomes[j]}`); }));

const CLASSES = [
  { id: 'guerreiro', nome: 'Guerreiro', pagina: 64, atributoChave: 'Força ou Destreza', legenda: ['Val. Ser duelista urbana'],
    habilidades: ['Ataque Especial', 'Poder de Guerreiro', 'Durão', 'Ataque Extra', 'Campeão'], tabela: 'Tabela 1-13: O Guerreiro' },
  { id: 'inventor', nome: 'Inventor', pagina: 67, atributoChave: 'Inteligência', legenda: ['Marlin e Ray. Nada é mais estranho'],
    habilidades: ['Engenhosidade', 'Protótipo', 'Fabricar Item Superior', 'Poder de Inventor', 'Comerciante', 'Encontrar Fraqueza', 'Fabricar Item Mágico', 'Olho do Dragão', 'Obra-Prima'], tabela: 'Tabela 1-14: O Inventor' },
  { id: 'ladino', nome: 'Ladino', pagina: 72, atributoChave: 'Destreza ou Inteligência', legenda: ['Leon Galtran. Roubar bolsas'],
    habilidades: ['Ataque Furtivo', 'Especialista', 'Evasão', 'Poder de Ladino', 'Esquiva Sobrenatural', 'Olhos nas Costas', 'Evasão Aprimorada', 'A Pessoa Certa para o Trabalho'], tabela: 'Tabela 1-15: O Ladino', tabelaCorrida: true },
  { id: 'lutador', nome: 'Lutador', pagina: 75, atributoChave: 'Força', legenda: [],
    habilidades: ['Briga', 'Golpe Relâmpago', 'Poder de Lutador', 'Casca Grossa', 'Golpe Cruel', 'Golpe Violento', 'Dono da Rua'], tabela: 'Tabela 1-16: O Lutador' },
  { id: 'nobre', nome: 'Nobre', pagina: 78, atributoChave: 'Carisma', legenda: ['Lady Ayleth. Nobreza não está'],
    habilidades: ['Autoconfiança', 'Espólio', 'Orgulho', 'Poder de Nobre', 'Palavras Afiadas', 'Riqueza', 'Gritar Ordens', 'Presença Aristocrática', 'Realeza'], tabela: 'Tabela 1-17: O Nobre', tabelaCorrida: true },
  { id: 'paladino', nome: 'Paladino', pagina: 81, atributoChave: 'Força e Carisma', legenda: ['Lothar Algherulff, herói da Guerra Artoniana'],
    habilidades: ['Abençoado', 'Código do Herói', 'Golpe Divino', 'Cura pelas Mãos', 'Poder de Paladino', 'Aura Sagrada', 'Bênção da Justiça', 'Vingador Sagrado'], tabela: 'Tabela 1-18: O Paladino' },
];

// Quadros (caixas de texto) e para onde vão: { nome do quadro: [ids de destino] }
const QUADROS = {
  'Efeitos do Golpe Pessoal': { classe: 'guerreiro', destino: ['golpe-pessoal'] },
  'Livro de Fórmulas': { classe: 'inventor', destino: ['alquimista-iniciado'] },
  'Engenhocas': { classe: 'inventor', destino: ['engenhoqueiro'] },
  'Julgamentos Divinos': { classe: 'paladino', destino: (id) => id.startsWith('julgamento-divino-') },
  'Virtudes Paladinescas': { classe: 'paladino', destino: (id) => id.startsWith('virtude-paladinesca-') },
  'Montaria Sagrada': { classe: 'paladino', destino: ['bencao-da-justica'], habilidade: true },
};
const IGNORAR = new Set(['Características de Classe', 'Habilidades de Classe', 'Nível 1º 2º 3º 4º 5º 6º 7º 8º 9º 10º 11º 12º 13º 14º 15º 16º 17º 18º 19º 20º']);

// Descrição do lutador: a p. 75 tem duas colunas contornando a ilustração e o texto bruto
// sai embaralhado; transcrito da página renderizada (lb-p75.png), conferido com os pedaços do bruto.
const DESCRICAO_LUTADOR = [
  'Perigo verdadeiro não é enfrentar a morte com segredos místicos, ou mesmo com armas e armaduras. Perigo verdadeiro é encarar a morte com as mãos nuas, sem proteção e sem treinamento. Apenas alguns heróis triunfam desta forma. São os lutadores.',
  'Lutadores são especialistas em todas as formas de combate desarmado, desde simples socos e chutes até complexas chaves e técnicas de chão. Alguns estudam com mestres, seguindo disciplinas codificadas ao longo de muitas gerações. Outros são apenas desesperados que precisaram aprender a brigar para ficar vivos nos becos escuros ou nos ermos selvagens. Algumas culturas artonianas têm tradições de combate desarmado: Tamu-ra é a mais famosa, mas os minotauros de Tapista também desenvolveram seus próprios métodos de luta esportiva.',
  'Embora pessoas de todo tipo comecem algum tipo de aprendizado em luta desarmada, quem avança no treinamento o suficiente para se tornar um herói costuma ter uma personalidade bem específica. Lutadores devem ser muito perseverantes e resistentes. Não há como dominar sua disciplina sem longas horas de repetição, prática e exercícios. Também não há como aprender a lutar sem ser derrotado inúmeras vezes, sem se ferir muito e conviver com dores todos os dias. Quase todos os lutadores são determinados e teimosos. Com outros lutadores ou com pessoas que precisaram se esforçar muito para triunfar, são humildes e amistosos. Contudo, podem ser vaidosos e arrogantes, principalmente com gente preguiçosa ou privilegiada. Lutadores acostumados a campeonatos e plateias costumam se tornar fanfarrões convencidos.',
  'É raro ver lutadores em cargos de prestígio ou refinamento. A maioria dos lutadores iniciantes se emprega como capanga, leão de chácara ou criminoso comum. Os mais corretos rejeitam usar sua força para intimidar, geralmente sofrendo por causa disso. Um dos únicos caminhos de glória para os lutadores é a competição em arenas. Muitos deles se tornam gladiadores ou competidores em rinhas obscuras e até mesmo ilegais. Nos buracos mais sinistros, esses jogos sangrentos podem envolver lutadores contra mortos-vivos, monstros e até mesmo demônios.',
  'A vida de aventuras é a maior saída da pobreza e do crime para os lutadores. Mesmo que não tenham estudo, fé ou um posto militar, eles têm poder de combate e coragem — coisas muito valorizadas por qualquer grupo de aventureiros. É raro o lutador que não esteja disposto a largar tudo num instante para embarcar em uma missão que possa render ouro e fama. Na verdade, alguns deles rondam tavernas movimentadas em cidades com tradição aventureira, esperando por grupos que precisem de um combatente a mais. A chance de conquistar riqueza através de batalhas e ao mesmo tempo fazer o bem parece um conto de fadas para muitos lutadores com origem miserável.',
  'Poucos heróis são tão focados, confiáveis e prestativos quanto os lutadores. Num campo de batalha sangrento, numa ruela imunda ou numa grande luta de arena, a nobre arte de socar e chutar sempre é útil. E um combatente acostumado a trabalhar duro e apanhar sem reclamar sempre é um companheiro bem-vindo.',
  'Lutadores Famosos. Maquius, Rexthor, Syrion.',
].join('\n\n');

function descricao(c, texto) {
  if (c.id === 'lutador') return DESCRICAO_LUTADOR;
  let ps = limpar(texto).texto.split('\n\n').filter((p) => !c.legenda.some((l) => p.startsWith(l)));
  // "X Famosos." vira parágrafo próprio; a lista de nomes às vezes vem partida em linhas
  let t = ps.join('\n\n').replace(/\s+(\p{Lu}\p{Ll}+ Famosos\.)/u, '\n\n$1');
  t = t.replace(/(\p{Lu}\p{Ll}+ Famosos\.[^\n]*?)((?:\n\n[^\n]+?)*?\.)(?=\n\n|$)/u, (m) => m.replace(/-\n\n/g, '-').replace(/\n\n/g, ' '));
  return t;
}

function caracteristicas(c) {
  const bruto = fatias.filter((f) => f.pagina >= c.pagina && f.pagina <= c.pagina + 4);
  const car = grupos[CLASSES.indexOf(c)].find((f) => f.nome === 'Características de Classe').texto.replace(/\n\n/g, ' ');
  const m = car.match(/começa com (\d+) pontos de vida \+ Constituição e ganha (\d+) PV \+ Constituição por nível\.\s*Pontos de Mana\. (\d+) PM por nível\.\s*Perícias\. (.+?\.)\s*Proficiências\. (.+?\.)\s*$/);
  if (!m) throw new Error('características não lidas: ' + c.id + ' :: ' + car);
  void bruto;
  return { pvInicial: +m[1], pvNivel: +m[2], pmNivel: +m[3], periciasTexto: m[4], proficienciasTexto: m[5] };
}

function tabela(c, texto) {
  let linhas;
  const t = texto.replace(/Nível|Habilidades de Classe/g, ' ').replace(/\s+/g, ' ').trim();
  if (c.tabelaCorrida) {
    // coluna única sem os números (o bruto separa a coluna "Nível"): cada linha começa com maiúscula
    linhas = t.split(/ (?=\p{Lu})/u).map((h, i) => ({ nivel: i + 1, habilidades: h }));
  } else {
    const partes = t.split(/(?:^| )(\d{1,2})º /).filter((x, i) => i > 0);
    linhas = [];
    for (let i = 0; i < partes.length; i += 2) linhas.push({ nivel: +partes[i], habilidades: partes[i + 1].trim() });
  }
  if (linhas.length !== 20 || linhas.some((l, i) => l.nivel !== i + 1)) throw new Error('tabela ruim: ' + c.id + ' ' + JSON.stringify(linhas));
  return linhas;
}

function quadroTexto(nome, f) {
  let { texto, magica } = limpar(f.texto);
  void magica;
  if (nome === 'Efeitos do Golpe Pessoal') {
    // itens "Amplo (+3 PM). ..." em negrito; os de ícone mágico ganham a marca
    texto = f.texto.split('\n\n').filter((p) => !p.startsWith('Golpe Pessoal só pode')).map((p) => {
      const mag = /([.)])\s+e$/.test(p);
      const q = p.replace(/([.)])\s+e$/, '$1');
      return q.replace(/^([^.]+?\([^)]*\))\.\s+/, '**$1.** ') + (mag ? ' *(Habilidade mágica.)*' : '');
    }).join('\n\n');
  }
  if (nome === 'Engenhocas') {
    texto = texto.replace(/^(Fabricação|Limite de Engenhocas|Ativação|Efeito Mundano|Penalidade de Armadura|Efeitos que Impedem Conjuração)\. /gm, '**$1.** ');
  }
  return `**Quadro: ${nome}** (p. ${f.pagina})\n\n${texto}`;
}

const saida = { classes: [] };
const relato = [];
CLASSES.forEach((c, ci) => {
  const g = grupos[ci];
  const reg = { id: c.id, nome: c.nome, fonte: 'lb', pagina: c.pagina, descricao: null, atributoChave: c.atributoChave, ...caracteristicas(c), tabela: null, habilidades: [], poderes: [] };
  const quadros = [];
  let continuacaoGolpe = null;
  for (const f of g) {
    const nome = tiraBola(f.nome);
    if (IGNORAR.has(f.nome)) continue;
    if (f.nome === c.nome) { reg.descricao = descricao(c, f.texto); continue; }
    if (f.nome === c.tabela) { reg.tabela = tabela(c, f.texto); continue; }
    if (QUADROS[nome]) {
      if (nome === 'Efeitos do Golpe Pessoal') continuacaoGolpe = f.texto.split('\n\n').filter((p) => p.startsWith('Golpe Pessoal só pode')).join(' ');
      quadros.push([nome, f]); continue;
    }
    let bruto = f.texto;
    if (nome === 'Golpe Pessoal') bruto = bruto + ' ' + continuacaoGolpePendente(g);
    const { texto: t0, magica } = limpar(bruto);
    if (c.habilidades.includes(nome)) {
      const h = { id: slug(nome), nome, pagina: f.pagina, texto: t0 };
      if (magica) h.magica = true;
      reg.habilidades.push(h);
    } else if (f.nome.startsWith('• ')) {
      const { texto, pre } = separarPre(t0);
      const p = { id: slug(nome), nome, pagina: f.pagina, texto, preRequisito: pre };
      if (magica) p.magica = true;
      reg.poderes.push(p);
    } else throw new Error('fatia sem destino: ' + c.id + ' / ' + f.nome);
  }
  void continuacaoGolpe;
  // ordem das habilidades = ordem da tabela (Tabela 1-13 a 1-18)
  reg.habilidades.sort((a, b) => c.habilidades.indexOf(a.nome) - c.habilidades.indexOf(b.nome));
  for (const [nome, f] of quadros) {
    const q = QUADROS[nome];
    const lista = q.habilidade ? reg.habilidades : reg.poderes;
    const alvo = lista.filter((x) => (typeof q.destino === 'function' ? q.destino(x.id) : q.destino.includes(x.id)));
    if (!alvo.length) throw new Error('quadro sem destino: ' + nome);
    const txt = quadroTexto(nome, f);
    alvo.forEach((x) => { x.texto += '\n\n' + txt; });
    relato.push(`${c.id}: quadro "${nome}" (p. ${f.pagina}) anexado a ${alvo.map((x) => x.id).join(', ')}`);
  }
  // Bênção da Justiça: as duas opções em negrito
  reg.habilidades.forEach((h) => { h.texto = h.texto.replace(/^- (Égide Sagrada|Montaria Sagrada)\. /gm, '- **$1.** '); });
  if (reg.habilidades.length !== c.habilidades.length) throw new Error('habilidades faltando: ' + c.id);
  if (c.id === 'lutador') reg.descricao = DESCRICAO_LUTADOR;
  saida.classes.push(reg);
  relato.push(`${c.id}: ${reg.habilidades.length} habilidades, ${reg.poderes.length} poderes`);
});

function continuacaoGolpePendente(g) {
  const f = g.find((x) => x.nome === 'Efeitos do Golpe Pessoal');
  return f.texto.split('\n\n').filter((p) => p.startsWith('Golpe Pessoal só pode')).join(' ');
}

fs.writeFileSync(path.join(RAIZ, 'dados', 'fonte', 'classes-lb2.texto.json'), JSON.stringify(saida, null, 1) + '\n');
console.log(relato.join('\n'));
