// Lê o documento "Deusas de Skyfall x Deuses de Tormenta20 e Deuses Menores - Poderes Concedidos.html"
// e grava dados/fonte/deuses-menores.texto.json com:
//   - divindades: os 60 deuses menores do Guia de Deuses Menores (fonte "guia"), com ficha e poder concedido;
//   - poderes: o poder concedido de cada um (grupo "concedido");
//   - mapaOpath: que deuses do Panteão e que deuses menores ficam sob cada divindade de Skyfall (regra da mesa);
//   - regrasMapaOpath: os quadros de regras do documento.
// Os 20 deuses do Panteão e os 3 menores de Deuses de Arton (Gwendolynn, Mauziell, Tibar) já estão no app
// com o texto dos livros: daqui só sai o mapa deles, não o texto.
// Uso: node ferramentas/importar-deuses-menores.mjs "<caminho do .html>"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arq = process.argv[2];
if (!arq) { console.error('uso: node ferramentas/importar-deuses-menores.mjs "<documento.html>"'); process.exit(2); }
const html = fs.readFileSync(path.resolve(arq), 'utf8');

const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slug = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ENT = { amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", nbsp: ' ' };
const texto = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e.toLowerCase()] ?? m)).replace(/\s+/g, ' ').trim();
const problemas = [];

// ---- ids que o app já usa: raças, classes, armas, poderes ----
const lerFonte = (f) => JSON.parse(fs.readFileSync(path.join(raiz, 'dados', 'fonte', f), 'utf8'));
const racasApp = new Set(lerFonte('racas.texto.json').racas.map((r) => r.id));
const eq = lerFonte('equipamento.texto.json');
const armasApp = new Set([...eq.armas.map((a) => a.id), ...lerFonte('skyfall.texto.json').armas.map((a) => a.id)]);
const poderesApp = new Set();
for (const f of fs.readdirSync(path.join(raiz, 'dados', 'fonte')).filter((x) => x.endsWith('.texto.json') && x !== 'deuses-menores.texto.json')) {
  for (const p of lerFonte(f).poderes || []) poderesApp.add(p.id);
}
const deusesApp = new Set(lerFonte('poderes.texto.json').divindades.map((d) => d.id));
const deusasApp = new Set(lerFonte('skyfall.texto.json').deusas.map((d) => d.id));

// ---- devotos: nomes no plural do livro -> ids do app ----
const RACA = {
  anoes: 'anao', elfos: 'elfo', qareen: 'qareen', silfides: 'silfide', goblins: 'goblin', hynne: 'hynne', kliren: 'kliren', minotauros: 'minotauro',
  golens: 'golem', medusas: 'medusa', osteon: 'osteon', 'sereias-tritoes': 'sereia', trogs: 'trog', lefou: 'lefou', dahllan: 'dahllan', aggelus: 'suraggel:aggelus',
  sulfure: 'suraggel:sulfure', suraggel: 'suraggel', centauros: 'centauro', harpias: 'harpia', satiros: 'satiro', duendes: 'duende', eiradaan: 'eiradaan', eiradann: 'eiradaan',
  galokk: 'galokk', 'meios-elfos': 'meio-elfo', gnolls: 'gnoll', kobolds: 'kobolds', hobgoblins: 'hobgoblin', bugbears: 'bugbear', orcs: 'orc', 'meios-orcs': 'meio-orc',
  minauros: 'minauro', nagah: 'nagah', nagahs: 'nagah', nezumi: 'nezumi', finntroll: 'finntroll', kallyanach: 'kallyanach', tengu: 'tengu', voracis: 'voracis', velocis: 'velocis',
  'elfos-do-mar': 'elfo-do-mar', tabrachi: 'tabrachi', kappa: 'kappa', ogros: 'ogro', moreau: 'moreau', humanos: 'humano',
};
const CLASSE = {
  arcanistas: 'arcanista', barbaros: 'barbaro', bardos: 'bardo', bucaneiros: 'bucaneiro', cacadores: 'cacador', cavaleiros: 'cavaleiro', clerigos: 'clerigo', druidas: 'druida',
  guerreiros: 'guerreiro', inventores: 'inventor', ladinos: 'ladino', lutadores: 'lutador', nobres: 'nobre', treinadores: 'treinador', paladino: 'paladino', 'paladino-unico': 'paladino', frades: 'frade',
};
function devotosDe(txt) {
  const t = texto(txt);
  if (/^Quaisquer/i.test(t)) return { racas: [], classes: [], qualquer: true, outrasRacas: [], ...( /crit[ée]rio do mestre/i.test(t) ? { criterioMestre: true } : {}) };
  const racas = [], classes = [], outrasRacas = [];
  let paladinoUnico = false;
  for (const parte of t.replace(/\.+$/, '').split(',')) {
    const s = slug(parte);
    if (!s) continue;
    if (s === 'paladino-unico') paladinoUnico = true;
    if (CLASSE[s]) { if (!classes.includes(CLASSE[s])) classes.push(CLASSE[s]); continue; }
    const r = RACA[s];
    if (r && racasApp.has(r.split(':')[0])) { if (!racas.includes(r)) racas.push(r); continue; }
    outrasRacas.push(r || s);
    if (!r) problemas.push(`devotos: "${parte.trim()}" não reconhecido (fica em outrasRacas)`);
  }
  return { racas, classes, qualquer: false, outrasRacas, ...(paladinoUnico || classes.includes('paladino') ? { paladinoUnico: true } : {}) };
}
const ENERGIA = (s) => { const t = slug(s); return t.startsWith('positiva') ? 'positiva' : t.startsWith('negativa') ? 'negativa' : t.startsWith('qualquer') ? 'qualquer' : null; };
function armaId(s) {
  const t = texto(s);
  if (/^N[ãa]o h[áa]/i.test(t) || /muda/i.test(t)) return null;
  const nome = slug(t.split(/[(.—]/)[0]);
  return armasApp.has(nome) ? nome : null;
}

// ---- o mapa: cada linha da tabela "O mapa" ----
const mapaOpath = {};
const tabMapa = html.match(/<section class="block" id="mapa">([\s\S]*?)<h3 class="sub2">/);
if (!tabMapa) throw new Error('tabela "O mapa" não encontrada');
for (const tr of tabMapa[1].matchAll(/<tr data-id="([^"]+)">([\s\S]*?)<\/tr>/g)) {
  const tds = [...tr[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
  const deusa = slug(texto(tds[0]));
  const nomes = (td) => [...td.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)].map((m) => slug(texto(m[1])));
  mapaOpath[deusa] = { deuses: nomes(tds[1]), menores: nomes(tds[2]), poderes: Number(texto(tds[3])) || null };
}

// ---- seções de cada divindade: tabela comparativa e deuses menores ----
const divindades = [];
const poderes = [];
for (const sec of html.matchAll(/<section class="block deusa" id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
  const corpo = sec[2];
  const cab = corpo.match(/<table class="cmp"><thead><tr>([\s\S]*?)<\/tr><\/thead><tbody>([\s\S]*?)<\/tbody>/);
  const deusaNome = texto((corpo.match(/<h2>[\s\S]*?<\/span>([^<]+)<span class="arrow"/) || [])[1]);
  const deusaId = slug(deusaNome);
  if (!mapaOpath[deusaId]) { problemas.push(`seção ${sec[1]}: divindade "${deusaNome}" fora do mapa`); continue; }
  if (cab) {
    const colunas = [...cab[1].matchAll(/<th>([\s\S]*?)<\/th>/g)].map((m) => texto(m[1]));
    const linhas = [...cab[2].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => [texto((m[1].match(/<th[^>]*>([\s\S]*?)<\/th>/) || [])[1]), ...[...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((x) => texto(x[1]))]);
    mapaOpath[deusaId].comparacao = { colunas, linhas };
  }
  for (const gb of corpo.matchAll(/<div class="godblock menor" data-god="([^"]+)" id="([^"]+)">([\s\S]*?)<\/article>\s*<\/div>/g)) {
    const nome = texto(gb[1]);
    const id = slug(nome);
    const bloco = gb[3];
    const livro = (bloco.match(/data-book="(\w+)"/) || [])[1];
    if (livro === 'dda') { if (!deusesApp.has(id)) problemas.push(`${nome}: de Deuses de Arton, mas não está no app`); continue; }
    const pid0 = (bloco.match(/<article class="power" id="[^"]*--([^"]+)"/) || [])[1];
    const poderNome = texto((bloco.match(/<h4>([\s\S]*?)<\/h4>/) || [])[1]);
    const magico = /class="chip magic"/.test(bloco);
    const chips = [...bloco.matchAll(/<span class="chip( st)?">([\s\S]*?)<\/span>/g)].map((m) => ({ st: !!m[1], t: texto(m[2]) }));
    const tituloChip = (chips.find((c) => !c.st) || { t: nome }).t;
    const titulo0 = tituloChip.startsWith(nome + ', ') ? tituloChip.slice(nome.length + 2) : null;
    const titulo = titulo0 ? titulo0.replace(/^(a|o) /, '').replace(/^./, (c) => c.toUpperCase()) : null;
    const st = (chips.find((c) => c.st) || { t: '' }).t.match(/^(.+?), status divino (\d)/);
    const src = texto((bloco.match(/<span class="src">([\s\S]*?)<\/span>/) || [])[1]);
    const paginaPoder = Number((src.match(/p\. (\d+)/) || [])[1]) || null;
    const textoPoder = texto((bloco.match(/<blockquote>([\s\S]*?)<\/blockquote>/) || [])[1]);
    const aviso = texto((bloco.match(/<p class="aviso">([\s\S]*?)<\/p>/) || [])[1]) || null;
    const fichaSum = texto((bloco.match(/<summary>Ficha de [\s\S]*?<\/summary>/) || [''])[0]);
    const paginaDeus = Number((fichaSum.match(/p\. (\d+)\)/) || [])[1]) || paginaPoder;
    const ficha = Object.fromEntries([...bloco.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th><td>([\s\S]*?)<\/td><\/tr>/g)].map((m) => [slug(texto(m[1])), texto(m[2])]));
    let pid = pid0 || slug(poderNome);
    if (poderesApp.has(pid)) { problemas.push(`poder "${pid}" já existe no app: ganha sufixo -guia`); pid += '-guia'; }
    if (!st) problemas.push(`${nome}: natureza/status não encontrados`);
    const devotosTexto = ficha.devotos || '';
    divindades.push({
      id, nome, fonte: 'guia', pagina: paginaDeus, titulo, menor: true, natureza: st ? st[1] : null, status: st ? Number(st[2]) : null,
      crencas: ficha['crencas-e-objetivos'] || null, simbolo: ficha['simbolo-sagrado'] || null,
      energiaTexto: ficha['canalizar-energia'] || null, energia: ENERGIA(ficha['canalizar-energia']),
      armaPreferida: ficha['arma-preferida'] || null, armaPreferidaId: armaId(ficha['arma-preferida']),
      devotosTexto, devotos: devotosDe(devotosTexto), poderes: [pid], obrigacoes: ficha['obrigacoes-restricoes'] || null,
      opath: deusaId, ...(aviso ? { proibidoJogadores: true, aviso } : {}),
    });
    poderes.push({ id: pid, nome: poderNome, fonte: 'guia', pagina: paginaPoder, grupo: 'concedido', texto: textoPoder, preRequisito: null, deuses: [id], deusMenor: true, ...(magico ? { magico: true } : {}) });
  }
}

// ---- conferências ----
const todosMenores = new Set([...divindades.map((d) => d.id), 'gwendolynn', 'mauziell', 'tibar']);
for (const [dz, m] of Object.entries(mapaOpath)) {
  if (!deusasApp.has(dz)) problemas.push(`mapa: divindade "${dz}" não existe entre as deusas do Skyfall do app`);
  m.deuses.forEach((g) => { if (!deusesApp.has(g)) problemas.push(`mapa ${dz}: deus "${g}" não está no app`); });
  m.menores.forEach((g) => { if (!todosMenores.has(g)) problemas.push(`mapa ${dz}: deus menor "${g}" sem ficha`); });
}
const noMapa = Object.values(mapaOpath).flatMap((m) => m.menores);
divindades.forEach((d) => { if (!noMapa.includes(d.id)) problemas.push(`${d.id}: fora do mapa`); });

// ---- quadros de regras do documento ----
const box = (titulo) => {
  const m = html.match(new RegExp(`<h3>${titulo}</h3>([\\s\\S]*?)</div>`));
  if (!m) { problemas.push(`quadro "${titulo}" não encontrado`); return null; }
  const negrito = (s) => s.replace(/<strong>([\s\S]*?)<\/strong>/g, '\u0001$1\u0002');
  const itens = [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => '- ' + texto(negrito(x[1])).replace(/\u0001\s*/g, '**').replace(/\s*\u0002/g, '**'));
  const pars = [...m[1].matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => texto(x[1]));
  return [...pars, itens.join('\n')].filter(Boolean).join('\n\n');
};
const lead = texto((html.match(/<section class="block" id="mapa">\s*<h2>O mapa<\/h2>\s*<p class="lead">([\s\S]*?)<\/p>/) || [])[1]);
const regrasMapaOpath = {
  mapa: { titulo: 'O mapa', fonte: 'mesa', texto: lead },
  deusesMenores: { titulo: 'Deuses menores', fonte: 'guia', pagina: 4, texto: box('Deuses menores') },
};

const saida = {
  _origem: 'ferramentas/importar-deuses-menores.mjs, a partir de "' + path.basename(arq) + '" (documento do usuário). Texto do Guia de Deuses Menores v1.1 (Jambô, 2025), página impressa (PDF − 2).',
  divindades, poderes, mapaOpath, regrasMapaOpath,
};
const destino = path.join(raiz, 'dados', 'fonte', 'deuses-menores.texto.json');
fs.writeFileSync(destino, JSON.stringify(saida, null, 1) + '\n');
console.log(`${divindades.length} deuses menores do Guia, ${poderes.length} poderes, ${Object.keys(mapaOpath).length} divindades no mapa → ${path.relative(raiz, destino)}`);
if (problemas.length) { console.log(`\n${problemas.length} aviso(s):`); problemas.forEach((p) => console.log(' - ' + p)); }
