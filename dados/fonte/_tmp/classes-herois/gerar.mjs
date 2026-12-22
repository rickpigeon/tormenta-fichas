// Gera dados/fonte/classes-herois.texto.json a partir do texto bruto da skill tormenta.
// node dados/fonte/_tmp/classes-herois/gerar.mjs
import fs from 'node:fs';
import { variantes } from './g-variantes.mjs';
import { poderesHerois } from './g-poderes.mjs';
import { deuses } from './g-deuses.mjs';
import { treinador, ritualDoLich } from './g-treinador.mjs';

const base = {};
for (const f of ['classes-lb1', 'classes-lb2']) {
  const j = JSON.parse(fs.readFileSync(new URL('../../' + f + '.texto.json', import.meta.url), 'utf8'));
  for (const c of j.classes) base[c.id] = c;
}
const NOME_BASE = { arcanista: 'arcanista', barbaro: 'bárbaro', bardo: 'bardo', bucaneiro: 'bucaneiro', cacador: 'caçador', cavaleiro: 'cavaleiro', clerigo: 'clérigo', druida: 'druida', guerreiro: 'guerreiro', inventor: 'inventor', ladino: 'ladino', lutador: 'lutador', nobre: 'nobre', paladino: 'paladino' };
const lista = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const troca = (obj, campo, de, para) => { if (!obj[campo].includes(de)) throw new Error('troca não achou: ' + de); obj[campo] = obj[campo].replace(de, para); };

// ---------- Heróis: classes variantes ----------
const { classes: VAR, R: RV } = variantes();
const cls = Object.fromEntries(VAR.map((c) => [c.id, c]));
// Emulsões (p. 24): tabela em Markdown
const emul = cls.alquimista.quadros.find((q) => q.id === 'emulsoes');
troca(emul, 'texto', 'Encantos Custo de Fabricação CD 1 T$ 250 25 2 T$ 750 30 3 T$ 1.500 35 ', '| Encantos | Custo de Fabricação | CD |\n|---|---|---|\n| 1 | T$ 250 | 25 |\n| 2 | T$ 750 | 30 |\n| 3 | T$ 1.500 | 35 |\n\n');
// "Mortosvivos" no bruto (hífen perdido na quebra de linha)
troca(cls.necromante.habilidades.find((h) => h.id === 'dominio-sobre-a-morte'), 'texto', 'Mortosvivos', 'Mortos-vivos');
// O Ritual do Lich (p. 36) antes de "Além da Vida e da Morte"
cls.necromante.quadros.unshift(ritualDoLich());

const NOTAS = {
  alquimista: 'Recebe os poderes Alquimista Iniciado (2º nível) e Mestre Alquimista (10º nível) por habilidade de classe.',
  burgues: 'A Tabela 1-5 não dá poder de nobre no 20º nível (só Magnata).',
  ermitao: 'Poder de Druida: não pode escolher Forma Selvagem nem poderes que a tenham como pré-requisito.',
  machado: '',
  necromante: 'Tem um poder de classe exclusivo: Ritual do Lich (p. 37).',
  usurpador: 'Poder de Clérigo: não pode escolher Conhecimento Mágico; usa Carisma no lugar de Sabedoria nos poderes de clérigo e concedidos. Não pode ter devoção (Inimigo dos Deuses).',
  vassalo: 'Não tem Poder de Cavaleiro aberto: recebe poderes por habilidades fixas (Valete, Guarda do Castelo, Cavaleiro do Reino, Sargento do Reino, Lorde, Conde, Duque, Conselheiro Real, Rei).',
};
for (const c of VAR) {
  const b = base[c.varianteDe];
  const bn = NOME_BASE[c.varianteDe];
  const mantidas = c.habilidades.filter((h) => h.comoBase && h.comoBase !== '?').map((h) => h.nome);
  const proprias = c.habilidades.filter((h) => !h.comoBase).map((h) => (b.habilidades.some((x) => x.id === h.id) ? h.nome + ' (versão própria)' : h.nome));
  const perdidas = b.habilidades.filter((x) => !c.habilidades.some((h) => h.id === x.id && h.comoBase)).map((x) => x.nome);
  const carac = [];
  if (c.pvInicial !== b.pvInicial || c.pvNivel !== b.pvNivel) carac.push(`PV próprios (${c.pvInicial} + Con no 1º nível, ${c.pvNivel} + Con por nível)`);
  if (c.pmNivel !== b.pmNivel) carac.push(`PM próprios (${c.pmNivel} por nível)`);
  carac.push(/^Como o /.test(c.periciasTexto) ? 'perícias como o ' + bn + ' básico' + (c.periciasTexto.includes(', mas') ? ' (com a ressalva do texto)' : '') : 'perícias próprias');
  carac.push(/^Como o /.test(c.proficienciasTexto) ? 'proficiências como o ' + bn + ' básico' : 'proficiências próprias (' + c.proficienciasTexto.replace(/\.$/, '').toLowerCase() + ')');
  c.regrasVariante = [
    `Variante do ${bn} (Heróis de Arton, p. 22): as características e habilidades descritas aqui substituem as do ${bn} básico; as que não aparecem não fazem parte da variante.`,
    `Características: ${lista(carac)}.`,
    mantidas.length ? `Mantém como o ${bn} básico: ${lista(mantidas)}.` : null,
    perdidas.length ? `Não tem (do ${bn} básico): ${lista(perdidas)}.` : null,
    `Habilidades próprias: ${lista(proprias)}.`,
    NOTAS[c.id] || null,
    `Usa a lista de poderes do ${bn} e conta como ${bn} para pré-requisitos; não permite multiclasse com o ${bn}. A escolha pela variante é feita na criação do personagem ou ao alcançar o 1º nível da classe e não pode ser mudada.`,
  ].filter(Boolean).join('\n\n');
}

// ---------- Heróis: treinador ----------
const T = treinador();

// ---------- Heróis: novos poderes de classe ----------
const { poderes: PH, quadros: QH } = poderesHerois();
const intro = PH.find((p) => p.classe === 'bucaneiro' && p.id === 'introducao-calorosa');
intro.texto += '\n\n**Tabela 1-17: Introdução Calorosa**\n\n| Apresentação | Ação | Benefício | Exemplo |\n|---|---|---|---|\n| Saudação educada | Livre | 1 PM temporário | “Olá!” |\n| Apresentar o próprio nome | Movimento | +2 em perícias baseadas em Carisma | “Meu nome é Lorthan.” |\n| Declarar uma ligação pessoal | Padrão | +2 em rolagens de dano | “Vocês roubaram a colheita dos camponeses.” |\n| Revelar seu objetivo na cena | Completa | Pode rolar novamente um único teste de perícia recém-feito | “Eu vim aqui para puni-los!” |';
const golpe = QH.find((q) => q.id === 'novos-efeitos-de-golpe-pessoal');
golpe.texto = golpe.texto.split(/ (?=(?:Avanço|Brando|Carregado|Sequencial|Sifão|Golpe de Abertura|Truque Secreto) \([+–]\d PM\)\.)/).map((s) => s.replace(/^([^.]+\([+–]\d PM\))\. /, '- **$1.** ')).join('\n');

// ---------- Deuses ----------
const { regras: RD, autoridade, frade } = deuses();
const ad = RD.find((r) => r.id === 'autoridades-divinas');
troca(ad, 'texto', 'Opoder Autoridade', 'O poder Autoridade');

// ---------- Regras de classe (Heróis) ----------
const PARES = [['Arcanista', 'Necromante'], ['Bárbaro', 'Machado de Pedra'], ['Bardo', 'Magimarcialista'], ['Bucaneiro', 'Duelista'], ['Caçador', 'Seteiro'], ['Cavaleiro', 'Vassalo'], ['Clérigo', 'Usurpador'], ['Druida', 'Ermitão'], ['Guerreiro', 'Inovador'], ['Inventor', 'Alquimista'], ['Ladino', 'Ventanista'], ['Lutador', 'Atleta'], ['Nobre', 'Burguês'], ['Paladino', 'Santo']];
const cv = RV['Classes Variantes'];
const cvTexto = cv.texto.replace(/\n\nTabela 1-2: Classes Variantes Classe Arcanista .*$/s, '') +
  '\n\n**Tabela 1-2: Classes Variantes**\n\n| Classe | Variante |\n|---|---|\n' + PARES.map(([a, b]) => `| ${a} | ${b} |`).join('\n');
const regrasHerois = [
  { id: 'classes-variantes', nome: 'Classes Variantes', fonte: 'herois', pagina: cv.pagina, texto: cvTexto, classes: Object.keys(NOME_BASE) },
  { id: 'magias-simuladas', nome: 'Magias Simuladas', fonte: 'herois', pagina: RV['Magias Simuladas'].pagina, texto: RV['Magias Simuladas'].texto, quadro: true },
  ...QH.map((q) => ({ ...q, quadro: true })),
];

const classes = [T, ...VAR, frade];
const poderesClasse = [...PH, autoridade];
const regrasClasses = [...regrasHerois, ...RD];

const out = {
  classes, poderesClasse, regrasClasses,
};
const destino = new URL('../../classes-herois.texto.json', import.meta.url);
// Sinal de grau do bruto (17° nível) vira o ordinal usado no resto do livro (17º).
fs.writeFileSync(destino, JSON.stringify(out, null, 1).replace(/(\d)°/g, '$1º') + '\n');
console.log('classes', classes.length, '| poderesClasse', poderesClasse.length, '| regrasClasses', regrasClasses.length,
  '| poderes nas classes', classes.reduce((s, c) => s + c.poderes.length, 0), '| truques', T.truques.length);
