# Distinções: relatório

Arquivos: `dados/fonte/distincoes.texto.json` (texto literal) e `js/dados/mec-distincoes.js` (mecânica).
Rascunhos e scripts em `dados/fonte/_tmp/distincoes/` (`1-fatiar.mjs` → `2-montar.mjs`, correções em `correcoes.mjs`).
`node ferramentas/validar.mjs distincoes`: 0 erros, 1 aviso (o de sempre: `regrasDistincoes` é objeto, não lista).

## Contagens

| Livro | Distinções | Poderes | Quadros | Páginas |
|---|---|---|---|---|
| Heróis de Arton | 36 | 191 | 21 | 106–213 |
| Deuses de Arton | 23 | 115 | 12 | 70–141 |
| **Total** | **59** | **306** | **33** | |

- Regras gerais (`regrasDistincoes`): Heróis pp. 104–105, 12 seções literais e um `resumo` para o motor (`nivelMinimo: 5`, `escolhidoComoPoderGeral`, `trocaPoderDeClasse` pela regra de poderes gerais da LB p. 124, `contaSoPoderesDaPropria`, `repetidoContaSeparado`, mentor veterano com 3 poderes…). Deuses pp. 68–69 repete o mesmo texto e fica só como `reimpressao`.
- Mecânica: 59 distinções, 365 resumos (59 marcas + 306 poderes), 85 efeitos.
- A homebrew "Caixa de Sucata de Rukir" ficou de fora.

## Como li o texto

- Campos além do ESQUEMA: `sabor` (o 1º parágrafo, de ambientação, fica fora do `texto` de regra; na marca, só quando ela tem mais de um parágrafo), `admissaoPagina`, `quadros[] {nome, pagina, texto}` e, nos poderes, as marcas do livro: `entrada` (poder de entrada; só o Heróis usa), `magico` (ícone de habilidade mágica, 38 poderes), `tormenta` (5, todos do Algoz), `aprimoramento` (Magia Traiçoeira). Quando o ícone está numa opção de lista e não no poder inteiro, ele vai para `opcoesMagicas` (Exegeta / Círculo Externo; quadro Implantes da Cobaia).
- `preRequisito` é a frase "Pré-requisito(s):" sem o rótulo e sem o ponto final. Os pré-requisitos de cada opção ficam no texto: Exegeta / Círculo Interno tem `preRequisito: null` (no livro cada conceito exige um do Círculo Externo). Em Engenhoqueiro / Aprimorar Bugiganga e Exegeta / Círculo Externo o livro põe a lista de opções depois da linha do pré-requisito; ela continua no `texto`.
- Quadros que mudam a ficha entram em `quadros` da distinção (Pontos de Insanidade, Implantes, Mutagênicos, Código da Norma, Código da Paz, Cabriolas de Bobo, Inovações etc.). Quando um quadro partia um parágrafo da admissão ou do conceito, o trecho voltou ao lugar certo.
- Limpeza do texto bruto: 53 legendas de ilustração tiradas, capitulares e hifens perdidos refeitos ("Prérequisito", "DragãoReal", "TannaToh"…), parágrafos partidos por coluna ou página juntados de novo, o "e" solto do ícone mágico tirado. O conceito do Armadilheiro foi remontado à mão; um script confere que nenhuma palavra nova entrou.
- `preRequisitos` (classes/raças/deuses/outros) é o resumo estruturado que vem do gerador antigo (`data12.json`). As páginas dos rótulos de classe foram conferidas no texto das classes e 8 foram corrigidas (ex.: Engenhoqueiro p. 68 → 69, Orar 82 → 83). Povos que não são raça jogável (duyshidakk) e devoções "nenhum/qualquer" vão para `outros`. `racas` pode ter exceção em `outros`: o Improvisador de Lena aceita quem cresceu numa cultura humana.

## Contradições e erros do livro (mantidos como estão)

- Taumaturgista / Amigo de Outro Mundo: o pré-requisito cita "Servo Divino", mas a marca se chama Auxiliar Divino.
- Sombra de Tenebra / Clone Sombrio: o pré-requisito cita "Miragem das Sombras"; o poder se chama Miragem de Sombras.
- Professor de Magia / Demonstrações Práticas: sem pré-requisito no livro.
- Capitão do Conclave Pirata: o minotauro aparece como Sidius, Sirius e Sidrius.
- Erros de digitação mantidos: "Azkath", "nesa", "alvosa", "alance", "Goblnoide", "empuhando", "pode pode", "pégaso e ou".

## Mecânica: o que ficou só no texto

- Só viraram efeito os números fixos (perícias, Defesa, resistências, RD, imunidades, sentidos, proficiências, troca de atributo de perícia, atributo). Os bônus que crescem com o número de poderes da distinção entram pelo valor-base e levam o comentário `// cresce`; o motor ainda não conta os poderes da distinção.
- "Soma Sab na Defesa" (Sentidos do Tigre, Cavaleiro Rústico) não tem tipo de efeito na lista e ficou só no resumo; no Sentidos do Tigre, a soma em Reflexos virou efeito.
- Bônus que dependem de item ou de situação levam `// conferir`: Mosqueteiro (só com o equipamento real), Herói Henshin (só com o traje), Pistoleiro (+2 só em armas de fogo leves e de uma mão), Forjador (dano só com armas que fabricou), Professor (o +2 vale também para os aliados), Senador / Um Minotauro de Bem (Nobreza conta ou não como perícia de Car).
- As magias aprendidas só viraram efeito `magia` quando o texto dá o atributo-chave (Sorriso da Fortuna com Car, Criar Ilusão com Int). As outras ficaram só no resumo.
- Escolhas (dragão-real do Dracomante, estilo do Guerreiro Mágico, técnicas, poses, cabriolas, conceitos do Akzath, implantes) ficaram todas no resumo.
