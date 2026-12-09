/* Etapa 6: Portal do Colaborador e link mensal. A apuração e o PDF oficial continuam
   no domínio/relatórios compartilhados; este módulo só coordena acesso e apresentação. */
(function(namespace){
'use strict';

function criar(S){
  const http=S.fetch||globalThis.fetch?.bind(globalThis);
  const nav=S.navigator||globalThis.navigator;
  const loc=S.location||globalThis.location;

  function pedirPinPortal(){
    S.abrirPinModal('Portal do Empregado','Seu PIN',pin=>{
      const f=S.funcPorPin(pin);if(!f)return 'PIN não encontrado.';
      S.fecharPinModal();portalEmpregado(f);return null;
    });
  }

  function portalEmpregado(f){
    const hoje=S.hojeISO(),ini=hoje.slice(0,8)+'01';
    S.abrirModal(`<div class="row"><h3>Portal do Empregado — ${S.esc(f.nome)}</h3>
      <button class="btn sm ghost right" onclick="fecharModal()"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x pp-icon" aria-hidden="true" focusable="false"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg> Fechar</button></div>
      <div class="card"><div class="grid g3">
        <div><label for="pe-ini">Início</label><input type="date" id="pe-ini" onchange="portalGerar('${f.pin}')" value="${ini}"/></div>
        <div><label for="pe-fim">Fim</label><input type="date" id="pe-fim" onchange="portalGerar('${f.pin}')" value="${hoje}"/></div>
        <div style="display:flex;align-items:flex-end;gap:8px">
          <button class="btn" onclick="portalGerar('${f.pin}')">Ver minha folha</button>
          ${S.portalSemPdf?'':`<button class="btn" onclick="baixarFolhaPortal('${f.pin}')"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text pp-icon" aria-hidden="true" focusable="false"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path><path d="M14 2v5a1 1 0 0 0 1 1h5"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg> Baixar PDF</button>
          <button class="btn gold" onclick="solicitarFolhaPorEmailPortal('${f.pin}')"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-link pp-icon" aria-hidden="true" focusable="false"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg> Compartilhar link seguro da folha</button>`}
        </div></div></div>
      <div id="pe-out"></div>`);
    portalGerar(f.pin);
  }

  function portalGerar(pin){
    const i=S.$('pe-ini').value,f=S.$('pe-fim').value;
    if(!i||!f||i>f){S.$('pe-out').innerHTML='<p class="alert err">Selecione um período válido.</p>';return;}
    S.$('pe-out').innerHTML=`<div class="exec-kpis folha-kpis"></div>`+S.htmlFolha(pin,i,f);
    S.kpisFolha(pin,i,f,S.$('pe-out').firstElementChild);
  }

  async function baixarFolhaPortal(pin){
    const f=S.funcPorPin(pin);if(!f)return S.toast('Funcionário não encontrado.',3000);
    const ini=S.$('pe-ini').value,fim=S.$('pe-fim').value;if(!ini||!fim)return S.toast('Selecione o período.',3000);
    const pdf=await S.gerarPDFComLogo({folhas:[S.gerarFolhaMTE(pin,ini,fim)]});
    pdf.doc.save(`Folha_${f.nome.replace(/\s+/g,'_')}_${S.MESES[Number(ini.slice(5,7))-1]}.pdf`);
    S.log(`Portal: ${f.nome} baixou a folha em PDF (${S.brOf(ini)}–${S.brOf(fim)})`);
  }

  /* O endpoint valida sessão e vínculo; a URL contém somente o token opaco e temporário. */
  async function solicitarFolhaPorEmailPortal(pin){
    const f=S.funcPorPin(pin);if(!f)return S.toast('Funcionário não encontrado.',3000);
    const ini=S.$('pe-ini').value,fim=S.$('pe-fim').value;if(!ini||!fim)return S.toast('Selecione o período.',3000);
    if(ini.slice(0,7)!==fim.slice(0,7))return S.toast('O link é mensal. Selecione datas do mesmo mês.',4000);
    const {data:sessionData}=await S.getSb().auth.getSession(),token=sessionData.session?.access_token;
    if(!token)return S.toast('Entre novamente para gerar o link seguro.',4000);
    S.toast('Criando link seguro…',2500);
    const response=await http('/api/public/folha-link',{method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${token}`},body:JSON.stringify({pin,competencia:ini.slice(0,7)})});
    const result=await response.json();
    if(!response.ok)return S.toast(result.error||'Não foi possível criar o link.',5000);
    const mes=S.MESES[Number(ini.slice(5,7))-1],assunto=`Folha de Ponto — ${f.nome} — ${mes}/${ini.slice(0,4)}`;
    const texto=`Olá, ${f.nome}. Acesse sua folha de ponto de ${mes}/${ini.slice(0,4)} pelo link seguro abaixo. O acesso expira em 7 dias.\n\n${result.url}`;
    if(f.email){
      try{await nav.clipboard.writeText(result.url);}catch(e){}
      loc.href=`mailto:${encodeURIComponent(f.email)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(texto)}`;
      S.log(`Portal: link mensal gerado para ${f.nome} (${ini.slice(0,7)})`);
      return;
    }
    if(nav.share){try{await nav.share({title:assunto,text:texto});S.log(`Portal: link mensal compartilhado com ${f.nome}`);return;}catch(e){if(e.name==='AbortError')return;}}
    try{await nav.clipboard.writeText(result.url);S.toast('Link copiado. Cadastre o e-mail do colaborador para o envio automático.',5000);}catch(e){}
    loc.href=`mailto:?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(texto)}`;
    S.log(`Portal: link mensal gerado para ${f.nome} (${ini.slice(0,7)})`);
  }

  return {pedirPinPortal,portalEmpregado,portalGerar,baixarFolhaPortal,solicitarFolhaPorEmailPortal};
}

namespace.definir('portal.colaborador',Object.freeze({criar}));
})(window.PontoProOperacional);
