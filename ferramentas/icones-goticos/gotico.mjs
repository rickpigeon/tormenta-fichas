// Ícones góticos do Tormenta Fichas: desenho próprio, feito com o kit do estilo linear Kubai (Kubai Icons License).
// gotico: ícones próprios do tema gótico do Tormenta Fichas, um por passo do criador, desenhados
// com o kit do estilo linear (kit.mjs, parts.mjs) pelas regras do GUIDE.md. Nenhum é cópia de
// ícone do catálogo: cada um foi desenhado aqui a partir de formas simples.
import { n, P, S, D, shell, line, solid } from '../parts.mjs';

const R2 = Math.SQRT1_2;
// Meio do arco de um canto arredondado (raio c no traço central, ângulo interno ang em graus),
// medido do vértice para dentro, pela bissetriz: onde termina uma linha que chega ao canto.
const dmOf = (c, ang) => c / Math.sin((ang * Math.PI) / 360) - c;

export default {
  // Início: janela ogival com caixilho em cruz.
  portal: {
    anchor: 'base',
    label: 'Portal ogival', key: 'portrait',
    ends: 'out',
    plan: 'Primário: o arco ogival (dois arcos de raio igual ao vão, que se encontram na ponta) sobre as paredes. Detalhe: o caixilho em cruz (montante até a ponta, travessa na linha de nascença). No preenchido, o montante corta só da travessa para baixo: a ponta do arco fica inteira, sem lasca. A cruz atravessa a janela inteira, por isso o detalhe pesa 40%.',
    weights: { [P]: 0.6, [D]: 0.4 },
    draw(g) {
      const { h } = g, l = 4 + h, r = 20 - h, yb = 22 - h, span = r - l, R = span, ya = 2 + h;
      const ys = ya + Math.sqrt(R * R - (span / 2) ** 2), c = 2.5 - h;
      return [
        shell(`M${n(l)} ${n(ys)}A${n(R)} ${n(R)} 0 0 1 12 ${n(ya)}A${n(R)} ${n(R)} 0 0 1 ${n(r)} ${n(ys)}V${n(yb - c)}A${n(c)} ${n(c)} 0 0 1 ${n(r - c)} ${n(yb)}H${n(l + c)}A${n(c)} ${n(c)} 0 0 1 ${n(l)} ${n(yb - c)}Z`, { n: 'arco', role: P }),
        line(g.seg(12, ya, 12, yb), { n: 'montante', role: D, on: 'arco', only: 'outline' }),
        line(g.seg(12, 15, 12, yb), { n: 'montante', role: D, on: 'arco', only: 'fill' }),
        line(g.seg(l, 15, r, 15), { n: 'travessa', role: D, on: 'arco' })
      ];
    },
    // a luz entra: o caixilho se desenha de novo, primeiro o montante, depois a travessa
    fx: { t: 'draw', on: ['montante', 'travessa'] }
  },

  // Atributos: dado de vinte faces (hexágono, face da frente e três arestas).
  d20: {
    label: 'Dado de 20 faces', key: 'circle',
    plan: 'Primário: o contorno hexagonal do dado. Detalhe: a face da frente (triângulo no centro) e as três arestas que a ligam aos vértices de cima, de baixo à esquerda e de baixo à direita. Simétrico em 120°, para girar sem salto. No preenchido ficam só o hexágono e a face vazada: as arestas cortadas deixariam lascas nos vértices.',
    weights: { [P]: 0.6, [D]: 0.4 },
    allow: { keyline: 'hexágono em pé: a largura é 0,87 da altura (18 por 20,7)' },
    draw(g) {
      const { h } = g, Rc = (9 - h) / Math.cos(Math.PI / 6), ch = 1.2, rt = 6, ct = 0.8;
      const at = (r, a) => [12 + r * Math.cos((a * Math.PI) / 180), 12 + r * Math.sin((a * Math.PI) / 180)];
      const hexa = [-90, -30, 30, 90, 150, 210].map((a) => at(Rc, a));
      const tri = [-90, 30, 150].map((a) => at(rt, a));
      const r0 = rt - dmOf(ct, 60), r1 = Rc - dmOf(ch, 120);
      const arestas = [-90, 30, 150].map((a) => { const [x0, y0] = at(r0, a), [x1, y1] = at(r1, a); return g.seg(x0, y0, x1, y1); }).join('');
      return [
        shell(g.polygon(hexa, ch), { n: 'dado', role: P }),
        shell(g.polygon(tri, ct), { n: 'face', role: D, on: 'dado' }),
        line(arestas, { n: 'arestas', role: D, on: 'dado', only: 'outline' })
      ];
    },
    // rolar: o dado gira um terço de volta e para na mesma face
    fx: { t: 'rotate', on: 'all', deg: 120, dip: 0.05 }
  },

  // Raça: brasão da linhagem (escudo de topo reto com uma asna).
  brasao: {
    label: 'Brasão', key: 'portrait',
    ends: 'out',
    plan: 'Primário: o escudo (topo reto, laterais retas até o meio, curvas que se fecham numa ponta embaixo). Detalhe: a asna (um V invertido) que atravessa o campo de lado a lado; no preenchido ela divide o escudo, como uma faixa heráldica, mas para um traço antes da borda (um corte oblíquo deixaria lascas).',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g) {
      const { h } = g, l = 4 + h, r = 20 - h, t = 2 + h, c = 1.5 - h > 0.25 ? 1.5 - h : 0.25, yv = 12, tip = 22 - h;
      return [
        shell(`M${n(l + c)} ${n(t)}H${n(r - c)}A${n(c)} ${n(c)} 0 0 1 ${n(r)} ${n(t + c)}V${yv}C${n(r)} 16.4 16.6 19.6 12 ${n(tip)}C7.4 19.6 ${n(l)} 16.4 ${n(l)} ${yv}V${n(t + c)}A${n(c)} ${n(c)} 0 0 1 ${n(l + c)} ${n(t)}Z`, { n: 'escudo', role: P }),
        line(g.pl([[l, yv], [12, 7], [r, yv]]), { n: 'asna', role: D, on: 'escudo', ends: 'in' })
      ];
    },
    // pintar o brasão: a asna é traçada de uma borda à outra
    fx: { t: 'draw', on: ['asna'] }
  },

  // Classe: elmo fechado de cavaleiro, com a fresta em T.
  elmo: {
    anchor: 'base',
    label: 'Elmo', key: 'portrait',
    plan: 'Primário: o elmo (topo reto com os cantos chanfrados, laterais retas, queixo que se estreita). Detalhe: a fresta em T (a fenda dos olhos e a do respiro). Fica na base, como uma peça pousada.',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g) {
      const { h } = g, l = 4 + h, r = 20 - h, t = 2 + h, yb = 22 - h;
      const pts = [[l, 7.5], [8.5, t], [15.5, t], [r, 7.5], [r, 17.5], [16.5, yb], [7.5, yb], [l, 17.5]];
      return [
        shell(g.polygon(pts, [2.5, 2, 2, 2.5, 2, 1.5, 1.5, 2]), { n: 'elmo', role: P }),
        line(g.seg(5.5 + 3 * h, 10, 18.5 - 3 * h, 10) + g.seg(12, 10, 12, 17), { n: 'fresta', role: D, on: 'elmo', ends: 'in' })
      ];
    },
    // vestir o elmo: sobe e assenta
    fx: { t: 'keys', on: 'all', y: [-1.4, 0.3], ms: 320 }
  },

  // Origem: carta de tarô com uma estrela de quatro pontas.
  carta: {
    label: 'Carta de tarô', key: 'portrait', fit: 'y',
    plan: 'Primário: a carta (retângulo em pé, cantos arredondados). Detalhe: a estrela de quatro pontas no centro, mais alta que larga, como o brilho de uma carta virada.',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) {
      const { h } = g, kx = 2.75 - (h - 1) * 1.8, ky = 5.25 - (h - 1) * 0.5, w = 1.25;
      const pts = [[12, 12 - ky], [12 + w, 12 - w], [12 + kx, 12], [12 + w, 12 + w], [12, 12 + ky], [12 - w, 12 + w], [12 - kx, 12], [12 - w, 12 - w]];
      return [
        shell(g.box(5, 2, 14, 20, 3), { n: 'carta', role: P }),
        shell(g.polygon(pts, [0.9, 0, 0.9, 0, 0.9, 0, 0.9, 0]), { n: 'estrela', role: D, on: 'carta' })
      ];
    },
    allow: { keyline: 'a carta é mais estreita que o retrato (14 de largura), como uma carta de baralho' },
    // tirar a carta: sobe do baralho e se inclina
    fx: { t: 'keys', on: 'all', o: [12, 22], y: [-1.2, 0.2], r: [-5, 1], ms: 380 }
  },

  // Devoção: cálice.
  calice: {
    anchor: 'base',
    label: 'Cálice', key: 'portrait', fit: 'y',
    light: [], // um objeto só (GUIDE.md §4.2)
    plan: 'Primário: a taça (borda reta em cima, fundo curvo). Secundário: a haste e o pé (trapézio baixo). A haste vai do fundo da taça ao topo do pé.',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const { h } = g, l = 5 + h, r = 19 - h, t = 2 + h, c = 1, fy = 11, py = 18, yb = 22 - h;
      return [
        shell(`M${n(l + c)} ${n(t)}H${n(r - c)}A${c} ${c} 0 0 1 ${n(r)} ${n(t + c)}C${n(r)} 7.6 16.4 ${fy} 12 ${fy}C7.6 ${fy} ${n(l)} 7.6 ${n(l)} ${n(t + c)}A${c} ${c} 0 0 1 ${n(l + c)} ${n(t)}Z`, { n: 'taca', role: P }),
        line(g.seg(12, fy, 12, py), { n: 'haste', role: S }),
        shell(g.polygon([[10, py], [14, py], [17 - h, yb], [7 + h, yb]], [0.75, 0.75, 1, 1]), { n: 'pe', role: S })
      ];
    },
    allow: { keyline: 'a taça tem 14 de largura: o cálice é mais estreito que o retrato' },
    // erguer o cálice: inclina sobre o pé e volta
    fx: { t: 'keys', on: 'all', o: [12, 22], y: [-1, 0.2], r: [-7, 1], ms: 380 }
  },

  // Trilha: lanterna pendurada, com a chama acesa dentro.
  lanterna: {
    label: 'Lanterna', key: 'portrait', fit: 'y',
    plan: 'Primário: o corpo da lanterna (teto em trapézio e caixa). Secundário: a alça em arco sobre o teto. Detalhe: a chama (sólida: pequena demais para contorno), que no preenchido vira a janela acesa.',
    weights: { [P]: 0.72, [S]: 0.12, [D]: 0.16 },
    draw(g) {
      const { h } = g, l = 6 + h, r = 18 - h, t = 5 + h, yb = 21 - h, ra = 2, fy = 15.3, fr = 2.2 - Math.max(h - 1, 0) * 1.2, ft = 10.8 + Math.max(h - 1, 0) * 1.2;
      const b = Math.acos(fr / (fy - ft)), Pt = (a) => `${n(12 + fr * Math.cos(a))} ${n(fy + fr * Math.sin(a))}`;
      return [
        line(`M${12 - ra} ${n(t)}A${ra} ${ra} 0 0 1 ${12 + ra} ${n(t)}`, { n: 'alca', role: S }),
        shell(g.polygon([[9, t], [15, t], [r, 8.5], [r, yb], [l, yb], [l, 8.5]], [0.75, 0.75, 1, 2, 2, 1]), { n: 'corpo', role: P }),
        solid(`M12 ${n(ft)}L${Pt(-Math.PI / 2 - b)}A${n(fr)} ${n(fr)} 0 1 0 ${Pt(-Math.PI / 2 + b)}Z`, { n: 'chama', role: D, on: 'corpo' })
      ];
    },
    allow: { keyline: 'a lanterna tem 12 de largura, mais estreita que o retrato' },
    // balança pendurada pela alça
    fx: { t: 'wiggle', on: 'all', o: [12, 3], deg: 7, hz: 2.2 }
  },

  // Perícias: chave mestra em pé.
  'chave-mestra': {
    label: 'Chave mestra', key: 'portrait', fit: 'y',
    light: [], // um objeto só (GUIDE.md §4.2)
    plan: 'Primário: a haste com o palhetão em ⊐ embaixo, a parte que abre. Secundário: o anel da cabeça. Sem colar: anel, haste e travessa juntos leriam como o símbolo ♀.',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const { h } = g, x = 11, cy = 6, R = 4, yb = 22 - h, bt = 16, bx = 16, c = 1;
      return [
        shell(g.ring(x, cy, R), { n: 'anel', role: S }),
        line(g.seg(x, cy + R - h, x, yb) + `M${x} ${bt}H${bx - c}A${c} ${c} 0 0 1 ${bx} ${bt + c}V${n(yb - c)}A${c} ${c} 0 0 1 ${bx - c} ${n(yb)}H${x}`, { n: 'haste', role: P })
      ];
    },
    // entra na fechadura e volta
    fx: { t: 'keys', on: 'all', y: [1.2, 0], ms: 360 }
  },

  // Poderes: chama com a língua de dentro.
  chama: {
    anchor: 'base',
    label: 'Chama', key: 'portrait', fit: 'y',
    plan: 'Primário: a chama (gota com a ponta inclinada para a direita). Detalhe: a chama de dentro, uma gota menor perto da base, clara no bicolor.',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g) {
      const { h } = g, l = 5 + h, r = 19 - h, yb = 22 - h, tip = 2 + h * 1.2, cy = 15.6, R = 2.6, ri = R - h, ty = 11.4;
      const b = Math.acos(ri / (cy - ty)), Pt = (a) => `${n(12 + ri * Math.cos(a))} ${n(cy + ri * Math.sin(a))}`;
      return [
        shell(`M12.6 ${n(tip)}C13.8 5.6 ${n(r)} 9 ${n(r)} 14.6C${n(r)} 18.8 15.9 ${n(yb)} 12 ${n(yb)}C8.1 ${n(yb)} ${n(l)} 18.8 ${n(l)} 14.6C${n(l)} 10.4 9.6 7.6 12.6 ${n(tip)}Z`, { n: 'chama', role: P }),
        shell(`M12 ${ty}L${Pt(-Math.PI / 2 - b)}A${n(ri)} ${n(ri)} 0 1 0 ${Pt(-Math.PI / 2 + b)}Z`, { n: 'dentro', role: D, on: 'chama' })
      ];
    },
    allow: { keyline: 'a chama tem 14 de largura, mais estreita que o retrato' },
    // tremula sobre a base
    fx: { t: 'wiggle', on: 'all', o: [12, 21], deg: 5, hz: 3 }
  },

  // Equipamento: baú de tampa abaulada, com o fecho sobre a junta.
  bau: {
    anchor: 'base',
    label: 'Baú', key: 'landscape',
    ends: 'out',
    plan: 'Primário: o baú (corpo reto e tampa em meia elipse, um contorno só). Secundário: o fecho, que cobre a junta. Detalhe: a junta entre a tampa e o corpo; no preenchido ela separa a tampa do corpo.',
    weights: { [P]: 0.7, [S]: 0.18, [D]: 0.12 },
    draw(g) {
      const { h } = g, l = 2 + h, r = 22 - h, yb = 20 - h, ys = 9, yj = 11, c = 2.5 - h, ry = 5 - h, rx = 10 - h;
      return [
        shell(`M${n(l)} ${n(yb - c)}V${ys}A${n(rx)} ${n(ry)} 0 0 1 ${n(r)} ${ys}V${n(yb - c)}A${n(c)} ${n(c)} 0 0 1 ${n(r - c)} ${n(yb)}H${n(l + c)}A${n(c)} ${n(c)} 0 0 1 ${n(l)} ${n(yb - c)}Z`, { n: 'bau', role: P }),
        line(g.seg(l, yj, r, yj), { n: 'junta', role: D, on: 'bau' }),
        shell(g.box(10, 9, 4, 6, 1.25), { n: 'fecho', role: S, on: 'bau', occ: true })
      ];
    },
    // o fecho abre: desce um pouco e volta
    fx: { t: 'keys', on: ['fecho'], y: [0.9, 0], ms: 300 }
  },

  // Magias: grimório fechado com um losango na capa.
  grimorio: {
    label: 'Grimório', key: 'square',
    plan: 'Primário: a capa (retângulo em pé, cantos da lombada mais fechados). Detalhe: a lombada (linha perto da borda esquerda) e o losango no meio da capa.',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g) {
      const { h } = g, ky = 4.5 - (h - 1) * 1.2, kx = 2.5 - Math.max(h - 1, 0) * 3, cx = 14 + Math.max(h - 1, 0) * 0.8;
      return [
        shell(g.box(3, 2, 18, 20, [1.5, 3, 3, 1.5]), { n: 'capa', role: P }),
        line(g.seg(8, 2 + h, 8, 22 - h), { n: 'lombada', role: D, on: 'capa', ends: 'out' }),
        shell(g.polygon([[cx, 12 - ky], [cx + kx, 12], [cx, 12 + ky], [cx - kx, 12]], 0.8), { n: 'gema', role: D, on: 'capa' })
      ];
    },
    allow: { keyline: 'o livro é mais alto que largo: 18 de largura, 20 de altura' },
    // o sinal na capa se traça como um encanto
    fx: { t: 'draw', on: ['gema'] }
  },

  // Ataques: espada em diagonal, ponta para cima à direita.
  espada: {
    label: 'Espada', key: 'live',
    light: [], // um objeto só (GUIDE.md §4.2)
    plan: 'Primário: a lâmina (contorno com ponta). Secundário: a guarda, o punho e o pomo (sólido, pequeno demais para contorno). A lâmina nasce na guarda.',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const { h } = g, wc = 2.85 - h, ub = -2.5, us = 9.2, ut = 14 - h * 0.6, ou = 0;
      const T = (u, v) => [12 + (u + ou + v) * R2, 12 + (v - u - ou) * R2];
      const lam = [T(ub, -wc), T(us, -wc), T(ut, 0), T(us, wc), T(ub, wc)];
      const seg = (a, b) => { const [x0, y0] = T(...a), [x1, y1] = T(...b); return g.seg(x0, y0, x1, y1); };
      const [px, py] = T(-11.3, 0);
      return [
        shell(g.polygon(lam, [0, 0.6, 0.9, 0.6, 0]), { n: 'lamina', role: P }),
        line(seg([ub, -5.75], [ub, 5.75]), { n: 'guarda', role: S }),
        line(seg([ub, 0], [-10.1, 0]), { n: 'punho', role: S }),
        solid(g.dot(px, py, 1.2), { n: 'pomo', role: S })
      ];
    },
    // um golpe: a espada corta para baixo e volta à guarda
    fx: { t: 'keys', on: 'all', o: [7, 17], r: [-9, 2], ms: 360 }
  },

  // Toques (nome, idade, personalidade): ampulheta, com a areia embaixo.
  ampulheta: {
    label: 'Ampulheta', key: 'portrait', fit: 'y',
    plan: 'Primário: o vidro (dois bulbos que se estreitam no meio, com o gargalo aberto). Secundário: as duas tábuas, em cima e embaixo, mais largas que o vidro. Detalhe: o monte de areia no fundo (sólido, encostado no fundo; só no contorno: no preenchido o vidro já é cheio). As tábuas cobrem as bordas de cima e de baixo do vidro, por isso pesam quase metade.',
    weights: { [P]: 0.5, [S]: 0.44, [D]: 0.06 },
    draw(g) {
      const { h } = g, yt = 3, yb = 21, gx = 1.5 + Math.max(h - 1, 0) * 0.4, ba = 1.75, by = yb - h;
      return [
        shell(g.polygon([[7, yt], [17, yt], [12 + gx, 12], [17, yb], [7, yb], [12 - gx, 12]], 0), { n: 'vidro', role: P }),
        line(g.seg(5, yt, 19, yt) + g.seg(5, yb, 19, yb), { n: 'tabuas', role: S }),
        solid(`M12 15.4L${n(12 + ba)} ${n(by)}H${n(12 - ba)}Z`, { n: 'areia', role: D, only: 'outline' })
      ];
    },
    allow: { keyline: 'a ampulheta tem 14 de largura nas tábuas, mais estreita que o retrato' },
    // a areia cai do gargalo e assenta no fundo
    fx: { t: 'keys', on: ['areia'], y: [-2.6, 0.2], ms: 420 }
  },

  // Ficha: coroa de três pontas com esferas, e a faixa.
  coroa: {
    anchor: 'base',
    label: 'Coroa', key: 'square',
    plan: 'Primário: a coroa (três pontas, a do meio mais alta). Secundário: as três esferas sobre as pontas (sólidas, pequenas demais para contorno, encostadas nas pontas). Detalhe: a faixa que atravessa a coroa de lado a lado (por isso pesa um quinto).',
    weights: { [P]: 0.62, [S]: 0.18, [D]: 0.2 },
    draw(g) {
      const { h } = g, l = 3 + h, r = 21 - h, yb = 21 - h, ty = 9, tc = 7.5, vy = 12.5, k = 1.1, rd = g.dr * k, up = rd * 0.9 + 0.4 - Math.max(1 - h, 0) * 1.2;
      return [
        shell(g.polygon([[l, ty], [7.5, vy], [12, tc], [16.5, vy], [r, ty], [r, yb], [l, yb]], [1, 0, 1, 0, 1, 2, 2]), { n: 'coroa', role: P }),
        solid(g.dot(l, ty - up, k) + g.dot(12, tc - up, k) + g.dot(r, ty - up, k), { n: 'esferas', role: S }),
        line(g.seg(l, 16, r, 16), { n: 'faixa', role: D, on: 'coroa', ends: 'in' })
      ];
    },
    allow: { keyline: 'as esferas sobre as pontas passam do topo do quadrado' },
    // coroar: a coroa sobe e assenta
    fx: { t: 'keys', on: 'all', y: [-1.5, 0.3], ms: 300 }
  }
};
