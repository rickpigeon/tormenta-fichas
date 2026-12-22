# Equipamento: relatório

Arquivos: `dados/fonte/equipamento.texto.json` (gerado por `dados/fonte/_tmp/equipamento/build.mjs`, texto cortado com `ferramentas/fatiar.mjs`) e `js/dados/mec-equipamento.js` (o bloco `M.armas` é gerado por `_tmp/equipamento/gen-armas.mjs`). Para refazer: `node dados/fonte/_tmp/equipamento/build.mjs && node dados/fonte/_tmp/equipamento/gen-armas.mjs`. Para conferir: `validar.mjs equipamento` dá 0 erros, e `_tmp/equipamento/conferir.mjs` confere ids, preços e efeitos aninhados.

## Contagem

| Livro | armas | armaduras/escudos | itens | melhorias | materiais |
|---|---|---|---|---|---|
| LB (pp. 140–167, couro de dragão p. 312) | 40 | 12 | 125 | 29 | 7 |
| Heróis (pp. 216–243) | 39 | 14 | 154 | 12 | — |
| Ameaças (pp. 392–401) | 16 | 4 | 46 | 2 | 9 |
| Deuses (pp. 48–54) | — | — | 70 | 5 | — |
| Atlas (pp. 254, 278, 464) | — | — | 5 | — | — |
| CdR (pp. 69, 114) | 1 | — | 7 | — | — |

O texto também tem 45 seções de regra (`regrasEquipamento`), 10 habilidades de arma (`habilidadesArma`) e a Tabela 3-1 (`dinheiroInicial`).

A mecânica tem:
- 141 `efeitosItens`, dos quais 41 têm número fixo; os outros só têm notas.
- 48 melhorias e 16 materiais.
- 61 armas com etiquetas e 9 itens que servem de arma.
- Kit inicial, dinheiro por nível, e as Tabelas 3-7 e 3-9.

## Decisões de leitura

- **Nomes, alcance e tipo:** os nomes seguem as tabelas, em caixa de frase. O alcance e o tipo usam as palavras do livro. O crítico é uma string (`"19"`, `"x3"`, `"19/x3"`). Rede e desmontador ficam com `dano: null`. Pistola-punhal e lança de fogo têm `modos`.
- **Munições:** ficam em `itens` com `categoria: 'municao'` e trazem a quantidade do pacote. Os mercenários de Heróis ficam em `itens` com `grupo: 'mercenario'` e preço por cena; o tipo de cada um vem do texto.
- **Habilidades de armas:** o validador lê `habilidades` como lista de `{id, texto}`. Por isso, as palavras das habilidades (ágil, alongada…) foram para `M.armas[id].propriedades`, como fez o Skyfall. Junto delas vão as etiquetas do motor:
  - `somaFor`: funda, arco longo, arco de guerra, balestra;
  - `marcialDuasMaos`: espada bastarda, katana, machado anão, lança de falange, machado de haste;
  - `arremessavel`: armas corpo a corpo que "podem ser arremessadas";
  - `arco`;
  - `recarga`.
- **Pungente, Atroz, Sob Medida e Potencializador:** "fornece +2" foi lido como o total junto com a melhoria pré-requisito. Cada uma soma +1 por cima dela.
- **Material especial:** é uma melhoria (conta no preço da Tabela 3-7). O material é escolhido à parte e tem preço e efeito por categoria (`porCategoria`). Quando o efeito depende do peso da armadura, fica em `armaduraLeve`/`armaduraPesada`; em `armadura` fica só o texto.
- **Ids com sufixo:** a água benta de Deuses (catalisador) virou `agua-benta-deuses`; o veleiro de Heróis, `veleiro-herois`; o bacamarte do CdR, `bacamarte-cdr` (o de Ameaças ficou com o id simples).
- **Outras leituras:**
  - A adaga é ocultável, porque Heróis p. 217 diz isso.
  - A lança de justa é alongada ("funciona como uma lança montada").
  - A espada de coral é um material: cimitarra, +T$ 1.800.
  - Nos itens do CdR, os espaços foram inferidos do peso e marcados com `espacosInferido`.

## Contradições nos livros

- **Heróis, Tabela 3-1:** sob o arco montado aparece "Virotes (20) T$ 1", quando deveriam ser flechas. A bola de ferro ocupa 0,5 espaço na Tabela 3-1 e 1 espaço na Tabela 3-2; usei 1. O gás moroso está impresso com preço "R$ 60".
- **Deslumbrante:** a Tabela 3-5 põe "qualquer categoria", mas o texto diz "armaduras e vestuários"; segui o texto.
- **Balístico:** a tabela põe em armaduras e escudos, mas o texto diz "só escudos"; a mecânica usa só escudo.
- **Prudente:** o texto diz "qualquer armadura", mas a tabela também lista escudo.
- **Bacamarte:** o CdR p. 69 e Ameaças p. 394 trazem regras diferentes; os dois foram mantidos.
- **Outros:**
  - Ameaças lista só 2 melhorias novas.
  - A gema de força (Ameaças) não tem preço.
  - O texto do CdR diz "Elixir de Vida", e a tabela, "Elixir da vida".
  - O traque traz "result ado" no PDF.
  - Os preços de casco e prata parecem estranhos, mas foram conferidos na imagem.

## Ficou só no texto

- **Itens Litúrgicos** (Deuses pp. 55–59): são mágicos e ficam com o agente de itens mágicos.
- **Fora deste domínio ou só como texto de regra:** as inovações (Deuses p. 110, distinções), as bases de Heróis, os grupos de capangas (texto da seção) e os recursos naturais (regra opcional de Ameaças, só a seção). O licor de tinta de kraken (CdR p. 55) é mágico. A espada-calibre (Deuses p. 268) não foi incluída.
- **Consumíveis sem `efeitosItens`:** alquímicos, pratos e bebidas (texto, e CD em `cdFortitude`), aparatos e veículos.
- **Notas no lugar do número:** os efeitos situacionais de vestuário, esotéricos e ferramentas viraram `notas`.

## Pendências para o motor (`js/regras.js`, `js/dados/montar.js`, validador)

1. **Preço de material em armadura:** `valorSuperior` procura `preco.armadura`, que não existe. A Tabela 3-9 separa leve de pesada, então o certo é ler `preco[peso === 'pesada' ? 'armaduraPesada' : 'armaduraLeve']`. Hoje uma armadura de adamante sai sem o preço do material.
2. **Números de armadura por peso:** `montarPossuido` só mescla `porCategoria[catM]`. Para usar esses números, é preciso mesclar também `porCategoria.armaduraLeve` ou `porCategoria.armaduraPesada`.
3. **Acúmulo de `resistContra`:** em `efeitosDeItens`, a chave de acúmulo não inclui `e.contra`. Por isso, enfeite de elmo (medo) e sombreiro (sentidos) não somam entre si.
4. **Des na Defesa em armadura pesada:** o novo `regras.js` não lê `armadura.delicada` (melhoria Delicada) nem `desNaDefesa` (mitral e casco em armadura pesada).
5. **O validador não aceita algumas formas, que ficaram em nota:**
   - `per('param')` (coleção de livros e máscara completa);
   - `penArmadura` (casaco longo, casaca de apetrechos, estandarte portátil, veste acolchoada).
6. **Falta a condição "devoto":** símbolo sagrado, patuá, Inscrito e sandálias ficaram em nota.
7. **Campos que nada lê ainda:**
   - em `M.equipamentoInicial`: `semArmadura: ['arcanista']` e a brunea com proficiência em armadura pesada;
   - nas melhorias: `soMunicao` (Fósforo, Incendiária), `soCorpo` (Guarda), `soTipo` (Farpada) e `reqUm` (Deslumbrante);
   - no material: `combinavel` (prata com outro material).
