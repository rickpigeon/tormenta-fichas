// Simula o montar.js em memória com todos os .texto.json e mec-*.js (não grava nada fora daqui).
const fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '../../../..');
const pasta = path.join(raiz, 'dados/fonte');
const gerado = {};
for (const arq of fs.readdirSync(pasta).filter((f) => f.endsWith('.texto.json')).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(pasta, arq), 'utf8'));
  for (const [col, val] of Object.entries(d)) {
    if (col.startsWith('_')) continue;
    if (Array.isArray(val)) { gerado[col] = (gerado[col] || []).concat(val); }
    else if (val && typeof val === 'object') { gerado[col] = Object.assign(gerado[col] || {}, val); }
    else gerado[col] = val;
  }
}
globalThis.window = undefined;
globalThis.T20 = { gerado };
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/dados\/[^"]+)"/g)].map((m) => m[1]).filter((s) => !/gerado\.js$/.test(s) && fs.existsSync(path.join(raiz, s)));
for (const s of scripts) {
  if (/montar\.js$/.test(s)) { const o = (globalThis.T20.mec || {}).origens || {}; for (const k of Object.keys(o)) if (o[k] && typeof o[k].efeitos === 'function') o[k] = { ...o[k], efeitos: [] }; } try { require(path.join(raiz, s)); } catch (e) { console.log('falhou', s, e.message); } }
const D = globalThis.T20.dados;
const meus = ['treinador', 'alquimista', 'atleta', 'burgues', 'duelista', 'ermitao', 'inovador', 'machado-de-pedra', 'magimarcialista', 'necromante', 'santo', 'seteiro', 'usurpador', 'vassalo', 'ventanista', 'frade'];
const re = new RegExp(meus.concat('clerigo/autoridade', 'heroi', 'poder de classe').join('|'));
console.log('problemas (filtrados):'); (D.problemas || []).filter((p) => re.test(p) || /classe/.test(p)).forEach((p) => console.log(' -', p));
for (const id of meus) {
  const c = D.classesPorId[id];
  if (!c) { console.log('SEM CLASSE', id); continue; }
  const daBase = c.poderesClasse.filter((p) => p.daBase).length;
  console.log(`${id}: atr ${c.atributo} pv ${c.pv1}/${c.pvNivel} pm ${c.pmNivel} fixas ${c.fixas} ou ${JSON.stringify(c.ou)} +${c.quantidade} lista ${c.lista.length} prof ${c.proficiencias} | hab ${c.habilidades.length} | poderes ${c.poderesClasse.length} (base ${daBase}) | magias ${c.magias ? c.magias.tipo + '/' + c.magias.atributo : '-'} | devoto ${c.devoto ? JSON.stringify(c.devoto).slice(0, 60) : '-'} | nota ${c.nota ? 'sim' : '-'}`);
  for (const h of c.habilidades) {
    const n = Math.max(h.desde, 10);
    const r = typeof h.resumo === 'function' ? h.resumo(n, {}, 3) : h.resumo;
    if (!r || /^Como o /.test(r)) console.log('   resumo genérico/vazio:', h.id, r);
  }
}
// níveis de exemplo
const ex = (id, hid, n, E) => { const h = D.classesPorId[id].habilidades.find((x) => x.id === hid); const v = (x) => (typeof x === 'function' ? x(n, E || {}, 3) : x); console.log(`${id}.${hid}@${n}: ${v(h.resumo)} | ef ${JSON.stringify(v(h.efeitos) || [])} | esc ${(v(h.escolhas) || []).length}`); };
ex('treinador', 'domar-criatura', 14); ex('treinador', 'melhor-amigo', 11, { 'classe.treino-especializado:treino': 'treino intensivo' });
ex('machado-de-pedra', 'resiliencia-primal', 17); ex('machado-de-pedra', 'tanga-de-peles', 11); ex('machado-de-pedra', 'furia', 6);
ex('duelista', 'esquiva-sagaz', 7); ex('atleta', 'casca-grossa', 7); ex('ventanista', 'evasao', 2);
ex('vassalo', 'marques', 13, { 'classe.lorde:caminho': 'governante' }); ex('vassalo', 'baluarte', 7);
ex('ermitao', 'temperado-pelo-clima', 11, { 'classe.sitio-sagrado:terreno3': 'floresta', 'classe.sitio-sagrado:terreno7': 'pântano', 'classe.sitio-sagrado:terreno11': 'floresta' });
ex('usurpador', 'discricao-divina', 15); ex('burgues', 'desmoralizar', 18); ex('santo', 'abencoado', 1);
const pc = D.classesPorId.clerigo.poderesClassePorId['autoridade-eclesiastica-deuses']; console.log('autoridade clérigo:', !!pc, pc && Object.keys(pc.porDivindade || {}));
console.log('santo virtude paciência:', !!D.classesPorId.santo.poderesClassePorId['virtude-paladinesca-paciencia']?.virtude);
