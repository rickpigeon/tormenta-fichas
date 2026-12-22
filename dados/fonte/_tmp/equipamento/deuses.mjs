// Deuses de Arton, "Equipamentos Religiosos", pp. 48–54 (Tabela 1-3 conferida na p. 50).
// Itens Litúrgicos (pp. 55–59) são itens mágicos: ficam com o domínio de itens mágicos.

// [categoria, grupo, nome, preço, espaços, título?, extra?]
export const ITENS = [
  ['aventura', null, 'Água benta concentrada', 60, 0.5], ['aventura', null, 'Amuleto de Khalmyr', 30, 1], ['aventura', null, 'Amuleto de Nimb', 30, 1],
  ['aventura', null, 'Apanhador de sonhos', 40, 1], ['aventura', null, 'Aspersório', 50, 1], ['aventura', null, 'Cajado de pastor', 12, 2], ['aventura', null, 'Cálice consagrado', 300, 1],
  ['aventura', null, 'Colar do suplicante', 100, 1], ['aventura', null, 'Emblema religioso', 30, 1], ['aventura', null, 'Férula', 100, 1], ['aventura', null, 'Panfleto de aforismos', 60, 1],
  ['aventura', null, 'Patuá', 50, 1], ['aventura', null, 'Texto sagrado', 60, 1],
  ['ferramenta', 'instrumento', 'Trombeta do cruzado', 100, 1],
  ['vestuario', null, 'Anel eclesiástico', 50, 1], ['vestuario', null, 'Carcaça do predador primal', 150, 1], ['vestuario', null, 'Garras do predador primal', 300, 1],
  ['vestuario', null, 'Hábito monástico', 30, 1], ['vestuario', null, 'Hábito sacerdotal', 30, 1], ['vestuario', null, 'Manto de alto sacerdote', 100, 1],
  ['vestuario', null, 'Penas do predador primal', 100, 1], ['vestuario', null, 'Piercing de umbigo', 50, 1], ['vestuario', null, 'Sandálias', 9, 1],
  ['vestuario', null, 'Tonsura', 3, 0], ['vestuario', null, 'Túnica do virtuoso', 25, 1],
  ['esoterico', null, 'Afiador solar', 100, 1], ['esoterico', null, 'Báculo da retribuição', 200, 1], ['esoterico', null, 'Contas de oração', 500, 1], ['esoterico', null, 'Estola', 150, 1],
  ['esoterico', null, 'Frasco purificador', 100, 1], ['esoterico', null, 'Medalhão afiado', 900, 1], ['esoterico', null, 'Ostensório santificado', 750, 1], ['esoterico', null, 'Rede de almas', 600, 1],
  ['esoterico', null, 'Turíbulo ungido', 100, 1],
  ['alquimico', 'preparado', 'Granada redentora', 60, 0.5], ['alquimico', 'preparado', 'Santa granada de mão', 150, 0.5], ['alquimico', 'preparado', 'Incenso', 12, 0.5], ['alquimico', 'preparado', 'Lucidílico', 30, 0.5],
  ['alquimico', 'catalisador', 'Água benta', 10, 0.5, 'Água Benta', { id: 'agua-benta-deuses' }], ['alquimico', 'catalisador', 'Favo de mel', 30, 0.5], ['alquimico', 'catalisador', 'Fitilho consagrado', 30, 0.5],
  ['alquimico', 'catalisador', 'Flor de orlyn', 30, 0.5], ['alquimico', 'catalisador', 'Lantejoula', 30, 0.5], ['alquimico', 'catalisador', 'Frasco de luz', 30, 0.5],
  ['alquimico', 'catalisador', 'Pena de anjo', 30, 0.5], ['alquimico', 'catalisador', 'Pedra de sombras', 30, 0.5], ['alquimico', 'catalisador', 'Vela eclesiástica', 60, 0.5],
  ...[['Abraço da noite', 3], ['Assado de entranhas', 2], ['Bênção dos mares', 4], ['Bolinho de jade', 4], ['Bombas de saber', 4], ['Caldo de Lena', 3], ['Coragem de sangue', 4],
    ['Deleite mágico', 18], ['Frescor de Nimb', 1], ['Joia do deserto', 5], ['Justos de Khalmyr', 2], ['Justos virtuosos', 6], ['Manjar da paz', 7], ['Ouro de dragão', 6],
    ['Ovos de raposa', 3], ['Pão de Thwor', 1], ['Presente da terra', 3], ['Renascer gentil', 30], ['Suflê rubro', 3], ['Tesouro de Valkaria', 2]].map(([n, p]) => ['alimentacao', 'prato', n, p, 0]),
  ['servico', null, 'Casamento', 150, 0, 'Casamento', { unidade: 'por pessoa' }], ['servico', null, 'Cerimônia religiosa', 20, 0], ['servico', null, 'Sacramento', 50, 0],
];
export const PLANO_ITENS = { livro: 'deuses', de: 48, ate: 54, nomes: ['#Equipamentos Religiosos', '#Equipamento de Aventura', 'Água Benta Concentrada', 'Amuleto de Khalmyr', 'Amuleto de Nimb', 'Apanhador de Sonhos', 'Aspersório', 'Cajado de Pastor', 'Cálice Consagrado', 'Colar do Suplicante', 'Emblema Religioso', 'Férula', 'Panfleto de Aforismos', 'Patuá', 'Texto Sagrado', '#Ferramentas', 'Trombeta do Cruzado', '#Vestuário', 'Anel Eclesiástico', 'Carcaça do Predador Primal', 'Garras do Predador Primal', 'Hábito Monástico', 'Hábito Sacerdotal', 'Manto de Alto Sacerdote', 'Penas do Predador Primal', '#Tabela 1-3: Itens Gerais', '>Sacramento', 'Piercing de Umbigo', 'Sandálias', 'Tonsura', 'Túnica do Virtuoso', '#Esotéricos', 'Afiador Solar', 'Báculo da Retribuição', 'Contas de Oração', '>Símbolos Sagrados Visíveis', 'Estola', 'Frasco Purificador', 'Medalhão Afiado', 'Ostensório Santificado', 'Rede de Almas', 'Turíbulo Ungido', '#Alquímicos', '#Preparados', 'Granada Redentora', 'Incenso', 'Lucidílico', 'Santa Granada de Mão', '#Catalisadores', 'Água Benta', 'Favo de Mel', 'Flor de Orlyn', 'Fitilho Consagrado', 'Frasco de Luz', 'Pena de Anjo', 'Pedra de Sombras', 'Vela Eclesiástica', '#Alimentação', 'Abraço da Noite', 'Assado de Entranhas', 'Bênção dos Mares', 'Bolinho de Jade', 'Bombas de Saber', 'Caldo de Lena', 'Coragem de Sangue', 'Deleite Mágico', 'Frescor de Nimb', '>Pratos Especiais Divinos', 'Joia do Deserto', 'Justos de Khalmyr', 'Justos Virtuosos', 'Manjar da Paz', 'Ouro de Dragão', 'Ovos de Raposa', 'Pão de Thwor', 'Presente da Terra', 'Renascer Gentil', 'Suflê Rubro', 'Tesouro de Valkaria', '#Serviços', 'Casamento', 'Cerimônia Religiosa', 'Sacramento', '#Itens Superiores', '#Melhorias', 'Canônico', 'Conduíte', 'Devotado', 'Diligente', 'Inscrito', '#Tabela 1-4: Melhorias'] };
// "Lantejoula.Um pequeno…" não tem espaço depois do ponto: sai do texto do Frasco de Luz (ver build).

const ACIMA = ['arma', 'armadura', 'escudo', 'ferramenta', 'vestuario'];
export const MELHORIAS = [
  ['Canônico', ACIMA], ['Conduíte', ['arma']], ['Devotado', ACIMA], ['Diligente', ['armadura', 'escudo', 'ferramenta', 'vestuario']], ['Inscrito', ['armadura', 'escudo', 'ferramenta', 'vestuario']],
];
