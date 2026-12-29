// Confere os dados: os .texto.json de dados/fonte e os js/dados/mec-*.js.
// Uso: node ferramentas/validar.mjs [dominio]   (sem argumento, confere todos)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const so = process.argv[2];
const erros = [], avisos = [];
// 'guia': Guia de Deuses Menores, lido do documento do usuário (livro que se liga no Início)
// 'db': Dragão Brasil, texto do Tormenta Collab Wiki (Samurai)
const FONTES = new Set(['lb', 'herois', 'deuses', 'ameacas', 'atlas', 'cdr', 'skyfall', 'guia', 'db']);
const PERICIAS = new Set('acrobacia adestramento atletismo atuacao cavalgar conhecimento cura diplomacia enganacao fortitude furtividade guerra iniciativa intimidacao intuicao investigacao jogatina ladinagem luta misticismo nobreza oficio percepcao pilotagem pontaria reflexos religiao sobrevivencia vontade'.split(' '));
const ATRS = new Set(['for', 'des', 'con', 'int', 'sab', 'car', 'chave']);
const EFEITOS = new Set('atr pericia treino pv1 pvNivel pvNivelSeguinte pvAtr pvAtrNivel pm pmNivel pmMeioNivel pmAtr defesa defesaAtrAlternativo defesaAtrLimitado defesaAtrPesada desloc deslocBase deslocTipo semReducaoArmadura ataque danoCorpo danoTodos resist resistContra rd imunidade atrPericia atrPericiaMax somaAtrPericia magia magiasExtras cdMagias cdHabilidades custoMagias sentido tamanho tipoCriatura vestidos carga proficiencia idioma armaNatural nota limitePMAtr cargaAtr meioEspacoQuarto armaCond saqueRapido acuidade arremessoPotente escudoBonus semReducaoArmaduraPesada criticoCorpo danoAtrLimitado solidez equipamentoPadrao magiasForaLista cdMagiaFortalecida'.split(' '));
const ESCOLHAS = new Set('atributos pericias pericia poder magia opcao oficio arma armadura proficiencia proficiencias itemLivre idiomas versatil origemExtra'.split(' '));
const periciaOk = (p) => typeof p === 'string' && PERICIAS.has(p.split(':')[0]);

// textos
const textos = {};
const refsPoder = []; // poderes citados por id dentro de uma divindade (deuses menores do Guia)
let mapaOpath = null;
const dir = path.join(RAIZ, 'dados', 'fonte');
for (const arq of fs.readdirSync(dir).filter((f) => f.endsWith('.texto.json'))) {
  if (so && !arq.startsWith(so)) continue;
  let j;
  try { j = JSON.parse(fs.readFileSync(path.join(dir, arq), 'utf8')); } catch (e) { erros.push(`${arq}: JSON inválido (${e.message})`); continue; }
  for (const [col, lista] of Object.entries(j)) {
    if (col.startsWith('_') || col === 'regrasMapaOpath') continue;
    if (col === 'mapaOpath') { mapaOpath = { arq, m: lista }; continue; }
    if (!Array.isArray(lista)) { avisos.push(`${arq}: ${col} não é lista (ignorado na conferência)`); continue; }
    textos[col] = textos[col] || new Map();
    for (const r of lista) {
      const onde = `${arq} ${col}/${r && r.id}`;
      if (!r || typeof r.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)) { erros.push(`${onde}: id ausente ou fora do padrão kebab-case`); continue; }
      if (!r.nome) erros.push(`${onde}: sem nome`);
      if (!FONTES.has(r.fonte) && col !== 'poderesClasse') erros.push(`${onde}: fonte "${r.fonte}" inválida`);
      if (r.pagina != null && typeof r.pagina !== 'number') erros.push(`${onde}: pagina precisa ser número`);
      const chave = col === 'poderesClasse' ? r.classe + '/' + r.id : r.id;
      if (textos[col].has(chave)) erros.push(`${onde}: id repetido na coleção (também em ${textos[col].get(chave)})`);
      textos[col].set(chave, arq);
      if (typeof r.texto === 'string' && /Pré-requisitos?:/.test(r.texto) && 'preRequisito' in r) avisos.push(`${onde}: o texto ainda contém "Pré-requisito"`);
      for (const sub of ['habilidades', 'poderes']) if (Array.isArray(r[sub])) {
        const vistos = new Set();
        for (const h of r[sub]) { if (typeof h === 'string') { if (vistos.has(h)) erros.push(`${onde}: ${sub} repetido (${h})`); vistos.add(h); refsPoder.push({ onde, id: h }); continue; } if (!h.id || vistos.has(h.id)) erros.push(`${onde}: ${sub} com id ausente/repetido (${h.id})`); vistos.add(h.id); if (!h.texto) avisos.push(`${onde}: ${sub}/${h.id} sem texto`); }
      }
    }
  }
}

// poderes citados por id e o mapa de Opath (deusas do Skyfall × deuses de Arton, regra da mesa)
for (const r of refsPoder) if (!(textos.poderes && textos.poderes.has(r.id))) erros.push(`${r.onde}: poder "${r.id}" não existe na coleção poderes`);
if (mapaOpath) {
  const deusas = textos.deusas || new Map(), divs = textos.divindades || new Map(), vistos = new Map();
  for (const [dz, m] of Object.entries(mapaOpath.m)) {
    if (!deusas.has(dz)) erros.push(`${mapaOpath.arq} mapaOpath/${dz}: deusa do Skyfall desconhecida`);
    for (const g of [...(m.deuses || []), ...(m.menores || [])]) {
      if (!divs.has(g)) erros.push(`${mapaOpath.arq} mapaOpath/${dz}: deus "${g}" não existe`);
      if (vistos.has(g)) erros.push(`${mapaOpath.arq} mapaOpath/${dz}: "${g}" já está sob ${vistos.get(g)}`);
      vistos.set(g, dz);
    }
  }
  if (!so) for (const g of divs.keys()) if (!vistos.has(g)) erros.push(`${mapaOpath.arq} mapaOpath: deus "${g}" fora do mapa`);
}

// mecânica
globalThis.window = undefined;
require(path.join(RAIZ, 'js/dados/mec-base.js'));
for (const arq of fs.readdirSync(path.join(RAIZ, 'js/dados')).filter((f) => /^mec-.+\.js$/.test(f) && f !== 'mec-base.js')) {
  if (so && !arq.includes(so)) continue;
  try { require(path.join(RAIZ, 'js/dados', arq)); } catch (e) { erros.push(`${arq}: não carrega (${e.message})`); }
}
const M = globalThis.T20.mec;
const E = { racas: {}, classes: {} };
function confEfeitos(onde, lista, n = 10) {
  if (typeof lista === 'function') { try { lista = lista(n, {}); } catch (e) { erros.push(`${onde}: função de efeitos falhou (${e.message})`); return; } }
  if (!lista) return;
  if (!Array.isArray(lista)) { erros.push(`${onde}: efeitos precisa ser lista`); return; }
  for (const e of lista) {
    if (!e || !EFEITOS.has(e.t)) { erros.push(`${onde}: efeito desconhecido ${JSON.stringify(e)}`); continue; }
    if (['pericia', 'treino', 'atrPericia', 'atrPericiaMax', 'somaAtrPericia'].includes(e.t) && !periciaOk(e.p)) erros.push(`${onde}: perícia inválida ${e.p}`);
    if (['atr', 'pvAtr', 'pvAtrNivel', 'pmAtr', 'atrPericia', 'atrPericiaMax', 'somaAtrPericia', 'defesaAtrAlternativo', 'defesaAtrLimitado', 'defesaAtrPesada'].includes(e.t) && !ATRS.has(e.a)) erros.push(`${onde}: atributo inválido ${e.a}`);
  }
}
function confEscolhas(onde, lista, n = 10) {
  if (typeof lista === 'function') { try { lista = lista(n, {}); } catch (e) { erros.push(`${onde}: função de escolhas falhou (${e.message})`); return; } }
  if (!lista) return;
  for (const c of lista) {
    if (!c || !c.id || !ESCOLHAS.has(c.tipo)) erros.push(`${onde}: escolha inválida ${JSON.stringify(c)}`);
    if (c && c.lista) for (const p of c.lista) if (c.tipo.startsWith('pericia') && !periciaOk(p)) erros.push(`${onde}: perícia inválida na escolha ${p}`);
  }
}
function confRegistro(onde, r) {
  if (!r || typeof r !== 'object') return;
  confEfeitos(onde, r.efeitos); confEscolhas(onde, r.escolhas);
  if (r.habilidades) for (const [k, h] of Object.entries(r.habilidades)) { confEfeitos(`${onde}.${k}`, h.efeitos, h.desde || 10); confEscolhas(`${onde}.${k}`, h.escolhas, h.desde || 10); if (typeof h.resumo === 'function') { try { h.resumo(h.desde || 10, {}, 1); } catch (e) { erros.push(`${onde}.${k}: resumo falhou (${e.message})`); } } }
}
const ref = (col, id) => textos[col] && textos[col].has(id);
for (const [col, obj] of Object.entries(M)) {
  if (!obj || typeof obj !== 'object') continue;
  for (const [id, r] of Object.entries(obj)) {
    if (col === 'poderesClasse') { for (const [pid, p] of Object.entries(r || {})) confRegistro(`mec.poderesClasse.${id}.${pid}`, p); continue; }
    confRegistro(`mec.${col}.${id}`, r);
    if (['racas', 'classes', 'origens', 'poderes', 'divindades', 'distincoes'].includes(col) && Object.keys(textos).length && textos[col] && !ref(col, id)) avisos.push(`mec.${col}.${id}: sem texto correspondente em ${col}`);
  }
}
for (const a of avisos) console.log('aviso:', a);
for (const e of erros) console.log('ERRO:', e);
const cont = Object.entries(textos).map(([c, m]) => `${c} ${m.size}`).join(', ');
console.log(`\n${erros.length} erro(s), ${avisos.length} aviso(s). Textos: ${cont || 'nenhum'}. Mecânica: ${Object.entries(M).map(([c, o]) => `${c} ${Object.keys(o || {}).length}`).join(', ')}`);
process.exit(erros.length ? 1 : 0);
