# classes-herois — relatório

Arquivos: `dados/fonte/classes-herois.texto.json` (coleções `classes`, `poderesClasse`, `regrasClasses`) e `js/dados/mec-classes-herois.js`. Gerador e rascunhos em `dados/fonte/_tmp/classes-herois/` (`node dados/fonte/_tmp/classes-herois/gerar.mjs`). `node ferramentas/validar.mjs classes-herois` dá 0 erros e 0 avisos. Simulei o `montar.js` em memória com todos os domínios (`_tmp/classes-herois/simular.cjs`, não grava nada) e não saiu nenhum problema das minhas classes.

## Contagens

**Heróis de Arton**
- Treinador (pp. 16–21): classe completa (tabela, 7 habilidades), 21 poderes, 22 truques do melhor amigo, regras de O Melhor Amigo (p. 20) e o quadro Mascotes (8).
- 14 variantes (pp. 22–45), cada uma uma classe completa com `varianteDe` e `regrasVariante`: alquimista, atleta, burguês, duelista, ermitão, inovador, machado de pedra, magimarcialista, necromante, santo, seteiro, usurpador, vassalo e ventanista. Os quadros também entram: Emulsões, O Sítio Sagrado, Além da Vida e da Morte, Ritual do Lich (com o poder exclusivo do necromante), Vassalo em Campanha e O Treinamento de um Vassalo.
- 288 poderes de classe novos (pp. 54–77) em `poderesClasse`, conferidos com a contagem do livro. Por classe: arcanista 20, bárbaro 20, bardo 20, bucaneiro 21, caçador 22, cavaleiro 20, clérigo 21, druida 22, guerreiro 21, inventor 20, ladino 20, lutador 20, nobre 20, paladino 21.
- 7 em `regrasClasses`: Classes Variantes (p. 22, com a Tabela 1-2), Magias Simuladas (p. 44) e 5 quadros de poderes (Poderes de Brado, Poderes de Paixão, Paixões e Resultados Significativos, Novos Efeitos de Golpe Pessoal, Combinações Desarmadas).

**Deuses de Arton**
- Frade (pp. 38–41): classe completa, 7 habilidades e 29 poderes. Os quadros Sacrários e Dom da Ressurreição e Frades entram também.
- Autoridade Eclesiástica alternativa (p. 22): está em `poderesClasse` com `classe: 'clerigo'`, `versaoAlternativaDe: 'autoridade-eclesiastica'`, `tambemFrade: true` e `porDivindade` (20 deuses).
- 46 em `regrasClasses`: Campeões dos Deuses, Ser Devoto, Classes Divinas, Devoção Ampla (regra opcional), Clérigos e Frades, 21 "Sacerdote de…", Autoridades Divinas, Druidas, 6 "Druida de…" (inclui o druida de Arton, com o fundamentalista), Paladinos, 9 "Paladino de…", o quadro Posso Servir a Mais de uma Divindade e a Linhagem Abençoada (p. 33, arcanista).

## Como o livro manda escolher os poderes nas variantes (Heróis p. 22)
- A variante "usa a mesma lista de poderes e serve para cumprir quaisquer pré-requisitos que exijam a classe básica".
- Não dá para fazer multiclasse entre a base e a variante.
- A escolha acontece na criação do personagem ou no 1º nível da classe, e é permanente.
- No JSON, as variantes têm `poderes: []`. A exceção é o necromante, com o Ritual do Lich, que é dele.
- Os poderes da base chegam pelo `montar.js`, que já os junta (`daBase`) e soma `{...mecDaBase, ...mecDaVariante}`.

## Decisões de leitura
- **Atributo-chave do treinador:** o livro não diz. Usei Carisma, porque Direcionar, Domar Criatura e os poderes usam Carisma.
- **Usurpador:** Carisma, que é o atributo das magias dele.
- **Necromante:** Inteligência, porque o texto diz "Seu atributo-chave para magias é Inteligência".
- **Vassalo:** não tem Poder de Cavaleiro aberto. Os poderes vêm de Valete, Guarda do Castelo, Cavaleiro do Reino, Sargento, Lorde, Conde, Duque, Conselheiro Real e Rei. No mec isso está como `semVagaDePoder: true` e uma escolha `poder` em cada uma dessas habilidades.
- **Tanga de Peles (machado de pedra):** o texto soma a Constituição na Defesa sem armadura e sem limite de nível. O +1 na Defesa no 3º, 7º, 11º, 15º e 19º vem numa frase separada e foi lido ao pé da letra, sem condição, como a Casca Grossa do lutador no domínio do LB.
- **Burguês:** o livro repete Diplomacia na lista de perícias, que já é fixa. No mec ela saiu da lista.
- **Meios de Produção:** o patamar foi calculado pelo nível na classe.
- **Escola de Tiro (duelista):** dá proficiência só com armas de fogo leves e de uma mão. O motor não tem proficiência parcial, então ficou no resumo.
- **Espiritualista (bárbaro):** "+1 PM a cada nível ímpar" não diz de qual nível. Ficou no resumo.
- **Magias simuladas sem atributo-chave no texto** (Primor Atlético, Perdição, Vestimenta da Fé): marcadas com `concede` e não com `{ t: 'magia' }`, como no domínio de distinções.

## Contradições e erros do livro
- A tabela chama de "técnica excêntrica" (inovador) a habilidade Técnica Revolucionária.
- A tabela chama de "vaso sagrado" (santo) a habilidade Vaso do Espírito.
- A tabela diz "vigilante das estradas" e a habilidade se chama Vigilante de Estradas.
- O burguês não recebe Poder de Nobre no 20º nível, só Magnata.
- Os valores –1 a –5 de Desmoralizar só aparecem na tabela.
- Erros de digitação mantidos literais: Disfarce Elaborado diz "penalidade de –3 PM"; Fada-Borboleta diz "custo … em –1" sem "PM"; Introdução Calorosa diz "uma ação a para se apresentar"; o título é "Obrigações & Restições".
- Corrigi "Mortosvivos" para "mortos-vivos" (Domínio sobre a Morte).

## O que ficou só no texto ou no resumo
- Melhor amigo e truques: só o número de truques vira escolha. As estatísticas do parceiro ficam no texto (p. 20).
- Cargas do magimarcialista, Sequência Especial, Ladainha, Usurpar, sacrários do frade, Dádiva da Fé e Truques de Capa: tudo de uso ativo.
- Necrologia: o bônus na CD só vale para necromancia, e o `cdMagias` do motor vale para todas as magias.
- Mascotes: os efeitos do Gekko, da Minivaca e do Ossinhos estão em `poderesClasse.treinador.mascote.porOpcao`.
- Autoridade Eclesiástica: os efeitos de Marah, Allihanna, Azgher, Kallyadranoch, Tanna-Toh, Aharadak e Lena estão em `porDivindade`.

## Para o integrador (o motor ainda não faz)
- `defesaSomaAtr` existe em `regras.js`, mas não está na lista do validador. A condição `semArmadura` também não é tratada pelo `condicaoOk`. É disso que a Tanga de Peles precisa.
- `magias.aprende: 'nenhuma'` (usurpador): hoje `magiasDaClasseNoNivel` daria n–1 magias.
- Campos novos que o motor ainda não lê: `magias.escolasFixas` / `escolasProibidas` / `simuladas`, `poderesExcluidos` (ermitão e usurpador), `armasPermitidas` (machado de pedra), `soProficienteSuperior` (inovador), `substituiAtributo` (usurpador) e `devoto.proibido`.
- `concede` pode ser uma lista (Capitão do Reino).
- Nos poderes de classe, as escolhas de magia são `escolhas` (Truque de Palco, Elo com a Natureza Maior, Espiritualista). Hoje `regras.js` só lê `efeitos` dos poderes.
- A Autoridade Eclesiástica alternativa aparece junto com a do LB na lista do clérigo. Falta decidir se uma substitui a outra.
- A Linhagem Abençoada (Deuses p. 33) pode coincidir com o domínio do arcanista e das linhagens.
- "Outros Devotos" (Deuses pp. 34–35) ficou para o domínio de divindades.
