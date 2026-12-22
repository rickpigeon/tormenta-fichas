// Monta dados/fonte/opcionais.texto.json a partir do texto bruto (skill `tormenta`),
// usando o recortador ferramentas/fatiar.mjs e, para quadros com colunas misturadas,
// recortes literais entre marcadores do próprio texto bruto. Nada aqui é redigitado.
// Uso: node dados/fonte/_tmp/opcionais/construir.mjs   (na pasta do projeto)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const SKILL = path.join(os.homedir(), '.claude', 'skills', 'tormenta');
const { paginas } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'livros.mjs')).href);
const SAIDA = path.join(RAIZ, 'dados', 'fonte', 'opcionais.texto.json');

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const problemas = [];
const confere = (cond, msg) => { if (!cond) problemas.push(msg); };

// ---------- recortes ----------
let nPlano = 0;
function fatiar(plano) {
  const arq = path.join(AQUI, `_plano-${++nPlano}.json`);
  fs.writeFileSync(arq, JSON.stringify(plano));
  const r = execFileSync('node', [path.join(RAIZ, 'ferramentas', 'fatiar.mjs'), '--plano', arq], { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  fs.unlinkSync(arq);
  return JSON.parse(r);
}
// mesmo filtro de cabeçalho/rodapé do fatiar.mjs
function linhas(livro, de, ate) {
  const out = [];
  for (const p of paginas(livro).filter((p) => p.impressa >= de && p.impressa <= ate)) {
    const n = String(p.impressa);
    for (const bruta of p.texto.split('\n')) {
      const t = bruta.replace(/\u00ad/g, '').replace(/\s+$/, '').trim();
      if (t.length < 60 && (t === n || t.startsWith(n + ' ') || t.endsWith(' ' + n)) && !/[.:;,]$/.test(t) && t.split(' ').length <= 6) continue;
      out.push(t);
    }
  }
  return out.join('\n');
}
// a normalização de parágrafos do fatiar.mjs
const paragrafos = (texto) => texto.replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '')
  .replace(/-\n(?=[a-zà-ú])/g, '').replace(/([^.:;!?)\]\n])\n(?=[a-zà-ú(])/g, '$1 ').split(/\n+/).map((p) => p.replace(/ {2,}/g, ' ').trim()).filter(Boolean).join('\n\n');
// recorte literal do texto bruto: de `inicio` (incluso) até `fim` (excluso)
function entre(livro, de, ate, inicio, fim) {
  const t = linhas(livro, de, ate);
  const i = t.indexOf(inicio);
  if (i < 0) { problemas.push(`entre: não achei "${inicio}" em ${livro} ${de}-${ate}`); return ''; }
  let j = fim ? t.indexOf(fim, i + inicio.length) : t.length;
  if (j < 0) { problemas.push(`entre: não achei o fim "${fim}" em ${livro} ${de}-${ate}`); j = t.length; }
  return paragrafos(t.slice(i, j));
}
// junta parágrafos que a quebra de coluna/página separou
function colar(t, agressivo = false) {
  const out = [];
  for (const p of t.split('\n\n')) {
    const prev = out[out.length - 1];
    if (prev != null) {
      if (/[a-zà-ú]-$/.test(prev) && /^[a-zà-ú]/.test(p)) { out[out.length - 1] = prev.slice(0, -1) + p; continue; }
      if (!/[.:;!?)…”"]$/.test(prev) && (/^[a-zà-ú(]/.test(p) || (agressivo && !/^\*\*/.test(p)))) { out[out.length - 1] = prev + ' ' + p; continue; }
    }
    out.push(p);
  }
  return out.join('\n\n');
}
// negrito nos termos de regra que abrem parágrafo ("Equilíbrio. Se estiver...")
function negrito(t, termos) {
  return t.split('\n\n').map((p) => {
    for (const k of termos) if (p.startsWith(k + '. ') || p === k + '.') return `**${k}.**` + p.slice(k.length + 1);
    return p;
  }).join('\n\n');
}
// consertos pontuais de extração (hífen perdido na quebra de linha, hífen suave + espaço, capitular separada)
const CONSERTOS = [
  [/^P ersonagens /, 'Personagens '],
  [/^C om esta /, 'Com esta '],
  [/^c omplicações /, 'Complicações '],
  [/envolv endo/g, 'envolvendo'],
  [/bemsucedido/g, 'bem-sucedido'],
  [/cumprilos/g, 'cumpri-los'],
  [/ReiImperador/g, 'Rei-Imperador'],
  [/listad os /g, 'listados '],
];
const consertar = (t) => CONSERTOS.reduce((s, [re, por]) => s.replace(re, por), t);
const porNome = (lista) => { const m = new Map(); for (const r of lista) { if (!m.has(r.nome)) m.set(r.nome, []); m.get(r.nome).push(r); } return (n, i = 0) => { const x = m.get(n); if (!x || !x[i]) { problemas.push('recorte ausente: ' + n); return { texto: '', pagina: null }; } return x[i]; }; };

// =====================================================================
// 1. PERÍCIAS (LB pp. 114–123)
// =====================================================================
const TAB21 = { // Tabela 2-1 (LB p. 115): atributo, somente treinada, penalidade de armadura — para conferir os cabeçalhos
  acrobacia: ['des', 0, 1], adestramento: ['car', 1, 0], atletismo: ['for', 0, 0], atuacao: ['car', 1, 0], cavalgar: ['des', 0, 0], conhecimento: ['int', 1, 0], cura: ['sab', 0, 0], diplomacia: ['car', 0, 0], enganacao: ['car', 0, 0], fortitude: ['con', 0, 0], furtividade: ['des', 0, 1], guerra: ['int', 1, 0], iniciativa: ['des', 0, 0], intimidacao: ['car', 0, 0], intuicao: ['sab', 0, 0], investigacao: ['int', 0, 0], jogatina: ['car', 1, 0], ladinagem: ['des', 1, 1], luta: ['for', 0, 0], misticismo: ['int', 1, 0], nobreza: ['int', 1, 0], oficio: ['int', 1, 0], percepcao: ['sab', 0, 0], pilotagem: ['des', 1, 0], pontaria: ['des', 0, 0], reflexos: ['des', 0, 0], religiao: ['sab', 1, 0], sobrevivencia: ['sab', 0, 0], vontade: ['sab', 0, 0],
};
const USOS = {
  acrobacia: ['Amortecer Queda (CD 15, Apenas Treinado)', 'Equilíbrio', 'Escapar', 'Levantar-se Rapidamente (CD 20, Apenas Treinado)', 'Passar por Espaço Apertado (CD 25, Apenas Treinado)', 'Passar por Inimigo'],
  adestramento: ['Acalmar Animal (CD 25)', 'Manejar Animal (CD 15)'],
  atletismo: ['Corrida', 'Escalar', 'Natação', 'Saltar'],
  atuacao: ['Apresentação (CD 20)', 'Impressionar'],
  cavalgar: ['Conduzir', 'Galopar', 'Montar Rapidamente (CD 20)'],
  conhecimento: ['Idiomas (CD 20)', 'Informação'],
  cura: ['Cuidados Prolongados (CD 15, Apenas Treinado)', 'Necropsia (CD 20, Apenas Treinado)', 'Primeiros Socorros (CD 15)', 'Tratamento (Apenas Treinado)'],
  diplomacia: ['Barganha', 'Mudar Atitude', 'Persuasão (CD 20)'],
  enganacao: ['Disfarce', 'Falsificação', 'Fintar', 'Insinuação (CD 20)', 'Intriga (CD 20)', 'Mentir'],
  furtividade: ['Esconder-se', 'Seguir'],
  guerra: ['Analisar Terreno (CD 20)', 'Plano de Ação (CD 20)'],
  intimidacao: ['Assustar', 'Coagir'],
  intuicao: ['Perceber Mentira', 'Pressentimento (CD 20, Apenas Treinado)'],
  investigacao: ['Interrogar', 'Procurar'],
  jogatina: ['Apostar'],
  ladinagem: ['Abrir Fechadura', 'Ocultar', 'Punga (CD 20)', 'Sabotar'],
  misticismo: ['Detectar Magia (CD 15)', 'Identificar Criatura (CD 15 + ND da Criatura)', 'Identificar Item Mágico', 'Identificar Magia (CD 15 + Custo em PM da Magia)', 'Informação', 'Lançar Magia de Armadura (CD 20 + Custo em PM da Magia)'],
  nobreza: ['Etiqueta (CD 15)', 'Informação'],
  oficio: ['Consertar', 'Fabricar', 'Identificar (CD 20)', 'Sustento (CD 15)'],
  percepcao: ['Observar', 'Ouvir'],
  religiao: ['Identificar Criatura (CD 15 + ND da Criatura)', 'Identificar Item Mágico', 'Informação', 'Rito (CD 20)'],
  sobrevivencia: ['Acampamento', 'Identificar Criatura (CD 15 + ND da Criatura)', 'Orientar-se', 'Rastrear (Apenas Treinado)'],
};
const LEGENDAS = ['Alenn Toren, cavaleiro da Luz, cavalga contra a Supremacia Purista', 'Um mercador humano viaja ao Reino das Fadas para negociar'];
const CAB_PERICIAS = ['Acrobacia', 'Adestramento', 'Atletismo', 'Atuação Car • Treinada', 'Cavalgar', 'Conhecimento', 'Cura', 'Diplomacia', 'Enganação', 'Fortitude', 'Furtividade Des •Armadura', 'Perícias de Resistência', 'Guerra', 'Iniciativa', 'Intimidação', 'Intuição', 'Investigação', 'Jogatina Car • Treinada', 'Ladinagem', 'Luta', 'Misticismo Int • Treinada', 'Nobreza Int • Treinada', 'Ofício', 'Percepção', 'Pilotagem Des • Treinada', 'Pontaria', 'Reflexos', 'Religião Sab • Treinada', 'Sobrevivência', 'Vontade'];
const SECOES_PERICIAS = ['Escolhendo Perícias', 'Usando Perícias', 'Valor de Perícia', 'Atributo-Chave', 'Treinamento e testes', 'Penalidade de Armadura'];
const rPer = fatiar([{ livro: 'lb', de: 114, ate: 123, nomes: [...SECOES_PERICIAS, 'Descrição das Perícias', 'Acrobacia', 'Tabela 2-1: Perícias', ...CAB_PERICIAS.slice(1)], fim: 'Aventureiros se preparando' }]);
const P = porNome(rPer);
const ATR = { for: 'for', des: 'des', con: 'con', int: 'int', sab: 'sab', car: 'car' };
const pericias = [];
let furtividadeResto = '';
for (const cab of CAB_PERICIAS) {
  if (cab === 'Perícias de Resistência') continue;
  const r = P(cab);
  let t = r.texto;
  // cabeçalho: "Atuação Car • Treinada" ou nome + linha "Des • Treinada • Armadura"
  let nome = cab, marcas = '';
  const m = cab.match(/^(.+?) (For|Des|Con|Int|Sab|Car) ?•.*$/);
  if (m) { nome = m[1]; marcas = cab.slice(m[1].length + 1); }
  else { const [l1, ...resto] = t.split('\n\n'); marcas = l1; t = resto.join('\n\n'); }
  const tok = marcas.split('•').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const id = slug(nome);
  for (const lg of LEGENDAS) t = t.split('\n\n').filter((p) => p !== lg).join('\n\n');
  if (id === 'furtividade') { // o quadro "Perícias de Resistência" partiu a perícia ao meio
    const q = P('Perícias de Resistência').texto.split('\n\n');
    furtividadeResto = q.slice(1).join('\n\n');
    t = t + '\n\n' + furtividadeResto;
  }
  if (id === 'oficio') {
    t = t.replace('Ofício na verdade são várias perícias diferentes.\n\nCada uma', 'Ofício na verdade são várias perícias diferentes. Cada uma')
      .replace(/^• ([^.]+)\. /gm, '- **$1.** ');
    t = t.replace(/(- \*\*[^\n]+)\n\n(?=- \*\*)/g, '$1\n');
  }
  if (id === 'jogatina') {
    const ini = t.indexOf('Teste 9 ou menos'), fimT = t.indexOf('O mestre pode variar');
    const tab = '| Teste | Ganho |\n|---|---|\n| 9 ou menos | Nenhum. |\n| 10 a 14 | Metade da aposta. |\n| 15 a 19 | Valor da aposta (você “empata”). |\n| 20 a 29 | Dobro da aposta. |\n| 30 a 39 | Triplo da aposta. |\n| 40 ou mais | Quíntuplo da aposta. |';
    // confere: cada célula da tabela montada está no trecho bruto, na mesma ordem
    const bruto = t.slice(ini, fimT);
    let pos = 0; for (const cel of ['9 ou menos', 'Nenhum.', '10 a 14', 'Metade da aposta.', '15 a 19', 'Valor da aposta (você “empata”).', '20 a 29', 'Dobro da aposta.', '30 a 39', 'Triplo da aposta.', '40 ou mais', 'Quíntuplo da aposta.']) { const k = bruto.indexOf(cel, pos); confere(k >= 0, 'jogatina: célula fora de ordem ' + cel); pos = k; }
    t = t.slice(0, ini) + tab + '\n\n' + t.slice(fimT);
  }
  t = colar(t);
  t = negrito(t, USOS[id] || []);
  const atributo = ATR[tok[0]];
  const p = {
    id, nome, fonte: 'lb', pagina: r.pagina, atributo,
    somenteTreinada: tok.includes('treinada'), penalidadeArmadura: tok.includes('armadura'),
    ...(['fortitude', 'reflexos', 'vontade'].includes(id) ? { resistencia: true } : {}),
    texto: t,
  };
  if (id === 'oficio') p.tipos = [...t.matchAll(/^- \*\*([^.]+)\.\*\* (.+)$/gm)].map((x) => ({ id: slug(x[1]), nome: x[1], texto: x[2] }));
  const ref = TAB21[id];
  confere(ref, 'perícia fora da lista: ' + id);
  if (ref) confere(ref[0] === atributo && !!ref[1] === p.somenteTreinada && !!ref[2] === p.penalidadeArmadura, `perícia ${id}: cabeçalho difere da Tabela 2-1 (${marcas})`);
  pericias.push(p);
}
confere(pericias.length === 29, 'esperava 29 perícias, saíram ' + pericias.length);

// regras gerais (LB pp. 114, 119, 35, 17)
const secoesPer = SECOES_PERICIAS.map((n) => {
  let t = P(n).texto;
  if (n === 'Valor de Perícia') t = t.replace('Valor de Perícia = Metade do Nível + Atributo-chave + Bônus de\n\nTreinamento (se for treinado)*\n\n*O bônus', 'Valor de Perícia = Metade do Nível + Atributo-chave + Bônus de Treinamento (se for treinado)*\n\n*O bônus');
  return { nome: n, pagina: P(n).pagina, texto: t };
});
const p35 = linhas('lb', 35, 35);
const t14 = p35.slice(p35.indexOf('Tabela 1-4: Níveis de Personagem'));
const ords = [...t14.matchAll(/(\d+)º/g)].map((x) => +x[1]);
const xps = t14.split('\n').filter((l) => /^[\d.]+$/.test(l.trim())).map((l) => +l.trim().replace(/\./g, ''));
const bon = [...t14.matchAll(/\+(\d+)\/\+(\d+)/g)].map((x) => [+x[1], +x[2]]);
confere(ords.length === 20 && xps.length === 20 && bon.length === 20, `Tabela 1-4: ${ords.length}/${xps.length}/${bon.length} linhas`);
const bonusTreino = (n) => (n >= 15 ? 6 : n >= 7 ? 4 : 2);
const tabelaNiveis = ords.map((n, i) => ({ nivel: n, xp: xps[i], treinada: bon[i][0], naoTreinada: bon[i][1] }));
tabelaNiveis.forEach((l, i) => { confere(l.nivel === i + 1, 'Tabela 1-4 fora de ordem'); confere(l.naoTreinada === Math.floor(l.nivel / 2) && l.treinada === l.naoTreinada + bonusTreino(l.nivel), `Tabela 1-4 nível ${l.nivel}: bônus não bate com a regra da p. 114`); });
const regrasPericias = {
  nome: 'Perícias', fonte: 'lb', pagina: 114,
  texto: secoesPer.map((s) => `**${s.nome}**\n\n${s.texto}`).join('\n\n'),
  secoes: secoesPer,
  formula: 'Valor de Perícia = Metade do Nível + Atributo-chave + Bônus de Treinamento (se for treinado)',
  bonusTreino: [{ de: 1, ate: 6, v: 2 }, { de: 7, ate: 14, v: 4 }, { de: 15, ate: 20, v: 6 }],
  periciasDeResistencia: { nome: 'Perícias de Resistência', pagina: 119, texto: P('Perícias de Resistência').texto.split('\n\n')[0], pericias: ['fortitude', 'reflexos', 'vontade'] },
  inteligencia: { pagina: 17, texto: entre('lb', 17, 17, 'Inteligência • Int', 'Sabedoria • Sab').replace(/^Inteligência • Int\n\n/, '') },
  bonusPorNivel: { pagina: 35, texto: entre('lb', 35, 35, '3. Bônus em Perícias.', 'Multiclasse') },
  tabelaNiveis: { nome: 'Tabela 1-4: Níveis de Personagem', pagina: 35, linhas: tabelaNiveis },
};
confere(!/Furtividade|Esconder-se/.test(regrasPericias.periciasDeResistencia.texto), 'quadro de resistência com sobra de Furtividade');

// =====================================================================
// 2. CONDIÇÕES (LB pp. 394–395)
// =====================================================================
const NOMES_COND = ['Abalado', 'Agarrado', 'Alquebrado', 'Apavorado', 'Atordoado', 'Caído', 'Cego', 'Confuso', 'Debilitado', 'Desprevenido', 'Doente', 'Em Chamas', 'Enfeitiçado', 'Enjoado', 'Enredado', 'Envenenado', 'Esmorecido', 'Exausto', 'Fascinado', 'Fatigado', 'Fraco', 'Frustrado', 'Imóvel', 'Inconsciente', 'Indefeso', 'Lento', 'Ofuscado', 'Paralisado', 'Pasmo', 'Petrificado', 'Sangrando', 'Sobrecarregado', 'Surdo', 'Surpreendido', 'Vulnerável'];
const rCond = fatiar([{ livro: 'lb', de: 394, ate: 395, nomes: NOMES_COND, fim: 'Cegueira, envenenamento' }]);
const TIPOS = { Medo: 'medo', Mental: 'mental', Movimento: 'movimento', Sentidos: 'sentidos', Metabolismo: 'metabolismo', 'Cansaço': 'cansaco', Veneno: 'veneno', Metamorfose: 'metamorfose' };
const condicoes = rCond.map((r) => {
  let t = colar(r.texto);
  let tipo = null;
  const m = t.match(/ (Medo|Mental|Movimento|Sentidos|Metabolismo|Cansaço|Veneno|Metamorfose)\.$/);
  if (m) { tipo = TIPOS[m[1]]; t = t.slice(0, -m[0].length); }
  return { id: slug(r.nome), nome: r.nome, fonte: 'lb', pagina: r.pagina, tipo, texto: t };
});
confere(condicoes.length === 35, 'esperava 35 condições, saíram ' + condicoes.length);
confere(!condicoes.some((c) => /\n/.test(c.texto)), 'condição com parágrafo partido: ' + condicoes.filter((c) => /\n/.test(c.texto)).map((c) => c.id));
const regrasCondicoes = { nome: 'Lista de Condições', fonte: 'lb', pagina: 394, texto: entre('lb', 394, 394, 'Condições com os mesmos efeitos', 'Abalado.') };

// =====================================================================
// 3. HERÓIS DE ARTON, CAPÍTULO 4 (pp. 280–295 e aberturas de 296–314)
// =====================================================================
const NOMES_GERAIS = ['Amaldiçoado', 'Apetitoso', 'Assombrado', 'Cabeça Quente', 'Caolho', 'Chato', 'Combalido', 'Covarde', 'Cria de Nimb', 'Criado na cidade', 'Crise de Fé', 'Desprotegido', 'Distraído', 'Emotivo', 'Expurgo de Wynna', 'Fracote', 'Hedonista', 'Ímpio', 'Impulsivo', 'Inculto', 'Indolente', 'Ingênuo', 'Maneta', 'Marcado pelo Passado', 'Matugo', 'Míope', 'Mouco', 'Paladar infantil', 'Paranoico', 'Temeroso', 'Tolo', 'Vagaroso'];
const CLASSE = { Arcanista: 'arcanista', 'Bárbaro': 'barbaro', Bardo: 'bardo', Bucaneiro: 'bucaneiro', 'Caçador': 'cacador', Cavaleiro: 'cavaleiro', 'Clérigo': 'clerigo', Druida: 'druida', Guerreiro: 'guerreiro', Inventor: 'inventor', Ladino: 'ladino', Lutador: 'lutador', Nobre: 'nobre', Paladino: 'paladino' };
const NOMES_CLASSE = ['Arcanista de Rotina Arcanista', 'Foco Exigente', 'Linhagem Prepotente Arcanista', 'Mente Cansada', 'De Peito Aberto', 'Totem Gigante', 'Estrelismo', 'Falastrão', 'Kessed, um elfo emotivo (existe outro tipo?)', 'Coragem Líquida', 'Esbanjador', 'Limitado a (Criatura) Caçador', 'Superprotetor', 'Divindade Exigente Clérigo', 'Preparação Litúrgica Clérigo', 'Tosco', 'Precavido', 'Trabalhador Ocupado Inventor', 'Honra de Ladrão', 'Firula', 'Filantropo', 'Mimado', 'Certinho'];
const SEXO_TABELA = ['Emotivo', 'Expurgo de Wynna', 'Fracote']; // aparecem também dentro da Tabela 4-1: o 1º recorte de cada é a tabela
const rH = fatiar([
  { livro: 'herois', de: 280, ate: 281, nomes: ['Complexidade', 'Desequilíbrio', 'Clima', 'Regras Mais Soltas', 'Atributos Variados', 'Clássica', 'Épica', 'Valkaria', 'Khalmyr', 'Nimb', 'Pontos Variados', 'Variantes Abertas: Usar ou Não?', 'Raças Abertas', 'Devoções Abertas'] },
  { livro: 'herois', de: 282, ate: 287, nomes: ['Complicações', 'Tipos de complicações', 'Complicações comportamentais', 'Lista de Complicações', 'Complicações Gerais', ...NOMES_GERAIS.slice(0, 13), 'Tabela 4-1: Complicações', ...SEXO_TABELA, ...NOMES_GERAIS.slice(13, 31), 'Bárbaro com totem gigante, bucaneiro esbanjador e arcanista', 'Vagaroso', 'Complicações de Classe', ...NOMES_CLASSE, 'Regra Opcional: Superação'] },
  { livro: 'herois', de: 288, ate: 291, nomes: ['Idades variadas', 'Personagens de Idades Variadas', 'Criança', 'Tabela 4-2: Faixas Etárias', 'Adolescente 13 a 17 anos', 'Jovem', 'Adulto', 'Idades das Raças', 'Maduro', 'Velho', 'Ancião', 'O Peso da Idade', 'Abatido', 'Catarata', 'Dedos Trêmulos', 'Definhamento', 'Desatento', '“Devagar, Jovem!”', 'Gota', 'Juntas Duras', 'Melancólico', 'Memórias Tristes', '“No Meu Tempo...”', 'Pulmão Ruim', 'Rabugento', 'Recurvado', 'Sono Ruim', 'Teimoso', 'Tosse', 'Turrão', 'Velha Ferida', 'Envelhecendo', 'Histórias de Maioridade', 'Fonte da Juventude'] },
  { livro: 'herois', de: 292, ate: 293, nomes: ['Objetivos heroicos', 'Benefícios de Objetivo', 'Penalidades de Objetivo', 'Concluindo um Objetivo', 'Tipos de Objetivos', 'Desafio', 'Descoberta', 'Liderança', 'Obra', 'Riqueza', 'Abandonando um Objetivo', 'Salvação', 'Vingança'] },
  { livro: 'herois', de: 294, ate: 295, nomes: ['Papéis no grupo', 'Advogado', 'Arquivista', 'Bibliotecário', 'Cartógrafo', 'Enfermeiro', 'Estrategista', 'Teratólogo', 'Tesoureiro', 'Xerife'] },
  { livro: 'herois', de: 296, ate: 296, nomes: ['Combate avançado'], fim: 'Ações Rápidas' },
  { livro: 'herois', de: 305, ate: 305, nomes: ['Culinária avançada'], fim: 'Fabricando Pratos Especiais' },
  { livro: 'herois', de: 310, ate: 310, nomes: ['Exploração de masmorras'], fim: 'Percorrendo a Masmorra' },
  { livro: 'herois', de: 314, ate: 314, nomes: ['Domínios'], fim: 'Tornando-se regente' },
]).map((r) => ({ ...r, texto: consertar(r.texto) }));
const H = porNome(rH);
const ht = (n, i) => H(n, i).texto;

// ---- complicações ----
const tabela41 = H('Tabela 4-1: Complicações').texto + '\nEmotivo\n' + H('Emotivo', 0).texto + '\nExpurgo de Wynna\n' + H('Expurgo de Wynna', 0).texto + '\nFracote\n' + H('Fracote', 0).texto;
const tab41plana = tabela41.replace(/\s+/g, ' ');
const adagaNaTabela = (nome) => tab41plana.includes(nome + ' †');
const complicacoes = [];
const idxGeral = (n) => (SEXO_TABELA.includes(n) ? 1 : 0);
for (const n of NOMES_GERAIS) {
  const r = H(n, idxGeral(n));
  let t = colar(r.texto, true);
  const nome = n === 'Criado na cidade' ? 'Criado na Cidade' : n === 'Paladar infantil' ? 'Paladar Infantil' : n; // grafia da Tabela 4-1
  const id = slug(nome);
  complicacoes.push({ id, nome, fonte: 'herois', pagina: r.pagina, tipo: 'geral', comportamental: adagaNaTabela(nome) || undefined, preRequisito: null, texto: t });
}
for (const n of NOMES_CLASSE) {
  if (n.startsWith('Kessed')) continue;
  const r = H(n);
  let nome = n, classe = null;
  const m = n.match(/^(.+) (Arcanista|Caçador|Clérigo|Inventor)$/);
  let t = r.texto;
  if (m) { nome = m[1]; classe = CLASSE[m[2]]; }
  else { const [l1, ...resto] = t.split('\n\n'); confere(CLASSE[l1], `complicação ${n}: linha de classe ausente (${l1})`); classe = CLASSE[l1]; t = resto.join('\n\n'); }
  t = colar(t, true);
  let comp = false;
  if (/ †$/.test(t)) { comp = true; t = t.replace(/ †$/, ''); }
  let pre = null;
  const mp = t.match(/ Pré-requisito: ([^.]+)\.$/);
  if (mp) { pre = mp[1]; t = t.slice(0, -mp[0].length); }
  const id = slug(nome);
  complicacoes.push({ id, nome, fonte: 'herois', pagina: r.pagina, tipo: 'classe', classe, comportamental: comp || adagaNaTabela(nome) || undefined, adagaSoNaDescricao: (comp && !adagaNaTabela(nome)) || undefined, preRequisito: pre, texto: t });
}
complicacoes.forEach((c) => { if (!c.comportamental) delete c.comportamental; if (!c.adagaSoNaDescricao) delete c.adagaSoNaDescricao; });
confere(complicacoes.length === 32 + 22, 'esperava 54 complicações, saíram ' + complicacoes.length);
const compl = Object.fromEntries(complicacoes.map((c) => [c.id, c]));
// a Tabela 4-1, montada a partir das entradas (a do texto bruto saiu em colunas misturadas)
const ger = complicacoes.filter((c) => c.tipo === 'geral').map((c) => c.nome + (c.comportamental ? ' †' : ''));
const metade = Math.ceil(ger.length / 2);
let md41 = '**Tabela 4-1: Complicações**\n\n| Complicações gerais | |\n|---|---|\n';
for (let i = 0; i < metade; i++) md41 += `| ${ger[i]} | ${ger[i + metade] || ''} |\n`;
md41 += '\n| Classe | Complicações de classe |\n|---|---|\n';
for (const [nomeC, idC] of Object.entries(CLASSE)) md41 += `| ${nomeC} | ${complicacoes.filter((c) => c.classe === idC).map((c) => c.nome + (c.comportamental ? ' †' : '')).join(', ')} |\n`;
// confere: cada nome da Tabela 4-1 montada aparece no texto bruto da tabela
for (const c of complicacoes) confere(tabela41.replace(/\s+/g, ' ').includes(c.nome.split(' (')[0]) || c.nome === 'Limitado a (Criatura)', 'Tabela 4-1 sem ' + c.nome);

// ---- complicações de idade ----
const NOMES_IDADE = ['Abatido', 'Catarata', 'Dedos Trêmulos', 'Definhamento', 'Desatento', '“Devagar, Jovem!”', 'Gota', 'Juntas Duras', 'Melancólico', 'Memórias Tristes', '“No Meu Tempo...”', 'Pulmão Ruim', 'Rabugento', 'Recurvado', 'Sono Ruim', 'Teimoso', 'Tosse', 'Turrão', 'Velha Ferida'];
const complicacoesIdade = NOMES_IDADE.map((n) => { const r = H(n); return { id: slug(n), nome: n, fonte: 'herois', pagina: r.pagina, texto: colar(r.texto) }; });

// ---- faixas etárias ----
const tab42bruta = H('Tabela 4-2: Faixas Etárias').texto;
const corteCrianca = tab42bruta.indexOf('Crianças nasceram');
const tab42 = tab42bruta.slice(0, corteCrianca);
const tab42plana = tab42.replace(/\b\d+-\d+\b|80\+ /g, '').replace(/\s+/g, ' ');
const MODS = { // coluna "Modificadores" da Tabela 4-2 (conferida abaixo contra o texto bruto)
  crianca: 'For –2, Con –1, Sab –1, Tamanho Menor, Protegido dos Deuses, Sem Origem',
  adolescente: 'Sab –1, Ímpeto Juvenil, Origem em Construção',
  jovem: 'Nenhum',
  adulto: 'Um poder geral extra, uma complicação de idade (opcional)',
  maduro: 'Um nível extra, duas complicações de idade',
  velho: 'For –1, Des –1, Con –1, dois níveis extras, três complicações de idade, Aumento de Atributo bloqueado para atributos físicos',
  anciao: 'For –2, Des –2, Con –2, três níveis extras, quatro complicações de idade, Aumento de Atributo bloqueado para atributos físicos',
};
for (const [k, v] of Object.entries(MODS)) confere(tab42plana.includes(v), 'Tabela 4-2: modificador de ' + k + ' não confere com o texto bruto');
const TERMOS_FAIXA = ['Força –2, Constituição –1, Sabedoria –1', 'Tamanho Menor', 'Sem Origem', 'Protegido dos Deuses', 'Sabedoria –1', 'Ímpeto Juvenil', 'Origem em Construção', 'Já Vi Coisas', 'Veterano Calejado', 'Ai Minhas Costas', 'O Inverno da Vida'];
const FAIXAS = [['Criança', 'crianca', 9, 12], ['Adolescente 13 a 17 anos', 'adolescente', 13, 17], ['Jovem', 'jovem', 18, 24], ['Adulto', 'adulto', 25, 39], ['Maduro', 'maduro', 40, 59], ['Velho', 'velho', 60, 79], ['Ancião', 'anciao', 80, null]];
const faixasEtarias = FAIXAS.map(([n, id, de, ate]) => {
  const r = H(n);
  let t = r.texto;
  if (id === 'crianca') t = t + '\n\n' + tab42bruta.slice(corteCrianca);
  t = t.split('\n\n').filter((p) => !/^\d+\+? a \d+ anos$|^80\+ anos$/.test(p)).join('\n\n');
  t = negrito(colar(t), TERMOS_FAIXA);
  const nome = n.replace(/ \d+ a \d+ anos$/, '');
  return { id, nome, fonte: 'herois', pagina: r.pagina, de, ate, modificadores: MODS[id], texto: t };
});
let md42 = '**Tabela 4-2: Faixas Etárias**\n\n| Faixa etária | Idade | Modificadores |\n|---|---|---|\n' + faixasEtarias.map((f) => `| ${f.nome} | ${f.ate ? `${f.de}-${f.ate}` : `${f.de}+`} | ${f.modificadores} |`).join('\n');

// ---- objetivos heroicos ----
const abandono = ht('Abandonando um Objetivo');
const corteAb = abandono.indexOf('Benefício. ');
const textoAbandono = abandono.slice(0, corteAb).trim();
const OBJ = ['Desafio', 'Descoberta', 'Liderança', 'Obra', 'Riqueza', 'Salvação', 'Vingança'];
const objetivosHeroicos = OBJ.map((n) => {
  const r = H(n);
  let t = r.texto;
  if (n === 'Riqueza') t = t + '\n\n' + abandono.slice(corteAb).trim();
  const ps = t.split('\n\n');
  const pega = (rot) => { const p = ps.find((x) => x.startsWith(rot + '. ')); confere(p, `objetivo ${n}: sem ${rot}`); return p ? p.slice(rot.length + 2) : null; };
  const desc = ps.filter((x) => !/^(Benefício|Penalidade|Conclusão)\. /.test(x)).join('\n\n');
  return { id: slug(n), nome: n, fonte: 'herois', pagina: r.pagina, texto: desc, beneficio: pega('Benefício'), penalidade: pega('Penalidade'), conclusao: pega('Conclusão') };
});

// ---- papéis ----
const PAP = ['Advogado', 'Arquivista', 'Bibliotecário', 'Cartógrafo', 'Enfermeiro', 'Estrategista', 'Teratólogo', 'Tesoureiro', 'Xerife'];
const papeis = PAP.map((n) => {
  const r = H(n);
  const t = colar(r.texto);
  const ps = t.split('\n\n');
  const bonus = ps.find((p) => p.startsWith('Se for o '));
  confere(bonus, 'papel sem bônus: ' + n);
  return { id: slug(n), nome: n, fonte: 'herois', pagina: r.pagina, bonus, texto: t };
});

// ---- métodos de atributos (LB p. 17 + Heróis pp. 280–281) ----
const pontosLB = entre('lb', 17, 17, 'Pontos. Você começa', 'Rolagens. Role').replace(/^Pontos\. /, '');
const rolagemLB = entre('lb', 17, 17, 'Rolagens. Role 4d6', 'Atributos Mínimos').replace(/^Rolagens\. /, '');
const minimosLB = entre('lb', 17, 17, 'Atributos Mínimos', 'Tabela 1-1').replace(/^Atributos Mínimos\n\n/, '');
const tab11 = linhas('lb', 17, 17).slice(linhas('lb', 17, 17).indexOf('Tabela 1-1: Atributos'));
const TABELA_11 = [[-2, null, '7 ou menos'], [-1, '–1 ponto', '8-9'], [0, '0 ponto', '10-11'], [1, '1 ponto', '12-13'], [2, '2 pontos', '14-15'], [3, '4 pontos', '16-17'], [4, '7 pontos', '18']];
{ let pos = 0; for (const [, c, rol] of TABELA_11) { for (const cel of [c, rol].filter(Boolean)) { const k = tab11.indexOf(cel, pos); confere(k >= 0, 'Tabela 1-1: célula fora de ordem ' + cel); if (k >= 0) pos = k; } } }
const md11 = '**Tabela 1-1: Atributos**\n\n| Atributo | Custo | Rolagem |\n|---|---|---|\n' + TABELA_11.map(([a, c, r]) => `| ${a < 0 ? '–' + -a : a} | ${c || '—'} | ${r} |`).join('\n');
const metodosAtributos = [
  { id: 'pontos', nome: 'Pontos', fonte: 'lb', pagina: 17, basico: true, texto: pontosLB + '\n\n' + md11 },
  { id: 'rolagem', nome: 'Rolagens', fonte: 'lb', pagina: 17, basico: true, texto: rolagemLB + '\n\n' + md11 + '\n\n**Atributos Mínimos.** ' + minimosLB },
  ...['Clássica', 'Épica', 'Valkaria', 'Khalmyr', 'Nimb', 'Pontos Variados'].map((n) => ({ id: slug(n), nome: n, fonte: 'herois', pagina: H(n).pagina, texto: ht(n) })),
];

// ---- seções dos capítulos de regras de jogo (lista de títulos do resumo, para o registro único) ----
const resumoH5 = fs.readFileSync(path.join(SKILL, 'references', 'resumos', 'herois-05-regras-opcionais.md'), 'utf8');
function secoesDoResumo(titulo) {
  const ls = resumoH5.split('\n');
  const i = ls.findIndex((l) => l.startsWith('## ' + titulo));
  const out = [];
  for (let k = i + 1; k < ls.length && !ls[k].startsWith('## '); k++) {
    const m = ls[k].match(/^### (.+?) \((?:quadro, )?(?:regra opcional, )?(?:poder geral, )?pp?\. (\d+)/);
    if (m) out.push({ nome: m[1].replace(/: regras$/, ''), pagina: +m[2] });
  }
  return out;
}

// =====================================================================
// 4. OUTROS LIVROS
// =====================================================================
// LB p. 108: idade (regra básica, que as idades variadas substituem)
const idadeLB = [
  entre('lb', 108, 108, 'Muitos heróis são jovens', 'Idade Inicial'),
  '**Idade Inicial**\n\n' + entre('lb', 108, 108, 'Você pode escolher a idade inicial', 'Envelhecimento\n'),
  '**Envelhecimento**\n\n' + entre('lb', 108, 108, 'Conforme envelhecem', null),
  '**Raças Longevas**\n\n' + entre('lb', 108, 108, 'As categorias de envelhecimento abaixo', 'Idade\n'),
].join('\n\n');
const idadeLBfinal = negrito(idadeLB.replace(/^• (.+?)\. /gm, '- **$1.** '), ['Bárbaro, Bucaneiro, Ladino, Lutador', 'Bardo, Caçador, Cavaleiro, Guerreiro, Nobre, Paladino', 'Arcanista, Clérigo, Druida, Inventor', 'Maduro (45 Anos)', 'Velho (70 Anos)', 'Longevidade Máxima'])
  .replace(/(- \*\*[^\n]+)\n\n(?=- \*\*)/g, '$1\n');

// LB pp. 262, 277–278
const parceirosVuln = entre('lb', 262, 262, 'Com esta variante, parceiros', '• O balanço da montaria');
const custoVida = entre('lb', 277, 277, 'Entre uma aventura e outra, heróis precisam', 'se você tem um benefício de treinamento').replace(/^• (.+?)\. /gm, '- **$1.** ').replace(/(- \*\*[^\n]+)\n\n(?=- \*\*)/g, '$1\n');
const treinoMantido = colar(entre('lb', 277, 277, 'De acordo com o mestre, benefícios de treinamento', 'Variante: Custo de Vida') + ' ' + entre('lb', 277, 277, 'se você tem um benefício de treinamento', null) + '\n\n' + entre('lb', 278, 278, 'em adquirir poder pessoal', 'Busca\n'));
const variantesTreino = entre('lb', 278, 278, 'Em treinamentos, o mestre pode exigir', 'em adquirir poder pessoal');

// Deuses pp. 11 e 64
const fundamentalistas = colar(entre('deuses', 11, 11, 'Fundamentalistas. Enquanto', '“Posso servir') + ' ' + entre('deuses', 11, 11, 'evangelho ao vigário”', null)).replace(/^Fundamentalistas\. /, '').replace(/^Outros Fundamentalistas\. /m, '**Outros Fundamentalistas.** ');
const servirMais = entre('deuses', 11, 11, 'Sim. Mas sem poderes', 'Nova Regra: Devoção Ampla');
const devocaoAmpla = entre('deuses', 11, 11, 'Clérigos e frades do Panteão', 'evangelho ao vigário”');
const outroDeus = colar(entre('deuses', 64, 64, 'Grande parte das magias neste capítulo', 'que canalizam qualquer energia'));

// Ameaças pp. 39, 354, 416
const trogAnao = negrito(entre('ameacas', 39, 39, 'Trog anão é uma variante', 'Sobrevivente'), ['Quase Anão']);
const soterrado = entre('ameacas', 354, 354, 'Soterrado é uma variante', 'Stagh\n“').replace(' Abraço Gélido. ', '\n\n**Abraço Gélido.** ').replace(' Esquife de Gelo. ', '\n\n**Esquife de Gelo.** ');
const apA = negrito(entre('ameacas', 416, 416, 'Arton é um lugar de oportunidades', 'Tabela A-1').replace('Novo Tipo de Parceiro: Besta de Carga\n\n', '**Novo Tipo de Parceiro: Besta de Carga**\n\n'), ['Parceiros Especiais', 'Natação e Parceiros']);
const TAB_A1 = [ // Tabela A-1 (Ameaças p. 416): conferida contra o texto bruto logo abaixo
  ['Bugbear', 'For +2, Des +1, Car –1', 79], ['Centauro', 'Sab +2, For +1, Int –1', 105], ['Ceratops', 'Con +2, For +1, Des –1, Int –1', 265], ['Elfo-do-mar', 'Des +2, Con +1, Int –1', 316], ['Finntroll', 'Int +2, Con +1, For –1', 339], ['Gnoll', 'Con +2, Sab +1, Int –1', 115], ['Golem', 'For +1, Car –1, mais especial', 134], ['Harpia', 'Des +2, Car +1, Int –1', 201], ['Hobgoblin', 'Con +2, Des +1, Car –1', 84], ['Kallyanach', '+2 em um atributo ou +1 em dois atributos', 151], ['Kaijin', 'For +2, Con +1, Car –2', 157], ['Kappa', 'Des +2, Con +1, Car –1', 158], ['Kobolds', 'Des +2, For –1', 182], ['Mashin', 'For +1, Car –1, mais especial', 160], ['Meio-orc', 'For +2, +1 em outro atributo (exceto Car)', 31], ['Minauro', 'For +1, +1 em dois atributos', 175], ['Moreau', '+1 no atributo da herança, +1 em dois atributos', 303], ['Nagah', 'For +1, Des +1, Con +1 (macho), Int +1, Sab +1, Car +1 (fêmea)', 333], ['Nezumi', 'Con +2, Des +1 Int –1', 162], ['Ogro', 'For +3, Con +2, Int –1, Car –1', 40], ['Orc', 'For +2, Con +1, Int –1', 33], ['Pteros', 'Sab +2, Des +1, Int –1', 267], ['Soterrado', '+1 em três atributos diferentes (exceto Con), Con –1', 354], ['Tabrachi', 'Con +2, For +1, Car –1', 37], ['Tengu', 'Des +2, Int +1', 164], ['Trog anão', 'Con +2, For +1, Des –1, Int –1', 39], ['Velocis', 'Des +2, Sab +1, Int –1', 268], ['Voracis', 'Des +2, Con +1, Int –1', 270], ['Yidishan', '+1 em três atributos diferentes (exceto Car), Car –2', 300],
];
{ const b = linhas('ameacas', 416, 416).replace(/\s+/g, ' '); let pos = b.indexOf('Modificadors de Atributos'); for (const [n, a] of TAB_A1) { confere(b.includes(n), 'Tabela A-1 sem ' + n); const k = b.indexOf(a, pos); confere(k >= 0, 'Tabela A-1 fora de ordem: ' + a); if (k >= 0) pos = k; } const pags = b.slice(b.indexOf('Página')).match(/\d+/g).map(Number); confere(JSON.stringify(pags.slice(0, 29)) === JSON.stringify(TAB_A1.map((x) => x[2])), 'Tabela A-1: páginas não conferem'); }
const mdA1 = '**Tabela A-1: Raças para Personagens**\n\n| Raça | Modificadores de atributos | Página |\n|---|---|---|\n' + TAB_A1.map(([n, a, p]) => `| ${n} | ${a} | ${p} |`).join('\n');

// =====================================================================
// 5. REGRAS OPCIONAIS (registros de texto)
// =====================================================================
const R = (id, nome, fonte, pagina, texto, extra = {}) => ({ id, nome, fonte, pagina, ...extra, texto: consertar(texto) });
const intro = entre('herois', 280, 280, 'ste é o último capítulo', 'Complexidade');
const regrasOpcionais = [
  R('regras-opcionais', 'Regras Opcionais', 'herois', 280, 'E' + intro + '\n\n' + ['Complexidade', 'Desequilíbrio', 'Clima'].map((n) => `**${n}**\n\n${ht(n)}`).join('\n\n'), { categoria: 'geral' }),
  R('regras-mais-soltas', 'Regras Mais Soltas', 'herois', 280, ht('Regras Mais Soltas'), { categoria: 'criacao' }),
  R('atributos-variados', 'Atributos Variados', 'herois', 280, ht('Atributos Variados'), { categoria: 'criacao', afetaFicha: true, colecao: 'metodosAtributos' }),
  R('variantes-abertas-usar-ou-nao', 'Variantes Abertas: Usar ou Não?', 'herois', 281, ht('Variantes Abertas: Usar ou Não?'), { categoria: 'criacao', quadro: true }),
  R('racas-abertas', 'Raças Abertas', 'herois', 281, ht('Raças Abertas'), { categoria: 'criacao', afetaFicha: true }),
  R('devocoes-abertas', 'Devoções Abertas', 'herois', 281, ht('Devoções Abertas'), { categoria: 'criacao', afetaFicha: true }),
  R('complicacoes', 'Complicações', 'herois', 282, [ht('Complicações'), '**Tipos de complicações**\n\n' + ht('Tipos de complicações'), '**Complicações comportamentais**\n\n' + ht('Complicações comportamentais'), md41.trim(), '**Complicações Gerais.** ' + ht('Complicações Gerais'), '**Complicações de Classe.** ' + ht('Complicações de Classe')].join('\n\n'), { categoria: 'criacao', afetaFicha: true, colecao: 'complicacoes' }),
  R('superacao', 'Superação', 'herois', 287, ht('Regra Opcional: Superação'), { categoria: 'jogo', quadro: true }),
  R('idades-variadas', 'Idades Variadas', 'herois', 288, [ht('Idades variadas'), '**Personagens de Idades Variadas**\n\n' + ht('Personagens de Idades Variadas'), md42].join('\n\n'), { categoria: 'criacao', afetaFicha: true, colecao: 'faixasEtarias', substitui: 'idade' }),
  R('idades-das-racas', 'Idades das Raças', 'herois', 289, ht('Idades das Raças'), { categoria: 'criacao', afetaFicha: true, quadro: true }),
  R('o-peso-da-idade', 'O Peso da Idade', 'herois', 290, ht('O Peso da Idade'), { categoria: 'criacao', afetaFicha: true, colecao: 'complicacoesIdade' }),
  R('envelhecendo', 'Envelhecendo', 'herois', 291, ht('Envelhecendo'), { categoria: 'jogo', afetaFicha: true }),
  R('historias-de-maioridade', 'Histórias de Maioridade', 'herois', 291, ht('Histórias de Maioridade'), { categoria: 'jogo', quadro: true }),
  R('fonte-da-juventude', 'Fonte da Juventude', 'herois', 291, ht('Fonte da Juventude'), { categoria: 'jogo', quadro: true }),
  R('objetivos-heroicos', 'Objetivos Heroicos', 'herois', 292, [ht('Objetivos heroicos'), ...['Benefícios de Objetivo', 'Penalidades de Objetivo', 'Concluindo um Objetivo', 'Tipos de Objetivos'].map((n) => `**${n}**\n\n${negrito(ht(n), ['Benefício', 'Penalidade', 'Conclusão'])}`)].join('\n\n'), { categoria: 'criacao', afetaFicha: true, colecao: 'objetivosHeroicos' }),
  R('abandonando-um-objetivo', 'Abandonando um Objetivo', 'herois', 293, textoAbandono, { categoria: 'jogo', quadro: true }),
  R('papeis-no-grupo', 'Papéis no Grupo', 'herois', 294, ht('Papéis no grupo'), { categoria: 'criacao', afetaFicha: true, colecao: 'papeis' }),
  R('combate-avancado', 'Combate Avançado', 'herois', 296, ht('Combate avançado'), { categoria: 'jogo', secoes: secoesDoResumo('Combate avançado') }),
  R('culinaria-avancada', 'Culinária Avançada', 'herois', 305, ht('Culinária avançada'), { categoria: 'jogo', secoes: secoesDoResumo('Culinária avançada') }),
  R('exploracao-de-masmorras', 'Exploração de Masmorras', 'herois', 310, ht('Exploração de masmorras'), { categoria: 'jogo', secoes: secoesDoResumo('Exploração de masmorras') }),
  R('dominios', 'Domínios', 'herois', 314, ht('Domínios'), { categoria: 'jogo', secoes: secoesDoResumo('Domínios') }),
  R('idade', 'Idade', 'lb', 108, idadeLBfinal, { categoria: 'criacao', basica: true, afetaFicha: true, substituidaPor: 'idades-variadas' }),
  R('treinamento-variante-do-mestre', 'Treinamento (variante do mestre)', 'lb', 277, treinoMantido, { categoria: 'jogo', afetaFicha: true }),
  R('custo-de-vida', 'Custo de Vida', 'lb', 277, custoVida, { categoria: 'jogo', quadro: true }),
  R('variantes-para-treinamentos-e-buscas', 'Variantes para Treinamentos e Buscas', 'lb', 278, variantesTreino, { categoria: 'jogo', quadro: true }),
  R('parceiros-vulneraveis', 'Parceiros Vulneráveis', 'lb', 262, parceirosVuln, { categoria: 'jogo', quadro: true }),
  R('devocao-ampla', 'Devoção Ampla', 'deuses', 11, devocaoAmpla, { categoria: 'criacao', afetaFicha: true, novaRegra: true }),
  R('fundamentalistas', 'Fundamentalistas', 'deuses', 11, fundamentalistas, { categoria: 'criacao', afetaFicha: true }),
  R('posso-servir-a-mais-de-uma-divindade', '“Posso servir a mais de uma divindade?”', 'deuses', 11, servirMais, { categoria: 'criacao', quadro: true }),
  R('mas-e-outro-deus', '“Mas é outro deus!”', 'deuses', 64, outroDeus, { categoria: 'jogo', quadro: true }),
  R('racas-para-personagens', 'Raças para Personagens', 'ameacas', 416, apA + '\n\n' + mdA1, { categoria: 'criacao', afetaFicha: true }),
  R('trog-anao', 'Raça Variante: Trog Anão', 'ameacas', 39, trogAnao, { categoria: 'criacao', afetaFicha: true, quadro: true, varianteDe: 'trog' }),
  R('soterrado', 'Raça Variante: Soterrado', 'ameacas', 354, soterrado, { categoria: 'criacao', afetaFicha: true, quadro: true, varianteDe: 'osteon' }),
];

// =====================================================================
// conferências finais e gravação
// =====================================================================
const saida = { pericias, regrasPericias, condicoes, regrasCondicoes, regrasOpcionais, metodosAtributos, complicacoes, complicacoesIdade, faixasEtarias, objetivosHeroicos, papeis };
for (const [col, lista] of Object.entries(saida)) {
  if (!Array.isArray(lista)) continue;
  const ids = new Set();
  for (const r of lista) {
    confere(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id), `${col}: id ruim ${r.id}`);
    confere(!ids.has(r.id), `${col}: id repetido ${r.id}`); ids.add(r.id);
    confere(r.texto && r.texto.length > 20, `${col}/${r.id}: texto curto ou vazio`);
    confere(typeof r.pagina === 'number', `${col}/${r.id}: sem página`);
    for (const k of ['texto', 'beneficio', 'penalidade', 'conclusao']) if (r[k]) {
      for (const par of r[k].split('\n\n')) confere(!par.includes('\n') || par.split('\n').every((l) => /^[|-]/.test(l)), `${col}/${r.id}: quebra de linha solta: ${par.slice(0, 60)}`);
      confere(!/[a-zà-ú]-\n\n[a-zà-ú]/.test(r[k]), `${col}/${r.id}: hífen de quebra sobrando`);
      confere(!/[a-zà-ú,]\n\n[a-zà-ú]/.test(r[k]), `${col}/${r.id}: parágrafo partido no meio`);
    }
  }
}
fs.writeFileSync(SAIDA, JSON.stringify(saida, null, 1) + '\n');
console.log('gravado', SAIDA);
console.log(Object.entries(saida).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : 'objeto'}`).join(', '));
if (problemas.length) { console.log('\nPROBLEMAS:\n- ' + problemas.join('\n- ')); process.exitCode = 1; }
