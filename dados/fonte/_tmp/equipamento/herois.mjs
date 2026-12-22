// Heróis de Arton, Cap. 3 "Arsenal dos Heróis", pp. 216–243 (tabelas conferidas nas pp. 218, 219, 224, 225, 228, 229, 240).

// [nome, categoria, proposito, empunhadura, preço, dano, crítico, alcance, tipo, espaços, habilidades]
// habilidades null = lidas da descrição ("é uma arma ágil…"); listas fixas onde a leitura automática erra:
// bastão lúdico ("arma de arremesso" é do atacante), bico de corvo ("martelo alongado e versátil"), lança de justa ("funciona como uma lança montada").
export const ARMAS = [
  ['Bastão lúdico', 'simples', 'corpo', 'leve', 5, '1d6', 'x2', null, 'Impacto', 1, []],
  ['Besta de mão', 'simples', 'distancia', 'uma', 30, '1d6', '19', 'Curto', 'Perfuração', 1, null],
  ['Adaga oposta', 'marcial', 'corpo', 'leve', 12, '1d4', '19', null, 'Perfuração', 1, null],
  ['Agulha de Ahlen', 'marcial', 'corpo', 'leve', 10, '1d4', '19', null, 'Perfuração', 1, null],
  ['Cinquedea', 'marcial', 'corpo', 'leve', 18, '1d4', '19', null, 'Perfuração', 1, null],
  ['Dirk', 'marcial', 'corpo', 'leve', 15, '1d4', '19', null, 'Perfuração', 1, null],
  ['Martelo leve', 'marcial', 'corpo', 'leve', 2, '1d4', 'x4', 'Curto', 'Impacto', 1, null],
  ['Espada larga', 'marcial', 'corpo', 'uma', 8, '2d4', 'x2', null, 'Corte', 1, null],
  ['Espadim', 'marcial', 'corpo', 'uma', 300, '1d8', '20', null, 'Corte', 1, null],
  ['Maça-estrela', 'marcial', 'corpo', 'uma', 20, '2d4', 'x2', null, 'Impacto e perfuração', 1, null],
  ['Serrilheira', 'marcial', 'corpo', 'uma', 25, '1d6', '19', null, 'Corte', 1, null],
  ['Bico de corvo', 'marcial', 'corpo', 'duas', 15, '1d8', 'x3', null, 'Impacto/perfuração', 2, ['alongada', 'versatil']],
  ['Desmontador', 'marcial', 'corpo', 'duas', 20, null, null, null, null, 2, null],
  ['Espada de execução', 'marcial', 'corpo', 'duas', 75, '2d6', '18/x4', null, 'Corte', 2, null],
  ['Lança de justa', 'marcial', 'corpo', 'duas', 3, '1d8', 'x2', null, 'Perfuração', 2, ['alongada']],
  ['Malho', 'marcial', 'corpo', 'duas', 8, '1d10', 'x2', null, 'Impacto', 2, null],
  ['Martelo longo', 'marcial', 'corpo', 'duas', 12, '2d4', 'x4', null, 'Impacto/perfuração', 2, null],
  ['Tan-korak', 'marcial', 'corpo', 'duas', 40, '1d8', 'x2', null, 'Impacto', 2, null],
  ['Tai-tai', 'marcial', 'distancia', 'uma', 60, '2d4', 'x2', 'Médio', 'Impacto', 2, null],
  ['Arco montado', 'marcial', 'distancia', 'duas', 45, '1d6', 'x3', 'Médio', 'Perfuração', 2, null],
  ['Besta dupla', 'marcial', 'distancia', 'duas', 125, '1d8', '19', 'Médio', 'Perfuração', 2, null],
  ['Kimbata', 'exotica', 'corpo', 'leve', 12, '1d4', '18', null, 'Corte', 1, null],
  ['Clava-grão', 'exotica', 'corpo', 'uma', 90, '1d6', 'x2', null, 'Impacto', 1, null],
  ['Espada canora', 'exotica', 'corpo', 'uma', 50, '1d6', '19', null, 'Perfuração', 1, null],
  ['Espada-gadanho', 'exotica', 'corpo', 'uma', 40, '1d6', '18', null, 'Corte', 1, null],
  ['Khopesh', 'exotica', 'corpo', 'uma', 20, '1d8', '19/x3', null, 'Corte', 1, null],
  ['Lança de falange', 'exotica', 'corpo', 'uma', 15, '1d8', 'x3', 'Curto', 'Perfuração', 1, null],
  ['Machado de haste', 'exotica', 'corpo', 'uma', 40, '1d8/1d10', 'x3', null, 'Corte', 1, null],
  ['Rapieira', 'exotica', 'corpo', 'uma', 50, '1d8', '18', null, 'Perfuração', 1, null],
  ['Marrão', 'exotica', 'corpo', 'duas', 50, '4d4', 'x2', null, 'Impacto', 2, null],
  ['Montante cinético', 'exotica', 'corpo', 'duas', 3000, '2d6', '19/x4', null, 'Corte', 2, null],
  ['Boleadeira', 'exotica', 'distancia', 'uma', 12, '1d4', 'x2', 'Curto', 'Impacto', 1, null],
  ['Chakram', 'exotica', 'distancia', 'uma', 15, '1d6', 'x3', 'Curto', 'Corte', 1, null],
  ['Arco de guerra', 'exotica', 'distancia', 'duas', 200, '1d12', 'x3', 'Médio', 'Perfuração', 2, null],
  ['Balestra', 'exotica', 'distancia', 'duas', 180, '1d12', '19', 'Médio', 'Perfuração', 2, null],
  ['Besta de repetição', 'exotica', 'distancia', 'duas', 250, '1d8', '19', 'Médio', 'Perfuração', 2, null],
  ['Garrucha', 'fogo', 'distancia', 'leve', 250, '2d4', '19/x3', 'Curto', 'Perfuração', 1, null],
  ['Canhão portátil', 'fogo', 'distancia', 'duas', 3000, '4d10', '19/x3', 'Curto', 'Impacto', 2, null],
  ['Sifão cáustico', 'fogo', 'distancia', 'duas', 600, '4d6', 'x2', 'Especial', 'Ácido', 2, null],
];
export const PLANO_ARMAS = { livro: 'herois', de: 216, ate: 223, nomes: ['#Novos Equipamentos', '#Armas', 'Adaga Oposta', 'Agulha de Ahlen', 'Arco de Guerra', 'Arco Montado', 'Balestra', 'Bastão Lúdico', 'Besta de Mão', 'Besta de Repetição', 'Besta Dupla', 'Bico de Corvo', 'Boleadeira', 'Canhão Portátil', 'Chakram', 'Cinquedea', 'Clava-Grão', 'Desmontador', '#Novas Habilidades de Armas', '#Ocultável', '#Surpreendente', 'Dirk', 'Espada Canora', 'Espada de Execução', 'Espada Larga', 'Espada-Gadanho', 'Espadim', '!Armas Simples', 'Garrucha', 'Kimbata', 'Khopesh', 'Lança de Falange', 'Lança de Justa', 'Maça-Estrela', 'Machado de Haste', 'Malho', 'Marrão', 'Martelo Leve', 'Martelo Longo', 'Montante Cinético', 'Rapieira', 'Serrilheira', 'Sifão Cáustico', 'Tai-Tai', 'Tan-Korak', '#Munições', 'Bola de Ferro', 'Flechas Assobiadoras', 'Flechas de Caça', 'Flechas/Virotes Pesados', '!Armaduras & Escudos'] };

// munições (Tabela 3-2, p. 223) [nome, preço, espaços, quantidade, título]
export const MUNICOES = [
  ['Bola de ferro', 5, 1, 1, 'Bola de Ferro'], ['Flechas assobiadoras', 20, 1, 20, 'Flechas Assobiadoras'], ['Flechas de caça', 10, 1, 20, 'Flechas de Caça'],
  ['Flechas pesadas', 10, 1, 20, 'Flechas/Virotes Pesados'], ['Virotes pesados', 20, 1, 20, 'Flechas/Virotes Pesados'],
];

// [nome, categoria, preço, defesa, penalidade, espaços, extra]
export const ARMADURAS = [
  ['Armadura sensual', 'leve', 55, 1, 0, 2], ['Armadura de folhas', 'leve', 75, 2, 0, 2],
  ['Armadura de engenhoqueiro goblin', 'leve', 85, 3, -2, 2, { penalidadeMax: -10 }],
  ['Cota de moedas', 'leve', 350, 4, -3, 2], ['Colete fora da lei', 'leve', 750, 5, -5, 2],
  ['Brigantina', 'pesada', 75, 6, 0, 5], ['Armadura de chumbo', 'pesada', 750, 7, -5, 5], ['Armadura de justa', 'pesada', 1200, 9, -5, 5],
  ['Armadura de hussardo alado', 'pesada', 4500, 10, -6, 5], ['Armadura de pedra', 'pesada', 5500, 12, -5, 5],
  ['Broquel', 'escudo', 25, 0, -1, 0.5, { rd: 5, pv: 10 }], ['Escudo de vime', 'escudo', 15, 2, -2, 2, { rd: 2, pv: 20 }],
  ['Escudo torre', 'escudo', 45, 2, -4, 2, { rd: 10, pv: 30 }], ['Sagna', 'escudo', 20, 2, -3, 2, { rd: 5, pv: 10 }],
];
export const PLANO_ARMADURAS = { livro: 'herois', de: 223, ate: 226, nomes: ['#Armaduras & Escudos', 'Armadura de Chumbo', 'Armadura de Engenhoqueiro Goblin', '>Tabela 3-2: Munições', 'Armadura de Folhas', 'Armadura de Hussardo Alado', 'Armadura de Justa', '#Tabela 3-3: Armaduras & Escudos', '>Sagna', 'Armadura de Pedra', 'Armadura Sensual', 'Brigantina', '>Estatísticas de Escudos', 'Broquel', 'Cota de Moedas', 'Colete Fora da Lei', 'Escudo de Vime', 'Escudo Torre', 'Sagna'], fim: 'Itens gerais' };

// Itens gerais (Tabela 3-4, pp. 228–229): [categoria, grupo, nome, preço, espaços, título?, extra?]
export const ITENS = [
  ['aventura', null, 'Ábaco', 45, 1], ['aventura', null, 'Ampulheta', 45, 1], ['aventura', null, 'Aparelho de chá', 30, 1], ['aventura', null, 'Astrolábio', 90, 1],
  ['aventura', null, 'Armação para mochila', 50, 0], ['aventura', null, 'Asas do texugo', 200, 2], ['aventura', null, 'Bainha adornada', 100, 1],
  ['aventura', null, 'Bússola', 45, 1], ['aventura', null, 'Cinto de utilidades', 50, 1], ['aventura', null, 'Condecoração militar', null, 1],
  ['aventura', null, 'Dente falso', 300, 0], ['aventura', null, 'Diagrama anatômico', 75, 1], ['aventura', null, 'Espelho refletor', 45, 1],
  ['aventura', null, 'Estetoscópio', 60, 1], ['aventura', null, 'Estrepes', 5, 1, 'Estrepes', { quantidade: 'bolsa para 3m' }], ['aventura', null, 'Favor da pessoa amada', null, 1],
  ['aventura', null, 'Lampião de foco', 15, 1], ['aventura', null, 'Leque', 3, 1], ['aventura', null, 'Livro de métodos anti-Nimb', 100, 1], ['aventura', null, 'Lupa', 30, 1],
  ['aventura', null, 'Mapa', 30, 1], ['aventura', null, 'Mecanismo de mola', 25, 1], ['aventura', null, 'Mochila discreta', 20, 1], ['aventura', null, 'Prancheta', 5, 1], ['aventura', null, 'Sinete', 50, 1],
  ['ferramenta', null, 'Apito de caça', 6, 1], ['ferramenta', null, 'Baralho marcado', 15, 1], ['ferramenta', null, 'Espelho cirúrgico', 12, 1], ['ferramenta', null, 'Estandarte', 15, 1],
  ['ferramenta', null, 'Estandarte portátil', 20, 1], ['ferramenta', null, 'Molde pré-fabricado', 500, 1],
  ['ferramenta', 'instrumento', 'Clarim deheoni', 150, 1], ['ferramenta', 'instrumento', 'Cítara heptatônica', 250, 1], ['ferramenta', 'instrumento', 'Cornamusa de Doherimm', 750, 2],
  ['ferramenta', 'instrumento', 'Flauta sar-allan', 150, 1], ['ferramenta', 'instrumento', 'Gaita de foles', 500, 1], ['ferramenta', 'instrumento', 'Lira de casco de tartaruga', 300, 1],
  ['ferramenta', 'instrumento', 'Marionetes', 90, 1], ['ferramenta', 'instrumento', 'Pandeiro das estradas', 200, 1], ['ferramenta', 'instrumento', 'Tamborete marcial', 80, 1],
  ['ferramenta', 'instrumento', 'Trombeta tapistana', 300, 1], ['ferramenta', 'instrumento', 'Violino soprano', 300, 1],
  ['vestuario', null, 'Avental de forja', 75, 1], ['vestuario', null, 'Camisolão', 12, 1], ['vestuario', null, 'Capa com dragonas', 50, 1], ['vestuario', null, 'Casaca de apetrechos', 75, 0],
  ['vestuario', null, 'Chapéu emplumado', 50, 1], ['vestuario', null, 'Elmo leve', 15, 1], ['vestuario', null, 'Elmo pesado', 200, 1], ['vestuario', null, 'Jaqueta de couro', 15, 1],
  ['vestuario', null, 'Luva de falcoaria', 15, 1], ['vestuario', null, 'Luva magnética', 20, 1], ['vestuario', null, 'Máscara bucal', 3, 1], ['vestuario', null, 'Máscara completa', 15, 1],
  ['vestuario', null, 'Máscara de baile', 25, 1], ['vestuario', null, 'Máscara de soldador', 50, 1], ['vestuario', null, 'Monóculo', 50, 1], ['vestuario', null, 'Óculos de aeronauta', 15, 1],
  ['vestuario', null, 'Palmar', 12, 1], ['vestuario', null, 'Peruca', 20, 1], ['vestuario', null, 'Rondel', 150, 1], ['vestuario', null, 'Roupão elegante', 150, 1], ['vestuario', null, 'Rufo', 25, 1],
  ['vestuario', null, 'Sapatos confortáveis', 6, 1], ['vestuario', null, 'Sapatos de salto alto', 18, 1], ['vestuario', null, 'Veste acolchoada', 60, 1],
  ['esoterico', null, 'Compasso místico', 600, 1], ['esoterico', null, 'Flauta convocadora', 300, 1], ['esoterico', null, 'Mandala onírica', 300, 1], ['esoterico', null, 'Varinha armamentista', 600, 1],
  ['alquimico', 'preparado', 'Ácido concentrado', 60, 0.5], ['alquimico', 'preparado', 'Analgésico', 60, 0.5], ['alquimico', 'preparado', 'Estalinho Gury', 30, 0.5],
  ['alquimico', 'preparado', 'Extrato de gelo eterno', 60, 0.5], ['alquimico', 'preparado', 'Extrato de oxxdon', 180, 0.5], ['alquimico', 'preparado', 'Frasco abissal', 300, 0.5],
  ['alquimico', 'preparado', 'Pó de cinza', 5, 0.5], ['alquimico', 'preparado', 'Pó do aparecimento', 30, 0.5], ['alquimico', 'preparado', 'Visco persistente', 25, 0.5],
  ['alquimico', 'catalisador', 'Cristal reflexivo', 30, 0.5], ['alquimico', 'catalisador', 'Essência fantasmal', 30, 0.5], ['alquimico', 'catalisador', 'Noz saltadora', 90, 0.5], ['alquimico', 'catalisador', 'Presa de Hyninn', 45, 0.5],
  ['alquimico', 'veneno', 'Bolor hemorrágico', 60, 0.5], ['alquimico', 'veneno', 'Fumaça onírica', 150, 0.5], ['alquimico', 'veneno', 'Gás moroso', 60, 0.5], ['alquimico', 'veneno', 'Seiva necrótica', 120, 0.5],
  ['aparato', null, 'Captador de luz', 450, null], ['aparato', null, 'Comutador', 300, null], ['aparato', null, 'Conversor-alimentador', 300, null], ['aparato', null, 'Engenho de automação', 600, null],
  ['aparato', null, 'Espera para melhorias', 150, null], ['aparato', null, 'Estabilizador', 900, null], ['aparato', null, 'Estimulador de sobrecarga', 750, null], ['aparato', null, 'Gatilho de corda', 1500, null],
  ['aparato', null, 'Giroscópio', 450, null], ['aparato', null, 'Ligação de convergência', 300, null], ['aparato', null, 'Remontagem de portabilidade', 300, null], ['aparato', null, 'Sequenciador de ativação', 600, null],
  ['aparato', null, 'Sistema de refrigeração', 900, null], ['aparato', null, 'Supressor de segurança', 300, null], ['aparato', null, 'Transformador místico', 600, null],
  ['alimentacao', 'prato', 'Baga celeste cozida', 15, 0], ['alimentacao', 'prato', 'Cozido de pimenta', 10, 0], ['alimentacao', 'prato', 'Manjar de sombras', 20, 0],
  ['alimentacao', 'bebida', 'Baba de troll', 30, 0.5], ['alimentacao', 'bebida', 'Barba queimada', 45, 0.5], ['alimentacao', 'bebida', 'Cerveja deheoni', 15, 0.5], ['alimentacao', 'bebida', 'Dilínio', 600, 0.5],
  ['alimentacao', 'bebida', 'Grogue negro', 15, 0.5], ['alimentacao', 'bebida', 'Grogue rubro', 45, 0.5], ['alimentacao', 'bebida', 'Hidromel uivante', 21, 0.5], ['alimentacao', 'bebida', 'Licor feérico', 450, 0.5],
  ['alimentacao', 'bebida', 'Sidra ahleniense', 45, 0.5], ['alimentacao', 'bebida', 'Vinho Pruss', 60, 0.5], ['alimentacao', 'bebida', 'Vinho élfico', 90, 0.5],
  ['animal', null, 'Armadura de montaria leve', 600, 2], ['animal', null, 'Armadura de montaria pesada', 3000, 5], ['animal', null, 'Arreios namalkahnianos', 50, 1],
  ['animal', null, 'Caparazão', 75, 1], ['animal', null, 'Estribos', 60, 1], ['animal', null, 'Ornamento', 50, 1],
  ['servico', null, 'Banho quente', 10, 0], ['servico', null, 'Bigode encerado', 20, 0], ['servico', null, 'Instrução marcial', 300, 0], ['servico', null, 'Maquiagem profissional', 30, 0],
  ['servico', null, 'Ópera', 200, 0], ['servico', null, 'Sarau informativo', 150, 0],
];
// Mercenários (p. 238): o preço vem da linha "Mercenário (por cena)" da Tabela 3-4, pelo tipo escrito na descrição.
export const MERCENARIOS = ['Alquimista de Batalha', 'Aprendiz de Guilda', 'Aprendiz de Mago', 'Arauto', 'Arqueiros', 'Besteiro', 'Bando de Aldeões', 'Batedor', 'Bibliotecário Místico', 'Conselheiro', 'Guarda-Costas', 'Herbalista', 'Homem de Armas', 'Irregulares', 'Matador', 'Sombra'];
export const PRECO_MERCENARIO = { 'parceiro-iniciante': 30, 'parceiro-veterano': 150, 'capangas-iniciante': 90, 'capangas-veterano': 300 };

export const PLANO_ITENS = { livro: 'herois', de: 227, ate: 240, nomes: ['#Itens gerais', '#Equipamento de Aventura', 'Ábaco', 'Ampulheta', 'Aparelho de Chá', 'Armação para Mochila', 'Asas do Texugo', 'Astrolábio', 'Bainha Adornada', 'Bússola', 'Cinto de Utilidades', 'Condecoração Militar', 'Dente Falso', '#Tabela 3-4: Itens Gerais', '>Sarau informativo', 'Diagrama Anatômico', 'Espelho Refletor', 'Estetoscópio', 'Estrepes', 'Favor da Pessoa Amada', 'Lampião de Foco', 'Leque', 'Livro de Métodos Anti-Nimb', 'Lupa', 'Mapa', 'Mecanismo de Mola', 'Mochila Discreta', 'Prancheta', 'Sinete', '#Ferramentas', '#Gerais', 'Apito de Caça', 'Baralho Marcado', 'Espelho Cirúrgico', 'Estandarte', 'Estandarte Portátil', 'Molde Pré-Fabricado', '#Instrumentos Musicais', 'Clarim Deheoni', 'Cítara Heptatônica', 'Cornamusa de Doherimm', 'Flauta Sar-Allan', 'Gaita de Foles', 'Lira de Casco de Tartaruga', 'Marionetes', 'Pandeiro das Estradas', 'Tamborete Marcial', 'Trombeta Tapistana', 'Violino Soprano', '#Vestuário', 'Avental de Forja', 'Camisolão', 'Capa com Dragonas', 'Casaca de Apetrechos', 'Chapéu Emplumado', 'Elmo Leve', 'Elmo Pesado', 'Jaqueta de Couro', 'Luva de Falcoaria', 'Luva Magnética', 'Máscara Bucal', 'Máscara Completa', 'Máscara de Baile', 'Máscara de Soldador', 'Monóculo', 'Óculos de Aeronauta', 'Palmar', 'Peruca', 'Rondel', 'Roupão Elegante', 'Rufo', 'Sapatos Confortáveis', 'Sapatos de Salto Alto', 'Veste Acolchoada', '#Esotéricos', 'Compasso Místico', 'Flauta Convocadora', 'Mandala Onírica', 'Varinha Armamentista', '#Alquímicos', '#Preparados', 'Ácido Concentrado', 'Analgésico', 'Estalinho Gury', 'Extrato de Gelo Eterno', 'Extrato de Oxxdon', 'Frasco Abissal', 'Pó de Cinza', 'Pó do Aparecimento', 'Visco Persistente', '#Catalisadores', 'Cristal Reflexivo', 'Essência Fantasmal', 'Noz Saltadora', 'Presa de Hyninn', '#Venenos', 'Bolor Hemorrágico', 'Fumaça Onírica', 'Gás Moroso', 'Seiva Necrótica', '#Aparatos', 'Captador de Luz', 'Comutador', 'Conversor-Alimentador', 'Engenho de Automação', 'Espera para Melhorias', 'Estabilizador', 'Estimulador de Sobrecarga', 'Gatilho de Corda', 'Giroscópio', 'Ligação de Convergência', 'Remontagem de Portabilidade', 'Sequenciador de Ativação', 'Sistema de Refrigeração', 'Supressor de Segurança', 'Transformador Místico', '#Alimentação', '#Pratos Especiais', 'Baga Celeste Cozida', 'Cozido de Pimenta', 'Manjar de Sombras', '#Bebidas', 'Baba de Troll', 'Barba Queimada', 'Cerveja Deheoni', 'Dilínio', 'Grogue Negro', 'Grogue Rubro', 'Hidromel Uivante', 'Licor Feérico', 'Sidra Ahleniense', 'Vinho Pruss', 'Vinho Élfico', '#Animais', 'Arreios Namalkahnianos', 'Armadura de Montaria Leve', '>Eu Bebo Sim', '>Nova Regra: Montarias e Itens Vestidos', 'Armadura de Montaria Pesada', 'Caparazão', 'Estribos', 'Ornamento', '#Serviços', '#Mercenários', ...MERCENARIOS, '#Outros Serviços', 'Banho Quente', 'Bigode Encerado', 'Instrução Marcial', 'Maquiagem Profissional', 'Ópera', 'Sarau Informativo', '#Itens Superiores', '#Novas Melhorias', 'Balístico', 'Brasonado', 'Deslumbrante', 'Farpada', 'Fósforo', 'Guarda', 'Potencializador', '#Tabela 3-5: Novas Melhorias', '>Deslumbrante', 'Pressurizada', 'Prudente', 'Incendiária', 'Injetora', 'Usado', '!Capangas'] };

// Melhorias (Tabela 3-5, p. 240) → para
export const MELHORIAS = [
  ['Balístico', ['armadura', 'escudo']], ['Brasonado', ['ferramenta', 'vestuario']], ['Deslumbrante', ['armadura', 'vestuario']] /* texto: "Só pode ser aplicada em armaduras e vestuários"; a Tabela 3-5 põe em "qualquer das categorias" */,
  ['Farpada', ['arma']], ['Fósforo', ['arma'], { soMunicao: true }], ['Guarda', ['arma']], ['Potencializador', ['esoterico']], ['Pressurizada', ['arma']],
  ['Prudente', ['armadura', 'escudo']], ['Incendiária', ['arma'], { soMunicao: true }], ['Injetora', ['armadura', 'escudo']], ['Usado', ['ferramenta', 'vestuario']],
];

// Capangas e veículos (pp. 240–243)
export const PLANO_VEICULOS = { livro: 'herois', de: 240, ate: 243, nomes: ['#Capangas', '#Veículos', '#Lista de Veículos', 'Barcaça', 'Biga de Guerra', 'Dirigível Goblin', 'Jangada', 'Veleiro'] };
export const VEICULOS = [['Barcaça', 3000], ['Biga de guerra', 250], ['Dirigível goblin', 1200], ['Jangada', 60], ['Veleiro', 10000]];
