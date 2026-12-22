// Monta dados/fonte/poderes.texto.json a partir das fatias do recortador (rode rodar-fatiar.mjs antes).
// Tudo o que é texto vem das fatias (texto bruto da skill); aqui só se limpa, junta e estrutura.
import fs from 'node:fs';
import path from 'node:path';
import { PLANO, PLANO_DEUSES, DESCARTE } from './plano.mjs';

const AQUI = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const RAIZ = path.resolve(AQUI, '../../../..');
const fatias = JSON.parse(fs.readFileSync(path.join(AQUI, 'fatias-poderes.json'), 'utf8'));
const fatiasD = JSON.parse(fs.readFileSync(path.join(AQUI, 'fatias-deuses.json'), 'utf8'));
const avisos = [];
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const DEUSES = ['Aharadak', 'Allihanna', 'Arsenal', 'Azgher', 'Hyninn', 'Kallyadranoch', 'Khalmyr', 'Lena', 'Lin-Wu', 'Marah', 'Megalokk', 'Nimb',
  'Oceano', 'Sszzaas', 'Tanna-Toh', 'Tenebra', 'Thwor', 'Thyatis', 'Valkaria', 'Wynna'];
const deusPorNome = new Map(DEUSES.map((d) => [semAcento(d), slug(d)]));
function listaDeDeuses(s) {
  const partes = s.split(/,\s*/).map((x) => x.trim()).filter(Boolean);
  if (!partes.length) return null;
  const ids = partes.map((p) => deusPorNome.get(semAcento(p)));
  return ids.every(Boolean) ? ids : null;
}

// Títulos com o deus na mesma linha (ou grafia a corrigir): bruto -> [nome canônico, deuses?]
const TITULOS = {
  'Arma Secundária grande': ['Arma Secundária Grande'],
  'Armas da ambição': ['Armas da Ambição'],
  'Arsenal das profundezas Oceano': ['Arsenal das Profundezas', 'Oceano'],
  'Dom da Ressurreição Thyatis': ['Dom da Ressurreição', 'Thyatis'],
  'Êxtase da Loucura Aharadak, Nimb': ['Êxtase da Loucura', 'Aharadak, Nimb'],
  'Habitante do Deserto Azgher': ['Habitante do Deserto', 'Azgher'],
  'Percepção Temporal Aharadak': ['Percepção Temporal', 'Aharadak'],
  'Pesquisa Abençoada Tanna-Toh': ['Pesquisa Abençoada', 'Tanna-Toh'],
  'Presas Primordiais Kallyadranoch, Megalokk': ['Presas Primordiais', 'Kallyadranoch, Megalokk'],
  'Presas venenosas': ['Presas Venenosas'],
  'Servos do Dragão Kallyadranoch': ['Servos do Dragão', 'Kallyadranoch'],
  'Sorte dos loucos': ['Sorte dos Loucos'],
  'Transmissão da Loucura Nimb': ['Transmissão da Loucura', 'Nimb'],
  'Membros extras': ['Membros Extras'],
  'Magia Acelerada Aprimoramento': ['Magia Acelerada'],
  'Ataque com o cabo': ['Ataque com o Cabo'],
  'Explosão Fulgente Aprimoramento': ['Explosão Fulgente'],
  'Gênese Elemental Aprimoramento': ['Gênese Elemental'],
  'Alimentar-se do Pavor Kallyadranoch, Megalokk': ['Alimentar-se do Pavor', 'Kallyadranoch, Megalokk'],
  'Alma de Mudança Thwor, Valkaria': ['Alma de Mudança', 'Thwor, Valkaria'],
  'Andarilho Carregado Valkaria': ['Andarilho Carregado', 'Valkaria'],
  'Armas da Destruição Arsenal': ['Armas da Destruição', 'Arsenal'],
  'Armas da Selvageria Megalokk': ['Armas da Selvageria', 'Megalokk'],
  'Aventureiro Inquieto Valkaria': ['Aventureiro Inquieto', 'Valkaria'],
  'Cerimonialista Divino Lin-Wu': ['Cerimonialista Divino', 'Lin-Wu'],
  'Chamado Monstruoso Megalokk': ['Chamado Monstruoso', 'Megalokk'],
  'Companheiro CelesteLena, Marah': ['Companheiro Celeste', 'Lena, Marah'],
  'Companheiro Silvestre Allihanna': ['Companheiro Silvestre', 'Allihanna'],
  'Convicção Ambiciosa Valkaria': ['Convicção Ambiciosa', 'Valkaria'],
  'Discurso Conciliador Marah': ['Discurso Conciliador', 'Marah'],
  'Espalhar a Corrupção Aharadak': ['Espalhar a Corrupção', 'Aharadak'],
  'Estouro da Trobada Allihanna': ['Estouro da Trobada', 'Allihanna'],
  'Expurgar a Derrota Arsenal': ['Expurgar a Derrota', 'Arsenal'],
  'Ferramentas da Guerra Arsenal': ['Ferramentas da Guerra', 'Arsenal'],
  'Imolação Sagrada Azgher, Thyatis': ['Imolação Sagrada', 'Azgher, Thyatis'],
  'Navegador Sagrado Oceano': ['Navegador Sagrado', 'Oceano'],
  'O dobro ou nada': ['O Dobro ou Nada'],
  'O Futuro que vier disso Thwor': ['O Futuro que Vier Disso', 'Thwor'],
  'Poder Sem Limites Kallyadranoch': ['Poder sem Limites', 'Kallyadranoch'],
  'Proeminência Solar Azgher': ['Proeminência Solar', 'Azgher'],
  'Redirecionar Destino Thyatis': ['Redirecionar Destino', 'Thyatis'],
  'Remorso do Belicista Marah': ['Remorso do Belicista', 'Marah'],
  'Trilha Desimpedida Allihanna': ['Trilha Desimpedida', 'Allihanna'],
  'Vitória a qualquer custo': ['Vitória a Qualquer Custo'],
  'Guardei para Você Poder Concedido': ['Guardei para Você'],
};
const APRIMORAMENTO_NO_TITULO = new Set(['Magia Acelerada Aprimoramento', 'Explosão Fulgente Aprimoramento', 'Gênese Elemental Aprimoramento']);
// legendas de ilustração e lixo de diagramação que caem no meio das entradas
const LIXO = [/^Um Inexpugnável cavaleiro( de Khalmyr)?$/, /^de Khalmyr$/, /^\ufeff?$/, /^Os vinte deuses do Panteão de Arton$/, /^Deuses menores, mas não menos importantes$/,
  /^Lin-Wu não liga se você for esquisito, desde que seja honrado$/];

const fimDeFrase = /[.!?:…]["”’)]*$/;
function limpar(texto, info = {}) {
  let ps = texto.split(/\n\n+/).map((p) => p.replace(/\ufeff/g, '').trim()).filter((p) => p && !LIXO.some((r) => r.test(p)));
  if (ps[0] === 'Aprimoramento') { info.aprimoramento = true; ps.shift(); }
  if (ps[0] === 'Poder Concedido') ps.shift();
  // ícone de efeito mágico (LB p. 228: "marcados com o símbolo e"): sai como " e" depois do ponto
  ps = ps.map((p) => { if (/\.\s?e$/.test(p)) { info.magico = true; return p.replace(/\s?e$/, ''); } return p; });
  // junta parágrafos quebrados por coluna/página
  const out = [];
  for (const p of ps) {
    const ant = out[out.length - 1];
    if (ant != null && /[a-zà-ú]-$/.test(ant) && /^[a-zà-ú]/.test(p)) out[out.length - 1] = ant.slice(0, -1) + p;
    else if (ant != null && !fimDeFrase.test(ant) && !/^(\||- )/.test(p) && !/^\|/.test(ant)) out[out.length - 1] = ant + ' ' + p;
    else out.push(p);
  }
  return out.join('\n\n').replace(/ {2,}/g, ' ');
}
function tirarPreReq(texto) {
  const re = /Pré-requisitos?:\s*/g;
  let m, ult = null;
  while ((m = re.exec(texto))) ult = m;
  if (!ult) return { texto, preRequisito: null };
  const antes = texto.slice(0, ult.index).replace(/\s+$/, '');
  const resto = texto.slice(ult.index + ult[0].length);
  const fim = resto.search(/\.(?=\s+[A-ZÀ-Ú“]|\s*$)/);
  const pre = (fim >= 0 ? resto.slice(0, fim) : resto).trim();
  const depois = fim >= 0 ? resto.slice(fim + 1).trim() : '';
  return { texto: (antes + (depois ? (/^\n/.test(resto.slice(fim + 1)) ? '\n\n' : ' ') + depois : '')).trim(), preRequisito: pre };
}

// ---------- poderes ----------
const poderes = [];
const extras = {}; // fatias descartadas que guardamos (regras, quadros)
let k = 0;
for (const pl of PLANO) {
  let grupo = pl.grupo;
  const vistos = new Map();
  pl.nomes.forEach((n) => vistos.set(n, (vistos.get(n) || 0) + 1));
  const jaVi = new Map();
  for (const bruto of pl.nomes) {
    const f = fatias[k++];
    if (!f || f.nome !== bruto) throw new Error(`fatia fora de ordem: esperava ${bruto}, veio ${f && f.nome}`);
    jaVi.set(bruto, (jaVi.get(bruto) || 0) + 1);
    // cabeçalhos de grupo
    if (/^Poderes de Combate$/i.test(bruto)) grupo = 'combate';
    if (/^Poderes de Destino$/i.test(bruto)) grupo = 'destino';
    if (/^Poderes de Magia$/i.test(bruto)) grupo = 'magia';
    if (/^(Novos )?Poderes Concedidos$/i.test(bruto)) grupo = 'concedido';
    if (/^Poderes da Tormenta$/i.test(bruto)) grupo = 'tormenta';
    if (DESCARTE.has(bruto) || (vistos.get(bruto) > 1 && jaVi.get(bruto) === 1)) { extras[`${f.livro}:${bruto}:${jaVi.get(bruto)}`] = f; continue; }
    const [nomeCanon, deusesTitulo] = TITULOS[bruto] || [bruto];
    const info = {};
    if (APRIMORAMENTO_NO_TITULO.has(bruto)) info.aprimoramento = true;
    // antes de juntar parágrafos: tira a linha de título "Nome (Destino)" e a linha de deuses
    let brutos = f.texto.split(/\n\n+/).map((p) => p.replace(/\ufeff/g, '').trim()).filter(Boolean);
    let g = grupo;
    const mg = brutos[0] && brutos[0].match(/\((?:Poder de )?(Combate|Destino|Magia)\)$/);
    if (mg) { g = mg[1].toLowerCase(); brutos.shift(); }
    let deuses = deusesTitulo ? listaDeDeuses(deusesTitulo) : null;
    if (g === 'concedido' && !deuses) {
      deuses = listaDeDeuses(brutos[0] || '');
      if (deuses) brutos.shift(); else avisos.push(`${nomeCanon}: sem linha de deuses`);
    }
    let texto = limpar(brutos.join('\n\n'), info);
    const { texto: t2, preRequisito } = tirarPreReq(texto);
    const r = { id: slug(nomeCanon), nome: nomeCanon, fonte: f.livro, pagina: f.pagina, grupo: g, texto: t2, preRequisito };
    if (deuses) r.deuses = deuses;
    if (g === 'tormenta') r.tormenta = true;
    if (/escolher este poder (outras vezes|quantas vezes)/i.test(t2)) r.repetivel = true;
    if (info.magico) r.magico = true;
    if (info.aprimoramento) r.aprimoramento = true;
    poderes.push(r);
  }
}
if (k !== fatias.length) throw new Error(`sobraram fatias: ${fatias.length - k}`);
const P = (id) => { const p = poderes.find((x) => x.id === id); if (!p) throw new Error('sem poder ' + id); return p; };
const X = (chave) => { const f = extras[chave]; if (!f) throw new Error('sem extra ' + chave); return f; };

// ---------- consertos pontuais (texto conferido nas páginas renderizadas) ----------
// Ao Sabor do Destino (LB pp. 129–130): a tabela saiu em colunas soltas
{
  const p = P('ao-sabor-do-destino');
  const ps = p.texto.split('\n\n');
  const intro = ps[0];
  const iR = p.texto.indexOf('Os bônus não são cumulativos'); const regra = iR >= 0 ? p.texto.slice(iR) : null;
  if (!intro.startsWith('Confiando') || !regra) throw new Error('Ao Sabor do Destino mudou');
  const linhas = [['6º', '+2 em uma perícia'], ['7º', '+1 na Defesa'], ['8º', '+1 nas rolagens de dano'], ['9º', '+1 em um atributo'],
    ['11º', '+2 em uma perícia'], ['12º', '+2 na Defesa'], ['13º', '+2 nas rolagens de dano'], ['14º', '+1 em um atributo'],
    ['16º', '+2 em uma perícia'], ['17º', '+3 na Defesa'], ['18º', '+3 nas rolagens de dano'], ['19º', '+1 em um atributo']];
  p.texto = [intro, '| Nível | Benefício |\n|---|---|\n' + linhas.map(([a, b]) => `| ${a} | ${b} |`).join('\n'), regra].join('\n\n');
}
// Meditação Autoafirmativa (Heróis p. 80): tabela de benefícios
{
  const p = P('meditacao-autoafirmativa');
  const ps = p.texto.split('\n\n');
  const iF = p.texto.indexOf('Enquanto medita'); const intro = ps[0], fim = iF >= 0 ? p.texto.slice(iF) : null;
  if (!intro.startsWith('Você pode entrar') || !fim) throw new Error('Meditação mudou');
  const linhas = [['“Eu sei lutar.” +1 em testes de ataque', 15], ['“Eu sei lutar muito bem.” +2 em testes de ataque', 20],
    ['“Por Anilatir, como eu luto bem!” +3 em testes de ataque', 25], ['“Ninguém toca em mim.” +2 na Defesa', 20],
    ['“Nada me afeta.” +5 em testes de resistência', 20], ['“Eu sei fazer isso.” Torna-se treinado em uma perícia', 17],
    ['“Eu sou bom demais!” Pode usar um poder cujos pré-requisitos você cumpra', 22]];
  p.texto = [intro, '| Benefício | CD |\n|---|---|\n' + linhas.map(([a, b]) => `| ${a} | ${b} |`).join('\n'), fim].join('\n\n');
}
// Nimb (Deuses p. 46): tabela 1d6
{
  const p = P('nimb');
  const intro = p.texto.split('\n\n')[0];
  if (!intro.startsWith('Você é Nimb')) throw new Error('Nimb mudou');
  const linhas = [['1', 'Criaturas em um cone de 6m.', 'Ficam verdes por 1 dia; sofrem –2 em testes baseados em Carisma.'],
    ['2', 'Até 1d3 criaturas em alcance médio.', 'Curam 3d6 PV.'],
    ['3', 'Criaturas em um raio de 9m.', 'Em seu próximo teste, rolam 2 dados e você escolhe o resultado.'],
    ['4', 'Criaturas em uma esfera com 6m de raio em alcance curto.', 'Perdem 3d6+3 pontos de vida.'],
    ['5', 'Criaturas em 1d3 linhas de 15m.', 'Recebem 1d4 PM temporários que duram 1 rodada.'],
    ['6', 'Criaturas escolhidas em alcance curto.', 'Podem usar Poder Oculto (Tormenta20, p. 134) até o fim da cena.']];
  p.texto = intro + '\n\n| 1d6 | Área/Alvo | Efeito |\n|---|---|---|\n' + linhas.map((l) => `| ${l.join(' | ')} |`).join('\n');
}
// Secreção Cicatrizante (Heróis p. 83): o fim do texto ficou depois da Tabela 1-21
{
  const p = P('secrecao-cicatrizante');
  const sobra = X('herois:Tempo Místico:1').texto.split('\n\n').pop();
  if (!p.texto.endsWith('Para cada dois') || !sobra.startsWith('outros poderes da Tormenta')) throw new Error('Secreção mudou');
  p.texto += ' ' + sobra;
}
// Espírito de União (Heróis pp. 94–95): o fim ficou depois do quadro "O Dilema do Jogador Ausente"
{
  const p = P('espirito-de-uniao');
  const q = X('herois:O Dilema do Jogador Ausente:1');
  const ps = q.texto.split('\n\n');
  const i = ps.findIndex((x) => x.startsWith('a esse total'));
  if (i < 0) throw new Error('Espírito de União mudou');
  const resto = tirarPreReq(ps.slice(i).join(' '));
  p.texto = p.texto + ' ' + resto.texto;
  p.preRequisito = resto.preRequisito;
  extras.dilema = { ...q, texto: ps.slice(0, i).join('\n\n') };
}
// Magia Suspensa (Heróis p. 82): o texto não tem pré-requisito; a Tabela 1-20 (p. 81) dá "lançar magias de 2º círculo"
P('magia-suspensa').preRequisitoTabela = 'Lançar magias de 2º círculo';
// Restrições de classe ditas no texto (e na tabela da p. 127 do LB)
P('dom-da-imortalidade').apenasClasses = ['paladino'];
P('dom-da-ressurreicao').apenasClasses = ['clerigo', 'frade'];
{
  const q = fatiasD.find((f) => f.nome === 'Dom da Ressurreição e Frades');
  P('dom-da-ressurreicao').adendos = [{ fonte: 'deuses', pagina: q.pagina, texto: limpar(q.texto) }];
}
// Exaltar Honra: "Apenas personagens com a habilidade Abençoado ou Devoto Fiel podem escolher este poder."
P('exaltar-honra').apenasHabilidades = ['Abençoado', 'Devoto Fiel'];
// Poderes sem grupo dito no livro
for (const id of ['coracao-de-dragao', 'as-da-cozinha', 'bom-de-garfo']) P(id).grupoInferido = true;
for (const id of ['as-da-cozinha', 'bom-de-garfo']) P(id).opcional = 'Culinária Avançada (Heróis de Arton, p. 305)';
// Poderes de Montaria (Ameaças p. 223)
for (const id of ['adestrar-montaria', 'combate-montado', 'dois-como-um', 'resistencia-montada']) P(id).montaria = true;
// Heróis p. 78: poderes de grupo
for (const p of poderes) if (p.grupo === 'grupo') p.poderDeGrupo = true;

// ---------- poderes concedidos de deuses menores (Deuses pp. 231–233) ----------
const menores = { 'Liberdade Irrestrita': 'gwendolynn', 'Guardei para Você Poder Concedido': 'mauziell', 'Incentivador da Economia': 'tibar' };
for (const [bruto, deus] of Object.entries(menores)) {
  const f = fatiasD.find((x) => x.nome === bruto);
  const info = {};
  const nome = (TITULOS[bruto] || [bruto])[0];
  const { texto, preRequisito } = tirarPreReq(limpar(f.texto, info));
  const r = { id: slug(nome), nome, fonte: f.livro, pagina: f.pagina, grupo: 'concedido', texto, preRequisito, deuses: [deus], deusMenor: true };
  if (info.magico) r.magico = true;
  poderes.push(r);
}

// ---------- Tabela 1-2 (Deuses p. 43): deus -> novos poderes ----------
const tab12 = (() => {
  const bruto = X('deuses:Divindade Aharadak Allihanna Arsenal Azgher Hyninn Kallyadranoch Khalmyr Lena Lin-Wu Marah Megalokk Nimb Oceano Sszzaas Tanna-Toh Tenebra Thwor Thyatis Valkaria Wynna:1')
    .texto.split('\n\n').find((x) => x.startsWith('Poderes Concedidos '));
  const conhecidos = new Map(poderes.filter((p) => p.fonte === 'deuses').map((p) => [semAcento(p.nome), p.id]));
  const itens = bruto.replace(/^Poderes Concedidos /, '').split(/,\s*/);
  const linhas = [[]];
  for (const it of itens) {
    const n = semAcento(it);
    if (conhecidos.has(n)) { linhas[linhas.length - 1].push(conhecidos.get(n)); continue; }
    const pal = it.split(' ');
    let ok = false;
    for (let i = 1; i < pal.length; i++) {
      const a = semAcento(pal.slice(0, i).join(' ')), b = semAcento(pal.slice(i).join(' '));
      if (conhecidos.has(a) && conhecidos.has(b)) { linhas[linhas.length - 1].push(conhecidos.get(a)); linhas.push([conhecidos.get(b)]); ok = true; break; }
    }
    if (!ok) throw new Error('Tabela 1-2: não reconheci ' + it);
  }
  if (linhas.length !== 20) throw new Error('Tabela 1-2: ' + linhas.length + ' linhas');
  return Object.fromEntries(DEUSES.map((d, i) => [slug(d), linhas[i]]));
})();
// confere a Tabela 1-2 com a linha de deuses de cada entrada
for (const p of poderes.filter((x) => x.fonte === 'deuses' && !x.deusMenor)) {
  const daTabela = Object.entries(tab12).filter(([, l]) => l.includes(p.id)).map(([d]) => d).sort();
  const daEntrada = [...(p.deuses || [])].sort();
  if (daTabela.join() !== daEntrada.join()) avisos.push(`Tabela 1-2 × entrada: ${p.nome}: tabela ${daTabela} / entrada ${daEntrada}`);
  p.deuses = daTabela; // vale a Tabela 1-2
}

// ---------- divindades ----------
const RACAS = {
  dahllan: 'dahllan', elfo: 'elfo', elfos: 'elfo', silfide: 'silfide', silfides: 'silfide', anao: 'anao', anoes: 'anao', minotauro: 'minotauro', minotauros: 'minotauro',
  aggelus: 'suraggel:aggelus', qareen: 'qareen', hynne: 'hynne', goblin: 'goblin', goblins: 'goblin', medusa: 'medusa', medusas: 'medusa',
  sulfure: 'suraggel:sulfure', trog: 'trog', trogs: 'trog', golem: 'golem', golens: 'golem', kliren: 'kliren', osteon: 'osteon',
  'sereias/ tritoes': 'sereia', 'sereias/tritoes': 'sereia', 'sereia/tritao': 'sereia', lefou: 'lefou', duende: 'duende', duendes: 'duende',
  eiradaan: 'eiradaan', galokk: 'galokk', satiro: 'satiro', satiros: 'satiro', humano: 'humano', humanos: 'humano',
};
const CLASSES = {
  arcanista: 'arcanista', arcanistas: 'arcanista', barbaro: 'barbaro', barbaros: 'barbaro', bardo: 'bardo', bardos: 'bardo', bucaneiro: 'bucaneiro',
  bucaneiros: 'bucaneiro', cacador: 'cacador', cacadores: 'cacador', cavaleiro: 'cavaleiro', cavaleiros: 'cavaleiro', clerigo: 'clerigo', clerigos: 'clerigo',
  druida: 'druida', druidas: 'druida', guerreiro: 'guerreiro', guerreiros: 'guerreiro', inventor: 'inventor', inventores: 'inventor', ladino: 'ladino',
  ladinos: 'ladino', lutador: 'lutador', lutadores: 'lutador', nobre: 'nobre', nobres: 'nobre', paladino: 'paladino', paladinos: 'paladino',
  treinador: 'treinador', frade: 'frade', 'paladino (unico)': 'paladino',
};
// listas dos deuses menores usam plural; as dos deuses maiores (Deuses pp. 34–35), singular
const PLURAL_RACA = { 'elfos-do-mar': 'elfo-do-mar', centauros: 'centauro', gnolls: 'gnoll', nagahs: 'nagah' };
function lerDevotos(lista, alvo) {
  for (const tok0 of lista.split(/,\s*/)) {
    const tok = tok0.replace(/\.$/, '').trim();
    const n = semAcento(tok);
    if (!n) continue;
    if (RACAS[n]) alvo.racas.add(RACAS[n]);
    else if (CLASSES[n]) { alvo.classes.add(CLASSES[n]); if (n === 'paladino (unico)') alvo.paladinoUnico = true; }
    else { const r = tok.charAt(0).toLowerCase() + tok.slice(1); alvo.outrasRacas.add(PLURAL_RACA[r] || r); }
  }
}
const ARMAS = { 'Corrente de espinhos.': 'corrente-de-espinhos', 'Bordão.': 'bordao', 'Martelo de guerra.': 'martelo-de-guerra', 'Cimitarra.': 'cimitarra',
  'Adaga.': 'adaga', 'Lança.': 'lanca', 'Espada longa.': 'espada-longa', 'Katana.': 'katana', 'Maça.': 'maca', 'Tridente.': 'tridente',
  'Machado de guerra.': 'machado-de-guerra', 'Mangual.': 'mangual' };
const TITULO_DEUSES = { aharadak: ['Deus da Tormenta', 148], allihanna: ['Deusa da Natureza', 152], arsenal: ['Deus da Guerra', 156], azgher: ['Deus-Sol', 160],
  hyninn: ['Deus da Trapaça', 164], kallyadranoch: ['Deus dos Dragões', 168], khalmyr: ['Deus da Justiça', 172], lena: ['Deusa da Vida', 176],
  'lin-wu': ['Deus da Honra', 180], marah: ['Deusa da Paz e do Amor', 184], megalokk: ['Deus dos Monstros', 188], nimb: ['Deus do Caos', 192],
  oceano: ['Deus dos Mares', 196], sszzaas: ['Deus da Traição', 200], 'tanna-toh': ['Deusa do Conhecimento', 204], tenebra: ['Deusa das Trevas', 208],
  thwor: ['Deus dos Goblinoides', 212], thyatis: ['Deus da Ressurreição e da Profecia', 216], valkaria: ['Deusa da Aventura', 220], wynna: ['Deusa da Magia', 224] };

function camposDeus(texto) {
  const ps = limpar(texto).split('\n\n');
  const rot = { 'Crenças e Objetivos': 'crencas', 'Símbolo Sagrado': 'simbolo', 'Canalizar Energia': 'energia', 'Arma Preferida': 'armaPreferida',
    'Devotos': 'devotosTexto', 'Poderes Concedidos': 'poderesTexto', 'Obrigações & Restrições': 'obrigacoes' };
  const r = { descricao: [], extra: [] };
  let atual = 'descricao';
  for (const p of ps) {
    const m = p.match(/^(Crenças e Objetivos|Símbolo Sagrado|Canalizar Energia|Arma Preferida|Devotos|Poderes Concedidos|Obrigações & Restrições)\.\s*(.*)$/s);
    if (m) { atual = rot[m[1]]; r[atual] = [m[2]]; continue; }
    if (/^Divindade Aharadak/.test(p)) { atual = 'extra'; continue; } // Tabela 1-20 (LB p. 97)
    (r[atual] = r[atual] || []).push(p);
  }
  const out = {};
  for (const [c, v] of Object.entries(r)) if (c !== 'extra') out[c] = v.join('\n\n');
  return out;
}
const divindades = [];
const fatDeus = (livro, nome) => fatiasD.find((f) => f.livro === livro && f.nome === nome);
for (const nome of DEUSES) {
  const id = slug(nome);
  const f = fatDeus('lb', nome);
  const c = camposDeus(f.texto);
  const fD = fatiasD.find((x) => x.livro === 'deuses' && x.nome === nome);
  const textoD = limpar(fD.texto);
  const dev = { racas: new Set(), classes: new Set(), outrasRacas: new Set(), qualquer: false };
  const lbDev = c.devotosTexto;
  if (/^Quaisquer/.test(lbDev) || /^Aventureiros;/.test(lbDev)) dev.qualquer = true;
  else if (/^Qualquer duyshidakk/.test(lbDev)) { dev.qualquer = true; dev.condicao = 'ser duyshidakk (aceito como membro do povo goblinoide; LB p. 104)'; }
  else lerDevotos(lbDev, dev);
  // listas atualizadas de Deuses de Arton (pp. 34–35)
  const mR = textoD.match(/Raças\.\s*(.*?)(?=\s*Classes\.|$)/s), mC = textoD.match(/Classes\.\s*(.*)$/s);
  if (/^Raças\/Classes\.\s*Todas\.$/.test(textoD)) dev.qualquer = true;
  else if (/^Raças\/Classes\.\s*Todas duyshidakk/.test(textoD)) { /* Thwor: já marcado */ }
  else {
    if (mR && !/^Todas\.?$/.test(mR[1].trim())) lerDevotos(mR[1].replace(/\.$/, ''), dev);
    if (mC && !/^Todas,/.test(mC[1].trim())) lerDevotos(mC[1].replace(/\.$/, ''), dev);
    if (mR && /^Todas\.?$/.test(mR[1].trim()) && mC && /^Todas,/.test(mC[1].trim())) { dev.qualquer = true; dev.condicao = 'exceto classes com devoção específica que não inclui Valkaria, como druida (Deuses p. 35)'; }
  }
  const poderesLB = c.poderesTexto.replace(/\.$/, '').split(/,\s*/).map(slug);
  for (const pid of poderesLB) { const p = P(pid); if (!(p.deuses || []).includes(id)) avisos.push(`LB ${nome}: lista ${pid}, mas a entrada do poder não cita o deus`); }
  const [titulo, pagTitulo] = TITULO_DEUSES[id];
  const energia = semAcento(c.energia.replace(/\.$/, ''));
  divindades.push({
    id, nome, fonte: 'lb', pagina: f.pagina, titulo, tituloFonte: { fonte: 'deuses', pagina: pagTitulo },
    descricao: c.descricao, crencas: c.crencas, simbolo: c.simbolo, energia, armaPreferida: c.armaPreferida, armaPreferidaId: ARMAS[c.armaPreferida] || null,
    devotosTexto: lbDev, devotosAtualizados: { fonte: 'deuses', pagina: fD.pagina, texto: textoD },
    devotos: { racas: [...dev.racas], classes: [...dev.classes], qualquer: dev.qualquer, ...(dev.condicao ? { condicao: dev.condicao } : {}), ...(dev.outrasRacas.size ? { outrasRacas: [...dev.outrasRacas] } : {}) },
    poderes: [...new Set([...poderesLB, ...tab12[id]])],
    obrigacoes: c.obrigacoes,
  });
}
// confere: todo concedido do LB está na lista de algum deus e vice-versa
for (const p of poderes.filter((x) => x.grupo === 'concedido' && !x.deusMenor)) {
  const listam = divindades.filter((d) => d.poderes.includes(p.id)).map((d) => d.id).sort();
  if (listam.join() !== [...p.deuses].sort().join()) avisos.push(`deuses × poder ${p.nome}: listas dos deuses ${listam} / entrada ${p.deuses}`);
}
// deuses menores (Deuses pp. 231–233)
const MENORES = [['Gwendolynn, a Deusa da Liberdade', 'gwendolynn', 'Gwendolynn', 'Deusa da Liberdade', 'liberdade-irrestrita'],
  ['Mauziell, a Deusa das Avós', 'mauziell', 'Mauziell', 'Deusa das Avós', 'guardei-para-voce'],
  ['Tibar, o Deus do Comércio', 'tibar', 'Tibar', 'Deus do Comércio', 'incentivador-da-economia']];
for (const [bruto, id, nome, titulo, poder] of MENORES) {
  const f = fatDeus('deuses', bruto);
  const ps = f.texto.split(/\n\n+/);
  const m = ps[0].trim().match(/^(.*), status divino (\d)$/);
  if (!m) throw new Error('deus menor sem status: ' + nome);
  const c = camposDeus(ps.slice(1).join('\n\n'));
  const dev = { racas: new Set(), classes: new Set(), outrasRacas: new Set(), qualquer: false };
  lerDevotos(c.devotosTexto.replace(/\.$/, ''), dev);
  divindades.push({
    id, nome, fonte: 'deuses', pagina: f.pagina, titulo, menor: true, natureza: m[1], status: +m[2],
    descricao: c.descricao, crencas: c.crencas, simbolo: c.simbolo, energia: semAcento(c.energia.replace(/\.$/, '')), armaPreferida: c.armaPreferida,
    armaPreferidaId: null, devotosTexto: c.devotosTexto,
    devotos: { racas: [...dev.racas], classes: [...dev.classes], qualquer: false, ...(dev.paladinoUnico ? { paladinoUnico: true } : {}), ...(dev.outrasRacas.size ? { outrasRacas: [...dev.outrasRacas] } : {}) },
    poderes: [poder], obrigacoes: c.obrigacoes,
  });
}
divindades.find((d) => d.id === 'mauziell').armaPreferidaId = 'clava'; // "Bengala (conta como uma clava; Tormenta20, p. 147)"

// ---------- regras ----------
const texto = (f) => limpar(f.texto);
const regraLivro = (f, mais = {}) => ({ fonte: f.livro, pagina: f.pagina, texto: texto(f), ...mais });
// título sem ponto final acaba colado ao parágrafo seguinte pelo limpar(): separa de novo
const negritar = (t, titulos) => t.split('\n\n').map((p) => { const ti = titulos.find((x) => p === x || p.startsWith(x + ' ')); return ti ? `**${ti}**` + (p.length > ti.length ? '\n\n' + p.slice(ti.length + 1) : '') : p; }).join('\n\n');
const deusesP11 = Object.fromEntries(['Classes Divinas', 'Fundamentalistas', 'Outros Fundamentalistas', 'Posso servir a mais de uma divindade?', 'Nova Regra: Devoção Ampla']
  .map((n) => [n, fatDeus('deuses', n)]));
const ampla = texto(deusesP11['Nova Regra: Devoção Ampla']).split('\n\n');
const iAmpla = ampla.findIndex((x) => x.startsWith('evangelho ao vigário'));
const outrosFund = texto(deusesP11['Outros Fundamentalistas']) + ' ' + ampla.slice(iAmpla).join('\n\n');
const menoresRegras = ['Deuses Menores e Paladinos', 'Devotos de Deuses Menores', 'Círculos de Magias', 'Poder Concedido']
  .map((n) => `**${n}**\n\n${texto(fatDeus('deuses', n))}`).join('\n\n');
const regrasDevocao = {
  lb: { fonte: 'lb', pagina: 96, texto: negritar(texto(fatDeus('lb', 'Deuses')), ['Escolhendo seu deus', 'Características dos deuses']) },
  outrosDevotos: regraLivro(fatDeus('deuses', 'outros devotos'), { titulo: 'Outros Devotos' }),
  livres: { racas: ['humano', 'meio-elfo'], outrasRacas: ['meio-orc', 'minauro', 'moreau', 'finntroll'], classes: ['clerigo', 'frade'],
    nota: 'LB p. 96 (humanos e clérigos) e Deuses p. 34 (meios-elfos, frades e raças de Ameaças). Suraggel sempre podem ser devotos do deus da sua herança planar; feiticeiros abençoados, do deus da sua linhagem (Deuses p. 34).' },
  automaticos: { classes: ['clerigo', 'druida', 'paladino', 'frade'], nota: 'LB p. 96: clérigo, druida e paladino são devotos automaticamente; Deuses p. 34 inclui o frade.' },
  maisDeUmaDivindade: regraLivro(deusesP11['Posso servir a mais de uma divindade?'], { titulo: '“Posso servir a mais de uma divindade?”' }),
  devocaoAmpla: { fonte: 'deuses', pagina: 11, titulo: 'Nova Regra: Devoção Ampla', texto: ampla.slice(0, iAmpla).join('\n\n') },
  fundamentalistas: { fonte: 'deuses', pagina: 11, titulo: 'Fundamentalistas', texto: texto(deusesP11['Fundamentalistas']) + '\n\n**Outros Fundamentalistas.** ' + outrosFund },
  deusesMenoresLB: regraLivro(fatDeus('lb', 'Deuses Menores'), { titulo: 'Deuses Menores' }),
  deusesMenores: { fonte: 'deuses', pagina: 230, titulo: 'Deuses Menores (devotos)', texto: menoresRegras },
  devocoesAbertas: regraLivro(fatDeus('herois', 'Devoções Abertas'), { titulo: 'Devoções Abertas', opcional: true }),
};
const regraTormenta = { ...regraLivro(X('lb:Poderes da Tormenta:1')), perdaPrimeiro: 1, perdaACadaDoisOutros: 1, npcAbaixoDeCar: -5,
  nota: 'Afinidade com a Tormenta (LB p. 132): o primeiro poder da Tormenta não conta para a perda de Carisma.' };
const grupoTexto = texto(X('herois:poderes de grupo:1')).replace(/^P oderes/, 'Poderes');
const regraGrupo = { fonte: 'herois', pagina: 92, texto: grupoTexto, quadro: { titulo: 'O Dilema do Jogador Ausente', fonte: 'herois', pagina: extras.dilema.pagina, texto: limpar(extras.dilema.texto) } };
const regrasPoderes = {
  geral: regraLivro(X('lb:Poderes gerais:1'), { titulo: 'Poderes gerais' }),
  usarOuNao: regraLivro(X('lb:Poderes Gerais: Usar ou Não?:1'), { titulo: 'Poderes Gerais: Usar ou Não?' }),
  magia: regraLivro(X('lb:Poderes de Magia:1'), { titulo: 'Poderes de Magia', preRequisitoGrupo: 'lançar magias' }),
  aprimoramento: regraLivro(X('lb:Poderes de Aprimoramento:1'), { titulo: 'Poderes de Aprimoramento' }),
  concedidos: regraLivro(X('lb:Poderes Concedidos:1'), { titulo: 'Poderes Concedidos', atributoChave: 'sab' }),
};

// ESQUEMA pede divindades.poderes = ids, mas validar.mjs confere toda lista "poderes" como objetos com id e texto
// (como em distincoes): grava objetos de referência com o texto do poder, gerados da mesma coleção
for (const d of divindades) d.poderes = d.poderes.map((id) => { const p = P(id); return { id, nome: p.nome, fonte: p.fonte, pagina: p.pagina, texto: p.texto, preRequisito: p.preRequisito }; });

// ---------- normalizações finais ----------
for (const p of poderes) {
  p.texto = p.texto.replace(/\n\nCusto: /g, ' Custo: '); // Miasma Tóxico: "Custo" quebrou em parágrafo próprio
  if (p.preRequisito) p.preRequisito = p.preRequisito.replace(/(\d)°/g, '$1º'); // Heróis p. 82 grafa "2° círculo"
}

// ---------- saída ----------
const ord = (a, b) => a.nome.localeCompare(b.nome, 'pt');
const out = { poderes: poderes.sort(ord), divindades, regrasDevocao, regraTormenta, regraGrupo, regrasPoderes };
const ids = new Set();
for (const p of poderes) { if (ids.has(p.id)) avisos.push('id repetido ' + p.id); ids.add(p.id); }
fs.writeFileSync(path.join(RAIZ, 'dados/fonte/poderes.texto.json'), JSON.stringify(out, null, 1) + '\n');
const cont = {};
for (const p of poderes) { const c = `${p.fonte}/${p.grupo}`; cont[c] = (cont[c] || 0) + 1; }
console.log(cont, 'total', poderes.length, 'divindades', divindades.length);
for (const a of avisos) console.log('AVISO:', a);
