/*
 * Mecânica das distinções (Heróis de Arton pp. 104–195; Deuses de Arton pp. 68–143).
 * Texto literal em dados/fonte/distincoes.texto.json (mesmos ids de distinção e de poder).
 *
 * M.distincoes[id] = { marca: { efeitos?, resumo }, poderes: { <id do poder>: { efeitos?, resumo } } }
 *   - Só vira efeito o que muda número fixo da ficha. Bônus que crescem com o total de poderes da distinção
 *     entram pelo valor-base (o do 1º poder) e o crescimento fica no resumo, marcado com "// cresce".
 *   - Escolhas (dragão-real, estilo, técnica etc.) e situações (montado, em fúria, pilotando) ficam só no resumo.
 *   - "por poder" = por poder da distinção que você possui; "outros" = sem contar o próprio poder.
 *   - Magia aprendida só vira efeito { t: 'magia' } quando o texto dá o atributo-chave.
 */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  const M = (T.mec = T.mec || {});
  const H = T.mecBase;
  const { per } = H;
  const imu = (v) => ({ t: 'imunidade', v });
  const rd = (v, tipo) => (tipo ? { t: 'rd', v, tipo } : { t: 'rd', v });
  const sem = (v) => ({ t: 'sentido', v });

  Object.assign((M.distincoes = M.distincoes || {}), {
    // ---------------------------------------------------------------- Heróis de Arton
    'aeronauta-goblin': {
      marca: { resumo: 'Ação de movimento extra por rodada, só para pilotar a aeronave; sem penalidade para atacar à distância ou lançar magias a bordo de uma aeronave' },
      poderes: {
        'cabeca-nas-nuvens': { resumo: 'Pilotando uma aeronave: +1 em perícias, dano e CD de habilidades e itens (+1 a cada dois outros poderes)' },
        'engenharia-aeronautica': { resumo: 'Fabrica ornitópteros superiores com até duas engenhocas acopladas (fora do limite; só ativam com você pilotando)' },
        'estou-bem-pessoal': { efeitos: [rd(5, 'fogo'), rd(5, 'impacto')], resumo: 'Redução de fogo e impacto 5; metade do dano de quedas' },
        'manobras-defensivas': { resumo: 'Soma Int na Defesa da aeronave que pilota; 2 PM ao sofrer dano: teste de Pilotagem subtraído do dano' },
        'senhor-dos-ceus': { resumo: '1×/rodada, pilotando: 3 PM para uma ação padrão adicional' },
      },
    },
    'algoz-da-tormenta': {
      marca: { efeitos: [imu('Insanidade da Tormenta'), imu('medo (exceto do seu lekael)'), imu('efeitos mentais (exceto do seu lekael)')], resumo: 'Imune à Insanidade da Tormenta e a medo e efeitos mentais, exceto os do lekael a quem serve' },
      poderes: {
        'lar-infernal': { efeitos: [imu('efeitos de áreas de Tormenta')], resumo: 'Imune aos efeitos de áreas de Tormenta; nelas, +5 em perícias e descanso luxuoso' },
        'abracar-anticriacao': { efeitos: [{ t: 'tipoCriatura', v: 'monstro (lefeu)' }], resumo: 'Vira monstro (lefeu) com as habilidades lefeu; sua Insanidade da Tormenta tira 1d6 PM por poder (atributo-chave Sab)' },
        'ataque-corrupto': { resumo: 'Ataques com o benefício de matéria vermelha (cumulativo, sem os efeitos nocivos); +1d6 a cada dois outros poderes' },
        'desprezo-profano': { efeitos: [{ t: 'resistContra', contra: 'magia', v: 1 }], resumo: 'Resistência a magia +1 por poder; lança Dissipar Magia usando Vontade no lugar de Misticismo (não é habilidade mágica)' }, // cresce
        'general-rubro': { resumo: 'Lefeu de ND menor que seu nível ficam prestativos; tocados pela Tormenta ficam enfeitiçados (Vontade CD Sab +2 por poder da Tormenta); parceiro vira também aberrante iniciante' },
      },
    },
    amazona: {
      marca: { efeitos: [{ t: 'defesa', v: 2, semPesada: true }], resumo: '+2 na Defesa sem armadura pesada' },
      poderes: {
        predadora: { resumo: 'Movimento + 2 PM: analisa inimigo em alcance médio; +1 em perícias e dano contra ele e criaturas do mesmo tipo até o fim da cena (+1 PM por +1, até um por outro poder)' },
        'arquearia-montada': { resumo: 'Montada, aplica nos ataques à distância os bônus de ataque e dano da montaria' },
        'bencao-de-hippion': { resumo: 'Parceiro cavalo de guerra veterano (se já tem montaria, ela fornece +2 em sua Destreza); entendem-se sem Adestramento' },
        'estilo-da-amazona': { resumo: '1×/rodada, ao atacar corpo a corpo com uma mão livre ou com escudo leve: 2 PM para ataque adicional com arma de arremesso' },
        'nunca-ceder': { resumo: '2 PM ao falhar em resistência contra efeito de inimigo: repete com bônus igual aos poderes da distinção (1× por efeito)' },
        'rainha-amazona': { efeitos: [{ t: 'atr', a: 'car', v: 1 }], resumo: '+1 em Carisma; com Predadora, o bônus também vira RD contra criaturas desse tipo' },
      },
    },
    'armadilheiro-mestre': {
      marca: { resumo: '+2 em perícias relacionadas a armadilhas (encontrar, desarmar, resistir); recupera 1 PM ao desarmar armadilha alheia' },
      poderes: {
        'armadilha-instantanea': { resumo: 'Duas armadilhas de armadilheiro ou caçador, preparadas sem ambiente propício e com Int na CD; +1 armadilha a cada novo poder' },
        'armadilha-distante': { resumo: '1 PM: prepara a armadilha em qualquer espaço desocupado em alcance curto' },
        'armadilha-furtiva': { resumo: 'Armadilhas com +5 na CD e o dano do Ataque Furtivo (não contra quem não fica desprevenido ou surpreendido)' },
        'armadilha-recarregavel': { resumo: '1 PM quando uma armadilha sua em alcance médio dispara: ela se rearma no início do seu próximo turno' },
        'aumentar-complexidade': { resumo: 'Soma Int no dano e na CD das armadilhas; área de 4,5m de lado; dispara como ação livre em alcance médio' },
        'tripla-ameaca': { resumo: '10 PM: prepara até 3 armadilhas ao mesmo tempo, em pontos diferentes em alcance curto' },
      },
    },
    'arqueiro-de-lenorienn': {
      marca: { resumo: 'Seu arco vira arco arcano: conta como item esotérico e recebe melhorias e encantos de armas e de esotéricos' },
      poderes: {
        'energizar-arco': { resumo: 'Aprende Arma Mágica e a lança no arco arcano como ação de movimento (se já a conhece, –1 PM)' },
        'chuva-de-flechas': { resumo: 'Padrão + 2 PM: um ataque com o arco contra vários inimigos (limite = atributo-chave arcano) e uma rolagem de dano' },
        'encantar-flechas': { resumo: 'Ganha 20 flechas mágicas menores e fabrica flechas mágicas (médias com 3º círculo, maiores com 4º)' },
        'flecha-da-morte': { resumo: 'Cria flechas da morte (1 dia, T$ 100): +1 dado de dano, +2 na margem de ameaça (+1 a cada dois outros poderes); máximo = poderes' },
        'flecha-de-toque': { resumo: 'Magias com ataque corpo a corpo na execução podem usar ataque à distância com o arco arcano' },
        'flecha-explosiva': { resumo: 'Aprimoramento (+2 PM) nas magias de área: o centro é a criatura atingida por um ataque com o arco arcano' },
        'flecha-fantasma': { resumo: '2 PM: flecha etérea com +5 no ataque, ignora cobertura leve e 20 pontos de RD' },
      },
    },
    'bruxo-da-tormenta': {
      marca: { resumo: 'Ao lançar magia, recebe pontos de insanidade (até o círculo da magia); cada PI paga 1 PM do custo' },
      poderes: {
        'conjuracao-insana': { resumo: 'Recebe PI (até o total de poderes) ao lançar magia: +1 na CD por PI' },
        'corromper-magia': { resumo: 'Recebe PI (até o total de poderes) em magia de dano: +1d6 de dano de essência por PI' },
        'escudo-rubro': { resumo: 'Recebe PI (até o total de poderes) em resistência ou dano: +2 no teste ou RD 5 por PI (dobrado contra a Tormenta)' },
        'magia-antiaberrante': { resumo: 'Recebe PI igual ao círculo da magia: ignora 10 de RD e as imunidades de lefeu' },
        'resistencia-a-tormenta': { resumo: 'Aprende Resistência a Energia (se já a conhece, –1 PM) com aprimoramento de +2 PM contra áreas de Tormenta' },
      },
    },
    'cacador-de-cabecas': {
      marca: { efeitos: [per('furtividade', 2)], resumo: '+2 em Furtividade; +2 na margem de ameaça contra desprevenidos' },
      poderes: {
        'predador-alfa': { resumo: '1×/rodada, movimento + 2 PM: Furtividade × Percepção; se vencer, surge adjacente e invisível para o alvo (sem armadura pesada)' },
        'arsenal-do-cacador': { resumo: 'Soma Sab na CD e no dano de preparados alquímicos e venenos; arremesso +1 categoria de alcance; preparar é ação livre' },
        'camuflagem-do-cacador': { resumo: 'Sob camuflagem, a chance de erro vale contra qualquer efeito, não só ataques' },
        'exterminar-presa': { resumo: 'Com Marca da Presa: 1 PM temporário por poder contra a presa; o dano da marca é multiplicado no crítico' },
        'sentidos-de-cacada': { efeitos: [sem('visão no escuro')], resumo: 'Enxerga no escuro, inclusive escuridão mágica; ignora camuflagem por fumaça ou névoa' },
      },
    },
    'cacador-de-dragoes': {
      marca: { resumo: 'Amuleto de escama da honra: 1×/rodada, +1d6 de dano corpo a corpo de um tipo de sopro dos dragões que já derrotou' },
      poderes: {
        'destemor-inflamado': { efeitos: [imu('medo (exceto fobias raciais)')], resumo: 'Imune a medo; quando um inimigo usa medo contra você, +2 em perícias e dano até o fim da cena (+1 a cada dois outros poderes)' },
        'alcar-aos-ceus': { resumo: 'Completa + 2 PM: investida saltando sobre criatura em alcance médio com +1 dado de dano (+1 a cada dois outros poderes; dobrado contra dragões)' },
        'danificar-as-asas': { resumo: '2 PM: o ataque que acerta deixa o alvo caído e lento (Fort CD For ou Des, +1 por poder; dobrado contra dragões)' },
        'entortar-escamas': { resumo: 'No crítico, o alvo sofre –2 na Defesa e –5 na RD até o fim da cena (–5 e –10 com cinco poderes)' },
        'evasao-do-cacador': { resumo: 'Evasão aprimorada; 1×/rodada, ao passar em Reflexos, anda até metade do deslocamento' },
      },
    },
    'campeao-de-dojo': {
      marca: { resumo: 'Movimento: +1d8 no dano do próximo ataque desarmado na rodada' },
      poderes: {
        'golpe-concentrado': { resumo: 'Movimento + 2 PM: +1d8 no dano desarmado até o fim da cena' },
        'caminho-da-mao-armada': { resumo: 'Três armas corpo a corpo contam como ataque desarmado; usa o melhor entre o dano delas e o desarmado' },
        'caminhar-do-dragao': { efeitos: [per('atletismo', 5)], resumo: '+5 em Atletismo; 1 PM: corre no ar por 1 rodada (voo igual ao deslocamento base)' },
        'controlar-a-respiracao': { resumo: 'Movimento + PM (até Sab): cura 2d6 PV por PM (dado +1 passo a cada dois outros poderes)' },
        // conferir: "soma Sab na Defesa" não tem tipo de efeito na lista; só Reflexos entra como efeito
        'sentidos-do-tigre': { efeitos: [{ t: 'somaAtrPericia', p: 'reflexos', a: 'sab', semPesada: true }], resumo: 'Soma Sab na Defesa e em Reflexos (sem armadura pesada nem imóvel)' },
      },
    },
    'capitao-do-conclave-pirata': {
      marca: { efeitos: [per('acrobacia', 2), per('pilotagem', 2)], resumo: '+2 em Acrobacia e Pilotagem; sem penalidade para atacar à distância ou lançar magias a bordo; Solidariedade Pirata' },
      poderes: {
        'icar-a-bandeira-preta': { resumo: '1×/cena, movimento + 5 PM: aliados em alcance curto ganham 5 PV e 1 PM temporários por poder; inimigos abalados 1d4 rodadas (Vontade CD Car)' },
        'lingua-afiada': { resumo: 'Vencer Enganação oposta causa 2d6 de dano psíquico não letal por poder (1×/cena); Audácia em Enganação, Diplomacia ou Intimidação custa –1 PM' },
        'lutar-sujo': { resumo: 'Manobra de truque sujo: o inimigo fica cego, enjoado, lento ou surdo por 1 rodada' },
        'sentenca-de-bolso': { efeitos: [per('intimidacao', 2)], resumo: '+2 em Intimidação e na margem de ameaça com armas de fogo; +2d6 de dano com armas de fogo contra desprevenidos' },
        'vento-em-popa': { resumo: '1×/rodada, 2 PM: ação de movimento adicional (ou Velocidade Ladina –1 PM; –1 PM a bordo de veículo aquático); Audácia em Acrobacia, Atletismo ou Pilotagem –1 PM' },
      },
    },
    carteador: {
      marca: { efeitos: [{ t: 'magia', id: 'sorriso-da-fortuna', atr: 'car', nota: 'não é habilidade mágica; vale em jogos mágicos' }], resumo: 'Aprende Sorriso da Fortuna (Car), usável em jogos mágicos; não é habilidade mágica' },
      poderes: {
        'dado-viciado': { resumo: 'No início de cada cena, 1d6 de auxílio (+1d6 a cada dois outros poderes); 1 PM por dado somado a um teste de perícia; dados iguais dão PM temporários' },
        'as-na-manga': { resumo: '2 PM: usa Jogatina no lugar de uma perícia (1× por perícia por cena)' },
        'jogo-perigoso': { resumo: 'Completa + Jogatina (CD 20 + custo): lança uma magia de 1º círculo (Car) até o fim da cena; +1 círculo a cada dois outros poderes' },
        'resultado-destinado': { resumo: '1×/cena, 5 PM: recebe uma habilidade de até 5º nível de outra classe até o fim da cena (atributo-chave Car)' },
        'seduzir-a-sorte': { resumo: '1 PM: aposta com o mestre nos dados de auxílio; acertou, recupera os dados; errou, fica frustrado' },
      },
    },
    'cavaleiro-do-corvo': {
      marca: { efeitos: [{ t: 'idioma', v: 'Língua dos Corvos' }, imu('medo')], resumo: 'Aprende a Língua dos Corvos; imune a medo; perde Código de Honra' },
      poderes: {
        'reconhecimento-e-infiltracao': { efeitos: [{ t: 'desloc', v: 3 }], resumo: '+3m de deslocamento; sem penalidade por armadura; ação chamativa com Furtividade passa a –10' },
        'a-qualquer-custo': { resumo: 'Declara uma missão (1 dia, T$ 500): um benefício entre Busca e Destruição, Guerra Não Convencional e Inteligência Militar (+1 a cada dois outros poderes)' },
        'atras-das-linhas-inimigas': { efeitos: [imu('atordoamento'), imu('cansaço')], resumo: 'Imune a atordoamento e cansaço; recuperação por descanso nunca abaixo da normal' },
        'das-trevas': { resumo: 'Contra o alvo do Duelo desprevenido ou flanqueado, os bônus do Duelo aumentam em +2' },
        'ferramenta-de-morte': { resumo: 'Movimento + PM (até Int): você e aliados ganham esse valor em ataque, dano e margem de ameaça contra um oponente até seu próximo turno' },
        'postura-de-combate-tomada-furtiva': { resumo: 'Mirar é ação livre; sem penalidade de Furtividade ao andar; +2 em ataque e dano à distância (+1 a cada dois outros poderes)' },
        'trazemos-a-luz': { resumo: '1×/combate, movimento + 3 PM: Guerra; PV temporários = resultado e +1 em ataque e dano a cada 10 pontos; com 30+, ignora imunidade a crítico e furtivo' },
      },
    },
    'cavaleiro-feerico': {
      marca: { resumo: 'Empatia Selvagem; +1 PM por poder da distinção' },
      poderes: {
        'arte-elfica': { resumo: '1×/rodada, ao acertar com espada longa ou florete: 2 PM para Música de bardo ou magia arcana como ação livre (círculo até o nº de poderes)' },
        'arma-da-floresta': { resumo: '1 PM: espada longa ou florete com dano mágico e +1 passo até o fim da cena (1 dia em floresta)' },
        'armadura-da-floresta': { resumo: 'Armadura completa de madeira: não reduz deslocamento, soma Des na Defesa, magias arcanas sem teste; +1 melhoria a cada dois outros poderes' },
        'flagelo-dos-duyshidakk': { resumo: 'Soma o nº de poderes no dano contra bandos, enxames e duyshidakk; 2 PM ao derrubar alguém: anda e ataca outro inimigo' },
        'laminas-feericas': { resumo: 'Espada longa vira arma ágil; com espada longa ou florete, soma o círculo máximo ao dano e +1 de margem a cada dois poderes' },
        'montaria-feerica': { resumo: 'Parceiro montaria veterano de natureza feérica (ou a sua vira também combatente iniciante); +5 em Cavalgar para correr e saltar' },
      },
    },
    'chapeu-preto': {
      marca: { efeitos: [per('intimidacao', 2), per('adestramento', -2), per('atuacao', -2), per('diplomacia', -2)], resumo: 'Chapéu preto: +2 em Intimidação e na CD dos seus efeitos de medo; –2 em Adestramento, Atuação e Diplomacia' },
      poderes: {
        'coracao-duro': { efeitos: [{ t: 'danoTodos', v: 2 }, imu('medo (exceto fobias raciais)')], resumo: '+2 no dano com armas; imune a medo (ou +2 em Vontade se já for imune)' },
        'bala-nas-costas': { resumo: '1 PM no primeiro ataque contra um oponente na cena: +10 na margem de ameaça' },
        'congelar-o-inferno': { resumo: '2 PM: seu efeito de medo ignora imunidade a medo e a efeitos mentais' },
        dance: { resumo: '2 PM em Intimidação: bônus igual ao atributo de ataque da arma empunhada' },
        'olhos-de-chumbo': { resumo: 'Aura de medo de 9m: criaturas escolhidas sofrem –2 em dano e Defesa (–1 a cada dois outros poderes)' },
        'rapido-ou-morto': { efeitos: [per('iniciativa', 2), { t: 'desloc', v: 3 }], resumo: '+2 em Iniciativa e +3m de deslocamento (+1 e +1,5m a cada dois outros poderes)' }, // cresce
        'tiro-a-traicao': { resumo: 'Dano com armas +1 passo contra desprevenidos ou sob medo' },
      },
    },
    'cobaia-dos-medicos-monstros': {
      marca: { efeitos: [{ t: 'tipoCriatura', v: 'monstro', adicional: true }], resumo: 'Vira monstro além do seu tipo; penalidade por implante cai para –1; implantes 20% mais baratos' },
      poderes: {
        'enxerto-experimental': { resumo: 'Implante de até T$ 18.000 fora do limite; falha em 1 no 1d4 de cada cena (dado +1 passo por outro poder)' },
        'corpo-resiliente': { resumo: 'Sem penalidade em Fortitude por implantes; limite de implantes +1 (+1 a cada dois outros poderes)' },
        'extrapolar-o-proprio-corpo': { resumo: 'Implante com o benefício de um poder racial cujos pré-requisitos cumpra (sem exigir raça), aprovado pelo mestre' },
        'glandula-de-infusao': { resumo: 'Implante com uma magia de até 2º círculo em você, como engenhoca (Con e Fortitude no lugar de Int e Ofício)' },
        'implante-exclusivo': { resumo: 'Movimento + 1 PM: põe um encanto de armas sem pré-requisito na arma empunhada até o fim da cena' },
      },
    },
    'dracomante-real': {
      marca: { resumo: 'Escolhe um Dragão-Real como mestre; magias de dano ou perda de PV da essência dele causam +2' },
      poderes: {
        'afinidade-draconica': { resumo: '+2 na CD das magias da essência do mestre; redução 3 por poder contra esse tipo de dano' },
        dracomancia: { resumo: 'Ao lançar magia: RD 5 e resistência a magia +5 até o início do seu próximo turno' },
        'majestade-elemental': { resumo: 'Magias da essência do mestre ignoram até 20 de RD e causam metade do dano em imunes' },
        'memoria-draconica': { resumo: 'Memoriza magias extras por dia (= poderes), só da essência do mestre' },
        'verdadeiro-poder': { resumo: 'Aprende Metamorfose e lança magias transformado (ou Transformação em Dragão, de Ameaças de Arton); se já a conhece, –1 PM' },
      },
    },
    drogadora: {
      marca: { efeitos: [{ t: 'atrPericia', p: 'oficio:alquimista', a: 'sab' }], resumo: 'Usa Sab em Ofício (alquimista); se já faz isso, +2 nessa perícia' },
      poderes: {
        'curandeira-eximia': { resumo: 'Seu corpo conta como maleta de medicamentos e instrumentos de alquimista (bônus = poderes); soma Con na cura dos seus preparados' },
        'aspersao-curativa': { resumo: 'Padrão + 3 PV: criatura adjacente cura 3d6+3 PV ou uma condição (+3 PV por efeito extra a cada dois outros poderes)' },
        'laboratorio-natural': { resumo: 'Fabrica um item alquímico ou poção sem gastar tempo, um nº de vezes por dia igual aos poderes' },
        'perfume-intoxicante': { efeitos: [per('adestramento', 2), per('diplomacia', 2)], resumo: '+2 em Adestramento e Diplomacia; quem a ataca corpo a corpo fica marcado: aliados ignoram camuflagem e ganham +2 no ataque (+1 a cada dois outros poderes)' }, // cresce
        'remedios-da-floresta': { resumo: 'Receitas de drogadora: padrão para fazer a poção na hora, pagando PV igual ao custo em PM (dura a cena)' },
      },
    },
    'engenhoqueiro-goblin': {
      marca: { resumo: 'Engenhocas em 1 dia pela metade do preço; não pode escolher 0, 10 ou 20 na ativação; falha por 5+ ou 1 no dado: explode (2d6 por círculo, 3m)' },
      poderes: {
        'aprimorar-bugiganga': { resumo: '1 hora + T$ 100: gambiarra numa engenhoca (uma por poder); cada uma aumenta a falha automática em 1' },
        'abandonar-geringonca': { resumo: '1 PM ao falhar na ativação: arremessa a engenhoca em alcance curto antes de explodir' },
        autodestruicao: { resumo: 'Completa + PM (até os poderes): força a explosão de uma engenhoca em alcance curto (+2d6 por PM)' },
        enjambracao: { resumo: 'Completa: engenhoca grátis de até um círculo abaixo do máximo, ativada com os PM da magia; dura a cena; falha +1d6' },
        'manutencao-precaria': { resumo: 'Tempo entre aventuras: 1d3 + poderes engenhocas fora do limite, até o fim da próxima aventura' },
      },
    },
    'escapista-magnifico': {
      marca: { resumo: 'Escolhe uma fonte de penalidades (habilidade racial, poder da Tormenta, complicação) e ignora as penalidades dela' },
      poderes: {
        'nao-ha-ninguem-aqui': { resumo: '2 PM: esconde-se sem camuflagem nem cobertura; com Camuflagem, a penalidade por ação chamativa cai à metade' },
        'aparencia-insignificante': { resumo: 'Soma o nº de poderes na CD de Aparência Inofensiva, usável 1× por inimigo por cena' },
        fujao: { resumo: '2 PM ao ser atingido ou alvo de resistência: Acrobacia no lugar da Defesa ou do teste' },
        'mao-leve': { resumo: '2 PM: desarmar com Ladinagem no lugar de Luta; com uma mão livre, fica com o item' },
        'peguei-um-bobo': { resumo: 'Padrão + 2 PM: efeito de Comando (CD Car, +1 a cada dois outros poderes), sem restrição de tipo; não é mágico nem mental' },
      },
    },
    'gigante-furioso': {
      marca: { resumo: 'RD 2 por categoria de tamanho de diferença contra atacantes menores' },
      poderes: {
        'furia-dos-gigantes': { resumo: 'Em fúria, 2 PM: +1 categoria de tamanho e +2 em Força (+2 PM por categoria extra a cada dois outros poderes)' },
        'arremesso-de-rochas': { resumo: 'Em fúria, movimento + 1 PM: rocha de 1d12 em quadrado de 4,5m, alcance médio (+1d12 por categoria acima de Médio)' },
        'golpes-pesados': { resumo: 'Em fúria, 1 PM: o ataque que acerta também empurra (1d12 por 3m contra parede); com Ataque Pesado, +5 na manobra' },
        'salto-tectonico': { resumo: 'Com Terremoto da Fúria: salta em alcance médio; Atletismo CD 10 dá +3m de raio e +2d12 (+3m a cada 10 acima)' },
        'terremoto-da-furia': { resumo: 'Em fúria, movimento + 3 PM: onda de choque de 9m, 1d12 + For de impacto e caído (Fort CD For); +1d12 por categoria acima de Médio' },
      },
    },
    'ginete-de-namalkah': {
      marca: { resumo: 'Seu irmão cavalo fornece também +1 na Defesa e em Reflexos' },
      poderes: {
        'irmao-campestre': { resumo: 'Montado no irmão cavalo, 1 PM: +2 num teste de perícia (+1 PM por +2 a cada nível do parceiro acima de iniciante)' },
        'caminho-das-coxilhas': { resumo: 'Irmão cavalo sobe um nível de parceiro; montado, troca perícias de Des por Cavalgar' },
        'cavaleiro-rustico': { resumo: 'Soma Sab na Defesa (sem armadura pesada nem imóvel); irmão cavalo vira também guardião iniciante' },
        coice: { resumo: 'Montado: cascos 1d8 (x2, impacto); 1×/rodada, 1 PM para ataque extra ao agredir; dano +1 passo por nível do cavalo acima de iniciante' },
        'irmaos-inseparaveis': { resumo: 'Irmão cavalo sobe um nível de parceiro (veterano para mestre); telepatia em alcance longo' },
      },
    },
    'guerreiro-magico': {
      marca: { resumo: 'Empunhando arma corpo a corpo, +2 no dano das magias e gesticula com a mão da arma' },
      poderes: {
        'estilo-de-combate-arcano': { resumo: 'Encouraçado Místico (magias arcanas de armadura sem teste, +1 em resistência) ou Dançarino Marcial (+1 na Defesa e no dano com armas); +1 por outro poder' },
        'aparar-magia': { resumo: '1×/rodada, 2 PM ao falhar em resistência contra habilidade mágica: usa o ataque; superou a CD por 10, reflete o efeito' },
        'ataque-arcano': { resumo: '1×/rodada, 2 PM: ao acertar corpo a corpo, lança magia de movimento ou padrão no alvo como ação livre' },
        'fogo-e-aco': { resumo: 'Ao lançar magia: bônus no ataque igual ao círculo até o fim do seu próximo turno' },
        'preparacao-veloz': { resumo: 'Na primeira rodada do combate, lança magia de alcance pessoal como ação livre' },
      },
    },
    'infiltrador-de-wynlla': {
      marca: { resumo: 'Movimento: move objeto de uma mão em alcance curto até 9m; 1 PM: Ladinagem à distância (fechaduras, ocultar, punga, sabotar)' },
      poderes: {
        'trapaca-arcana': { resumo: 'Lança magias arcanas de 1º círculo (2º com três poderes), Int; começa com duas e aprende mais uma por outro poder; com armadura leve sem teste' },
        'conjuracao-furtiva': { resumo: 'Desprevenidos sofrem –5 nas resistências contra suas habilidades mágicas' },
        'criar-armadilha-magica': { resumo: 'Aprende Conjurar Armadilha como magia arcana (se já a conhece, –1 PM)' },
        'disfarce-mental': { efeitos: [{ t: 'atrPericia', p: 'enganacao', a: 'int' }], resumo: 'Int no lugar de Car em Enganação; com Disfarce Ilusório, Int numa perícia do disfarce e +5 contra adivinhação' },
        'enganar-item-magico': { resumo: 'Usa aprimoramentos de magias de itens sem conhecê-las; ativa itens sem requisito de raça, classe e devoção' },
        'magia-traicoeira': { resumo: 'Aprimoramento (+2 PM): ataque furtivo com magia de dano num alvo desprevenido' },
      },
    },
    'mago-da-ordem-do-vazio': {
      marca: { resumo: 'Magias arcanas exigem seu componente especial; com ele, +2 na CD' },
      poderes: {
        'magia-experimental': { resumo: 'Misticismo (CD 20 + custo) ao lançar: aplica um poder de aprimoramento ou –1 PM; falhou, perde a magia; 1 natural explode (2d6 por círculo, 9m)' },
        'conhecimento-obscuro': { resumo: '2 PM: Misticismo no lugar de uma perícia; repetir na cena deixa fatigado' },
        'exercitar-os-musculos-arcanos': { resumo: 'Completa: próxima magia da cena custa –1 PM; repetir no dia deixa fatigado' },
        'ingrediente-secreto': { resumo: 'PM (até os poderes) em magia de dano com resistência: +2d6 de essência por PM em quem falhar' },
        'inovacao-particular': { resumo: 'Quem tenta anular ou dissipar suas magias faz Vontade (CD da magia +2 por poder) ou falha' },
      },
    },
    'mago-de-batalha-de-wynlla': {
      marca: { resumo: 'Magias lançadas com item esotérico: +1 na CD' },
      poderes: {
        'conjurador-encouracado': { efeitos: [{ t: 'proficiencia', v: 'pesada' }], resumo: 'Proficiência com armaduras pesadas e magias arcanas de armadura sem teste; +1 na Defesa com pesada por outro poder' },
        'arsenal-arcano': { efeitos: [{ t: 'proficiencia', v: 'marcial' }], resumo: 'Proficiência com armas marciais; usa arma como esotérico (melhorias, encantos e material somam ao Arcano de Batalha); dano com o atributo de magias' },
        'conjuracao-magibelica': { resumo: 'Uma técnica de conjuração magibélica (escolhível de novo por outro poder diferente)' },
        'guarda-magica': { resumo: 'Ao lançar magia arcana: PV temporários iguais aos PM gastos até seu próximo turno' },
        'infantaria-arcana': { resumo: 'Com item esotérico, soma o nº de poderes ao Arcano de Batalha; quem rola 1 na resistência sofre +50% de dano' },
      },
    },
    'medico-de-salistick': {
      marca: { efeitos: [{ t: 'atrPericia', p: 'cura', a: 'int' }], resumo: 'Usa Int em Cura; se já faz isso, +2 nessa perícia' },
      poderes: {
        'medicina-avancada': { resumo: 'Dados de Medicina viram d10; +1 uso por criatura por dia a cada dois outros poderes' },
        'acompanhamento-medico': { resumo: 'Primeiros socorros e itens de cura um passo mais rápidos; 5 PM + completa: Cura CD 30 ressuscita quem morreu há até 1 rodada (1×/dia por criatura)' },
        'medicina-preventiva': { resumo: '1 hora: pessoas até seu nível recebem 5 PV temporários e +1 em resistências por poder, por 1 dia' },
        remedios: { resumo: 'Preparados que dão PV ou PM rendem +1 por dado; fabrica-os em 10 minutos (duram a cena)' },
        'saude-perfeita': { efeitos: [{ t: 'atr', a: 'con', v: 1 }, imu('veneno'), { t: 'pm', v: 2 }], resumo: '+1 em Constituição, imune a veneno, +2 PM por poder' }, // cresce
      },
    },
    'mestre-bebado': {
      marca: { resumo: 'Recipiente de 0,5 espaço com 5 goles (+2 por poder), reabastecido ao amanhecer; movimento: um gole dá 1 PM temporário' },
      poderes: {
        'logica-alcoolica': { resumo: 'No início de cada rodada, 1d6 define um bônus de +2 (ataque, dano, +3m, Defesa, margem desarmado ou resistências) por 1 rodada; +1 a cada dois outros poderes' },
        'bafo-de-dragao': { resumo: '1×/rodada, movimento + goles (até os poderes): cone de 9m, 2d6 de fogo por gole e em chamas (Reflexos CD Con + poderes)' },
        'bafo-de-troll': { resumo: 'Padrão + 1 gole: criatura adjacente enjoada 1d4+1 rodadas (Fort CD Con + poderes reduz a 1; –5 com Faro)' },
        'bebida-revigorante': { resumo: 'Movimento + 1 gole: cura 4d6 PV ou remove uma condição; goles extras (até os poderes) dão +2d6 ou outra condição' },
        'luta-ridicula': { resumo: 'Finta bem-sucedida faz a criatura subestimá-lo por 1 rodada (só pode agredir, sem ataques extras); um gole soma os poderes no teste' },
      },
    },
    'mestre-cozinheiro': {
      marca: { efeitos: [per('oficio:cozinheiro', 2)], resumo: 'Panela de estimação: arma ou escudo que serve de instrumentos de cozinheiro e dá +2 em Ofício (cozinheiro)' },
      poderes: {
        'tudo-que-ha-de-bom': { resumo: 'Coleta e usa ingredientes monstruosos: +1 por prato especial (+1 diferente a cada dois outros poderes)' },
        'a-moda-da-casa': { resumo: 'Pratos especiais que combinam dois pratos; troca ingrediente específico por monstruoso' },
        'banquete-de-aventureiros': { resumo: '1× entre aventuras: banquete com ingredientes monstruosos (até os poderes) dá um d6 de auxílio por ingrediente (d8 com 3+ diferentes)' },
        'guardar-num-potinho': { resumo: '+1 ingrediente monstruoso: sobra vira lanche (ação padrão, mesmo benefício) que dura 1 dia por poder' },
        'mise-en-place': { resumo: 'Ofício (cozinheiro) para identificar criaturas e extrair itens; +1 item consumível a cada 10 acima da CD' },
      },
    },
    'mestre-dos-desejos': {
      marca: { resumo: '+2 na CD das magias lançadas com Desejos' },
      poderes: {
        'o-primeiro-desejo': { resumo: 'Redução de custo de Desejos passa a –2 PM' },
        'o-segundo-desejo': { resumo: '1×/rodada, um aliado pede (ação livre) uma magia arcana de 1º círculo que você não conhece; pode lançá-la até o fim do seu próximo turno' },
        'o-ultimo-desejo': { resumo: '1×/aventura, a pedido de um aliado: lança Desejo sem pagar o custo em PM' },
        'genio-da-lampada': { resumo: 'Lâmpada mágica (RD 10, metade dos seus PV): Refúgio sem custo básico; 3 PM a 0 PV: refugia-se nela em transe' },
        'sempre-disponivel': { resumo: 'Aprende Salto Dimensional (se já a conhece, –1 PM); aliado esfrega a lâmpada: lança sem custo básico até ela' },
      },
    },
    'mestre-mahou-jutsu': {
      marca: { resumo: 'Com uma mão livre: +2 no ataque feito como parte de magias e na CD de magias arcanas contra alvos em alcance corpo a corpo' },
      poderes: {
        'mahou-jutsu': { resumo: '1×/rodada, ao agredir com dois ou mais ataques desarmados: 2 PM para magia arcana padrão ou movimento como ação livre (círculo até os poderes)' },
        'defesa-da-magia': { resumo: 'Ao lançar magia arcana: PV temporários = 5 × círculo até o início do seu próximo turno' },
        'determinacao-da-dor': { resumo: 'Soma Con na Vontade para concentração; ao sofrer dano, soma Con no limite de PM arcanos até o fim do próximo turno' },
        'esplendor-vitorioso-inigualavel': { resumo: '10 PV em magia de dano: soma Con na CD e o dano desarmado ao dano' },
        'punho-arcano': { resumo: '1×/rodada, 2 PM com magia arcana de toque: ataque desarmado no alvo como ação livre; acertou, CD +1 (+1 a cada dois outros poderes)' },
      },
    },
    'mosqueteiro-de-rishantor': {
      // conferir: os quatro bônus da marca só valem usando tabardo, florete ou rapieira e chapéu emplumado
      marca: { efeitos: [per('diplomacia', 1), { t: 'ataque', v: 1 }, { t: 'danoTodos', v: 1 }, { t: 'defesa', v: 1 }], resumo: 'Tabardo, florete ou rapieira e chapéu emplumado: +1 em Diplomacia, ataque, dano e Defesa usando-os; segue Código de Honra; não pode ser devoto de quem canaliza energia negativa' },
      poderes: {
        'mestre-esgrimista': { resumo: 'Multiplicador de crítico +1 com florete e rapieira; 1 PM: rola dois dados no ataque com elas e usa o melhor' },
        'heroismo-galante': { resumo: '1×/rodada, 1 PM: vira o alvo de ataque contra aliado adjacente (3 PM e alcance curto com todos os poderes); sem armadura pesada' },
        'todos-por-um': { resumo: 'Com Duelo, +1 PM por aliado em alcance curto (até Car): eles também recebem os benefícios do Duelo' },
        'um-por-todos': { resumo: '+2 no bônus de ajudar (exceto ataques); ao acertar com florete ou rapieira, o resultado ajuda o ataque de um aliado' },
        valentia: { resumo: 'Lança Heroísmo, só em si mesmo (não é habilidade mágica)' },
      },
    },
    mutagenista: {
      marca: { efeitos: [per('fortitude', 2), per('oficio:alquimista', 2)], resumo: '+2 em Fortitude e Ofício (alquimista)' },
      poderes: {
        'fabricar-mutagenicos': { resumo: 'Fabrica e usa tonificantes; energizantes e despersonalizantes a cada dois outros poderes' },
        'ingestao-rapida': { resumo: '1×/rodada, ingere poção ou preparado como ação livre' },
        'mutagenia-adicional': { resumo: 'Limite de mutagênicos ativos +1' },
        'potencializar-mutagenicos': { resumo: 'Efeito básico dos mutagênicos vira o de exaurir' },
        'organismo-reagente': { resumo: 'Preparados que você ingere: +1 no bônus de perícia e +1 por dado de PV ou PM (+1 a cada dois outros poderes)' },
      },
    },
    'pistoleiro-de-smokestone': {
      // conferir: só armas de fogo leves e de uma mão
      marca: { efeitos: [{ t: 'armaCond', alvo: 'fogo', dano: 2 }], resumo: '+2 no dano com armas de fogo leves e de uma mão; segue o Código do Pistoleiro' },
      poderes: {
        'rapido-no-gatilho': { efeitos: [per('iniciativa', 1)], resumo: '+1 em Iniciativa por poder; primeiro na iniciativa deixa os inimigos desprevenidos na rodada; multiplicador +1 contra desprevenidos' }, // cresce
        'balada-do-pistoleiro': { resumo: 'Completa + PM (até a munição): um ataque contra um inimigo por PM e uma rolagem de dano com um dado extra' },
        'buscar-cobertura': { resumo: '1×/rodada, 1 PM: move-se até uma cobertura ao alcance do deslocamento' },
        'fornecedor-de-smokestone': { resumo: '2 PM + Car CD 10 em vila ou maior: armas de fogo e munição com 20% de desconto e manutenção' },
        'morrer-nao-e-muita-vida': { resumo: 'Ao mover 6m+, +2 na Defesa e em Reflexos; amuleto da sorte: 1×/cena ignora o dano que o levaria a 0 PV' },
        'viajante-das-planicies': { resumo: 'Parceiro cavalo de guerra veterano (ou a sua montaria vira também vigilante iniciante); sem penalidade à distância montado' },
      },
    },
    'professor-de-magia': {
      marca: { resumo: 'Aprende uma magia de adivinhação, arcana ou divina, de qualquer círculo a que tenha acesso' },
      poderes: {
        'pedagogia-magica': { resumo: '1 hora + 1 PM: alunos (até Int) lançam uma magia sua de 1º círculo uma vez até o dia seguinte (Int); +1 vez a cada dois outros poderes' },
        // conferir: o bônus vale também para aliados em alcance curto
        'introducao-a-magia': { efeitos: [per('misticismo', 2), per('vontade', 2)], resumo: 'Você e aliados em alcance curto: +2 em Misticismo e Vontade; ao lançar magia, aliados pagam –1 PM por 1 rodada' },
        'demonstracoes-praticas': { resumo: 'Inimigo falha na resistência: Misticismo para ajudar dá o bônus em Misticismo e CD aos aliados em alcance curto' },
        'notorio-saber-arcano': { resumo: 'Parceiro veterano adepto ou magivocador; aprimoramentos de magias arcanas custam –1 PM' },
        'orgulho-do-mestre': { resumo: 'Inimigo falha contra magia de aliado em alcance curto: +1 PM temporário (máximo por cena = dobro dos poderes)' },
      },
    },
    senador: {
      marca: { efeitos: [per('nobreza', 2), { t: 'atrPericia', p: 'nobreza', a: 'car' }], resumo: '+2 em Nobreza, com Car no lugar de Int' },
      poderes: {
        'cofres-fundos': { resumo: '1×/aventura: teste de Car (+4 por poder) dá esse valor em T$; item mágico menor emprestado com três poderes (médio com cinco)' },
        'apoio-popular': { resumo: 'Usa Autoridade Feudal (ou as duas); parceiros conclamados sobem um nível a cada dois outros poderes' },
        'deliberacao-desnorteante': { resumo: '1×/cena, 1 PM em habilidade com Vontade: quem falhar fica pasmo 1 rodada' },
        'inocencia-convicta': { resumo: '2 PM ao falhar em resistência: rola de novo com Nobreza e bônus igual aos poderes' },
        // conferir: "perícias baseadas em Carisma" (Nobreza entra se a marca já mudou o atributo dela)
        'um-minotauro-de-bem': { efeitos: ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina'].map((p) => per(p, 1)), resumo: '+1 em perícias de Car e na CD de Vontade contra suas habilidades (+1 por outro poder)' }, // cresce
      },
    },
    vigarista: {
      marca: { resumo: 'Sustento com Enganação em comunidades: 1 dia em vez de uma semana; +2 em cidades, +5 em vilas, +10 em aldeias; 1 natural desmascara' },
      poderes: {
        'aquele-papinho': { efeitos: [per('diplomacia', 1), per('enganacao', 1), per('intuicao', 1)], resumo: '+1 em Diplomacia, Enganação e Intuição e na CD das habilidades de Car, exceto magias (+1 por outro poder)' }, // cresce
        'calma-la': { resumo: 'Mudar atitude como ação completa sem –10; no início do combate, testa antes de todos (inimigo convencido fica pasmo 1 rodada)' },
        'efeito-placebo': { resumo: 'Uma magia de 1º círculo por poder: completa + 3 PM transforma elixir em poção dela (Car), pela metade do custo e sem teste; dura a cena' },
        'na-cara-nao': { resumo: 'Usar Rolamento Defensivo dá um uso extra de Aparência Inofensiva na cena' },
        'reliquias-sagradas': { resumo: 'Item mundano vira falso acessório mágico menor (1 hora, 1/100 do preço); movimento + 2 PM: funciona até o fim da cena; uma por poder' },
      },
    },

    // ---------------------------------------------------------------- Deuses de Arton
    'bufao-de-hyninn': {
      marca: { efeitos: [per('atuacao', 2), per('enganacao', 2), per('diplomacia', -2), per('intimidacao', -2)], resumo: 'Gorro com guizos (sem espaço nem limite de vestidos): Músicas de Bardo sem instrumento; +2 em Atuação e Enganação, –2 em Diplomacia e Intimidação' },
      poderes: {
        'cabriolas-de-bobo': { resumo: 'Duas cabriolas (contam como Música de Bardo); mais uma a cada outro poder' },
        arremedar: { resumo: '1×/rodada: Atuação para ajudar impõe penalidade ao teste de perícia de criatura em alcance curto' },
        'piada-mortal': { resumo: 'Completa + 6 PM: Atuação × Vontade; a criatura gasta a próxima ação padrão atacando a si mesma (1×/cena; mental)' },
        'quem-ri-por-ultimo': { resumo: 'Último na iniciativa: +1 em perícias e CD contra quem já agiu (+1 a cada dois outros poderes)' },
        'rir-de-tudo': { resumo: '1×/cena, 3 PM: Atuação no lugar da resistência; passou, dano vira PV temporários e penalidade vira bônus' },
      },
    },
    'cavaleiro-da-luz': {
      marca: { efeitos: [{ t: 'somaAtrPericia', p: 'guerra', a: 'car' }, { t: 'somaAtrPericia', p: 'nobreza', a: 'car' }], resumo: 'Segue o Código de Honra e as O&R de Khalmyr; soma Car em Guerra e Nobreza; abrigo e informações da Ordem da Luz' },
      poderes: {
        'ataque-subjugante': { resumo: '2 PM no ataque corpo a corpo: soma Car no ataque (ou +2) e +1d8 no dano; causou dano, deixa vulnerável' },
        'alazao-impressionante': { resumo: 'Parceiro cavalo de guerra veterano (ou a sua montaria vira também ajudante iniciante)' },
        alcunha: { resumo: 'PM (até os poderes) num teste de perícia de Car: +2 por PM' },
        'armadura-da-integridade': { resumo: 'Na primeira rodada, movimento + 3 PM: Diplomacia; inimigos em alcance médio sofrem –1 no dano a cada 10 pontos' },
        'chamado-as-armas': { resumo: '1×/rodada, movimento + 3 PM: você e aliados em alcance curto que agredirem fazem um ataque adicional' },
      },
    },
    'cavaleiro-de-khalmyr': {
      marca: { efeitos: [per('fortitude', 2), per('vontade', 2)], resumo: 'Segue o Código da Norma; +2 em Fortitude e Vontade' },
      poderes: {
        'vitoria-da-ordem': { resumo: '2 PM no ataque corpo a corpo: soma Sab no ataque (ou +2) e +1d8 no dano' },
        'campeao-abnegado': { resumo: 'Bônus de Ao Sabor do Destino dobrados; usa itens litúrgicos de devotos de Khalmyr sem perder o poder' },
        'corcel-santificado': { resumo: 'Parceiro cavalo de guerra veterano (ou a sua montaria vira também guardião iniciante)' },
        'graca-de-khalmyr': { resumo: 'PM (até Sab) em resistência ou contra um ataque: +2 por PM no teste ou na Defesa' },
        'manto-da-justica': { resumo: '3 PM: aura sustentada de 9m; imune a medo e mentais, você e aliados com RD = Sab; inimigos enjoados 1d6 rodadas (Vontade CD Sab)' },
      },
    },
    'colecionador-monstruoso': {
      marca: { resumo: 'Em Forma Selvagem, vira monstro e tem +1 no multiplicador de crítico com armas naturais' },
      poderes: {
        'forma-monstruosa': { resumo: 'PM extras (até os poderes) na Forma Selvagem para habilidades de criaturas que já devorou' },
        'monstro-supremo': { resumo: 'Forma Selvagem Superior: subtipo kaiju, imune a metabolismo, mentais, medo, metamorfose, paralisia e veneno; ataques ignoram 20 de RD' },
        'predacao-monstruosa': { resumo: 'Completa: devora um monstro abatido; +10 PV e +1 em ataque e dano com armas naturais até o fim da aventura (acumula a cada dois outros poderes)' },
        'selvageria-incontrolavel': { resumo: 'Em Forma Selvagem, não cai inconsciente com 0 PV ou menos' },
        'vigor-monstruoso': { resumo: 'Forma Selvagem: 3 PV temporários por PM gasto' },
      },
    },
    'dancarina-de-marah': {
      marca: { efeitos: [{ t: 'somaAtrPericia', p: 'atuacao', a: 'sab' }], resumo: 'Soma Sab em Atuação; Atuação no lugar de Diplomacia' },
      poderes: {
        'transe-dancante': { resumo: '3 PM: aura de 9m enquanto se desloca 6m por turno; você e aliados ganham ação de movimento extra e +2 em resistências e Defesa (+1 a cada dois outros poderes)' },
        'contrapasso-do-espirito': { resumo: 'Em Transe Dançante: você e aliados na aura ganham 5 + Car PV temporários a cada turno' },
        'danca-hipnotica': { resumo: 'Em Transe Dançante: inimigos na aura melhoram a atitude e ficam fascinados (Vontade CD Car)' },
        'extase-da-dancarina': { resumo: 'Em Transe Dançante: bônus do Transe somado na CD de Vontade das suas habilidades na aura' },
        'no-ritmo-da-magia': { resumo: 'Em Transe Dançante, lança Salto Dimensional (se a conhece, –1 PM durante o Transe)' },
      },
    },
    'detetive-de-tanna-toh': {
      marca: { efeitos: [per('intuicao', 5), per('investigacao', 5)], resumo: '+5 em Intuição e Investigação' },
      poderes: {
        'tracar-perfil': { resumo: 'Investigação para identificar criaturas inteligentes; 2 PM: +1 em perícias e CD contra ela por poder até o fim da cena' },
        'classificar-como-suspeito': { resumo: 'Traçar Perfil vale a aventura toda; rola dois dados em Investigação e Intuição contra o suspeito; máximo = poderes' },
        informantes: { resumo: 'Um informante; mais um a cada outro poder' },
        elementar: { resumo: '10 minutos numa cena de até dois dias por poder: identifica o responsável como se presente (1× por cena de crime)' },
        'sequencia-dedutiva': { resumo: 'Cada sucesso em Investigação ou dedução do jogador: +1 cumulativo em perícias de Int, Sab e Car na aventura (até os poderes)' },
      },
    },
    'exegeta-do-akzath': {
      marca: { resumo: 'No início de cada cena, escolhe uma perícia; 1 PM: Religião no lugar dela até o fim da cena' },
      poderes: {
        'circulo-externo': { resumo: 'Um conceito da roda externa (Vida, Ignorância, Mudança, Fim, Morte, Conhecimento, Continuidade, Início); até três, adjacentes; troca 1×/dia' },
        'circulo-interno': { resumo: 'Um conceito da roda interna (Nós, Dentro, Estagnação, Trevas, Fora, Eles, Movimento, Luz), cada um exige um do Círculo Externo; até dois' },
      },
    },
    'forjador-liturgico': {
      // conferir: o bônus de dano só vale com armas que você fabricou
      marca: { efeitos: [per('oficio:armeiro', 2)], resumo: '+2 em Ofício (armeiro) e no dano com armas que fabricou' },
      poderes: {
        'virtude-do-forjador': { resumo: 'Fabrica armas superiores com uma melhoria (+1 por outro poder, até 4); se já sabia, na metade do tempo' },
        'armamento-sagrado': { resumo: 'Abençoar Arma custa –1 PM e vale em qualquer arma que fabricou' },
        'armamento-trabalhado': { resumo: 'Conjurar Arma: PM extras (até o dobro dos poderes), uma melhoria a cada 2 PM; com 10 PM, também um encanto' },
        'desprezo-pelo-ordinario': { resumo: '2 PM: dano não mágico cai à metade' },
        'forja-devocional': { resumo: 'Transfere encantos de outra arma para uma que fabricou (Ofício armeiro, metade do tempo)' },
      },
    },
    'guardiao-da-realidade': {
      marca: { efeitos: [{ t: 'resist', v: 5 }], resumo: '+5 em testes de resistência; contra efeitos da Tormenta, +1 por poder' },
      poderes: {
        'destruir-anticriacao': { resumo: '2 PM no ataque corpo a corpo: soma Car no ataque e +1d8 no dano, ignora imunidade a crítico da Tormenta (com Golpe Divino, dois dados extras)' },
        'detectar-anticriacao': { efeitos: [{ t: 'somaAtrPericia', p: 'intuicao', a: 'car' }, { t: 'somaAtrPericia', p: 'percepcao', a: 'car' }], resumo: 'Soma Car em Intuição e Percepção; sob Detectar Ameaças permanente e aprimorado, só para a Tormenta' },
        'heroi-de-arton': { resumo: '1×/rodada, 2 PM: crítico sofrido vira normal, repete resistência ou corta à metade dano da Tormenta' },
        'heroi-dos-reinos': { resumo: 'Na primeira rodada de combate, PM temporários = Car; 1×/rodada, habilidade contra a Tormenta custa –1 PM' },
        'heroi-da-realidade': { resumo: 'Aura de realidade de 9m: protege de áreas de Tormenta e templos de Aharadak; dano contra criaturas da Tormenta ignora RD = Car e elas sofrem –Car no dano' },
      },
    },
    'heroi-henshin': {
      // conferir: só vestindo o traje de combate (e a penalidade de armadura dele cai em 1)
      marca: { efeitos: [{ t: 'defesa', v: 1 }], resumo: 'Traje de combate: +1 na Defesa e –1 na penalidade de armadura' },
      poderes: {
        'sequencia-de-transformacao': { resumo: 'Uma melhoria grátis (fora do limite) no traje e numa arma, escudo ou esotérico; movimento: veste e empunha ambos de onde estiverem' },
        'forma-final': { resumo: '5 PM na Sequência de Transformação: um encanto em cada item invocado até o fim da cena' },
        'pose-de-combate': { resumo: 'Uma pose de combate; mais uma a cada outro poder' },
        'montaria-especial': { resumo: 'Movimento + 2 PM: invoca montaria especial veterana (ou birrotor henshin) até o fim da cena' },
        'pose-complexa': { resumo: 'Ativa duas poses de combate ao mesmo tempo' },
      },
    },
    'improvisador-de-lena': {
      marca: { resumo: 'Segue o Código da Paz; 1×/cena, movimento: ferramenta especial (1 espaço) que dá +2 num teste ou –1 PM numa habilidade' },
      poderes: {
        'gambiarra-mestra': { resumo: 'Movimento + 3 PM: Ofício no lugar de uma perícia escolhida até o fim da cena' },
        'efeito-cenografico': { resumo: '2 PM ao causar dano não letal: Fortitude (CD Int +1 por poder) ou capanga desmaia / outro fica atordoado 1 rodada' },
        'habilidade-improvisada': { resumo: 'Padrão + 3 PM: habilidade de outra classe (exceto Magias) como personagem de nível = poderes, até o fim da cena' },
        'magia-improvisada': { resumo: 'Completa + Int CD 10 (+2 por uso no dia): lança uma magia de 1º círculo uma vez na cena (Int); não é habilidade mágica' },
        'poder-improvisado': { resumo: 'Padrão + 3 PM: usa um poder de classe ou geral (nível de classe = poderes) até o fim da cena' },
      },
    },
    'inquisidor-de-wynna': {
      marca: { resumo: 'Recebe Centelha Mágica sem deixar de ser paladino de sua divindade; com Orar, aprende magias arcanas de 1º círculo como divinas' },
      poderes: {
        'golpe-purificador': { resumo: '2 PM no Golpe Divino: acertou, Dissipar Magia no alvo usando o ataque no lugar de Misticismo' },
        'magia-sagrada': { resumo: '2 PM em magia de dano: +2 na CD e +1d8 de dano (+1 PM por +1d8, até um por outro poder)' },
        'pira-da-inquisicao': { resumo: 'Com Aura Sagrada, Dissipar Magia (Vontade) no início do turno; o conjurador sofre 1d8+1 por círculo dissipado' },
        'refletir-magia': { resumo: '6 PM ao passar em resistência contra habilidade mágica: reflete o efeito para a fonte' },
        'veredito-inquisitorial': { resumo: '+6 PM no Golpe Purificador: a próxima ação com custo em PM do alvo exige Vontade contra seu ataque ou falha' },
      },
    },
    'mestre-de-armearia': {
      marca: { resumo: '+2 em testes de perícia (exceto ataque) relacionados a armas de fogo e munições' },
      poderes: {
        'prata-da-casa': { resumo: 'Fabrica armas de fogo em uma semana; +1 em ataque e dano com as que fabricou (+1 a cada dois outros poderes)' },
        'arma-de-estimacao': { resumo: 'Uma arma de fogo que fabricou recebe uma habilidade de 1º nível de outra classe ligada a ataque' },
        'improvisar-o-progresso': { resumo: 'Completa + 2 PM: melhoria grátis na arma de fogo empunhada até o fim da cena (+2 PM: também uma inovação)' },
        'inovacao-tecnologica': { resumo: 'Uma inovação numa arma de fogo sua; fabrica armas de fogo superiores com inovações' },
        'profissional-completo': { resumo: 'Com arma de fogo que fabricou: Ofício (armeiro) no lugar de Pontaria e Maestria em Perícia nos ataques' },
      },
    },
    numeromante: {
      marca: { resumo: 'Magia com custo em quadrado perfeito (1, 4, 9…): a próxima da cena custa –1 PM' },
      poderes: {
        'aplicar-constante-m': { resumo: 'Constante M = 1d4 por cena; aprimoramento (+2 PM): quem falha na resistência sofre –M na Defesa e em resistências' },
        'correcao-do-desvio-padrao': { resumo: 'Aprimoramento (+3 PM): dados abaixo da metade contam como a metade do máximo' },
        'funcao-metamagica-de-m': { resumo: 'Constante M passa a 1d6; 1×/rodada, dado de habilidade mágica que sai igual a M libera magia como ação livre' },
        magicometria: { resumo: 'Misticismo (CD 15 + custo) contra habilidade mágica de dados em alcance médio: rerola M dados' },
        'matriz-da-equacao-final': { resumo: 'Aprimoramento (+2 PM): rola um dado de dano e multiplica pela quantidade de dados' },
      },
    },
    pacificador: {
      marca: { resumo: 'Adota o Código da Paz; proficiente com armas que não causam dano ou que causam dano não letal; +1 em ataque e dano não letais' },
      poderes: {
        'combate-pacifico': { resumo: '1×/rodada, 1 PM: manobra para evitar ataque corpo a corpo; 1×/rodada, 1 PM: manobra contra quem errou' },
        'dor-sem-morte': { resumo: '1 PM em ataque não letal: alvo fraco, frustrado ou lento (Fort CD For ou Des, +1 por poder)' },
        'golpe-paralisante': { resumo: 'Padrão + 3 PM: criatura adjacente paralisada (Fort CD For ou Des, +1 por poder, reduz para lenta); metabolismo' },
        pacificacao: { resumo: 'Derrotar inimigo sem matar: +10 PV e +2 PM cumulativos até o fim da aventura (vezes = poderes)' },
        'presenca-do-bem': { resumo: 'Movimento + 1 PM: você e aliados adjacentes +2 na Defesa e em resistências até o fim da cena (sai com dano letal)' },
      },
    },
    pregador: {
      marca: { resumo: 'Violou O&R de divindade: Religião (CD 10, +5 por uso na aventura) evita as consequências' },
      poderes: {
        'sincretismo-oportuno': { resumo: 'Padrão + 3 PM: um poder concedido de outra divindade até o fim da cena (vira devoto dela para O&R)' },
        'abusar-da-paciencia': { resumo: 'Religião (CD 15, +5 por uso no dia): lança uma magia divina que não conhece até o fim da cena' },
        'esta-nas-escrituras': { resumo: '1 PM ao falhar em Enganação ou Religião: repete com a outra perícia' },
        'nao-fui-eu': { resumo: '2 PM, alvo de ação hostil: Enganação × Vontade (+5 se devoto da mesma divindade) faz a ação falhar (1× por criatura por cena)' },
        'releitura-conveniente': { resumo: '1 PM: toma uma característica de outra divindade (Arma Preferida, Canalizar Energia ou devoção para requisitos) até o fim da cena' },
        'vender-indulgencias': { resumo: 'Aliado em alcance curto paga 3 PM para rerolar perícia; você ganha 1 PM temporário (máximo por cena = poderes)' },
      },
    },
    'sombra-de-tenebra': {
      marca: { resumo: 'Em área de escuridão, Ataque Furtivo +1d6 (cumulativo se já tem)' },
      poderes: {
        'caminhar-nas-trevas': { resumo: 'Aprende Manto de Sombras (se já a conhece, –1 PM); execução um passo menor a cada dois outros poderes' },
        'clone-sombrio': { resumo: 'Padrão + 3 PM: clone de sombras com 1 PV em alcance curto; movimento: 1d6 de frio por poder ou manobra; +3 PM por clone a cada dois outros poderes' },
        'forma-de-sombra': { resumo: 'Sob Manto de Sombras, +1 por dado de trevas; 1 PM: arma de sombras afeta criatura normal e o furtivo vira trevas' },
        'miragem-de-sombras': { efeitos: [{ t: 'magia', id: 'criar-ilusao', atr: 'int' }], resumo: 'Aprende Criar Ilusão (CD Int); com três outros poderes, aprimoramento de aura de escuridão' },
        'moldar-sombra': { resumo: 'Movimento + 2 PM: arma (dano de trevas) ou ferramenta (+1, +1 a cada dois outros poderes) de sombras até o fim da cena' },
        'sombra-espreitadora': { resumo: 'Passo Sombrio até adjacente: Acrobacia × Percepção ou Reflexos deixa o alvo desprevenido e +1 de trevas por dado' },
      },
    },
    'sortudo-de-nimb': {
      marca: { resumo: 'Habilidades que permitem rolar de novo: rola dois dados e usa o melhor' },
      poderes: {
        'sorte-visitante': { resumo: 'No início de cada cena, 1d8; com 1, pode rerolar qualquer teste recém-feito até o fim da cena (dado –1 passo a cada dois outros poderes)' },
        'bencao-de-nimb': { resumo: 'Testes e rolagens de tabela ou de evento: rola duas vezes e escolhe' },
        'caminhada-descuidada': { resumo: '2 PM ao sofrer dano: Vontade contra o ataque ou a CD evita o dano; passou por 10, outra criatura sofre o dano' },
        '50-50': { resumo: 'Movimento + 5 PM: aura sustentada de 9m em que todo teste é 1d2; sucesso dá 2 PM, falha tira 2 PM' },
        'olha-so-quem-diria': { resumo: '1×/cena, completa + 6 PM: um item mágico menor surge em alcance curto até o fim da cena' },
        'sorte-e-o-que-se-faz': { resumo: '1×/rodada, 3 PM: rola 1d20 e troca com o teste de perícia de criatura em alcance curto; guarda o dela para um teste seu' },
      },
    },
    'sumo-sacerdote': {
      marca: { resumo: 'Recebe Autoridade Eclesiástica (se já tem, +2 em Religião e na CD das magias divinas)' },
      poderes: {
        'protecao-divina': { resumo: 'Passa automaticamente em resistências contra magias divinas de devotos do seu deus' },
        'bencao-do-patrono': { resumo: 'Um poder concedido do seu deus (+1 a cada outro poder); movimento: troca um poder concedido' },
        // pv1 aqui = PV fixos somados ao total
        'evolucao-espiritual': { efeitos: [{ t: 'pv1', v: 5 }, { t: 'pm', v: 2 }], resumo: 'Por poder: +5 PV, +2 PM e +1 na CD das magias divinas e dos poderes concedidos' }, // cresce
        'presente-dos-deuses': { resumo: 'Magias como clérigo de nível = dobro dos poderes; se já tem Magias, soma Sab no limite de PM divino e no total de PM' },
        'punicao-divina': { resumo: 'Padrão: cancela magias divinas e poderes concedidos de devoto do seu deus (Vontade CD Sab +1 por poder)' },
      },
    },
    taumaturgista: {
      marca: { resumo: 'Aprende Conjurar Monstro, Montaria Arcana ou Servos Invisíveis como magia divina; outra a cada dois poderes (repetida: –1 PM)' },
      poderes: {
        'amigo-de-outro-mundo': { resumo: 'Movimento + 2 PM: invoca seu amigo extraplanar (parceiro básico, pilly, luminar, pégaso ou dragonete) até o fim da cena; sobe um nível a cada dois outros poderes' },
        'barganha-planar': { resumo: 'O amigo chega com poder Abissal, Celestial, Elemental ou Feérico (efeito em 6m ao ser invocado)' },
        'contrato-planar': { resumo: 'Um segundo amigo de outro mundo com sua própria Barganha Planar' },
        'invocacao-corrompida': { resumo: 'Amigo corrompido: ao ser invocado, tira 2d4 PM em 6m (CD Sab); com ele presente, +5 em Percepção e não pode ser flanqueado' },
        'titereiro-planar': { resumo: 'Conjurar Monstro: ordens como ação de movimento e não conta no limite de sustentadas' },
      },
    },
    'teurgista-hermetico': {
      marca: { resumo: 'Conjurador arcano e divino; suas magias são arcanas e divinas' },
      poderes: {
        'conjuracao-unificada': { resumo: 'Um atributo-chave de magias vale para todas (exceto PM); restrições de um tipo valem para ambos' },
        'conhecimento-adaptavel': { resumo: '1 PM ao falhar em Misticismo ou Religião: repete com a outra perícia' },
        'teurgia-aplicada': { resumo: 'Soma os poderes ao nível de uma classe arcana e uma divina para limite de PM e círculos' },
        'vontade-sobre-materia': { resumo: '+1 PM: magia ignora imunidades e resistências por escola ou tipo' },
        'zenite-teurgico': { resumo: 'Magias de dano contam como de todos os tipos para efeitos de tipo de dano' },
      },
    },
    tibarita: {
      marca: { resumo: 'Paga PM de habilidades com tibares de ouro (até Car por uso, nível por dia; se já tem, +5 por dia)' },
      poderes: {
        'o-preco-do-sucesso': { resumo: 'Compra o resultado do d20 de um teste de perícia a T$ 100 por número' },
        'faro-para-tesouro': { resumo: 'Rolagens de dinheiro e tesouro: rola duas vezes e escolhe' },
        'gostei-vou-comprar': { resumo: '6 PM: copia uma habilidade de classe vista em alcance curto até o fim da cena (atributo Car)' },
        'revirar-os-bolsos': { resumo: 'O primeiro TO da cena gasto em PM paga 1d4 PM' },
        'saude-comprada': { resumo: 'Completa + TO (até Car): criatura adjacente cura 3d8 PV ou uma condição por TO' },
      },
    },
    'tirano-do-terceiro': {
      marca: { resumo: 'Companheiro dragão jovem, parceiro montaria iniciante; se ele morre, você fica atordoado 1 rodada' },
      poderes: {
        'aspecto-de-kallyadranoch': { efeitos: [imu('Aura Aterradora de dragões')], resumo: 'Imune à Aura Aterradora; RD 10 contra o sopro do seu dragão; Escamas Dracônicas passa a +5' },
        'apoteose-do-terceiro': { resumo: 'Com o dragão e em Ira Dracônica, completa + 10 PM: funde-se a ele (Grande, monstro, voo 18m, +2 em For, Con, Int e Car, mordida)' },
        'dadivas-do-dragao': { resumo: 'Aprende uma magia divina de 1º círculo (Sab), mais uma a cada dois outros poderes' },
        'ira-draconica': { resumo: '3 PM: RD 5 e +2 em ataque, dano e CD de Sopro Compartilhado e habilidades mágicas até o fim da cena' },
        'sopro-compartilhado': { resumo: 'Recebe Baforada Dracônica do elemento do seu dragão (se já tem, +2 dados e cone de 6m)' },
      },
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
