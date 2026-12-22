# Relatório: itens-magicos

Arquivos: `dados/fonte/itens-magicos.texto.json` = `{ encantos: [131], itensMagicos: [301], artefatos: [44], regrasItensMagicos: {…} }` e `js/dados/mec-itens-magicos.js`. Validador: `node ferramentas/validar.mjs itens-magicos` → 0 erros (1 aviso esperado: `regrasItensMagicos` não é lista). Regerar: em `dados/fonte/_tmp/itens-magicos/`, `node fatiar-tudo.mjs` (plano.mjs → fatiar.mjs → bruto.json, 499 fatias), `node construir.mjs` (JSON), `node gerar-mec.mjs` (reescreve só o bloco `// <gerado>` do mec, os ids sem mecânica escrita à mão).

## Contagens

| Fonte | Páginas | Encantos | Itens | Artefatos |
|---|---|---|---|---|
| LB | 315–349 | 53 | 137 (inclui 38 poções da Tabela 8-12) | 5 |
| Heróis | 256–277 | 77 | 95 | 8 (+ 31 maldições em `regrasItensMagicos`) |
| Deuses | 55–282 | — | 37 (35 litúrgicos + Kazidhaan + Armadura dos Neladriel) | 19 (avatares com `avatar: true`) |
| Ameaças | 56, 402–403 | 1 (Lancinante Revisado, opcional) | 6 | 2 |
| CdR | 39–127 | — | 10 | 2 |
| Atlas | 29–479 | — | 16 | 8 |

Tipos dos itens: acessório 159, arma 69, poção 39, armadura 17, escudo 10, esotérico 4, outro 2, pergaminho 1. Mecânica: 51 encantos; 301 itens com entrada (58 com `efeitos`, 40 `arma`, 24 `armadura`, 103 com `notas`, 88 com `base` de equipamento; 136 só `uso`/vazios, pois o texto não muda número fixo da ficha). Artefatos ficam só como texto.

## Decisões de leitura

- Campos além do esquema. Encantos: `rolagem`, `resumo` (das Tabelas 8-8/8-10/3-8/3-9), `contaComoDois`, `soEscudo`, `exclui`, `acessorio`, `opcional`, `substitui`. Itens: `rolagem`, `especifico`, `generico`, `regraPreco`, `magia`/`circulo`/`pm`/`forma`/`aprimoramento` (poções), `liturgico`/`deus`, `semRegras` (trecho de lore do Atlas que só cita o item; 23 ids), `outrasMencoes` (outras páginas que falam do mesmo item).
- `preco` só quando o livro dá valor fixo. Sem preço: kazidhaan, adaga-da-tormenta, os 4 itens do leilão do CdR, armaduras-rubras, armas-de-rhond, manopla-ana-de-aco-rubi, apito-da-nuvem-de-raisenzan, hariken, espada-da-tormenta. Preço por PM (T$ 30 × PM², CD 20 + PM) e preço por número de encantos (Tabela 8-7) ficam em `regrasItensMagicos.usoUnico` / `precoEncantos` e em `M.precoUsoUnico(pm)` / `M.precoEncantos`.
- Poções: a Tabela 8-12 não tem descrição própria; cada linha vira um item "Poção de <magia>" (texto = linha da tabela), separado casando com os nomes de `magias.texto.json`. Todas as magias são de 1º–2º círculo, portanto categoria menor.
- Entradas repetidas entre livros ficam uma só: Adaga da Tormenta = LB p. 315 (Ameaças p. 56 em `outrasMencoes`); Parvathar = CdR p. 66 com o texto da p. 60 junto.
- Litúrgicos: o deus sai do título ou do 1º parágrafo; tipo/categoria/preço pela linha "Acessório menor, T$ …". Só o bônus que vale para qualquer usuário vira efeito (ex.: Ossos Dracônicos Intimidação +4 / Diplomacia −2; Cilício Vivo −1 PV por nível); o de devoto vai para `notas`.
- Maldições (Heróis p. 271–273: 15 de arma + 16 de armadura/escudo/acessório) e itens inteligentes (Tabelas 3-12/3-13/3-14) ficam em `regrasItensMagicos`. A Tabela 3-11 vem embaralhada no bruto e a 3-13 é difícil de ler; as duas foram conferidas na página renderizada (`_tmp/itens-magicos/render/herois-p265.png`, `p270.png`). "Pérola da nulificação" na tabela tem alias para o item.
- Correções de extração em `construir.mjs/corrigir()`: tabelas coladas no fim de Relampejante, Zeloso e Colar da Perseverança; a continuação da Besta Estelar que veio na fatia seguinte; um parágrafo do Surrupiado que caiu no quadro "Maldições ou Bênçãos?"; Coroa da União Púrpura partida pela "Clareira dos Mistérios"; legenda dentro do Olho de Sszzaas; "1o" → "1º" e "atributochave" → "atributo-chave" (Tatuagem Mística). O Baralho do Caos virou tabela Markdown (22 cartas).
- Kailash e Lorde Enxame: `tipo: 'arma'` (o texto diz que são armas).

## Mecânica (para quem liga no motor)

- "Bônus por encantos não se acumulam" (LB p. 334): o helper `esp()` pega o MAIOR ataque/dano/defesa entre os encantos do item; melhorias somam. `arma.mult` (nome usado no motor; o pedido dizia "multiplicador"). `efeitosPor: {armadura, escudo}` quando o valor muda entre armadura e escudo (Invulnerável RD 5/2, Fortificado). `arma.margemDobra` (Ameaçadora), `eso.cd` (Majestoso), `espacos: 0` (Compacto).
- `M.faixaMagico` usa as chaves `menor`/`medio`/`maior` com `de`/`ate` de preço, encantos, CD e PM de fabricação; não usa P/M/G como no Ghanor. O motor atual (cópia do Ghanor) lê `faixaMagico[mag.poder]`, então precisa ler `categoria` e também `efeitosPor`, `eso`, `margemDobra` e `encantos`.
- `base`, `melhorias` e `material` usam os ids do rascunho do domínio de equipamento (`_tmp/equipamento/_saida.json`: adaga, espada-longa, couraca, escudo-pesado; certeira, cruel, macica, sob-medida…; mitral, adamante, aco-rubi…). Se o equipamento mudar ids, o `montar.js` vai reclamar de base ou melhoria desconhecida.
- Ficaram só como nota: poderes ativados (gastar PM, ação, uso por dia), bônus situacionais, bônus de devoto, dano extra em crítico, efeitos de artefatos e de itens inteligentes.

## Contradições e pontos do livro (mantidos como estão)

- Lancinante: o LB dá uma versão; Ameaças p. 403 traz uma revisão opcional (`opcional: true`, `substitui: 'lancinante'`). O texto revisado não diz que conta como dois encantos, então o campo não foi posto.
- Pilão Conspurcado fala em magias "lançadas pela varinha".
- Itens litúrgicos "menores" com preço acima da faixa menor do LB (T$ 3.000–9.000); o preço do livro foi mantido.
- "redução de dano 10/ impacto" foi mantido literal.
- Varinha Milenar: o +4 na CD foi lido como substituto do bônus normal da varinha. Braceletes de bronze/ouro: o bônus "sem armadura" foi aproximado com a condição `semArmadura`.
- Itens que citam a melhoria "aumentado/aumentada" (de outro livro) ficaram sem essa melhoria na lista. No Bordão Sabichão, "cravejado de gemas" foi lido como descrição.
- O Elixir da Eternidade cita a regra opcional de idade (`opcionais.texto.json`); o efeito ficou só no texto.
