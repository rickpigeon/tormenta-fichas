import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { console }; ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/dados/mec-base.js', 'js/dados/mec-racas.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const M = ctx.T20.mec;
const txt = JSON.parse(fs.readFileSync('dados/fonte/racas.texto.json', 'utf8'));
const norm = (s) => s.replace(/[–−]/g, '-').replace(/\s+/g, ' ').toLowerCase();
const nums = (s) => (norm(s).match(/[+-]?\d+(?:d\d+)?(?:,\d)?m?|x\d/g) || []);
const out = [];
const cmp = (onde, resumo, texto) => {
  if (!resumo) return;
  const r = typeof resumo === 'function' ? resumo(6) : resumo;
  const t = norm(texto);
  const falta = nums(r.replace(/\(\+\d+\)/g, '')).filter((n) => !t.includes(n.replace(/^\+/, '+')) && !t.includes(n.replace(/^[+]/, '')));
  if (falta.length) out.push(`${onde}: [${falta.join(' ')}] ${r}`);
};
for (const r of txt.racas) {
  const m = M.racas[r.id]; if (!m) continue;
  for (const h of r.habilidades) cmp(`${r.id}.${h.id}`, m.habilidades?.[h.id]?.resumo, h.texto);
}
for (const p of txt.poderes) cmp(`poder ${p.id}`, M.poderes[p.id]?.resumo, p.texto);
console.log(out.join('\n') || 'sem divergências numéricas');
