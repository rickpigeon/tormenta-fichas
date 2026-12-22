// Classes variantes (Heróis pp. 22–45) + regras "Classes Variantes" (p. 22) e "Magias Simuladas" (p. 44).
import fs from 'node:fs';
import { linhas, extrair, entrada, idDe, norm, remendar, tabelas, juntar, listas } from './lib.mjs';

const base = {};
for (const f of ['classes-lb1', 'classes-lb2']) {
  const j = JSON.parse(fs.readFileSync(new URL('../../' + f + '.texto.json', import.meta.url), 'utf8'));
  for (const c of j.classes) base[c.id] = c;
}

const V = [
  { id: 'alquimista', nome: 'Alquimista', base: 'inventor', tab: 'Tabela 1-3: O Alquimista',
    hab: ['Engenhosidade', 'Laboratório Pessoal', 'Alquimista Iniciado', 'Poder de Inventor', 'Mistura Básica', 'Aplicação Rápida', 'Magia Engarrafada', 'Odores Alquímicos', 'Fabricar Emulsão', 'Mestre Alquimista', 'Bombardeio Eficiente', 'Pedra Filosofal'],
    quadros: ['Emulsões'] },
  { id: 'atleta', nome: 'Atleta', base: 'lutador', tab: 'Tabela 1-4: O Atleta',
    hab: ['Briga', 'Façanha Atlética', 'Arremesso Atlético', 'Poder de Lutador', 'Poderio Muscular', 'Casca Grossa', 'Mais Alto e Mais Rápido', 'Disciplina Atlética', 'Corpo Ideal'] },
  { id: 'burgues', nome: 'Burguês', base: 'nobre', tab: 'Tabela 1-5: O Burguês',
    hab: ['Meios de Produção', 'Orgulho', 'Poder Monetário', 'Desmoralizar', 'Poder de Nobre', 'Negociante Nato', 'Suborno', 'Ostentação', 'Novo Rico', 'Magnata'] },
  { id: 'duelista', nome: 'Duelista', base: 'bucaneiro', tab: 'Tabela 1-6: O Duelista',
    hab: ['Duelo', 'Insolência', 'Escola de Duelo', 'Poder de Bucaneiro', 'Esquiva Sagaz', 'Truques de Capa', 'Técnica Avançada', 'Duelista Lendário'] },
  { id: 'ermitao', nome: 'Ermitão', base: 'druida', tab: 'Tabela 1-7: O Ermitão',
    hab: ['Devoto Fiel', 'Empatia Selvagem', 'Magias', 'Poder de Druida', 'Sítio Sagrado', 'Vínculo com a Terra', 'Temperado pelo Clima', 'Eixo de Pedras'],
    quadros: ['O Sítio Sagrado'] },
  { id: 'inovador', nome: 'Inovador', base: 'guerreiro', tab: 'Tabela 1-8: O Inovador',
    hab: ['Do Bom e do Melhor', 'Sequência Especial', 'Bombardeio Sequencial', 'Poder de Guerreiro', 'Acrobacia Defensiva', 'Domínio Excêntrico', 'Técnica Revolucionária', 'Estilo Único'] },
  { id: 'machado-de-pedra', nome: 'Machado de Pedra', base: 'barbaro', tab: 'Tabela 1-9: O Machado de Pedra', ancora: 'Quando um bárbaro do machado de pedra deixa',
    hab: ['Fúria', 'Grunhidos', 'Machado de Pedra', 'Tanga de Peles', 'Fúria Primitiva', 'Poder de Bárbaro', 'Instinto Selvagem', 'Resiliência Primal', 'Fúria Rústica'] },
  { id: 'magimarcialista', nome: 'Magimarcialista', base: 'bardo', tab: 'Tabela 1-10: O Magimarcialista',
    hab: ['Cadência Magimarcial', 'Magias', 'Magificação', 'Bravado Magimarcial', 'Poder de Bardo', 'Dança Defensiva', 'Arte Sublime', 'Crescendo Vitorioso'] },
  { id: 'necromante', nome: 'Necromante', base: 'arcanista', tab: 'Tabela 1-11: O Necromante', atributoChave: 'Inteligência',
    hab: ['Caminho do Necromante', 'Falar com Mortos', 'Magias', 'Animar Cadáver', 'Poder de Arcanista', 'Necrologia', 'Distorção Necrótica', 'Necropotência', 'Domínio Sobre a Morte'],
    quadros: ['Além da Vida e da Morte'], poderes: ['Ritual do Lich'] },
  { id: 'santo', nome: 'Santo', base: 'paladino', tab: 'Tabela 1-12: O Santo',
    hab: ['Abençoado', 'Código do Herói', 'Ladainha de Combate', 'Poder de Paladino', 'Santo Curandeiro', 'Vaso do Espírito', 'Mártir', 'Pira Santa', 'Vingador Santificado'] },
  { id: 'seteiro', nome: 'Seteiro', base: 'cacador', tab: 'Tabela 1-13: O Seteiro',
    hab: ['Caminho do Atirador', 'Marca da Presa', 'Tiro de Supressão', 'Poder de Caçador', 'Evasão', 'Disparo Constritor', 'Rajada de Flechas', 'Evasão Aprimorada', 'Sentinela', 'Mestre do Disparo'] },
  { id: 'usurpador', nome: 'Usurpador', base: 'clerigo', tab: 'Tabela 1-14: O Usurpador', atributoChave: 'Carisma',
    hab: ['Inimigo dos Deuses', 'Magias', 'Usurpar', 'Canalização Falsa', 'Poder de Clérigo', 'Discrição Divina', 'Poder Capturado', 'Roubo Divino'] },
  { id: 'vassalo', nome: 'Vassalo', base: 'cavaleiro', tab: 'Tabela 1-15: O Vassalo',
    hab: ['Código de Honra', 'Baluarte', 'Jovem Pajem', 'Suserano', 'Valete', 'Escudeiro Aprendiz', 'Guarda do Castelo', 'Vigilante de Estradas', 'Cavaleiro do Reino', 'Sargento do Reino', 'Capitão do Reino', 'Lorde', 'Barão', 'Visconde', 'Conde', 'Marquês', 'Duque', 'Arquiduque', 'Conselheiro Real', 'Rei Mercenário', 'Rei', 'Alto Rei', 'Imperador'],
    quadros: ['Vassalo em Campanha', 'O Treinamento de um Vassalo'] },
  { id: 'ventanista', nome: 'Ventanista', base: 'ladino', tab: 'Tabela 1-16: O Ventanista',
    hab: ['Charme', 'Truques do Ofício', 'Evasão', 'Poder de Ladino', 'Disfarce Elaborado', 'Esquiva Sobrenatural', 'Virar a Casaca', 'Olhos nas Costas', 'Evasão Aprimorada', 'Provocação Ousada', 'O Grande Golpe'] },
];
const marcador = { inventor: 'Inventor', lutador: 'Lutador', nobre: 'Nobre', bucaneiro: 'Bucaneiro', druida: 'Druida', guerreiro: 'Guerreiro', barbaro: 'Bárbaro', bardo: 'Bardo', arcanista: 'Arcanista', paladino: 'Paladino', cacador: 'Caçador', clerigo: 'Clérigo', cavaleiro: 'Cavaleiro', ladino: 'Ladino' };

const CAPTIONS = [/^Os alquimistas estão chegando, afinal$/, /^“James, o aventureiro está sem mana e não$/, /^temos essências!”$/, /^“Quem você chamou de cão$/, /^sem honra\?”$/,
  /^“Porta\. Sapato\. Verossimilhança\.”$/, /^“Diga alô ao meu amiguinho!”$/, /^Onde diabos essa corda tá amarrada\?$/, /^x[A-ZÁÉÍÓÚ]\S*x$/];

export function variantes() {
  const L = remendar(linhas('herois', 22, 45), [
    { pagina: 39, de: 'o fim desse turno. Rajada de', para: 'o fim desse turno.' },
    { pagina: 39, de: /^Flechas\. A partir do 10° nível/, para: (t) => 'Rajada de ' + t },
  ]);
  const { tabelas: TAB, idx } = tabelas(L);
  // O Ritual do Lich (p. 36) é quadro inteiro no meio de Domínio Sobre a Morte: fora da extração principal.
  for (let i = 0; i < L.length; i++) if (L[i].pagina === 36) idx.add(i);

  const entradas = [{ nome: 'Classes Variantes', modo: 'titulo' }, { nome: 'Magias Simuladas', modo: 'titulo' }];
  for (const v of V) {
    const ap = 'x' + marcador[v.base] + 'x';
    entradas.push({ nome: v.nome, modo: 'titulo', apos: ap, chave: v.id + ':desc' });
    if (v.ancora) entradas.push({ nome: v.id + ':desc2', inicio: v.ancora, apos: 'xGuerreirox', chave: v.id + ':desc2' });
    for (const n of ['Pontos de Vida', 'Pontos de Mana', 'Perícias', 'Proficiências']) entradas.push({ nome: n, modo: 'corrida', apos: v.ancora || ap, chave: v.id + ':' + n });
    for (const n of v.hab) entradas.push({ nome: n, modo: 'corrida', apos: ap, chave: v.id + ':h:' + n });
    for (const n of v.quadros || []) entradas.push({ nome: n, modo: 'titulo', apos: ap, chave: v.id + ':q:' + n });
    for (const n of v.poderes || []) entradas.push({ nome: n, modo: 'titulo', apos: 'Além da Vida e da Morte', chave: v.id + ':p:' + n });
  }
  const { res, faltas } = extrair(L, { entradas, paradas: ['Características de Classe', 'Habilidades de Classe'], ruido: CAPTIONS, ruidoIdx: idx });
  if (faltas.length) throw new Error('faltam: ' + faltas.join(', '));
  const R = {};
  res.forEach((r, i) => { R[entradas[i].chave || entradas[i].nome] = r; });
  const fix = (t) => t.replace(/(\d)°/g, '$1º');

  const classes = [];
  for (const v of V) {
    const b = base[v.base];
    const d = R[v.id + ':desc'];
    let ps = d.texto.split('\n\n');
    let epigrafe = null;
    if (ps[0].startsWith('“')) {
      const m = ps[0].match(/^(“[^”]+”)\s*(.*)$/s);
      epigrafe = m[1];
      ps[0] = m[2];
      ps = ps.filter(Boolean);
    }
    if (v.ancora) ps.push(...R[v.id + ':desc2'].texto.split('\n\n'));
    const pv = R[v.id + ':Pontos de Vida'].texto, pm = R[v.id + ':Pontos de Mana'].texto;
    const mPV = pv.match(/começa com (\d+) pontos de vida \+ Constituição e ganha (\d+) PV/);
    const mPM = pm.match(/^(\d+) PM por nível/);
    const habilidades = v.hab.map((n) => {
      const r = R[v.id + ':h:' + n];
      const e = entrada(r, { nome: n, comPre: false });
      e.texto = fix(e.texto);
      const cb = e.texto.match(/^(Como o \S+ básico|(?:No|A partir do) \d+º nível,? você recebe esta habilidade como o \S+ básico)/);
      if (cb) {
        const bid = idDe(n);
        if (b.habilidades.some((h) => h.id === bid)) e.comoBase = bid;
        else e.comoBase = '?';
      }
      return e;
    });
    const quadros = (v.quadros || []).map((n) => {
      const r = R[v.id + ':q:' + n];
      return { id: idDe(n), nome: n, pagina: r.pagina, texto: fix(listas(r.texto)) };
    });
    const poderes = (v.poderes || []).map((n) => entrada(R[v.id + ':p:' + n], { nome: n }));
    classes.push({
      id: v.id, nome: v.nome, fonte: 'herois', pagina: d.pagina, varianteDe: v.base,
      epigrafe, descricao: ps.join('\n\n'),
      atributoChave: v.atributoChave || b.atributoChave,
      pvInicial: mPV ? +mPV[1] : b.pvInicial, pvNivel: mPV ? +mPV[2] : b.pvNivel, pmNivel: mPM ? +mPM[1] : b.pmNivel,
      pvTexto: pv, pmTexto: pm,
      periciasTexto: R[v.id + ':Perícias'].texto, proficienciasTexto: R[v.id + ':Proficiências'].texto,
      tabela: TAB[v.tab].map((x) => ({ nivel: x.nivel, habilidades: fix(x.habilidades) })),
      habilidades, poderes, quadros,
    });
  }
  return { classes, R, L, TAB };
}

if (process.argv[1] && process.argv[1].endsWith('g-variantes.mjs')) {
  const { classes, R } = variantes();
  for (const c of classes) {
    console.log('\n######## ' + c.nome + ' (p. ' + c.pagina + ') base ' + c.varianteDe + ' | ' + c.atributoChave + ' | ' + c.pvInicial + '/' + c.pvNivel + '/' + c.pmNivel);
    console.log('EPI ' + c.epigrafe);
    console.log('DESC ' + c.descricao);
    console.log('PV ' + c.pvTexto + ' | PM ' + c.pmTexto);
    console.log('PER ' + c.periciasTexto + ' | PROF ' + c.proficienciasTexto);
    for (const h of c.habilidades) console.log('-- ' + h.nome + ' (p. ' + h.pagina + ')' + (h.comoBase ? ' [base ' + h.comoBase + ']' : '') + (h.magico ? ' [M]' : '') + '\n' + h.texto);
    for (const q of c.quadros) console.log('== QUADRO ' + q.nome + ' (p. ' + q.pagina + ')\n' + q.texto);
    for (const p of c.poderes) console.log('== PODER ' + p.nome + ' (p. ' + p.pagina + ') pre: ' + p.preRequisito + '\n' + p.texto);
  }
  console.log('\n== Classes Variantes\n' + R['Classes Variantes'].texto + '\n== Magias Simuladas\n' + R['Magias Simuladas'].texto);
}
