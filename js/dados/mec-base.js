/* Ajudantes compartilhados pelos arquivos js/dados/mec-*.js (carregado antes deles). */
(function (raiz) {
  const T = (raiz.T20 = raiz.T20 || {});
  T.mec = T.mec || {};
  const passos = (n, desde, cada) => Math.max(0, Math.floor((n - desde) / cada));
  T.mecBase = {
    passos,
    poderDe: (nome) => ({ desde: 2, poder: true, resumo: `Um poder de ${nome} por nível, a partir do 2º` }),
    per: (p, v) => ({ t: 'pericia', p, v }),
    TERRENOS: ['aquático', 'ártico', 'colina', 'deserto', 'floresta', 'montanha', 'pântano', 'planície', 'subterrâneo', 'urbano'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
