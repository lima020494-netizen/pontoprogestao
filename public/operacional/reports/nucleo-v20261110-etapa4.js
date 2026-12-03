/* Etapa 4: composição única dos documentos, sem duplicar apuração ou dados. */
(function (namespace) {
  'use strict';
  function criar(dependencias={}) {
    const S={...dependencias};
    Object.assign(S,namespace.obter('reports.documentos').criar(S));
    Object.assign(S,namespace.obter('reports.folha').criar(S));
    if(namespace.tem('reports.fiscal'))Object.assign(S,namespace.obter('reports.fiscal').criar(S));
    if(namespace.tem('reports.exportacoes'))Object.assign(S,namespace.obter('reports.exportacoes').criar(S));
    Object.assign(S,namespace.obter('portal.colaborador').criar(S));
    if(namespace.tem('reports.analiticos'))Object.assign(S,namespace.obter('reports.analiticos').criar(S));
    Object.assign(S,dependencias.aliases||{});
    return S;
  }
  namespace.definir('reports.nucleo',Object.freeze({criar}));
})(window.PontoProOperacional);
