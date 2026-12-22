// Plano de recorte dos poderes gerais e das divindades (rode extrair.mjs, que usa este arquivo).
// Nomes = títulos como aparecem no texto bruto (alguns com o deus na mesma linha);
// os marcados em DESCARTE são sentinelas (quadros, tabelas, cabeçalhos) que só servem para cortar.
export const DESCARTE = new Set([
  'Poderes gerais', 'Poderes de Combate', 'Poderes Gerais: Usar ou Não?', 'Poderes de Destino', 'Poderes de Magia',
  'Poderes de Aprimoramento', 'Poderes Concedidos', 'Poderes da Tormenta', 'NOVOS PODERES GERAIS',
  'Tabela 1-21: Poderes da Tormenta', 'Tabela 1-23: Poderes de Grupo', 'poderes de grupo', 'O Dilema do Jogador Ausente',
  'Novos Poderes Concedidos', 'Divindade Aharadak Allihanna Arsenal Azgher Hyninn Kallyadranoch Khalmyr Lena Lin-Wu Marah Megalokk Nimb Oceano Sszzaas Tanna-Toh Tenebra Thwor Thyatis Valkaria Wynna',
  'Novos Poderes de Montarias', 'Novos Poderes',
]);

export const PLANO = [
  { livro: 'lb', de: 124, ate: 125, grupo: 'combate', nomes: [
    'Poderes gerais', 'Poderes de Combate', 'Acuidade com Arma', 'Arma Secundária grande', 'Arremesso Potente', 'Arremesso Múltiplo', 'Ataque com Escudo',
    'Ataque Pesado', 'Ataque Poderoso', 'Ataque Preciso', 'Bloqueio com Escudo', 'Carga de Cavalaria', 'Combate Defensivo', 'Derrubar Aprimorado',
    'Desarmar Aprimorado', 'Disparo Preciso', 'Disparo Rápido', 'Empunhadura Poderosa', 'Encouraçado', 'Esquiva', 'Poderes Gerais: Usar ou Não?',
    'Estilo de Arma e Escudo', 'Estilo de Arma Longa', 'Estilo de Arremesso', 'Estilo de Disparo', 'Estilo de Duas Armas'] },
  { livro: 'lb', de: 128, ate: 131, grupo: 'combate', nomes: [
    'Estilo de Duas Mãos', 'Estilo de Uma Arma', 'Estilo Desarmado', 'Fanático', 'Finta Aprimorada', 'Foco em Arma', 'Ginete', 'Inexpugnável',
    'Mira Apurada', 'Piqueiro', 'Presença Aterradora', 'Proficiência', 'Quebrar Aprimorado', 'Reflexos de Combate', 'Saque Rápido', 'Trespassar',
    'Vitalidade', 'Poderes de Destino', 'Acrobático', 'Ao Sabor do Destino', 'Aparência Inofensiva', 'Atlético', 'Atraente', 'Comandar',
    'Costas Largas', 'Foco em Perícia', 'Inventário Organizado', 'Investigador', 'Lobo Solitário', 'Medicina', 'Parceiro', 'Sentidos Aguçados',
    'Sortudo', 'Surto Heroico', 'Torcida', 'Treinamento em Perícia', 'Venefício', 'Vontade de Ferro', 'Poderes de Magia', 'Celebrar Ritual',
    'Escrever Pergaminho', 'Poderes de Aprimoramento', 'Foco em Magia', 'Magia Acelerada Aprimoramento', 'Magia Ampliada', 'Magia Discreta',
    'Magia Ilimitada', 'Preparar Poção'] },
  { livro: 'lb', de: 132, ate: 137, grupo: 'concedido', nomes: [
    'Poderes Concedidos',
    'Afinidade com a Tormenta', 'Almejar o Impossível', 'Anfíbio', 'Apostar com o Trapaceiro', 'Armas da ambição', 'Arsenal das profundezas Oceano',
    'Astúcia da Serpente', 'Ataque Piedoso', 'Aura de Medo', 'Aura de Paz', 'Aura Restauradora', 'Bênção do Mana', 'Carícia Sombria', 'Centelha Mágica',
    'Compreender os Ermos', 'Conhecimento Enciclopédico', 'Conjurar Arma',
    'Coragem Total', 'Cura Gentil', 'Curandeira Perfeita', 'Dedo Verde', 'Descanso Natural', 'Dom da Esperança', 'Dom da Imortalidade', 'Dom da Profecia',
    'Dom da Ressurreição Thyatis', 'Dom da Verdade', 'Escamas Dracônicas', 'Escudo Mágico', 'Espada Justiceira', 'Espada Solar',
    'Êxtase da Loucura Aharadak, Nimb', 'Familiar Ofídico', 'Farsa do Fingidor', 'Fé Guerreira',
    'Forma de Macaco', 'Fulgor Solar', 'Fúria Divina', 'Golpista Divino', 'Habitante do Deserto Azgher', 'Inimigo de Tenebra', 'Kiai Divino',
    'Liberdade Divina', 'Manto da Penumbra', 'Mente Analítica', 'Mente Vazia', 'Mestre dos Mares', 'Olhar Amedrontador', 'Palavras de Bondade',
    'Percepção Temporal Aharadak', 'Pesquisa Abençoada Tanna-Toh', 'Poder Oculto',
    'Presas Primordiais Kallyadranoch, Megalokk', 'Presas venenosas', 'Rejeição Divina', 'Reparar Injustiça', 'Sangue de Ferro', 'Sangue Ofídico',
    'Servos do Dragão Kallyadranoch', 'Sopro do Mar', 'Sorte dos loucos', 'Talento Artístico', 'Teurgista Místico', 'Tradição de Lin-Wu',
    'Transmissão da Loucura Nimb', 'Tropas Duyshidakk',
    'Urro Divino', 'Visão nas Trevas', 'Voz da Civilização', 'Voz da Natureza', 'Voz dos Monstros', 'Zumbificar',
    'Poderes da Tormenta',
    'Anatomia Insana', 'Antenas', 'Armamento Aberrante', 'Articulações Flexíveis', 'Asas Insetoides', 'Carapaça', 'Corpo Aberrante', 'Cuspir Enxame',
    'Dentes Afiados', 'Desprezar a Realidade', 'Empunhadura Rubra', 'Fome de Mana', 'Larva Explosiva', 'Legião Aberrante', 'Mãos Membranosas',
    'Membros Estendidos', 'Membros extras', 'Mente Aberrante', 'Olhos Vermelhos', 'Pele Corrompida', 'Sangue Ácido', 'Visco Rubro'] },
  { livro: 'herois', de: 78, ate: 80, grupo: 'combate', nomes: [
    'NOVOS PODERES GERAIS', 'Poderes de Combate',
    'Arremesso Devastador', 'Ataque com o cabo', 'Ataque em Arco', 'Bravura Indômita', 'Briga de Rua', 'Chuva de Golpes', 'Catafractário', 'Contra-Ataque',
    'Coragem Aguerrida', 'Corte Lacerante', 'Defesa Armada', 'Encastelado', 'Escudo Heroico', 'Estocada Pungente', 'Estudar o Adversário',
    'Firula Inspiradora', 'Matador de Monstros', 'Mobilidade', 'Na Mosca', 'Pancada Estonteante', 'Precisão Letal', 'Sanguinário',
    'Sentinela Implacável', 'Sequência de Golpes', 'Truque da Mão Lesta', 'Poderes de Destino',
    'Alma Livre', 'Andarilho Urbano', 'Carícias Revigorantes', 'Diligente', 'Foco em Habilidade', 'Grandão', 'Herói dos Sete Instrumentos',
    'Impostor', 'Liderança Inspiradora', 'Meditação Autoafirmativa', 'Pose Assustadora'] },
  { livro: 'herois', de: 82, ate: 83, grupo: 'destino', nomes: [
    'Sedução Lasciva', 'Ventriloquismo', 'Poderes de Magia', 'Barreira Mística', 'Esoterismo', 'Estilo Esotérico', 'Encantar Itens Menores',
    'Encantar Itens Médios', 'Encantar Itens Maiores', 'Especialização em Magia', 'Explosão Fulgente Aprimoramento', 'Gênese Elemental Aprimoramento',
    'Magia Dividida', 'Magia Suspensa', 'Miasma Tóxico', 'Prisão Gélida', 'Trovão Retumbante', 'Poderes da Tormenta', 'Bolsões Insanos',
    'Carapaça Corrompida', 'Repulsivo', 'Secreção Cicatrizante', 'Tabela 1-21: Poderes da Tormenta',
    'Simetria Radial', 'Tempo Místico', // linhas da tabela 1-21 (descartadas pelo extrair.mjs: primeira ocorrência)
    'Simetria Radial', 'Tempo Místico'] },
  { livro: 'herois', de: 92, ate: 93, grupo: 'grupo', nomes: [
    'poderes de grupo', 'Abrir a Guarda', 'Ajuda do Amador', 'Apontar Fraqueza', 'Barragem de Golpes', 'Bode Expiatório', 'Bote Coletivo',
    'Conforto Familiar', 'Conselhos Salvadores'] },
  { livro: 'herois', de: 94, ate: 95, grupo: 'grupo', nomes: [
    'Tabela 1-23: Poderes de Grupo',
    // linhas da tabela 1-23 (descartadas: primeira ocorrência de cada)
    'Corrente de Corpos', 'Defesa do Mártir', 'Escudo Vivo', 'Espírito de União', 'Magia Comunitária', 'Mão Amiga', 'Parede de Escudos',
    'Presença Luminosa', 'Saúde Coletiva',
    // entradas
    'Corrente de Corpos', 'Defesa do Mártir', 'Dinheiro Atrai Dinheiro', 'Escudo Vivo', 'Espírito de União', 'O Dilema do Jogador Ausente',
    'Exército de Um Grupo Só', 'Magia Comunitária', 'Mão Amiga', 'Parede de Escudos', 'Presença Luminosa', 'Saúde Coletiva', 'Uma Mão Lava a Outra'] },
  { livro: 'deuses', de: 42, ate: 47, grupo: 'concedido', nomes: [
    'Novos Poderes Concedidos',
    'Abraço da Fênix', 'Adaga Noturna', 'A Ferramenta Certa', 'Alimentar-se do Pavor Kallyadranoch, Megalokk', 'Alma de Mudança Thwor, Valkaria',
    'Andarilho Carregado Valkaria', 'Armadilha Divina', 'Armadura de Ossos', 'Armas da Destruição Arsenal', 'Armas da Selvageria Megalokk',
    'Aventureiro Inquieto Valkaria', 'Baforada Dracônica', 'Barreira de Coral', 'Belo Presente',
    'Divindade Aharadak Allihanna Arsenal Azgher Hyninn Kallyadranoch Khalmyr Lena Lin-Wu Marah Megalokk Nimb Oceano Sszzaas Tanna-Toh Tenebra Thwor Thyatis Valkaria Wynna',
    'Biblioteca Divina', 'Cancioneiro da Esperança', 'Cerimonialista Divino Lin-Wu', 'Chamado Monstruoso Megalokk', 'Companheiro CelesteLena, Marah',
    'Companheiro Silvestre Allihanna',
    'Convicção Ambiciosa Valkaria', 'Corromper Equipamento', 'Curar o Espírito', 'Discurso Conciliador Marah', 'Dom da Furtividade', 'Dom da Vontade',
    'Dom dos Segredos', 'Égide dos Mares', 'Espalhar a Corrupção Aharadak', 'Espírito Animal', 'Espírito do Conhecimento', 'Estouro da Trobada Allihanna',
    'Exaltar Honra', 'Expurgar a Derrota Arsenal', 'Familiar Elemental', 'Ferramentas da Guerra Arsenal', 'Golpe Semântico', 'Golpe Tempestuoso',
    'Imolação Sagrada Azgher, Thyatis', 'Júbilo na Dor', 'Jurista Divino', 'Magia Caótica', 'Magia Piedosa', 'Magia Venenosa', 'Manto Ardiloso', 'Mar Revolto',
    'Mediador da Tempestade', 'Mestre de Si', 'Mordida de Víbora', 'Navegador Sagrado Oceano', 'Nimb', 'O dobro ou nada', 'O Futuro que vier disso Thwor',
    'O Sol que nos Aquece', 'Palavra de Poder', 'Passo Sombrio', 'Perceber Farsas', 'Pilar de Heredrimm', 'Poder do Vínculo',
    'Poder Sem Limites Kallyadranoch', 'Proeminência Solar Azgher', 'Quebrar Encanto', 'Redirecionar Destino Thyatis', 'Remorso do Belicista Marah',
    'Resplendor Divino', 'Saque Celestial', 'Só os Loucos Sabem', 'Sorvo de Mana', 'Temor Arcano', 'Terror Profundo', 'Toque de Não Vida',
    'Transbordar Cura', 'Trilha Desimpedida Allihanna', 'Ushultt', 'Vitória a qualquer custo'] },
  { livro: 'ameacas', de: 223, ate: 223, grupo: 'destino', fim: 'Corpo a Corpo Mordida +14', nomes: [
    'Novos Poderes de Montarias', 'Adestrar Montaria', 'Combate Montado', 'Dois Como Um', 'Resistência Montada'] },
  { livro: 'ameacas', de: 67, ate: 67, grupo: 'destino', nomes: ['Coração de Dragão'] },
  { livro: 'atlas', de: 111, ate: 111, grupo: 'magia', fim: 'que promovam a pesquisa', nomes: ['Presente de Wynlla'] },
  { livro: 'cdr', de: 80, ate: 80, grupo: 'combate', fim: 'Turba de Zumbis', nomes: ['Mahou-Jutsu'] },
  { livro: 'herois', de: 309, ate: 309, grupo: 'destino', nomes: ['Novos Poderes', 'Ás da Cozinha', 'Bom de Garfo'] },
];

// Divindades e regras de devoção
export const PLANO_DEUSES = [
  { livro: 'lb', de: 96, ate: 105, nomes: ['Deuses', 'Deuses do Panteão', 'Aharadak', 'Allihanna', 'Arsenal', 'Azgher', 'Hyninn', 'Kallyadranoch',
    'Khalmyr', 'Lena', 'Lin-Wu', 'Marah', 'Megalokk', 'Nimb', 'Oceano', 'Sszzaas', 'Tanna-Toh', 'Tenebra', 'Thwor', 'Thyatis', 'Valkaria',
    'Deuses Menores', 'Wynna'] },
  { livro: 'deuses', de: 34, ate: 35, nomes: ['outros devotos', 'Aharadak', 'Allihanna', 'Arsenal', 'Azgher', 'Hyninn', 'Kallyadranoch', 'Khalmyr',
    'Lena', 'Lin-Wu', 'Marah', 'Megalokk', 'Nimb', 'Oceano', 'Sszzaas', 'Tanna-Toh', 'Tenebra', 'Thwor', 'Thyatis', 'Valkaria', 'Wynna'] },
  { livro: 'deuses', de: 11, ate: 11, nomes: ['Classes Divinas', 'Fundamentalistas', 'Outros Fundamentalistas', 'Posso servir a mais de uma divindade?',
    'Nova Regra: Devoção Ampla'] },
  { livro: 'deuses', de: 41, ate: 41, fim: '• Sermão da Égide', nomes: ['Dom da Ressurreição e Frades'] },
  { livro: 'deuses', de: 230, ate: 233, nomes: ['Deuses Menores e Paladinos', 'Devotos de Deuses Menores', 'Círculos de Magias', 'Poder Concedido',
    'Deuses Menores de Arton', 'Gwendolynn, a Deusa da Liberdade', 'Liberdade Irrestrita', 'Mauziell, a Deusa das Avós', 'Guardei para Você Poder Concedido',
    'Tibar, o Deus do Comércio', 'Incentivador da Economia', 'Jogando como um Deus Menor'] },
  { livro: 'herois', de: 281, ate: 281, fim: 'Regras Opcionais', nomes: ['Devoções Abertas'] },
];
