/* Hora oficial: servidor do app primeiro, APIs públicas como reserva e avanço monotônico local. */
(function(namespace){
'use strict';
function criar(S){
  let mono=S.performanceNow();
  let ancora={utc:S.dateNow()+Number(S.lerOffset()||0),mono,fonte:'LOCAL',confiavel:false,sincronizadaEm:null};
  let tentativa=null;

  function agora(){
    const decorrido=Math.max(0,S.performanceNow()-ancora.mono);
    return new Date(ancora.utc+decorrido);
  }
  function fonte(){return ancora.fonte;}
  function confiavel(){return ancora.confiavel;}
  function sincronizadaEm(){return ancora.sincronizadaEm;}
  function rotulo(){
    if(!ancora.confiavel)return 'Hora local';
    return ancora.fonte==='SERVIDOR_APP'?'Hora do servidor':'Hora oficial (reserva)';
  }
  function estado(){return {fonte:fonte(),confiavel:confiavel(),sincronizadaEm:sincronizadaEm(),rotulo:rotulo()};}

  async function tentar(origem){
    const inicioMono=S.performanceNow(),inicioDate=S.dateNow();
    const response=await S.fetch(origem.url,{cache:'no-store',headers:{accept:'application/json'}});
    if(!response.ok)throw new Error('Fonte de hora indisponível');
    const body=await response.json();
    const iso=body.utc_datetime||body.datetime||(body.dateTime?String(body.dateTime).replace(/Z?$/,'Z'):null)||(body.date&&body.time?`${body.date}T${body.time}Z`:null);
    const servidorMs=Date.parse(iso);
    if(!Number.isFinite(servidorMs))throw new Error('Resposta de hora inválida');
    const fimMono=S.performanceNow(),fimDate=S.dateNow(),metade=Math.max(0,fimMono-inicioMono)/2;
    const utc=servidorMs+metade;
    ancora={utc,mono:fimMono,fonte:origem.fonte,confiavel:true,sincronizadaEm:new Date(utc).toISOString()};
    // Offset legado só para a apresentação inicial offline; as batidas usam a âncora monotônica acima.
    S.salvarOffset(servidorMs-(inicioDate+(fimDate-inicioDate)/2));
    return estado();
  }

  function sincronizar(){
    if(tentativa)return tentativa;
    tentativa=(async()=>{
      const origens=[
        {url:'/api/public/hora',fonte:'SERVIDOR_APP'},
        {url:'https://worldtimeapi.org/api/timezone/America/Belem',fonte:'WORLDTIMEAPI'},
        {url:'https://timeapi.io/api/Time/current/zone?timeZone=Etc/UTC',fonte:'TIMEAPI'},
      ];
      for(const origem of origens){
        try{return await tentar(origem);}catch(e){}
      }
      return estado();
    })().finally(()=>{tentativa=null;});
    return tentativa;
  }

  return {agora,sincronizar,fonte,confiavel,sincronizadaEm,rotulo,estado};
}
namespace.definir('core.horaOficial',Object.freeze({criar}));
})(window.PontoProOperacional);
