/* Ponto Pro Gestão — Etapa 3: fila completa de batidas, envio imediato e lotes. */
(function (namespace) {
  'use strict';

   function criar(S){
  let SINC=false;
  // P3: cada operação fixa a empresa em que começou; a fila no aparelho é separada por empresa.
  const KC=(conta,k)=>'vip:'+conta+':'+k;
  async function filaListar(conta=S.getConta()){if(!conta)return [];try{const l=await S.idbTx('readonly',s=>s.index('conta').getAll(conta))||[];if(conta===S.getConta())S.IDB.mem=l.map(x=>x.nsr);return l.map(x=>x.b);}catch(e){return [];}}
  // Retorna true somente quando a marcação ficou gravada no aparelho (IndexedDB ou lista de pendentes).
  async function filaAdd(b,conta=S.getConta()){
    if(!conta)return false;
    try{await S.idbTx('readwrite',s=>s.put({id:conta+'|'+b.nsr,conta,nsr:b.nsr,b}));if(conta===S.getConta())S.IDB.mem=[...new Set([...S.IDB.mem,b.nsr])];return true;}
    catch(e){try{S.salvaPendentes([...S.pendentesLS(conta),b.nsr],conta);return S.pendentesLS(conta).includes(b.nsr);}catch(_){return false;}}}
  async function filaRemover(nsrs,conta=S.getConta()){try{await S.idbTx('readwrite',s=>nsrs.forEach(n=>s.delete(conta+'|'+n)));if(conta===S.getConta())S.IDB.mem=S.IDB.mem.filter(n=>!nsrs.includes(n));}catch(e){}}
  const pendentesLS=(conta=S.getConta())=>{try{return JSON.parse(S.localStorage.getItem(KC(conta,'pontos_pendentes'))||'[]');}catch(e){return [];}};
  const pendentes=()=>[...new Set([...S.pendentesLS(),...S.IDB.mem])];
  const salvaPendentes=(l,conta=S.getConta())=>S.localStorage.setItem(KC(conta,'pontos_pendentes'),JSON.stringify([...new Set(l)]));
  async function sincronizarPendentes(){
    const conta=S.getConta();
    if(!S.sb||!conta||SINC)return 0;
    SINC=true;
    try{
      const filaB=await S.filaListar(conta),lsN=S.pendentesLS(conta),mapa=new Map();
      if(S.getConta()!==conta)return 0;
      if(lsN.length){const s=new Set(lsN);S.get('batidas',[]).filter(b=>s.has(b.nsr)).forEach(b=>mapa.set(b.nsr,b));}
      filaB.forEach(b=>mapa.set(b.nsr,b));
      if(!mapa.size)return 0;
      const rows=[...mapa.values()].map(b=>S.linhaPonto(b,conta)),enviados=[...mapa.keys()];
      for(let i=0;i<rows.length;i+=500)S.chk(await S.sb.from('pontos').upsert(rows.slice(i,i+500),{onConflict:'email_dono,nsr'}));
      await S.filaRemover(enviados,conta);S.salvaPendentes(S.pendentesLS(conta).filter(n=>!enviados.includes(n)),conta);
      if(S.getConta()===conta)S.setNuvemOk(true);return rows.length;
    }catch(e){if(S.getConta()===conta)S.setNuvemOk(false);return 0;}
    finally{SINC=false;S.atualizaStatus();}
  }
  function filaPonto(nsr){const conta=S.getConta(),b=S.get('batidas',[]).find(x=>x.nsr===nsr);(b?S.filaAdd(b,conta):Promise.resolve(S.salvaPendentes([...S.pendentesLS(conta),nsr],conta))).then(()=>S.sincronizarPendentes());}
  return {filaListar,filaAdd,filaRemover,pendentesLS,pendentes,salvaPendentes,sincronizarPendentes,filaPonto,get sincronizando(){return SINC;}};

  }

  namespace.definir('data.fila-offline', Object.freeze({ criar }));
})(window.PontoProOperacional);
