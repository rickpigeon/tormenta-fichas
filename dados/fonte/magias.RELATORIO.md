# Relatório: magias

Arquivo: `dados/fonte/magias.texto.json` = `{ magias: [256], listas: {arcana, divina}, regrasMagia: [19] }`. Validador: `node ferramentas/validar.mjs magias` → 0 erros (1 aviso esperado: `listas` não é lista). Regerar: `node dados/fonte/_tmp/magias/build.mjs` (usa as fatias do `fatiar.mjs` em `_tmp/magias/` e o texto bruto da skill).

## Contagens

| Fonte | Páginas | Magias | Arcana / Divina / Universal |
|---|---|---|---|
| LB | 178–211 | 198 | 95 / 74 / 29 |
| Heróis | 252–255 | 22 | 18 / 0 / 4 |
| Deuses | 60–65 | 29 | 0 / 26 / 3 |
| Ameaças | 404–405 | 7 | 5 / 1 / 1 |
| Atlas, CdR | — | 0 (o índice e uma busca por cabeçalhos "Tipo N (Escola)" não acham nenhuma) | |

Aprimoramentos novos em magias do LB (com `fonte`/`pagina` no próprio aprimoramento e o texto de apoio em `adendos`): Conjurar Mortos-Vivos +4 (Ameaças p. 405), Conjurar Monstro +2 kobolds (Ameaças p. 181, quadro "Conjurando Kobolds").

Listas (LB, tabelas pp. 174–177, + suplementos): arcana 1º 32+16, 2º 28+13, 3º 24+1, 4º 20+1, 5º 20+0; divina 1º 30+26, 2º 24+7, 3º 23+1, 4º 14+0, 5º 12+1. Todo id de lista tem magia e toda magia está em pelo menos uma lista.

## Decisões de leitura

- Campos além do esquema: `resumo` (a frase de uma linha da lista do LB; `resumoDivina` quando a lista divina traz outra frase), `rotuloAlvo` (quando o livro usa "Alvos", "Alvo ou Área" ou "Área ou Alvo"; o valor fica em `alvo`), `aprimoramentos[].restricao` ("Apenas Devotos de X" etc., também mantido entre parênteses no início do `texto`), `aprimoramentos[].requerCirculo` (número tirado de "Requer Nº círculo", que continua no texto).
- `custo` literal: "+N PM" ou "Truque".
- Listas do LB na ordem das tabelas (o texto bruto perdeu os cabeçalhos de escola, mas a ordem é a do livro). Magias dos suplementos entram no fim de cada círculo pelo cabeçalho (universal entra nas duas listas).
- Parágrafos que o livro põe depois dos aprimoramentos foram para o fim da `descricao`: tabela de estatísticas de Animar Objetos; Carniçal e Sombra de Conjurar Mortos-Vivos.
- `regrasMagia` é uma lista de seções `{id, nome, fonte, pagina, texto}` (passa no validador): Cap. 4 pp. 170–173 (classificação, atributo-chave, aprender, lançar com a Tabela 4-1, concentração, armadura e magia arcana, aprimoramentos/truque/pré-requisitos, escolas, execução, alcance, efeito, duração, resistência e CD, custos especiais, contramágica), mais as regras de habilidades citadas pelo capítulo (limite de PM p. 224, reduções de custo p. 226, duração/sustentada p. 227) e o quadro opcional "Mas é outro deus!" (Deuses p. 64, `opcional: true`).
- Ameaças p. 404: no texto bruto as três colunas vêm embaralhadas. A página foi remontada pela imagem renderizada, com as frases copiadas das linhas do bruto.
- Correções só de extração: ligadura "ﬂ", "autoc onfiança" → "autoconfiança", "LinWu" → "Lin-Wu" (hífen de quebra de linha perdido; conferido na página renderizada). O quadro "Mas é outro deus!" foi tirado do meio de Punição do Profano.

## Contradições e erros do livro (mantidos como no livro)

- Nenhuma divergência de tipo ou círculo entre listas (LB pp. 174–177) e cabeçalhos.
- Assobio Perigoso (Heróis p. 252): escola "Conjuração", que não existe em T20; gravada como `convocacao`.
- Universais com frases diferentes nas duas listas: Dissipar Magia, Lendas e Histórias, Selo de Mana (só maiúsculas).
- Falta de pontuação: Servo Morto-Vivo (LB p. 206, sem ponto depois de "reanimado"; conferido na imagem) e Espírito Balístico (Heróis p. 254, "Requer 2º círculo" sem ponto).
- "Armadilheiross Mestres" (Heróis p. 252), "Reflexos reduz parcial" (Açoite Flamejante, Ameaças p. 404), Escudo da Fé com duração "1 turno", Viagem Planar com "Alvo: pessoal", Lágrimas de Wynna com aprimoramento que "muda a área", Sonho com +2 PM antes de +1 PM.

## Só texto

Toda a coleção: magia não tem efeito fixo na ficha. Nenhuma magia ficou sem descrição. 19 magias não têm aprimoramentos no livro (Alterar Destino, Aprisionamento, Assassino Fantasmagórico, Campo Antimagia, Controlar a Gravidade, Controlar o Tempo, Desejo, Explosão Caleidoscópica, Fúria do Panteão, Guardião Divino, Intervenção Divina, Manto do Cruzado, Marionete, Palavra Primordial, Reanimação Impura, Réquiem, Terremoto, Vidência, Assobio Perigoso).
