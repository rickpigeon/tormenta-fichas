// Correções à mão do texto fatiado (conferidas no texto bruto da skill e, quando preciso, na página renderizada),
// conversão da classificação de pré-requisitos (data12.json da sessão anterior) e montagem das regras gerais.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const kebab = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const CORRECOES = [
  // letras capitulares grudadas ou soltas na abertura
  {"dist":"Mestre Mahou-Jutsu","parte":"conceito","de":"Oestudo","para":"O estudo"},
  {"dist":"Mutagenista","parte":"conceito","de":"Oimpério","para":"O império"},
  {"dist":"Exegeta do Akzath","parte":"conceito","de":"OAkzath","para":"O Akzath"},
  {"dist":"Improvisador de Lena","parte":"conceito","de":"Ahumanidade","para":"A humanidade"},
  {"dist":"Inquisidor de Wynna","parte":"conceito","de":"ADeusa","para":"A Deusa"},
  {"dist":"Escapista Magnífico","parte":"conceito","de":"Etipos\n\nm Arton","para":"Em Arton"},
  {"dist":"Escapista Magnífico","parte":"conceito","de":"espiões e outros matreiros.","para":"espiões e outros tipos matreiros."},
  // legendas de ilustração (conferidas nas páginas renderizadas quando havia dúvida)
  { dist: "Aeronauta Goblin", legenda: "Só goblins têm coragem pra pilotar um ornitóptero goblin!" },
  { dist: "Algoz da Tormenta", legenda: "Quatro bra… digo, quatro asas!" },
  { dist: "Amazona", legenda: "“Eu tenho muitas perícias.”" },
  { dist: "Arqueiro de Lenórienn", legenda: "Ser arqueiro de Lenórienn é a chance que um elfo tem de acertar na vida" },
  { dist: "Bruxo da Tormenta", legenda: "Aqui a Tormenta também cai na prova" },
  { dist: "Caçador de Cabeças", legenda: "Ela caça cabeças, mas corta todo o resto se precisar" },
  { dist: "Caçador de Dragões", legenda: "Dragões são uma dor de cabeça, e caçadores são a cura" },
  { dist: "Campeão de Dojo", legenda: "O artista marcial mais graduado é um iniciante que nunca desistiu" },
  { dist: "Capitão do Conclave Pirata", legenda: "Piratas têm regras… e alguns deles as seguem!" },
  { dist: "Cavaleiro do Corvo", legenda: "“Na cara não, Mefítico!”" },
  { dist: "Cavaleiro Feérico", legenda: "Cavaleiros feéricos conseguem ser sérios e dignos até na Pondsmânia…" },
  { dist: "Chapéu-Preto", legenda: "Se o Sr. Porrada diz que seu trabuco é seu chapéu preto, você só aceita" },
  { dist: "Cobaia dos Médicos Monstros", legenda: "Meio anão, meio monstro, herói por inteiro" },
  { dist: "Dracomante Real", legenda: "“Adivinha qual o meu Dragão-Real preferido?”" },
  { dist: "Drogadora", legenda: "“Sim, eu cursei Medicina em Galrasia. Por quê?”" },
  { dist: "Engenhoqueiro Goblin", legenda: "“Contemplem o futuro de Arton!”" },
  { dist: "Escapista Magnífico", legenda: "“Você nem me viu entrando e eu já saí!”" },
  { dist: "Gigante Furioso", legenda: "“Klunc quer MAAAIS presunto!”" },
  { dist: "Guerreiro Mágico", legenda: "Magia ou espada? Por que não ambas?" },
  { dist: "Infiltrador de Wynlla", legenda: "Espiões são legais. Espiões que usam magia são mais legais ainda" },
  { dist: "Mago de Batalha de Wynlla", legenda: "Magia é pra sair na porrada, não fazer gracinha" },
  { dist: "Mestre Bêbado", legenda: "“Beber, cair (hic), levantar!”" },
  { dist: "Mestre Cozinheiro", legenda: "“Hmmm! Rabada com batata!”" },
  { dist: "Mestre dos Desejos", legenda: "Nenhum mestre vai deixar você desejar mais desejos" },
  { dist: "Mestre Mahou-Jutsu", legenda: "“Punho Ondulante Ascendente do Dragão… Que nome legal…”" },
  { dist: "Mosqueteiro de Rishantor", legenda: "“Um por todos e todos contra essa corja de nobres corruptos!”" },
  { dist: "Mutagenista", legenda: "“Eu posso parar quando quiser…”" },
  { dist: "Pistoleiro de Smokestone", legenda: "“Por que matar um ladrão de cavalo se eu posso matar dois?”" },
  { dist: "Vigarista", legenda: "“Você quer ser um revendedor do Empório Purpúrea?”" },
  { dist: "Bufão de Hyninn", legenda: "“O que é um pontinho vermelho caindo em Tamu-ra?”" },
  { dist: "Cavaleiro da Luz", legenda: "A justiça continua linda" },
  { dist: "Cavaleiro de Khalmyr", legenda: "Essa distinção é séria demais para esta legenda" },
  { dist: "Colecionador Monstruoso", legenda: "“Eu vou te enrolar, e te lamber, e te morder, ssssSSSss!”" },
  { dist: "Dançarina de Marah", legenda: "Sendo golem, é fácil se contorcer assim!" },
  { dist: "Detetive de Tanna-Toh", legenda: "“Como eu suspeitava! Esse ovo passou da validade!”" },
  { dist: "Exegeta do Akzath", legenda: "Outros povos não goblinoides já seguem o Akzath. Logo todos serão duyshidakk." },
  { dist: "Exegeta do Akzath", legenda: "Viu? Super fácil de entender!" },
  { dist: "Forjador Litúrgico", legenda: "“Opa! Vai uma arma mágica ai?”" },
  { dist: "Guardião da Realidade", legenda: "Vallen Drake soca a fuça da Tormenta por você" },
  { dist: "Herói Henshin", legenda: "“Eu obviamente não sou o tímido taverneiro Bob!”" },
  { dist: "Improvisador de Lena", legenda: "Quem precisa de espada?" },
  { dist: "Inquisidor de Wynna", legenda: "“Use a magia para o bem ou congelo seu... dedo”" },
  { dist: "Mestre de Armearia", legenda: "“O que? Foi só uma explosãozinha!”" },
  { dist: "Numeromante", legenda: "“Renda-se ao poder da EQUAÇÃO!”" },
  { dist: "Pacificador", legenda: "“Se matar adiantasse, eu não tava aqui…”" },
  { dist: "Pregador", legenda: "Quem quer chá de rato?" },
  { dist: "Sombra de Tenebra", legenda: "“Não olhe agora, mas eu estou bem atrás de você...”" },
  { dist: "Sortudo de Nimb", legenda: "“Chupa! Em nome de Nimb!”" },
  { dist: "Sumo-Sacerdote", legenda: "Lisandra, maravilhosa como a natureza" },
  { dist: "Taumaturgista", legenda: "Cara, tem um braço saindo do seu peito!" },
  { dist: "Teurgista Hermético", legenda: "Fazer magia é di-vi-no!" },
  { dist: "Tibarita", legenda: "“Quem quer dinheiroooooo?”" },
  { dist: "Tirano do Terceiro", legenda: "“Quem chama meu deus de Kally toma fogo!”" },
  {"dist":"Carteador","legenda":"“Muito bem, esta rodada vale 100 tibares, essa garrafa de vinho e um terreno em Odisseia!”"},
  {"dist":"Ginete de Namalkah","legenda":"“Bah, guria! Esse minuano tá de renguear cusco!”"},
  {"dist":"Médico de Salistick","legenda":"“Um deus, se existir mesmo, pode ou não atender às suas preces, pode ou não ser caprichoso e egoísta. A medicina sempre funciona.”"},
  {"dist":"Professor de Magia","legenda":"“Joãozinho Goblin! Guarde já esse Almanaque de Maravilhas de Vectorius antes que eu perca a paciência!”"},
  {"dist":"Senador","legenda":"“Melhor viver em uma área de Tormenta do que num lugar sem democracia.”"},
  {"dist":"Mago da Ordem do Vazio","legenda":"Acho que não era bem isso que ele queria conjurar…"},
  // Heróis p. 115: texto em volta da ilustração, remontado na ordem da página renderizada (só reordena; ver conferirTexto)
  {"dist":"Armadilheiro Mestre","parte":"conceito","permitir":["automático"],"texto":"Armadilhas são instrumentos preparados para atingir presas incautas. Existem nas mais variadas formas, desde simples arapucas de caça até elaborados círculos mágicos. Por vezes servem para equilibrar forças, permitindo aos mais espertos enfrentar criaturas maiores e mais fortes. Para aventureiros, são uma preocupação constante. A porta de um templo abandonado pode conter um disparador automático de agulhas envenenadas, uma área coberta de neblina pode esconder um fio estendido que causa um desabamento, uma lajota de aparência comum pode se abrir, resultando numa longa queda em um fosso cheio de estacas. O único limite das armadilhas é a criatividade de quem as projeta.\n\nUm armadilheiro mestre é mais do que um usuário de armadilhas; é alguém obcecado por elas. Caçadores podem estudar seus mecanismos, decifrar suas alavancas, até mesmo criar novos ardis, mas nada disso sequer se aproxima da conexão entre um armadilheiro mestre e seu ofício. Capaz de prever os passos de suas vítimas, esconder seus mecanismos onde elas passarão, de formas que não sejam capazes de notar, combinando sequências de armadilhas como uma coreografia de morte, o armadilheiro mestre parece sentir cada uma delas, tratá-las como armas que ele mesmo está empunhando e disparando.\n\nÉ fácil pensar nos armadilheiros como vilões cruéis, observando em segurança enquanto seus engenhos ceifam vidas — e, frequentemente, essa é a verdade. Existem, porém, armadilheiros que usam suas capacidades para o bem, ou ao menos para a proteção de seus companheiros. Eles preparam o campo de batalha, deixando “presentes” para os inimigos e assim poupando vidas de aliados; criam mecanismos de segurança para itens importantes, impedindo que caiam em mãos erradas; até desviam e afugentam monstros, impedindo combates. Experimentam uma sensação insuperável de vitória quando uma vítima é apanhada nas armadilhas; quando mais inteligente e habilidosa, melhor! Afinal, quantos podem se gabar de ter capturado um fantasma, ludibriado um demônio ou forçado um arquimago a percorrer um labirinto por dias?\n\nQuaisquer que sejam seus objetivos, armadilheiros costumam estar do lado errado da lei. Em algumas regiões urbanas, instalar armadilhas é um ato criminoso. Em outras, a demanda para esse tipo de engenho surge nas guildas de ladrões, nas irmandades de assassinos, nos porões de escravagistas. Mas, da mesma forma que nem todo armadilheiro é cruel, nem todos são criminosos. Alguns são consultores para organizações voltadas para a manutenção da lei e da ordem. Os templos de deuses bondosos também precisam de medidas de proteção, afinal de contas! Algumas organizações empregam armadilheiros para realizar testes e treinamentos entre seus membros e candidatos.\n\nFinalmente, um armadilheiro pode integrar grupos de heróis, virando o jogo contra os inimigos que muitas vezes os pegam desprevenidos. Bandos de aventureiros com um armadilheiro mestre são mais precavidos do que o normal"},
  {"dist":"Armadilheiro Mestre","mover":{"de":"quadro:Combinando Armadilhas","para":"conceito","desde":"— em geral, contam com batedores"}},
  // parágrafos partidos por coluna com a continuação começando em maiúscula
  {"dist":"Carteador","parte":"admissao","de":"Em geral, o\n\nWyrt","para":"Em geral, o Wyrt"},
  {"dist":"Cavaleiro Feérico","parte":"conceito","de":"da Ordem\n\nPerene","para":"da Ordem Perene"},
  {"dist":"Médico de Salistick","parte":"Acompanhamento Médico","de":"recuperam PV,\n\nPM ou","para":"recuperam PV, PM ou"},
  {"dist":"Mosqueteiro de Rishantor","parte":"conceito","de":"pelo Rei-\n\nImperador","para":"pelo Rei-Imperador"},
  {"dist":"Vigarista","parte":"admissao","de":"No entanto, tornar vigaristas\n\naqueles que acham que podem se espontaneamente","para":"No entanto, aqueles que acham que podem se tornar vigaristas espontaneamente"},
  {"dist":"Cavaleiro da Luz","parte":"conceito","de":"os artonianos tes podem dormir mais sossegados.\n\ninocen-","para":"os artonianos inocentes podem dormir mais sossegados."},
  {"dist":"Sombra de Tenebra","parte":"conceito","de":"um infiltrador, espião e ladrão","para":"um infiltrador, assassino, espião e ladrão"},
  {"dist":"Sombra de Tenebra","parte":"conceito","de":"\n\nassassino,\n\n","para":"\n\n"},
  // fim de poder ou de texto que ficou depois de um quadro
  {"dist":"Bruxo da Tormenta","mover":{"de":"quadro:Pontos de Insanidade","para":"Escudo Rubro","desde":"recebe +2 nesse teste de resistência"}},
  {"dist":"Chapéu-Preto","mover":{"de":"quadro:A Maldição do Chapéu Preto","para":"Olhos de Chumbo","desde":"aura sofrem –2 em rolagens de dano"}},
  {"dist":"Drogadora","mover":{"de":"quadro:Receitas da Drogadora","para":"Laboratório Natural","desde":"poderes da distinção, você pode fazer um teste de Ofício"}},
  {"dist":"Mestre Cozinheiro","mover":{"de":"quadro:Ingredientes Monstruosos","para":"À Moda da Casa","desde":"fabricar entre eles."}},
  {"dist":"Pistoleiro de Smokestone","mover":{"de":"quadro:O Código do Pistoleiro","para":"Fornecedor de Smokestone","desde":"descontos) e pode conseguir"}},
  {"dist":"Tirano do Terceiro","mover":{"de":"quadro:Companheiro Dragão","para":"Dádivas do Dragão","desde":"círculo a que tenha acesso."}},
  {"dist":"Colecionador Monstruoso","mover":{"de":"quadro:Transformação Monstruosa","para":"Monstro Supremo","desde":"metabolismo e mentais, medo"}},
  {"dist":"Detetive de Tanna-Toh","trocar":["Informantes","quadro:Informantes"]},
  {"dist":"Detetive de Tanna-Toh","mover":{"de":"quadro:Informantes","para":"Classificar como Suspeito","desde":"você rola dois dados e usa o melhor resultado. Você pode ter um máximo de suspeitos"}},
  {"dist":"Mestre de Armearia","mover":{"de":"quadro:Inovações","para":"admissao","desde":"O mestre lhe passa materiais de leitura","junta":false}},
  {"dist":"Mestre de Armearia","mover":{"de":"Profissional Completo","para":"quadro:Inovações","desde":"• Empunhadura de Segurança (Arma).","junta":false}},
  // quadros dentro do conceito ou da admissão: o texto depois do quadro volta para o lugar
  {"dist":"Cavaleiro da Luz","mover":{"de":"quadro:A Cerimônia de Sagração","para":"conceito","desde":"Não há um único documento","junta":false}},
  {"dist":"Cavaleiro de Khalmyr","mover":{"de":"quadro:A Cerimônia de Sagração","para":"admissao","desde":"No Mosteiro de Khalmyr, o candidato","junta":false}},
  {"dist":"Cavaleiro de Khalmyr","mover":{"de":"quadro:Código da Norma","para":"admissao","desde":"Nessa fase, o candidato","junta":false}},
  {"dist":"Guardião da Realidade","mover":{"de":"quadro:Efeitos da Tormenta","para":"admissao","desde":"que destruir com suas próprias armas"}},
  {"dist":"Pacificador","mover":{"de":"quadro:Código da Paz","para":"admissao","desde":"Tudo começa com uma decisão.","junta":false}},
];

// ---------- pré-requisitos estruturados ----------
const CLASSE = (n) => kebab(n);
const RACAS_OK = new Set(['humano', 'anao', 'dahllan', 'elfo', 'goblin', 'lefou', 'minotauro', 'qareen', 'golem', 'hynne', 'kliren', 'medusa', 'osteon', 'sereia', 'silfide', 'suraggel', 'trog', 'duende', 'eiradaan', 'galokk', 'meio-elfo', 'satiro']);
// Páginas das habilidades e poderes de classe citados nos rótulos de pré-requisito: conferidas no texto das
// classes (classes-lb1/lb2.texto.json, extraídos do texto bruto). O rótulo herdado do gerador tinha a página de
// início da lista de poderes (ex.: Engenhoqueiro p. 68 → 69).
const PAG_CLASSE = (() => {
  const m = new Map();
  for (const arq of ['classes-lb1', 'classes-lb2']) {
    const j = JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', arq + '.texto.json'), 'utf8'));
    for (const c of j.classes || []) for (const h of [...(c.habilidades || []), ...(c.poderes || [])]) m.set(h.nome.replace(/^Música: /, '').toLowerCase() + '|' + c.id, h.pagina);
  }
  return m;
})();
const corrigirPagina = (lbl) => lbl.replace(/^(.+?)( \((?:poder de |música de )?([^,()]+), LB p\. )(\d+)\)$/, (t, nome, meio, classe) => {
  const certa = PAG_CLASSE.get(nome.replace(/ \d+d6$/, '').toLowerCase() + '|' + kebab(classe));
  return certa ? nome + meio + certa + ')' : t;
});
export function PREREQ(nome, d12) {
  const classes = (d12.cls || []).map((c) => ({ classes: c.cls.map(CLASSE), exclusivo: !!c.ex, texto: corrigirPagina(c.lbl), onde: c.onde }));
  const racas = [], deuses = [], outros = [...(d12.outras || [])];
  for (const r of d12.raca || []) { const id = kebab(r); if (RACAS_OK.has(id)) racas.push(id); else outros.unshift(`Raça/povo: ${r}`); }
  for (const g of d12.deus || []) { if (/^(nenhum|qualquer)/i.test(g)) outros.push(`Devoção: ${g}`); else deuses.push(kebab(g)); }
  return { classes, racas, deuses, outros };
}

// ---------- regras gerais (Heróis pp. 104–105; Deuses pp. 68–69 repete o texto) ----------
export function REGRAS() {
  const r = JSON.parse(fs.readFileSync(path.join(AQUI, 'regras-fatias.json'), 'utf8'));
  const her = r.filter((x) => x.livro === 'herois');
  const fix = (t) => t.replace(/^A rton/, 'Arton').replace('poderia ajudar\n\n(como', 'poderia ajudar (como').replace('podem ser escolhidos\n\nmais de uma vez', 'podem ser escolhidos mais de uma vez'); // quebras de coluna/página
  const secoes = her.map((x) => ({ nome: x.nome === 'distinções' ? 'Distinções' : x.nome === 'e agora?' ? 'E agora?' : x.nome, pagina: x.pagina, texto: fix(x.texto) }));
  return {
    id: 'regras-distincoes', nome: 'Distinções', fonte: 'herois', pagina: 104, paginaFim: 105,
    secoes,
    reimpressao: { fonte: 'deuses', pagina: 68, paginaFim: 69, nota: 'Deuses de Arton repete estas regras com outros exemplos (taumaturgista, Mosteiro de Khalmyr, inquisidor de Wynna, mestre de armearia, cavaleiro de Khalmyr, colecionador monstruoso).' },
    resumo: {
      nivelMinimo: 5, // "apenas aqueles de patamar veterano (ou seja, a partir do 5º nível) ou acima podem obter seus poderes" (Heróis p. 104)
      admissaoAntesDoNivel: true, // qualquer personagem pode tentar cumprir a admissão; só os poderes exigem o 5º nível
      admissaoNarrativa: true, // em jogo, nunca no passado do personagem nem "fora de cena"; o mestre tem a palavra final
      marcaAutomatica: true, // a marca vem ao cumprir a admissão
      escolhidoComoPoderGeral: true, // "podem ser escolhidos como poderes gerais" (Heróis p. 104)
      trocaPoderDeClasse: true, // por serem poderes gerais: "sempre que você recebe um poder de classe, pode trocá-lo por um poder geral" (LB p. 124)
      seguemRegrasDePoderes: true, // inclusive pré-requisitos mecânicos próprios
      contaSoPoderesDaPropria: true, // "poderes da distinção" conta só os da distinção que dá o efeito
      repetidoContaSeparado: true, // poder escolhido mais de uma vez conta como poderes separados (Heróis p. 105)
      variasDistincoes: true, // o livro prevê ter mais de uma distinção ("mesmo que você tenha mais de uma distinção")
      mentor: { patamarMinimo: 'veterano', poderesMinimos: 3 }, // NPC; organizações formais podem exigir mais (Heróis p. 105)
    },
  };
}
