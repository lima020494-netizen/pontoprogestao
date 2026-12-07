/* Etapa 2: escala, feriados, previsão e leitura canônica da grade. */
(function (namespace) {
  'use strict';

  function criar(S) {
    const feriadoDe = iso => S.get('feriados', []).find(f => f.data === iso);
    function escalaDaSemana(iso, pin) {
      const all = Object.values(S.get('escalas', {}) || {}).filter(e => e && e.semanaInicio <= iso && (e.semanaFim || S.addDias(e.semanaInicio, 6)) >= iso)
        .sort((a, b) => b.semanaInicio.localeCompare(a.semanaInicio));
      if (pin) { const c = all.find(e => (e.folgas || []).some(x => x.pin === pin && x.dia === iso)); if (c) return c; }
      return all[0] || null;
    }
    function folgaEscala(pin, iso) {
      const e = S.escalaDaSemana(iso, pin); if (!e) return null;
      const f = (e.folgas || []).find(x => x.pin === pin && x.dia === iso);
      return f && f.tipo !== 'Trabalhado' ? f : null;
    }
    function horarioEscala(pin, iso) {
      const e = S.escalaDaSemana(iso, pin); if (!e) return null;
      const f = (e.folgas || []).find(x => x.pin === pin && x.dia === iso);
      return f && f.tipo === 'Trabalhado' ? (f.horarioEntrada || null) : null;
    }
    function previstoBaseDia(f, iso) {
      if (f.status === 'Desligado' && iso > f.dataDesligamento) return 0;
      if (iso < f.admissao) return 0;
      if (f.status === 'Férias' && iso >= f.feriasIni && iso <= f.feriasFim) return 0;
      if (f.status === 'Afastamento' && iso >= f.afastDe && iso <= f.afastAte) return 0;
      if (S.feriadoDe(iso)) return 0;
      const diaEscala = S.buscaNaEscala(f.pin, iso);
      if (diaEscala) return diaEscala.tipo === 'Trabalhado' ? S.cargaEscala(f.escala) : 0;
      const d = S.dow(iso);
      if (f.escala === '5x2' && (d === 0 || d === 6)) return 0;
      if (f.escala === '6x1' && d === 0) return 0;
      if (f.escala === '4x3' && (d === 0 || d === 6)) return 0;
      return S.cargaEscala(f.escala);
    }
    function previstoDia(f, iso) {
      const previsto = previstoBaseDia(f, iso);
      return previsto > 0 && S.dsrPresumidoDia(f.pin, iso) ? 0 : previsto;
    }
    const buscaNaEscala = (pin, data) => { const e = S.escalaDaSemana(data, pin); return e ? ((e.folgas || []).find(x => x.pin === pin && x.dia === data) || null) : null; };

    /* DSR móvel: somente sem nenhuma escala do próprio colaborador na semana
       segunda–domingo. A primeira ausência útil elegível é a única presumida;
       desfazer a semana impede que outra falta seja convertida automaticamente. */
    const inicioSemanaDsr = iso => S.addDias(iso, -((S.dow(iso) + 6) % 7));
    const chaveDsrSemana = (pin, inicio) => String(pin) + '|' + inicio;
    function hojeDsr() {
      if (typeof S.hojeISO === 'function') return S.hojeISO();
      if (typeof S.agora !== 'function') return '9999-12-31';
      const d = S.agora(); if (!d || isNaN(d.getTime())) return '9999-12-31';
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Belem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    }
    function temEscalaPropriaNaSemana(pin, inicio) {
      const fim = S.addDias(inicio, 6);
      return Object.values(S.get('escalas', {}) || {}).some(e => (e?.folgas || []).some(x => String(x.pin) === String(pin) && x.dia >= inicio && x.dia <= fim));
    }
    function dsrPresumidoSemana(pin, data) {
      const inicio = inicioSemanaDsr(data), chave = chaveDsrSemana(pin, inicio), registro = (S.get('dsr_presumidos', {}) || {})[chave];
      if (registro?.desfeito) return null;
      if (registro?.consolidado) {
        const fechadoAte = String((S.get('ponto_fechamento', {}) || {}).ate || '');
        const reaberto = registro.consolidadoAte && (!/^\d{4}-\d{2}-\d{2}$/.test(fechadoAte) || fechadoAte < registro.data);
        return { pin: String(pin), data: registro.data, semanaInicio: inicio, consolidado: !reaberto, origem: reaberto ? 'reabertura' : 'fechamento' };
      }
      if (temEscalaPropriaNaSemana(pin, inicio)) return null;
      const f = S.funcPorPin(pin); if (!f?.pin) return null;
      const domingo = S.addDias(inicio, 6), bsDomingo = S.batidasDia(pin, domingo);
      if (!bsDomingo.length && !(S.trabalhoApuradoDia(f, domingo, bsDomingo) > 0)) return null;
      const hoje = hojeDsr();
      for (let d = inicio; d < domingo; d = S.addDias(d, 1)) {
        if (d > hoje || S.previstoBaseDia(f, d) <= 0 || S.batidasDia(pin, d).length || S.ocorrenciaDia(pin, d)) continue;
        return { pin: String(pin), data: d, semanaInicio: inicio, consolidado: false, origem: 'automatico' };
      }
      return null;
    }
    function dsrPresumidoDia(pin, data) {
      const dsr = dsrPresumidoSemana(pin, data);
      return dsr?.data === data ? dsr : null;
    }
    function dsrPresumidosPeriodo(ini, fim) {
      const encontrados = new Map();
      (S.get('funcionarios', []) || []).forEach(f => {
        for (let d = ini; d <= fim; d = S.addDias(d, 1)) {
          const dsr = dsrPresumidoDia(f.pin, d); if (dsr) encontrados.set(chaveDsrSemana(f.pin, dsr.semanaInicio), { ...dsr, nome: f.nome || '' });
        }
      });
      return [...encontrados.values()];
    }

    // Only explicit, authorized compensation creates debt; legacy rest remains neutral.
    function compensacaoEscalaValida(it) {
      return it?.tipo === 'Folga Compensada' && it.compensacaoBanco === true &&
        String(it.motivo || '').trim().length >= 5 && String(it.autorizadoPor || '').trim() &&
        Number.isFinite(it.cargaNominal) && it.cargaNominal >= 0;
    }
    function compensacaoEscala(pin, data) {
      const it = S.buscaNaEscala(pin, data);
      return compensacaoEscalaValida(it) ? it : null;
    }
    function prepararCompensacaoEscala(f, data, motivo, gestor, anterior = {}) {
      motivo = String(motivo || '').trim();
      const autorizadoPor = String(gestor?.nome || '').trim();
      if (motivo.length < 5) return { erro: 'Justificativa obrigatória (mín. 5 caracteres).' };
      if (!autorizadoPor) return { erro: 'É necessário um gestor identificado para autorizar.' };
      const cargaNominal = anterior.compensacaoBanco === true && Number.isFinite(anterior.cargaNominal)
        ? anterior.cargaNominal : S.cargaEscala(f.escala);
      return { item: { pin: f.pin, dia: data, tipo: 'Folga Compensada', turno: 'F', horarioEntrada: '', horarioSaida: '',
        compensacaoBanco: true, cargaNominal, motivo, autorizadoPor, funcaoAutorizador: gestor.funcao || '',
        registradoEm: new Date().toISOString() } };
    }

    const TIPOS_ESC = ['Trabalhado', 'DSR', 'Folga Compensada']; // 'Folga Domingo' legado é exibido como Folga Compensada
    function lerCelulaEscala(v) {
      v = String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ').toUpperCase();
      if (!v || v === 'TRABALHADO') return { tipo: 'Trabalhado', horarioEntrada: '' };
      const m = v.match(/^(\d{1,2}):(\d{2})(?:\s*[-–às]+\s*(\d{1,2}):(\d{2}))?$/);
      if (m) return { tipo: 'Trabalhado', horarioEntrada: S.pad(m[1]) + ':' + m[2], horarioSaida: m[3] ? S.pad(m[3]) + ':' + m[4] : '' };
      const t = TIPOS_ESC.find(tipo => tipo.toUpperCase() === v) || { FOLGA: 'Folga Compensada', 'FOLGA COMPENSANDA': 'Folga Compensada', 'FOLGA COMPENSATORIA': 'Folga Compensada', 'FOLGA DE DOMINGO': 'Folga Compensada', 'FOLGA DOMINGO': 'Folga Compensada' }[v];
      return t ? { tipo: t, horarioEntrada: '' } : null;
    }

    return { feriadoDe, escalaDaSemana, folgaEscala, horarioEscala, previstoBaseDia, previstoDia, buscaNaEscala, inicioSemanaDsr, chaveDsrSemana, dsrPresumidoSemana, dsrPresumidoDia, dsrPresumidosPeriodo, compensacaoEscalaValida, compensacaoEscala, prepararCompensacaoEscala, TIPOS_ESC, lerCelulaEscala };
  }

  namespace.definir('domain.escala', Object.freeze({ criar }));
})(window.PontoProOperacional);
