// Classe Treinador (Heróis pp. 16–21) e o quadro "O Ritual do Lich" (Heróis p. 36).
import { linhas, extrair, entrada, idDe, tabelas, listas, juntar } from './lib.mjs';

const POD = ['Amigo Divino', 'Asas Aliadas', 'Aumento de Atributo', 'Bom Garoto', 'Comando Defensivo', 'Comandos Distantes', 'Convocar Enxame', 'Coração Grande', 'Direcionamento Marcial', 'Domador Cativante', 'Domador Lendário', 'Ensinar Truque', 'Investida Conjunta', 'Líder da Matilha', 'Língua das Criaturas', 'Mascote', 'Petisco Merecido', 'Proteção Fraterna', 'Trabalho em Equipe', 'Treinador Eclético', 'Veterinário de Campo'];
const HAB = ['Direcionar', 'Melhor Amigo', 'Domar Criatura', 'Poder de Treinador', 'Treino Especializado', 'Sincronia de Combate', 'Sincronia Perfeita'];
const MASC = ['Águia Real', 'Bicho Preguiça', 'Camundongo Espiritual', 'Fada-Borboleta', 'Gekko Malhado', 'Mico-Leão Dourado', 'Minivaca', 'Ossinhos'];
const TRUQ = ['Alado', 'Amigão', 'Amigo Feroz', 'Amigo Protetor', 'Amigo Veterano', 'Amigo Mestre', 'Anatomia Humanoide', 'Arma Natural Adicional', 'Asas', 'Bote', 'Condicionamento Especial', 'Deslocamento Especial', 'Magia Inata', 'Manobra Ensaiada', 'Reanimação Sombria', 'Redução de Dano', 'Sopro', 'Táticas de Matilha', 'Treinamento de Companhia', 'Treinamento Defensivo', 'Treinamento Marcial', 'Veloz'];

export function treinador() {
  const L = linhas('herois', 16, 21);
  const { tabelas: TAB, idx } = tabelas(L);
  const E = [{ nome: 'treinador', modo: 'titulo', k: 'desc' }, ...['Pontos de Vida', 'Pontos de Mana', 'Perícias', 'Proficiências'].map((nome) => ({ nome, modo: 'corrida', k: nome })),
    ...HAB.map((nome) => ({ nome, modo: 'corrida', k: 'h:' + nome })), ...POD.map((nome) => ({ nome, modo: 'corrida', apos: 'Poder de Treinador. No 2', k: 'p:' + nome })),
    { nome: 'Mascotes', modo: 'titulo', k: 'mascotes' }, ...MASC.map((nome) => ({ nome, modo: 'corrida', k: 'm:' + nome })), { nome: 'O Melhor Amigo', modo: 'titulo', k: 'amigo' }, { nome: 'Truques', modo: 'titulo', k: 'truques' },
    ...TRUQ.map((nome) => ({ nome, modo: 'corrida', apos: 'Truques', k: 't:' + nome }))];
  const { res, faltas } = extrair(L, { entradas: E, paradas: ['Características de Classe', 'Habilidades de Classe'], ruido: [/^Ele me seguiu/], ruidoIdx: idx });
  if (faltas.length) throw new Error('treinador faltam ' + faltas);
  const R = {}; res.forEach((r, i) => { R[E[i].k] = r; });
  const pv = R['Pontos de Vida'].texto, pm = R['Pontos de Mana'].texto;
  // "O Melhor Amigo": tipos em lista; rótulos em negrito.
  const amigo = listas(R.amigo.texto).replace(/^(- )?(Tamanho|Atributos|Pontos de Vida|Pontos de Mana|Perícias Treinadas|Defesa|Deslocamento|Ataques|Tipo|Ações|Nível|Equipamento|Animal|Construto|Espírito|Monstro|Morto-Vivo)\. /gm, (m, l, r) => (l || '') + '**' + r + '.** ');
  return {
    id: 'treinador', nome: 'Treinador', fonte: 'herois', pagina: 16, descricao: R.desc.texto,
    atributoChave: 'Carisma', pvInicial: 12, pvNivel: 3, pmNivel: 4, pvTexto: pv, pmTexto: pm,
    periciasTexto: R['Perícias'].texto, proficienciasTexto: R['Proficiências'].texto,
    tabela: TAB['Tabela 1-1: O Treinador'],
    habilidades: HAB.map((n) => entrada(R['h:' + n], { nome: n, comPre: false })),
    poderes: POD.map((n) => entrada(R['p:' + n], { nome: n })),
    quadros: [{ id: 'mascotes', nome: 'Mascotes', pagina: R.mascotes.pagina, texto: R.mascotes.texto, lista: MASC.map((n) => ({ id: idDe(n), nome: n, texto: R['m:' + n].texto })) }],
    melhorAmigo: { nome: 'O Melhor Amigo', pagina: R.amigo.pagina, texto: amigo },
    truques: TRUQ.map((n) => entrada(R['t:' + n], { nome: n })),
  };
}

export function ritualDoLich() {
  const L = linhas('herois', 36, 36).map((x) => x.t);
  const k0 = L.indexOf('O Ritual do Lich');
  const blocos = []; let atual = { titulo: null, ls: [] };
  for (const t of L.slice(k0 + 1)) {
    if (/^Passo \d: /.test(t)) { blocos.push(atual); atual = { titulo: t, ls: [] }; continue; }
    atual.ls.push(t);
  }
  blocos.push(atual);
  const texto = blocos.map((b) => (b.titulo ? '**' + b.titulo + '**\n\n' : '') + juntar(b.ls)).join('\n\n')
    .replace(/^(Atributos|Morto-Vivo|Cadáver Resiliente|Aura de Medo|Toque Gélido|Filactério|Preço da Não Vida)\. /gm, '- **$1.** ')
    .replace(/(- \*\*[^\n]+)\n\n(?=- \*\*)/g, '$1\n');
  return { id: 'o-ritual-do-lich', nome: 'O Ritual do Lich', pagina: 36, texto };
}

if (process.argv[1] && process.argv[1].endsWith('g-treinador.mjs')) {
  const t = treinador();
  console.log(JSON.stringify({ ...t, descricao: t.descricao.slice(0, 100) }, null, 1).slice(0, 4000));
  console.log(t.melhorAmigo.texto);
  console.log(ritualDoLich().texto);
}
