# classes-lb2: relatório

Fonte: LB (Jogo do Ano v1.3), pp. 64–84. `node ferramentas/validar.mjs classes-lb2`: 0 erros, 0 avisos.
Arquivos: `dados/fonte/classes-lb2.texto.json` (coleção `classes`) e `js/dados/mec-classes-lb2.js`. Regerar o texto: `node dados/fonte/_tmp/classes-lb2/gerar.mjs` (usa `plano.json` da mesma pasta).

## Contagens (todas do LB)

| Classe | Págs. | Habilidades | Poderes (com pré-requisito) | Tabela |
|---|---|---|---|---|
| guerreiro | 64–66 | 5 | 19 (10) | 1-13 |
| inventor | 67–71 | 9 | 30 (27) | 1-14 |
| ladino | 72–74 | 8 | 20 (15) | 1-15 |
| lutador | 75–77 | 7 | 23 (11) | 1-16 |
| nobre | 78–80 | 9 | 18 (10) | 1-17 |
| paladino | 81–84 | 8 | 23 (6) | 1-18 |
| **total** | | **46** | **133** | 6 × 20 linhas |

"Poder de X" entra como habilidade (`poder: true` na mecânica). Os poderes de classe vão em `M.poderesClasse` só quando têm efeito ou parâmetro: 25 entradas.

## Decisões de leitura

- **Quadros** anexados ao fim do texto do destino, com o cabeçalho `**Quadro: Nome** (p. N)`:
  - *Efeitos do Golpe Pessoal* vai para golpe-pessoal. O texto do poder é cortado pelo quadro na virada da p. 65 para a 66; as duas partes foram juntadas.
  - *Livro de Fórmulas* vai para alquimista-iniciado.
  - *Engenhocas* vai para engenhoqueiro.
  - *Julgamentos Divinos* vai, repetido, para os 9 julgamentos.
  - *Virtudes Paladinescas* vai, repetido, para as 5 virtudes.
  - *Montaria Sagrada* vai para a habilidade bencao-da-justica.
- **Descrição do lutador** (p. 75): o texto bruto sai embaralhado em volta da ilustração. Foi transcrita da página renderizada e conferida com os pedaços do bruto.
- **Limpeza do texto:**
  - legendas de ilustração removidas;
  - "X Famosos." virou parágrafo próprio;
  - "°" trocado por "º" nos pré-requisitos das auras do paladino.
- **Ícone de habilidade mágica:** a letra "e" solta no bruto foi retirada. Em troca, a entrada recebe o campo `magica: true` (17 entradas). Os efeitos Conjurador e Elemental do quadro do Golpe Pessoal levam a marca `*(Habilidade mágica.)*`.
- **Tabelas 1-15 e 1-17** (ladino e nobre): o bruto traz a coluna de habilidades corrida, sem os números de nível. As linhas foram separadas por inicial maiúscula e conferidas (20 linhas cada).
- **`atributoChave`** vem da Tabela 1-3 (p. 32). PV, PM e número de perícias batem entre a Tabela 1-3 e as páginas das seis classes.

## Mecânica: escolhas e o que o motor precisa suportar

- **Inventor:**
  - A perícia fixa é "Ofício (Int)", sem dizer qual. Virou `fixas: ['Vontade']` mais a escolha de classe `oficio`, que só deve valer para a classe do 1º nível.
  - Protótipo: `itemLivre` de até T$ 500.
  - Fabricar Item Superior: `itemLivre` com `limiteTS` 2000 do 2º ao 4º nível. Do 5º em diante, `limiteTS: null` + `melhorias: N`. **O motor precisa aceitar o `null`.**
- **Nobre:** Espólio é `itemLivre` de até T$ 2.000; Autoconfiança é `defesaAtrAlternativo car`.
- **Paladino:**
  - Abençoado: `pmAtr car`.
  - Campo novo `devoto` (`obrigatorio`, `deuses`, `poderesConcedidos: 2`, alternativa "paladino do bem").
  - Campo novo `virtudesPM: [0,1,3,6,10,15]`, e cada virtude leva `virtude: true`. **O motor precisa contar as virtudes.**
  - Bênção da Justiça: escolha `opcao`.
- **Lutador:**
  - Casca Grossa: `defesaAtrLimitado con`, mais `defesa` +1/+2/+3/+4 a partir do 7º nível. O +1 foi lido **sem condição**: o texto só condiciona a Con à armadura pesada. Fica a conferir.
  - Briga: o dano por nível fica só no resumo; o 2d10 do 20º nível vem do Dono da Rua.
- **Parâmetros novos** (precisam de caso em `efeitosDoParametro`):
  - `magiaDivina1` com `atr: 'sab'`, para o Orar;
  - `magiaArcana1` com `atr: 'int'`, para o Truque Mágico;
  - `opcao`, para a Balística (marciais à distância ou armas de fogo).
- **Ficaram só no texto ou no resumo**, sem efeito no motor:
  - Campeão (+1 passo no dano de todos os ataques);
  - Armeiro (proficiência só com marciais corpo a corpo; Int no ataque e no dano);
  - Int no ataque à distância da Balística;
  - Trincado (Con no dano desarmado);
  - Golpe Cruel e Golpe Violento (desarmado);
  - Especialista e Maestria em Perícia (perícias em número igual à Int).

## Contradições e esquisitices do livro

- **Durão** (p. 66) diz "A partir do 3ª nível". Mantido literal; a tabela confirma o 3º nível.
- **Julgamento Divino: Iluminação** (p. 83) não cita custo em PM. Lido como sem custo, igual ao resumo da skill.
- **Balística** (p. 69) cita "Estilo de Disparo", que é poder geral de combate, não de inventor.
- **Língua de Ouro** (p. 80) gera o efeito de Enfeitiçar, mas declara que não é habilidade mágica. Sem `magica`.
- **Riqueza** e **Título** usam "TO" (tibares de ouro); o resto usa T$.
- Nenhuma divergência entre tabela e texto nos valores por nível. Conferidos: Ataque Especial, Ataque Furtivo, Briga, Casca Grossa, Palavras Afiadas, Golpe Divino e Cura pelas Mãos.
