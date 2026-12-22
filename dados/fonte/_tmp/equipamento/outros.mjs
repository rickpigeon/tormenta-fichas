// Atlas de Arton e Coração de Rubi: itens não mágicos com preço.

// Atlas p. 464 ("Efeitos em Jogo" das receitas), p. 254 (treckod), p. 278 (fardo de madeira Tollon)
export const PLANOS = [
  { livro: 'atlas', de: 254, ate: 254, nomes: ['Treckod'], fim: 'O dia seguinte ao fim do Sckharal' },
  { livro: 'atlas', de: 278, ate: 278, nomes: ['Extraindo Madeira Tollon'], fim: 'revoltas quanto pela' },
  { livro: 'atlas', de: 464, ate: 464, nomes: ['Efeitos em Jogo', 'Macarrão de Caravana', 'Assado Deheoni', 'Buquê de Thantalla'], fim: 'Macarrão de Caravana' },
  { livro: 'cdr', de: 69, ate: 69, nomes: ['Itens de Salistick', 'Antídoto Universal', 'Bacamarte', 'Elixir de Vida', 'Lançador Alquímico', 'Pomada Protetora', 'Tônico Revigorante'], fim: 'Tabela 3-6: Itens de Salistick' },
  { livro: 'cdr', de: 114, ate: 114, nomes: ['Seiva Rubra', 'Sementes Carmesim'], fim: 'A cidade não tem um sistema monetário' },
];
// [livro, categoria, grupo, nome, preço, espaços, título, extra]
export const ITENS = [
  ['atlas', 'alimentacao', 'prato', 'Macarrão de caravana', 5, 0, 'Macarrão de Caravana'],
  ['atlas', 'alimentacao', 'prato', 'Assado deheoni', 10, 0, 'Assado Deheoni'],
  ['atlas', 'alimentacao', 'prato', 'Buquê de Thantalla', 150, 0, 'Buquê de Thantalla'],
  ['atlas', 'alimentacao', null, 'Treckod', 50, 0.5, 'Treckod', { espacosInferido: true, nota: 'T$ 50 é o valor fora de Sckharshantallas (contrabando).' }],
  ['atlas', 'outro', null, 'Fardo de madeira Tollon', 1500, 2, 'Extraindo Madeira Tollon'],
  ['cdr', 'alquimico', 'preparado', 'Antídoto universal', 15, 0.5, 'Antídoto Universal', { peso: '0,1kg', espacosInferido: true }],
  ['cdr', 'alquimico', 'preparado', 'Elixir da vida', 210, 0.5, 'Elixir de Vida', { peso: '0,5kg', espacosInferido: true }],
  ['cdr', 'aventura', null, 'Lançador alquímico', 540, 2, 'Lançador Alquímico', { peso: '3kg', espacosInferido: true }],
  ['cdr', 'alquimico', 'preparado', 'Pomada protetora', 300, 0.5, 'Pomada Protetora', { peso: '0,2kg', espacosInferido: true }],
  ['cdr', 'alquimico', 'preparado', 'Tônico revigorante', 60, 0.5, 'Tônico Revigorante', { peso: '0,2kg', espacosInferido: true }],
  ['cdr', 'alquimico', 'preparado', 'Seiva Rubra', null, 0.5, 'Seiva Rubra', { espacosInferido: true, nota: 'Só por escambo no mercado de Ahar’kadhan (Diplomacia ou Enganação CD 30).' }],
  ['cdr', 'alquimico', 'preparado', 'Sementes Carmesim', null, 0.5, 'Sementes Carmesim', { espacosInferido: true, nota: 'Só por escambo no mercado de Ahar’kadhan (Diplomacia ou Enganação CD 30).' }],
];
// Bacamarte de Salistick (CdR p. 69): regra diferente do bacamarte de Ameaças de Arton
export const ARMAS = [['cdr', 'Bacamarte', 'bacamarte-cdr', 'fogo', 'distancia', 'duas', 300, '4d6', null, 'Especial', 'Impacto', 2, [], { peso: '5kg', espacosInferido: true }]];
