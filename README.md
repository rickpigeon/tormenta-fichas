# Tormenta Fichas

Assistente de criação de personagens de **Tormenta20** (Jambô), passo a passo, do 1º ao 20º nível, que no fim preenche a **ficha em PDF editável**. Usa todos os livros da linha, as regras opcionais do *Heróis de Arton* e, se você marcar, o suplemento **Skyfall RPG**.

O app aplica sozinho o que raça, classe, origem, devoção e itens concedem: atributos, PV, PM, perícias, proficiências, Defesa, ataques, magias, CD e carga. Você só faz as escolhas que as regras pedem. Cada regra mostra o livro e a página.

## Como usar

Abra o `index.html` num navegador atual (testado no Edge). Não precisa instalar nada nem ter internet: o PDF da ficha, as fontes e os textos dos livros estão dentro da pasta.

- O progresso fica salvo no navegador. **Salvar** (no topo) baixa a ficha em `.json`; **Abrir** carrega esse arquivo em qualquer computador.
- Há tema claro e noturno. O app segue o modo do sistema; o botão de lua/sol troca, e a escolha fica salva no navegador.
- Os passos são os do livro básico (LB p. 14), com Devoção e Ataques à parte: Início, Atributos, Raça, Classe, Origem, Devoção, Trilha (só com o Skyfall), Perícias, Poderes, Equipamento, Magias, Ataques, Toques finais e Ficha e PDF. O painel da direita mostra a ficha ao vivo e as pendências.
- No último passo, **Baixar PDF editável** preenche a ficha. Os campos continuam editáveis em qualquer leitor de PDF. Se quiser, o PDF ganha páginas de anexo com o texto completo de habilidades, poderes, magias e itens.

### Skyfall

A primeira coisa do passo Início é a caixa **Estou usando o Skyfall RPG**. Marcada, ela acrescenta ao jogo:

- os 12 **legados** no passo Raça, com os poderes de legado da criação, o dom e a melancolia;
- as 3 **maldições**, também no passo Raça, mais a maldição **Retornado**, material da mesa (veja abaixo);
- as 16 **trilhas**, num passo próprio, **Trilha**, que aparece na barra entre Devoção e Perícias. A trilha entra na ficha no 2º nível (Skyfall p. 24); no 1º, dá para escolher antes e ela fica guardada até o personagem subir. No 5º nível, membro avançado ou uma segunda trilha;
- os poderes de legado, de maldição e de trilha nas vagas de poder por nível;
- as 10 **deusas** de Opath no passo Devoção, com dogmas, ritos e expiação;
- o **mapa da mesa** deusas × deuses de Arton: cada deusa oferece, além dos três poderes concedidos dela, os poderes dos deuses do Panteão e dos deuses menores (de Deuses de Arton e do Guia de Deuses Menores, se estiverem ligados) que o mapa põe sob ela (A Arquiteta, por exemplo, reúne Tanna-Toh, Arsenal, Wynna e 8 deuses menores, 36 poderes ao todo). A quantidade de poderes que o devoto recebe não muda;
- os **Pontos de Sombra e de Catarse**, os **idiomas** de Opath (comum e mais 1 + Inteligência), as linhagens novas do feiticeiro, as armas, os itens e os materiais especiais.

Todo "Skyfall p. N" do app é um link para a página certa do livro em HTML, em [rickpigeon.github.io/skyfallpdf](https://rickpigeon.github.io/skyfallpdf/). Desmarcar a caixa tira o conteúdo do Skyfall das listas e desfaz as escolhas que dependiam dele.

## O que cobre

| Livro | O que entra |
|---|---|
| **Tormenta20, Jogo do Ano** (LB, v1.3) | 17 raças, 14 classes, 35 origens, 197 poderes gerais, 20 deuses maiores, 198 magias, equipamento, melhorias, materiais especiais e 137 itens mágicos. Vale sempre. |
| **Heróis de Arton** | 5 raças, o treinador e as classes variantes, 30 origens, 169 poderes, 36 distinções, 22 magias, 95 itens mágicos e as regras opcionais |
| **Deuses de Arton** | o frade, 78 poderes, 23 distinções divinas, 3 deuses menores, 29 magias, 37 itens, Devoção Ampla e devotos fundamentalistas |
| **Guia de Deuses Menores** | 60 deuses menores e seus 60 poderes concedidos, com natureza e status divino |
| **Ameaças de Arton** | 28 raças jogáveis, 31 poderes, 7 magias e itens do bazar |
| **Atlas de Arton** | 66 origens regionais e 16 itens mágicos |
| **Coração de Rubi** | os itens mágicos e o poder da campanha |
| **Skyfall RPG** (opcional) | veja acima |

No total são 62 raças e legados, 30 classes, 131 origens, 567 poderes gerais e de grupo, 1.218 poderes de classe, 93 divindades (20 maiores, 63 menores e 10 deusas do Skyfall), 59 distinções, 256 magias, 301 itens mágicos, 546 itens de catálogo, 22 materiais e 131 encantos. No Início, cada livro (menos o básico) pode ser desligado e sai das listas.

**Do 1º ao 20º nível.** O nível muda:
- PV e PM;
- metade do nível e o treino nas perícias (+2 / +4 / +6, Tabela 1-4);
- as habilidades da tabela de cada classe, com os valores do nível, e as escolhas que elas pedem;
- uma vaga de poder por nível a partir do 2º. Ela recebe um poder da classe ou um poder geral e, quando cabem, um poder de distinção, de trilha, de legado ou de maldição. O pré-requisito é conferido no nível da vaga, e o Aumento de Atributo vale uma vez por patamar para o mesmo atributo;
- as magias conhecidas, o círculo máximo, a CD e o limite de PM;
- o dinheiro: acima do 1º nível, a Tabela 3-1 substitui os T$ 4d6 (LB p. 140).

**Multiclasse** (LB p. 35), no passo Classe:
- PV de nível seguinte no 1º nível de uma classe nova;
- perícias e proficiências só da classe do 1º nível;
- habilidades e vagas de poder pelo nível em cada classe;
- magias separadas por classe, cada uma com sua lista e seu círculo;
- no PDF, o campo Classe fica "Guerreiro 4 / Arcanista 1".

**Regras opcionais** (Heróis pp. 280–295), cada uma ligada no Início:
- atributos variados: clássica, épica, Valkaria, Khalmyr, Nimb e pontos variados, com rolagem no app ou dados digitados;
- raças abertas e devoções abertas;
- complicações, que dão um poder extra;
- idades variadas, com faixa etária, níveis a mais e complicações de idade;
- objetivos heroicos e papéis no grupo.

Sem a regra de idades variadas, vale o envelhecimento do LB p. 108, aplicado pela idade digitada nos Toques finais. O botão de rolar a idade usa a tabela da classe.

**Devoção.** O app confere quem pode ser devoto de quem (LB p. 96, Deuses p. 34). Aplica a Devoção Ampla do Panteão, do paladino do bem e do druida de Arton, e o devoto fundamentalista (Deuses p. 11). Também mostra obrigações e restrições e pede os poderes concedidos.

**Deuses menores** (Deuses pp. 229–231; Guia p. 4):
- cada um oferece um único poder concedido;
- clérigo, druida, paladino e frade, que teriam dois, recebem no lugar do segundo PM igual a 1 + o status divino, limitado pelo nível;
- clérigos e frades servem a qualquer deus menor; druidas e paladinos, aos que trazem a classe entre os devotos. O paladino é o paladino único do deus;
- Sartan não é permitido para jogadores (Guia p. 42).

**Equipamento e itens.**
- Equipamento inicial pela classe (LB p. 140), itens da origem, loja e carga (LB p. 141).
- Itens que o personagem já tem: superiores com melhorias, de material especial, encantados e mágicos.
- Os efeitos desses itens entram na ficha. Bônus de itens na mesma característica não se somam (LB p. 226), e só 4 itens vestidos dão benefício.

**Ataques.** Cada arma traz o ataque pronto. Você escolhe quais vão para as 5 linhas da ficha e pode montar ataques com ajustes ou escrever um à mão.

## Decisões de regra

Quando o livro se contradiz, o app segue uma das versões e avisa na ficha:

- **Caçador:** a Tabela 1-3 (LB p. 32) diz 6 PM por nível e "mais 4" perícias; a página da classe (LB p. 50) diz 4 PM e "mais 6". O app segue a página da classe.
- **Origem Fazendeiro:** a entrada diz só "Ofício"; a Tabela 1-19 (LB p. 87) diz "Ofício (fazendeiro)". O app segue a tabela.
- **Distinções** (Heróis p. 104): a admissão é narrativa e acontece em jogo. O app libera os poderes de distinção nas vagas a partir do 5º nível e lembra que o mestre precisa confirmar. Começar num nível alto não dá distinção automática.
- **Poder único da origem** (LB p. 85): continua exigindo os pré-requisitos e só pode ser escolhido com aquela origem.
- **Círculo máximo do deus menor** (Deuses p. 230): devotos em classe divina só lançam até o círculo que o deus oferece, mas o livro não traz a tabela. O app avisa quando o círculo da classe passa do status divino do deus. A regra "status N = até o Nº círculo" vem do exemplo da p. 230 (status 2 não dá o 4º círculo); confira com o mestre.
- **Fundamentalista de deus menor:** o deus só tem um poder, então o poder adicional do fundamentalista não tem de onde vir. O app não dá a vaga extra e avisa.
- **Mapa deusas × deuses de Arton:** não é regra de livro. Vem do documento da mesa "Deusas de Skyfall × Deuses de Tormenta20 e Deuses Menores" e aparece no app como "regra da mesa".
- **Maldição Retornado:** também não é do livro. Vem do documento de apoio da mesa "Maldição: Retornado" (2ª versão, 22/12/2026). Ela substitui a 1ª versão, "Maldição: Esqueleto" (v4), que já tinha sido renomeada para Retornado. As duas habilidades agora são **Não Vida**, que junta Natureza Esquelética e Preço da Não Vida da 1ª versão, e **Memórias Póstumas**, que deixou de ser poder. Ficaram 4 poderes: Armadura Óssea, Explosão Óssea, Manipulação Esquelética e Ossos Afiados. Ela entra com o Skyfall, segue as regras de maldição do livro (Skyfall p. 22) e aparece no app como "regra da mesa", sem link para o livro. Os ids dos poderes terminam em `-retornado`, para não se confundirem com os poderes de osteon de Heróis que têm o mesmo nome (Explosão Óssea, Manipulação Esquelética, Ossos Afiados). Em Memórias Póstumas você escolhe, no passo Raça, uma perícia treinada (de qualquer lista), um poder do seu legado ou um poder concedido da sua divindade; o poder é escolhido no passo Poderes. Uma ficha salva com o poder antigo Memória Póstuma mostra um aviso, e a vaga volta a pedir um poder.
- **Herdeiro Ancestral** (Skyfall p. 32): a trilha manda escolher "uma linhagem de feiticeiro". O app oferece as de T20 e as do Skyfall. As de T20 são Dracônica, Feérica e Rubra (LB p. 39) e, com Deuses de Arton ligado, Abençoada (Deuses p. 33). As do Skyfall são Demoníaca, Celeste e Titânica (Skyfall p. 32). A linhagem dá o benefício básico no 2º nível, com as escolhas dela: o tipo de dano, a magia, o poder da Tormenta, o deus. O membro avançado recebe o benefício aprimorado no 5º nível. Na tela, as linhagens aparecem em cartões separados por livro ("Tormenta20" e "Skyfall"), cada um com a página e o que dá. As escolhas de cada linhagem ficam guardadas à parte (`trilha.herdeiro-ancestral:feerica-magia`, `:abencoada-deus`…): trocar de linhagem não leva a magia nem o poder de uma para a outra. As magias da linhagem usam Carisma, como as do feiticeiro. Na Abençoada, a lista de "deus maior" traz os 20 deuses maiores de T20 e, como a trilha é do Skyfall, as deusas de Opath; a deusa oferece os poderes dela e os dos deuses de Arton ligados a ela no mapa da mesa. O poder concedido vem já ao entrar na trilha, que começa no 2º nível, e não exige devoção, como diz o livro. A Linhagem Abençoada ainda não está no caminho do feiticeiro do arcanista.
- **Origem Duplo Feérico** (Atlas p. 474): o personagem escolhe uma classe que não é a sua e uma habilidade de 1º nível dela. A classe é proibida também na forma de variante: um guerreiro não escolhe o inovador, que é variante de guerreiro. Com outra classe por multiclasse, a família dela também sai da lista. Se a habilidade for Magias, o personagem aprende uma magia de 1º círculo do tipo da classe, com o atributo-chave dela para a CD, e ganha +1 PM, sem somar o atributo ao total de PM, como diz o livro. A arcanista pode usar Inteligência ou Carisma. Qualquer outra habilidade entra na ficha como se o personagem tivesse 1 nível naquela classe, e as escolhas dela, como Caminho do Arcanista ou os truques do Melhor Amigo, ficam no passo Origem. O Especialista do ladino fica no passo Perícias.

O que não está em livro nenhum aparece marcado como **[Adição]**. Hoje é um caso só: a idade inicial do frade e do treinador, que a tabela do LB p. 108 não traz. O app usa a do clérigo para o frade e a dos combatentes para o treinador.

## O que fica com o mestre

O app não calcula parceiros, domínios, bases, culinária, combate avançado nem efeitos que dependem da cena ("uma vez por aventura", "contra devotos de…"). Esses efeitos aparecem como texto na ficha e no anexo. Pré-requisitos que o app não consegue conferir sozinho, como "ter derrotado um dragão", ficam marcados com "?" para o mestre decidir.

## Para quem for mexer no código

É um site estático com JavaScript clássico, sem etapa de build, para abrir direto do disco (`file://`).

- `js/dados/gerado.js`: textos dos livros, gerados por `ferramentas/montar-dados.mjs` a partir de `dados/fonte/*.texto.json`.
- `js/dados/mec-*.js`: a mecânica, ou seja, os efeitos que o app calcula e as escolhas que cada raça, classe, origem, poder e item pede. `montar.js` junta texto e mecânica.
- `js/regras.js`: o motor. Recebe as escolhas e devolve a ficha calculada, com pendências e avisos.
- `js/app.js`: os passos e o painel. `js/pdf.js`: o preenchimento do PDF com [pdf-lib](https://pdf-lib.js.org).

Testes (Node 20 ou mais novo):

```
node ferramentas/testar.mjs        # personagens conferidos à mão contra os livros
node ferramentas/testar-pdf.mjs    # gera fichas em PDF e lê os campos de volta
node ferramentas/validar.mjs       # confere os textos e a mecânica dos dados
```

Depois de mudar qualquer arquivo de `js/` ou `css/`, rode `node ferramentas/versao.mjs`. Ele troca o `?v=` dos scripts no `index.html`, e o navegador lê os arquivos novos em vez de uma cópia antiga guardada.

`ferramentas/importar-deuses-menores.mjs "<documento.html>"` relê o documento da mesa e regrava `dados/fonte/deuses-menores.texto.json`: os 60 deuses do Guia, os poderes, o mapa deusas × deuses de Arton e os quadros de regra. Os deuses do Panteão e os 3 de Deuses de Arton continuam com o texto dos próprios livros.

`ferramentas/fatiar.mjs` recorta o texto literal de cada entrada do texto bruto dos livros. Ele precisa da cópia local dos livros convertidos; sem ela, edite os `.texto.json` à mão e rode `montar-dados.mjs`.

Os ícones (Kubai Line, variante line-duo) ficam no bloco `// <ícones>` de `js/app.js`. Para trocar ou acrescentar um, edite a lista em `ferramentas/icones.mjs` e rode `node ferramentas/icones.mjs <pasta do repositório kubai-icons>`. O traço acompanha o peso do texto ao lado: 2 no texto normal, 2,25 nos botões (pelo CSS) e 2,5 ao lado de negrito (`ic(nome, true)`).

## Créditos e licenças

- **Tormenta20** e seus suplementos são da **Jambô Editora**; regras e textos pertencem a ela e aos autores. Este é um projeto de fã, sem ligação com a editora.
- O **Guia de Deuses Menores** (v1.1, 2025) também é da Jambô; o texto entrou pelo documento da mesa, com as páginas do Guia.
- **Skyfall RPG** é da **Capycat Games**, publicado sob a OGL. O livro em HTML está em [rickpigeon.github.io/skyfallpdf](https://rickpigeon.github.io/skyfallpdf/).
- **Ficha editável:** versão da comunidade "Submundo de Valkaria", editada por Vinicius Soares Lima (v3.0).
- [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT).
- Fontes Alegreya Sans e Cinzel (SIL Open Font License, em `assets/fontes`).
- Ícones Kubai (MIT, em `assets/LICENSE-kubai-icons.txt`).
