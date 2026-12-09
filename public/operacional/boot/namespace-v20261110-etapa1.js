/* Etapa 1: registro local síncrono; não inicia conta, rede, timers ou armazenamento. */
(function (global) {
  'use strict';
  if (global.PontoProOperacional) return;

  const modulos = Object.create(null);
  const namespace = {
    versao: '2026-11-10.etapa1',
    corVisual(nome) {
      const defaults = {"fog": "#F9FCFF", "mist": "#D8E6F0", "cloud": "#A8C1D1", "blue": "#4A7C9C", "kiosk": "#103048", "paper": "#FFFFFF", "ink": "#263746", "regular": "#16A34A", "falta": "#DC2626", "esquecimento": "#EA580C", "abono": "#4F46E5", "dsr": "#7C3AED", "atraso": "#CA8A04", "ferias": "#0D9488", "neutro": "#71717A"};
      const color = typeof global.getComputedStyle === 'function' && global.document ? global.getComputedStyle(global.document.documentElement).getPropertyValue('--'+(nome in defaults && ['fog','mist','cloud','blue','kiosk','paper','ink'].includes(nome)?'harbor-':'status-')+nome).trim() : '';
      const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : defaults[nome] || defaults.ink;
      return [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
    },

    definir(nome, implementacao) {
      if (!nome || modulos[nome]) throw new Error('Módulo operacional duplicado ou inválido: ' + nome);
      modulos[nome] = implementacao;
      return implementacao;
    },
    obter(nome) {
      if (!modulos[nome]) throw new Error('Módulo operacional não carregado: ' + nome);
      return modulos[nome];
    },
    tem(nome) {
      return Boolean(modulos[nome]);
    },
  };

  Object.defineProperty(global, 'PontoProOperacional', { value: namespace });
})(window);
