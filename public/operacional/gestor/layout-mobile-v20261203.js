/* Presentation only: retain table values, controls and fiscal data unchanged. */
(function(ns){
  'use strict';
  function preparar(alvo){
    alvo.querySelectorAll('.control-table').forEach(table=>{
      const head=table.tHead?.rows[0];
      if(!head)return;
      const labels=Array.from(head.cells,cell=>cell.textContent.trim().replace(/\s+/g,' '));
      for(const body of table.tBodies){
        for(const row of body.rows){
          let column=0;
          for(const cell of row.cells){
            if(cell.colSpan===1){
              const label=labels[column];
              if(label)cell.dataset.mobileLabel=label;
              cell.classList.toggle('mobile-action',!!cell.querySelector('button'));
            }
            column+=cell.colSpan;
          }
        }
      }
      table.classList.add('mobile-labeled');
    });
  }
  function montar(alvo){
    preparar(alvo);
    const observer=new MutationObserver(()=>preparar(alvo));
    observer.observe(alvo,{childList:true,subtree:true});
    return ()=>observer.disconnect();
  }
  ns.definir('gestor.layoutMobile',Object.freeze({preparar,montar}));
  document.addEventListener('DOMContentLoaded',()=>{
    for(const id of ['gestor-body','gestor-hub','modal-generico']){
      const alvo=document.getElementById(id);
      if(alvo)montar(alvo);
    }
  },{once:true});
})(window.PontoProOperacional);