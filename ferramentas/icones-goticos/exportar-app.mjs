// Converte os ícones de set/gotico.mjs para o formato de icons-line/<nome>.json (o mesmo de
// tools/line-import.mjs do repositório kubai-icons), que ferramentas/icones.mjs do app lê.
// Roda dentro de uma cópia de styles/line do kubai-icons (kit.mjs ao lado, gotico.mjs em set/,
// registrado em set/index.mjs); o autoteste do kit é node check.mjs --only <nomes>.
//   node exportar-app.mjs <esta pasta>
import fs from 'node:fs';
import path from 'node:path';
import * as kit from './kit.mjs';
import GOT from './set/gotico.mjs';

const out = path.resolve(process.argv[2] || 'saida');
fs.mkdirSync(out, { recursive: true });
const GEO = [1.5, 2, 2.5];
const FIELDS = ['d', 'k', 'key', 'part', 'on', 'gap', 'occ', 'cutD', 'cut', 'cap', 'ghost', 'tf', 'sc', 'vc', 'lit', 'clip', 'tint'];
const keep = (l) => { const o = {}; for (const k of FIELDS) if (l[k] !== undefined && l[k] !== false && l[k] !== null) o[k] = l[k]; return o; };
const numbered = (L) => L.map((l, i) => ({ ...l, key: l.n ?? String(i), part: l.part ?? `#${i}` }));
function snapshot(icon, s) {
  const o = numbered(kit.layersOf(icon, s, 'outline'));
  const f = numbered(kit.layersOf(icon, s, 'fill'));
  const extra = kit.layersOf(icon, s, 'fill').filter((l) => l.only === 'fill' && l.k === 'shell').map((l) => ({ ...l, key: l.n ?? 'x' }));
  const lit = kit.lightOf(icon, o), tinted = kit.tintOf(icon, [...o, ...extra]), clips = kit.litClips(o, lit, s, icon.fx);
  const areas = icon.area ? icon.area(kit.geo(s)).map((r) => ({ key: r.n, d: r.d })) : [];
  return {
    o: o.map((l) => keep({ ...l, lit: lit.has(l), clip: clips.get(l), tint: tinted.has(l) })),
    f: f.map(keep),
    x: extra.filter((l) => tinted.has(l)).map((l) => keep({ d: l.d, k: 'shell', key: l.key, tf: l.tf })),
    a: areas
  };
}
for (const [name, icon] of Object.entries(GOT)) {
  icon.name = name;
  const def = { name, zh: icon.label, key: icon.key, category: 'gotico', tags: [], fx: icon.fx ?? null, w: Object.fromEntries(GEO.map((s) => [String(s), snapshot(icon, s)])) };
  fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(def) + '\n');
}
console.log(`${Object.keys(GOT).length} ícones → ${out}`);
