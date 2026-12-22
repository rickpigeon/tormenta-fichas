# classes-lb1: relatório

Fonte: Livro Básico (lb), pp. 36–63, páginas impressas. Gerado por `dados/fonte/_tmp/classes-lb1/montar.mjs` (plano em `plano.json`, fatias do `ferramentas/fatiar.mjs`).

## Contagens (só lb)

| classe | pág. | habilidades | poderes | quadros |
|---|---|---|---|---|
| arcanista | 36 | 5 | 21 | Familiares Arcanos |
| bárbaro | 40 | 5 | 20 | Animais Totêmicos |
| bardo | 43 | 5 | 20 | Músicas de Bardo |
| bucaneiro | 46 | 8 | 19 | Bravatas |
| caçador | 49 | 6 | 23 | Armadilhas |
| cavaleiro | 52 | 7 | 20 | Posturas de Combate; As Ordens de Cavalaria de Arton |
| clérigo | 56 | 4 | 18 | Missas |
| druida | 60 | 6 | 22 | Companheiro Animal; Forma Selvagem |
| **total** | | **46** | **163** | **10** |

A tabela de cada classe tem as 20 linhas. 73 poderes têm `preRequisito`. 20 itens têm `magica: true`. Há 3 linhagens (dracônica, feérica e rubra). Mecânica: `M.classes` com 8 classes e `M.poderesClasse` com 8 classes. O validador dá 0 erros e 0 avisos.

## Decisões de leitura

- O ícone de habilidade mágica vem no texto bruto como um " e" solto no fim do parágrafo. Removi o " e" e marquei o item com `magica: true` (campo extra).
- Tirei as legendas de ilustração que caem no meio das descrições (Ripp, Klunc, Senomar, Nargom, Enver, Orion Drake, Vanessa Drake, Oihana; e a linha "Nível 1º 2º").
- Quando uma tabela ou um quadro corta um parágrafo, o resto do parágrafo volta para a entrada interrompida: Magias do arcanista, Baluarte, Abençoar Arma, Espírito Inquebrável, Canalizar Energia e Companheiro Animal.
- Os quadros vão no campo extra `quadros:[{id,nome,pagina,texto,anexadoA}]`. Cada quadro também vai anexado ao texto dos poderes ou habilidades a que se refere, como `**Nome** (quadro, p. N)`. Assim, Familiares fica em Familiar, Totens em Totem Espiritual, Músicas nos poderes de música, Bravatas em Bravata, Armadilhas nos poderes de armadilha, Posturas nos de postura, Missas nos de missa, e Companheiro Animal no poder do druida e também no do caçador, que remete a ele. Forma Selvagem fica na habilidade, com os títulos das formas em negrito. As Ordens de Cavalaria só existem em `quadros`.
- As Linhagens Sobrenaturais (p. 39) viraram a habilidade `linhagens-sobrenaturais`, com o texto das 3 heranças, e também o campo extra `linhagens`.
- O `preRequisito` é o trecho entre "Pré-requisito(s):" e o primeiro ". ". Tags que vêm depois, como "Medo." ou "Mental.", continuam no texto.
- Mecânica do arcanista: o atributo é "Int ou Car". Em `magias.caminhos` ficam bruxo (Int), feiticeiro (Car, aprende só nos níveis ímpares) e mago (Int, 4 magias iniciais e +1 a cada círculo novo). As linhagens têm `soCom: feiticeiro`.
- Clérigo e druida têm `devoto: {obrigatorio: true}`. O do druida limita os deuses a Allihanna, Megalokk e Oceano. Bardo e druida têm `magias.escolas = 3`.
- Em `circulos` ficam os níveis em que cada círculo do 2º ao 5º é liberado, como pede o ESQUEMA: [5,9,13,17] ou [6,10,14].
- Os poderes com parâmetro usam tipos novos. `parametro.tipo: 'escola'` vale para Especialista em Escola e Mestre em Escola. `parametro.tipo: 'opcao'` vale para Familiar, Totem Espiritual, Companheiro Animal e Inimigo de Criatura, com os campos `efeitosPorOpcao` e `magiaPorOpcao`.

## Contradições do livro

- **Caçador.** A Tabela 1-3 (p. 32) dá 6 PM por nível e "4 + Int" perícias. A página da classe (p. 50) dá 4 PM e "6 + Int". Usei a página da classe e registrei isso no campo `nota` da mecânica.
- **Cavaleiro.** Na tabela, a linha do 7º nível não tem a vírgula entre "Duelo +3" e "poder". Corrigi.
- **Druida.** O `periciasTexto` diz "Adestramento (Car) Atletismo (For)" sem vírgula. Mantive o texto literal; a lista da mecânica está separada.
- **Aventureiro Ávido.** A frase sobre Surto Heroico é ambígua. Ficou só como texto.
- **Forma Ágil Superior** mantém o tamanho Grande, como está escrito no livro.

## O que ficou só como texto ou resumo

Ficaram sem efeito automático:

- as Bravatas, as Armadilhas, as Posturas, as Missas e as Músicas;
- o bônus por escola de Especialista em Escola e de Mestre em Escola;
- Herança Aprimorada Dracônica e Rubra, e Herança Superior Rubra (+4 PM por poder da Tormenta);
- a proficiência na arma do deus em Abençoar Arma;
- as formas da Forma Selvagem;
- Caminho do Explorador e Mestre Caçador;
- as condições de Fúria, Duelo e Baluarte, que só aparecem como resumo com os valores do nível.

Flagelo dos Mares está marcado como não mágico, como diz o texto. Título custa "20 TO" (tibares de ouro), ficou como texto.

## Pendências para o integrador

O motor ainda precisa implementar:

- `magias.caminhos` e `soCom`;
- `parametro.tipo` 'escola' e 'opcao', com `efeitosPorOpcao` e `magiaPorOpcao`;
- `armaCond` com `alvo: 'fogo'` (Pistoleiro);
- o campo `devoto`;
- os `efeitos` em forma de função `(n, E)` em `poderesClasse` (Herança Aprimorada e Superior).

Duas observações sobre efeitos:

- O `pmNivel` de Poder Mágico conta por nível de arcanista, o que pede cuidado com multiclasse.
- Escudeiro usa `armaCond` com alvo "todas" mais `defesa` com armadura, e não `danoTodos` como no Ghanor.
