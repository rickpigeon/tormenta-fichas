# Domínio `opcionais`: relatório

Arquivos: `dados/fonte/opcionais.texto.json` (gerado por `dados/fonte/_tmp/opcionais/construir.mjs`, que recorta com `ferramentas/fatiar.mjs` e com o texto bruto da skill) e `js/dados/mec-opcionais.js`. `node ferramentas/validar.mjs opcionais`: **0 erros**, 2 avisos esperados (`regrasPericias` e `regrasCondicoes` são objetos, não listas).

## Contagens

| Coleção | Total | Livro e páginas |
|---|---|---|
| pericias | 29 | LB pp. 115–123, com todos os usos em negrito |
| regrasPericias (objeto) | — | LB p. 114 (seções, fórmula, bônus +2/+4/+6), p. 119 (Perícias de Resistência), p. 17 (Inteligência), p. 35 (Tabela 1-4 com XP) |
| condicoes | 35 | LB pp. 394–395, com o tipo separado em `tipo` |
| regrasCondicoes (objeto) | — | LB p. 394 |
| regrasOpcionais | 33 | Heróis 21 (pp. 280–314), LB 5 (pp. 108, 262, 277, 278), Deuses 4 (pp. 11, 64), Ameaças 3 (pp. 39, 354, 416) |
| metodosAtributos | 8 | LB 2 (pontos e rolagem, com a Tabela 1-1, p. 17); Heróis 6 (pp. 280–281) |
| complicacoes | 54 | Heróis pp. 282–287: 32 gerais e 22 de classe; a Tabela 4-1 fica no texto de `complicacoes` |
| complicacoesIdade | 19 | Heróis pp. 290–291 |
| faixasEtarias | 7 | Heróis pp. 288–290, com o texto e a linha da Tabela 4-2 |
| objetivosHeroicos | 7 | Heróis pp. 292–293, com benefício, penalidade e conclusão |
| papeis | 9 | Heróis pp. 294–295 |

Combate avançado, culinária avançada, exploração de masmorras e domínios ficam só com a introdução e a lista de seções com página (`secoes`). Não mudam a ficha.

## Mecânica (`T20.mec`)

- **`complicacoes`** (73): as 54 complicações mais as 19 de idade, estas com `idade: true`. Cada uma tem `resumo`.
  - `efeitos` só onde muda número fixo da ficha: perícia, `pvNivel`, `pmNivel`, `defesa`, `resist`, `resistContra`, `desloc` e `vestidos`.
  - Campos que o motor precisa tratar à parte:

    | Campo | Complicação | O que fazer |
    |---|---|---|
    | `periciasMenos: 2` | Inculto | só nas perícias de escolha |
    | `deslocamentoMetade` | Vagaroso | aplicar a condição lento, LB p. 395 |
    | `semArmadura` | De Peito Aberto | — |
    | `itemObrigatorio` | Totem Gigante | 10 espaços e penalidade de armadura –5 |
    | `semHabilidade` | Trabalhador Ocupado, Filantropo | remover `prototipo` ou `espolio` |
    | `semMeioNivelNaoTreinadas` | Turrão | — |
    | `semPoderesConcedidos`, `naoContaComoDevoto`, `impedeDevocao` | Crise de Fé | — |
    | `proibidoDevotoDe: 'nimb'` | Cria de Nimb | — |
    | `memorizarMenosPorCirculo` | Mente Cansada | — |
    | `maoUnica` | Maneta | — |
  - Fracote aplica a condição fraco de forma permanente: –2 nas 11 perícias de For, Des e Con. A parte "testes de atributo" fica só no resumo.
- **`faixasEtarias`**: só campos numéricos, sem `efeitos`, para não aplicar em dobro.
  - Campos: `atributos`, `pm`, `defesa`, `resist`, `tamanho` (relativo à raça, –1 = uma categoria menor; sem efeito se a raça já for Minúscula), `niveisExtras` (acima do nível do grupo), `complicacoesIdade`, `poderGeral`, `semOrigem`, `origemParcial`, `bloqueiaAumentoFisico` (proíbe Aumento de Atributo em For, Des e Con) e `opcional` (adulto).
  - O motor deve tratar Protegido dos Deuses (+2 Defesa, +5 resistência) e Ímpeto Juvenil (+3 PM fixos) como bônus permanentes da ficha.
- **`longevidade`**: `inicios(racaId)` dá a idade em que cada faixa começa; `faixaDaIdade(idade, racaId)` dá a faixa.
  - ×2 a partir de adulto: anao, meio-elfo, qareen.
  - ×5 a partir de adulto: dahllan, duende, eiradaan, elfo, golem, osteon, satiro, silfide.
  - ×0,7 em todas as faixas, arredondado ao mais próximo: goblin, trog. Confere com o exemplo do livro: 6/9/13/18/28/42/56.
  - As demais raças usam as idades humanas.
  - Os ids batem com `racas.texto.json`.
- **`idadeBasica`** (LB p. 108): idade inicial por classe; maduro aos 45 e velho aos 70, cumulativos; longevidade 70+2d20; fatores ×2 e ×5.
  - O próprio Heróis (p. 288) diz que Idades Variadas substitui esses modificadores. Use um ou outro, nunca os dois.
- **`metodosAtributos`**: inclui `converter(v)` (Tabela 1-1) e `converterNimb(v)`.
- **`objetivosHeroicos`**: só a `conclusao` muda a ficha. Essas listas aninhadas não passam pelo validador; conferi à parte com os mesmos tipos de efeito.
- **`papeis`**: Tesoureiro é uma `opcao` (nobreza ou oficio) com `valor: 1`. É um bônus de +1, não treino; o motor converte a escolha em `{t:'pericia', p, v:1}`.
- **`regrasOpcionais`**: liga cada regra ao motor.
  - **Raças abertas**: cada modificador numérico fixo da raça vai para qualquer atributo, no máximo um modificador por atributo. Escolhas que a raça já tem, como "+1 em três atributos", ficam iguais.
  - **Devoções abertas**: ignora as listas de devotos por raça e classe.
  - **Devoção Ampla**: é "Nova Regra" do Deuses, não opcional, e o registro tem `novaRegra: true`. Vale para clérigo/frade do Panteão, druida de Arton e paladino do bem: sem poderes concedidos e +2 PM por patamar (`efeitos(n)` dá 2/4/6/8).
  - **Fundamentalista**: +1 poder concedido.

## Decisões de leitura

- **Épica** ("3d6+6 menos o menor"): li como 6 mais os dois maiores de 3d6, de 8 a 18.
- **Soma mínima de 6**: vale em Clássica e Épica, que são "como a rolagem padrão". Não vale em Valkaria nem em Nimb.
- **Conversão de Nimb**: 1–3 → –3; 18–19 → 4; 20 → 5; o resto segue a Tabela 1-1.
- **Valkaria**: o mínimo prático é –1, porque o atributo nunca fica abaixo de 8.
- **Complicações de idade**: não dão poder geral próprio. O poder do adulto é a troca de "Já Vi Coisas", e o preço dos níveis de maduro, velho e ancião são as complicações. Elas não contam no limite de "uma complicação" (p. 282) e se acumulam com ela.
- **Comportamentais (†)**: Crise de Fé, Ímpio, De Peito Aberto, Totem Gigante, Falastrão, Tosco, Honra de Ladrão e Firula.
- **Poder de complicação de classe**: só vale com pelo menos metade dos níveis na classe.

## Contradições e erros do livro (mantidos literais)

- **De Peito Aberto**: tem † na descrição (p. 285), mas não na Tabela 4-1 (p. 283). O registro tem `adagaSoNaDescricao: true` e conta como comportamental.
- **Erros de digitação mantidos**:
  - "caso perceba que não elas deixaram" (p. 280)
  - "em um festas e frivolidades" (Esbanjador)
  - "Tamura" (Jovem), contra "Tamu-ra" em Adolescente
  - "Des +1 Int –1" sem vírgula (Nezumi, Tabela A-1)
- **Resumo da skill**: `lb-13` diz que Abalado dá "–2 na Defesa". O texto bruto (LB p. 394) diz "–2 em testes de perícia", e foi esse o usado.
- **Correções de extração**: hífens suaves e capitulares separadas (ver `CONSERTOS` no script). Nenhuma mexe no conteúdo.

## Só texto, ou com outros domínios

- **Para o domínio de raças**: a Tabela A-1 (Ameaças p. 416, 29 raças com página) e as variantes Trog Anão e Soterrado estão só como texto.
- **Fora do meu domínio**:
  - devotos de deuses menores (Deuses pp. 230–231)
  - origens regionais (Atlas)
  - os poderes Ás da Cozinha e Bom de Garfo (Heróis p. 309)
  - o item de Heróis p. 266 que ignora complicações de idade
- **Pulados**: variantes só de combate (Mapa de Batalha, LB p. 236; acertos e falhas críticas) e Superação (Heróis p. 287), que é de jogo e só remove a complicação mantendo o poder.
