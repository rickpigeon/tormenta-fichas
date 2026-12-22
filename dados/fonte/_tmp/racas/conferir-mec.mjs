import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { console }; ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/dados/mec-base.js', 'js/dados/mec-racas.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const M = ctx.T20.mec;
const txt = JSON.parse(fs.readFileSync('dados/fonte/racas.texto.json', 'utf8'));
const habsTxt = Object.fromEntries(txt.racas.map((r) => [r.id, new Set(r.habilidades.map((h) => h.id))]));
const probs = [];
for (const [id, r] of Object.entries(M.racas)) {
  if (!habsTxt[id]) { probs.push('raça sem texto: ' + id); continue; }
  for (const hid of Object.keys(r.habilidades || {})) if (!habsTxt[id].has(hid)) probs.push(`${id}: hab ${hid} não existe no texto`);
}
for (const r of txt.racas) if (!M.racas[r.id]) probs.push('raça sem mec: ' + r.id);
const podTxt = new Set(txt.poderes.map((p) => p.id));
for (const id of Object.keys(M.poderes)) if (!podTxt.has(id) && !id.includes(':')) probs.push('poder mec sem texto racas: ' + id);
// listas de poder escolhas
const chk = (lst, ond) => lst.forEach((p) => { if (!podTxt.has(p)) probs.push(`${ond}: poder ${p} inexistente`); });
const ev = (f, n, E) => (typeof f === 'function' ? f(n, E) : f || []);
for (const [id, r] of Object.entries(M.racas)) {
  for (const [hid, h] of Object.entries(r.habilidades || {})) {
    for (const e of ev(h.escolhas, 6, {})) if (e.lista && e.tipo === 'poder') chk(e.lista, id + '.' + hid);
  }
}
console.log(probs.length ? probs.join('\n') : 'ok: habs e listas batem');
// texto sem mec (só para relatório)
let semMec = 0;
for (const r of txt.racas) for (const h of r.habilidades) if (!(M.racas[r.id]?.habilidades || {})[h.id]) semMec++;
console.log('habilidades só texto:', semMec);
// cenários
const show = (id, E, n = 6) => {
  const r = M.racas[id]; const out = [...ev(r.efeitos, n, E)];
  for (const [hid, h] of Object.entries(r.habilidades || {})) { if (h.aplica && !h.aplica(n, E)) continue; out.push(...ev(h.efeitos, n, E)); }
  const escs = [...ev(r.escolhas, n, E)];
  for (const [hid, h] of Object.entries(r.habilidades || {})) escs.push(...ev(h.escolhas, n, E).map((e) => hid + ':' + e.id));
  console.log('\n==', id, JSON.stringify(E)); console.log(out.map((e) => JSON.stringify(e)).join('\n')); console.log('escolhas:', escs.map((e) => typeof e === 'string' ? e : 'raca:' + e.id).join(', '));
};
show('suraggel', { 'raca:heranca': 'Aggelus', 'raca:planar': 'Luz Sagrada / Sombras Profanas (padrão)' });
show('suraggel', { 'raca:heranca': 'Sulfure', 'raca:planar': 'Herança de Vitalia' }, 11);
show('suraggel', { 'raca:heranca': 'Sulfure', 'raca:planar': 'Herança de Werra', 'raca.heranca-de-werra:proficiencia': 'Duas armas exóticas' });
show('moreau', { 'raca.heranca:heranca': 'Raposa', 'raca.heranca-da-raposa:pericias': ['enganacao', 'investigacao'] });
show('golem-desperto', { 'raca.chassi:chassi': 'Mashin', 'raca.mashin:troca': 'Uma perícia e uma maravilha mecânica', 'raca.fonte-de-energia:fonte': 'Elemental', 'raca.fonte-de-energia:elemento': 'Fogo (fogo)' });
show('golem-desperto', { 'raca.chassi:chassi': 'Ferro', 'raca.tamanho:tamanho': 'Grande' });
show('lefou', { 'raca.deformidade:troca': 'Uma perícia +2 e um poder da Tormenta', 'raca.deformidade:pericias': ['intimidacao'] });
show('duende', { 'raca.natureza:natureza': 'Mineral', 'raca.tamanho:tamanho': 'Minúsculo', 'raca.tabu:pericia': 'Luta', 'raca.sonhos-malucos:aleatorio': 'Sim (+2 PM)' });
show('meio-elfo', {}, 6);
show('kallyanach', { 'raca:modo': '+2 em um atributo', 'raca.heranca-draconica:tipo': 'fogo' });
console.log(M.poderes['estirpe-arcana'].resumo(11), '|', M.poderes['sopro-de-dragao'].resumo(9));
