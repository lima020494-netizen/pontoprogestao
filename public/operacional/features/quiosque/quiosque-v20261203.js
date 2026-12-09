/* Etapa 7: coordenação visual do Quiosque. A gravação fiscal, o NSR, a fila,
   a sincronização e o comprovante continuam no motor legado injetado pelo shell. */
(function(namespace){
'use strict';

function criar(S){
  const doc=S.document||globalThis.document;
  const agendar=S.setTimeout||globalThis.setTimeout;
  const cancelar=S.clearTimeout||globalThis.clearTimeout;
  let pinVis=[],pinTimers=[],limpaTimer=null;

  function renderPin(){
    const d=S.$('pin-display');d.innerHTML='';
    const pin=S.lerPin();
    for(let i=0;i<4;i++){
      const c=doc.createElement('div');c.className='pin-dot'+(pin[i]?' on':'');
      c.textContent=pin[i]?(pinVis[i]?pin[i]:'•'):'';d.appendChild(c);
    }
  }

  function pinAdd(n){
    const pin=S.lerPin();if(pin.length>=4)return;
    S.definirPin(pin+n);const idx=pin.length;pinVis[idx]=true;renderPin();
    // O dígito permanece visível por 1 segundo e depois volta a ser mascarado.
    pinTimers.push(agendar(()=>{pinVis[idx]=false;renderPin();},1000));
    if(S.lerPin().length===4)agendar(buscarFuncionario,250);
  }

  function pinBack(){
    S.definirPin(S.lerPin().slice(0,-1));pinVis.pop();renderPin();
    S.$('nome-func').textContent='';S.$('hist-dia').innerHTML='';
  }

  function pinLimpar(){
    S.definirPin('');pinVis=[];pinTimers.forEach(cancelar);pinTimers=[];cancelar(limpaTimer);
    renderPin();S.$('nome-func').textContent='';S.$('hist-dia').innerHTML='';
  }

  function agendarLimpeza(){cancelar(limpaTimer);limpaTimer=agendar(pinLimpar,5000);}

  function buscarFuncionario(){
    const pin=S.lerPin();
    if(pin==='9999'){
      S.$('nome-func').textContent='Migrando dados do aparelho…';
      S.migrarTudoSunmiParaSupabase(true).then(async m=>{
        S.$('nome-func').textContent=m||'Nada para migrar';S.toast(m||'Nada para migrar',6000);
        await S.carregarNuvem();S.atualizaStatus();
      });
      agendarLimpeza();return;
    }
    const f=S.funcPorPin(pin);
    if(!f){S.$('nome-func').innerHTML='<span style="color:var(--red)">PIN não encontrado</span>';agendarLimpeza();return;}
    S.$('nome-func').textContent='';mostrarHistoricoDia(f);agendarLimpeza();
  }

  function mostrarHistoricoDia(f){
    const d=S.jornadaAtualISO(f.pin),bs=S.batidasJornada(f.pin,d),ultima=bs[bs.length-1];
    S.$('hist-dia').innerHTML=`<section class="kiosk-day" aria-label="Marcações de hoje de ${S.esc(f.nome)}">
      <div class="kiosk-day-head"><strong class="kiosk-day-name">${S.esc(f.nome)}</strong><span class="kiosk-day-date">${S.brOf(d)}</span></div>
      <div class="kiosk-marks" role="list" aria-label="Horários registrados hoje">
        ${bs.length?bs.map(b=>`<time class="kiosk-mark" role="listitem" datetime="${S.esc(b.data)}T${S.esc(b.hora)}">${S.esc(b.hora)}</time>`).join(''):'<span class="muted">Nenhuma marcação hoje</span>'}
      </div>
      <div class="kiosk-day-actions">
        <button class="btn sm ghost" type="button" ${ultima?'':'disabled'} onclick="reimprimir('${ultima?ultima.nsr:''}')" aria-label="Imprimir o comprovante da última marcação"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-printer pp-icon" aria-hidden="true" focusable="false"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"></path><rect x="6" y="14" width="12" height="8" rx="1"></rect></svg> Imprimir</button>
        <button class="btn sm ghost" type="button" ${ultima?'':'disabled'} onclick="emailComprovante('${ultima?ultima.nsr:''}')" aria-label="Enviar por e-mail o comprovante da última marcação"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail pp-icon" aria-hidden="true" focusable="false"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg> E-mail</button>
      </div>
    </section>`;
  }

  function confirmacaoRapida(f,b){
    let o=S.$('ok-ponto');
    if(!o){o=doc.createElement('div');o.id='ok-ponto';o.setAttribute('role','alert');o.setAttribute('aria-live','assertive');doc.body.appendChild(o);}
    const h=+b.hora.slice(0,2),saud=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite',nome=String(f.nome||'').split(' ')[0];
    const tk=/sa[ií]da/i.test(b.tipo||'')?(/interv/i.test(b.tipo)?'int':'out'):(/interv/i.test(b.tipo||'')?'int':'in');
    o.innerHTML=`<div class="okp-card"><div class="okp-ico" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check pp-icon" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"></path></svg></div><div class="okp-saud">${saud}, ${S.esc(nome)}!</div>
      <div class="okp-hora">${S.esc(b.hora)}</div><span class="okp-badge okp-${tk}">${S.esc(b.tipo)} registrada</span><div class="okp-tipo">NSR ${S.esc(b.nsr)} · ${S.esc(S.brOf(b.data))}</div></div>`;
    o.classList.add('show');cancelar(o._t);
    o._t=agendar(()=>{o.classList.remove('show');pinLimpar();},2000);
  }

  return {renderPin,pinAdd,pinBack,pinLimpar,agendarLimpeza,buscarFuncionario,mostrarHistoricoDia,confirmacaoRapida};
}

namespace.definir('quiosque.terminal',Object.freeze({criar}));
})(window.PontoProOperacional);
