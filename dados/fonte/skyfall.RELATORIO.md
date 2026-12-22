# Skyfall: relatório da extração

Fonte: `skyfall.md` + `index.html` (scratchpad da sessão), o HTML de rickpigeon.github.io/skyfallpdf. Página = o `p. N` do HTML. O marcador `<span class="pg" id="pag-N">` abre a página N (a capa é a p. 1, sem rótulo). Confere com a tabela da p. 9 e com o "página 41" do livro, que no HTML é a p. 43 (+2).

- Texto: `dados/fonte/skyfall.texto.json`, gerado por `node dados/fonte/_tmp/skyfall/extrair.mjs <skyfall.md> dados/fonte/skyfall.texto.json`. Recorte por títulos e negritos, sem redigitação.
- Mecânica: `js/dados/mec-skyfall.js`.
- Conferência: `node ferramentas/validar.mjs skyfall` dá 0 erros e 2 avisos (`regrasSkyfall` e `regraAtributosLegado` são objetos, não listas). `node dados/fonte/_tmp/skyfall/conferir-mec.mjs` também dá 0 erros. O validador não olha o que fica aninhado (trilhas, linhagens, poderes); o conferir-mec cobre esses campos e compara ids com o texto, magias com `magias.texto.json`, armas com equipamento e "concede" com as classes.

## Contagens

| texto | n | mecânica | n |
|---|---|---|---|
| legados (Humani em 2 variantes) | 12 | `M.legados` | 12 |
| poderes de legado (aninhados) | 62 | `M.poderesSkyfall` (legado + maldição + concedido) | 101, 52 com efeito/escolha |
| maldições / poderes de maldição | 3 / 9 | `M.maldicoes` | 3 |
| trilhas / poderes / poderes do Avançado | 16 / 112 / 9 | `M.trilhas` (121 poderes, 24 com efeito/escolha) | 16 |
| linhagens de feiticeiro adicionais | 3 | `M.linhagensFeiticeiro` | 3 |
| deusas / poderes concedidos (`poderes`, grupo `concedido`) | 10 / 30 | (nos `M.poderesSkyfall`) | |
| idiomas / armas / materiais / aposentadoria | 11 / 13 / 6 / 7 | `M.armasSkyfall` | 13 |
| `regrasSkyfall` (textos com página) | 26 | `M.regrasSkyfall` (constantes) | 14 |

As trilhas também trazem os extras: Talento Prestigiado (3 talentos com básico e avançado), Protótipos (7), Maestria Bélica (6), Favores de Pactuado (menores e maiores) e Ofício (magitec).

## Desvios do ESQUEMA (o validador obrigou)

- **Armas:** a lista de palavras `habilidades` saiu do texto. O validador exige objetos com `id` em qualquer `habilidades`, e é isso que dá os 62 erros do `equipamento.texto.json`. As palavras foram para `M.armasSkyfall[id].propriedades` (`agil`, `arremesso`, `alongada`, `dupla`, `leve`, `versatil`, `desbalanceada`). Também ficam em `_tmp/skyfall/propriedades-armas.json`.
- **Deusas:** os ids dos concedidos ficam em `poderesConcedidos`, não em `poderes`, pelo mesmo motivo.
- **Ids com `-skyfall`:** usado só quando T20 tem o mesmo nome com outra regra. São eles `necromante-skyfall` (trilha), `mente-analitica-skyfall`, `a-ferramenta-certa-skyfall`, `voz-poderosa-skyfall`, `abencoar-arma-skyfall`, `acrobatico-skyfall`, `armadura-de-ossos-skyfall` e `leque-skyfall` (arma). Empatia Selvagem (dom do gnomo) mantém o id de T20, porque o livro trata como a mesma habilidade (`mesmaDe`).

## Regras que o motor precisa implementar (checkbox Skyfall ligada)

1. **Legado em vez de raça:** atributos +1/+1/+1 ou +2/+1/–1 (p. 9; `M.regraAtributosLegado` e a escolha `legado:regra-atributos`). Todo legado é humanoide e tem tamanho e deslocamento da tabela. No anuro, os dois saem da escolha `legado.lingua-versatil:tamanho`. O efeito de tamanho Pequeno (Furtividade +2, manobras –2) não está nos efeitos: o motor aplica a partir de `tamanho`.
2. **Na criação, 2 poderes de legado** (`poderesNaCriacao: 2`). Depois disso, os poderes de legado seguem as regras de T20 e entram na lista de poderes ao subir de nível. A escolha `legado:atributo-magias` (Car, Int ou Sab) vale para toda magia de legado ou maldição sem atributo dito (p. 8).
3. **Idiomas:** comum + (1 + Int) à escolha da lista `idiomas` (p. 6).
4. **Sombra e Catarse:** 5 PS iniciais que não se recuperam; 0 PC no começo e no máximo PC = PS (p. 7). A tabela 1-1 está em `regrasSkyfall.consumindoSuaSombra.tabela`. Com 3 PS gastos, só metade da cura fora do descanso; sem PS, nenhuma. A ficha precisa de campos para PS e PC.
5. **Corredor da Morte:** estabilizar só com d20, CD 10 (o Sombrio usa CD 7), e 3 falhas é morte sem volta (p. 8). A Humani Mortalha guarda três d20 pré-rolados.
6. **Maldição:** opcional, no máximo uma. Dá as 2 habilidades fixas, e os poderes de maldição se escolhem "conforme ganha níveis" (p. 22). Sangue Contaminado soma `porPoderDeMaldicao` uma vez por poder de aetherídeo; Natureza Volátil já conta como um.
7. **Trilha no 2º nível:** proficiências, perícia (treino, ou +2 se já for treinado), habilidade, e os poderes da trilha entram na lista. **No 5º nível**, o personagem vira Avançado (`avancado` + `avancado.concedePoderes`) ou troca de trilha. Quem troca mantém tudo da anterior e pode seguir pegando poderes dela (p. 24). Os efeitos dos poderes dados pelo Avançado estão só no poder, para não contar duas vezes.
8. **Deusas substituem a devoção de T20** (p. 39). Ao ganhar qualquer poder, o personagem pode trocá-lo por um concedido seguindo um dogma, **uma vez só**. O Devoto Verdadeiro dá 2 concedidos (`concedidos: 2`) e o Avançado dá o 3º. Quem já tinha algum recebe poderes gerais no lugar. Negue a Escuridão abandona os PS (`abandonaPontosDeSombra`).
9. **Equipamento:** as armas de fogo do Skyfall substituem pistola e mosquete, com a mesma munição (p. 46). Os 6 materiais substituem os de T20 (p. 47). Moedas: T$ 1, P$ 10, K$ 10.000.
10. **Linhagens extras** (demoníaca, celeste, titânica) devem entrar como opções de `classe.linhagens-sobrenaturais:linhagem` do arcanista feiticeiro (`M.linhagensFeiticeiro[id].opcao`) e do Herdeiro Ancestral.
11. **Campos novos** (comentados no topo do mec): `repetivel`, `concede {classe, id, tipo, seJaTem}` (dá a habilidade de T20, ou o efeito `seJaTem` para quem já a tem), `mesmaDe`, `magiaMenos1PM`, `itens`, `limitadoNivel`, `cdEstabilizar`, `poderesExtras`, `semEscudo`.
12. **Aviso de nível:** o livro só cobre até o 13º nível (p. 5).

Chaves de E usadas: `legado:<esc>`, `legado.<hab>:<esc>` (também aceita `raca.`), `maldicao.<hab>:<esc>`, `poder.<poder>:<esc>`, `trilha.<trilha>:<esc>`, `trilha.<trilha>.avancado:<esc>`.

## Decisões de leitura e erros do livro

- "++" no fim de Manifestação Arcana, Elementalista e Herdeiro Ancestral foi removido, sem saber o que significa. "Efeito mágico" virou `**[mágico]**` com `magico: true`.
- O texto de Harmonia Elemental termina cortado no próprio HTML ("Para cada 5 pontos acima de 15,").
- "página @@" em Negue a Escuridão e o "Além disso," que abre a habilidade Necromante ficaram como estão. "da arma.." em O Sol e as Luas também.
- "7ª nível" (Cólera Ardente) foi lido como 7º. "level" (Yedo) foi lido como leve. "resistência e veneno" (Mauna Caravela) foi lido como "a veneno". O erro de digitação "Llz" (Linhagem Celeste) ficou no texto.
- A Tabela 2-4 tem o título errado (corrigido) e a coluna "Espaços" é a Ossada de Sauros. Ossada tem texto de esotérico, mas "-" na tabela. Nácar não tem armadura pesada.
- O cabeçalho das tabelas Herança Cromática e Coração Elemental vinha como "Legado | Tamanho" e foi trocado por "Cor | Efeito".
- O Humani tem as variantes Maresia e Mortalha (`variante.de: 'humani'`). Tradição Oral é comum às duas, então cada uma tem 2 dons.
- "Malho (martelo de guerra)" foi lido como `martelo-de-guerra`. As outras armas preferidas sem id de T20 ficaram com `armaPreferidaId: null`.
- Natação e escalada "iguais ao deslocamento" foram gravadas como 9m. Se o deslocamento mudar, o motor deve acompanhar.

## Ambiguidades (marcadas no código)

- O livro não diz o atributo das magias de Linhagem Elemental da Terra, Manifestação Arcana e das duas magias do Pactuado. Usei o atributo da regra da p. 8. Abraço d'A Vida ficou com Sab (conferir).
- Sem círculo no livro: Linhagem Titânica, Necromancia Especializada e Guia Elemental. Li como 1º círculo.
- Pré-requisitos que não existem em T20: "Xamã" e "Escriba" (Inscrição Militar).
- "Esgrimista, de guerreiro": T20 tem esse poder no guerreiro e no bucaneiro. Usei o do guerreiro.
- Mesmo id com regras diferentes em espaços diferentes: `em-constante-movimento` é dom da Maresia e também concedido, e `resiliencia-da-mae-terra` é dom e poder do Tôra. Não colidem, porque habilidade e poder têm chaves separadas.
- Idiomas (`abissal`, `celestial`, `draconico`, `elfico`, `comum`) podem colidir se T20 ganhar uma coleção `idiomas`.

## O que ficou só como texto ou resumo

Ficou sem efeito numérico tudo o que é ativável, situacional ou narrativo: melancolias, favores, maestrias, protótipos, os pedidos à Sombra, a aposentadoria, as cores do sopro dracônico, os bônus com condição (em afinidade, em fluidez, montado, contra flanqueados) e os bônus que crescem por nível. Esses aparecem só no `resumo`. Guarda Elemental, Manto das Estrelas e Alfaiate usam `defesaAtrLimitado`, que o motor já limita pelo nível. Olhos do Coração Puro usa `somaAtrPericia` com `limitadoNivel: true`; hoje o motor não limita esse efeito, e isso precisa entrar em `regras.js`.
