# Origens: relatório

Arquivos: `dados/fonte/origens.texto.json` (gerado por `dados/fonte/_tmp/origens/gerar.mjs` a partir de `ferramentas/fatiar.mjs`) e `js/dados/mec-origens.js`. Conferência extra: `node dados/fonte/_tmp/origens/conferir.mjs` (lista do LB × texto, poderUnico, refs de itens). `node ferramentas/validar.mjs origens`: 0 erros, 1 aviso (`regraOrigens` é objeto, não lista, como pedido).

## Contagens

| Livro | Páginas | Origens | Observação |
|---|---|---|---|
| Tormenta20 (LB) | 85–95 | 35 `comum` | 35 poderes únicos em `poderes` (grupo `destino`, `origem: <id>`) |
| Heróis de Arton | 46–53 | 30 `heroica` | quadro Ofícios Variados (p. 49) em `regraOrigens.heroica.quadros` |
| Atlas de Arton | 470–479 | 66 `regional` | `regiao` pela tabela da p. 473; 5 origens com `quadros` |
| Ameaças, Deuses, Coração de Rubi | — | 0 | nenhuma origem jogável. Só há regras de raça (ex.: Ameaças p. 135, raça "sem direito a escolher uma origem") e dicas |

`regraOrigens` (objeto): `comum` (LB p. 85), `suaPropriaOrigem` (LB p. 95), `heroica` (Heróis p. 46), `regional` (Atlas p. 470, com o quadro Personagens Puristas p. 472).

## Campos do texto

Cada origem tem `descricao`, `itensTexto` e `beneficiosTexto` no lugar de `texto`. As do LB têm `poderUnico {id, nome, pagina, texto}`. As do Atlas têm `regiao` (nomes da tabela, separados por vírgula), `regioes` (lista) e `regiaoCabecalho` (como aparece impresso sobre a entrada: "Supremacia", "Uivantes", "sanguinárias"…). O poder Herança tem `repetivel: true` (LB p. 91: pode ser escolhido duas vezes).

## Decisões de leitura

- Legendas de arte que caíam no meio do texto foram retiradas (5 no LB). A Tabela 1-19, que cortava a entrada do Artista, também saiu.
- Os quadros que cortavam entradas foram separados e o texto voltou para a origem: Ofícios Variados → Citadino Abastado, Alikunhá → Itens do Assistente Forense, Personagens Puristas → Benefício e Itens do Catador da Cidade Velha.
- No Membro de Guilda, a pergunta partida pela legenda voltou a ser um parágrafo só.
- Erros do PDF corrigidos: um "e" solto no fim do benefício do Descendente Colleniano; "atributochave" virou "atributo-chave" (Tatuagem Mística); "1o círculo" virou "1º círculo".
- Nomes com caixa trocada no título foram normalizados: Sangue Azul, Dom Artístico, Quebra-Galho, Descendente Colleniano, Aspirante a Herói.

## Contradições e lacunas do livro (leitura escolhida)

- **Fazendeiro** (LB p. 90): a entrada diz "Ofício", a Tabela 1-19 diz "Ofício (fazendeiro)". Segui a tabela.
- **Carpinteiro de Guilda** (Heróis): o benefício dá Ofício (artesão), os itens dão instrumentos de Ofício (carpinteiro). Mantive os dois como estão.
- **Carcereiro** (Heróis p. 48): "+2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação" é ambíguo (testes contra as quatro coisas ou +2 nas três perícias). Ficou só no resumo.
- **Descendente Colleniano** (Atlas p. 473): Visão Mística sem atributo-chave. Usei Carisma, por ser dom de nascença (LB p. 170: magia inata = Carisma).
- **Sábio Matemático** (Atlas p. 478): Concentração de Combate e Orientação sem atributo-chave. Usei Inteligência (o efeito vem de cálculo).
- **Querido Filho** (Atlas p. 477): "Você redução de frio e trevas 5" (falta o verbo). Lido como "recebe".
- **Encontrando-se Consigo Mesmo** (quadro, p. 474): "CD seu próprio Car" ficou como está, só texto.
- Erro de digitação mantido no texto: "adiconal" (Gororoba, LB p. 95).
- Origens com "Ofício" genérico (Artesão, Herdeiro, Herói Camponês, Membro de Guilda, Mercador, Seguidor) usam `'oficio'`: o jogador escolhe a especialidade.

## Só texto (sem efeito automático)

Fica no `resumo` tudo que é ativável, situacional ou narrativo: gastar PM, uma vez por cena, contra criaturas X, "após um dia", parceiros e montarias. Também ficaram só no resumo estes casos, que o motor ainda não sabe expressar (pendências do motor):

- **Bônus de dano com armas específicas:** Anão de Armas, Ferreiro-Guerreiro, Nômade Sar-Allan, Padeiro (impacto), e os "+2 de dano se já tiver a proficiência" do Guardião Glacial, Lenhador de Tollon e Nitamuraniano. O `regras.js` tem `armaBonus {arma, dano}`, mas o validador não aceita esse tipo.
- **Amazona de Hippion:** soma Carisma nos PM limitado pelo nível, sem armadura pesada. Não há `pmAtr` com teto.
- **Duplo Feérico:** a escolha de uma habilidade de 1º nível de outra classe precisa da lista de classes.
- **Ladrão de Túmulos:** um morto-vivo troca a RD de trevas por cura. A origem não sabe a raça.
- **Bônus de parceiros:** Amigo Especial, Ginete de Tumarkhân, Irmão sem Esporas, alikunhá, kami.

## Convenções novas que o motor precisa ler (detalhes no topo de `mec-origens.js`)

1. `beneficios.poderes` pode ter `{escolha: 'poder', grupo, rotulo}`. Aparece em Capanga, Gladiador, Guarda e Soldado (combate) e em Assistente de Laboratório (tormenta).
2. `poderUnico.efeitos`, `poderUnico.escolhas` e `poderUnico.itens` valem só se o jogador escolher o poder. Casos: Dom Artístico, Esse Cheiro..., Coração Heroico (função), Escavador, Mochileiro, Desejo de Liberdade, Vida Rústica, Antigo Mestre (tipo de parceiro), Herança (item livre T$ 1.000, ou 2.000 se escolhido duas vezes).
3. Registros `fixo` com `poderes: [ids]` (Competidor do Circuito: Torcida; Amnésico: Lembranças Graduais) e `poderesClasse: [{classe:'bardo', id:'lendas-e-historias'}]` (Escriba).
4. Escolhas fora do padrão:
   - `poder` com `grupo` em lista (Estandarte Vivo) ou com `deClasse: true` (Futura Lenda; Cosmopolita também com `geral: true` e `excluirGrupos`).
   - `opcao` com `ids` + `poderClasse` (Menestrel: a música escolhida vira o poder de bardo).
   - `magia` com `seOpcao` (Tamalu: só com a 3ª tatuagem).
   - `pericia` lida por funções de efeitos em `E['origem:<id>']` (Espião, Forasteiro).
5. Efeitos com campos extras:
   - `cdMagias` com `tipoMagia: 'arcana'` (Recruta Arcano).
   - `sentido` com `seJaTem` (Querido Filho: se já tem visão no escuro, +2 em Percepção).
   - Origens que dependem do nível usam função `(n, E)` com **n = nível do personagem**: Coração Heroico, Nobre Zakharoviano (+2 PM por patamar), Tamalu.
6. Itens:
   - Tipos de item: `{arma:'<id>', nome}` (objeto com as estatísticas da arma); `{escolha:'arma'|'armadura', filtro:{categoria, proposito, tipo, ids}, limiteTS?}`; `alternativa`; `livre`.
   - `dinheiro` aceita número fixo (`{dinheiro: 100}`) além de dados.
   - Campos extras: `oficio` em instrumentos, `melhorias`, `superior: {melhorias: 1, semMaterial: true}`, `terreno` no manto camuflado, `material: 'madeira-tollon'`, `deEscolha`, `qtd` também em itens `nome`.
   - `efeitos` no próprio item, para bônus de objetos fora do catálogo: tatuagens de Capanga e Grumete, bolas do Circense, lupa do Assistente Forense, fragmento de estandarte, instrumento exótico do Forasteiro.
7. Espaços (LB p. 141): o padrão é 1. Itens muito leves ou pequenos ocupam ½. Roupas sem benefício e objetos cosméticos ocupam 0, como o traje de viajante. Animais e parceiros ocupam 0. Onde o livro não diz e o número é estimativa, há `// conferir` no código: mercadorias do Mercador (2), panela e cia. do Taverneiro (1), ingredientes de gorad (1), peças sobressalentes (1).

Todas as `ref`, `arma`, `filtro.ids`, melhorias e materiais existem em `dados/fonte/equipamento.texto.json`, inclusive gládio (Ameaças p. 392), martelo leve (Heróis p. 221) e dente falso (Heróis p. 227). Itens sem entrada no catálogo ficaram como `{nome, espacos}`: poções e pergaminhos, a lupa do Atlas (que difere da de Heróis p. 230), animais de Ameaças e outros.
