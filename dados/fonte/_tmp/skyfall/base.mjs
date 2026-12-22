// Leitura do skyfall.md (HTML do usuário convertido) em blocos com página, seções e itens.
// Página: o marcador "p. N" do HTML é uma âncora de INÍCIO de página (<span class="pg" id="pag-N">,
// com borda no topo); o texto depois de "p. N" e antes de "p. N+1" é da página N. A capa (antes de "p. 2") é a p. 1.
import fs from 'node:fs';

export const idDe = (nome) => String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// negrito: espaço colado por dentro do ** sai para fora ("**Escambo. **Você" -> "**Escambo.** Você")
export function arrumaNegrito(s) {
  const partes = s.split('**');
  if (partes.length % 2 === 0) return s; // desbalanceado: deixa como está
  let out = '';
  for (let i = 0; i < partes.length; i++) {
    if (i % 2 === 0) { out += partes[i]; continue; }
    const m = partes[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2]) { out += m[1] + m[3]; continue; }
    out += m[1] + '**' + m[2] + '**' + m[3];
  }
  return out.replace(/\*\*\*\*/g, '').replace(/ {2,}/g, ' ').replace(/\*\* ([.,:;!?])/g, '**$1').trim();
}

export function lerBlocos(arq) {
  const linhas = fs.readFileSync(arq, 'utf8').replace(/\r/g, '').split('\n');
  let pagina = 1;
  const blocos = [];
  for (const bruta of linhas) {
    const l = bruta.trim();
    if (!l) continue;
    const mp = l.match(/^p\. (\d+)$/);
    if (mp) { pagina = +mp[1]; continue; }
    const mh = l.match(/^(#{1,4}) (.*)$/);
    if (mh) { blocos.push({ k: 'h', nivel: mh[1].length, texto: mh[2].trim(), pagina }); continue; }
    if (l.startsWith('|')) { blocos.push({ k: 'tr', celulas: l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()), pagina }); continue; }
    if (l.startsWith('- ')) { blocos.push({ k: 'li', texto: arrumaNegrito(l.slice(2).trim()), pagina }); continue; }
    if (l === '”.' && blocos.length) { blocos[blocos.length - 1].texto += '”.'; continue; } // "símbolo “Efeito mágico\n”."
    blocos.push({ k: 'p', texto: arrumaNegrito(l), pagina });
  }
  return blocos;
}

// árvore de seções pelos títulos
export function arvore(blocos) {
  const raiz = { nivel: 0, titulo: '', pagina: 1, blocos: [], filhos: [] };
  const pilha = [raiz];
  for (const b of blocos) {
    if (b.k === 'h') {
      while (pilha[pilha.length - 1].nivel >= b.nivel) pilha.pop();
      const no = { nivel: b.nivel, titulo: b.texto, pagina: b.pagina, blocos: [], filhos: [] };
      pilha[pilha.length - 1].filhos.push(no);
      pilha.push(no);
    } else pilha[pilha.length - 1].blocos.push(b);
  }
  return raiz;
}

export function achar(no, ...titulos) {
  let atual = no;
  for (const t of titulos) {
    const prox = (function busca(n) {
      for (const f of n.filhos) { if (f.titulo === t) return f; const r = busca(f); if (r) return r; }
      return null;
    })(atual);
    if (!prox) throw new Error('seção não achada: ' + titulos.join(' > '));
    atual = prox;
  }
  return atual;
}

// blocos -> texto (parágrafos \n\n, listas "- " em linhas seguidas, tabelas em Markdown)
export function textoDe(blocos) {
  const out = [];
  let grupo = null;
  const fecha = () => { if (grupo) { out.push(grupo.linhas.join('\n')); grupo = null; } };
  for (const b of blocos) {
    if (b.k === 'li') { if (!grupo || grupo.k !== 'li') { fecha(); grupo = { k: 'li', linhas: [] }; } grupo.linhas.push('- ' + b.texto); continue; }
    if (b.k === 'tr') {
      if (!grupo || grupo.k !== 'tr') { fecha(); grupo = { k: 'tr', linhas: [] }; }
      grupo.linhas.push('| ' + b.celulas.join(' | ') + ' |');
      if (grupo.linhas.length === 1) grupo.linhas.push('|' + b.celulas.map(() => '---').join('|') + '|');
      continue;
    }
    fecha();
    out.push(b.texto);
  }
  fecha();
  return out.join('\n\n');
}

// item com nome em negrito no começo do parágrafo: "**Nome.** texto", "**Nome**. texto", "**Nome:** texto", "**Nome!** texto"
export function lead(texto) {
  const m = texto.match(/^\*\*([^*]+?)\*\*\s*([.:])?\s*([\s\S]*)$/);
  if (!m) return null;
  let nome = m[1].trim();
  if (!m[2] && !/[.:!?]$/.test(nome)) return null; // negrito sem pontuação não abre item ("**Pontos de Catarse (PC)** são...")
  nome = nome.replace(/[.:]$/, '').trim();
  return { nome, resto: m[3].trim() };
}

// separa os blocos de uma seção em introdução + itens (cada item leva os blocos que vêm depois dele)
export function itens(blocos, { naoAbre = () => false } = {}) {
  const intro = [];
  const lista = [];
  for (const b of blocos) {
    const ld = b.k === 'p' ? lead(b.texto) : null;
    if (ld && !naoAbre(ld.nome)) { lista.push({ nome: ld.nome, pagina: b.pagina, blocos: ld.resto ? [{ ...b, texto: ld.resto }] : [] }); continue; }
    if (lista.length) lista[lista.length - 1].blocos.push(b); else intro.push(b);
  }
  return { intro, lista };
}

// limpeza do texto de um poder/habilidade: ícone "Efeito mágico", "++" solto, pré-requisito
export const RELATO = { maisMais: [], semPonto: [] };
export function limparPoder(nome, blocos) {
  let magico = false;
  let preRequisito = null;
  const bs = blocos.map((b) => {
    if (b.k !== 'p' && b.k !== 'li') return b;
    let t = b.texto;
    let mag = false;
    if (/\s*Efeito mágico\s*$/.test(t)) { t = t.replace(/\s*Efeito mágico\s*$/, ''); mag = true; magico = true; }
    if (/\s\+\+$/.test(t)) { t = t.replace(/\s*\+\+$/, ''); RELATO.maisMais.push(nome); }
    const mp = t.match(/\s*\*Pré-requisitos?\s*:?\s*\*\s*:?\s*([^*]+?)\s*$/i);
    if (mp) {
      preRequisito = mp[1].trim().replace(/\.$/, '');
      t = t.slice(0, mp.index).trim();
      if (!/[.!?:)]$/.test(t)) { t += '.'; RELATO.semPonto.push(nome); }
    }
    if (mag) t += ' **[mágico]**';
    return { ...b, texto: t };
  });
  return { texto: textoDe(bs), magico, preRequisito };
}

export function poder(item, extra = {}) {
  const { texto, magico, preRequisito } = limparPoder(item.nome, item.blocos);
  const r = { id: idDe(item.nome), nome: item.nome, pagina: item.pagina, texto, preRequisito, ...extra };
  if (magico) r.magico = true;
  return r;
}
