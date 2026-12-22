/*
 * Mecânica das classes do Livro Básico, segunda metade (LB pp. 64–84):
 * guerreiro, inventor, ladino, lutador, nobre e paladino.
 * O texto literal está em dados/fonte/classes-lb2.texto.json (as chaves de
 * `habilidades` e de `poderesClasse` são os ids de lá).
 * resumo/efeitos/escolhas podem ser funções (n, E): n = nível na classe,
 * E = escolhas do estado (chave 'classe.<id da habilidade>:<id da escolha>').
 * Só vira efeito o que muda número fixo da ficha; o resto fica no resumo.
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const { passos, poderDe, per } = H;

  // Dano desarmado da Briga para criaturas Pequenas e Médias (Tabela 1-16, LB p. 76);
  // o 2d10 do 20º nível vem do Dono da Rua (LB p. 77), que a própria tabela registra.
  const dadoBriga = (n) => (n >= 20 ? '2d10' : n >= 17 ? '2d8' : n >= 13 ? '2d6' : n >= 9 ? '1d10' : n >= 5 ? '1d8' : '1d6');
  const evasao = { desde: 2, resumo: 'Reflexos que reduz o dano à metade: se passar, não sofre dano (sem armadura pesada nem imóvel)' };
  const evasaoAprimorada = { desde: 10, resumo: 'Reflexos que reduz o dano à metade: passou, nenhum dano; falhou, metade (sem armadura pesada nem imóvel)' };
  const aumentoDeAtributo = { parametro: { tipo: 'atributo', rotulo: 'Atributo' } };

  Object.assign((M.classes = M.classes || {}), {
    // LB pp. 64–66, Tabela 1-13
    guerreiro: {
      atributo: 'For ou Des', pv1: 20, pvNivel: 5, pmNivel: 3,
      fixas: ['Fortitude'], ou: [['Luta', 'Pontaria']], quantidade: 2,
      lista: 'Adestramento, Atletismo, Cavalgar, Guerra, Iniciativa, Intimidação, Luta, Ofício, Percepção, Pontaria, Reflexos',
      proficiencias: ['marcial', 'pesada', 'escudo'],
      habilidades: {
        'ataque-especial': {
          desde: 1,
          resumo: (n) => {
            const k = 1 + passos(n, 1, 4);
            return 'Ao atacar, 1 PM: +4 no teste de ataque ou na rolagem de dano' + (k > 1 ? `; +1 PM por +4, até ${k} PM = +${4 * k} (pode dividir igualmente entre ataque e dano)` : '');
          },
        },
        'poder-de-guerreiro': poderDe('guerreiro'),
        durao: { desde: 3, resumo: 'Ao sofrer dano, 3 PM: reduz esse dano à metade' },
        'ataque-extra': { desde: 6, resumo: 'Ao usar a ação agredir, 2 PM: um ataque adicional (uma vez por rodada)' },
        // conferir: "dano de todos os seus ataques aumenta em um passo" é fixo, mas o motor não tem efeito de passo de dano geral
        campeao: { desde: 20, resumo: 'Dano de todos os ataques +1 passo; ao acertar com Ataque Especial ou Golpe Pessoal, recupera metade dos PM gastos nele' },
      },
    },

    // LB pp. 67–71, Tabela 1-14
    inventor: {
      atributo: 'Int', pv1: 12, pvNivel: 3, pmNivel: 4,
      // A perícia fixa é "Ofício (Int)" sem dizer qual: o jogador escolhe na escolha 'oficio' (LB p. 68).
      // Só vale para a classe do 1º nível (multiclasse não dá perícias, LB p. 35).
      fixas: ['Vontade'], quantidade: 4,
      lista: 'Conhecimento, Cura, Diplomacia, Fortitude, Iniciativa, Investigação, Luta, Misticismo, Ofício, Pilotagem, Percepção, Pontaria',
      proficiencias: [],
      escolhas: [
        { id: 'oficio', tipo: 'oficio', rotulo: 'Perícia fixa da classe: Ofício (qual?)' },
        { id: 'prototipo', tipo: 'itemLivre', limiteTS: 500, rotulo: 'Protótipo: um item superior ou 10 itens alquímicos (até T$ 500 no total)' },
      ],
      habilidades: {
        engenhosidade: { desde: 1, resumo: 'Em teste de perícia (não em ataque), 2 PM: soma Int no teste' },
        prototipo: { desde: 1, resumo: 'Começa com um item superior ou 10 itens alquímicos, até T$ 500 no total' },
        'fabricar-item-superior': {
          desde: 2,
          resumo: (n) => {
            const m = Math.min(4, 1 + passos(n, 2, 3));
            return m === 1
              ? 'Recebe um item superior de até T$ 2.000 (sem custo) e fabrica itens superiores com 1 melhoria'
              : `Recebe um item superior com ${m} melhorias (troca o de T$ 2.000, sem custo) e fabrica itens superiores com até ${m} melhorias`;
          },
          // nos níveis 5, 8 e 11 o item pode virar um com 2, 3 e 4 melhorias, sem teto de preço (limiteTS null)
          escolhas: (n) => {
            const m = Math.min(4, 1 + passos(n, 2, 3));
            return [m === 1
              ? { id: 'item', tipo: 'itemLivre', limiteTS: 2000, rotulo: 'Fabricar Item Superior: item superior de até T$ 2.000' }
              : { id: 'item', tipo: 'itemLivre', limiteTS: null, melhorias: m, rotulo: `Fabricar Item Superior: item superior com até ${m} melhorias` }];
          },
        },
        'poder-de-inventor': poderDe('inventor'),
        comerciante: { desde: 3, resumo: 'Vende itens 10% mais caro (não cumulativo com barganha)' },
        'encontrar-fraqueza': { desde: 7, resumo: 'Movimento + 2 PM (cena): ignora a RD de um objeto em alcance curto, ou +2 nos ataques contra um inimigo de armadura ou construto' },
        'fabricar-item-magico': {
          desde: 9,
          resumo: (n) => {
            const cat = n >= 17 ? 'maior' : n >= 13 ? 'médio' : 'menor';
            const fab = n >= 17 ? 'menores, médios e maiores' : n >= 13 ? 'menores e médios' : 'menores';
            return `Recebe um item mágico ${cat} (sem custo de dinheiro, tempo ou PM) e fabrica itens mágicos ${fab}`;
          },
        },
        'olho-do-dragao': { desde: 10, resumo: 'Ação completa: descobre se um item é mágico, suas propriedades e como usá-las' },
        'obra-prima': { desde: 20, resumo: 'Fabrica sua obra-prima: regras aprovadas pelo mestre, em geral equivalente a 5 melhorias e 4 encantos, sem custo' },
      },
    },

    // LB pp. 72–74, Tabela 1-15
    ladino: {
      atributo: 'Des ou Int', pv1: 12, pvNivel: 3, pmNivel: 4,
      fixas: ['Ladinagem', 'Reflexos'], quantidade: 8,
      lista: 'Acrobacia, Atletismo, Atuação, Cavalgar, Conhecimento, Diplomacia, Enganação, Furtividade, Iniciativa, Intimidação, Intuição, Investigação, Jogatina, Luta, Ofício, Percepção, Pilotagem, Pontaria',
      proficiencias: [],
      habilidades: {
        'ataque-furtivo': { desde: 1, resumo: (n) => `+${Math.ceil(n / 2)}d6 de dano, uma vez por rodada, contra criatura desprevenida (corpo a corpo ou alcance curto) ou que você esteja flanqueando; imunes a crítico são imunes` },
        especialista: { desde: 1, resumo: 'Perícias treinadas em número igual à Int (mín. 1): 1 PM dobra o bônus de treinamento num teste (não em ataques)' },
        evasao,
        'poder-de-ladino': poderDe('ladino'),
        'esquiva-sobrenatural': { desde: 4, resumo: 'Nunca fica surpreendido' },
        'olhos-nas-costas': { desde: 8, resumo: 'Não pode ser flanqueado' },
        'evasao-aprimorada': evasaoAprimorada,
        'a-pessoa-certa-para-o-trabalho': { desde: 20, resumo: '5 PM: +10 num ataque furtivo ou num teste de perícia da lista de ladino' },
      },
    },

    // LB pp. 75–77, Tabela 1-16
    lutador: {
      atributo: 'For', pv1: 20, pvNivel: 5, pmNivel: 3,
      fixas: ['Fortitude', 'Luta'], quantidade: 4,
      lista: 'Acrobacia, Adestramento, Atletismo, Enganação, Furtividade, Iniciativa, Intimidação, Ofício, Percepção, Pontaria, Reflexos',
      proficiencias: [],
      habilidades: {
        // dano desarmado só no resumo (Minúsculo –1 passo, Grande/Enorme +1, Colossal +2)
        briga: { desde: 1, resumo: (n) => `Ataques desarmados causam ${dadoBriga(n)} (Pequeno ou Médio; Minúsculo –1 passo, Grande ou Enorme +1, Colossal +2), letal ou não letal sem penalidade` },
        'golpe-relampago': { desde: 1, resumo: 'Ao agredir com ataque desarmado, 1 PM: um ataque desarmado adicional' },
        'poder-de-lutador': poderDe('lutador'),
        // conferir: o texto (p. 77) só condiciona a Con à armadura pesada; o +1 na Defesa do 7º nível em diante
        // vem em frase separada, sem condição. Lido ao pé da letra (a tabela escreve "Casca grossa (Con+1)").
        'casca-grossa': {
          desde: 3,
          resumo: (n) => { const b = passos(n, 3, 4); return `Soma Con na Defesa (limitado pelo nível; sem armadura pesada)${b ? ` e +${b} na Defesa` : ''}`; },
          efeitos: (n) => { const b = passos(n, 3, 4); return [{ t: 'defesaAtrLimitado', a: 'con' }, ...(b ? [{ t: 'defesa', v: b }] : [])]; },
        },
        'golpe-cruel': { desde: 5, resumo: 'Margem de ameaça +1 com ataques desarmados' },
        'golpe-violento': { desde: 9, resumo: 'Multiplicador de crítico +1 com ataques desarmados' },
        'dono-da-rua': { desde: 20, resumo: 'Dano desarmado 2d10 (Médio); ao agredir desarmado faz dois ataques (três com Golpe Relâmpago)' },
      },
    },

    // LB pp. 78–80, Tabela 1-17
    nobre: {
      atributo: 'Car', pv1: 16, pvNivel: 4, pmNivel: 4,
      fixas: ['Vontade'], ou: [['Diplomacia', 'Intimidação']], quantidade: 4,
      lista: 'Adestramento, Atuação, Cavalgar, Conhecimento, Diplomacia, Enganação, Fortitude, Guerra, Iniciativa, Intimidação, Intuição, Investigação, Jogatina, Luta, Nobreza, Ofício, Percepção, Pontaria',
      proficiencias: ['marcial', 'pesada', 'escudo'],
      escolhas: [{ id: 'espolio', tipo: 'itemLivre', limiteTS: 2000, rotulo: 'Espólio: um item de até T$ 2.000' }],
      habilidades: {
        autoconfianca: { desde: 1, resumo: 'Car em vez de Des na Defesa (com armadura pesada continua sem somar atributo)', efeitos: [{ t: 'defesaAtrAlternativo', a: 'car' }] },
        espolio: { desde: 1, resumo: 'Um item à escolha de até T$ 2.000' },
        orgulho: { desde: 1, resumo: 'Em teste de perícia, PM à escolha (até Car): +2 por PM' },
        'poder-de-nobre': poderDe('nobre'),
        'palavras-afiadas': {
          desde: 2,
          resumo: (n) => {
            const k = 1 + passos(n, 2, 4);
            return 'Padrão + 1 PM: Diplomacia ou Intimidação contra Vontade (Int –3 ou mais, alcance curto): 2d6 de dano psíquico não letal (metade se perder)' + (k > 1 ? `; +1 PM por +2d6, até ${2 * k}d6 (${k} PM)` : '');
          },
        },
        riqueza: { desde: 3, resumo: 'Uma vez por aventura: teste de Car + nível de nobre; recebe o resultado em TO (tibares de ouro)' },
        'gritar-ordens': { desde: 4, resumo: 'PM à escolha (até Car): aliados em alcance curto somam os PM gastos nos testes de perícia até seu próximo turno' },
        'presenca-aristocratica': { desde: 5, resumo: 'Criatura inteligente tenta machucá-lo, 2 PM: Vontade (CD Car) ou não consegue e perde a ação; uma vez por cena por criatura' },
        realeza: { desde: 20, resumo: '+5 na CD da Presença Aristocrática; quem falhar por 10 ou mais, ou cair a 0 PV por Palavras Afiadas (sem sofrer o dano), luta ao seu lado na cena' },
      },
    },

    // LB pp. 81–84, Tabela 1-18
    paladino: {
      atributo: 'For e Car', pv1: 20, pvNivel: 5, pmNivel: 3,
      fixas: ['Luta', 'Vontade'], quantidade: 2,
      lista: 'Adestramento, Atletismo, Cavalgar, Cura, Diplomacia, Fortitude, Guerra, Iniciativa, Intuição, Nobreza, Percepção, Religião',
      proficiencias: ['marcial', 'pesada', 'escudo'],
      // devoto obrigatório (Abençoado, LB p. 82): um destes deuses, com DOIS poderes concedidos;
      // ou "paladino do bem": sem poder concedido e sem Obrigações & Restrições além do Código do Herói.
      devoto: {
        obrigatorio: true,
        deuses: ['azgher', 'khalmyr', 'lena', 'lin-wu', 'marah', 'tanna-toh', 'thyatis', 'valkaria'],
        poderesConcedidos: 2,
        alternativa: 'Paladino do bem: sem poder concedido e sem Obrigações & Restrições além do Código do Herói (conta como devoção)',
      },
      // Virtudes Paladinescas (quadro, LB p. 84): PM extras no total pela quantidade de Virtudes (índice = quantidade).
      // Os poderes marcados com `virtude: true` em M.poderesClasse.paladino contam aqui.
      virtudesPM: [0, 1, 3, 6, 10, 15],
      habilidades: {
        abencoado: {
          desde: 1,
          resumo: 'Soma Car nos PM no 1º nível; devoto de Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis ou Valkaria com dois poderes concedidos (ou paladino do bem, sem poder concedido)',
          efeitos: [{ t: 'pmAtr', a: 'car' }],
        },
        'codigo-do-heroi': { desde: 1, resumo: 'Manter a palavra, nunca recusar ajuda a inocente, nunca mentir, trapacear ou roubar; violar = perde todos os PM até o próximo dia' },
        'golpe-divino': {
          desde: 1,
          resumo: (n) => { const k = 1 + passos(n, 1, 4); return 'Ataque corpo a corpo, 2 PM: soma Car no ataque e +1d8 no dano' + (k > 1 ? `; +1 PM por +1d8, até +${k}d8 (${k + 1} PM)` : ''); },
        },
        'cura-pelas-maos': {
          desde: 2,
          resumo: (n) => {
            const k = 1 + passos(n, 2, 4);
            return 'Movimento + 1 PM: cura 1d8+1 PV (luz) em alcance corpo a corpo, inclusive você' + (k > 1 ? `; +1 PM por +1d8+1, até ${k}d8+${k} (${k} PM)` : '') + '; dano de luz em mortos-vivos (CD Car)'
              + (n >= 6 ? '; +1 PM: anula abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo' : '');
          },
        },
        'poder-de-paladino': poderDe('paladino'),
        'aura-sagrada': { desde: 3, resumo: '1 PM, sustentada: aura de 9m de raio; você e aliados nela somam seu Car nos testes de resistência' },
        'bencao-da-justica': {
          desde: 5,
          escolhas: [{ id: 'bencao', tipo: 'opcao', opcoes: ['égide sagrada', 'montaria sagrada'], rotulo: 'Bênção da Justiça (escolha permanente)' }],
          resumo: (n, E) => {
            const v = E['classe.bencao-da-justica:bencao'];
            if (v === 'égide sagrada') return 'Égide Sagrada: movimento + 2 PM, você e aliados adjacentes somam seu Car na Defesa (cena)'
              + (n >= 11 ? '; 5 PM: rola de novo resistência contra magia e, se passar e for o único alvo, a magia volta ao conjurador' : '');
            if (v === 'montaria sagrada') return `Montaria Sagrada: movimento + 2 PM, invoca um cavalo de guerra (ou pônei, se Pequeno) até o fim da cena; parceiro ${n >= 11 ? 'mestre' : 'veterano'}`;
            return 'Escolha entre Égide Sagrada e Montaria Sagrada';
          },
        },
        'vingador-sagrado': { desde: 20, resumo: 'Completa + 10 PM (cena): voo 18m, RD 20, Golpe Divino com metade do custo e +2 dados de dano' },
      },
    },
  });

  // Poderes de classe que mudam número fixo da ficha ou pedem um parâmetro (os demais ficam só no texto).
  const P = (M.poderesClasse = M.poderesClasse || {});
  Object.assign((P.guerreiro = P.guerreiro || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    arqueiro: { efeitos: [{ t: 'danoAtrLimitado', a: 'sab', arma: 'distancia' }] },
    esgrimista: { efeitos: [{ t: 'danoAtrLimitado', a: 'int', arma: 'leveAgil' }] },
    'especializacao-em-arma': { parametro: { tipo: 'arma', rotulo: 'Arma' } },
    'especializacao-em-armadura': { efeitos: [{ t: 'rd', v: 5, soPesada: true }] },
    'mestre-em-arma': { parametro: { tipo: 'arma', rotulo: 'Arma (a mesma da Especialização em Arma)' } },
    solidez: { efeitos: [{ t: 'solidez' }] },
  });
  Object.assign((P.inventor = P.inventor || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    // conferir: Armeiro (prof. só com armas marciais CORPO A CORPO; Int em vez de For no ataque e dano corpo a corpo)
    // não tem efeito no motor; fica no texto.
    // Balística: a proficiência é uma escolha entre as duas opções (o motor precisa tratar o parâmetro 'opcao';
    // "armas de fogo" = proficiencia 'fogo'); Int em vez de Des no ataque à distância fica no texto.
    balistica: { parametro: { tipo: 'opcao', opcoes: ['armas marciais de ataque à distância', 'armas de fogo'], rotulo: 'Proficiência' } },
    couraceiro: { efeitos: [{ t: 'proficiencia', v: 'pesada' }, { t: 'proficiencia', v: 'escudo' }, { t: 'defesaAtrAlternativo', a: 'int', comArmadura: true }] },
    blindagem: { efeitos: [{ t: 'defesaAtrPesada', a: 'int' }] },
  });
  Object.assign((P.ladino = P.ladino || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    gatuno: { efeitos: [per('atletismo', 2)] },
    'mente-criminosa': { efeitos: [{ t: 'somaAtrPericia', p: 'ladinagem', a: 'int' }, { t: 'somaAtrPericia', p: 'furtividade', a: 'int' }] },
    sombra: { efeitos: [per('furtividade', 2)] },
    'truque-magico': { parametro: { tipo: 'magiaArcana1', rotulo: 'Magia arcana de 1º círculo', atr: 'int' } },
  });
  Object.assign((P.lutador = P.lutador || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    'bracos-calejados': { efeitos: [{ t: 'defesaAtrLimitado', a: 'for', semArmadura: true }] },
    convencido: { efeitos: [{ t: 'resistContra', contra: 'medo e efeitos mentais', v: 5 }] },
    sarado: { efeitos: [{ t: 'pvAtr', a: 'for' }, { t: 'somaAtrPericia', p: 'fortitude', a: 'for' }] },
    // conferir: Trincado (soma Con no dano desarmado) não tem efeito no motor; fica no texto.
  });
  Object.assign((P.nobre = P.nobre || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    'armadura-brilhante': { efeitos: [{ t: 'defesaAtrPesada', a: 'car' }] },
    'educacao-privilegiada': { parametro: { tipo: 'periciasClasse', quantidade: 2, rotulo: 'Duas perícias de nobre' } },
    'voz-poderosa': { efeitos: [per('diplomacia', 2), per('intimidacao', 2)] },
  });
  const virtude = (resumo, efeitos) => ({ virtude: true, resumo, ...(efeitos ? { efeitos } : {}) });
  Object.assign((P.paladino = P.paladino || {}), {
    'aumento-de-atributo': aumentoDeAtributo,
    orar: { parametro: { tipo: 'magiaDivina1', rotulo: 'Magia divina de 1º círculo', atr: 'sab' } },
    'virtude-paladinesca-caridade': virtude('Habilidades de paladino com aliado como alvo custam –1 PM'),
    'virtude-paladinesca-castidade': virtude('Imune a encantamento; +5 em Intuição para perceber blefes', [{ t: 'imunidade', v: 'efeitos de encantamento' }]),
    'virtude-paladinesca-compaixao': virtude('Cura pelas Mãos em alcance curto, 2d6+1 por PM (em vez de 1d8+1)'),
    'virtude-paladinesca-humildade': virtude('1ª rodada de combate, ação completa: PM temporários = Car (cena)'),
    'virtude-paladinesca-temperanca': virtude('Alimento, item alquímico ou poção rende duas doses'),
  });
})(typeof window !== 'undefined' ? window : globalThis);
