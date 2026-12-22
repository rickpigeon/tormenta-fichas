# Poderes e divindades: relatório

Gerado por `dados/fonte/_tmp/poderes/extrair.mjs` (fatias de `ferramentas/fatiar.mjs`, plano em `_tmp/poderes/plano.mjs`). `node ferramentas/validar.mjs poderes`: 0 erros, 4 avisos (os objetos de regra não são listas, como esperado).

## Contagens

| Livro | combate | destino | magia | concedido | tormenta | grupo | total |
|---|---|---|---|---|---|---|---|
| LB (pp. 124–137) | 40 | 20 | 8 | 72 | 22 | — | 162 |
| Heróis (pp. 78–83, 92–95, 309) | 25 | 15 | 14 | — | 6 | 20 | 80 |
| Deuses (pp. 42–47, 231–233) | — | — | — | 78 | — | — | 78 |
| Ameaças (pp. 67, 223) | 2 | 3 | — | — | — | — | 5 |
| Atlas (p. 111) | — | — | 1 | — | — | — | 1 |
| CdR (p. 80) | 1 | — | — | — | — | — | 1 |
| **Total** | | | | | | | **327** |

Divindades: 23 (as 20 do Panteão, LB pp. 96–105, mais os 3 deuses menores com regras de devoção, Deuses pp. 231–233, marcados `menor: true`). Mecânica: 104 entradas em `M.poderes`. Os outros 223 poderes ficam só com o texto: são ativáveis, situacionais ou dependem de aliados.

## Decisões de leitura

- Deuses, Tabela 1-2 (p. 43): são 75 poderes novos, não 78. Os 78 concedidos de Deuses são esses 75 mais os 3 dos deuses menores (Liberdade Irrestrita, Guardei para Você, Incentivador da Economia, com `deusMenor: true`). A tabela bate com a linha de deuses de cada entrada, e as listas do LB batem com as entradas do LB.
- `devotos`: é a união da lista do LB com a lista atualizada de Deuses pp. 34–35, que vai inteira em `devotosAtualizados`. Raças de Ameaças sem id no ESQUEMA vão em `outrasRacas`. Herança de suraggel: `suraggel:aggelus` / `suraggel:sulfure`. Aharadak e Valkaria têm `qualquer: true`. Valkaria tem ainda a `condicao` "exceto classes com devoção específica" (Deuses p. 35). Thwor ("Qualquer duyshidakk") ficou como `qualquer: true` com `condicao`.
- **`divindades[].poderes` são objetos `{id, nome, fonte, pagina, texto, preRequisito}`, não ids.** O ESQUEMA pede ids, mas o `validar.mjs` confere toda lista `poderes` como objetos com id e texto, como em `distincoes`. Use `d.poderes.map(p => p.id)`.
- Regras em objetos fora de coleção: `regrasDevocao`, que junta LB p. 96, Deuses pp. 11, 34 e 230 e Heróis p. 281. Nela, "Devoção Ampla" é regra nova de Deuses, e "Devoções Abertas" é variante opcional de Heróis, com `opcional: true`. Os outros objetos são `regraTormenta` (perda de Carisma, LB p. 136), `regraGrupo` (Heróis p. 92, mais o quadro "O Dilema do Jogador Ausente") e `regrasPoderes`.
- Perda de Carisma (minha leitura de LB p. 136): com k poderes da Tormenta, perde 1 + ⌊(k−1)/2⌋. Com Afinidade com a Tormenta, o primeiro não conta.
- O "e" no fim do parágrafo é o ícone de efeito mágico (LB p. 228). Ele foi retirado do texto e virou `magico: true`.
- Correções só de forma: "2°" virou "2º" no pré-requisito (Heróis p. 82), o "Custo" quebrado de Miasma Tóxico voltou para a linha, e títulos colados ao parágrafo seguinte em LB p. 96 foram separados. Erros do livro ficaram como estão: "inciante", "Quanto está em Wynlla", "Lin-wu".

## Contradições do livro

- Heróis, Tabela 1-18 contra o texto. Bravura Indômita e Coragem Aguerrida aparecem com "—" na tabela, e o texto diz "treinado em Vontade". Briga de Rua tem "Estilo Desarmado" na tabela e "Briga ou Estilo Desarmado" no texto. Encastelado não tem "5º nível" na tabela. Em todos usei o texto.
- Magia Suspensa (Heróis p. 82) não tem pré-requisito no texto, mas a tabela pede "lançar magias de 2º círculo". Ficou `preRequisito: null` e `preRequisitoTabela`.
- A tabela de LB p. 127 escreve "Êstase da Loucura". O nome da entrada é Êxtase.
- Deuses p. 35 acrescenta druida e treinador às classes de Tenebra. A união das listas ficou com os dois.

## Campos fora do ESQUEMA

Poderes: `magico`, `aprimoramento`, `repetivel`, `poderDeGrupo`, `montaria`, `deusMenor`, `apenasClasses` (Dom da Imortalidade: paladino; Dom da Ressurreição: clérigo e frade, com `adendos` de Deuses p. 41), `apenasHabilidades` (Exaltar Honra), `grupoInferido` (Coração de Dragão, Ás da Cozinha e Bom de Garfo não dizem o grupo; pus destino), `opcional` (os dois de culinária pedem a Culinária Avançada, Heróis p. 305), `preRequisitoTabela`. Divindades: `tituloFonte`, `armaPreferidaId`, `devotosAtualizados`, `devotos.condicao/outrasRacas/paladinoUnico`, `menor`, `natureza`, `status`.

## Pendências para o motor (`js/regras.js` / `montar.js`)

1. O motor ainda lê `M.poderes[id]` como lista. O formato novo é `{efeitos, escolhas, parametro, resumo}`, e `efeitos` e `escolhas` podem ser funções `(n, E, c)`, com n = nível de personagem.
2. Poderes da Tormenta que escalam leem `c.poderesTormenta` (o total, incluindo o próprio poder). Sem esse terceiro argumento, valem só o valor mínimo.
3. Escolhas em poder geral (Centelha Mágica, Conhecimento Enciclopédico, Biblioteca Divina, atributos do Ao Sabor do Destino) ainda não são expandidas pelo motor.
4. Ficaram só no `resumo`:
   - Dom da Esperança: Sab em vez de Con nos PV.
   - Mahou-Jutsu: o maior entre For e Sab nos PM.
   - Ao Sabor do Destino: +2 em perícias.
   - Herói dos Sete Instrumentos: só nas perícias não treinadas.
   - Foco em Habilidade: não há tipo de parâmetro "habilidade".
   - Arsenal das Profundezas: bônus por arma.
   - Anfíbio: natação igual ao deslocamento terrestre.
5. O bloco "Encouraçado" do motor já soma +2 por poder dependente. Por isso Fanático, Inexpugnável, Encastelado e Catafractário não repetem esse bônus. A RD do Encastelado (+1 por dependente) ainda não escala.
6. Armas da Ambição e Armas da Destruição usam `armaCond alvo: 'todas'`, porque não existe alvo "proficiente".
