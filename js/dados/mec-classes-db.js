(function (raiz) {
/*
 * Mecânica do Samurai (Dragão Brasil). Texto literal em dados/fonte/classes-db.texto.json (mesmos ids), transcrito da
 * página "Samurai (Dragão Brasil)" do Tormenta Collab Wiki (CC-BY-SA); a página não diz o número da revista nem a página.
 *
 * Convenções (as de mec-classes-lb1.js / lb2.js): resumo/efeitos podem ser funções (n, E): n = nível na classe.
 * Só vira efeito o que muda número fixo da ficha; o resto fica no resumo.
 *
 * Campos novos (lidos pelo regras.js):
 *   classe.ancestral        a arma ancestral: arma inicial, melhorias(n) e encantos(n) que ela pode ter no nível n
 *                           de samurai. As armas ancestrais ficam em estado.equipamento.possuidos com ancestral:
 *                           'principal' | 'adicional' | 'daisho' (sem preço e sem venda; o passo Equipamento cria).
 *   poder.porPatamar        nome do grupo de poderes que só pode ser escolhido uma vez por patamar
 *                           (as opções de Despertar Ancestral, "não mais de uma vez por patamar").
 *   armaCond alvo           'ancestral' (só a arma ancestral) e 'ancestralCorpo' (ela em corpo a corpo); campos
 *                           mult (multiplicador de crítico), danoAtrLim (atributo no dano, limitado pelo nível),
 *                           duasMaos (só usando com as duas mãos) e atrAtaque (atributo no lugar do de sempre, se maior).
 */
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const { passos, poderDe, per } = H;

  // Arma Ancestral: 1 melhoria no 1º nível e mais uma no 4º, 6º e 8º; Arma Espiritual: um encanto no 10º, 12º e 14º
  const melhoriasAncestral = (n) => 1 + [4, 6, 8].filter((k) => k <= n).length;
  const encantosAncestral = (n) => [10, 12, 14].filter((k) => k <= n).length;
  const dadoKiai = (n) => ['1d4', '1d6', '1d8', '1d10', '1d12'][[5, 9, 13, 17].filter((k) => k <= n).length];
  const olhar = (n) => 1 + passos(n, 3, 6); // +1 no 3º, +2 no 9º, +3 no 15º

  M.classes = M.classes || {};
  M.classes.samurai = {
    // atributo-chave: a página não diz. Sab primeiro porque todas as CDs da classe são "CD Sab" (Kiai Estremecedor,
    // Avalanche Súbita, Venha Cá...); For porque Luta é a perícia de ataque da classe. [Adição]
    atributo: 'Sab e For', pv1: 20, pvNivel: 5, pmNivel: 3,
    fixas: ['Luta', 'Vontade'], ou: [], quantidade: 2,
    lista: 'Acrobacia, Adestramento, Atletismo, Cavalgar, Conhecimento, Diplomacia, Fortitude, Guerra, Iniciativa, Intimidação, Intuição, Nobreza, Ofício, Percepção, Pontaria',
    proficiencias: ['marcial', 'pesada'],
    ancestral: { arma: 'katana', daisho: 'espada-curta', melhorias: melhoriasAncestral, encantos: encantosAncestral, precoInicial: 500 },
    nota: 'Samurai: classe da revista Dragão Brasil com o texto do Tormenta Collab Wiki (CC-BY-SA), que não diz a edição nem o atributo-chave; o app usa Sab e For (as CDs da classe são por Sab). Confirme com o mestre.',
    habilidades: {
      'arma-ancestral': {
        desde: 1,
        efeitos: [{ t: 'proficiencia', v: 'katana' }],
        resumo: (n) => `Proficiência com katana; arma ancestral (uma katana superior) com ${melhoriasAncestral(n)} melhoria${melhoriasAncestral(n) > 1 ? 's' : ''}${n < 4 ? ', até T$ 500 no total' : ''}; sem ela, perde todos os PM até o dia seguinte; reforja em uma semana pelo preço básico da arma`,
      },
      'codigo-do-samurai': { desde: 1, resumo: 'Sempre mantém a palavra, não recusa ajuda a inocentes, não mente, não trapaceia nem rouba; violar = perde todos os PM até o dia seguinte' },
      'grito-de-kiai': { desde: 1, resumo: (n) => `Ataque corpo a corpo + 2 PM: rola dois dados e usa o melhor; se acertar, +${dadoKiai(n)} no dano (multiplica no crítico)` },
      'poder-de-samurai': poderDe('samurai'),
      'olhar-assustador': {
        desde: 3,
        efeitos: (n) => [per('intimidacao', olhar(n)), per('intuicao', olhar(n))],
        resumo: (n) => `+${olhar(n)} em Intimidação e Intuição`,
      },
      'arma-espiritual': { desde: 10, resumo: (n) => `A arma ancestral é mágica, com ${encantosAncestral(n)} encanto${encantosAncestral(n) > 1 ? 's' : ''} à sua escolha` },
      shogun: {
        desde: 20,
        efeitos: [{ t: 'armaCond', alvo: 'ancestral', mult: 2 }],
        resumo: 'Multiplicador de crítico da arma ancestral +2; recupera PV iguais a esse dano extra',
      },
    },
  };

  // Poderes de samurai que mudam número fixo da ficha ou pedem parâmetro; os outros ficam só no texto.
  const P = (M.poderesClasse = M.poderesClasse || {});
  P.samurai = Object.assign(P.samurai || {}, {
    'aumento-de-atributo': { parametro: { tipo: 'atributo', rotulo: 'Atributo' } },
    'arma-ancestral-adicional': { resumo: 'Mais uma arma ancestral, de qualquer tipo, com a mesma progressão de melhorias e encantos (crie no passo Equipamento)' },
    'ataque-disciplinado': { efeitos: [{ t: 'armaCond', alvo: 'ancestral', danoAtrLim: 'sab' }], resumo: 'Soma Sab no dano com a arma ancestral (até o seu nível)' },
    'avalanche-das-tres-maos': { efeitos: [{ t: 'armaCond', alvo: 'ancestral', danoAtrLim: 'con', duasMaos: true }], resumo: 'Arma ancestral com as duas mãos: soma Con no dano (até o seu nível)' },
    'corte-da-correnteza': { efeitos: [{ t: 'armaCond', alvo: 'ancestralCorpo', nota: 'em uma mão e nada na outra, margem de ameaça +2 e +1d6 no dano de crítico' }] },
    daisho: { resumo: 'Wakizashi (a espada curta, Heróis p. 277) como arma ancestral adicional, com a mesma progressão (crie no passo Equipamento)' },
    'emblema-do-imperio-de-jade': { efeitos: ['diplomacia', 'guerra', 'nobreza'].map((p) => ({ t: 'somaAtrPericia', p, a: 'sab' })) },
    'espirito-incisivo': { efeitos: [{ t: 'armaCond', alvo: 'ancestral', mult: 1 }] },
    'honra-inabalavel': { efeitos: [{ t: 'pvAtr', a: 'sab' }, { t: 'imunidade', v: 'medo' }] },
    iaijutsu: { efeitos: [{ t: 'somaAtrPericia', p: 'iniciativa', a: 'sab' }, { t: 'saqueRapido' }] },
    // "pode usar sua Sabedoria em vez de Destreza nos testes de ataque" com armas de ataque à distância
    kyudo: { efeitos: [{ t: 'armaCond', alvo: 'distancia', atrAtaque: 'sab' }] },
  });

  // Despertar Ancestral: cada opção é um poder à parte, um por patamar
  const DESPERTAR = ('acima-do-bem-e-do-mal ancestral-dancarino aspecto-assustador aspecto-dourado aspecto-opulento avalanche-subita '
    + 'cortar-magia corte-do-vacuo cortador-de-cavalos danca-dos-elementos dor-infinita engenhosidade-alquimica escudo-ancestral '
    + 'essencia-fluida essencia-gelida essencia-invencivel essencia-lefeu essencia-marinha essencia-prateada essencia-monstruosa '
    + 'essencia-rubi essencia-virente fulgor-purpura golpe-fantasma instinto-destruidor lamina-invertida lamina-sedenta '
    + 'misterio-nebuloso nada-alem-de-um-assassino paradoxo-absoluto paradoxo-da-celeridade paradoxo-da-extincao '
    + 'paradoxo-da-extremidade paradoxo-do-gume paradoxo-da-magia paradoxo-viperino perfeicao-marcial tiro-perfeito '
    + 'trovao-incessante roda-fluvial venha-ca voo-da-andorinha').split(' ');
  const DESPERTAR_EXTRA = {
    'essencia-marinha': { efeitos: [{ t: 'somaAtrPericia', p: 'atletismo', a: 'sab' }] },
  };
  DESPERTAR.forEach((id) => { P.samurai['despertar-' + id] = Object.assign({ porPatamar: 'Despertar Ancestral' }, DESPERTAR_EXTRA[id] || {}); });
})(typeof window !== 'undefined' ? window : globalThis);
