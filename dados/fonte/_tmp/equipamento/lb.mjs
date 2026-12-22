// Livro Básico (Tormenta20 JdA v1.3), Cap. 3 Equipamento, pp. 140–167 (+ couro de dragão, p. 312).
// Tabelas conferidas nas páginas renderizadas (144, 145, 153, 156, 157, 165, 167).

// [nome, categoria, proposito, empunhadura, preço, dano, crítico, alcance, tipo, espaços, habilidades]
export const ARMAS = [
  ['Adaga', 'simples', 'corpo', 'leve', 2, '1d4', '19', 'Curto', 'Perfuração', 1, ['arremesso']],
  ['Espada curta', 'simples', 'corpo', 'leve', 10, '1d6', '19', null, 'Perfuração', 1, []],
  ['Foice', 'simples', 'corpo', 'leve', 4, '1d6', 'x3', null, 'Corte', 1, []],
  ['Clava', 'simples', 'corpo', 'uma', 0, '1d6', 'x2', null, 'Impacto', 1, []],
  ['Lança', 'simples', 'corpo', 'uma', 2, '1d6', 'x2', 'Curto', 'Perfuração', 1, ['arremesso']],
  ['Maça', 'simples', 'corpo', 'uma', 12, '1d8', 'x2', null, 'Impacto', 1, []],
  ['Bordão', 'simples', 'corpo', 'duas', 0, '1d6/1d6', 'x2', null, 'Impacto', 2, ['dupla']],
  ['Pique', 'simples', 'corpo', 'duas', 2, '1d8', 'x2', null, 'Perfuração', 2, ['alongada']],
  ['Tacape', 'simples', 'corpo', 'duas', 0, '1d10', 'x2', null, 'Impacto', 2, []],
  ['Azagaia', 'simples', 'distancia', 'uma', 1, '1d6', 'x2', 'Médio', 'Perfuração', 1, ['arremesso']],
  ['Besta leve', 'simples', 'distancia', 'uma', 35, '1d8', '19', 'Médio', 'Perfuração', 1, []],
  ['Funda', 'simples', 'distancia', 'uma', 0, '1d4', 'x2', 'Médio', 'Impacto', 1, []],
  ['Arco curto', 'simples', 'distancia', 'duas', 30, '1d6', 'x3', 'Médio', 'Perfuração', 2, []],
  ['Machadinha', 'marcial', 'corpo', 'leve', 6, '1d6', 'x3', 'Curto', 'Corte', 1, ['arremesso']],
  ['Cimitarra', 'marcial', 'corpo', 'uma', 15, '1d6', '18', null, 'Corte', 1, ['agil']],
  ['Espada longa', 'marcial', 'corpo', 'uma', 15, '1d8', '19', null, 'Corte', 1, []],
  ['Florete', 'marcial', 'corpo', 'uma', 20, '1d6', '18', null, 'Perfuração', 1, ['agil']],
  ['Machado de batalha', 'marcial', 'corpo', 'uma', 10, '1d8', 'x3', null, 'Corte', 1, []],
  ['Mangual', 'marcial', 'corpo', 'uma', 8, '1d8', 'x2', null, 'Impacto', 1, ['versatil']],
  ['Martelo de guerra', 'marcial', 'corpo', 'uma', 12, '1d8', 'x3', null, 'Impacto', 1, []],
  ['Picareta', 'marcial', 'corpo', 'uma', 8, '1d6', 'x4', null, 'Perfuração', 1, []],
  ['Tridente', 'marcial', 'corpo', 'uma', 15, '1d8', 'x2', 'Curto', 'Perfuração', 1, ['versatil', 'arremesso']],
  ['Alabarda', 'marcial', 'corpo', 'duas', 10, '1d10', 'x3', null, 'Corte/perfuração', 2, ['alongada']],
  ['Alfange', 'marcial', 'corpo', 'duas', 75, '2d4', '18', null, 'Corte', 2, []],
  ['Gadanho', 'marcial', 'corpo', 'duas', 18, '2d4', 'x4', null, 'Corte', 2, []],
  ['Lança montada', 'marcial', 'corpo', 'duas', 10, '1d8', 'x3', null, 'Perfuração', 2, ['alongada']],
  ['Machado de guerra', 'marcial', 'corpo', 'duas', 20, '1d12', 'x3', null, 'Corte', 2, []],
  ['Marreta', 'marcial', 'corpo', 'duas', 20, '3d4', 'x2', null, 'Impacto', 2, []],
  ['Montante', 'marcial', 'corpo', 'duas', 50, '2d6', '19', null, 'Corte', 2, []],
  ['Arco longo', 'marcial', 'distancia', 'duas', 100, '1d8', 'x3', 'Médio', 'Perfuração', 2, []],
  ['Besta pesada', 'marcial', 'distancia', 'duas', 50, '1d12', '19', 'Médio', 'Perfuração', 2, []],
  ['Chicote', 'exotica', 'corpo', 'uma', 2, '1d3', 'x2', null, 'Corte', 1, ['agil', 'versatil']],
  ['Espada bastarda', 'exotica', 'corpo', 'uma', 35, '1d10/1d12', '19', null, 'Corte', 1, ['adaptavel']],
  ['Katana', 'exotica', 'corpo', 'uma', 100, '1d8/1d10', '19', null, 'Corte', 1, ['adaptavel', 'agil']],
  ['Machado anão', 'exotica', 'corpo', 'uma', 30, '1d10', 'x3', null, 'Corte', 1, []],
  ['Corrente de espinhos', 'exotica', 'corpo', 'duas', 25, '2d4/2d4', '19', null, 'Corte', 2, ['agil', 'dupla', 'versatil']],
  ['Machado táurico', 'exotica', 'corpo', 'duas', 50, '2d8', 'x3', null, 'Corte', 2, ['desbalanceada']],
  ['Rede', 'exotica', 'distancia', 'uma', 20, null, null, 'Curto', null, 1, []],
  ['Pistola', 'fogo', 'distancia', 'leve', 250, '2d6', '19/x3', 'Curto', 'Perfuração', 1, []],
  ['Mosquete', 'fogo', 'distancia', 'duas', 500, '2d8', '19/x3', 'Médio', 'Perfuração', 2, []],
];
export const PAG_ARMA = { tabela: 144, desc: 146 };
export const PLANO_ARMAS = { livro: 'lb', de: 146, ate: 151, nomes: ['Adaga', 'Alabarda', 'Alfange', 'Arco Curto', 'Arco Longo', 'Azagaia', 'Besta Leve', 'Besta Pesada', 'Bordão', 'Chicote', 'Cimitarra', 'Clava', 'Corrente de Espinhos', 'Espada Bastarda', 'Espada Curta', 'Espada Longa', 'Florete', 'Foice', 'Funda', 'Gadanho', 'Katana', 'Lança', 'Lança Montada', 'Maça', 'Machadinha', 'Machado Anão', 'Machado de Batalha', 'Machado de Guerra', 'Machado Táurico', 'Mangual', 'Marreta', 'Martelo de Guerra', 'Montante', 'Mosquete', 'Picareta', 'Pique', 'Pistola', 'Rede', 'Tacape', 'Tridente', '#Munições', 'Balas', 'Flechas', 'Pedras', 'Virotes'] };

// [nome, categoria, preço, defesa, penalidade, espaços]
export const ARMADURAS = [
  ['Armadura acolchoada', 'leve', 5, 1, 0, 2], ['Armadura de couro', 'leve', 20, 2, 0, 2], ['Couro batido', 'leve', 35, 3, -1, 2],
  ['Gibão de peles', 'leve', 25, 4, -3, 2], ['Couraça', 'leve', 500, 5, -4, 2], ['Brunea', 'pesada', 50, 5, -2, 5],
  ['Cota de malha', 'pesada', 150, 6, -2, 5], ['Loriga segmentada', 'pesada', 250, 7, -3, 5], ['Meia armadura', 'pesada', 600, 8, -4, 5],
  ['Armadura completa', 'pesada', 3000, 10, -5, 5], ['Escudo leve', 'escudo', 5, 1, -1, 1], ['Escudo pesado', 'escudo', 15, 2, -2, 2],
];
export const PLANO_ARMADURAS = { livro: 'lb', de: 154, ate: 154, nomes: ['Armadura Acolchoada', 'Armadura Completa', 'Armadura de Couro', 'Brunea', 'Cota de Malha', 'Couraça', 'Couro Batido', 'Escudo Leve', 'Escudo Pesado', 'Gibão de Peles', 'Loriga Segmentada', 'Meia Armadura'] };

// Itens gerais (Tabela 3-6, pp. 156–157): [categoria, grupo, nome, preço, espaços, título na descrição?, extra?]
export const ITENS = [
  ['aventura', null, 'Água benta', 10, 0.5], ['aventura', null, 'Algemas', 15, 1], ['aventura', null, 'Arpéu', 5, 1],
  ['aventura', null, 'Bandoleira de poções', 20, 1], ['aventura', null, 'Barraca', 10, 1], ['aventura', null, 'Corda', 1, 1],
  ['aventura', null, 'Espelho', 10, 1], ['aventura', null, 'Lampião', 7, 1], ['aventura', null, 'Mochila', 2, 0],
  ['aventura', null, 'Mochila de aventureiro', 50, 0], ['aventura', null, 'Óleo', 0.1, 0.5], ['aventura', null, 'Organizador de pergaminhos', 25, 1],
  ['aventura', null, 'Pé de cabra', 2, 1], ['aventura', null, 'Saco de dormir', 1, 1], ['aventura', null, 'Símbolo sagrado', 5, 1],
  ['aventura', null, 'Tocha', 0.1, 1], ['aventura', null, 'Vara de madeira (3m)', 0.2, 1, 'Vara de Madeira'],
  ['ferramenta', 'instrumento', 'Alaúde élfico', 300, 1], ['ferramenta', null, 'Coleção de livros', 75, 1], ['ferramenta', null, 'Equipamento de viagem', 10, 1],
  ['ferramenta', null, 'Estojo de disfarces', 50, 1], ['ferramenta', 'instrumento', 'Flauta mística', 150, 1], ['ferramenta', null, 'Gazua', 5, 1],
  ['ferramenta', null, 'Instrumentos de ofício', 30, 1, 'Instrumentos de <Ofício>'], ['ferramenta', 'instrumento', 'Instrumento musical', 35, 1],
  ['ferramenta', null, 'Luneta', 100, 1], ['ferramenta', null, 'Maleta de medicamentos', 50, 1], ['ferramenta', null, 'Sela', 20, 1],
  ['ferramenta', 'instrumento', 'Tambor das profundezas', 80, 1],
  ['vestuario', null, 'Andrajos de aldeão', 1, 1], ['vestuario', null, 'Bandana', 5, 1], ['vestuario', null, 'Botas reforçadas', 20, 1],
  ['vestuario', null, 'Camisa bufante', 25, 1], ['vestuario', null, 'Capa esvoaçante', 25, 1], ['vestuario', null, 'Capa pesada', 15, 1],
  ['vestuario', null, 'Casaco longo', 20, 1], ['vestuario', null, 'Chapéu arcano', 50, 1], ['vestuario', null, 'Enfeite de elmo', 15, 1],
  ['vestuario', null, 'Farrapos de ermitão', 1, 1], ['vestuario', null, 'Gorro de ervas', 75, 1], ['vestuario', null, 'Luva de pelica', 5, 1],
  ['vestuario', null, 'Manopla', 10, 1], ['vestuario', null, 'Manto camuflado', 12, 1], ['vestuario', null, 'Manto eclesiástico', 20, 1],
  ['vestuario', null, 'Robe místico', 50, 1], ['vestuario', null, 'Sapatos de camurça', 8, 1], ['vestuario', null, 'Tabardo', 10, 1],
  ['vestuario', null, 'Traje da corte', 100, 1], ['vestuario', null, 'Traje de viajante', 10, 0], ['vestuario', null, 'Veste de seda', 25, 1],
  ['esoterico', null, 'Bolsa de pó', 300, 1], ['esoterico', null, 'Cajado arcano', 1000, 2], ['esoterico', null, 'Cetro elemental', 750, 1],
  ['esoterico', null, 'Costela de lich', 300, 1], ['esoterico', null, 'Dedo de ente', 200, 1], ['esoterico', null, 'Luva de ferro', 150, 1],
  ['esoterico', null, 'Medalhão de prata', 750, 1], ['esoterico', null, 'Orbe cristalino', 750, 1], ['esoterico', null, 'Tomo hermético', 1500, 1],
  ['esoterico', null, 'Varinha arcana', 100, 1],
  ['alquimico', 'preparado', 'Ácido', 10, 0.5], ['alquimico', 'preparado', 'Bálsamo restaurador', 10, 0.5], ['alquimico', 'preparado', 'Bomba', 50, 0.5],
  ['alquimico', 'preparado', 'Cosmético', 30, 0.5], ['alquimico', 'preparado', 'Elixir do amor', 100, 0.5], ['alquimico', 'preparado', 'Essência de mana', 50, 0.5],
  ['alquimico', 'preparado', 'Fogo alquímico', 10, 0.5], ['alquimico', 'preparado', 'Pó do desaparecimento', 100, 0.5],
  ['alquimico', 'catalisador', 'Baga-de-fogo', 30, 0.5], ['alquimico', 'catalisador', 'Dente-de-dragão', 45, 0.5], ['alquimico', 'catalisador', 'Essência abissal', 150, 0.5],
  ['alquimico', 'catalisador', 'Líquen lilás', 30, 0.5], ['alquimico', 'catalisador', 'Musgo púrpura', 45, 0.5], ['alquimico', 'catalisador', 'Ossos de monstro', 45, 0.5],
  ['alquimico', 'catalisador', 'Pó de cristal', 30, 0.5], ['alquimico', 'catalisador', 'Pó de giz', 30, 0.5], ['alquimico', 'catalisador', 'Ramo verdejante', 45, 0.5],
  ['alquimico', 'catalisador', 'Saco de sal', 45, 0.5], ['alquimico', 'catalisador', 'Seixo de âmbar', 30, 0.5], ['alquimico', 'catalisador', 'Terra de cemitério', 30, 0.5],
  ['alquimico', 'veneno', 'Beladona', 1500, 0.5], ['alquimico', 'veneno', 'Bruma sonolenta', 150, 0.5], ['alquimico', 'veneno', 'Cicuta', 60, 0.5],
  ['alquimico', 'veneno', 'Essência de sombra', 100, 0.5], ['alquimico', 'veneno', 'Névoa tóxica', 30, 0.5], ['alquimico', 'veneno', 'Peçonha comum', 15, 0.5],
  ['alquimico', 'veneno', 'Peçonha concentrada', 90, 0.5], ['alquimico', 'veneno', 'Peçonha potente', 600, 0.5], ['alquimico', 'veneno', 'Pó de lich', 3000, 0.5],
  ['alquimico', 'veneno', 'Riso de Nimb', 150, 0.5],
  ['alimentacao', 'prato', 'Batata valkariana', 2, 0.5], ['alimentacao', 'prato', 'Gorad quente', 18, 0.5], ['alimentacao', 'prato', 'Macarrão de Yuvalin', 6, 0.5],
  ['alimentacao', 'prato', 'Prato do aventureiro', 1, 0.5], ['alimentacao', null, 'Ração de viagem', 0.5, 0.5, 'Ração de Viagem', { unidade: 'por dia' }],
  ['alimentacao', null, 'Refeição comum', 0.3, 0.5], ['alimentacao', 'prato', 'Sopa de peixe', 1, 0.5],
  ['animal', null, 'Alforje', 30, 0], ['animal', null, 'Cão de caça', 150, 0], ['animal', null, 'Cavalo', 75, 0], ['animal', null, 'Cavalo de guerra', 400, 0, 'Cavalo'],
  ['animal', null, 'Estábulo', 0.1, 0, 'Estábulo', { unidade: 'por dia' }], ['animal', null, 'Pônei', 5, 0], ['animal', null, 'Pônei de guerra', 30, 0, 'Pônei'], ['animal', null, 'Trobo', 60, 0],
  ['veiculo', null, 'Balão goblin', 200, 0], ['veiculo', null, 'Carroça', 150, 0], ['veiculo', null, 'Carruagem', 500, 0], ['veiculo', null, 'Canoa', 70, 0], ['veiculo', null, 'Veleiro', 10000, 0],
  ['servico', 'hospedagem', 'Estadia comum', 0.5, 0, 'Comum', { unidade: 'por noite' }], ['servico', 'hospedagem', 'Estadia confortável', 4, 0, 'Confortável', { unidade: 'por noite' }],
  ['servico', 'hospedagem', 'Estadia luxuosa', 20, 0, 'Luxuosa', { unidade: 'por noite' }],
  ['servico', null, 'Condução terrestre', 0.5, 0, 'Condução', { unidade: 'por km' }], ['servico', null, 'Condução marítima', 0.1, 0, 'Condução', { unidade: 'por km' }],
  ['servico', null, 'Condução aérea', 10, 0, 'Condução', { unidade: 'por km' }], ['servico', null, 'Curandeiro', 5, 0],
  ['servico', null, 'Magia de 1º círculo', 10, 0, 'Magias'], ['servico', null, 'Magia de 2º círculo', 90, 0, 'Magias'], ['servico', null, 'Magia de 3º círculo', 360, 0, 'Magias'],
  ['servico', null, 'Mensageiro', 0.5, 0, 'Mensageiro', { unidade: 'por km' }],
  // munições (Tabela 3-4, p. 151)
  ['municao', null, 'Balas', 20, 1, 'Balas', { quantidade: 20, pagina: 151 }], ['municao', null, 'Flechas', 1, 1, 'Flechas', { quantidade: 20, pagina: 151 }],
  ['municao', null, 'Pedras', 0.5, 1, 'Pedras', { quantidade: 20, pagina: 151 }], ['municao', null, 'Virotes', 2, 1, 'Virotes', { quantidade: 20, pagina: 151 }],
];
export const PLANO_ITENS = { livro: 'lb', de: 155, ate: 163, nomes: ['#Itens gerais', '#Equipamento de aventura', 'Água Benta', 'Algemas', 'Arpéu', 'Bandoleira de Poções', 'Barraca', 'Corda', 'Espelho', 'Lampião', 'Mochila', 'Mochila de Aventureiro', 'Óleo', 'Organizador de Pergaminhos', 'Pé de Cabra', 'Saco de Dormir', '#Tabela 3-6: Itens Gerais', '>Mensageiro', 'Símbolo Sagrado', 'Tocha', 'Vara de Madeira', '#Instrumentos Musicais', '#Ferramentas', 'Alaúde Élfico', 'Coleção de Livros', 'Equipamento de Viagem', 'Estojo de Disfarces', 'Flauta Mística', 'Gazua', 'Instrumentos de <Ofício>', 'Instrumento Musical', 'Luneta', 'Maleta de Medicamentos', 'Sela', 'Tambor das Profundezas', '#Vestuário', 'Andrajos de Aldeão', 'Bandana', 'Botas Reforçadas', 'Camisa Bufante', 'Capa Esvoaçante', 'Capa Pesada', 'Casaco Longo', 'Chapéu Arcano', 'Enfeite de Elmo', 'Farrapos de Ermitão', 'Gorro de Ervas', 'Luva de Pelica', 'Manopla', 'Manto Camuflado', 'Manto Eclesiástico', 'Robe Místico', 'Sapatos de Camurça', 'Tabardo', 'Traje da Corte', 'Traje de Viajante', 'Veste de Seda', '#Esotéricos', 'Bolsa de Pó', 'Cajado Arcano', 'Cetro Elemental', 'Costela de Lich', 'Dedo de Ente', 'Luva de Ferro', 'Medalhão de Prata', 'Orbe Cristalino', 'Tomo Hermético', 'Varinha Arcana', '#Alquímicos', '#Preparados', 'Ácido', 'Bálsamo Restaurador', 'Bomba', 'Cosmético', 'Elixir do Amor', 'Essência de Mana', 'Fogo Alquímico', 'Pó do Desaparecimento', '#Catalisadores', 'Baga-de-Fogo', 'Dente-de-Dragão', 'Essência Abissal', 'Líquen Lilás', 'Musgo Púrpura', 'Ossos de Monstro', 'Pó de Cristal', 'Pó de Giz', 'Ramo Verdejante', 'Saco de Sal', 'Seixo de Âmbar', 'Terra de Cemitério', '#Venenos', 'Beladona', 'Bruma Sonolenta', 'Cicuta', '#Regras de Venenos', 'Essência de Sombra', 'Névoa Tóxica', 'Peçonha Comum', '#Pratos Especiais', 'Peçonha Concentrada', 'Peçonha Potente', 'Pó de Lich', 'Riso de Nimb', '#Alimentação', 'Batata Valkariana', 'Gorad Quente', 'Macarrão de Yuvalin', 'Prato do Aventureiro', 'Ração de Viagem', 'Refeição Comum', 'Sopa de Peixe', '#Animais', 'Alforje', 'Cão de Caça', 'Cavalo', 'Estábulo', 'Pônei', 'Trobo', '#Veículos', 'Balão Goblin', 'Carroça', 'Carruagem', 'Canoa', 'Veleiro', '#Serviços', '#Hospedagem', 'Comum', 'Confortável', 'Luxuosa', '#Outros Serviços', 'Condução', 'Curandeiro', 'Mensageiro', 'Magias'] };

// Melhorias (Tabela 3-8, p. 165; descrições pp. 164–166): nome → para
const TODAS = ['arma', 'armadura', 'escudo', 'esoterico', 'ferramenta', 'vestuario'];
export const MELHORIAS = [
  ['Ajustada', ['armadura', 'escudo']], ['Aprimorado', ['ferramenta', 'vestuario']], ['Atroz', ['arma']], ['Banhado a ouro', TODAS],
  ['Canalizador', ['esoterico']], ['Certeira', ['arma']], ['Cravejado de gemas', TODAS], ['Cruel', ['arma']], ['Delicada', ['armadura']],
  ['Discreto', TODAS], ['Energético', ['esoterico']], ['Equilibrada', ['arma']], ['Espinhosa (armadura)', ['armadura']], ['Espinhoso (escudo)', ['escudo']],
  ['Harmonizada (arma)', ['arma']], ['Harmonizado (esotérico)', ['esoterico']], ['Injeção alquímica', ['arma']], ['Macabro', TODAS], ['Maciça', ['arma']],
  ['Material especial', ['arma', 'armadura', 'escudo', 'esoterico']], ['Mira telescópica', ['arma']], ['Poderoso', ['esoterico']], ['Polida', ['armadura', 'escudo']],
  ['Precisa', ['arma']], ['Pungente', ['arma']], ['Reforçada', ['armadura', 'escudo']], ['Selada', ['armadura']], ['Sob medida', ['armadura', 'escudo']], ['Vigilante', ['esoterico']],
];
export const PLANO_SUPERIORES = { livro: 'lb', de: 164, ate: 167, nomes: ['#Itens Superiores', '#Melhorias', 'Ajustada', 'Aprimorado', 'Atroz', 'Banhado a Ouro', 'Canalizador', 'Certeira', 'Cravejado de Gemas', 'Cruel', 'Delicada', 'Discreto', 'Energético', 'Equilibrada', 'Espinhosa (Armadura)', 'Espinhoso (Escudo)', 'Harmonizada (Arma)', 'Harmonizado (Esotérico)', 'Injeção Alquímica', 'Macabro', 'Maciça', 'Material Especial', '#Tabela 3-8: Melhorias', '>Macabro', 'Mira Telescópica', 'Poderoso', 'Polida', 'Precisa', 'Pungente', 'Reforçada', 'Selada', 'Sob Medida', 'Vigilante', '#Materiais Especiais', 'Aço-Rubi', 'Adamante', 'Gelo eterno', 'Madeira Tollon', 'Matéria Vermelha', 'Mitral', '#Tabela 3-9: Preço Adicional de Materiais Especiais'] };

// Materiais (Tabela 3-9, p. 167): preço adicional por tipo de item (null = não pode)
export const MATERIAIS = [
  ['Aço-rubi', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 6000, armaduraLeve: 3000, armaduraPesada: 6000, escudo: 3000, esoterico: 6000 }],
  ['Adamante', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 3000, armaduraLeve: 6000, armaduraPesada: 18000, escudo: 6000, esoterico: 3000 }],
  ['Gelo eterno', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 600, armaduraLeve: 1500, armaduraPesada: 3000, escudo: 1500, esoterico: 3000 }],
  ['Madeira Tollon', ['arma', 'escudo', 'esoterico'], { arma: 1500, armaduraLeve: null, armaduraPesada: null, escudo: 1500, esoterico: 1500 }],
  ['Matéria vermelha', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 1500, armaduraLeve: 6000, armaduraPesada: 18000, escudo: 6000, esoterico: 3000 }],
  ['Mitral', ['arma', 'armadura', 'escudo', 'esoterico'], { arma: 1500, armaduraLeve: 1500, armaduraPesada: 12000, escudo: 1500, esoterico: 3000 }],
];

// Regras (texto), recortadas por título. [id, nome, plano]
export const PLANOS_REGRAS = [
  { livro: 'lb', de: 140, ate: 140, nomes: ['Equipamento Inicial', 'Personagens de Alto Nível', 'Riqueza & Moedas', 'Troca & comércio'] },
  { livro: 'lb', de: 141, ate: 141, nomes: ['Usando & Carregando', 'Limites de Uso', 'Limites de Carga', 'Carga: Bastidores'] },
  { livro: 'lb', de: 142, ate: 143, nomes: ['Armas', 'Habilidades de Armas', '*Adaptável', '*Ágil', '*Alongada', '*Desbalanceada', '*Dupla', '*Versátil', 'Ataques Desarmados & Armas Naturais', 'Passos de Dano'] },
  { livro: 'lb', de: 147, ate: 147, nomes: ['Armas Improvisadas'], fim: 'ágil, dupla e versátil' },
  { livro: 'lb', de: 152, ate: 154, nomes: ['Armaduras & Escudos'], fim: 'Descrição das Armaduras e Escudos' },
  { livro: 'lb', de: 167, ate: 167, nomes: ['Fabricando Itens Superiores'], fim: 'Arma. Aumenta sua margem' },
];
