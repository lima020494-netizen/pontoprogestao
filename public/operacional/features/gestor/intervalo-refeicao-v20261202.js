/* Etapa 5 (Gestor): intervalo de refeição contratual do colaborador. Só informa relatórios
   gerenciais; não altera tiposDo (pré-assinalado Art. 71), jornada nem Banco de Horas. */
(function(ns){
'use strict';
const minutos=v=>{const n=Math.round(Number(v));return Number.isFinite(n)&&n>0&&n<=720?n:null;};
const hm=v=>{const m=/^(\d{1,2}):(\d{2})$/.exec(String(v||''));return m?Number(m[1])*60+Number(m[2]):null;};
const dif=(a,b)=>{const x=hm(a),y=hm(b);if(x==null||y==null)return 0;const d=y-x;return d>0?d:0;};
/* personalizado > horário pré-assinalado > padrão da empresa > 60 min */
function previstoMin(f,emp){
  const p=minutos(f&&f.intervalo_duracao_min);if(p)return p;
  const iv=f&&f.intervalo;if(iv&&iv.preAssinalado){const m=dif(iv.inicio,iv.fim);if(m)return m;}
  const e=emp||{};const m=dif(e.hSaiInt,e.hEntInt);return m||60;
}
function padraoEmpresa(emp){const e=emp||{};return dif(e.hSaiInt,e.hEntInt)||60;}
function formHTML(f,emp){
  const p=minutos(f&&f.intervalo_duracao_min),pad=padraoEmpresa(emp);
  return `<div style="margin-bottom:10px"><label for="f-int-modo">Intervalo de refeição</label><select id="f-int-modo" onchange="document.getElementById('f-int-min-box').classList.toggle('hidden',this.value!=='personalizado')"><option value="padrao" ${p?'':'selected'}>Padrão da empresa (${pad} min)</option><option value="personalizado" ${p?'selected':''}>Personalizado</option></select>
  <div id="f-int-min-box" class="${p?'':'hidden'}" style="margin-top:6px"><label for="f-int-min">Duração contratual (minutos)</label><input type="number" id="f-int-min" min="1" max="720" step="1" inputmode="numeric" value="${p||''}" placeholder="Ex.: 120"/></div>
  <small style="display:block;margin-top:4px;color:var(--muted)">Usado só nos Relatórios Analíticos e na Ficha 1-on-1. Não muda as batidas do Quiosque nem o Banco de Horas.</small></div>`;
}
/* Retorna {ok, valor|erro}; valor null = padrão da empresa. */
function lerForm(el){
  const modo=el('f-int-modo');if(!modo||modo.value!=='personalizado')return {ok:true,valor:null};
  const v=minutos(el('f-int-min')?.value);
  return v?{ok:true,valor:v}:{ok:false,erro:'Informe a duração personalizada do intervalo em minutos (1 a 720).'};
}
ns.definir('gestor.intervaloRefeicao',Object.freeze({previstoMin,padraoEmpresa,formHTML,lerForm}));
})(window.PontoProOperacional);
