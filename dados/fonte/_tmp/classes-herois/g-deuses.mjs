// Deuses de Arton, cap. 1 "Campeões dos Deuses": regras de classes divinas (pp. 10–32),
// Linhagem Abençoada (p. 33) e a classe Frade (pp. 38–41).
import { linhas, extrair, entrada, idDe, norm, tabelas, listas, juntar } from './lib.mjs';

const DEUS = { aharadak: 'Aharadak', allihanna: 'Allihanna', arsenal: 'Arsenal', azgher: 'Azgher', hyninn: 'Hyninn', kallyadranoch: 'Kallyadranoch', khalmyr: 'Khalmyr', lena: 'Lena', 'lin-wu': 'Lin-Wu', marah: 'Marah', megalokk: 'Megalokk', nimb: 'Nimb', oceano: 'Oceano', sszzaas: 'Sszzaas', 'tanna-toh': 'Tanna-Toh', tenebra: 'Tenebra', thyatis: 'Thyatis', thwor: 'Thwor', valkaria: 'Valkaria', wynna: 'Wynna' };
const SACERDOTES = ['aharadak', 'allihanna', 'arsenal', 'azgher', 'hyninn', 'kallyadranoch', 'khalmyr', 'lena', 'lin-wu', 'marah', 'megalokk', 'nimb', 'oceano', 'sszzaas', 'tanna-toh', 'tenebra', 'thyatis', 'thwor', 'valkaria', 'wynna'];
const DRUIDAS = ['aharadak', 'allihanna', 'megalokk', 'oceano', 'tenebra', 'arton'];
const PALADINOS = ['azgher', 'khalmyr', 'lena', 'lin-wu', 'marah', 'tanna-toh', 'thyatis', 'valkaria', 'bem'];
const CAPTIONS = [/^“Eles precisam de \(inaudível\), Vallen!”$/, /^Vamos fingir que montar num touro de fogo não dói$/, /^Razzlanish, um paladino$/, /^gelado!$/, /^O Paladino de Arton não gosta de piadas$/];

const FRADE_HAB = ['Devoto Fiel', 'Erudição', 'Magias', 'Versiculário', 'Poder de Frade', 'Dádiva da Fé', 'Solo Santificado'];
const FRADE_POD = ['Acelerar Sacrário', 'Ampliar Sacrário', 'Aumento de Atributo', 'Autoridade Eclesiástica', 'Bênção Fortalecedora', 'Canto Monástico', 'Comunhão Vital', 'Copista', 'Conhecimento Mágico', 'Cozinheiro da Abadia', 'Estudante Diligente', 'Fé e Razão', 'Mago Branco', 'Memorizar Liturgia', 'Ofício do Mosteiro', 'Psicografia', 'Sacrário da Erudição', 'Sacrário da Misericórdia', 'Sacrário da Resiliência', 'Sacrário da Solenidade', 'Sacrário da Verdade', 'Sacrário das Sombras', 'Sacrário do Compartilhamento', 'Sacrário do Ocaso', 'Sermão da Celeridade', 'Sermão da Égide', 'Teologia Aplicada', 'Transferir Sacrário', 'Zelador dos Vinhedos'];

const ROTULOS = [['Indumentária. ', 'indumentaria'], ['Obrigações & Restrições. ', 'obrigacoes'], ['Considerações Mecânicas. ', 'consideracoes'], ['Fundamentalista. ', 'fundamentalista']];
function secao(texto) {
  const o = { texto: [], indumentaria: null, obrigacoes: null, consideracoes: null, fundamentalista: null, regraEspecial: [] };
  let atual = 'texto';
  for (const p of texto.split('\n\n')) {
    const r = ROTULOS.find(([l]) => p.startsWith(l));
    if (r) { atual = r[1]; o[atual] = p.slice(r[0].length); continue; }
    if (/^(Para representar suas habilidades únicas|Imortais\. )/.test(p)) { atual = 'regraEspecial'; o.regraEspecial.push(p); continue; }
    if (/^Mensagem de Paz\. /.test(p)) { atual = 'habilidade'; o.habilidade = [p.replace(/^Mensagem de Paz\. /, '')]; continue; }
    if (atual === 'texto' || atual === 'regraEspecial' || atual === 'habilidade') (atual === 'habilidade' ? o.habilidade : o[atual]).push(p);
    else o[atual] += '\n\n' + p;
  }
  return o;
}

export function deuses() {
  const L = [...linhas('deuses', 10, 32), ...linhas('deuses', 38, 41)];
  const { tabelas: TAB, idx } = tabelas(L);
  const nomeSac = (d) => (d === 'panteao' ? 'Sacerdote do Panteão' : 'Sacerdote de ' + DEUS[d]);
  const nomeDru = (d) => (d === 'oceano' ? 'Druida do Oceano' : d === 'arton' ? 'Druida de Arton' : 'Druida de ' + DEUS[d]);
  const nomePal = (d) => (d === 'bem' ? 'Paladino do Bem' : 'Paladino de ' + DEUS[d]);
  const E = [];
  const add = (chave, e) => E.push({ chave, ...e });
  add('intro', { nome: 'intro', inicio: 'Aventureiros podem adquirir suas habilidades' });
  add('ser-devoto', { nome: 'Ser Devoto', modo: 'titulo' });
  add('classes-divinas', { nome: 'Classes Divinas', modo: 'titulo' });
  add('classes-divinas-2', { nome: 'x', inicio: 'evangelho ao vigário' });
  add('quadro-mais-de-uma', { nome: '“Posso servir a mais de uma divindade?”', modo: 'titulo' });
  add('devocao-ampla', { nome: 'Nova Regra: Devoção Ampla', modo: 'titulo' });
  add('clerigos-e-frades', { nome: 'Clérigos & Frades', modo: 'titulo' });
  for (const d of [...SACERDOTES.slice(0, 20), 'panteao']) add('sac:' + d, { nome: d === 'panteao' ? 'Sacerdote do panteão' : 'Sacerdote de ' + DEUS[d], modo: 'titulo' });
  add('autoridades', { nome: 'Autoridades Divinas', modo: 'titulo' });
  add('autoridade', { nome: 'Autoridade Eclesiástica', modo: 'titulo' });
  add('druidas', { nome: 'druidas', modo: 'titulo' });
  for (const d of DRUIDAS) add('dru:' + d, { nome: nomeDru(d), modo: 'titulo' });
  add('paladinos', { nome: 'PALADINOS', modo: 'titulo' });
  for (const d of PALADINOS) add('pal:' + d, { nome: nomePal(d), modo: 'titulo' });
  add('frade', { nome: 'FRADE', modo: 'titulo' });
  for (const n of ['Pontos de Vida', 'Pontos de Mana', 'Perícias', 'Proficiências']) add('frade:' + n, { nome: n, modo: 'corrida', apos: 'FRADE' });
  for (const n of FRADE_HAB) add('frade:h:' + n, { nome: n, modo: 'corrida', apos: 'FRADE' });
  for (const n of ['Sacrários', 'Dom da Ressurreição e Frades']) add('frade:q:' + n, { nome: n, modo: 'titulo', apos: 'FRADE' });
  for (const n of FRADE_POD) add('frade:p:' + n, { nome: n, modo: 'corrida', apos: 'Poder de Frade. No 2' });
  const { res, faltas } = extrair(L, { entradas: E, paradas: ['Características de Classe', 'Habilidades de Classe'], ruido: CAPTIONS, ruidoIdx: idx });
  if (faltas.length) throw new Error('faltam: ' + faltas.join(', '));
  const R = {};
  res.forEach((r, i) => { R[E[i].chave] = r; });

  const regras = [];
  const regra = (id, nome, r, extra = {}) => regras.push({ id, nome, fonte: 'deuses', pagina: r.pagina, texto: listas(r.texto), ...extra });
  regra('campeoes-dos-deuses', 'Campeões dos Deuses', R.intro);
  regra('ser-devoto', 'Ser Devoto', R['ser-devoto']);
  const cd = { ...R['classes-divinas'], texto: R['classes-divinas'].texto + ' ' + R['classes-divinas-2'].texto };
  regra('classes-divinas', 'Classes Divinas', cd, { classes: ['clerigo', 'druida', 'frade', 'paladino'] });
  const q = R['quadro-mais-de-uma'];
  regra('posso-servir-a-mais-de-uma-divindade', '“Posso servir a mais de uma divindade?”', { ...q, texto: q.texto.replace(/^Sim\. Mas sem poderes, espertinho!\n\n/, '**Sim. Mas sem poderes, espertinho!**\n\n') }, { quadro: true });
  regra('devocao-ampla', 'Devoção Ampla', R['devocao-ampla'], { classes: ['clerigo', 'frade', 'druida', 'paladino'], opcional: true, rotulo: 'Nova Regra' });
  regra('clerigos-e-frades', 'Clérigos & Frades', R['clerigos-e-frades'], { classes: ['clerigo', 'frade'] });
  const campeao = (prefixo, d, nome, classes) => {
    const r = R[prefixo + ':' + d];
    const s = secao(r.texto);
    const o = { id: idDe(nome), nome, fonte: 'deuses', pagina: r.pagina, classes, divindade: DEUS[d] ? d : null, texto: s.texto.join('\n\n'), indumentaria: s.indumentaria, obrigacoes: s.obrigacoes, consideracoes: s.consideracoes, fundamentalista: s.fundamentalista };
    if (!DEUS[d]) o.devocaoAmpla = true;
    if (s.regraEspecial.length) o.regraEspecial = s.regraEspecial.join('\n\n');
    if (s.habilidade) {
      const t = s.habilidade.join('\n\n');
      const mental = / Mental\. e$/.test(t);
      o.habilidadeAlternativa = { id: 'mensagem-de-paz', nome: 'Mensagem de Paz', substitui: 'golpe-divino', texto: t.replace(/ e$/, ''), magico: mental || undefined };
    }
    regras.push(o);
  };
  for (const d of [...SACERDOTES, 'panteao']) campeao('sac', d, nomeSac(d), ['clerigo', 'frade']);
  regra('autoridades-divinas', 'Autoridades Divinas', R.autoridades, { classes: ['clerigo', 'frade'] });
  regra('druidas', 'Druidas', R.druidas, { classes: ['druida'] });
  for (const d of DRUIDAS) campeao('dru', d, nomeDru(d), ['druida']);
  regra('paladinos', 'Paladinos', R.paladinos, { classes: ['paladino'] });
  for (const d of PALADINOS) campeao('pal', d, nomePal(d), ['paladino']);

  // Autoridade Eclesiástica, versão alternativa (p. 22): o pré-requisito fica no meio, antes da lista por divindade.
  const ra = R.autoridade;
  const [p1, ...resto] = ra.texto.split('\n\n');
  const mPre = p1.match(/^(.*?)\s*Pré-requisitos?: (.+?)\.?$/);
  const itens = resto.join('\n\n').replace(/ e(?=\n|$)/g, '').split('\n\n').map((p) => {
    const m = p.match(/^([A-ZÁÉÍÓÚ][\w-]+)\. (.*)$/s);
    return m && DEUS[idDe(m[1])] ? `- **${m[1]}.** ${m[2]}` : p;
  });
  const porDivindade = {};
  for (const it of itens) { const m = it.match(/^- \*\*([^*]+)\.\*\* (.*)$/s); if (m) porDivindade[idDe(m[1])] = m[2]; }
  const autoridade = { classe: 'clerigo', id: 'autoridade-eclesiastica-deuses', nome: 'Autoridade Eclesiástica', fonte: 'deuses', pagina: ra.pagina, texto: mPre[1] + '\n\n' + itens.join('\n'), preRequisito: mPre[2], versaoAlternativaDe: 'autoridade-eclesiastica', tambemFrade: true, porDivindade };

  // Linhagem Abençoada (p. 33): página em duas colunas com arte; texto bruto embaralhado. Montado na ordem da página renderizada.
  const B = linhas('deuses', 33, 33).map((x) => x.t);
  const ach = (ini) => { const l = B.find((t) => t.startsWith(ini)); if (!l) throw new Error('linhagem: ' + ini); return l; };
  // linhas com as duas colunas coladas: [início da linha, início da coluna da direita]
  const parte = (ini, dir) => { const l = ach(ini); const k = l.indexOf(dir); if (k < 0) throw new Error('linhagem: ' + dir); return [l.slice(0, k).trim(), l.slice(k).trim()]; };
  const duas = [
    parte('inesperados. Um jovem', 'aprende uma magia divina'), parte('benevolente pode se tornar', 'acesso, limitado'),
    parte('enquanto outro, abençoado', 'descansar, pode trocar'), parte('maligna, pode ser confundido', 'mesmos círculos.'),
    parte('forçado a fugir. Mesmo alguém', 'divinas de 4º e 5º'),
  ];
  const desc = juntar([
    ach('Éconsenso').replace(/^Éconsenso/, 'É consenso'), ach('violar essa regra suprema'), '',
    ach('Feiticeiros de linhagem abençoada'), '',
    ach('Como isso acontece é um') + ' ' + ach('mistério.') + ' ' + ach('Marah, enquanto uma dançarina') + ' ' + ach('pode receber a bênção de Thwor'), '',
    ach('Ostentar tais poderes'), ach('mente se veem envolvidos'), ...duas.map((d) => d[0]), ach('uma vida tranquila pode'), '',
    ach('Embora abençoados sejam'), ach('gerar inveja.'), '',
    ach('A relação dos abençoados'), ach('tem por receber'), ach('ados costumam ter'),
  ]);
  const basica = juntar([ach('• Básica.'), ach('escolha não pode ser mudada. Você aprende'), ach('uma magia divina de 1º círculo e pode'), ach('feiticeiro. No 2º nível')]).replace(/^• Básica\. /, '');
  const aprimorada = (ach('• Aprimorada.') + ' ' + ach('de círculo igual ou menor') + ' ' + ach('custam –1 PM')).replace(/^• Aprimorada\. /, '');
  const superior = [ach('• Superior.'), ...duas.map((d) => d[1])].join(' ').replace(/^• Superior\. /, '');
  regras.push({ id: 'linhagem-abencoada', nome: 'Linhagem Abençoada', fonte: 'deuses', pagina: 33, classes: ['arcanista'], tipo: 'linhagem', texto: desc, basica, aprimorada, superior });

  // Frade
  const fix = (t) => t.replace(/(\d)°/g, '$1º');
  const pv = R['frade:Pontos de Vida'].texto, pm = R['frade:Pontos de Mana'].texto;
  const habilidades = FRADE_HAB.map((n) => { const e = entrada(R['frade:h:' + n], { nome: n, comPre: false }); e.texto = fix(e.texto); return e; });
  const poderes = FRADE_POD.map((n) => entrada(R['frade:p:' + n], { nome: n }));
  const quadros = ['Sacrários', 'Dom da Ressurreição e Frades'].map((n) => { const r = R['frade:q:' + n]; return { id: idDe(n), nome: n, pagina: r.pagina, texto: listas(r.texto) }; });
  const frade = {
    id: 'frade', nome: 'Frade', fonte: 'deuses', pagina: 38, descricao: R.frade.texto,
    atributoChave: 'Sabedoria', pvInicial: +pv.match(/começa com (\d+) pontos de vida/)[1], pvNivel: +pv.match(/ganha (\d+) PV/)[1], pmNivel: +pm.match(/^(\d+) PM/)[1],
    pvTexto: pv, pmTexto: pm, periciasTexto: R['frade:Perícias'].texto, proficienciasTexto: R['frade:Proficiências'].texto,
    tabela: TAB['Tabela 1-1: O Frade'], habilidades, poderes, quadros,
  };
  return { regras, autoridade, frade, R };
}

if (process.argv[1] && process.argv[1].endsWith('g-deuses.mjs')) {
  const { regras, autoridade, frade } = deuses();
  for (const r of regras) console.log('\n== ' + r.id + ' (p. ' + r.pagina + ') ' + (r.divindade || '') + '\n' + JSON.stringify(r, null, 1).slice(0, 2500));
  console.log('\n== AUTORIDADE\n' + JSON.stringify(autoridade, null, 1));
  console.log('\n== FRADE\n' + JSON.stringify({ ...frade, habilidades: undefined, poderes: undefined }, null, 1));
  for (const h of frade.habilidades) console.log('-- ' + h.nome + ' (p. ' + h.pagina + ')' + (h.magico ? ' [M]' : '') + '\n' + h.texto);
  for (const p of frade.poderes) console.log('-- P ' + p.nome + ' (p. ' + p.pagina + ')' + (p.magico ? ' [M]' : '') + ' PRE: ' + p.preRequisito + '\n' + p.texto);
}
