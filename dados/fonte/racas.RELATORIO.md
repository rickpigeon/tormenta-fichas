# Raças: relatório

Arquivos: `dados/fonte/racas.texto.json` (gerado por `dados/fonte/_tmp/racas/extrair.mjs` a partir dos planos `plano-lb.mjs`, `plano-herois.mjs` e `plano-ameacas.mjs`) e `js/dados/mec-racas.js`. `node ferramentas/validar.mjs racas`: 0 erros, 0 avisos.

## Contagens

| Livro | Raças | Poderes (`grupo: 'raca'`) |
|---|---|---|
| LB (pp. 18–31) | 17 (sereia com id `sereia`) | — |
| Deuses (pp. 36–37) | as 22 heranças planares ficam dentro de `suraggel`, como habilidades `heranca-de-*` | — |
| Heróis (pp. 8–15, 84–91) | 5: duende, eiradaan, galokk, meio-elfo, sátiro | 77 poderes de raça + 12 presentes de duende |
| Ameaças | 28: bugbear, centauro, ceratops, elfo-do-mar, finntroll, gnoll, golem-desperto, harpia, hobgoblin, kaijin, kallyanach, kappa, kobolds, meio-orc, minauro, moreau, nagah, nezumi, ogro, orc, pteros, soterrado, tabrachi, tengu, trog-anao, velocis, voracis, yidishan | 26: 10 maravilhas do mashin, 6 bênçãos do kallyanach, 10 talentos dos kobolds |

Total: 50 raças, 212 habilidades, 115 poderes, todos com texto e página. A mecânica cobre as 50 raças (cada habilidade tem pelo menos um `resumo`) e 42 poderes. Os outros 73 poderes ficam só com texto e pré-requisito literal. Os sub-poderes usam `opcaoDe` (`duende`, `golem-desperto`, `kallyanach`, `kobolds`).

## Decisões de leitura

- **Longevidade** segue Heróis p. 289. ×2: anão, meio-elfo, qareen. ×5: dahllan, duende, eiradaan, elfo, golem, osteon, sátiro, sílfide. ×0,7: goblin, trog. Pelos quadros do Ameaças: ×2 kallyanach, kappa e elfo-do-mar; ×5 yidishan. O golem desperto tem longevidade "Indefinida" e ficou ×5, como o golem. Trog anão (×0,7) e soterrado (×5) herdam da raça base. As demais raças são `humano`.
- **Variantes:** o soterrado copia de osteon as habilidades Natureza Esquelética e Preço da Não Vida. O trog anão copia de trog Mau Cheiro, Mordida e Sangue Frio. Em mecânica há `contaComo`: meio-elfo→elfo, meio-orc→orc, moreau→humano, soterrado→osteon, trog-anao→trog, golem-desperto→golem.
- **Mashin** é um chassi do golem desperto (Ameaças pp. 159–161). Fica como a habilidade `mashin` mais as 10 maravilhas, cada uma como poder (`racasTexto: 'Golem (Mashin)'`).
- **Hobgoblin:** a descrição foi montada com o parágrafo do Comandante (p. 84) e os do Atirador (p. 83). A introdução dos Povos-Trovão (p. 264) foi anexada à descrição de ceratops, pteros, velocis e voracis. No finntroll, o final do quadro de devotos foi remontado, porque as colunas estavam intercaladas no texto bruto.
- **Pré-requisitos:** `preRequisito` guarda as raças da linha "Raças" seguidas do pré-requisito extra, de forma literal (por exemplo, "Anão, Goblin, Hobgoblin, Kliren; treinado em Ofício (alquimista)"). A Tabela 1-22 do Heróis (Camuflagem Mimética) e o novo parceiro Javali Doherita (anexado a Ginete de Javali) entram no texto.
- **Poderes repetíveis** (`repetivel: true`): Arma Natural Aprimorada, Prática Arcana e Armadilha Terrível, porque o texto diz que podem ser escolhidos mais de uma vez.

## Contradições e problemas do livro

- Duende: Heróis p. 11 diz que a longevidade "varia", mas a p. 289 dá ×5. O sátiro tem "Normal" na p. 15 e ×5 na p. 289. Nos dois casos usei a p. 289.
- Deuses p. 36 escreve "Sombra Profana"; o LB escreve "Sombras Profanas" (o id segue o LB). A Tabela 1-22 tem "Valentia Inata", mas o verbete é "Valentia Nata" (id `valentia-nata`). Ginete de Javali não aparece na Tabela 1-22.
- "Naidora" aparece como raça num pré-requisito, mas não é definida em nenhum livro do usuário. Ficou só no texto, sem id de raça.
- Grafias mantidas como no livro: "Kallyanadroch" (devotos do finntroll), "Kally" (devotos do nagah) e "+2 na Defesa e, em Furtividade" (elfo-do-mar). Minotauro ("Contra") e osteon ("escu-") tinham quebras de coluna e foram corrigidos.
- A Linhagem Abençoada (Deuses p. 33) é uma linhagem de feiticeiro e pertence ao domínio de classes, não a raças.

## O que ficou só como texto (resumo, sem número na ficha)

- Habilidades ativas ou situacionais: gastos de PM, bônus "no subterrâneo", contra criaturas maiores, à noite ou de dia, e "pairar/voar" (o validador não tem tipo para pairar; o voo com PM só aparece no resumo).
- Bônus de ataque ou dano com armas específicas: os +2 da Tradição de Heredrimm, do Arsenal do Oceano, do Mestre do Tridente e do Pirata Oceânico, e o +1 da Esgrima Élfica. O motor tem `armaBonus`, mas o validador não aceita esse tipo; ficaram só as proficiências.
- Bônus de Defesa condicionais: Armadura de Allihanna, Kundali em manobras, Serena. Penalidade de armadura: chassi de golem, ferro e Peças Metálicas viraram `nota`, porque o validador não tem tipo para ela.
- Sensibilidade a luz e Tabu viraram `nota` ou perícia –5. Os efeitos de Natureza Vegetal e Mineral do duende entraram como imunidades e RD.

## O que o motor precisa (está no cabeçalho de mec-racas.js)

- Nas raças, `efeitos`, `escolhas` e `resumo` podem ser funções `(n, E)`, em que `n` é o nível de personagem. As chaves seguem o regras.js: `raca:<id>` e `raca.<hid>:<id>`. Hoje o `coletarFontes` usa `h.efeitos || []` e não chama funções.
- `aplica(n, E)` marca as habilidades que dependem de escolha: heranças do moreau, heranças planares do suraggel, Luz Sagrada / Sombras Profanas e o mashin. Os efeitos dessas habilidades já devolvem `[]` quando não se aplicam.
- Escolha `poder` com `grupo: 'raca', lista: [...]` (uma vaga por escolha) para presentes, bênçãos, talentos e maravilhas. Escolha `magia` com `lista` para Canção dos Mares e Magia das Fadas.
- Escolhas `pericias` e `oficio` com `bonus: 2` não treinam: o bônus vem dos efeitos. Usadas em Deformidade, Deathok, Vanguardista e Esperteza Vulpina.
- `semOrigem: true` (golem e golem desperto) e `contaComo`.
- O alvo `armaCond` `'fogo'` (Atração pela Pólvora) ainda não existe no `tipoArma` do regras.js. Os domínios de poderes e classes também usam esse alvo.
- `origemUnico: true` na escolha de poder do meio-elfo (Ambição Herdada: poder geral ou poder único de origem).

## Notas para outros domínios

- poderes.texto.json usa a notação `suraggel:aggelus` e `suraggel:sulfure` e põe as raças do Ameaças em `outrasRacas`. Os ids de raça corretos são os desta lista. As heranças do suraggel são a escolha `raca:heranca` (`Aggelus`/`Sulfure`).
