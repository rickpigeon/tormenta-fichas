// Regera o bloco de ícones de js/app.js a partir dos ícones Kubai Line (licença MIT).
//
//   node ferramentas/icones.mjs <pasta do repositório kubai-icons>
//
// Usa o desenho de cada ícone em icons-line/<nome>.json e o lineMarkup de packages/core
// (variante line-duo). Os ícones do tema gótico (g_*) são desenho próprio deste app, no mesmo
// formato, em ferramentas/icones-goticos/ (fonte: gotico.mjs, feito com o kit Kubai Line). Escreve dois mapas entre os marcadores // <ícones> e // </ícones>:
//   IC        traço 2, ao lado de texto normal (o CSS sobe para 2,25 ao lado de texto médio: mesma
//             geometria, só as larguras mudam);
//   IC_FORTE  traço 2,5, com a geometria própria desse traço, ao lado de negrito (passo atual na
//             navegação e título do passo).
// A cor clara vira as classes cl-s / cl-f (css/estilo.css). Os ids das máscaras saem como __K__,
// que ic() troca por um id único a cada cópia.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = process.argv[2];
if (!raiz || !fs.existsSync(path.join(raiz, 'icons-line'))) {
  console.error('uso: node ferramentas/icones.mjs <pasta do repositório kubai-icons>');
  process.exit(1);
}
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(AQUI, '..', 'js', 'app.js');
const GOTICOS = path.join(AQUI, 'icones-goticos');
const { lineMarkup } = await import(pathToFileURL(path.join(raiz, 'packages', 'core', 'src', 'line.js')).href);

// nome no app → ícone Kubai
const ICONES = {
  check: 'check', alerta: 'triangle-alert', info: 'info', dado: 'dice', baixar: 'download', abrir: 'folder-open',
  salvar: 'save', novo: 'file-plus', mais: 'plus', menos: 'minus', x: 'x', direita: 'arrow-right', esquerda: 'arrow-left',
  busca: 'search', pergunta: 'circle-help', pdf: 'file-down', livro: 'book-open',
  // passos
  castelo: 'castle', pessoas: 'users', escudo: 'shield-half', mapa: 'map', vela: 'candle', alvo: 'target', raio: 'zap',
  mochila: 'backpack', varinha: 'wand', machado: 'axe', pena: 'feather', pergaminho: 'scroll', placa: 'signpost',
  // tema
  lua: 'moon', sol: 'sun',
  // tema gótico: desenho próprio, um por passo (ferramentas/icones-goticos)
  g_portal: 'gotico/portal', g_d20: 'gotico/d20', g_brasao: 'gotico/brasao', g_elmo: 'gotico/elmo', g_carta: 'gotico/carta',
  g_calice: 'gotico/calice', g_lanterna: 'gotico/lanterna', g_chave: 'gotico/chave-mestra', g_chama: 'gotico/chama',
  g_bau: 'gotico/bau', g_grimorio: 'gotico/grimorio', g_espada: 'gotico/espada', g_ampulheta: 'gotico/ampulheta', g_coroa: 'gotico/coroa',
};
// os que aparecem ao lado de negrito: os ícones dos passos
const FORTES = ['castelo', 'dado', 'pessoas', 'escudo', 'mapa', 'vela', 'placa', 'alvo', 'raio', 'mochila', 'varinha', 'machado', 'pena', 'pergaminho',
  'g_portal', 'g_d20', 'g_brasao', 'g_elmo', 'g_carta', 'g_calice', 'g_lanterna', 'g_chave', 'g_chama', 'g_bau', 'g_grimorio', 'g_espada', 'g_ampulheta', 'g_coroa'];

const CLARO = '@CLARO@';
function marcacao(slug, s) {
  const arq = slug.startsWith('gotico/') ? path.join(GOTICOS, slug.slice(7) + '.json') : path.join(raiz, 'icons-line', slug + '.json');
  const def = JSON.parse(fs.readFileSync(arq, 'utf8'));
  let m = lineMarkup(def, { s, variant: 'line-duo', colors: { dark: 'currentColor', light: CLARO, fill: 'none' } });
  m = m.replace(/ pathLength="1"/g, '');
  // como o lineStill do pacote: sem as marcas de animação (<g data-l>) e sem as partes que só
  // aparecem no hover; ficam só os <g mask>
  const pilha = [];
  let oculto = 0;
  m = m.replace(/<g( [^>]*)?>|<\/g>|<[^>]+>/g, (t, a) => {
    if (t === '</g>') { const p = pilha.pop(); if (p === 'h') oculto--; return p === 'k' && !oculto ? t : ''; }
    if (t.startsWith('<g') && (t[2] === ' ' || t[2] === '>')) {
      if (/opacity="0"/.test(a || '')) { pilha.push('h'); oculto++; return ''; }
      const k = /mask=/.test(a || '');
      pilha.push(k ? 'k' : 'd');
      return k && !oculto ? t : '';
    }
    return oculto ? '' : t;
  });
  // máscara que ficou vazia (a camada que cortava só existe no hover): sai com o <g> dela
  for (const [, id] of [...m.matchAll(/<mask id="([^"]+)" [^>]*><rect [^>]*\/><\/mask>/g)]) {
    m = m.replace(new RegExp(`<mask id="${id}" [^>]*><rect [^>]*\\/><\\/mask>`), '');
    const abre = `<g mask="url(#${id})">`;
    const i = m.indexOf(abre);
    if (i < 0) continue;
    let k = i + abre.length, n = 1;
    while (n) {
      const a = m.indexOf('<g', k), f = m.indexOf('</g>', k);
      if (a >= 0 && a < f) { n++; k = a + 2; } else { n--; k = f + 4; }
    }
    m = m.slice(0, i) + m.slice(i + abre.length, k - 4) + m.slice(k);
  }
  m = m.replace('<defs></defs>', '');
  // ponta e junção redondas vêm do CSS (svg.ic)
  m = m.replace(/ stroke-linecap="round" stroke-linejoin="round"/g, '');
  m = m.replace(/fill="@CLARO@" stroke="@CLARO@"/g, 'class="cl-f cl-s"').replace(/stroke="@CLARO@"/g, 'class="cl-s"').replace(/fill="@CLARO@"/g, 'class="cl-f"');
  if (m.includes(CLARO)) throw new Error(`cor clara sem classe em ${slug}`);
  if (s === 2 && /stroke-width="(?!2"|4\.5"|5\.5")/.test(m)) throw new Error(`${slug}: largura fora de 2 / 4,5 / 5,5, que o CSS do traço 2,25 não cobre`);
  return m;
}

const linha = (nome, slug, s) => `    ${/^[a-z]\w*$/.test(nome) ? nome : `'${nome}'`}: '${marcacao(slug, s)}', // ${slug}`;
const bloco = [
  '  // <ícones> Gerado por ferramentas/icones.mjs; não edite à mão.',
  '  // Ícones Kubai Line (variante line-duo): cor escura = currentColor, clara = --ic-claro (css/estilo.css).',
  '  // Kubai Icons (c) 2026 Kubai087 e colaboradores, licença MIT: assets/LICENSE-kubai-icons.txt.',
  '  // g_*: ícones do tema gótico, desenho próprio deste app (ferramentas/icones-goticos).',
  '  const IC = {',
  ...Object.entries(ICONES).map(([nome, slug]) => linha(nome, slug, 2)),
  '  };',
  '  const IC_FORTE = {',
  ...FORTES.map((nome) => linha(nome, ICONES[nome], 2.5)),
  '  };',
  '  // </ícones>',
].join('\n');

let src = fs.readFileSync(APP, 'utf8');
const ini = src.indexOf('  // <ícones>'), fim = src.indexOf('  // </ícones>');
if (ini < 0 || fim < 0) { console.error('marcadores // <ícones> e // </ícones> não encontrados em js/app.js'); process.exit(1); }
src = src.slice(0, ini) + bloco + src.slice(fim + '  // </ícones>'.length);
fs.writeFileSync(APP, src);
console.log(`js/app.js: ${Object.keys(ICONES).length} ícones no traço 2, ${FORTES.length} no 2,5`);
