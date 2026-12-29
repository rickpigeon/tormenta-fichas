// Gera fichas de exemplo em PDF e confere, lendo os campos de volta, que o preenchimento bate com o motor.
// Uso: node ferramentas/testar-pdf.mjs [pasta-de-saida]   (padrão: a pasta temporária do sistema)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.PDFLib = require(path.join(RAIZ, 'js/vendor/pdf-lib.min.js'));
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="([^"?]+)/g)) if (!/vendor|app\.js/.test(src)) require(path.join(RAIZ, src));
const { regras: R, pdf: P, dados: D } = globalThis.T20;
const SAIDA = path.resolve(process.argv[2] || os.tmpdir());

const erros = [];
const conferir = (rotulo, obtido, esperado) => { if (String(obtido) !== String(esperado)) erros.push(`${rotulo}: ${JSON.stringify(obtido)} em vez de ${JSON.stringify(esperado)}`); };
async function gerar(nome, e, opcoes) {
  const f = R.calcular(e);
  const { bytes, faltando } = await P.gerarPDF(f, e, opcoes);
  if (faltando.length) erros.push(`${nome}: campos não encontrados ${faltando.join(', ')}`);
  const arq = path.join(SAIDA, `tormenta-fichas-${nome}.pdf`);
  fs.writeFileSync(arq, bytes);
  const doc = await globalThis.PDFLib.PDFDocument.load(bytes);
  const form = doc.getForm();
  const txt = (n) => form.getTextField(n).getText() || '';
  console.log(`${nome}: ${Math.round(bytes.length / 1024)} KB, ${doc.getPageCount()} páginas → ${arq}`);
  return { f, doc, txt, form };
}
const linha = (pid) => P.LINHAS_PERICIA.indexOf(pid) + 1;

// 1. humano guerreiro soldado, o mesmo de testar.mjs
const g = R.estadoNovo();
g.atributos.base = { for: 3, des: 2, con: 2, int: 1, sab: 1, car: 0 };
g.raca = 'humano'; g.classe = 'guerreiro'; g.origem = 'soldado';
g.escolhas['raca:atributos'] = ['for', 'con', 'sab'];
g.escolhas['raca.versatil:versatil'] = { pericias: ['atletismo', 'intimidacao'] };
g.escolhas['classe:ou0'] = 'luta';
g.escolhas['classe:pericias'] = ['iniciativa', 'percepcao'];
g.escolhas['int:pericias'] = ['cavalgar'];
g.escolhas['origem:beneficios'] = [{ tipo: 'pericia', id: 'guerra' }, { tipo: 'poder', id: 'influencia-militar' }];
g.equipamento = { ...g.equipamento, armaSimples: 'lanca', armaMarcial: 'espada-longa', armadura: 'couro-batido', dinheiroInicial: 14, origem: { 0: 'machado-de-batalha' } };
g.descricao = { ...g.descricao, personagem: 'Doran de Valkaria', jogador: 'Teste', idade: '24', historico: 'Serviu na milícia de Valkaria até a cidade ficar pequena demais.' };
{
  const { f, txt, form } = await gerar('guerreiro', g);
  conferir('Nome', txt('Nome'), 'Doran de Valkaria');
  conferir('nível', txt('nivel'), '1');
  conferir('PV', txt('vidaMax'), f.pv);
  conferir('PM', txt('manaMax'), f.pm);
  conferir('armadura na Defesa', txt('defesa1'), '3');
  conferir('escudo na Defesa', txt('defesa2'), '1');
  conferir('Luta', txt('total' + linha('luta')), '6');
  conferir('Luta treinada', form.getCheckBox('treinado' + linha('luta')).isChecked(), true);
  const n = f.ataquesNaFicha.findIndex((a) => a.nome === 'Espada longa') + 1;
  if (!n) erros.push('espada longa fora das linhas de ataque');
  else { conferir('ataque da espada', txt('tAtak' + n), '+6'); conferir('dano da espada', txt('dano' + n), '1d8+4'); }
  conferir('T$', txt('T$'), '14');
}

// 2. elfo arcanista mago, 5º nível, com magias e anexo
const m = R.estadoNovo();
m.atributos.base = { for: 0, des: 1, con: 1, int: 4, sab: 1, car: 0 };
m.nivel = 5; m.raca = 'elfo'; m.classe = 'arcanista'; m.origem = 'acolito';
m.escolhas['classe.caminho-do-arcanista:caminho'] = 'mago';
const arcanas = D.listaMagias.filter((x) => x.tipo === 'arcana' && x.circulo <= 2).slice(0, 9).map((x) => x.id);
m.magias = arcanas;
m.descricao = { ...m.descricao, personagem: 'Ilyria Folha-de-Prata' };
{
  const { f, txt, doc } = await gerar('mago', m, { anexo: true });
  conferir('PM do mago', txt('manaMax'), 41);
  conferir('CD de magia', f.conjuracoes[0].cd, 18);
  const magiasTxt = (() => { try { return txt('Magias'); } catch (e) { return ''; } })();
  const primeira = D.magias[arcanas[0]].nome;
  if (!magiasTxt.includes(primeira) && doc.getPageCount() < 3) erros.push('magias nem no campo Magias nem no anexo');
  if (doc.getPageCount() < 3) erros.push('anexo não foi gerado');
}

// 3. multiclasse guerreiro 4 / arcanista 1: o campo Classe mostra as duas
const mc = JSON.parse(JSON.stringify(g));
mc.nivel = 5; mc.classeNoNivel = { 5: 'arcanista' };
{
  const f0 = R.calcular(mc);
  const cam = f0.fontes.flatMap((x) => x.escolhas).find((x) => x.tipo === 'opcao' && (x.opcoes || []).includes('bruxo'));
  if (cam) mc.escolhas[cam.chave] = 'bruxo';
  const { txt } = await gerar('multiclasse', mc, { anexo: false });
  conferir('Classe', txt('Classe'), 'Guerreiro 4 / Arcanista 1');
  conferir('nível', txt('nivel'), '5');
}

// 4. Skyfall ligado: pontos de sombra aparecem em algum lugar da ficha
const s = JSON.parse(JSON.stringify(g));
s.fontes = { ...s.fontes, skyfall: true };
{
  const { txt } = await gerar('skyfall', s, { anexo: false });
  const tudo = ['Anotações', 'caracteristicas', 'Habilidades de Raça e Origem'].map((n) => { try { return txt(n); } catch (e) { return ''; } }).join(' ');
  if (!/Sombra/i.test(tudo)) erros.push('Skyfall: PS/PC não aparecem na ficha');
}

// 5. maldição da mesa (Retornado), com anexo: habilidades no campo racial e o anexo gerado
{
  const r = JSON.parse(JSON.stringify(s));
  r.maldicao = 'retornado'; r.nivel = 2;
  r.escolhas[R.chaveVaga(2)] = { id: 'armadura-ossea-retornado', fonte: 'maldicao', colecao: 'skyfall' };
  const { txt, doc } = await gerar('retornado', r, { anexo: true });
  const tudo = ['Habilidades de Raça e Origem', 'caracteristicas', 'Anotações'].map((n) => { try { return txt(n); } catch (e) { return ''; } }).join(' ').replace(/\s+/g, ' ');
  for (const n of ['Não Vida', 'Memórias Póstumas', 'Armadura Óssea']) if (!tudo.includes(n)) erros.push(`Retornado: "${n}" não aparece na ficha`);
  if (doc.getPageCount() < 3) erros.push('Retornado: anexo não foi gerado');
  if (!/RD corte 5; frio 5; perfuração 5/.test(txt('caracteristicas').replace(/\s+/g, ' '))) erros.push('Retornado: RD por tipo não aparece nas proficiências');
  if (/\?/.test(txt('Habilidades de Raça e Origem'))) erros.push('quebra de linha virou "?" no campo multilinha');
}

// 6. anexo com item de material especial e poção comprada (antes, o material derrubava o anexo)
{
  const m = JSON.parse(JSON.stringify(s));
  m.equipamento = { ...m.equipamento, possuidos: [{ ref: 'escudo-pesado', melhorias: [], material: 'ferro-varmahniano', emUso: true }, { magico: 'pocao-de-curar-ferimentos-2d8-2-pv', qtd: 4, pagar: true }] };
  try {
    const { doc } = await gerar('material', m, { anexo: true });
    if (doc.getPageCount() < 3) erros.push('material especial: anexo não foi gerado');
  } catch (e) { erros.push('material especial derruba o PDF: ' + e.message); }
}

// 7. samurai (DB, sem página): arma ancestral no ataque e o anexo com as referências "DB"
{
  const k = R.estadoNovo();
  k.atributos.base = { for: 3, des: 1, con: 2, int: 0, sab: 3, car: -1 };
  k.raca = 'humano'; k.classe = 'samurai'; k.origem = 'soldado'; k.nivel = 5;
  k.escolhas['raca:atributos'] = ['for', 'con', 'sab'];
  k.escolhas['raca.versatil:versatil'] = { pericias: ['atletismo', 'intimidacao'] };
  k.escolhas['classe:pericias'] = ['iniciativa', 'intuicao'];
  k.escolhas['origem:beneficios'] = [{ tipo: 'pericia', id: 'guerra' }, { tipo: 'poder', id: 'influencia-militar' }];
  k.escolhas[R.chaveVaga(2)] = { id: 'espirito-incisivo', fonte: 'classe', classe: 'samurai' };
  k.equipamento = { ...k.equipamento, armaSimples: 'lanca', armaMarcial: 'espada-longa', armadura: 'couro-batido', origem: { 0: 'machado-de-batalha' }, possuidos: [{ ref: 'katana', ancestral: 'principal', melhorias: ['precisa', 'certeira'] }] };
  try {
    const { doc, form } = await gerar('samurai', k, { anexo: true });
    if (doc.getPageCount() < 3) erros.push('samurai: anexo não foi gerado');
    const campos = form.getFields().filter((x) => x.getText).map((x) => x.getText() || '');
    if (!campos.some((t) => /Katana ancestral/.test(t))) erros.push('samurai: a katana ancestral não aparece na ficha');
  } catch (e) { erros.push('samurai derruba o PDF: ' + e.message); }
}

if (erros.length) { console.log('FALHOU:\n - ' + erros.join('\n - ')); process.exit(1); }
console.log('PDF ok.');
