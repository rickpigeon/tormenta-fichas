// Monta dados/fonte/classes-lb1.texto.json a partir das fatias do recortador (fatias.json, saída de
// `node ferramentas/fatiar.mjs --plano dados/fonte/_tmp/classes-lb1/plano.json`).
// Uso (na pasta do projeto): node dados/fonte/_tmp/classes-lb1/montar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const plano = JSON.parse(fs.readFileSync(path.join(AQUI, 'plano.json'), 'utf8'));
const fatias = JSON.parse(fs.readFileSync(path.join(AQUI, 'fatias.json'), 'utf8'));

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const avisos = [];

// Tabela 1-3 (LB p. 32): atributo principal e descrição curta
const TABELA_1_3 = {
  arcanista: ['Inteligência ou Carisma', 'Um conjurador de magias arcanas, por meio de estudo, um foco ou dom natural.'],
  barbaro: ['Força', 'Um combatente primitivo, que usa fúria e instintos para destruir seus inimigos.'],
  bardo: ['Carisma', 'Um artista errante e faz-tudo versátil, sempre com a solução certa para cada ocasião.'],
  bucaneiro: ['Destreza', 'Um navegador inconsequente e galante, sempre em busca de ouro ou emoção.'],
  cacador: ['Força ou Destreza', 'Um exterminador de monstros e mestre da sobrevivência em áreas selvagens.'],
  cavaleiro: ['Força', 'Um combatente honrado, especializado em suportar dano e proteger os outros.'],
  clerigo: ['Sabedoria', 'Servo de um dos deuses de Arton, usa poderes divinos para defender seus ideais.'],
  druida: ['Sabedoria', 'Guardião do mundo natural e devoto das forças selvagens, naturais ou monstruosas.'],
};
// legendas de ilustração e restos de tabela que caem no meio da descrição
const LEGENDAS = ['Ripp. Sua magia', 'Klunc, o bárbaro.', 'Senomar. Música', 'Nível 1º 2º', 'Nargom. Capitão', 'Enver. Alguém', 'Orion Drake. Nem dor', 'Vanessa Drake. Clériga', 'Oihana e Presa Ligeira.'];
// última linha de cada tabela de classe (o que vier depois dela no mesmo trecho é continuação de outra entrada)
const FIM_TABELA = {
  arcanista: 'Alta arcana, poder de arcanista', barbaro: 'Fúria titânica, poder de bárbaro', bardo: 'Artista completo, poder de bardo',
  bucaneiro: 'Poder de bucaneiro, sorte de Nimb', cacador: 'Mestre caçador, poder de caçador', cavaleiro: 'Bravura final, poder de cavaleiro',
  clerigo: 'Mão da divindade, poder de clérigo', druida: 'Força da natureza, poder de druida',
};
// quadros laterais: onde a continuação da entrada interrompida começa, e a que poderes o quadro se junta
const QUADROS = {
  'Familiares Arcanos': { anexar: ['familiar'] },
  'Animais Totêmicos': { continua: 'menos (você', em: 'espirito-inquebravel', anexar: ['totem-espiritual'] },
  'Músicas de Bardo': { anexar: ['musica-balada-fascinante', 'musica-cancao-assustadora', 'musica-melodia-curativa'] },
  Bravatas: { anexar: ['bravata-audaz', 'bravata-imprudente'] },
  Armadilhas: { anexar: ['armadilha-arataca', 'armadilha-espinhos', 'armadilha-laco', 'armadilha-rede'] },
  'Posturas de Combate': { anexar: ['postura-de-combate-ariete-implacavel', 'postura-de-combate-castigo-de-ferro', 'postura-de-combate-foco-de-batalha', 'postura-de-combate-muralha-intransponivel', 'postura-de-combate-provocacao-petulante', 'postura-de-combate-torre-inabalavel'] },
  'As Ordens de Cavalaria de Arton': { anexar: [] },
  Missas: { continua: '(Vontade CD Sab', em: 'canalizar-energia-positiva-negativa', anexar: ['missa-bencao-da-vida', 'missa-chamado-as-armas', 'missa-elevacao-do-espirito', 'missa-escudo-divino', 'missa-superar-as-limitacoes'] },
  'Companheiro Animal': { continua: 'ao limite de parceiros', em: 'companheiro-animal', anexar: ['companheiro-animal'] },
  'Forma Selvagem': { anexar: ['forma-selvagem'] },
};
const FORMAS = ['Forma Ágil', 'Forma Feroz', 'Forma Resistente', 'Forma Sorrateira', 'Forma Veloz'];

// ---------- limpeza de texto ----------
const MAGICA = /([.!?)…])\s+e$/; // ícone de habilidade mágica: um "e" solto no fim do parágrafo
function marcador(texto) {
  let magica = false;
  const ps = texto.split('\n\n').map((p) => { if (MAGICA.test(p)) { magica = true; return p.replace(MAGICA, '$1'); } return p; });
  return { texto: ps.join('\n\n'), magica };
}
// junta parágrafos partidos por quebra de coluna/página
function costurar(t) {
  return t
    .replace(/(\p{L})-\n\n(\p{Ll})/gu, '$1$2')
    .replace(/([^.:;!?)\]”"*\n])\n\n(?!- |• |\*\*)/g, '$1 ')
    .replace(/ {2,}/g, ' ');
}
// marcadores "• " viram itens "- "; rótulo curto vira negrito ("- **Bruxo.** Você...")
function listas(t) {
  return t.split('\n\n').map((p) => {
    if (!p.startsWith('• ')) return p;
    const m = p.match(/^• ([^.,:;]{1,20})\. (.*)$/s);
    if (m && m[1].split(' ').length <= 3) return `- **${m[1]}.** ${m[2]}`;
    return '- ' + p.slice(2);
  }).join('\n\n');
}
const limpar = (t) => listas(costurar(t)).trim();

function separarPreReq(texto) {
  const m = texto.match(/\s*Pré-requisitos?: (.+?)\.(?=\s|$)/s);
  if (!m) return { texto, preRequisito: null };
  return { texto: (texto.slice(0, m.index) + texto.slice(m.index + m[0].length)).replace(/ {2,}/g, ' ').trim(), preRequisito: m[1].trim() };
}

function caracteristicas(t) {
  const plano = t.replace(/\n\n/g, ' ');
  const pega = (re) => { const m = plano.match(re); if (!m) throw new Error('não achei ' + re + ' em ' + plano); return m; };
  const pvTexto = pega(/Pontos de Vida\. (.+?\bpor nível\.)/)[1];
  const pmTexto = pega(/Pontos de Mana\. (.+?\bpor nível\.)/)[1];
  return {
    pvInicial: +pega(/começa com (\d+) pontos de vida/)[1],
    pvNivel: +pega(/ganha (\d+) PV/)[1],
    pmNivel: +pega(/(\d+) PM por nível/)[1],
    pvTexto, pmTexto,
    periciasTexto: pega(/Perícias\. (.+?\.)(?= Proficiências\.)/)[1],
    proficienciasTexto: pega(/Proficiências\. (.+?\.)\s*$/)[1],
  };
}

function tabela(classe, t) {
  let s = t.replace(/\n\n/g, ' ');
  const fim = FIM_TABELA[classe];
  const i = s.indexOf(fim);
  if (i < 0) throw new Error('fim da tabela não achado: ' + classe);
  const resto = s.slice(i + fim.length).trim();
  s = s.slice(0, i + fim.length).replace(/^Nível\s*/, '').replace(/Habilidades de Classe\s*/, '').trim();
  let linhas;
  if (classe === 'bardo') {
    // os níveis ficaram numa linha à parte; as células vêm em sequência, cada uma começando em maiúscula
    linhas = s.split(/\s(?=[A-ZÀ-Ú])/).map((h, k) => ({ nivel: k + 1, habilidades: h.trim() }));
  } else {
    if (!/^1º /.test(s)) s = '1º ' + s.replace(/^1º\s*/, '');
    const partes = s.split(/(?:^|\s)(\d{1,2})º\s+(?!círculo)/).slice(1);
    linhas = [];
    for (let k = 0; k < partes.length; k += 2) linhas.push({ nivel: +partes[k], habilidades: partes[k + 1].trim() });
  }
  if (linhas.length !== 20 || linhas.some((l, k) => l.nivel !== k + 1)) throw new Error('tabela de ' + classe + ' com ' + linhas.length + ' linhas');
  // 7º nível do cavaleiro: falta a vírgula no texto extraído ("duelo +3 poder de cavaleiro")
  linhas.forEach((l) => { l.habilidades = l.habilidades.replace('duelo +3 poder', 'duelo +3, poder'); });
  return { linhas, resto };
}

// cola a continuação no fim da entrada interrompida (palavra hifenizada, frase no meio ou parágrafo novo)
function emendar(alvo, cont) {
  const base = alvo._bruto.replace(/\s+$/, '');
  if (/\p{L}-$/u.test(base)) alvo._bruto = base.slice(0, -1) + cont;
  else if (/[.!?:]$/.test(base)) alvo._bruto = base + '\n\n' + cont;
  else alvo._bruto = base + ' ' + cont;
}

// ---------- montagem ----------
const classes = [];
let k = 0;
for (const p of plano) {
  const fs_ = fatias.slice(k, k + p.nomes.length);
  k += p.nomes.length;
  fs_.forEach((f, i) => { if (f.nome !== p.nomes[i]) throw new Error(`ordem: esperava ${p.nomes[i]}, veio ${f.nome}`); });
  const id = p.classe;
  const [titulo, carac] = [fs_[0], fs_.find((f) => f.nome === 'Características de Classe')];
  const c = {
    id, nome: titulo.nome, fonte: 'lb', pagina: titulo.pagina,
    descricaoCurta: TABELA_1_3[id][1],
    descricao: null, atributoChave: TABELA_1_3[id][0],
    ...caracteristicas(carac.texto),
    tabela: [], habilidades: [], poderes: [], quadros: [],
  };
  // descrição: sem legendas de ilustração; "X Famosos." vira parágrafo próprio
  let desc = titulo.texto.split('\n\n').filter((par) => !LEGENDAS.some((l) => par.startsWith(l))).join('\n\n');
  desc = costurar(desc).replace(/([.!?]) (\S+ Famosos\. )/, '$1\n\n$2');
  c.descricao = desc.trim();

  const ultimo = () => (c.poderes.length && ultimoTipo === 'poder' ? c.poderes[c.poderes.length - 1] : c.habilidades[c.habilidades.length - 1]);
  let ultimoTipo = null;
  const linhagens = [];
  const pendentesQuadro = [];
  for (const f of fs_.slice(1)) {
    if (f.nome === 'Características de Classe' || f.nome === 'Habilidades de Classe') continue;
    if (f.nome.startsWith('Tabela 1-')) {
      const { linhas, resto } = tabela(id, f.texto);
      c.tabela = linhas;
      if (resto) emendar(ultimo(), resto); // continuação da entrada que a tabela interrompeu
      continue;
    }
    if (QUADROS[f.nome] && !(f.nome === 'Forma Selvagem' && id !== 'druida') && !(f.nome === 'Companheiro Animal' && id !== 'druida')) {
      const q = QUADROS[f.nome];
      let corpo = f.texto;
      if (q.continua) {
        const i = corpo.indexOf(q.continua);
        if (i < 0) throw new Error('continuação não achada em ' + f.nome);
        const cont = corpo.slice(i).trim();
        corpo = corpo.slice(0, i).trim();
        const alvo = [...c.poderes, ...c.habilidades].find((x) => x.id === q.em);
        if (!alvo) throw new Error('alvo da continuação não achado: ' + q.em);
        emendar(alvo, cont);
      }
      if (f.nome === 'Forma Selvagem') corpo = corpo.split('\n\n').map((par) => (FORMAS.includes(par) ? `**${par}**` : par)).join('\n\n');
      c.quadros.push({ id: slug(f.nome), nome: f.nome, pagina: f.pagina, texto: limpar(corpo), anexadoA: q.anexar });
      pendentesQuadro.push(f.nome);
      continue;
    }
    if (/^Linhagem /.test(f.nome)) { linhagens.push({ id: slug(f.nome), nome: f.nome, pagina: f.pagina, _bruto: f.texto }); continue; }
    if (f.nome.startsWith('• ')) {
      const nome = f.nome.slice(2);
      c.poderes.push({ id: slug(nome), nome, pagina: f.pagina, _bruto: f.texto });
      ultimoTipo = 'poder';
    } else {
      c.habilidades.push({ id: slug(f.nome), nome: f.nome, pagina: f.pagina, _bruto: f.texto });
      ultimoTipo = 'habilidade';
    }
  }
  // fecha os textos
  const fechar = (x, comPreReq) => {
    const { texto, magica } = marcador(x._bruto);
    let t = limpar(texto);
    delete x._bruto;
    if (comPreReq) { const r = separarPreReq(t); x.texto = r.texto; x.preRequisito = r.preRequisito; } else x.texto = t;
    if (magica) x.magica = true;
    if (/Pré-requisito/.test(x.texto)) avisos.push(`${id}/${x.id}: ainda tem "Pré-requisito" no texto`);
  };
  c.habilidades.forEach((h) => fechar(h, false));
  c.poderes.forEach((pw) => fechar(pw, true));
  if (linhagens.length) {
    const intro = c.habilidades.find((h) => h.id === 'linhagens-sobrenaturais');
    linhagens.forEach((l) => fechar(l, false));
    intro.texto += '\n\n' + linhagens.map((l) => `**${l.nome}**\n\n${l.texto}`).join('\n\n');
    c.linhagens = linhagens;
  }
  // quadros: o texto do quadro também vai no fim de cada poder que depende dele
  for (const q of c.quadros) for (const pid of q.anexadoA) {
    const pw = c.poderes.find((x) => x.id === pid);
    if (!pw) throw new Error(`quadro ${q.nome}: poder ${pid} não achado em ${id}`);
    pw.texto += `\n\n**${q.nome}** (quadro, p. ${q.pagina})\n\n${q.texto}`;
  }
  classes.push(c);
}
// o Companheiro Animal do caçador remete ao quadro do druida (LB p. 62)
const qCA = classes.find((c) => c.id === 'druida').quadros.find((q) => q.id === 'companheiro-animal');
const caCac = classes.find((c) => c.id === 'cacador').poderes.find((x) => x.id === 'companheiro-animal');
caCac.texto += `\n\n**${qCA.nome}** (quadro, p. ${qCA.pagina})\n\n${qCA.texto}`;

const saida = path.join(RAIZ, 'dados', 'fonte', 'classes-lb1.texto.json');
fs.writeFileSync(saida, JSON.stringify({ classes }, null, 1) + '\n');
for (const c of classes) console.log(`${c.id}: ${c.habilidades.length} habilidades, ${c.poderes.length} poderes, ${c.tabela.length} linhas, ${c.quadros.length} quadros`);
for (const a of avisos) console.log('aviso:', a);
