// Confere nomes do Skyfall que repetem nomes de T20 (índice da skill tormenta).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ind = fs.readFileSync(path.join(os.homedir(), '.claude/skills/tormenta/references/indice.tsv'), 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const T = new Map();
for (const [nome, tipo, fonte] of ind) { const k = norm(nome); if (!T.has(k)) T.set(k, []); T.get(k).push(`${tipo} ${fonte}`); }
const TIPOS = /raca|classe|distincao|poder|habilidade|arma|material|deus|magia|item|origem|condicao/;
const ver = (grupo, nome) => { const hits = (T.get(norm(nome)) || []).filter((x) => TIPOS.test(x)); if (hits.length) console.log(`${grupo}: ${nome} -> ${hits.join('; ')}`); };
for (const l of j.legados) { ver('legado', l.nome); l.habilidades.forEach((h) => ver('dom ' + l.id, h.nome)); l.poderes.forEach((p) => ver('poder-legado ' + l.id, p.nome)); }
for (const m of j.maldicoes) { ver('maldicao', m.nome); m.habilidades.forEach((h) => ver('hab-maldicao ' + m.id, h.nome)); m.poderes.forEach((p) => ver('poder-maldicao ' + m.id, p.nome)); }
for (const t of j.trilhas) { ver('trilha', t.nome); ver('hab-trilha', t.habilidade.nome); t.poderes.forEach((p) => ver('poder-trilha ' + t.id, p.nome)); t.avancado.poderes.forEach((p) => ver('avancado ' + t.id, p.nome)); }
j.linhagensFeiticeiro.forEach((l) => ver('linhagem', l.nome));
j.deusas.forEach((d) => ver('deusa', d.nome));
j.poderes.forEach((p) => ver('concedido', p.nome));
j.armas.forEach((a) => ver('arma', a.nome));
j.materiais.forEach((a) => ver('material', a.nome));
j.aposentadoria.forEach((a) => ver('aposentadoria', a.nome));
// repetições internas
const vistos = new Map();
const marca = (g, id) => { if (vistos.has(id)) console.log(`INTERNO: ${id} em ${vistos.get(id)} e ${g}`); else vistos.set(id, g); };
j.legados.forEach((l) => l.poderes.forEach((p) => marca('legado ' + l.id, p.id)));
j.maldicoes.forEach((m) => m.poderes.forEach((p) => marca('maldicao ' + m.id, p.id)));
j.poderes.forEach((p) => marca('concedido', p.id));
