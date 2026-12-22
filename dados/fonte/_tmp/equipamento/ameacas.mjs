// Ameaças de Arton, Cap. 3 "Bazar Monstruoso", pp. 392–401 (tabelas conferidas nas pp. 394, 395, 398, 400).

// [nome, categoria, proposito, empunhadura, preço, dano, crítico, alcance, tipo, espaços, habilidades]
export const ARMAS = [
  ['Porrete', 'simples', 'corpo', 'leve', 2, '1d6', 'x2', null, 'Impacto', 1, null],
  ['Zarabatana', 'simples', 'distancia', 'uma', 5, '1d3', 'x2', 'Curto', 'Perfuração', 1, null],
  ['Neko-te', 'marcial', 'corpo', 'leve', 10, '1d4', '19', null, 'Corte', 1, null],
  ['Gládio', 'marcial', 'corpo', 'uma', 12, '1d6', '19/x3', null, 'Perfuração', 1, null],
  ['Tetsubo', 'marcial', 'corpo', 'duas', 20, '1d10', 'x2', null, 'Impacto', 2, null],
  ['Traque', 'fogo', 'distancia', 'leve', 75, '2d6', '19/x3', 'Curto', 'Perfuração', 1, null],
  ['Arcabuz', 'fogo', 'distancia', 'duas', 800, '2d10', '19/x3', 'Médio', 'Perfuração', 2, null],
  ['Bacamarte', 'fogo', 'distancia', 'duas', 450, '4d6', '19/x3', 'Especial', 'Perfuração', 2, null],
  ['Açoite finntroll', 'exotica', 'corpo', 'uma', 30, '1d8', 'x2', null, 'Corte', 1, null],
  ['Espada vespa', 'exotica', 'corpo', 'uma', 75, '2d4', '18', null, 'Corte ou perfuração', 1, null],
  ['Pistola-punhal', 'exotica', 'corpo', 'uma', 300, null, null, null, 'Perfuração', 1, null, { modos: [{ nome: 'corpo a corpo', dano: '1d6', critico: '18', habilidades: ['agil'] }, { nome: 'arma de fogo', categoria: 'fogo', dano: '2d6', critico: '19/x3', alcance: 'Curto' }] }],
  ['Mordida do diabo', 'exotica', 'corpo', 'uma', 30, '1d4', 'x2', null, 'Perfuração', 1, null],
  ['Presa de serpente', 'exotica', 'corpo', 'uma', 1000, '1d8', '17', null, 'Corte', 1, null],
  ['Lança de fogo', 'exotica', 'corpo', 'duas', 1000, null, null, null, 'Perfuração', 2, null, { modos: [{ nome: 'corpo a corpo', dano: '1d10', critico: 'x3', habilidades: ['alongada'] }, { nome: 'arma de fogo', categoria: 'fogo', dano: '2d8', critico: '19/x3', alcance: 'Médio' }] }],
  ['Shuriken', 'exotica', 'distancia', 'leve', 1, '1d4', 'x2', 'Curto', 'Perfuração', 0.5, null],
  ['Arpão', 'exotica', 'distancia', 'uma', 30, '1d10', 'x3', 'Curto', 'Perfuração', 1, null],
];
export const PLANO_ARMAS = { livro: 'ameacas', de: 392, ate: 394, nomes: ['#Armas', 'Açoite Finntroll', 'Arcabuz', 'Arpão', 'Bacamarte', 'Espada Vespa', 'Gládio', 'Lança de Fogo', '>Mordida do Diabo', '>Neko-te', 'Mordida do Diabo', 'Neko-te', 'Pistola-Punhal', '>Nova Habilidade de Armas: Híbrida', 'Porrete', 'Presa de Serpente', '>Tetsubo', 'Shuriken', 'Tetsubo', 'Traque', 'Zarabatana', '#Tabela 3-1: Novas Armas'] };

// [nome, categoria, preço, defesa, penalidade, espaços]
export const ARMADURAS = [
  ['Armadura de ossos', 'leve', 120, 3, -2, 2], ['Veste de teia de aranha', 'leve', 3000, 4, 0, 2],
  ['Armadura de quitina', 'pesada', 350, 7, -3, 5], ['Escudo de couro', 'escudo', 3, 1, -1, 1],
];
export const PLANO_ARMADURAS = { livro: 'ameacas', de: 395, ate: 395, nomes: ['#Armaduras e Escudos', 'Armadura de Ossos', 'Armadura de Quitina', 'Escudo de Couro', 'Veste de Teia de Aranha', '#Tabela 3-2: Novas Armaduras e Escudos'] };

// Tabela 3-3 (p. 398): [categoria, grupo, nome, preço, espaços, título?, extra?]
export const ITENS = [
  ['aventura', null, 'Caixa de voz', 50, 1], ['aventura', null, 'Corda de teia', 100, 1], ['aventura', null, 'Dente de wisphago', 100, 1], ['aventura', null, 'Gema de força', null, 1],
  ['vestuario', null, 'Garra feroz', 60, 1], ['vestuario', null, 'Manto do mantor', 450, 1], ['vestuario', null, 'Manto pesado', 10, 1], ['vestuario', null, 'Sombreiro', 10, 1], ['vestuario', null, 'Traje selako', 90, 1],
  ['esoterico', null, 'Ankh solar', 450, 1], ['esoterico', null, 'Tomo de guerra', 300, 1], ['esoterico', null, 'Tomo do rancor', 750, 1],
  ['alquimico', 'preparado', 'Bálsamo de drogadora', 60, 0.5], ['alquimico', 'preparado', 'Bomba de fumaça', 15, 0.5], ['alquimico', 'preparado', 'Elixir quimérico', 120, 0.5],
  ['alquimico', 'preparado', 'Éter elemental', 60, 0.5], ['alquimico', 'preparado', 'Isca putrefata', 60, 0.5], ['alquimico', 'preparado', 'Lágrima pétrea', 30, 0.5],
  ['alquimico', 'preparado', 'Óleo de baleia', 30, 0.5], ['alquimico', 'preparado', 'Óleo de besouro', 50, 0.5], ['alquimico', 'preparado', 'Pó azul', 150, 0.5],
  ['alquimico', 'catalisador', 'Corrosivo mineral', 150, 0.5], ['alquimico', 'catalisador', 'Gelo extremo', 150, 0.5], ['alquimico', 'catalisador', 'Pedaço de língua', 30, 0.5], ['alquimico', 'catalisador', 'Raio cristalizado', 150, 0.5],
  ['alquimico', 'veneno', 'Esporos de cogumelo', 75, 0.5], ['alquimico', 'veneno', 'Peçonha anciã', 1800, 0.5], ['alquimico', 'veneno', 'Peçonha irritante', 10, 0.5], ['alquimico', 'veneno', 'Veneno batráquio', 30, 0.5],
  ['alimentacao', 'prato', 'Algravia', 3, 0], ['alimentacao', 'prato', 'Banquete de canceronte', 36, 0], ['alimentacao', 'prato', 'Coc-au-triz', 54, 0], ['alimentacao', 'prato', 'Cozido de serpe', 12, 0],
  ['alimentacao', 'prato', 'Gorlogg ensopado', 6, 0], ['alimentacao', 'prato', 'Omelete monstruosa', 3, 0], ['alimentacao', 'prato', 'Sashimi de kraken', 60, 0],
  ['animal', 'montaria', 'Bulette', 500, 0], ['animal', 'montaria', 'Capivara', 60, 0], ['animal', 'montaria', 'Corcel do deserto', 150, 0], ['animal', 'montaria', 'Dromedário', 75, 0],
  ['animal', 'montaria', 'Elefante', 1500, 0], ['animal', null, 'Hiena', 220, 0], ['animal', 'montaria', 'Leão', 800, 0], ['animal', 'montaria', 'Rinoceronte', 600, 0], ['animal', 'montaria', 'Urso pardo', 300, 0],
];
export const PLANO_ITENS = { livro: 'ameacas', de: 396, ate: 401, nomes: ['#Itens Gerais', '#Equipamento de Aventura', 'Caixa de Voz', 'Corda de Teia', 'Dente de Wisphago', 'Gema de Força', '#Vestuário', 'Garra Feroz', 'Manto do Mantor', 'Manto Pesado', 'Sombreiro', 'Traje Selako', '#Esotéricos', 'Ankh Solar', 'Tomo de Guerra', 'Tomo do Rancor', '#Alquímicos', '#Preparados', 'Bálsamo de Drogadora', 'Bomba de Fumaça', 'Elixir Quimérico', 'Éter Elemental', 'Isca Putrefata', 'Lágrima Pétrea', 'Óleo de Baleia', 'Óleo de Besouro', 'Pó Azul', '#Catalisadores', 'Corrosivo Mineral', 'Gelo Extremo', 'Pedaço de Língua', 'Raio Cristalizado', '#Venenos', 'Esporos de Cogumelo', 'Peçonha Anciã', 'Peçonha Irritante', 'Veneno Batráquio', '#Alimentação', 'Algravia', 'Banquete de Canceronte', 'Coc-au-Triz', 'Cozido de Serpe', '#Tabela 3-3: Novos Itens Gerais', '>Traje selako', 'Gorlogg Ensopado', 'Omelete Monstruosa', 'Sashimi de Kraken', '#Animais', 'Bulette', 'Capivara', 'Corcel do Deserto', 'Dromedário', 'Elefante', 'Hiena', 'Leão', 'Rinoceronte', 'Urso Pardo', '#Itens Superiores', '#Novas Melhorias', 'Multifuncional', 'Penetrante', '#Materiais Especiais', 'Casco de Monstro', 'Couraça de Kaiju', 'Couro de Bulette', 'Cristal de Sol', 'Lanajuste', 'Espada de Coral', 'Pena de Kraken', 'Prata', 'Quitina Razza', '#Recursos Naturais'] };

export const MELHORIAS = [['Multifuncional', ['ferramenta', 'vestuario']], ['Penetrante', ['arma']]];

// Materiais (pp. 399–401). Tabela 3-4: só casco de monstro, lanajuste e prata têm preço ("Materiais não listados são raros e não são encontrados à venda").
export const MATERIAIS = [
  ['Casco de monstro', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 750, armaduraLeve: 750, armaduraPesada: 6000, escudo: 750, esoterico: 6000 }],
  ['Couraça de kaiju', ['arma', 'armadura', 'escudo', 'esoterico'], null],
  ['Couro de bulette', ['armadura', 'esoterico'], null],
  ['Cristal de sol', ['arma', 'armadura', 'escudo', 'esoterico'], null],
  ['Lanajuste', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 600, armaduraLeve: 1500, armaduraPesada: 3000, escudo: 1500, esoterico: 3000 }],
  ['Espada de coral', ['arma'], { arma: 1800, armaduraLeve: null, armaduraPesada: null, escudo: null, esoterico: null }, { so: 'cimitarra' }],
  ['Pena de kraken', ['arma', 'armadura', 'escudo', 'esoterico'], null],
  ['Prata', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 600, armaduraLeve: 1500, armaduraPesada: 3000, escudo: 1500, esoterico: 400 }],
  ['Quitina razza', ['arma', 'armadura', 'escudo', 'esoterico'], null],
];

// Dardos da zarabatana (descrição da zarabatana, p. 394)
export const MUNICOES = [['Dardos', 2, 0.5, 20]];
