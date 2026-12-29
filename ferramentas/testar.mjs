// Testes do motor de regras com personagens conferidos à mão contra os livros.
// Uso: node ferramentas/testar.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// mesma ordem do index.html, só os dados e o motor
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="([^"?]+)/g)) if (/js\/dados\/|regras\.js/.test(src)) require(path.join(RAIZ, src));
const { regras: R, dados: D } = globalThis.T20;

let falhas = 0, total = 0;
const igual = (nome, obtido, esperado) => {
  total++;
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) { falhas++; console.log(`  FALHOU ${nome}: obtido ${JSON.stringify(obtido)}, esperado ${JSON.stringify(esperado)}`); }
};
const caso = (nome, fn) => { console.log('• ' + nome); try { fn(); } catch (e) { falhas++; console.log('  ERRO ' + e.stack.split('\n').slice(0, 3).join(' | ')); } };
const escolhaDoTipo = (f, pred) => f.fontes.flatMap((x) => x.escolhas).find(pred);

if (D.problemas.length) { console.log('Problemas nos dados:', D.problemas); falhas++; }

caso('Humano guerreiro soldado, 1º nível (LB pp. 19, 66, 88, 140, 153)', () => {
  const e = R.estadoNovo();
  e.atributos.base = { for: 3, des: 2, con: 2, int: 1, sab: 1, car: 0 }; // 4 + 2 + 2 + 1 + 1 = 10 pontos
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'soldado';
  e.escolhas['raca:atributos'] = ['for', 'con', 'sab'];
  e.escolhas['raca.versatil:versatil'] = { pericias: ['atletismo', 'intimidacao'] };
  e.escolhas['classe:ou0'] = 'luta';
  e.escolhas['classe:pericias'] = ['iniciativa', 'percepcao'];
  e.escolhas['int:pericias'] = ['cavalgar'];
  e.escolhas['origem:beneficios'] = [{ tipo: 'pericia', id: 'guerra' }, { tipo: 'poder', id: 'influencia-militar' }];
  e.equipamento = { ...e.equipamento, armaSimples: 'lanca', armaMarcial: 'espada-longa', armadura: 'couro-batido', dinheiroInicial: 14, origem: { 0: 'machado-de-batalha' } };
  let f = R.calcular(e);
  igual('atributos (+1 em For, Con e Sab)', f.atributos, { for: 4, des: 2, con: 3, int: 1, sab: 2, car: 0 });
  igual('PV 20 + Con 3', f.pv, 23);
  igual('PM 3', f.pm, 3);
  igual('Defesa 10 + Des 2 + couro batido 3 + escudo leve 1', f.defesa.total, 16);
  igual('Luta: treino 2 + For 4', f.pericia('luta').total, 6);
  igual('Fortitude (fixa): 2 + Con 3', f.pericia('fortitude').total, 5);
  igual('Guerra treinada pela origem', f.pericia('guerra').treinada, true);
  igual('Furtividade: Des 2, couro batido –1, escudo leve –1', f.pericia('furtividade').total, 0);
  const espada = f.ataques.find((a) => a.nome === 'Espada longa');
  igual('ataque espada longa', espada && espada.testeTexto, '+6');
  igual('dano espada longa 1d8 + For', espada && espada.dano, '1d8+4');
  igual('deslocamento 9m', f.deslocamento, 9);
  igual('limite de carga 10 + 2 × For 4', f.limiteCarga, 18);
  igual('sem pendências', f.pendencias.map((p) => p.texto), []);
  // brunea (pesada): sem Des na Defesa e –3m (LB p. 152)
  e.equipamento.armadura = 'brunea';
  f = R.calcular(e);
  igual('Defesa com brunea: 10 + 5 + escudo 1', f.defesa.total, 16);
  igual('deslocamento com armadura pesada', f.deslocamento, 6);
  // 7º nível só de guerreiro: PV 23 + 6 × (5 + 3); treino +4 (Tabela 1-4)
  e.nivel = 7;
  f = R.calcular(e);
  igual('PV no 7º nível', f.pv, 23 + 6 * 8);
  igual('PM no 7º nível', f.pm, 21);
  igual('Luta no 7º: ½ nível 3 + treino 4 + For 4', f.pericia('luta').total, 11);
  igual('dinheiro do 7º nível (Tabela 3-1)', f.equipamento.partesDinheiro[0].v, 5000);
  igual('patamar veterano', f.patamar, 'Veterano');
});

caso('Elfo arcanista mago, 5º nível (LB pp. 22, 36–37, 170)', () => {
  const e = R.estadoNovo();
  e.atributos.base = { for: 0, des: 1, con: 1, int: 4, sab: 1, car: 0 }; // 1 + 1 + 7 + 1 = 10
  e.nivel = 5; e.raca = 'elfo'; e.classe = 'arcanista'; e.origem = 'acolito';
  e.escolhas['classe.caminho-do-arcanista:caminho'] = 'mago';
  const f = R.calcular(e);
  igual('atributos (Int +2, Des +1, Con –1)', f.atributos, { for: 0, des: 2, con: 0, int: 6, sab: 1, car: 0 });
  igual('PV 8 + 4 × 2', f.pv, 16);
  igual('PM 6 × 5 + Int 6 + Sangue Mágico 5', f.pm, 41);
  igual('deslocamento 12m (Graça de Glórienn)', f.deslocamento, 12);
  igual('CD 10 + ½ nível 2 + Int 6', f.conjuracoes[0].cd, 18);
  igual('lança até o 2º círculo', f.conjuracoes[0].circuloMax, 2);
  igual('mago: 4 iniciais + 4 níveis + 1 pelo 2º círculo', f.conjuracoes[0].qtd, 9);
  igual('Percepção: ½ nível 2 + Sab 1 + elfo 2', f.pericia('percepcao').total, 5);
  igual('Misticismo (fixa): 2 + treino 2 + Int 6 + elfo 2', f.pericia('misticismo').total, 12);
  igual('arcanista começa sem armadura', f.classe.semArmadura, true);
});

caso('Anão clérigo de Khalmyr, 1º nível (LB pp. 20, 56–57, 98)', () => {
  const e = R.estadoNovo();
  e.atributos.base = { for: 1, des: 0, con: 2, int: 0, sab: 4, car: 0 }; // 1 + 2 + 7 = 10
  e.raca = 'anao'; e.classe = 'clerigo'; e.origem = 'acolito'; e.divindade = 'khalmyr';
  e.equipamento = { ...e.equipamento, armadura: 'brunea' };
  const f = R.calcular(e);
  igual('atributos (Con +2, Sab +1, Des –1)', f.atributos, { for: 1, des: -1, con: 4, int: 0, sab: 5, car: 0 });
  igual('PV 16 + Con 4 + Duro como Pedra 3', f.pv, 23);
  igual('PM 5 + Sab 5', f.pm, 10);
  igual('Devagar e Sempre: 6m mesmo de brunea', f.deslocamento, 6);
  igual('Defesa 10 + brunea 5 + escudo leve 1 (sem a Des –1)', f.defesa.total, 16);
  igual('CD 10 + Sab 5', f.conjuracoes[0].cd, 15);
  igual('3 magias de 1º círculo', f.conjuracoes[0].qtd, 3);
  igual('devoto de Khalmyr', f.divindade && f.divindade.id, 'khalmyr');
  igual('pede 2 poderes concedidos (clérigo)', f.pendencias.some((p) => /2 poder\(es\) concedido/.test(p.texto)), true);
});

caso('Multiclasse: guerreiro 4 / arcanista 1 (LB p. 35)', () => {
  const e = R.estadoNovo();
  e.atributos.base = { for: 3, des: 1, con: 2, int: 2, sab: 0, car: 0 }; // 4 + 1 + 2 + 2 = 9
  e.nivel = 5; e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'soldado';
  e.escolhas['raca:atributos'] = ['for', 'des', 'int'];
  e.classeNoNivel = { 5: 'arcanista' };
  let f = R.calcular(e);
  const cam = escolhaDoTipo(f, (x) => x.tipo === 'opcao' && (x.opcoes || []).includes('bruxo'));
  igual('caminho do arcanista é pedido', !!cam, true);
  if (cam) e.escolhas[cam.chave] = 'bruxo';
  f = R.calcular(e);
  // guerreiro: 20 + 2, mais 3 × (5 + 2); arcanista como classe nova: 2 + 2 (nível subsequente)
  igual('PV', f.pv, 22 + 3 * 7 + 4);
  // PM: 4 × 3 + 6, mais o atributo-chave do arcanista (Int 3)
  igual('PM', f.pm, 12 + 6 + 3);
  igual('rótulo das classes', f.classes.map((x) => x.classe.id + x.nivel), ['guerreiro4', 'arcanista1']);
  igual('CD do arcanista usa o nível de personagem: 10 + 2 + Int 3', f.conjuracoes[0].cd, 15);
});

caso('Skyfall ligado e desligado', () => {
  const e = R.estadoNovo();
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'soldado';
  igual('sem Skyfall, sem PS/PC', R.calcular(e).skyfall, null);
  e.fontes = { ...e.fontes, skyfall: true };
  const f = R.calcular(e);
  igual('com Skyfall, 5 PS e 0 PC (Skyfall p. 7)', f.skyfall && [f.skyfall.ps, f.skyfall.pc], [5, 0]);
  const legado = D.racas.find((r) => r.legado);
  igual('há legados do Skyfall', !!legado, true);
  e.fontes = { ...e.fontes, skyfall: false };
  e.raca = legado.id;
  igual('legado com Skyfall desligado gera aviso ou pendência', (() => { const g = R.calcular(e); return g.avisos.length + g.pendencias.length > 0; })(), true);
});

caso('Regras opcionais de Heróis: idade e complicação', () => {
  const e = R.estadoNovo();
  e.nivel = 6; e.raca = 'humano'; e.classe = 'nobre'; e.origem = 'nobre';
  e.opcionais = { 'idades-variadas': true, complicacoes: true };
  e.idade = { faixa: 'velho' };
  const comp = D.opcionais.complicacoes.find((c) => !c.classe);
  e.complicacao = comp.id;
  const f = R.calcular(e);
  igual('faixa etária', f.idade.faixa && f.idade.faixa.id, 'velho');
  igual('complicação vira fonte', f.fontes.some((x) => x.chave === 'complicacao'), true);
  igual('complicação pede um poder', f.pendencias.some((p) => p.passo === 'poderes' || /poder/i.test(p.texto)), true);
  e.opcionais = {};
  igual('sem a regra, sem faixa', R.calcular(e).idade.faixa, null);
});

caso('Skyfall: mapa de Opath, deusas × deuses de Arton (regra da mesa)', () => {
  const G = globalThis.T20.gerado;
  const e = R.estadoNovo();
  e.fontes = { ...e.fontes, skyfall: true };
  const dz = D.divindadesPorId['a-arquiteta'];
  igual('A Arquiteta tem o mapa', dz.opath.deuses, ['tanna-toh', 'arsenal', 'wynna']);
  igual('Tanna-Toh fica sob A Arquiteta', D.divindadesPorId['tanna-toh'].opath, 'a-arquiteta');
  // cada deusa: os 3 dela + os do mapa, na conta do documento (que não conta os 3 da deusa)
  D.divindades.filter((x) => x.skyfall).forEach((x) => igual(`concedidos de ${x.nome}`, R.concedidosDe(e, x).length, G.mapaOpath[x.id].poderes + x.poderes.length));
  igual('Conhecimento Enciclopédico (Tanna-Toh) está na lista', R.concedidosDe(e, dz).includes('conhecimento-enciclopedico'), true);
  igual('Inspiração Concedida (Anilatir, Guia) está na lista', R.concedidosDe(e, dz).includes('inspiracao-concedida'), true);
  igual('quem concede Conhecimento Enciclopédico', R.deusesDoConcedido(e, dz, 'conhecimento-enciclopedico').map((g) => g.id), ['tanna-toh']);
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'soldado'; e.divindade = 'a-arquiteta';
  e.escolhas['devocao:poderes'] = [{ id: 'conhecimento-enciclopedico' }];
  let fi = R.calcular(e);
  igual('devoto da Arquiteta', fi.divindade && fi.divindade.id, 'a-arquiteta');
  igual('sem aviso de concedido fora da lista', fi.avisos.filter((a) => /não está entre os poderes concedidos/.test(a)), []);
  // Khalmyr fica sob A Ordem: um poder só dele não vale para quem serve à Arquiteta
  const soKhalmyr = D.divindadesPorId.khalmyr.poderes.find((p) => !R.concedidosDe(e, dz).includes(p));
  igual('Khalmyr tem poder fora da lista da Arquiteta', !!soKhalmyr, true);
  e.escolhas['devocao:poderes'] = [{ id: soKhalmyr }];
  fi = R.calcular(e);
  igual('poder de Khalmyr na Arquiteta gera aviso', fi.avisos.some((x) => /não está entre os poderes concedidos de A Arquiteta/.test(x)), true);
  e.divindade = 'a-ordem';
  igual('o mesmo poder vale para quem serve à Ordem', R.calcular(e).avisos.filter((x) => /não está entre os poderes concedidos/.test(x)), []);
  e.divindade = 'a-arquiteta';
  // o Guia é um livro à parte: desligado, os deuses dele saem da lista da deusa
  e.fontes = { ...e.fontes, guia: false };
  const doGuia = new Set(D.divindades.filter((x) => x.fonte === 'guia').flatMap((x) => x.poderes));
  const semGuia = R.concedidosDe(e, dz);
  igual('Guia desligado: Inspiração Concedida sai da Arquiteta', semGuia.includes('inspiracao-concedida'), false);
  igual('Guia desligado: nenhum poder do Guia na Arquiteta', semGuia.filter((p) => doGuia.has(p)), []);
  igual('Guia desligado: Tanna-Toh continua', semGuia.includes('conhecimento-enciclopedico'), true);
  e.fontes = { ...e.fontes, skyfall: false, guia: true };
  igual('sem o Skyfall, o Guia continua (livro próprio)', R.ativo(e, D.divindadesPorId.anilatir), true);
  igual('sem o Skyfall, a deusa some e a lista dela não cresce', R.ativo(e, dz), false);
  e.fontes = { ...e.fontes, guia: false };
  igual('Guia desligado no Início: Anilatir some', R.ativo(e, D.divindadesPorId.anilatir), false);
  igual('Guia desligado: os deuses do Deuses de Arton continuam', R.ativo(e, D.divindadesPorId.gwendolynn), true);
  igual('ficha nova começa com o Guia ligado', R.estadoNovo().fontes.guia, true);
});

caso('Deus menor: um único poder; clérigo ganha 1 + status PM (Deuses pp. 230–231; Guia p. 4)', () => {
  const e = R.estadoNovo();
  e.fontes = { ...e.fontes, skyfall: true };
  e.atributos.base = { for: 1, des: 0, con: 2, int: 0, sab: 4, car: 0 };
  e.raca = 'humano'; e.classe = 'clerigo'; e.origem = 'acolito'; e.divindade = 'granto'; // Granto: status 4
  e.escolhas['raca:atributos'] = ['for', 'con', 'sab'];
  let dev = R.devocaoDe(e);
  igual('1 poder concedido', dev.concedidos, 1);
  igual('PM extras limitados pelo nível (1º: 1)', dev.pmMenor, 1);
  e.nivel = 9;
  dev = R.devocaoDe(e);
  igual('PM extras no 9º nível: 1 + 4 = 5', dev.pmMenor, 5);
  let f = R.calcular(e);
  igual('efeito +5 PM na devoção', f.fontes.find((x) => x.chave === 'devocao').efeitos.filter((x) => x.t === 'pm').map((x) => x.v), [5]);
  igual('pede 1 concedido', f.pendencias.some((p) => /Escolha 1 poder\(es\) concedido/.test(p.texto)), true);
  igual('status 4, 3º círculo no 9º nível: sem aviso de círculo', f.avisos.some((a) => /status divino/.test(a)), false);
  e.divindade = 'esmeralda'; // status 2
  f = R.calcular(e);
  igual('status 2, 3º círculo: aviso de círculo', f.avisos.some((a) => /Esmeralda tem status divino 2/.test(a)), true);
  e.fundamentalista = true;
  igual('fundamentalista não ganha 2º concedido de deus menor', R.devocaoDe(e).concedidos, 1);
  e.fundamentalista = false;
  e.classe = 'guerreiro'; e.divindade = 'goharom'; e.nivel = 1;
  dev = R.devocaoDe(e);
  igual('guerreiro devoto de deus menor: 1 concedido, sem PM', [dev.concedidos, dev.pmMenor], [1, 0]);
  igual('Sartan não é para jogadores (Guia p. 42)', R.podeSerDevotoDe(e, D.divindadesPorId.sartan).ok, false);
  const druida = D.classesPorId.druida;
  const lDruida = R.deusesDaClasse(e, druida);
  igual('druida serve a Apis (aceita druidas)', lDruida.includes('apis'), true);
  igual('druida não serve a Garth', lDruida.includes('garth'), false);
  igual('druida continua com Allihanna', lDruida.includes('allihanna'), true);
  igual('paladino serve a Gwendolynn (paladino único, Deuses p. 231)', R.deusesDaClasse(e, D.classesPorId.paladino).includes('gwendolynn'), true);
  igual('clérigo não pode servir a Sartan', R.deusesDaClasse(e, D.classesPorId.clerigo).includes('sartan'), false);
  e.fontes = { ...e.fontes, skyfall: false };
  e.classe = 'clerigo'; e.divindade = 'gwendolynn';
  igual('sem Skyfall, clérigo de Gwendolynn: 1 concedido (Deuses p. 231)', R.devocaoDe(e).concedidos, 1);
  e.divindade = 'granto'; e.nivel = 9;
  igual('sem Skyfall, clérigo de Granto (Guia): 1 concedido + 5 PM', [R.devocaoDe(e).concedidos, R.devocaoDe(e).pmMenor], [1, 5]);
  e.fontes = { ...e.fontes, deuses: false };
  igual('só com o Guia (Deuses desligado), clérigo ainda serve a Granto (Guia p. 4)', R.deusesDaClasse(e, D.classesPorId.clerigo).includes('granto'), true);
  igual('só com o Guia, Gwendolynn (Deuses) sai', R.deusesDaClasse(e, D.classesPorId.clerigo).includes('gwendolynn'), false);
});

caso('Skyfall: trilha no passo próprio (Skyfall p. 24)', () => {
  const e = R.estadoNovo();
  e.fontes = { ...e.fontes, skyfall: true };
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'soldado';
  e.escolhas['trilha:2'] = 'comandante';
  let f = R.calcular(e);
  igual('1º nível: a trilha guardada não entra na ficha', f.fontes.some((x) => x.trilhaId === 'comandante'), false);
  igual('1º nível: sem pendência de trilha', f.pendencias.filter((p) => p.passo === 'trilha'), []);
  e.nivel = 2;
  f = R.calcular(e);
  igual('2º nível: a trilha entra', f.fontes.some((x) => x.trilhaId === 'comandante'), true);
  igual('2º nível: Guerra treinada pela trilha', f.pericias.find((p) => p.id === 'guerra').treinada, true);
  delete e.escolhas['trilha:2'];
  f = R.calcular(e);
  igual('2º nível sem trilha: pendência no passo Trilha', f.pendencias.some((p) => p.passo === 'trilha' && /escolha a trilha/.test(p.texto)), true);
  e.nivel = 5; e.escolhas['trilha:2'] = 'comandante';
  f = R.calcular(e);
  igual('5º nível: pendência de continuar ou trocar no passo Trilha', f.pendencias.some((p) => p.passo === 'trilha' && /5º nível/.test(p.texto)), true);
});

caso('Skyfall: maldição Retornado (material da mesa, 2ª versão)', () => {
  const e = R.estadoNovo();
  e.fontes = { ...e.fontes, skyfall: true };
  const legado = D.racas.find((r) => r.legado);
  e.raca = legado.id; e.classe = 'guerreiro'; e.origem = 'soldado'; e.maldicao = 'retornado'; e.nivel = 3;
  e.escolhas[R.chaveVaga(2)] = { id: 'armadura-ossea-retornado', fonte: 'maldicao', colecao: 'skyfall' };
  let f = R.calcular(e);
  igual('as do livro vêm antes (Retornado por último)', D.maldicoes.map((m) => m.id), ['aetherideo', 'gorgon', 'sombrio', 'retornado']);
  igual('maldição na ficha', f.maldicao && f.maldicao.nome, 'Retornado');
  igual('duas habilidades da maldição', f.fontes.filter((x) => x.chave.startsWith('maldicao.')).map((x) => x.nome), ['Não Vida', 'Memórias Póstumas']);
  igual('marcadas como regra da mesa', f.fontes.filter((x) => x.chave.startsWith('maldicao.')).map((x) => x.livro), ['Skyfall, regra da mesa', 'Skyfall, regra da mesa']);
  igual('quatro poderes (Memória Póstuma deixou de ser poder)', D.maldicoesPorId.retornado.poderes.map((p) => p.nome), ['Armadura Óssea', 'Explosão Óssea', 'Manipulação Esquelética', 'Ossos Afiados']);
  igual('o poder antigo saiu dos dados', D.poderesSkyfallPorId['memoria-postuma-retornado'], undefined);
  igual('visão no escuro', f.sentidos.includes('visão no escuro'), true);
  igual('imunidades da Não Vida', f.imunidades.some((x) => /cansaço/.test(x)), true);
  igual('Armadura Óssea: redução 5 de corte, frio e perfuração', ['corte', 'frio', 'perfuração'].every((t) => new RegExp(t + '[^,;]*5|5[^,;]*' + t).test(f.rdTexto || '')), true);
  igual('Memórias Póstumas sem escolha: pendência no passo Raça', f.pendencias.some((p) => p.passo === 'raca' && /Memórias Póstumas: o que recebe/.test(p.texto)), true);
  e.escolhas['maldicao.memorias-postumas:memoria'] = 'Treinado em uma perícia';
  e.escolhas['maldicao.memorias-postumas:pericias'] = ['misticismo'];
  f = R.calcular(e);
  igual('Memórias Póstumas: Misticismo treinada', f.pericia('misticismo').treinada, true);
  igual('sem pendência de Memórias Póstumas', f.pendencias.filter((p) => /Memórias Póstumas/.test(p.texto)), []);
  igual('sem aviso de poder de outra maldição', f.avisos.filter((a) => /maldição/.test(a)), []);
  e.escolhas['maldicao.memorias-postumas:memoria'] = 'Um poder de legado';
  f = R.calcular(e);
  igual('poder de legado: vaga no passo Poderes', f.pendencias.some((p) => p.passo === 'poderes' && /Memórias Póstumas: poder de legado/.test(p.texto)), true);
  const pLeg = D.poderesSkyfall.find((p) => p.grupo === 'legado' && p.de === legado.id);
  e.escolhas['maldicao.memorias-postumas:poder'] = { id: pLeg.id, fonte: 'legado', colecao: 'skyfall' };
  f = R.calcular(e);
  igual('Memórias Póstumas: poder de legado entra', f.fontes.some((x) => x.poder && x.poder.id === pLeg.id), true);
  igual('Memórias Póstumas: a perícia saiu', f.pericia('misticismo').treinada, false);
  e.escolhas['maldicao.memorias-postumas:memoria'] = 'Um poder concedido da sua divindade';
  f = R.calcular(e);
  igual('poder concedido: o rótulo da vaga muda', f.pendencias.some((p) => /Memórias Póstumas: poder concedido/.test(p.texto)) || f.fontes.some((x) => x.escolhas.some((y) => y.rotulo === 'Memórias Póstumas: poder concedido')), true);
  e.fontes = { ...e.fontes, skyfall: false };
  f = R.calcular(e);
  igual('sem Skyfall, as habilidades da maldição saem', f.fontes.some((x) => x.chave.startsWith('maldicao.')), false);
  igual('sem Skyfall, poder do Retornado esquecido na vaga gera aviso', f.avisos.some((a) => /Armadura Óssea é de Skyfall/.test(a)), true);
  // o app limpa as vagas de maldição ao desligar o Skyfall
  delete e.escolhas[R.chaveVaga(2)];
  igual('sem Skyfall e sem as vagas, sem maldição', R.calcular(e).maldicao, null);
  // ficha salva antes da 2ª versão, com o poder Memória Póstuma numa vaga
  e.fontes = { ...e.fontes, skyfall: true };
  e.escolhas[R.chaveVaga(3)] = { id: 'memoria-postuma-retornado', fonte: 'maldicao', colecao: 'skyfall' };
  f = R.calcular(e);
  igual('ficha antiga: aviso do poder que não existe mais', f.avisos.some((a) => /"memoria-postuma-retornado" escolhido no 3º nível não existe mais/.test(a)), true);
  igual('ficha antiga: a vaga do 3º nível volta a pedir poder', f.pendencias.some((p) => p.texto === 'Poder do 3º nível'), true);
});

caso('Skyfall: Herdeiro Ancestral com linhagens de T20 e do Skyfall (Skyfall p. 32; LB p. 39; Deuses p. 33)', () => {
  const HA = 'trilha.herdeiro-ancestral';
  const novo = (lin, extra = {}) => {
    const e = R.estadoNovo();
    e.fontes = { ...e.fontes, skyfall: true };
    e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'soldado'; e.nivel = 2;
    e.atributos.base = { for: 2, des: 0, con: 2, int: 0, sab: 1, car: 3 };
    e.escolhas['trilha:2'] = 'herdeiro-ancestral';
    if (lin) e.escolhas[HA + ':linhagem'] = lin;
    Object.assign(e.escolhas, extra);
    return e;
  };
  const hab = (f) => f.fontes.find((x) => x.chave === HA + '.habilidade');
  let f = R.calcular(novo());
  igual('as sete linhagens: três do LB, a Abençoada e três do Skyfall', hab(f).escolhas[0].opcoes, ['dracônica', 'feérica', 'rubra', 'abençoada', 'demoníaca', 'celeste', 'titânica']);
  const cartas = hab(f).escolhas[0].cartas;
  igual('cartões: cada linhagem com o livro dela', cartas.map((c) => c.grupo + ' ' + c.fonte + ' ' + c.pagina), ['Tormenta20 lb 39', 'Tormenta20 lb 39', 'Tormenta20 lb 39', 'Tormenta20 deuses 33', 'Skyfall skyfall 32', 'Skyfall skyfall 32', 'Skyfall skyfall 32']);
  igual('cartões: nomes das linhagens', cartas.map((c) => c.nome), ['Linhagem Dracônica', 'Linhagem Feérica', 'Linhagem Rubra', 'Linhagem Abençoada', 'Linhagem Demoníaca', 'Linhagem Celeste', 'Linhagem Titânica']);
  igual('cartões: todos com o que a linhagem dá', cartas.every((c) => c.resumo && c.resumo.length > 10), true);
  const pv = f.pv;
  f = R.calcular(novo('dracônica', { [HA + ':draconica-tipo']: 'fogo' }));
  igual('Dracônica: soma Car (3) nos PV', f.pv - pv, 3);
  igual('Dracônica: redução 5 contra fogo', /fogo 5/.test(f.rdTexto || ''), true);
  f = R.calcular(novo('feérica'));
  igual('Feérica: treinado em Enganação', f.pericia('enganacao').treinada, true);
  igual('Feérica: pede a magia no passo Trilha', f.pendencias.some((p) => p.passo === 'trilha' && /Linhagem Feérica: magia/.test(p.texto)), true);
  f = R.calcular(novo('rubra'));
  igual('Rubra: pede um poder da Tormenta', f.pendencias.some((p) => p.passo === 'poderes' && /Linhagem Rubra: poder da Tormenta/.test(p.texto)), true);
  f = R.calcular(novo('abençoada', { [HA + ':abencoada-deus']: 'Khalmyr', [HA + ':abencoada-poder']: { id: 'coragem-total', fonte: 'lista' } }));
  igual('Abençoada: poder concedido do deus escolhido entra', f.fontes.some((x) => x.poder && x.poder.id === 'coragem-total'), true);
  igual('Abençoada: sem aviso de devoção', f.avisos.filter((a) => /devoto|concedido/.test(a)), []);
  igual('Abençoada: lista só com os concedidos de Khalmyr', hab(f).escolhas.find((x) => x.id === 'abencoada-poder').lista, D.divindadesPorId.khalmyr.poderes);
  const semDeuses = novo('abençoada');
  semDeuses.fontes = { ...semDeuses.fontes, deuses: false };
  f = R.calcular(semDeuses);
  igual('sem Deuses de Arton, a Abençoada sai da lista', hab(f).escolhas[0].opcoes.includes('abençoada'), false);
  igual('sem Deuses de Arton, a Abençoada salva vira pendência', f.pendencias.some((p) => /Herdeiro Ancestral: linhagem/.test(p.texto)), true);
  f = R.calcular(novo('demoníaca', { [HA + ':feerica-magia']: { id: 'enfeiticar', atr: 'car' } }));
  igual('trocar de linhagem não leva a magia da outra', f.pendencias.some((p) => /Linhagem Demoníaca: magia/.test(p.texto)), true);
  igual('Demoníaca (Skyfall): +1 na CD de três escolas', hab(f).efeitos.filter((x) => x.t === 'cdMagiaEscola').length, 3);
  const av = novo('feérica');
  av.nivel = 5; av.escolhas['trilha:5'] = 'herdeiro-ancestral';
  f = R.calcular(av);
  const a = f.fontes.find((x) => x.chave === HA + '.avancado');
  igual('avançado: herança aprimorada da Feérica', /Feérica \(aprimorada\)/.test(a.resumo) && a.efeitos.some((x) => x.t === 'custoMagias'), true);
  igual('avançado: Sangue Poderoso', f.fontes.some((x) => x.poder && x.poder.id === 'sangue-poderoso'), true);
});

caso('Origem Duplo Feérico (Atlas p. 474)', () => {
  const e = R.estadoNovo();
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'duplo-feerico';
  let f = R.calcular(e);
  const op = escolhaDoTipo(f, (x) => x.chave === 'origem:classe');
  igual('a própria classe fica de fora', op.opcoes.includes('Guerreiro'), false);
  igual('a variante da própria classe também', op.opcoes.includes('Inovador'), false);
  igual('as outras classes estão lá', ['Bárbaro', 'Bardo', 'Ladino'].every((n) => op.opcoes.includes(n)), true);
  igual('sem escolha: pendência no passo Origem', f.pendencias.some((p) => p.passo === 'origem'), true);
  e.escolhas['origem:classe'] = 'Bárbaro'; e.escolhas['origem:habilidade'] = 'Fúria';
  f = R.calcular(e);
  igual('recebe a Fúria do bárbaro', f.fontes.some((x) => x.chave.startsWith('concede.origem') && x.habId === 'furia'), true);
  igual('sem pendência na origem', f.pendencias.filter((p) => p.passo === 'origem'), []);
  const pm = f.pm;
  e.escolhas['origem:classe'] = 'Bardo'; e.escolhas['origem:habilidade'] = 'Magias';
  const magia = Object.values(D.magias).find((m) => m.circulo === 1 && m.tipo === 'arcana');
  e.escolhas['origem:magia'] = { id: magia.id, atr: 'car' };
  f = R.calcular(e);
  igual('Magias: +1 PM, sem o atributo', f.pm, pm + 1);
  igual('Magias: a magia escolhida entra', f.fontes.some((x) => x.chave === 'origem' && x.efeitos.some((y) => y.t === 'magia' && y.id === magia.id)), true);
  igual('Magias: não traz a habilidade inteira', f.fontes.some((x) => x.chave.startsWith('concede.origem')), false);
  e.classe = 'bardo';
  f = R.calcular(e);
  igual('mudou para a classe escolhida: a escolha deixa de valer', f.fontes.some((x) => x.chave === 'origem' && x.efeitos.some((y) => y.t === 'pm')), false);
});

caso('Skyfall: Devoto Verdadeiro dá os poderes da deusa e Oração Devota guarda a magia (Skyfall p. 30)', () => {
  const e = R.estadoNovo();
  e.fontes = { ...e.fontes, skyfall: true };
  e.raca = 'humano'; e.classe = 'clerigo'; e.origem = 'acolito'; e.divindade = 'a-vida'; e.nivel = 2;
  e.escolhas['trilha:2'] = 'devoto-verdadeiro';
  e.escolhas['trilha.devoto-verdadeiro:deusa'] = 'A Vida';
  // regra da mesa: a lista d’A Vida tem os 3 dela e os de Lena, Thyatis e dos deuses menores do mapa
  const deusa = R.concedidosDe(e, D.divindadesPorId['a-vida']);
  let f = R.calcular(e);
  const v1 = escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-1');
  const v2 = escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-2');
  igual('2º nível: duas vagas de poder concedido', [!!v1, !!v2], [true, true]);
  igual('as vagas listam os poderes d’A Vida e dos deuses do mapa', [...(v1.lista || [])].sort(), [...deusa].sort());
  igual('a lista tem os 3 d’A Vida, Cura Gentil (Lena), Dom da Profecia (Thyatis) e Sono Reparador (Neruíte)', ['abraco-d-a-vida', 'corpo-sao-e-mente-sana', 'misericordia-com-os-fracos', 'cura-gentil', 'dom-da-profecia', 'sono-reparador'].every((id) => v1.lista.includes(id)), true);
  igual('a vaga sabe a deusa (filtro por deus na tela)', v1.deus, 'a-vida');
  e.fontes = { ...e.fontes, guia: false };
  igual('Guia de Deuses Menores desligado: Sono Reparador sai da lista', escolhaDoTipo(R.calcular(e), (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-1').lista.includes('sono-reparador'), false);
  e.fontes = { ...e.fontes, guia: true };
  igual('vagas vazias: pendência', f.pendencias.filter((p) => /Devoto Verdadeiro/.test(p.texto)).length, 2);
  e.escolhas['trilha.devoto-verdadeiro:concedido-1'] = { id: deusa[0], fonte: 'lista' };
  e.escolhas['trilha.devoto-verdadeiro:concedido-2'] = { id: deusa[1], fonte: 'lista' };
  f = R.calcular(e);
  igual('escolhidos: sem pendência da trilha', f.pendencias.filter((p) => /Devoto Verdadeiro/.test(p.texto)), []);
  igual('escolhidos: sem aviso de poder concedido fora da devoção', f.avisos.filter((a) => /concedido/.test(a)), []);
  igual('a 2ª vaga não repete a 1ª', escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-2').lista.includes(deusa[0]), false);
  e.escolhas['devocao:poderes'] = [{ id: deusa[0] }];
  delete e.escolhas['trilha.devoto-verdadeiro:concedido-1']; delete e.escolhas['trilha.devoto-verdadeiro:concedido-2'];
  f = R.calcular(e);
  const w2 = escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-2');
  igual('já tinha um poder da lista: a 2ª vaga continua na lista, sem ele', !!w2 && !!w2.lista && !w2.lista.includes(deusa[0]), true);
  igual('a 1ª vaga deixa de fora o que já tinha', escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-1').lista.includes(deusa[0]), false);
  e.escolhas['devocao:poderes'] = deusa.slice(1).map((id) => ({ id }));
  e.escolhas['trilha.devoto-verdadeiro:concedido-1'] = { id: deusa[0], fonte: 'lista' };
  f = R.calcular(e);
  const w3 = escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro:concedido-2');
  igual('a lista acabou: a 2ª vaga vira poder geral', !!w3 && !w3.lista, true);
  e.escolhas['devocao:poderes'] = [{ id: deusa[0] }];
  delete e.escolhas['trilha.devoto-verdadeiro:concedido-1'];
  e.nivel = 5; e.escolhas['trilha:5'] = 'devoto-verdadeiro';
  f = R.calcular(e);
  igual('5º nível: Devoto Verdadeiro Avançado abre a 3ª vaga', !!escolhaDoTipo(f, (x) => x.chave === 'trilha.devoto-verdadeiro.avancado:concedido-3'), true);
  e.escolhas[R.chaveVaga(3)] = { id: 'oracao-devota', fonte: 'trilha', colecao: 'trilha', de: 'devoto-verdadeiro' };
  f = R.calcular(e);
  igual('Oração Devota sem magia: pendência', f.pendencias.some((p) => /Orar|Oração Devota/.test(p.texto)), true);
  const pm = f.pm;
  e.escolhas[R.chaveVaga(3)] = { ...e.escolhas[R.chaveVaga(3)], param: 'bencao' };
  f = R.calcular(e);
  igual('Oração Devota com magia: sem pendência', f.pendencias.some((p) => /Orar|Oração Devota/.test(p.texto)), false);
  igual('Oração Devota: a magia entra na ficha', f.magias.some((m) => m.id === 'bencao'), true);
  igual('Oração Devota: +1 PM por nível continua', f.pm, pm);
});

caso('Correções de 23/12: variante na complicação de classe, Tesoureiro, trilha +2, poções compradas, item à mão com preço, carga da mesa', () => {
  const e = R.estadoNovo();
  e.fontes = { ...e.fontes, skyfall: true };
  e.opcionais = { complicacoes: true, 'papeis-no-grupo': true };
  e.raca = 'humano'; e.classe = 'alquimista'; e.origem = 'acolito'; e.nivel = 5;
  e.complicacao = 'trabalhador-ocupado';
  let f = R.calcular(e);
  igual('alquimista conta como inventor na complicação de classe (Heróis p. 22, 282)', f.avisos.filter((a) => /metade dos níveis/.test(a)), []);
  e.papel = 'tesoureiro'; e.escolhas['classe:pericias'] = ['cura', 'fortitude', 'misticismo', 'oficio:cozinheiro'];
  // ficha no formato antigo (papel único, escolha 'papel:pericia'): o motor converte para papeis/'papel.<id>:…'
  const tes = escolhaDoTipo(R.calcular(e), (x) => x.chave === 'papel.tesoureiro:pericia');
  igual('Tesoureiro: as opções são Ofícios específicos (Heróis p. 295)', tes.opcoes.includes('oficio') || !tes.opcoes.includes('oficio:cozinheiro'), false);
  e.escolhas['papel:pericia'] = 'oficio:cozinheiro';
  f = R.calcular(e);
  const bonus = (id) => (f.pericias.find((p) => p.id === id) || { detalhes: [] }).detalhes.filter((d) => /Tesoureiro/.test(d.de)).length;
  igual('Tesoureiro: +1 só no Ofício escolhido', [bonus('oficio:cozinheiro'), bonus('oficio:alquimista')], [1, 0]);

  const n = R.estadoNovo();
  n.fontes = { ...n.fontes, skyfall: true };
  n.raca = 'humano'; n.classe = 'nobre'; n.origem = 'acolito'; n.nivel = 2;
  n.escolhas['classe:pericias'] = ['guerra', 'intimidacao', 'nobreza', 'percepcao'];
  n.escolhas['trilha:2'] = 'comandante';
  f = R.calcular(n);
  const g = f.pericias.find((p) => p.id === 'guerra');
  igual('Guerra da classe + Comandante: sem aviso de repetida', f.avisos.filter((a) => /Guerra foi escolhida/.test(a)), []);
  igual('Guerra da classe + Comandante: +2 da trilha (Skyfall p. 24)', g.detalhes.some((d) => d.v === 2 && /Comandante/.test(d.de)), true);

  const dinheiro = f.equipamento.dinheiro;
  n.equipamento = { ...n.equipamento, possuidos: [{ magico: 'pocao-de-curar-ferimentos-2d8-2-pv', qtd: 3, pagar: true }, { magico: 'manto-do-fascinio', pagar: false }] };
  f = R.calcular(n);
  const pocao = f.equipamento.itens.find((i) => i.chave === 'possuido.0');
  igual('poção comprada: quantidade, preço e espaços', [pocao.qtd, pocao.valor, pocao.espacos], [3, 90, 1.5]);
  igual('poção comprada sai do dinheiro; item mágico não marcado, não', f.equipamento.dinheiro, dinheiro - 90);
  n.equipamento.possuidos[1].pagar = true;
  igual('item mágico com preço, marcado: sai do dinheiro', R.calcular(n).equipamento.dinheiro, dinheiro - 90 - 4500);
  n.equipamento = { ...n.equipamento, possuidos: [], extras: [{ nome: 'emulsão fabricada', espacos: 0.5, preco: 250 }, { nome: 'carta', espacos: 0 }] };
  igual('item anotado com preço sai do dinheiro', R.calcular(n).equipamento.dinheiro, dinheiro - 250);
  n.equipamento.extras = [{ nome: 'pedras', espacos: 60 }];
  f = R.calcular(n);
  igual('60 espaços de pedra: aviso de carga', f.avisos.some((a) => /Carga|Sobrecarregado/.test(a)), true);
  n.equipamento.ignorarCarga = true;
  f = R.calcular(n);
  igual('não contar carga (regra da mesa): sem aviso e sem sobrecarga', [f.avisos.some((a) => /Carga|Sobrecarregado/.test(a)), f.sobrecarregado, f.cargaIgnorada], [false, false, true]);
});

caso('Tabela 3-1 inteira (LB p. 140)', () => {
  igual('dinheiro por nível', D.dinheiroPorNivel, { 2: 300, 3: 600, 4: 1000, 5: 2000, 6: 3000, 7: 5000, 8: 7000, 9: 10000, 10: 13000, 11: 19000, 12: 27000, 13: 36000, 14: 49000, 15: 66000, 16: 88000, 17: 110000, 18: 150000, 19: 200000, 20: 260000 });
});

caso('Linhagem Abençoada do feiticeiro (Deuses p. 33; nível de classe, LB p. 35)', () => {
  const e = R.estadoNovo();
  e.raca = 'humano'; e.classe = 'paladino'; e.origem = 'acolito'; e.divindade = 'lena'; e.nivel = 4;
  e.classeNoNivel = { 4: 'arcanista' };
  const E = e.escolhas;
  E['classe.caminho-do-arcanista:caminho'] = 'feiticeiro';
  E['classe.linhagens-sobrenaturais:linhagem'] = 'abençoada';
  let f = R.calcular(e);
  const lin = () => escolhaDoTipo(R.calcular(e), (x) => x.chave === 'classe.linhagens-sobrenaturais:deus');
  igual('abençoada: pede o deus maior', !!lin(), true);
  igual('a lista de deuses traz Khalmyr e não traz deus menor', [lin().opcoes.includes('Khalmyr'), lin().opcoes.some((n) => (D.divindades.find((g) => g.nome === n) || {}).menor)], [true, false]);
  E['classe.linhagens-sobrenaturais:deus'] = 'Khalmyr';
  E['classe.linhagens-sobrenaturais:magia'] = { id: 'consagrar' };
  f = R.calcular(e);
  igual('a magia divina da linhagem entra com Car', f.magias.filter((m) => m.id === 'consagrar').map((m) => [m.tipo, m.atributo]), [['divina', 'car']]);
  const l = R.listaDeMagiasDaClasse(e, D.classesPorId.arcanista);
  igual('lista do feiticeiro abençoado: arcanas e divinas de 1º círculo', [l.ids.includes('armadura-arcana'), l.ids.includes('escudo-da-fe'), l.ids.includes('perdicao')], [true, true, true]);
  e.magiasDe = { arcanista: ['escudo-da-fe', 'perdicao', 'armadura-arcana'] };
  f = R.calcular(e);
  igual('divinas aprendidas como de feiticeiro: sem aviso de fora da lista', f.avisos.filter((a) => /lista de magias/.test(a)), []);
  igual('a divina continua divina; a arcana, arcana', ['escudo-da-fe', 'armadura-arcana'].map((id) => f.magias.find((m) => m.id === id).tipo), ['divina', 'arcana']);
  igual('1º nível de arcanista: ainda sem o poder concedido', escolhaDoTipo(f, (x) => x.chave === 'classe.linhagens-sobrenaturais:poder'), undefined);
  e.nivel = 5; e.classeNoNivel = { 4: 'arcanista', 5: 'arcanista' };
  f = R.calcular(e);
  const v = escolhaDoTipo(f, (x) => x.chave === 'classe.linhagens-sobrenaturais:poder');
  igual('2º nível de arcanista: poder concedido de Khalmyr, sem devoção', [!!v, v && v.semDevocao, v && v.lista.includes('coragem-total')], [true, true, true]);
  const outro = R.estadoNovo();
  outro.raca = 'humano'; outro.classe = 'paladino'; outro.origem = 'acolito'; outro.divindade = 'lena';
  igual('paladino sem arcanista: lista divina não muda', R.listaDeMagiasDaClasse(outro, D.classesPorId.arcanista).ids.includes('escudo-da-fe'), false);
  e.fontes = { ...e.fontes, deuses: false };
  igual('Deuses de Arton desligado: aviso', R.calcular(e).avisos.some((a) => /Linhagem Abençoada/.test(a)), true);
});

caso('Vender itens iniciais (metade do preço, LB p. 140; riquezas pelo valor de venda, LB p. 330)', () => {
  const e = R.estadoNovo();
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'aristocrata'; e.nivel = 1;
  const eq = e.equipamento;
  eq.dinheiroInicial = 12; eq.armaSimples = 'adaga'; eq.armadura = 'couro-batido';
  let f = R.calcular(e);
  const item = (ch) => f.equipamento.itens.find((i) => i.chave === ch);
  igual('sem vender: preço de venda já calculado (couro batido T$ 35 → 17,5; joia T$ 300 inteira)', [item('inicial.armadura').vendaUn, item('origem.0').vendaUn, item('origem.0').riqueza], [17.5, 300, true]);
  igual('clava (preço zero) e traje da corte da origem: só o que tem preço pode ser vendido', [item('kit.mochila').vendaUn > 0, item('origem.1').vendaUn > 0], [true, true]);
  eq.vendidos = { 'inicial.armadura': { id: 'couro-batido', qtd: 1 }, 'origem.0': { id: 'Joia de família (T$ 300)', qtd: 1 } };
  f = R.calcular(e);
  igual('vendidos saem da mochila e entram no dinheiro', [!!item('inicial.armadura'), !!item('origem.0'), f.equipamento.recebido, f.equipamento.dinheiro], [false, false, 317.5, 329.5]);
  igual('armadura vendida não dá Defesa', f.defesa.total, R.calcular({ ...e, equipamento: { ...eq, armadura: null, vendidos: {} } }).defesa.total);
  eq.armadura = 'gibao-de-peles';
  f = R.calcular(e);
  igual('trocou a armadura depois de vender: a venda antiga deixa de valer', [!!item('inicial.armadura'), f.equipamento.recebido], [true, 300]);
  // Mercador inventor 3: Negociação (origem) + Comerciante (inventor) = +20% (fontes diferentes, LB p. 226)
  const m = R.estadoNovo();
  m.raca = 'humano'; m.classe = 'inventor'; m.origem = 'mercador'; m.nivel = 3;
  m.escolhas['origem:beneficios'] = [{ tipo: 'poder', id: 'negociacao' }, { tipo: 'pericia', id: 'diplomacia' }];
  m.equipamento.vendidos = { 'origem.0': { id: 'carroca', qtd: 1 }, 'origem.2': { id: 'Mercadorias para vender (T$ 100)', qtd: 1 } };
  f = R.calcular(m);
  igual('Negociação + Comerciante: carroça 75 → 90, mercadorias 100 → 120', [f.equipamento.venda.de, f.equipamento.vendidos.map((v) => v.total), f.equipamento.dinheiro], [['Negociação', 'Comerciante'], [90, 120], 810]);
  // item que já tinha: vende pelo valor; comprado agora, não
  const p = R.estadoNovo();
  p.raca = 'humano'; p.classe = 'guerreiro'; p.origem = 'aristocrata'; p.nivel = 5;
  p.equipamento.possuidos = [{ ref: 'espada-longa', melhorias: ['certeira'] }, { ref: 'espada-longa', melhorias: [], pagar: true }];
  f = R.calcular(p);
  const poss = f.equipamento.itens.filter((i) => i.possuido);
  igual('já tinha: espada longa certeira (T$ 15 + 300) → 157,5; comprada agora: sem venda', [poss[0].vendaUn, !!poss[1].vendaUn], [157.5, false]);
  p.equipamento.possuidos[0].vendido = true;
  f = R.calcular(p);
  igual('possuído vendido sai da ficha e soma no dinheiro', [f.equipamento.itens.filter((i) => i.possuido).length, f.equipamento.recebido], [1, 157.5]);
});

caso('Papéis no grupo, regras de 28/12: mais de um papel (mesa), Poder extra (só pro chicoteado) e a regra da casa (treinamento no lugar do bônus)', () => {
  const e = R.estadoNovo();
  e.opcionais = { 'papeis-no-grupo': true };
  e.raca = 'humano'; e.classe = 'guerreiro'; e.origem = 'acolito'; e.nivel = 1;
  e.papeis = ['arquivista', 'xerife', 'tesoureiro', 'advogado', 'poder-extra'];
  let f = R.calcular(e);
  const de = (id, re) => (f.pericias.find((p) => p.id === id) || { detalhes: [] }).detalhes.filter((d) => re.test(d.de)).length;
  const fonte = (id) => f.fontes.find((x) => x.chave === 'papel.' + id);
  igual('cinco papéis marcados viram cinco fontes', f.fontes.filter((x) => x.tipo === 'papel').map((x) => x.chave), ['papel.arquivista', 'papel.xerife', 'papel.tesoureiro', 'papel.advogado', 'papel.poder-extra']);
  igual('sem a regra da casa: vale o bônus do livro (Arquivista +1 Diplomacia, Xerife +1 Iniciativa; Heróis pp. 294–295)', [de('diplomacia', /Arquivista/), de('iniciativa', /Xerife/), fonte('advogado').efeitos.length], [1, 1, 1]);
  igual('sem a regra da casa: nenhum treinamento; o Tesoureiro escolhe Nobreza ou Ofício', [!!escolhaDoTipo(f, (x) => x.tipo === 'treinamento'), !!escolhaDoTipo(f, (x) => x.chave === 'papel.tesoureiro:pericia')], [false, true]);
  igual('Poder extra: pede um poder geral e nenhum treinamento', [!!escolhaDoTipo(f, (x) => x.chave === 'papel.poder-extra:poder'), !!escolhaDoTipo(f, (x) => x.chave === 'papel.poder-extra:treino')], [true, false]);

  e.papeisCasa = true;
  f = R.calcular(e);
  igual('regra da casa: os papéis do livro não dão o bônus', [de('diplomacia', /Arquivista/), de('iniciativa', /Xerife/), fonte('advogado').efeitos.length, !!escolhaDoTipo(f, (x) => x.chave === 'papel.tesoureiro:pericia')], [0, 0, 0, false]);
  const tr = escolhaDoTipo(f, (x) => x.chave === 'papel.arquivista:treino');
  igual('regra da casa: um treinamento por papel do livro; a lista de perícias tem os Ofícios por especialidade, sem o genérico', [tr && tr.tipo, tr.listaPericias.includes('oficio'), tr.listaPericias.includes('oficio:alquimista'), tr.listaPericias.includes('diplomacia')], ['treinamento', false, true, true]);
  igual('regra da casa: o Poder extra continua dando o poder, sem treinamento', [!!escolhaDoTipo(f, (x) => x.chave === 'papel.poder-extra:poder'), !!escolhaDoTipo(f, (x) => x.chave === 'papel.poder-extra:treino')], [true, false]);
  igual('sem escolher: uma pendência por papel', f.pendencias.filter((p) => /treinamento \(regra da casa\)|Poder extra/.test(p.texto)).length, 5);
  e.escolhas['papel.arquivista:treino'] = 'pericia:conhecimento';
  e.escolhas['papel.xerife:treino'] = 'prof:pesada';
  e.escolhas['papel.tesoureiro:treino'] = 'arma:';
  e.escolhas['papel.advogado:treino'] = 'oficio:alquimista'; // sem prefixo: conta como perícia
  e.escolhas['papel.poder-extra:poder'] = { id: 'vitalidade' };
  f = R.calcular(e);
  igual('perícia: Conhecimento treinada; texto sem prefixo também treina (Ofício alquimista)', [f.pericia('conhecimento').treinada, f.pericia('oficio:alquimista').treinada], [true, true]);
  igual('proficiência: armaduras pesadas', f.prof.has('pesada'), true);
  igual('arma exótica sem a arma escolhida ainda é pendência', f.pendencias.some((p) => /Tesoureiro: treinamento/.test(p.texto)), true);
  e.escolhas['papel.tesoureiro:treino'] = 'arma:espada-bastarda';
  f = R.calcular(e);
  igual('arma exótica: proficiência com a espada bastarda; o guerreiro tem marciais, então sem aviso', [f.prof.has('espada-bastarda'), f.avisos.some((a) => /arma exótica só para quem/.test(a))], [true, false]);
  igual('Poder extra: o poder escolhido entra na ficha', f.fontes.some((x) => x.chave === 'poder.papel.poder-extra:poder'), true);
  igual('com tudo escolhido, sem pendência de papel', f.pendencias.filter((p) => /treinamento \(regra da casa\)|Poder extra/.test(p.texto)), []);
  igual('a ficha avisa as duas regras', f.notasOpcionais.some((n) => /Regra da mesa: mais de um papel\. Regra da casa: cada papel do livro dá um treinamento/.test(n)), true);
  const a = R.estadoNovo();
  a.opcionais = { 'papeis-no-grupo': true }; a.papeisCasa = true;
  a.raca = 'humano'; a.classe = 'arcanista'; a.origem = 'acolito'; a.nivel = 1;
  a.papeis = ['xerife']; a.escolhas['papel.xerife:treino'] = 'arma:espada-bastarda';
  igual('arma exótica sem armas marciais: avisa (como o poder Proficiência, LB p. 129)', R.calcular(a).avisos.some((x) => /arma exótica só para quem já é proficiente em armas marciais/.test(x)), true);
  e.opcionais = {};
  igual('regra opcional desligada: os papéis não contam', R.calcular(e).fontes.filter((x) => x.tipo === 'papel').length, 0);
  // ficha antiga: um papel só (papel: 'id') e escolha 'papel:pericia'
  const velha = { ...R.estadoNovo(), opcionais: { 'papeis-no-grupo': true }, papel: 'tesoureiro', escolhas: { 'papel:pericia': 'nobreza' } };
  delete velha.papeis;
  const n = R.normalizarEstado(velha);
  igual('ficha antiga: o papel vira lista e a escolha muda de chave', [n.papeis, n.escolhas['papel.tesoureiro:pericia'], 'papel' in n, 'papel:pericia' in n.escolhas], [['tesoureiro'], 'nobreza', false, false]);
  igual('a conversão não mexe no objeto original', velha.escolhas['papel:pericia'], 'nobreza');
});

caso('Samurai (Dragão Brasil, Tormenta Collab Wiki), 10º nível: arma ancestral, poderes e Despertar Ancestral', () => {
  const e = R.estadoNovo();
  e.atributos.base = { for: 3, des: 1, con: 2, int: 0, sab: 3, car: -1 }; // 4 + 1 + 2 + 0 + 4 – 1 = 10 pontos
  e.raca = 'humano'; e.classe = 'samurai'; e.origem = 'soldado'; e.nivel = 10;
  e.escolhas['raca:atributos'] = ['for', 'con', 'sab'];
  e.escolhas['raca.versatil:versatil'] = { pericias: ['atletismo', 'intimidacao'] };
  e.escolhas['classe:pericias'] = ['iniciativa', 'intuicao'];
  e.escolhas['origem:beneficios'] = [{ tipo: 'pericia', id: 'guerra' }, { tipo: 'poder', id: 'influencia-militar' }];
  const vaga = (k, id, param) => { e.escolhas[R.chaveVaga(k)] = { id, fonte: 'classe', classe: 'samurai', ...(param ? { param } : {}) }; };
  vaga(2, 'honra-inabalavel'); vaga(3, 'emblema-do-imperio-de-jade'); vaga(4, 'espirito-incisivo'); vaga(5, 'ataque-disciplinado');
  vaga(6, 'iaijutsu'); vaga(7, 'aumento-de-atributo', 'for'); vaga(8, 'daisho'); vaga(9, 'serenidade-dos-kami'); vaga(10, 'despertar-essencia-fluida');
  e.equipamento = { ...e.equipamento, armaSimples: 'lanca', armaMarcial: 'espada-longa', armadura: 'couro-batido', dinheiroInicial: 14, origem: { 0: 'machado-de-batalha' } };
  e.equipamento.possuidos = [
    { ref: 'katana', ancestral: 'principal', melhorias: ['precisa', 'certeira', 'material-especial', 'equilibrada'], material: 'mitral', encantos: ['flamejante'] },
    { ref: 'espada-curta', ancestral: 'daisho', nome: 'Wakizashi', melhorias: [] },
  ];
  let f = R.calcular(e);
  igual('a classe e o livro (DB) existem', [D.classesPorId.samurai.fonte, D.LIVROS.db.sigla], ['db', 'DB']);
  igual('PV: 20 + Con 3, 9 × (5 + 3), Honra Inabalável + Sab 4', f.pv, 23 + 72 + 4);
  igual('PM: 3 por nível', f.pm, 30);
  igual('Honra Inabalável: imune a medo', f.imunidades.includes('medo'), true);
  igual('Olhar Assustador +2 no 9º: Intimidação 9 – 1 + 2', f.pericia('intimidacao').total, 10);
  igual('Emblema do Império de Jade: Diplomacia 5 – 1 + Sab 4', f.pericia('diplomacia').total, 8);
  igual('Iaijutsu: Iniciativa 9 + Des 1 + Sab 4', f.pericia('iniciativa').total, 14);
  igual('proficiência com katana (Arma Ancestral)', f.prof.has('katana'), true);
  const k = f.ataques.find((x) => /^Katana ancestral/.test(x.nome));
  igual('katana ancestral: Luta 9 + For 5 + certeira 1', k && k.testeTexto, '+15');
  igual('dano: For 5 + Ataque Disciplinado (Sab 4) + flamejante', k && k.dano, '1d8/1d10+9+1d6');
  igual('crítico: 19, precisa e mitral +1 cada, Espírito Incisivo x3', k && k.critico, '17/x3');
  igual('a arma ancestral não se vende nem sai do dinheiro', f.equipamento.itens.filter((x) => x.ancestral).map((x) => [x.vendaUn || 0, x.pagar]), [[0, false], [0, false]]);
  igual('4 melhorias (o material conta pela melhoria material especial) e 1 encanto no 10º: sem pendência da arma', f.pendencias.filter((p) => /ancestral|Wakizashi|Katana/.test(p.texto)).map((p) => p.texto), ['Wakizashi ancestral: escolha mais 4 melhorias', 'Wakizashi ancestral: escolha mais 1 encanto (Arma Espiritual)']);
  const fluida = f.fontes.find((x) => x.poder && x.poder.id === 'despertar-essencia-fluida');
  igual('Despertar: Essência Fluida cumpre "arma ancestral de mitral"', fluida && fluida.preReq.ok, true);
  igual('sem aviso de pré-requisito', f.avisos.filter((x) => /pré-requisito/.test(x)), []);
  // outro material, outro Despertar no mesmo patamar, melhoria demais
  e.equipamento.possuidos[0].material = 'adamante';
  e.equipamento.possuidos[0].melhorias = [...e.equipamento.possuidos[0].melhorias, 'cruel'];
  vaga(9, 'despertar-essencia-invencivel');
  f = R.calcular(e);
  igual('sem mitral, Essência Fluida não cumpre o pré-requisito', f.avisos.some((x) => /Essência Fluida \(10º nível\): pré-requisito não cumprido \(arma ancestral de mitral\)/.test(x)), true);
  igual('Despertar Ancestral: só um por patamar', f.avisos.some((x) => /^Despertar Ancestral: só um por patamar \(Essência Invencível e Essência Fluida no patamar Veterano\)/.test(x)), true);
  igual('5 melhorias passam do limite do 10º nível (4)', f.avisos.some((x) => /5 melhorias; no 10º nível de samurai a arma ancestral tem 4/.test(x)), true);
  igual('pré-requisito com alternativas: "congelante, corrosiva, elétrica, flamejante ou tumular"', R.avaliarPreRequisito('10º nível de samurai, arma ancestral congelante, corrosiva, elétrica, flamejante ou tumular', f.contextoNoNivel(10)).ok, true);
  igual('pré-requisito "arma ancestral de matéria vermelha, Ronin": faltam os dois', R.avaliarPreRequisito('arma ancestral de matéria vermelha, Ronin', f.contextoNoNivel(10)).faltas.length, 2);
  // 1º nível: katana com 1 melhoria até T$ 500; sem a arma, pendência
  const e1 = JSON.parse(JSON.stringify(e)); e1.nivel = 1; e1.escolhas = { ...e1.escolhas };
  for (let k2 = 2; k2 <= 10; k2++) delete e1.escolhas[R.chaveVaga(k2)];
  e1.equipamento.possuidos = [{ ref: 'katana', ancestral: 'principal', melhorias: ['material-especial'], material: 'adamante' }];
  f = R.calcular(e1);
  igual('1º nível: katana de adamante passa de T$ 500', f.avisos.some((x) => /começa com preço total de até T\$ 500; esta vale T\$ 3\.400/.test(x)), true);
  igual('Grito de Kiai +1d4 no 1º nível', (f.fontes.find((x) => x.habId === 'grito-de-kiai') || {}).resumo.includes('+1d4'), true);
  e1.equipamento.possuidos = [];
  f = R.calcular(e1);
  igual('sem arma ancestral: pendência no passo Equipamento', f.pendencias.filter((p) => p.passo === 'equipamento' && /arma ancestral/.test(p.texto)).map((p) => p.texto), ['Crie a arma ancestral (samurai)']);
  e1.fontes = { ...e1.fontes, db: false };
  igual('com o livro DB desligado, a ficha avisa', R.calcular(e1).avisos.includes('Samurai (classe) é de DB, que está desligado no passo Início.'), true);
});

console.log(`\n${total - falhas} de ${total} verificações passaram.`);
process.exit(falhas ? 1 : 0);
