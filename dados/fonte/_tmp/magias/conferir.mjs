// Confere se cada linha do texto bruto das páginas de magias aparece em alguma magia gerada (acha legendas, quadros, perdas).
import fs from 'node:fs';
const { paginas } = await import('file:///C:/Users/Ricardo/.claude/skills/tormenta/scripts/livros.mjs');
const { magias } = JSON.parse(fs.readFileSync('dados/fonte/magias.texto.json', 'utf8'));
const limpar = (s) => s.replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/\u00ad/g, '').replace(/^•\s*/, '- ').replace(/\s+/g, ' ').trim();
const tudo = magias.map((m) => [m.nome, m.execucao, m.alcance, m.alvo, m.area, m.efeito, m.duracao, m.resistencia, m.descricao, ...m.aprimoramentos.map((a) => a.custo + ' ' + a.texto), ...(m.adendos || []).map((a) => a.texto)].join(' \n ')).join('\n').replace(/\s+/g, ' ');
const nomes = new Set(magias.map((m) => m.nome.toLowerCase()));
const faixas = { lb: [178, 211], herois: [252, 255], deuses: [60, 65], ameacas: [404, 405] };
for (const [l, [a, b]] of Object.entries(faixas)) for (const p of paginas(l).filter((p) => p.impressa >= a && p.impressa <= b)) {
  for (const bruta of p.texto.split('\n')) {
    const t = limpar(bruta);
    if (!t || nomes.has(t.toLowerCase())) continue;
    if (/^(arcana|divina|universal)\s*\d\s*\(/i.test(t)) continue;
    if (/^Execução:/.test(t)) continue;
    let core = t.replace(/-$/, '').replace(/^(\+\d+ PM|Truque)\s*(\([^)]*\))?\s*:\s*/, '');
    if (core.length < 4) continue;
    const pedacos = core.length > 50 ? [core.slice(0, 40), core.slice(-40)] : [core];
    if (pedacos.some((x) => !tudo.includes(x))) console.log(`${l} ${p.impressa}: ${t.slice(0, 150)}`);
  }
}
