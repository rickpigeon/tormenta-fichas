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
| **Dragão Brasil** (DB) | o samurai: 7 habilidades, 26 poderes e as 42 opções de Despertar Ancestral, com a arma ancestral funcionando no passo Equipamento. O texto vem da página do Tormenta Collab Wiki, que não diz a edição da revista; as referências aparecem como "DB" e abrem a página. |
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
- objetivos heroicos e papéis no grupo (com a regra da mesa de mais de um papel; veja Decisões de regra).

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
- **Devoto Verdadeiro** (Skyfall p. 30): no 2º nível a trilha abre duas vagas com os poderes da deusa escolhida, e o Avançado abre a terceira no 5º. **Regra da mesa (26/12):** a lista da deusa é a mesma da Devoção com o mapa do documento "Deusas de Skyfall x Deuses de Tormenta20 e Deuses Menores": os três poderes dela e os dos deuses do Panteão e dos deuses menores que o mapa põe sob ela, só dos livros ligados (A Arquiteta tem 36, A Ordem 24, A Vida 20). A vaga tem os mesmos botões por deus da aba Concedidos e mostra de quem vem cada poder. Os poderes que o personagem já tem pela devoção saem da lista. O livro troca um dos poderes por um poder geral quando o personagem já tinha um dos três ("se já possuía um dos poderes, recebe o segundo e um poder geral"); com a lista maior, a vaga só vira poder geral quando não sobra nenhum poder da lista. As vagas não pedem devoção, porque a trilha já faz do personagem devoto da deusa: os poderes não aparecem bloqueados para quem não escolheu divindade no passo Devoção. As vagas ficam em `trilha.devoto-verdadeiro:concedido-1`, `:concedido-2` e `trilha.devoto-verdadeiro.avancado:concedido-3`. **Oração Devota** dá o Orar do paladino: a magia divina de 1º círculo fica guardada na própria vaga de poder, como em qualquer poder com escolha.
- **Linhagem Abençoada do feiticeiro** (Deuses p. 33): entra como quarta linhagem do arcanista feiticeiro (antes só existia dentro do Herdeiro Ancestral do Skyfall). A básica pede um deus maior (escolha permanente) e uma magia divina de 1º círculo, com Car, e deixa o feiticeiro aprender magias divinas de 1º círculo como magias de feiticeiro (2º e 3º com Herança Aprimorada; 4º e 5º com Herança Superior). O livro dá o poder concedido "no 2º nível"; por ser habilidade de classe, o app conta o nível de arcanista (LB p. 35: o multiclasse tem "as habilidades de um arcanista de 3º nível e de um paladino de 1º nível"), então quem entra no arcanista mais tarde recebe o poder no 2º nível de arcanista, não no 1º. O poder não pede devoção e a lista é a do deus escolhido (para uma deusa do Skyfall, com os deuses do mapa da mesa). A magia divina aprendida assim continua divina: não pede o teste de Misticismo de armadura das magias arcanas (LB p. 171); o mestre pode decidir o contrário. Com o livro Deuses de Arton desligado, o app avisa. A redução de –1 PM da Herança Aprimorada (círculo até a Sab) e a magia trocável da Superior ficam só no texto; o +1 em Sab da Superior é aplicado.
- **Origem Duplo Feérico** (Atlas p. 474): o personagem escolhe uma classe que não é a sua e uma habilidade de 1º nível dela. A classe é proibida também na forma de variante: um guerreiro não escolhe o inovador, que é variante de guerreiro. Com outra classe por multiclasse, a família dela também sai da lista. Se a habilidade for Magias, o personagem aprende uma magia de 1º círculo do tipo da classe, com o atributo-chave dela para a CD, e ganha +1 PM, sem somar o atributo ao total de PM, como diz o livro. A arcanista pode usar Inteligência ou Carisma. Qualquer outra habilidade entra na ficha como se o personagem tivesse 1 nível naquela classe, e as escolhas dela, como Caminho do Arcanista ou os truques do Melhor Amigo, ficam no passo Origem. O Especialista do ladino fica no passo Perícias.

- **Complicação de classe na variante** (Heróis p. 22, 282): os níveis de uma variante contam como da classe-base. O alquimista com Trabalhador Ocupado (complicação de inventor) não perde mais o poder da complicação.
- **Poder da complicação** (Heróis p. 282): "quando você cria seu personagem… deve preencher seus pré-requisitos". O app confere no 1º nível, como os poderes da origem, mesmo para quem começa mais alto pela idade. Um poder que pede 5º nível (Ás da Cozinha) vai numa vaga de nível.
- **Tesoureiro** (Heróis p. 295): "+1 em Nobreza ou em um Ofício". Cada especialidade de Ofício é uma perícia (LB p. 121), então o app pede qual Ofício. A opção antiga, "Ofício" sem especialidade, dava +1 em todos e agora volta como escolha pendente.
- **Perícia da trilha já treinada** (Skyfall p. 24): a trilha começa no 2º nível, depois das perícias do 1º. Quando a classe já treinou a perícia da trilha (Guerra do nobre e do Comandante), ela ganha +2 em vez do aviso "escolhida duas vezes".
- **Itens mágicos comprados:** um item mágico com preço de tabela pode sair do dinheiro quando você marca "comprado agora" (LB p. 326: raros em lojas; leilões das metrópoles, LB p. 273). Poção e pergaminho (T$ 30 × PM², LB p. 333) também têm quantidade. Sem a marca, o item continua "já tinha" e não custa nada.
- **Item anotado à mão** pode ter preço (campo "T$ pagos"), que sai do dinheiro: emulsões fabricadas, granadas fora da tabela, ingredientes de culinária.
- **Vender itens na criação:** o botão Vender, na Mochila, vale para o que o personagem já começa tendo: o kit (mochila, saco de dormir, traje de viajante), as armas e a armadura iniciais, o escudo leve, os itens da origem, o item do Espólio e os itens que ele já tinha. Equipamento sai pela metade do preço de tabela (LB p. 140: "vendê-los pela metade desses preços"); um item superior que ele já tinha conta as melhorias e o material (Tabela 3-7, LB p. 164). Joias, gemas, mercadorias e obras de arte da origem são riquezas, com valor de venda próprio (LB p. 330), e saem pelo valor escrito na origem: Joia de família T$ 300 (Aristocrata, LB p. 86), mercadorias T$ 100 (Mercador) e gemas T$ 100 (Minerador, LB p. 93), e as do Atlas (pp. 472–478). A joia falsificada do Charlatão não tem valor real e não é vendida; os ingredientes de gorad (T$ 36) são comida e saem pela metade. Negociação (Mercador, LB p. 93) e Comerciante (inventor, LB p. 70) vendem 10% mais caro; são fontes diferentes, então quem tem os dois soma +20% (LB p. 226). A barganha de Diplomacia (LB p. 118) pede teste e fica com o mestre. Não entram: compras (é só tirar da lista), itens anotados à mão, itens sem preço, itens superiores de habilidade de classe (Protótipo, Fabricar Item Superior, Do Bom e do Melhor, Cavaleiro do Reino), o lote de itens alquímicos, um item que já tinha com encantos (preço com o mestre) e um marcado "comprado agora". A venda guarda o item que estava naquela vaga: se você trocar a arma ou a armadura depois, a venda antiga deixa de valer.
- **Não contar carga** é **regra da mesa**, desligada por padrão, no passo Equipamento: a carga continua anotada, sem sobrecarga nem aviso, para a mesa que ignora peso.
- **Papéis no grupo** (28/12/2026): o livro diz "Nenhum jogador pode assumir mais de um papel" (Heróis p. 294). Na mesa, cada jogador pode marcar mais de um (**regra da mesa**).
  - Há um papel que não é do livro, **Poder extra (só pro chicoteado)**. Ele dá um poder geral à escolha, com os pré-requisitos normais.
  - **Regra da casa**, uma caixa no bloco dos papéis, desligada por padrão. Com ela, os papéis do livro não dão o bônus deles (Heróis pp. 294–295). Cada um dá um treinamento à escolha:
    - uma perícia (Ofício por especialidade, como no Tesoureiro);
    - ou uma proficiência: armas marciais, armas de fogo, armaduras pesadas, escudos, ou uma arma exótica. São as opções do poder Proficiência (LB p. 129). A arma exótica é uma arma só, porque "exigem treinamento específico" (LB p. 142), e só para quem já tem armas marciais; sem elas, a ficha avisa.
  - O Poder extra não muda com a regra da casa. Desligar a caixa volta aos bônus do livro sem perder as escolhas feitas.
  - Fichas salvas com um papel só continuam valendo. O papel e a escolha dele passam para o formato novo ao abrir.

### Samurai (Dragão Brasil)

A página do wiki deixa algumas coisas em aberto. O app lê assim:

- **Atributo-chave [Adição]:** a página não diz. O app usa Sab e For: as CDs da classe são todas "CD Sab" (Kiai Estremecedor, Avalanche Súbita, Venha Cá) e Luta é a perícia de ataque. A ficha avisa.
- **Arma ancestral:** a katana superior entra no passo Equipamento, sem preço e sem venda. As melhorias seguem a tabela da classe (1 no 1º nível, 2 no 4º, 3 no 6º, 4 no 8º) e os encantos a Arma Espiritual (1 no 10º, 2 no 12º, 3 no 14º). Material especial conta como uma melhoria, porque "fabricar um item de material especial é uma melhoria" (LB p. 166). O teto de T$ 500 só é conferido enquanto a arma tem uma melhoria (antes do 4º nível): é a arma com que o samurai "começa o jogo".
- **Ronin** libera outro tipo de arma para a arma ancestral; sem ele, a ficha avisa se ela não for katana. **Daisho** dá a wakizashi, que no app é a espada curta (Heróis p. 277: "uma espada curta normal, wakizashi").
- **Despertar Ancestral:** cada uma das 42 opções é um poder à parte ("escolhendo uma nova opção como um novo poder"), e a ficha avisa se houver dois no mesmo patamar. Os pré-requisitos "arma ancestral X" são conferidos com as melhorias, o material e os encantos de qualquer arma ancestral da ficha. "Arma ancestral de arremesso" é o encanto Arremesso.
- **Na ficha:** Olhar Assustador, Honra Inabalável, Emblema do Império de Jade, Iaijutsu, Ataque Disciplinado, Espírito Incisivo, Shogun e Essência Marinha mudam os números. Kyudo põe Sab no ataque à distância quando for maior que Des (o dano com Estilo de Disparo fica no texto). Avalanche das Três Mãos entra no dano de armas de duas mãos; na katana, que pode ser usada com as duas mãos (LB p. 148), vira nota no ataque. O resto (Grito de Kiai, Serenidade dos Kami e os poderes que dependem dela, os Kiais) é ativável e fica no texto.
- **Erros de digitação da página** corrigidos no texto: "corpo à corpo", "Guerra é Nobreza", "(CD) 10)", "gastar 1 PM projetar", "critico", "Artistica", "caligrafo", vírgulas no lugar de ponto final e o asterisco de "penetrante*". A lista completa está em `_correcoes`, no começo de `dados/fonte/classes-db.texto.json`.

O que não está em livro nenhum aparece marcado como **[Adição]**. Hoje são dois casos: a idade inicial do frade e do treinador, que a tabela do LB p. 108 não traz (o app usa a do clérigo para o frade e a dos combatentes para o treinador), e o atributo-chave do samurai.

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

O tema gótico tem um jogo próprio de 14 ícones de passo (nomes `g_*` no bloco), desenhados para este app com o kit do estilo linear da Kubai: portal ogival (Início), d20 (Atributos), brasão (Raça), elmo (Classe), carta (Origem), cálice (Devoção), lanterna (Trilha), chave mestra (Perícias), chama (Poderes), baú (Equipamento), grimório (Magias), espada (Ataques), ampulheta (Toques finais) e coroa (Ficha e PDF). O desenho está em `ferramentas/icones-goticos/gotico.mjs` e cada ícone pronto num `.json` da mesma pasta, que o `icones.mjs` lê junto com os da Kubai. Para mudar um: copie a pasta `styles/line` do kubai-icons para um lugar de trabalho, ponha o `gotico.mjs` em `set/` e registre-o em `set/index.mjs`, confira com `node check.mjs --only <nomes>` e gere os `.json` com `node ferramentas/icones-goticos/exportar-app.mjs <pasta>` rodado de dentro da cópia; depois copie os `.json` para cá e rode o `icones.mjs`. A navegação e o selo do passo saem com os dois ícones (`icPasso`, classes `ic-comum` e `ic-gotico`) e o CSS mostra um só, porque trocar de tema não redesenha a tela; a impressão usa sempre o comum.

O visual (`css/estilo.css`) sai todo dos tokens do topo do arquivo, com os três temas. O único ornamento é o losango dourado: ele marca o item escolhido nas listas e nos cartões e abre o filete sob o título de cada passo. O grão de papel é uma camada fixa (`body::after`) que não recebe clique. O app redesenha o passo inteiro a cada clique; para o pulinho de confirmação cair só no botão clicado, o clique guarda o `data-foco` dele em `ui.tocou` e, se o botão voltar marcado, ele ganha a classe `.tocou`. A entrada de um passo (selo, título e filete) tem de caber nos 700 ms em que `main` fica com a classe `entrando`. Com movimento reduzido, nada desliza nem pula; a troca de passo vira um esmaecer.

O botão de tema do topo passa pelos três em roda (claro, noturno, gótico) e mostra o ícone do próximo; a escolha fica no `localStorage` (`tormenta-fichas:tema`), e o script do `<head>` do index.html a aplica antes de pintar. O tema gótico é um salão de castelo à noite, com o clima de um HUD de jogo de ação gótico. A inspiração é só de clima: tudo é CSS feito aqui, sem arte, fonte ou marca de jogo nenhum. Os tokens dele ficam junto dos outros; as peças próprias, numa seção no fim do arquivo:
- a moldura de filigrana (`--filigrana`, um SVG em `border-image` de 18 px) nos cartões de leitura;
- o selo do passo e a conta do passo atual como gema carmesim em losango;
- PV e PM do painel como barras de sangue e de mana, com ponta em losango quando o painel está na lateral;
- o conteúdo do passo num painel de couro escuro com moldura de ouro (`main::before`, um SVG de 216 px em `border-image` com fatia de 72: losango e volutas nos cantos) e entalhe no meio das bordas de cima e de baixo (`main::after`); no celular a moldura cai para 2/3;
- as opções das listas como faixas escuras que se apagam para a direita; a escolhida é uma faixa preta com seta e losango de ouro saindo dos dois lados;
- o controle segmentado comum como abas de couro (a escolhida sobe e clareia); os filtros `.segmentos.discretos` ficam como botões;
- o pé do passo como barra de teclas: cada seta numa tecla quadrada de fio dourado (a de avançar em carmesim) e o nome do passo em versalete;
- os seis atributos do painel e da ficha numa placa só, de pontas em bico, com fios de ouro entre os valores;
- losango de ouro no lugar da bolinha das listas dos textos de regra.

A impressão usa sempre o tema claro. A tela de abertura (`.abertura`, no index.html) cobre a página enquanto os scripts de dados carregam e vale nos três temas. Quem a tira é o script do fim do `<body>`, que roda mesmo se outro script falhar. Sem JavaScript, um `<noscript>` a esconde.

## Créditos e licenças

- **Tormenta20** e seus suplementos são da **Jambô Editora**; regras e textos pertencem a ela e aos autores. Este é um projeto de fã, sem ligação com a editora.
- O **Guia de Deuses Menores** (v1.1, 2025) também é da Jambô; o texto entrou pelo documento da mesa, com as páginas do Guia.
- O **samurai** foi publicado na revista *Dragão Brasil* (Jambô). O texto vem da página [Samurai (Dragão Brasil)](https://tormenta-collab.fandom.com/pt-br/wiki/Samurai_(Drag%C3%A3o_Brasil)) do Tormenta Collab Wiki, sob CC-BY-SA; `dados/fonte/classes-db.texto.json` segue a mesma licença.
- **Skyfall RPG** é da **Capycat Games**, publicado sob a OGL. O livro em HTML está em [rickpigeon.github.io/skyfallpdf](https://rickpigeon.github.io/skyfallpdf/).
- **Ficha editável:** versão da comunidade "Submundo de Valkaria", editada por Vinicius Soares Lima (v3.0).
- [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT).
- Fontes Alegreya Sans e Cinzel (SIL Open Font License, em `assets/fontes`).
- Ícones Kubai (MIT, em `assets/LICENSE-kubai-icons.txt`).
