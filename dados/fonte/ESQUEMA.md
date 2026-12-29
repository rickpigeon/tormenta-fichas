# Contrato dos dados (Tormenta Fichas)

App local (abre `index.html` por `file://`, scripts clássicos, sem build), irmão do `deliverables/ghanor-fichas`. Os dados de cada domínio vêm em **dois arquivos**:

1. `dados/fonte/<dominio>.texto.json`: o **texto literal** dos livros (nomes, páginas, descrições). Gerado com o recortador `ferramentas/fatiar.mjs` a partir do texto bruto da skill `tormenta` e revisado. Nada de redigitar de memória.
2. `js/dados/mec-<dominio>.js`: a **mecânica** escrita à mão (efeitos numéricos, escolhas, itens). Script clássico que acrescenta ao objeto `T20.mec`.

`node ferramentas/montar-dados.mjs` junta os `.texto.json` em `js/dados/gerado.js`. `node ferramentas/validar.mjs` confere tudo (rode antes de entregar; zero erros).

## Fontes

| chave `fonte` | Livro | página citada |
|---|---|---|
| `lb` | Tormenta20 Jogo do Ano v1.3 | impressa (PDF − 6) |
| `herois` | Heróis de Arton | impressa (PDF − 2) |
| `deuses` | Deuses de Arton | impressa (PDF − 2) |
| `ameacas` | Ameaças de Arton | impressa (PDF − 2) |
| `atlas` | Atlas de Arton | impressa (PDF − 2) |
| `cdr` | Coração de Rubi | impressa (PDF − 1) |
| `skyfall` | Skyfall RPG: O Mundo das Quedas (HTML) | o "p. N" que aparece no texto |
| `skyfall` + `mesa: true` | material da mesa para o Skyfall, que não está no livro (hoje só a maldição Retornado, em `skyfall-mesa.texto.json`); entra com o Skyfall e aparece como "regra da mesa" | sem página |
| `guia` | Guia de Deuses Menores v1.1 (texto lido do documento da mesa, `deuses-menores.texto.json`); livro que se liga no Início, como os outros | impressa (PDF − 2) |
| `db` | Dragão Brasil: o samurai, transcrito da página do Tormenta Collab Wiki (CC-BY-SA, `classes-db.texto.json`); a página não diz a edição. A sigla "DB" abre a página do wiki | sem página (`pagina: null`) |

Ferramentas da skill (pasta `~/.claude/skills/tormenta`, rode de lá): `node scripts/buscar.mjs "termo" [--livro x]`, `node scripts/pagina.mjs <livro> <pág> [<pág-final>]`, `references/indice.tsv` (índice de nomes com tipo e página), `references/resumos/*.md` (resumos por capítulo, com as erratas em "Observações do leitor"). O **texto bruto é a fonte da verdade**; os resumos ajudam a achar e conferir.

Recortador (rode na pasta do projeto `~/deliverables/tormenta-fichas`):

```sh
node ferramentas/fatiar.mjs lb 128 129 "Presença Aterradora" "Proficiência" "Quebrar Aprimorado" --fim "Reflexos de Combate"
node ferramentas/fatiar.mjs --plano plano.json > saida.json     # plano = [{livro, de, ate, nomes:[...], fim?}]
```

Ele só corta onde há um nome da lista: passe **todos** os títulos do trecho, na ordem do livro (inclusive os que você vai descartar), senão o texto de um vaza no outro. Saída: `[{nome, livro, pagina, texto}]`; nomes não achados vão para o stderr. Parágrafos saem separados por `\n\n`. Confira sempre: tabelas, quadros laterais e colunas às vezes se misturam. Quando isso acontecer, conserte o texto à mão a partir do texto bruto (ou renderize a página: `node scripts/renderizar-pagina-edge.mjs <livro> <pág> --out <pasta>` na skill e abra o PNG). Remova do texto quadros laterais que não fazem parte da entrada.

Formatação do texto: parágrafos com `\n\n`; negrito `**assim**` só onde o livro destaca um termo de regra (opcional); listas com `- `; tabelas curtas em Markdown. Use os sinais do livro (–, ×, T$).

## Ids

- kebab-case ASCII do nome (`presenca-aterradora`, `couro-batido`, `bola-de-fogo`).
- Únicos **dentro da coleção**. Se dois livros têm o mesmo nome com regras diferentes, o segundo ganha sufixo da fonte (`necromante-skyfall`). Mesmo nome e mesma regra (reimpressão): uma entrada só, com a fonte mais antiga.
- Perícias (use só estes): `acrobacia adestramento atletismo atuacao cavalgar conhecimento cura diplomacia enganacao fortitude furtividade guerra iniciativa intimidacao intuicao investigacao jogatina ladinagem luta misticismo nobreza oficio percepcao pilotagem pontaria reflexos religiao sobrevivencia vontade`. Ofício específico: `oficio:armeiro` (`alquimista armeiro artesao alfaiate cozinheiro escriba ferreiro joalheiro marceneiro minerador pedreiro` …; se o livro der outro, use o nome em kebab-case).
- Atributos: `for des con int sab car`.
- Classes do LB: `arcanista barbaro bardo bucaneiro cacador cavaleiro clerigo druida guerreiro inventor ladino lutador nobre paladino`. Heróis: `treinador` e as variantes pelo nome (`alquimista atleta burgues duelista ermitao inovador machado-de-pedra magimarcialista necromante santo seteiro usurpador vassalo ventanista`). Deuses: `frade`.
- Raças do LB: `humano anao dahllan elfo goblin lefou minotauro qareen golem hynne kliren medusa osteon sereia silfide suraggel trog` (suraggel tem as heranças aggelus/sulfure como escolha). Heróis: `duende eiradaan galokk meio-elfo satiro`.

## Coleções do `.texto.json`

Um objeto com as coleções do seu domínio. Campos comuns a toda entrada: `id`, `nome`, `fonte`, `pagina` (número), `texto`.

- `racas`: `{id, nome, fonte, pagina, descricao, atributosTexto, tamanho, deslocamento, tipo, longevidade, habilidades:[{id, nome, pagina, texto}]}`. `longevidade`: `humano`, `x2`, `x5` ou `x0.7` (Heróis p. 289; use `null` se o livro não disser).
- `classes`: `{id, nome, fonte, pagina, descricao, atributoChave, pvInicial, pvNivel, pmNivel, periciasTexto, proficienciasTexto, tabela:[{nivel, habilidades}], habilidades:[{id, nome, pagina, texto}], poderes:[{id, nome, pagina, texto, preRequisito}], varianteDe?, regrasVariante?}`. `preRequisito`: o texto literal depois de "Pré-requisito(s):" (sem o rótulo), ou `null`; tire essa frase do `texto`.
- `poderesClasse` (poderes de classe de outros livros): `{classe, id, nome, fonte, pagina, texto, preRequisito}`.
- `origens`: `{id, nome, fonte, pagina, tipo, regiao?, descricao, itensTexto, beneficiosTexto, poderUnico?:{id, nome, texto}}`. `tipo`: `comum` (LB: escolhe 2 benefícios), `heroica` (Heróis, benefício fixo), `regional` (Atlas, benefício fixo).
- `poderes` (gerais): `{id, nome, fonte, pagina, grupo, texto, preRequisito, deuses?, repetivel?, tormenta?}`. `grupo`: `combate destino magia concedido tormenta raca grupo`. Concedidos levam `deuses: [ids]`.
- `divindades`: `{id, nome, fonte, pagina, titulo, descricao, crencas, simbolo, energia, armaPreferida, devotosTexto, devotos:{racas:[], classes:[], qualquer:bool}, poderes:[ids de poderes concedidos], obrigacoes}`. Deus menor: mais `menor: true, natureza, status` (1–5) e, se aceitar paladinos, `devotos.paladinoUnico: true`; `proibidoJogadores: true` + `aviso` quando o livro proíbe (Sartan, Guia p. 42).
- `mapaOpath` (só em `deuses-menores.texto.json`, objeto, não lista): `{ <id da deusa>: {deuses:[ids do Panteão], menores:[ids], poderes:<quantos o documento lista, sem os 3 da deusa>, comparacao:{colunas, linhas}} }`. Regra da mesa: com o Skyfall ligado, a deusa oferece também os concedidos desses deuses (`R.concedidosDe`). Todo deus que não é deusa precisa estar em exatamente uma linha (o `validar.mjs` confere). `regrasMapaOpath`: os quadros de texto (`mapa`, `deusesMenores`).
- `magias`: `{id, nome, fonte, pagina, tipo, circulo, escola, execucao, alcance, alvo, area, efeito, duracao, resistencia, descricao, aprimoramentos:[{custo, texto}]}`. `tipo`: `arcana divina universal`. `escola`: `abjuracao adivinhacao convocacao encantamento evocacao ilusao necromancia transmutacao`. Campos ausentes = `null`. `custo` como no livro (`"+1 PM"`, `"+2 PM"`, `"Truque"` quando for o aprimoramento que zera o custo).
- `armas`: `{id, nome, fonte, pagina, categoria, proposito, empunhadura, preco, dano, critico, alcance, tipo, espacos, habilidades, texto}`. `categoria`: `simples marcial exotica fogo`; `proposito`: `corpo distancia`; `empunhadura`: `leve uma duas`; `preco` em T$ (número); `habilidades`: array de palavras do livro (`adaptavel`, `agil`, `alongada`, `arremesso`, `dupla`, `versatil` …).
- `armaduras`: `{id, nome, fonte, pagina, categoria, preco, defesa, penalidade, espacos, texto}` (`categoria`: `leve pesada escudo`).
- `itens` (gerais, alquímicos, vestuário, ferramentas, esotéricos, alimentação, animais, veículos, serviços): `{id, nome, fonte, pagina, categoria, grupo, preco, espacos, texto}`.
- `melhorias`, `materiais`, `encantos`: `{id, nome, fonte, pagina, para, preRequisito, texto}` (`para`: array de `arma armadura escudo esoterico ferramenta vestuario`).
- `itensMagicos`: `{id, nome, fonte, pagina, tipo, categoria, preco, texto}` (`tipo`: `arma armadura escudo acessorio pocao pergaminho esoterico outro`; `categoria`: `menor medio maior`).
- `distincoes`: `{id, nome, fonte, pagina, conceito, admissao, marca:{nome, pagina, texto}, preRequisitos:{classes, racas, deuses, outros}, poderes:[{id, nome, pagina, texto, preRequisito}]}`.
- `maldicoes` (Skyfall): `{id, nome, fonte, pagina, descricao, habilidades:[{id, nome, pagina, texto}], poderes:[{id, nome, pagina, texto, preRequisito, execucao?}], prejuizos?:[{id, nome, texto}]}`. As da mesa levam também `mesa: true` e `nomeOriginal` (o nome no documento de apoio), vêm sem `pagina` e ficam depois das do livro. `execucao` ("Passivo", "Reação • 2 PM") aparece na lista de poderes; `prejuizos` aparecem no passo Raça e no anexo do PDF.
- `pericias`, `condicoes`, `regrasOpcionais`, coleções do Skyfall: ver a tarefa de cada domínio.

## Mecânica (`js/dados/mec-<dominio>.js`)

Modelo de estilo: `~/deliverables/ghanor-fichas/js/dados/mecanica.js` (mesmo motor, outro jogo derivado de T20). Copie a forma, não os números.

```js
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase; // ajudantes: passos(n, desde, cada), poderDe(nome), per(p, v), TERRENOS
  Object.assign((M.racas = M.racas || {}), {
    anao: { atributos: 'Con +2, Sab +1, Des –1', efeitos: [...], escolhas: [...], habilidades: { 'id-da-habilidade': { resumo: '...', efeitos: [...] } } },
  });
})(typeof window !== 'undefined' ? window : globalThis);
```

Regras de ouro:
- **Só mecânica que muda número fixo da ficha** vira efeito. Ativável (gastar PM, uma vez por cena), situacional (contra X, em terreno Y) ou narrativo: só `resumo` (uma linha curta, com os números). Não invente efeito para o que o motor não tem.
- Todo efeito e todo `resumo` precisam bater com o texto do livro. Na dúvida, `resumo` e comentário `// conferir: ...`.
- Valores que dependem do nível: função `(n, E) => ...` (`n` = nível na classe; `E` = escolhas), como no Ghanor.
- Contradição do livro (tabela × texto, erratas nos resumos): escolha uma leitura, comente no código e anote no relatório final.

### Efeitos `{ t: tipo, ... }`

| t | campos | efeito |
|---|---|---|
| `atr` | `a, v` | +v no atributo |
| `pericia` | `p, v` | +v na perícia |
| `treino` | `p` | treinado na perícia (se já for, o motor dá outra de classe ou +2, conforme a regra) |
| `pv1` / `pvNivel` / `pvNivelSeguinte` | `v` | PV no 1º nível / por nível / por nível depois do 1º |
| `pvAtr` | `a` | soma o atributo nos PV (uma vez) |
| `pvAtrNivel` | `a` | soma o atributo nos PV por nível |
| `pm` / `pmNivel` / `pmMeioNivel` | `v` | PM fixos / por nível / a cada 2 níveis |
| `pmAtr` | `a` | soma o atributo aos PM |
| `defesa` | `v` | +v na Defesa |
| `defesaAtrAlternativo` | `a` | usa `a` em vez de Des na Defesa (sem armadura pesada) |
| `defesaAtrLimitado` | `a` | soma `a` na Defesa, limitado pelo nível (sem armadura pesada) |
| `defesaAtrPesada` | `a` | soma `a` na Defesa mesmo com armadura pesada |
| `desloc` / `deslocBase` | `v` | +v m / deslocamento base |
| `deslocTipo` | `tipo, v` | deslocamento especial (`natacao escalada voo escavacao`) |
| `semReducaoArmadura` | — | deslocamento não cai por armadura/carga |
| `ataque` / `danoCorpo` / `danoTodos` | `v` | testes de ataque / dano corpo a corpo / todo dano |
| `resist` | `v` | +v em Fortitude, Reflexos e Vontade |
| `resistContra` | `contra, v` | +v em testes de resistência contra `contra` (texto: "medo", "veneno", "magia") — aparece como nota |
| `rd` | `v`, `tipo?` | redução de dano geral (ou do tipo: `frio`, `fogo`, `corte`…) |
| `imunidade` | `v` | texto ("doenças", "veneno", "medo") |
| `atrPericia` / `atrPericiaMax` / `somaAtrPericia` | `p, a` | troca / pode trocar / soma atributo na perícia |
| `magia` | `id, atr` | aprende a magia `id` (atributo-chave `atr`, ou `'chave'` = o da classe) |
| `magiasExtras` | `v` | +v magias conhecidas |
| `cdMagias` / `cdHabilidades` | `v` | +v na CD das magias / das habilidades |
| `custoMagias` | `v, escolas?, magia?, cumulativo?` | –v PM nas magias |
| `sentido` | `v` | "visão no escuro", "visão na penumbra", "faro", "percepção às cegas" |
| `tamanho` | `v` | Minúsculo, Pequeno, Médio, Grande, Enorme |
| `tipoCriatura` | `v` | humanoide, construto, espírito, monstro, morto-vivo… |
| `vestidos` / `carga` | `v` | +v itens vestidos / +v espaços |
| `proficiencia` | `v` | `marcial exotica fogo pesada escudo` ou id de arma |
| `idioma` | `v` | idioma |
| `armaNatural` | `nome, dano, critico, tipo` | arma natural |
| `nota` | `v` | texto que vai para a ficha (use pouco) |
| `armaCond` | `alvo`, `ataque?`, `dano?`, `danoAtr?`, `margem?`, `nota?`, `mult?`, `danoAtrLim?`, `duasMaos?`, `atrAtaque?` | bônus nas armas do tipo `alvo` (`todas disparo duasMaos alongada arremesso exotica fogo umaMaoCorpo natural corpo distancia leve ancestral ancestralCorpo`); `mult` soma no multiplicador de crítico; `danoAtrLim` soma o atributo no dano, limitado pelo nível (com `duasMaos`, só em arma de duas mãos; em arma de dano "x/y" vira nota); `atrAtaque` usa o atributo no teste de ataque quando for maior |

Condições opcionais em qualquer efeito: `semPesada: true`, `soPesada: true`, `comArmadura: true`, `armadura: '<id>'`, `semArmadura: true`.

### Escolhas `{ id, tipo, rotulo, ... }`

`atributos {quantidade, valor, excluir?}` · `pericias {quantidade, lista?}` (lista = ids; sem lista = qualquer) · `pericia {lista?}` · `poder {grupo?, rotulo}` (poder geral do grupo; com `fontes: ['legado'|'concedido'|…]`, só as abas dessas fontes, como na Memória Póstuma do Retornado) · `magia {circulo, tipoMagia: 'arcana'|'divina'|'qualquer', escolas?, atributos?}` · `opcao {opcoes: [textos]}` · `oficio` · `arma {filtro?}` · `armadura` · `proficiencia` · `itemLivre {limiteTS}` · `idiomas {quantidade}`. Precisou de outra coisa: `opcao` ou `resumo`; não invente tipo novo.

### Por domínio

- Raças: `M.racas[id] = {atributos, efeitos?, escolhas?, tamanho, deslocamento, tipo, habilidades: {hid: {resumo, efeitos?, escolhas?}}}` (as chaves de `habilidades` = os `id` do texto).
- Classes: `M.classes[id] = {atributo, pv1, pvNivel, pmNivel, fixas: ['Vontade'], ou: [['Diplomacia','Intimidação']], quantidade, lista: 'Adestramento, ...', proficiencias: ['marcial','pesada','escudo'], magias?: {tipo, atributo, iniciais, aprende, circulos, escolas?}, escolhas?, habilidades: {hid: {desde, resumo, efeitos?, escolhas?, poder?: true}}}`. `magias.aprende`: `'todo'` (uma por nível), `'impar'`, `'par'` ou número; `circulos`: nível em que libera o 2º, 3º, 4º, 5º círculo (`[5, 9, 13, 17]`); `escolas`: quantas escolas ele escolhe (bardo, druida), ou omita. Poderes: `M.poderesClasse[classeId][poderId] = {efeitos?, parametro?: {tipo, rotulo}, resumo?}` (só os que têm efeito ou parâmetro).
- Samurai (DB): `classe.ancestral = {arma, daisho, melhorias(n), encantos(n), precoInicial}` liga a arma ancestral (as armas ficam em `estado.equipamento.possuidos` com `ancestral: 'principal'|'adicional'|'daisho'`, sem preço e sem venda); `poder.porPatamar = '<grupo>'` avisa quando dois poderes do grupo caem no mesmo patamar. Os `quadros` de uma classe (`{id, nome, pagina, texto}`, como Músicas de Bardo) aparecem no fim do passo Classe.
- Origens: comum `M.origens[id] = {beneficios: {pericias: [ids], poderes: [ids de poderes gerais ou do poderUnico]}, poderUnico?: {id, resumo, efeitos?}, itens: [...]}`; heroica/regional `M.origens[id] = {fixo: true, resumo, efeitos?, escolhas?, itens: [...]}`. Itens no estilo do Ghanor (`{ref: 'id-do-item'}`, `{nome, espacos}`, `{escolha: 'arma', filtro}`, `{livre: true, limiteTS, rotulo}`, `{dinheiro: '2d6'}`).
- Poderes gerais: `M.poderes[id] = {efeitos?, parametro?: {tipo, rotulo}, resumo?}`.
- Itens: como `efeitosItens`, `itensMagicos` e `melhorias` do Ghanor.
- Distinções, Skyfall, opcionais: descrito na tarefa.
