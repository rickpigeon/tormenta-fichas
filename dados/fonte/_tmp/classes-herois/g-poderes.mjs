// Novos poderes de classe (Heróis pp. 54–77) + quadros dessas páginas.
import { linhas, extrair, entrada, idDe, norm, titulos, listas } from './lib.mjs';

export const CLASSES = [['Arcanista', 'arcanista'], ['Bárbaro', 'barbaro'], ['Bardo', 'bardo'], ['Bucaneiro', 'bucaneiro'], ['Caçador', 'cacador'], ['Cavaleiro', 'cavaleiro'], ['Clérigo', 'clerigo'], ['Druida', 'druida'], ['Guerreiro', 'guerreiro'], ['Inventor', 'inventor'], ['Ladino', 'ladino'], ['Lutador', 'lutador'], ['Nobre', 'nobre'], ['Paladino', 'paladino']];
const QUADROS = { 'Poderes de Brado': 'barbaro', 'Poderes de Paixão': 'cavaleiro', 'Paixões e Resultados Significativos': 'cavaleiro', 'Novos Efeitos de Golpe Pessoal': 'guerreiro', 'Combinações Desarmadas': 'lutador' };
const LIXO = ['Novos Poderes de Classe', 'O Império de Tauron quer VOCÊ', 'C.H.O.O. e sua cabeleira maneira!'];
const CAPTIONS = [/^“Então a toupeira do mar/, /^O Império de Tauron quer VOCÊ$/, /^C\.H\.O\.O\. e sua cabeleira maneira!$/];
// Caixa do nome como no resto do livro (o texto bruto traz versaletes quebrados).
const NOMES = { 'Dizimar INFIÉIS': 'Dizimar Infiéis', 'Postura de Combate: QUEBRA-MAGIA': 'Postura de Combate: Quebra-Magia', 'Auspício DA MADRUGADA': 'Auspício da Madrugada', 'Auspício DA Meia-Noite': 'Auspício da Meia-Noite', 'Banquete selvagem': 'Banquete Selvagem', 'Passo Das Ondas': 'Passo das Ondas', 'Elo Com a Natureza Maior': 'Elo com a Natureza Maior', 'Vestido Para a Ocasião': 'Vestido para a Ocasião', 'Combinação: Quebra-guarda': 'Combinação: Quebra-Guarda' };

export function poderesHerois() {
  const L = linhas('herois', 54, 77);
  // cabeçalhos de classe: primeira linha exata com o nome, em ordem
  const cab = [];
  let de = 0;
  for (const [nome, id] of CLASSES) {
    const k = L.findIndex((x, i) => i >= de && x.t === nome);
    if (k < 0) throw new Error('cabeçalho ' + nome);
    cab.push({ nome, id, k }); de = k + 1;
  }
  // Tabela 1-17 (p. 60): da primeira linha da página até o título Introdução Calorosa
  const ruidoIdx = new Set();
  const i60 = L.findIndex((x) => x.pagina === 60), iIntro = L.findIndex((x) => x.t === 'Introdução Calorosa');
  for (let i = i60; i < iIntro; i++) ruidoIdx.add(i);
  const T = titulos(L).filter((x) => !ruidoIdx.has(x.i) && !LIXO.includes(x.t) && !cab.some((c) => c.k === x.i));
  const poderes = [], quadros = [];
  const contagem = {};
  cab.forEach((c, n) => {
    const fim = n + 1 < cab.length ? cab[n + 1].k : L.length;
    const sub = L.slice(c.k + 1, fim);
    const ruidoSub = new Set([...ruidoIdx].filter((i) => i > c.k && i < fim).map((i) => i - c.k - 1));
    const nomes = T.filter((x) => x.i > c.k && x.i < fim).map((x) => x.t);
    const entradas = nomes.map((nome) => ({ nome, modo: 'titulo' }));
    const { res, faltas } = extrair(sub, { entradas, ruido: CAPTIONS, ruidoIdx: ruidoSub });
    if (faltas.length) throw new Error(c.nome + ' faltam ' + faltas);
    for (const r of res) {
      if (QUADROS[r.nome]) { quadros.push({ id: idDe(r.nome), nome: r.nome, fonte: 'herois', pagina: r.pagina, classes: [QUADROS[r.nome]], texto: listas(r.texto) }); continue; }
      const nome = NOMES[r.nome] || r.nome;
      const e = entrada(r, { nome });
      poderes.push({ classe: c.id, id: e.id, nome: e.nome, fonte: 'herois', pagina: e.pagina, texto: e.texto, preRequisito: e.preRequisito, ...(e.magico ? { magico: true } : {}) });
      contagem[c.id] = (contagem[c.id] || 0) + 1;
    }
  });
  return { poderes, quadros, contagem };
}

if (process.argv[1] && process.argv[1].endsWith('g-poderes.mjs')) {
  const { poderes, quadros, contagem } = poderesHerois();
  console.log(JSON.stringify(contagem), poderes.length);
  for (const p of poderes) console.log('-- [' + p.classe + '] ' + p.nome + ' (p. ' + p.pagina + ')' + (p.magico ? ' [M]' : '') + ' PRE: ' + p.preRequisito + '\n' + p.texto);
  for (const q of quadros) console.log('== QUADRO ' + q.nome + ' (p. ' + q.pagina + ') ' + q.classes + '\n' + q.texto);
}
