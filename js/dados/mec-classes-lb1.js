/*
 * Mecânica das classes do Livro Básico, do Arcanista ao Druida (LB pp. 36–63).
 * Texto literal em dados/fonte/classes-lb1.texto.json (mesmos ids de habilidade e de poder).
 *
 * Convenções (as do Ghanor):
 *   - resumo/efeitos/escolhas podem ser funções (n, E, c): n = nível na classe, E = escolhas do estado,
 *     c = círculo máximo que a classe lança no nível.
 *   - Chave das escolhas de habilidade: 'classe.<id da habilidade>:<id da escolha>'
 *     (ex.: E['classe.caminho-do-arcanista:caminho']).
 *   - magias.circulos = níveis em que liberam o 2º, 3º, 4º e 5º círculo (ESQUEMA).
 *   - poder: true marca "Poder de <classe>" (uma vaga por nível a partir do 2º).
 * Só vira efeito o que muda número fixo da ficha; o resto fica no resumo.
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const { passos, poderDe, per, TERRENOS } = H;

  const evasao = { desde: 2, resumo: 'Reflexos que reduz o dano à metade: se passar, não sofre dano (sem armadura pesada nem imóvel)' };
  const evasaoAprimorada = { desde: 10, resumo: 'Reflexos que reduz o dano à metade: passou, nenhum dano; falhou, metade (sem armadura pesada nem imóvel)' };
  // círculo máximo das classes que liberam um círculo a cada 4 níveis a partir do 5º (arcanista, clérigo)
  const circulo5 = (n) => 1 + [5, 9, 13, 17].filter((k) => k <= n).length;
  const circulo4 = (n) => 1 + [6, 10, 14].filter((k) => k <= n).length;
  const TIPO_DANO = { ácido: 'acido', eletricidade: 'eletricidade', fogo: 'fogo', frio: 'frio' };
  const TIPOS_PARCEIRO = ['ajudante', 'assassino', 'atirador', 'combatente', 'fortão', 'guardião', 'perseguidor', 'montaria'];

  // ---------------------------------------------------------------- Arcanista (LB pp. 36–39)
  const CAMINHO = 'classe.caminho-do-arcanista:caminho';
  const LINHAGEM = 'classe.linhagens-sobrenaturais:linhagem';
  const TIPO_DRACONICO = 'classe.linhagens-sobrenaturais:tipo';
  const ehFeiticeiro = (E) => (E || {})[CAMINHO] === 'feiticeiro';
  const linhagemDe = (E) => (ehFeiticeiro(E) ? (E || {})[LINHAGEM] : null);
  const tipoDraconico = (E) => TIPO_DANO[(E || {})[TIPO_DRACONICO]] || null;
  // Linhagem Abençoada (Deuses p. 33): um deus maior (permanente), uma magia divina de 1º círculo e, "no 2º nível", um poder
  // concedido dele sem ser devoto. Habilidade de classe conta o nível na classe (LB p. 35): o poder vem no 2º nível de arcanista.
  const DEUS_ABENCOADA = 'classe.linhagens-sobrenaturais:deus';
  const deusAbencoada = (E) => { const nome = (E || {})[DEUS_ABENCOADA]; return nome && M.deusesMaiores ? M.deusesMaiores().find((g) => g.nome === nome) || null : null; };
  // magias conhecidas pelo caminho (LB p. 37): bruxo 3 + 1/nível; feiticeiro 3 + 1 nos níveis ímpares a partir do 3º;
  // mago 4 + 1/nível + 1 a cada círculo novo
  const magiasArcanista = (n, E) => {
    const cam = (E || {})[CAMINHO];
    if (cam === 'feiticeiro') return 3 + Math.floor((n - 1) / 2);
    if (cam === 'mago') return 3 + (n - 1) + 1 + (circulo5(n) - 1);
    return 3 + (n - 1);
  };

  const arcanista = {
    atributo: 'Int ou Car', pv1: 8, pvNivel: 2, pmNivel: 6,
    fixas: ['Misticismo', 'Vontade'], quantidade: 2,
    lista: 'Conhecimento, Diplomacia, Enganação, Guerra, Iniciativa, Intimidação, Intuição, Investigação, Nobreza, Ofício, Percepção',
    proficiencias: [],
    // atributo-chave e ritmo de aprendizado mudam com o Caminho do Arcanista (escolha E[CAMINHO]).
    // O integrador aplica "caminhos[<caminho>]" por cima dos valores-base.
    magias: {
      tipo: 'arcana', atributo: 'int', iniciais: 3, aprende: 'todo', circulos: [5, 9, 13, 17],
      escolha: CAMINHO,
      caminhos: {
        bruxo: { atributo: 'int' },
        feiticeiro: { atributo: 'car', aprende: 'impar' }, // 'impar' = uma magia nova no 3º, 5º, 7º... (não no 1º)
        mago: { atributo: 'int', iniciais: 4, extraPorCirculo: 1 }, // +1 magia do círculo novo no 5º, 9º, 13º e 17º
      },
    },
    habilidades: {
      'caminho-do-arcanista': {
        desde: 1,
        escolhas: [{ id: 'caminho', tipo: 'opcao', opcoes: ['bruxo', 'feiticeiro', 'mago'], rotulo: 'Caminho do Arcanista (permanente)' }],
        resumo: (n, E) => {
          const cam = (E || {})[CAMINHO];
          if (cam === 'bruxo') return 'Bruxo: lança magias pelo foco empunhado (ou Misticismo CD 20 + PM); foco com RD 10 e metade dos seus PV; atributo-chave Int';
          if (cam === 'feiticeiro') return 'Feiticeiro: linhagem sobrenatural (herança básica); aprende magia nova só nos níveis ímpares; atributo-chave Car';
          if (cam === 'mago') return 'Mago: só lança magias memorizadas (metade das conhecidas, 1 h de grimório por dia); +1 magia inicial e +1 a cada círculo novo; atributo-chave Int';
          return 'Escolha entre bruxo (Int), feiticeiro (Car) e mago (Int)';
        },
      },
      magias: {
        desde: 1,
        resumo: (n, E, c) => {
          const atr = ehFeiticeiro(E) ? 'Car' : 'Int';
          const div = linhagemDe(E) === 'abençoada' ? ' (e divinas, pela Linhagem Abençoada)' : '';
          return `Magias arcanas${div} até o ${c || circulo5(n)}º círculo (${atr}, soma nos PM); ${magiasArcanista(n, E)} magias conhecidas no ${n}º nível`;
        },
      },
      'poder-de-arcanista': poderDe('arcanista'),
      'alta-arcana': { desde: 20, resumo: 'Magias arcanas custam metade dos PM (depois dos aprimoramentos e reduções)' },
      // só para o feiticeiro; a herança aprimorada e a superior vêm dos poderes de mesmo nome
      'linhagens-sobrenaturais': {
        desde: 1,
        soCom: { escolha: CAMINHO, valor: 'feiticeiro' },
        escolhas: (n, E) => {
          if (!ehFeiticeiro(E)) return [];
          const l = [{ id: 'linhagem', tipo: 'opcao', opcoes: ['dracônica', 'feérica', 'rubra', 'abençoada'], rotulo: 'Linhagem sobrenatural (feiticeiro; abençoada: Deuses de Arton)' }];
          const lin = E[LINHAGEM];
          if (lin === 'dracônica') l.push({ id: 'tipo', tipo: 'opcao', opcoes: Object.keys(TIPO_DANO), rotulo: 'Linhagem Dracônica: tipo de dano' });
          if (lin === 'feérica') l.push({ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'qualquer', escolas: ['encantamento', 'ilusao'], atributos: ['car'], rotulo: 'Linhagem Feérica: magia de 1º círculo de encantamento ou ilusão (arcana ou divina)' });
          if (lin === 'rubra') l.push({ id: 'poder', tipo: 'poder', grupo: 'tormenta', rotulo: 'Linhagem Rubra: poder da Tormenta' });
          if (lin === 'abençoada') {
            const g = deusAbencoada(E);
            l.push({ id: 'deus', tipo: 'opcao', opcoes: (M.deusesMaiores ? M.deusesMaiores() : []).map((x) => x.nome), rotulo: 'Linhagem Abençoada: deus maior (permanente)' });
            l.push({ id: 'magia', tipo: 'magia', circulo: 1, tipoMagia: 'divina', atributos: ['car'], rotulo: 'Linhagem Abençoada: magia divina de 1º círculo' });
            if (g && n >= 2) l.push({ id: 'poder', tipo: 'poder', lista: M.concedidosDoDeus(g), deus: g.id, semDevocao: true, rotulo: `Linhagem Abençoada: poder concedido de ${g.nome} (sem ser devoto)` });
          }
          return l;
        },
        resumo: (n, E) => {
          if (!ehFeiticeiro(E)) return 'Só para o caminho do feiticeiro';
          const lin = E[LINHAGEM];
          if (lin === 'dracônica') return `Dracônica (básica): soma Car nos PV iniciais e RD 5 contra ${E[TIPO_DRACONICO] || 'o tipo escolhido'}`;
          if (lin === 'feérica') return 'Feérica (básica): treinado em Enganação e uma magia de 1º círculo de encantamento ou ilusão';
          if (lin === 'rubra') return 'Rubra (básica): um poder da Tormenta; pode perder outro atributo em vez de Car por poderes da Tormenta';
          if (lin === 'abençoada') { const g = deusAbencoada(E); return `Abençoada (básica, Deuses p. 33): ${g ? g.nome : 'um deus maior (permanente)'}; uma magia divina de 1º círculo e pode aprender magias divinas de 1º círculo como magias de feiticeiro; ${n >= 2 ? 'um poder concedido dele, sem ser devoto' : 'no 2º nível de arcanista, um poder concedido dele, sem ser devoto'}`; }
          return 'Escolha a linhagem: dracônica, feérica, rubra ou abençoada';
        },
        efeitos: (n, E) => {
          const lin = linhagemDe(E);
          if (lin === 'dracônica') { const t = tipoDraconico(E); return [{ t: 'pvAtr', a: 'car' }, ...(t ? [{ t: 'rd', v: 5, tipo: t }] : [])]; }
          if (lin === 'feérica') return [{ t: 'treino', p: 'enganacao' }];
          return []; // rubra: o poder da Tormenta vem da escolha
        },
      },
    },
  };

  // ---------------------------------------------------------------- Bárbaro (LB pp. 40–42)
  const barbaro = {
    atributo: 'For', pv1: 24, pvNivel: 6, pmNivel: 3,
    fixas: ['Fortitude', 'Luta'], quantidade: 4,
    lista: 'Adestramento, Atletismo, Cavalgar, Iniciativa, Intimidação, Ofício, Percepção, Pontaria, Sobrevivência, Vontade',
    proficiencias: ['marcial', 'escudo'],
    habilidades: {
      furia: {
        desde: 1,
        resumo: (n) => {
          const max = 2 + passos(n, 1, 5);
          return `2 PM: +2 em ataques e dano corpo a corpo${max > 2 ? `; +1 PM por +1, até +${max} (${max} PM)` : ''}${n >= 20 ? ', dobrado pela Fúria Titânica' : ''}; sem ações de calma (Furtividade, magias); acaba se passar a rodada sem atacar nem ser alvo hostil`;
        },
      },
      'poder-de-barbaro': poderDe('bárbaro'),
      'instinto-selvagem': {
        desde: 3,
        resumo: (n) => `+${1 + passos(n, 3, 6)} em rolagens de dano, Percepção e Reflexos`,
        efeitos: (n) => { const v = 1 + passos(n, 3, 6); return [{ t: 'danoTodos', v }, per('percepcao', v), per('reflexos', v)]; },
      },
      'reducao-de-dano': {
        desde: 5,
        resumo: (n) => `Redução de dano ${Math.min(10, 2 + 2 * passos(n, 5, 3))}`,
        efeitos: (n) => [{ t: 'rd', v: Math.min(10, 2 + 2 * passos(n, 5, 3)) }],
      },
      'furia-titanica': { desde: 20, resumo: 'O bônus de ataque e dano da Fúria é dobrado (5 PM: +10)' },
    },
  };

  // ---------------------------------------------------------------- Bardo (LB pp. 43–45)
  const bardo = {
    atributo: 'Car', pv1: 12, pvNivel: 3, pmNivel: 4,
    fixas: ['Atuação', 'Reflexos'], quantidade: 6,
    lista: 'Acrobacia, Cavalgar, Conhecimento, Diplomacia, Enganação, Furtividade, Iniciativa, Intuição, Investigação, Jogatina, Ladinagem, Luta, Misticismo, Nobreza, Percepção, Pontaria, Vontade',
    proficiencias: ['marcial'],
    // três escolas, escolha permanente (LB p. 44); lança vestindo armadura leve sem teste de Misticismo
    magias: { tipo: 'arcana', atributo: 'car', iniciais: 2, aprende: 'par', circulos: [6, 10, 14], escolas: 3, armaduraLeve: true },
    habilidades: {
      inspiracao: {
        desde: 1,
        resumo: (n) => { const max = 1 + passos(n, 1, 4); return `Padrão + 2 PM: você e aliados em alcance curto +1 em testes de perícia (cena)${max > 1 ? `; +2 PM por +1, até +${max} (${2 * max} PM)` : ''}`; },
      },
      magias: { desde: 1, resumo: (n, E, c) => `Magias arcanas de 3 escolas até o ${c || circulo4(n)}º círculo (Car, soma nos PM); ${2 + Math.floor(n / 2)} magias conhecidas no ${n}º nível; sem teste de Misticismo com armadura leve` },
      'poder-de-bardo': poderDe('bardo'),
      ecletico: { desde: 2, resumo: '1 PM: recebe os benefícios de treinado numa perícia para um teste' },
      'artista-completo': { desde: 20, resumo: 'Inspiração como ação livre; sob ela, habilidades de bardo (e magias) custam metade dos PM' },
    },
  };

  // ---------------------------------------------------------------- Bucaneiro (LB pp. 46–48)
  const bucaneiro = {
    atributo: 'Des', pv1: 16, pvNivel: 4, pmNivel: 3,
    fixas: ['Reflexos'], ou: [['Luta', 'Pontaria']], quantidade: 4,
    lista: 'Acrobacia, Atletismo, Atuação, Enganação, Fortitude, Furtividade, Iniciativa, Intimidação, Jogatina, Luta, Ofício, Percepção, Pilotagem, Pontaria',
    proficiencias: ['marcial'],
    habilidades: {
      audacia: { desde: 1, resumo: '2 PM: soma Car num teste de perícia (não em testes de ataque)' },
      insolencia: { desde: 1, resumo: 'Soma Car na Defesa, limitado pelo nível (sem armadura pesada nem imóvel)', efeitos: [{ t: 'defesaAtrLimitado', a: 'car' }] },
      evasao,
      'poder-de-bucaneiro': poderDe('bucaneiro'),
      'esquiva-sagaz': {
        desde: 3,
        resumo: (n) => `+${1 + passos(n, 3, 4)} na Defesa e em Reflexos (sem armadura pesada nem imóvel)`,
        efeitos: (n) => { const v = 1 + passos(n, 3, 4); return [{ t: 'defesa', v, semPesada: true }, { t: 'pericia', p: 'reflexos', v, semPesada: true }]; },
      },
      panache: { desde: 5, resumo: 'Recupera 1 PM ao fazer um acerto crítico ou levar um inimigo a 0 PV' },
      'evasao-aprimorada': evasaoAprimorada,
      'sorte-de-nimb': { desde: 20, resumo: '5 PM: rola de novo um teste; na segunda rolagem, 11 ou mais conta como 20 natural' },
    },
  };

  // ---------------------------------------------------------------- Caçador (LB pp. 49–51)
  const MARCA = ['1d4', '1d8', '1d12', '2d8', '2d10'];
  const cacador = {
    atributo: 'For ou Des', pv1: 16, pvNivel: 4, pmNivel: 4,
    fixas: ['Sobrevivência'], ou: [['Luta', 'Pontaria']], quantidade: 6,
    lista: 'Adestramento, Atletismo, Cavalgar, Cura, Fortitude, Furtividade, Iniciativa, Investigação, Luta, Ofício, Percepção, Pontaria, Reflexos',
    proficiencias: ['marcial', 'escudo'],
    // Tabela 1-3 (p. 32) × página da classe (p. 50): vale a página da classe (4 PM, "mais 6")
    nota: 'A Tabela 1-3 (LB p. 32) diz 6 PM por nível e "mais 4" perícias; a página da classe (p. 50) diz 4 PM e "mais 6". O app usa a página da classe.',
    habilidades: {
      'marca-da-presa': {
        desde: 1,
        resumo: (n) => { const k = Math.min(4, passos(n, 1, 4)); return `Movimento + 1 PM: +1d4 no dano contra uma criatura em alcance curto (cena)${k ? `; +1 PM por passo, até +${MARCA[k]} (${1 + k} PM)` : ''}`; },
      },
      rastreador: { desde: 1, resumo: '+2 em Sobrevivência; rastreia com o deslocamento normal sem penalidade', efeitos: [per('sobrevivencia', 2)] },
      'poder-de-cacador': poderDe('caçador'),
      explorador: {
        desde: 3,
        escolhas: (n) => [3, 7, 11, 15, 19].filter((k) => k <= n).map((k) => ({
          id: 'terreno' + k, tipo: 'opcao', opcoes: k >= 11 ? TERRENOS.concat('área de Tormenta') : TERRENOS,
          rotulo: `Explorador, ${k}º nível: ${k === 3 ? 'terreno' : 'terreno novo ou +2 num já escolhido'}`,
        })),
        resumo: (n, E) => {
          const cont = {};
          [3, 7, 11, 15, 19].filter((k) => k <= n).forEach((k) => { const t = (E || {})['classe.explorador:terreno' + k]; if (t) cont[t] = (cont[t] || 0) + 1; });
          const lista = Object.entries(cont).map(([t, q]) => t + (q > 1 ? ` (+${2 * (q - 1)})` : '')).join(', ');
          return `No terreno: soma Sab (mín. +1) na Defesa e em Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência — ${lista || 'terrenos a escolher'}`;
        },
      },
      'caminho-do-explorador': { desde: 5, resumo: 'Nos terrenos de Explorador, ignora terreno difícil e a CD para rastreá-lo sobe +10' },
      'mestre-cacador': { desde: 20, resumo: 'Marca da Presa como ação livre; +5 PM nela: +2 na margem de ameaça contra a presa; recupera 5 PM ao levar a presa a 0 PV' },
    },
  };

  // ---------------------------------------------------------------- Cavaleiro (LB pp. 52–55)
  const CAMINHO_CAV = 'classe.caminho-do-cavaleiro:caminho';
  const cavaleiro = {
    atributo: 'For', pv1: 20, pvNivel: 5, pmNivel: 3,
    fixas: ['Fortitude', 'Luta'], quantidade: 2,
    lista: 'Adestramento, Atletismo, Cavalgar, Diplomacia, Guerra, Iniciativa, Intimidação, Nobreza, Percepção, Vontade',
    proficiencias: ['marcial', 'pesada', 'escudo'],
    habilidades: {
      'codigo-de-honra': { desde: 1, resumo: 'Não ataca pelas costas (sem bônus de flanquear), caídos, desprevenidos ou incapazes de lutar; violar = perde todos os PM até o dia seguinte' },
      baluarte: {
        desde: 1,
        resumo: (n) => {
          const max = 2 + 2 * passos(n, 1, 4);
          const aliados = n >= 15 ? '; +2 PM: aliados adjacentes; +5 PM: aliados em alcance curto' : n >= 7 ? '; +2 PM: aliados adjacentes' : '';
          return `Ao sofrer ataque ou fazer teste de resistência, 1 PM: +2 na Defesa e resistências até seu próximo turno${max > 2 ? `; +1 PM por +2, até +${max} (${max / 2} PM)` : ''}${aliados}`;
        },
      },
      duelo: {
        desde: 2,
        resumo: (n) => { const max = 2 + passos(n, 2, 5); return `2 PM: +2 em ataque e dano contra um oponente em alcance curto (cena; acaba se atacar outro)${max > 2 ? `; +1 PM por +1, até +${max} (${max} PM)` : ''}`; },
      },
      'poder-de-cavaleiro': poderDe('cavaleiro'),
      'caminho-do-cavaleiro': {
        desde: 5,
        escolhas: [{ id: 'caminho', tipo: 'opcao', opcoes: ['bastião', 'montaria'], rotulo: 'Caminho do Cavaleiro' }],
        resumo: (n, E) => {
          const v = (E || {})[CAMINHO_CAV];
          if (v === 'bastião') return 'Bastião: RD 5 usando armadura pesada (acumula com Especialização em Armadura)';
          if (v === 'montaria') return `Montaria: cavalo de guerra, parceiro ${n >= 11 ? 'mestre' : 'veterano'}; +5 em Adestramento e Cavalgar com ele`;
          return 'Escolha entre Bastião e Montaria';
        },
        efeitos: (n, E) => ((E || {})[CAMINHO_CAV] === 'bastião' ? [{ t: 'rd', v: 5, soPesada: true }] : []),
      },
      resoluto: { desde: 11, resumo: '1 PM: refaz com +5 um teste de resistência contra uma condição que o afeta (uma vez por efeito)' },
      'bravura-final': { desde: 20, resumo: '3 PM: continua consciente e de pé com 0 PV ou menos (sustentada)' },
    },
  };

  // ---------------------------------------------------------------- Clérigo (LB pp. 56–58)
  // devoto obrigatório (Devoto Fiel, p. 57): deus maior com DOIS poderes concedidos, ou o Panteão
  // (nenhum poder concedido; única O&R: não usar armas cortantes ou perfurantes; arma preferida maça;
  // energia positiva ou negativa à escolha, permanente). A escolha do deus fica com o domínio de divindades.
  const clerigo = {
    atributo: 'Sab', pv1: 16, pvNivel: 4, pmNivel: 5,
    fixas: ['Religião', 'Vontade'], quantidade: 2,
    lista: 'Conhecimento, Cura, Diplomacia, Fortitude, Iniciativa, Intuição, Luta, Misticismo, Nobreza, Ofício, Percepção',
    proficiencias: ['pesada', 'escudo'],
    devoto: { obrigatorio: true, poderesConcedidos: 2, deuses: 'maior', panteao: true },
    magias: { tipo: 'divina', atributo: 'sab', iniciais: 3, aprende: 'todo', circulos: [5, 9, 13, 17] },
    habilidades: {
      'devoto-fiel': { desde: 1, resumo: 'Devoto de um deus maior com dois poderes concedidos, ou do Panteão (sem poder concedido, não usa armas cortantes nem perfurantes, maça, energia à escolha)' },
      magias: { desde: 1, resumo: (n, E, c) => `Magias divinas até o ${c || circulo5(n)}º círculo (Sab, soma nos PM); ${3 + (n - 1)} magias conhecidas no ${n}º nível` },
      'poder-de-clerigo': poderDe('clérigo'),
      'mao-da-divindade': { desde: 20, resumo: 'Completa + 15 PM: lança três magias divinas quaisquer como ação livre, sem gastar PM; depois fica atordoado 1d4 rodadas' },
    },
  };

  // ---------------------------------------------------------------- Druida (LB pp. 60–63)
  // devoto obrigatório (Devoto Fiel, p. 61): Allihanna, Megalokk ou Oceano, com DOIS poderes concedidos.
  // A página do druida não restringe armaduras (a rejeição ao metal fica só na descrição, p. 60).
  const druida = {
    atributo: 'Sab', pv1: 16, pvNivel: 4, pmNivel: 4,
    fixas: ['Sobrevivência', 'Vontade'], quantidade: 4,
    lista: 'Adestramento, Atletismo, Cavalgar, Conhecimento, Cura, Fortitude, Iniciativa, Intuição, Luta, Misticismo, Ofício, Percepção, Religião',
    proficiencias: ['escudo'],
    devoto: { obrigatorio: true, poderesConcedidos: 2, deuses: ['allihanna', 'megalokk', 'oceano'] },
    magias: { tipo: 'divina', atributo: 'sab', iniciais: 2, aprende: 'par', circulos: [6, 10, 14], escolas: 3 },
    habilidades: {
      'devoto-fiel': { desde: 1, resumo: 'Devoto de Allihanna, Megalokk ou Oceano, com dois poderes concedidos' },
      'empatia-selvagem': { desde: 1, resumo: 'Comunica-se com animais; usa Adestramento com eles para mudar atitude e persuadir' },
      magias: { desde: 1, resumo: (n, E, c) => `Magias divinas de 3 escolas até o ${c || circulo4(n)}º círculo (Sab, soma nos PM); ${2 + Math.floor(n / 2)} magias conhecidas no ${n}º nível` },
      'caminho-dos-ermos': { desde: 2, resumo: 'Em terrenos naturais, ignora terreno difícil e a CD para rastreá-lo sobe +10' },
      'poder-de-druida': poderDe('druida'),
      'forca-da-natureza': {
        desde: 20,
        resumo: 'Todas as magias custam –2 PM e têm +2 na CD (–4 PM e +4 em terrenos naturais)',
        efeitos: [{ t: 'cdMagias', v: 2 }, { t: 'custoMagias', v: 2 }], // o dobro em terreno natural fica no resumo
      },
    },
  };

  Object.assign((M.classes = M.classes || {}), { arcanista, barbaro, bardo, bucaneiro, cacador, cavaleiro, clerigo, druida });

  /*
   * Poderes de classe com efeito fixo ou parâmetro. Tipos de parâmetro além dos do Ghanor:
   *   'escola' (uma escola de magia, ids do ESQUEMA) e 'opcao' (lista fechada em "opcoes";
   *   "efeitosPorOpcao"/"magiaPorOpcao" dizem o que cada opção dá).
   */
  const aumento = { parametro: { tipo: 'atributo', rotulo: 'Atributo' } }; // +1; uma vez por patamar para o mesmo atributo
  const companheiro = { parametro: { tipo: 'opcao', opcoes: TIPOS_PARCEIRO, rotulo: 'Tipo do companheiro animal (parceiro iniciante; veterano no 7º, mestre no 15º)' } };
  const PC = (M.poderesClasse = M.poderesClasse || {});

  PC.arcanista = Object.assign(PC.arcanista || {}, {
    'aumento-de-atributo': aumento,
    'conhecimento-magico': { efeitos: [{ t: 'magiasExtras', v: 2 }] }, // repetível
    'especialista-em-escola': { parametro: { tipo: 'escola', rotulo: 'Escola de magia' }, resumo: '+2 na CD das magias da escola escolhida' },
    'mestre-em-escola': { parametro: { tipo: 'escola', rotulo: 'Escola de magia (a mesma de Especialista em Escola)' }, resumo: 'Magias da escola escolhida custam –1 PM' },
    familiar: {
      parametro: {
        tipo: 'opcao', rotulo: 'Familiar',
        opcoes: ['borboleta', 'cobra', 'coruja', 'corvo', 'falcão', 'gato', 'lagarto', 'morcego', 'rato', 'sapo'],
        // borboleta/cobra/lagarto: +1 na CD de Vontade/Fortitude/Reflexos contra suas magias (o motor não separa CD por resistência)
        efeitosPorOpcao: {
          gato: [{ t: 'sentido', v: 'visão no escuro' }, per('furtividade', 2)],
          morcego: [{ t: 'sentido', v: 'percepção às cegas' }], // alcance curto
          rato: [{ t: 'atrPericia', p: 'fortitude', a: 'chave' }],
          sapo: [{ t: 'pvAtr', a: 'chave' }], // cumulativo (LB p. 38)
        },
      },
    },
    'fortalecimento-arcano': { efeitos: [{ t: 'cdMagiaFortalecida' }] }, // +1 na CD; +2 se lança 4º círculo
    'poder-magico': { efeitos: [{ t: 'pmNivel', v: 1 }] }, // conferir: é +1 PM por nível DE ARCANISTA (multiclasse)
    // heranças (LB p. 39): dependem da linhagem escolhida em Linhagens Sobrenaturais
    'heranca-aprimorada': {
      resumo: 'Dracônica: magias do tipo escolhido –1 PM e +1 dano por dado. Feérica: +2 na CD e –1 PM em encantamento e ilusão. Rubra: uma magia por poder da Tormenta custa –1 PM. Abençoada: magias divinas de círculo até a sua Sab custam –1 PM; aprende divinas de 2º e 3º círculos como de feiticeiro',
      efeitos: (n, E) => (linhagemDe(E) === 'feérica' ? [{ t: 'custoMagias', v: 1, escolas: ['encantamento', 'ilusao'] }] : []),
    },
    'heranca-superior': {
      resumo: 'Dracônica: soma o dobro de Car nos PV iniciais e fica imune ao tipo escolhido; PM temporários ao derrubar com magia dele. Feérica: +2 em Car; alquebrado se resistirem a seu encantamento/ilusão. Rubra: +4 PM por poder da Tormenta. Abençoada: +1 em Sab; uma magia divina de cada círculo que lança (limitado pela Sab), trocável a cada descanso; aprende divinas de 4º e 5º círculos',
      efeitos: (n, E) => {
        const lin = linhagemDe(E);
        if (lin === 'abençoada') return [{ t: 'atr', a: 'sab', v: 1 }];
        if (lin === 'dracônica') { const t = tipoDraconico(E); return [{ t: 'pvAtr', a: 'car' }, ...(t ? [{ t: 'imunidade', v: 'dano de ' + (E[TIPO_DRACONICO]) }] : [])]; } // 2º pvAtr = o dobro
        if (lin === 'feérica') return [{ t: 'atr', a: 'car', v: 2 }];
        return []; // rubra: +4 PM por poder da Tormenta (o integrador conta os poderes)
      },
    },
  });

  PC.barbaro = Object.assign(PC.barbaro || {}, {
    'aumento-de-atributo': aumento,
    'critico-brutal': { efeitos: [{ t: 'criticoCorpo', v: 1 }] }, // corpo a corpo e arremesso
    'furia-da-savana': { efeitos: [{ t: 'desloc', v: 3 }] },
    'pele-de-ferro': { efeitos: [{ t: 'defesa', v: 4, semPesada: true }] },
    'pele-de-aco': { efeitos: [{ t: 'defesa', v: 4, semPesada: true }] }, // Pele de Ferro passa a +8
    supersticao: { efeitos: [{ t: 'resistContra', contra: 'magia', v: 5 }] },
    'totem-espiritual': {
      efeitos: [{ t: 'pmAtr', a: 'sab' }],
      parametro: {
        tipo: 'opcao', rotulo: 'Animal totêmico',
        opcoes: ['coruja', 'corvo', 'falcão', 'grifo', 'lobo', 'raposa', 'tartaruga', 'urso'],
        // aprende a magia (atributo-chave Sab) e pode lançá-la em fúria
        magiaPorOpcao: { coruja: 'orientacao', corvo: 'visao-mistica', falcão: 'detectar-ameacas', grifo: 'primor-atletico', lobo: 'concentracao-de-combate', raposa: 'imagem-espelhada', tartaruga: 'armadura-arcana', urso: 'vitalidade-fantasma' },
        atributo: 'sab',
      },
    },
  });

  PC.bardo = Object.assign(PC.bardo || {}, {
    'aumento-de-atributo': aumento,
    'aumentar-repertorio': { efeitos: [{ t: 'magiasExtras', v: 2, tipoMagia: 'qualquer' }] }, // das escolas do bardo, arcanas ou divinas; repetível
  });

  PC.bucaneiro = Object.assign(PC.bucaneiro || {}, {
    'aumento-de-atributo': aumento,
    esgrimista: { efeitos: [{ t: 'danoAtrLimitado', a: 'int', arma: 'leveAgil' }] },
    'flagelo-dos-mares': { efeitos: [{ t: 'magia', id: 'amedrontar', atr: 'car' }] }, // não é habilidade mágica (p. 48)
    'pernas-do-mar': { efeitos: [per('acrobacia', 2), per('atletismo', 2)] },
    // conferir: alvo 'fogo' (armas de fogo) é novo no armaCond
    pistoleiro: { efeitos: [{ t: 'proficiencia', v: 'fogo' }, { t: 'armaCond', alvo: 'fogo', dano: 2 }] },
    'presenca-paralisante': { efeitos: [{ t: 'somaAtrPericia', p: 'iniciativa', a: 'car' }] },
  });

  PC.cacador = Object.assign(PC.cacador || {}, {
    'aumento-de-atributo': aumento,
    arqueiro: { efeitos: [{ t: 'danoAtrLimitado', a: 'sab', arma: 'distancia' }] },
    'companheiro-animal': companheiro,
    'elo-com-a-natureza': { efeitos: [{ t: 'pmAtr', a: 'sab' }, { t: 'magia', id: 'caminhos-da-natureza', atr: 'sab' }] },
    'inimigo-de-criatura': { parametro: { tipo: 'opcao', opcoes: ['animal', 'construto', 'espírito', 'monstro', 'morto-vivo', 'duas raças humanoides'], rotulo: 'Inimigo de (tipo de criatura ou duas raças humanoides)' } }, // repetível
  });

  PC.cavaleiro = Object.assign(PC.cavaleiro || {}, {
    'aumento-de-atributo': aumento,
    // armas +1 no dano e armadura +1 na Defesa (só armas: armaCond 'todas' em vez de danoTodos)
    escudeiro: { efeitos: [{ t: 'armaCond', alvo: 'todas', dano: 1 }, { t: 'defesa', v: 1, comArmadura: true }] },
    'especializacao-em-armadura': { efeitos: [{ t: 'rd', v: 5, soPesada: true }] }, // acumula com Bastião
    etiqueta: { efeitos: [per('diplomacia', 2), per('nobreza', 2)] },
    pajem: { efeitos: [per('diplomacia', 2)] },
    solidez: { efeitos: [{ t: 'solidez' }] }, // com escudo, o bônus de Defesa dele soma nos testes de resistência
  });

  PC.clerigo = Object.assign(PC.clerigo || {}, {
    'aumento-de-atributo': aumento,
    // Abençoar Arma: proficiência na arma preferida do deus — o integrador cruza com divindades.armaPreferida
    'abencoar-arma': { resumo: 'Proficiência na arma preferida do seu deus; movimento + 3 PM: arma mágica, dano +1 passo e Sab no ataque e dano (cena)' },
    'conhecimento-magico': { efeitos: [{ t: 'magiasExtras', v: 2 }] }, // repetível
  });

  PC.druida = Object.assign(PC.druida || {}, {
    'aumento-de-atributo': aumento,
    // Aspectos: uma magia da escola indicada, arcana ou divina, de qualquer círculo que possa lançar (pode estar fora das 3 escolas)
    'aspecto-do-inverno': { efeitos: [{ t: 'magiasExtras', v: 1 }, { t: 'magiasForaLista', v: 1, escolas: ['convocacao', 'evocacao'] }, { t: 'rd', v: 5, tipo: 'frio' }] },
    'aspecto-do-outono': { efeitos: [{ t: 'magiasExtras', v: 1 }, { t: 'magiasForaLista', v: 1, escolas: ['necromancia'] }] },
    'aspecto-da-primavera': { efeitos: [{ t: 'magiasExtras', v: 1 }, { t: 'magiasForaLista', v: 1, escolas: ['encantamento', 'ilusao'] }] }, // + Car (mín. 1) magias com –1 PM
    'aspecto-do-verao': { efeitos: [{ t: 'magiasExtras', v: 1 }, { t: 'magiasForaLista', v: 1, escolas: ['transmutacao'] }] },
    'companheiro-animal': companheiro, // repetível, com companheiros diferentes (limite de parceiros)
    'companheiro-animal-aprimorado': { parametro: { tipo: 'opcao', opcoes: TIPOS_PARCEIRO, rotulo: 'Segundo tipo do companheiro' } },
    'companheiro-animal-magico': { parametro: { tipo: 'opcao', opcoes: ['adepto', 'destruidor', 'magivocador', 'médico'], rotulo: 'Segundo tipo mágico do companheiro' } },
    'forca-dos-penhascos': { efeitos: [per('fortitude', 2)] },
    'liberdade-da-pradaria': { efeitos: [per('reflexos', 2)] },
    'presas-afiadas': { efeitos: [{ t: 'armaCond', alvo: 'natural', margem: 2 }] },
    'segredos-da-natureza': { efeitos: [{ t: 'magiasExtras', v: 2, tipoMagia: 'qualquer' }] }, // das escolas do druida, arcanas ou divinas; repetível
    'tranquilidade-dos-lagos': { efeitos: [per('vontade', 2)] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
