// Teste de fumaça: monta T20.dados em memória (sem gravar gerado.js) e exercita regras.js com o equipamento.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { RAIZ } from './lib.mjs';
const pasta = path.join(RAIZ, 'dados', 'fonte');
const gerado = {};
for (const arq of fs.readdirSync(pasta).filter((f) => f.endsWith('.texto.json')).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(pasta, arq), 'utf8'));
  for (const [c, v] of Object.entries(d)) { if (c.startsWith('_')) continue; if (Array.isArray(v)) gerado[c] = [...(gerado[c] || []), ...v]; else if (v && typeof v === 'object') gerado[c] = { ...(gerado[c] || {}), ...v }; }
}
const ctx = { console, T20: { gerado } }; ctx.globalThis = ctx; ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/(?:dados\/mec-[^"]+|dados\/montar\.js|regras\.js))"/g)].map((m) => m[1]);
for (const s of scripts) { if (s.endsWith('montar.js')) { for (const k of (process.env.ZERAR || '').split(',').filter(Boolean)) ctx.T20.mec[k] = {}; } const f = path.join(RAIZ, s); if (!fs.existsSync(f)) { console.log('falta', s); continue; } try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: s }); } catch (e) { console.log('erro em', s, e.message); } }
const D = ctx.T20.dados, R = ctx.T20.regras;
console.log('problemas de equipamento:', D.problemas.filter((p) => /item|melhoria|arma|material/i.test(p)));
console.log('kit:', D.kitInicial, 'dinheiro 6º:', R.dinheiroInicialDoNivel(6), 'precoMelhorias em T20.dados:', D.precoMelhorias);
console.log('espada-longa:', JSON.stringify(D.catalogo['espada-longa']).slice(0, 200));
console.log('adaga props:', D.catalogo.adaga.propriedades, '| katana:', D.catalogo.katana.propriedades, '| bandana catMelhoria:', D.catalogo.bandana.catMelhoria);
const show = (p) => { try { const x = R.montarPossuido(p, 0); console.log(p.ref, p.melhorias, '→', x.nome, '| mods', JSON.stringify(x.mods), '| def/pen', x.dados && x.dados.defesa, x.dados && x.dados.penalidade, '| efeitos', JSON.stringify(x.efeitosItem), '| eso', JSON.stringify(x.eso), '| notas', x.notas.length, '| valor', x.valorTexto); } catch (e) { console.log('ERRO', p.ref, e.message); } };
show({ ref: 'espada-longa', melhorias: ['certeira', 'pungente', 'cruel', 'atroz'] });
show({ ref: 'couraca', melhorias: ['mitral', 'ajustada'] });
show({ ref: 'armadura-completa', melhorias: ['delicada', 'selada'] });
show({ ref: 'varinha-arcana', melhorias: ['poderoso', 'canalizador'] });
show({ ref: 'luva-de-pelica', melhorias: ['aprimorado'] });
show({ ref: 'instrumentos-de-oficio', melhorias: ['aprimorado'], param: 'oficio:armeiro' });
show({ ref: 'arco-longo', melhorias: ['mira-telescopica'] });
const lst = R.melhoriasDoItem({ ref: 'brunea', melhorias: ['reforcada'] });
console.log('brunea+reforçada:', lst.filter((m) => m.motivo).map((m) => m.id + ': ' + m.motivo).join('; '));
console.log('opções p/ espada:', R.melhoriasDoItem({ ref: 'espada-longa', melhorias: [] }).map((m) => m.id + (m.motivo ? '(' + m.motivo + ')' : '')).join(' '));
console.log('--- materiais / novo regras');
const show2 = (p) => { try { const x = R.montarPossuido(p, 0); console.log(p.ref, JSON.stringify(p.melhorias), p.material || '', '→', x.nome, '| mods', JSON.stringify(x.mods), '| def/pen', x.dados && x.dados.defesa, x.dados && x.dados.penalidade, '| ef', JSON.stringify(x.efeitosItem), '| notas', JSON.stringify(x.notas), '|', x.valorTexto); } catch (e) { console.log('ERRO', p.ref, e.message); } };
show2({ ref: 'espada-longa', melhorias: ['material-especial'], material: 'adamante' });
show2({ ref: 'armadura-completa', melhorias: ['material-especial'], material: 'adamante' });
show2({ ref: 'couraca', melhorias: ['material-especial', 'ajustada'], material: 'mitral' });
show2({ ref: 'escudo-pesado', melhorias: ['material-especial'], material: 'gelo-eterno' });
show2({ ref: 'cimitarra', melhorias: ['material-especial'], material: 'espada-de-coral' });
show2({ ref: 'varinha-arcana', melhorias: ['material-especial'], material: 'materia-vermelha' });
show2({ ref: 'bandana', melhorias: ['aprimorado', 'macabro'] });
console.log('precoMelhorias via equipamento:', JSON.stringify(D.equipamento.precoMelhorias), '| kit', D.kitInicial, '| dinheiro 6º', R.dinheiroInicialDoNivel(6));
