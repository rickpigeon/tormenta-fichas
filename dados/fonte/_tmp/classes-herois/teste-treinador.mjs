import { linhas, extrair } from './lib.mjs';
const L = linhas('herois', 16, 21);
const pod = ['Amigo Divino','Asas Aliadas','Aumento de Atributo','Bom Garoto','Comando Defensivo','Comandos Distantes','Convocar Enxame','Coração Grande','Direcionamento Marcial','Domador Cativante','Domador Lendário','Ensinar Truque','Investida Conjunta','Líder da Matilha','Língua das Criaturas','Mascote','Petisco Merecido','Proteção Fraterna','Trabalho em Equipe','Treinador Eclético','Veterinário de Campo'];
const hab = ['Direcionar','Melhor Amigo','Domar Criatura','Poder de Treinador','Treino Especializado','Sincronia de Combate','Sincronia Perfeita'];
const masc = ['Águia Real','Bicho Preguiça','Camundongo Espiritual','Fada-Borboleta','Gekko Malhado','Mico-Leão Dourado','Minivaca','Ossinhos'];
const truq = ['Alado','Amigão','Amigo Feroz','Amigo Protetor','Amigo Veterano','Amigo Mestre','Anatomia Humanoide','Arma Natural Adicional','Asas','Bote','Condicionamento Especial','Deslocamento Especial','Magia Inata','Manobra Ensaiada','Reanimação Sombria','Redução de Dano','Sopro','Táticas de Matilha','Treinamento de Companhia','Treinamento Defensivo','Treinamento Marcial','Veloz'];
const entradas = [{ nome: 'treinador', modo: 'titulo' }, ...['Pontos de Vida','Pontos de Mana','Perícias','Proficiências'].map((nome) => ({ nome, modo: 'corrida' })),
  ...hab.map((nome) => ({ nome, modo: 'corrida' })), ...pod.map((nome) => ({ nome, modo: 'corrida', apos: 'Poder de Treinador. No 2' })),
  { nome: 'Mascotes', modo: 'titulo' }, ...masc.map((nome) => ({ nome, modo: 'corrida' })), { nome: 'O Melhor Amigo', modo: 'titulo' }, { nome: 'Truques', modo: 'titulo' },
  ...truq.map((nome) => ({ nome, modo: 'corrida', apos: 'Truques' }))];
const { res, faltas } = extrair(L, { entradas, paradas: ['Características de Classe', 'Habilidades de Classe'], ruido: [/^Tabela 1-1/, /^Nível Habilidades/, (x) => x.pagina === 18 && /^\d+º /.test(x.t), /^Ele me seguiu/] });
console.log('faltas', faltas);
for (const r of res) console.log('=== ' + r.nome + ' (p. ' + r.pagina + ')\n' + r.texto);
