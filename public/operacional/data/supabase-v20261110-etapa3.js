/* Ponto Pro Gestão — Etapa 3: repositórios Supabase, paginação e retaguarda. */
(function (namespace) {
  'use strict';

   function criar(S){
  const NUVEM_TIMERS={};
  // P3: geração da sessão de empresa; trocar de empresa avança e invalida respostas pendentes.
  let GERACAO=0;
  const usuarioAtual=()=>typeof S.getUsuario==='function'?S.getUsuario():null;
  function contexto(){return {conta:S.getConta(),usuario:usuarioAtual(),sessao:GERACAO};}
  function vigente(ctx){return !!ctx&&ctx.sessao===GERACAO&&ctx.conta===S.getConta()&&ctx.usuario===usuarioAtual();}
  const linhaFunc=(f,conta=S.getConta())=>{const d=Object.assign({},f);delete d.jornada;return {email_dono:conta,pin:f.pin,nome:f.nome||'(sem nome)',cpf:f.cpf||null,cargo:f.cargo||null,
    departamento:f.departamento||null,escala:f.escala||null,status:f.status||'Ativo',ativo:f.status!=='Desligado',
    inicio_vigencia_banco_horas:(f.inicioVigenciaBancoHoras||f.bancoInicio)||null,intervalo:f.intervalo||null,dados:d};};
  const linhaPonto=(b,conta=S.getConta())=>({email_dono:conta,nsr:b.nsr,pin:b.pin,data:b.data,hora:b.hora,tipo:b.tipo,timestamp:b.criadoEm||new Date().toISOString(),origem:b.fonte||'LOCAL',dados:b});
  function janelaNuvemDesde(){return S.addDias(S.hojeISO().slice(0,8)+'01',-1);} // mês corrente + véspera (virada noturna)
  async function lerPontosNuvem(conta,desde,ate){
    const rows=[],tamanho=1000;
    for(let inicio=0;;inicio+=tamanho){
      let q=S.sb.from('pontos').select('nsr,dados').eq('email_dono',conta).gte('dados->>data',desde);
      if(ate)q=q.lt('dados->>data',ate);
      const {data,error}=await q.order('nsr',{ascending:true}).range(inicio,inicio+tamanho-1);
      if(error)throw error;
      rows.push(...(data||[]));if((data||[]).length<tamanho)return rows;
    }
  }
  async function garantirHistorico(dataIni){
    if(!S.sb||!S.getConta()||!dataIni||!S.getNuvemDesde())return;
    const inicios=S.get('funcionarios',[]).map(f=>f.inicioVigenciaBancoHoras||f.bancoInicio||f.admissao||dataIni);
    const desde=S.addDias([dataIni,...inicios].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort()[0]||dataIni,-1);
    if(desde>=S.getNuvemDesde())return;
    const ctx=contexto(),conta=ctx.conta,rows=await S.lerPontosNuvem(conta,desde,S.getNuvemDesde());
    if(!vigente(ctx))return;
    const mapa=new Map(S.get('batidas',[]).map(b=>[b.nsr,b]));
    rows.forEach(r=>r.dados&&mapa.set(r.nsr,r.dados));
    S.set('batidas',[...mapa.values()]);
  }
  async function carregarNuvem(forcar=false){
    if(!S.sb||!S.getConta()||S.getCarregando())return;
    S.setCarregando(true);
    const ctx=contexto(),conta=ctx.conta;
    try{
      if(!await sincronizarEscalaPendente())throw new Error('Escala offline pendente; preservando edição local.');
      S.setNuvemDesde(S.janelaNuvemDesde());
      await S.sincronizarPendentes();
      const rs=await Promise.all([
        S.lerEstavel(conta,'empregador',()=>S.sb.from('empregador').select('dados').eq('email_dono',conta).maybeSingle(),forcar),
        S.sb.from('funcionarios').select('pin,dados').eq('email_dono',conta),
        S.lerPontosNuvem(conta,S.getNuvemDesde()).then(data=>({data})),
        S.lerEstavel(conta,'feriados',()=>S.sb.from('feriados').select('dados,data,nome,tipo').eq('conta',conta),forcar),
        S.sb.from('dados').select('chave,valor').eq('conta',conta),
        S.sb.from('logs').select('quando,por,acao').eq('email_dono',conta).order('quando',{ascending:false}).limit(50),
        S.sb.from('escala').select('semana,dados').eq('email_dono',conta)]);
      rs.forEach(S.chk);
      if(!vigente(ctx))return;
      const [emp,fun,pon,fer,gen,lg,es]=rs;
      (gen.data||[]).forEach(r=>{if(!['funcionarios','batidas','empregador','feriados','logs'].includes(r.chave))S.set(r.chave,r.valor);});
      if(emp.data&&emp.data.dados)S.set('empregador',emp.data.dados);
      S.set('funcionarios',(fun.data||[]).map(r=>{const d=Object.assign({pin:r.pin},r.dados||{});delete d.jornada;return d;}));
      const filaB=await S.filaListar(conta);if(!vigente(ctx))return;
      const pend=new Set(S.pendentes()),mapa=new Map();
      (pon.data||[]).forEach(r=>r.dados&&mapa.set(r.nsr,r.dados));
      S.get('batidas',[]).filter(b=>pend.has(b.nsr)).forEach(b=>mapa.set(b.nsr,b));
      filaB.forEach(b=>mapa.set(b.nsr,b));
      const todas=[...mapa.values()];S.set('batidas',todas);
      const maxN=todas.reduce((m,b)=>Math.max(m,Number(b.nsr)||0),0);if(maxN>(S.get('nsr',0)||0))S.set('nsr',maxN);
      S.set('feriados',(fer.data||[]).map(r=>r.dados||{data:r.data,nome:r.nome,tipo:r.tipo}));
      S.localStorage.setItem(S.K('logs'),JSON.stringify(lg.data||[]));S.logsSessao().add(S.getConta());
      const escs={};(es.data||[]).forEach(r=>{if(r.semana&&r.dados)escs[r.semana]=r.dados;});
      if(Object.keys(escs).length)S.set('escalas',escs);
      S.setNuvemOk(true);
    }catch(e){S.setNuvemOk(false);console.warn('Nuvem indisponível — usando dados do aparelho.',e);}
    finally{S.setCarregando(false);}
    S.atualizaStatus();
  }
  function nuvemPush(k,v){
    const ctx=contexto(),id=ctx.conta+'|'+k;
    if(['escalas','logsEscala'].includes(k)){
      guardarEscalaPendente(k,v);
      if(!S.sb||!ctx.conta)return;
      if(NUVEM_TIMERS[id])clearTimeout(NUVEM_TIMERS[id].timer);
      NUVEM_TIMERS[id]={k,v,ctx,escala:true,timer:setTimeout(()=>{delete NUVEM_TIMERS[id];if(vigente(ctx))sincronizarEscalaPendente();},400)};return;
    }
    if(!S.sb||!ctx.conta)return;
    if(NUVEM_TIMERS[id])clearTimeout(NUVEM_TIMERS[id].timer);
    // A gravação leva a empresa, o usuário e a sessão do momento em que foi agendada.
    NUVEM_TIMERS[id]={k,v,ctx,timer:setTimeout(()=>{delete NUVEM_TIMERS[id];return S.nuvemPushAgora(k,v,ctx);},400)};
  }
  // Antes de trocar de empresa ou sair: cancela temporizadores, grava já o que estava agendado
  // na empresa de origem e invalida respostas ainda em curso da sessão anterior.
  async function encerrarConta(){
    const pendentes=Object.keys(NUVEM_TIMERS).map(id=>{const t=NUVEM_TIMERS[id];clearTimeout(t.timer);delete NUVEM_TIMERS[id];return t;});
    GERACAO++;
    for(const t of pendentes)if(!t.escala)try{await S.nuvemPushAgora(t.k,t.v,t.ctx);}catch(e){}
    return pendentes.length;
  }
  async function nuvemPushAgora(k,v,ctx=contexto()){
    if(['batidas','logs','pontos_pendentes','ntpOffset'].includes(k))return;
    const conta=ctx&&ctx.conta;if(!conta)return false;
    // Sessão do usuário mudou desde o agendamento: não grava com outra identidade.
    if(ctx.usuario!==usuarioAtual())return false;
    try{
      if(k==='empregador')S.chk(await S.sb.from('empregador').upsert({email_dono:conta,dados:v,atualizado_em:new Date().toISOString()},{onConflict:'email_dono'}));
      else if(k==='funcionarios'){
        if(v.length)S.chk(await S.sb.from('funcionarios').upsert(v.map(f=>S.linhaFunc(f,conta)),{onConflict:'email_dono,pin'}));
        let q=S.sb.from('funcionarios').delete().eq('email_dono',conta);
        if(v.length)q=q.not('pin','in',`(${v.map(f=>'"'+f.pin+'"').join(',')})`);
        S.chk(await q);
      }
      else if(k==='escalas'){const rows=Object.entries(v||{}).map(([s,d])=>({email_dono:conta,semana:s,dados:d}));
        if(rows.length)S.chk(await S.sb.from('escala').upsert(rows,{onConflict:'email_dono,semana'}));}
      else if(k==='feriados'){S.chk(await S.sb.from('feriados').delete().eq('conta',conta));
        if(v.length)S.chk(await S.sb.from('feriados').upsert(v.map(f=>({conta:conta,data:f.data,nome:f.nome,tipo:f.tipo,dados:f})),{onConflict:'conta,data,nome'}));}
      else S.chk(await S.sb.from('dados').upsert({conta:conta,chave:k,valor:v,atualizado_em:new Date().toISOString()},{onConflict:'conta,chave'}));
      if(['empregador','feriados'].includes(k))await S.cacheEstavelInvalidar(conta,k);
      if(conta===S.getConta())S.setNuvemOk(true);
      return true;
    }catch(e){if(conta===S.getConta())S.setNuvemOk(false);console.warn('Falha ao sincronizar com a nuvem:',k,e);return false;}
  }
  const ESCALA_GRAVACOES=new Map();let ESCALA_SYNC=null;
  function guardarEscalaPendente(k,v){
    const conta=S.getConta();if(!conta)return;
    const id='escala-outbox|'+conta+'|'+k,raw=JSON.stringify(v);
    S.localStorage.setItem('vip:'+conta+':outbox:'+k,raw);
    const anterior=ESCALA_GRAVACOES.get(id)||Promise.resolve();
    const escrita=anterior.then(()=>S.cacheEstavelTx('readwrite',s=>s.put({id,raw}))).catch(()=>{});
    ESCALA_GRAVACOES.set(id,escrita);
  }
  async function sincronizarEscalaPendente(){
    if(ESCALA_SYNC)return ESCALA_SYNC;
    const conta=S.getConta();if(!conta)return true;
    const tarefa=(async()=>{
      for(const k of ['escalas','logsEscala']){
        const id='escala-outbox|'+conta+'|'+k,chave='vip:'+conta+':outbox:'+k;
        await ESCALA_GRAVACOES.get(id);
        let raw=S.localStorage.getItem(chave);
        if(!raw)try{raw=(await S.cacheEstavelTx('readonly',s=>s.get(id)))?.raw;}catch(e){}
        if(!raw)continue;
        if(!S.sb||S.getConta()!==conta)return false;
        if(!await S.nuvemPushAgora(k,JSON.parse(raw),{conta,usuario:usuarioAtual(),sessao:GERACAO}))return false;
        if(S.getConta()!==conta)return false;
        if(S.localStorage.getItem(chave)&&S.localStorage.getItem(chave)!==raw)return false;
        S.localStorage.removeItem(chave);
        // Serialize deletion before subsequent edits, so a newer snapshot is never erased.
        const limpeza=(ESCALA_GRAVACOES.get(id)||Promise.resolve())
          .then(()=>S.cacheEstavelTx('readwrite',s=>s.delete(id))).catch(()=>{});
        ESCALA_GRAVACOES.set(id,limpeza);await limpeza;
      }
      return true;
    })();ESCALA_SYNC=tarefa;
    try{return await tarefa;}finally{ESCALA_SYNC=null;}
  }
  async function migrarTudoSunmiParaSupabase(forcar){
    if(!S.sb||!S.getConta())return null;
    const flag=`${S.getConta()}_migracao_feita`;
    if(!forcar&&S.localStorage.getItem(flag))return null;
    const ler=nome=>{const out=[];for(const k of [S.K(nome),`${S.getConta()}_${nome}`,`${S.getConta()}:${nome}`,nome]){try{const v=S.localStorage.getItem(k);if(v)out.push(JSON.parse(v));}catch(e){}}return out;};
    const arr=v=>Array.isArray(v)?v:(v&&typeof v==='object'?Object.values(v):[]);
    const todos=nome=>ler(nome).flatMap(arr);
    try{
      const mf=new Map();todos('funcionarios').filter(f=>f&&f.pin).forEach(f=>mf.set(String(f.pin),Object.assign({},f,{pin:String(f.pin),inicioVigenciaBancoHoras:f.inicioVigenciaBancoHoras||f.bancoInicio})));
      const funcs=[...mf.values()];
      if(funcs.length)S.chk(await S.sb.from('funcionarios').upsert(funcs.map(f=>S.linhaFunc(f)),{onConflict:'email_dono,pin'}));
      const mp=new Map();
      [...todos('batidas'),...todos('pontos'),...todos('pontos_pendentes')].filter(b=>b&&typeof b==='object'&&b.nsr)
        .forEach(b=>{const n=String(b.nsr).padStart(9,'0');mp.set(n,Object.assign({},b,{nsr:n}));});
      const rows=[...mp.values()].map(b=>S.linhaPonto(b));
      for(let i=0;i<rows.length;i+=500)S.chk(await S.sb.from('pontos').upsert(rows.slice(i,i+500),{onConflict:'email_dono,nsr'}));
      const ml=new Map();
      [...todos('logs'),...todos('historico'),...todos('historico_acoes')].filter(x=>x&&(x.acao||x.texto))
        .forEach(x=>{const o={email_dono:S.getConta(),quando:String(x.quando||x.data||new Date().toISOString()),por:x.por||x.gerenciador||'Sistema',acao:x.acao||x.texto};ml.set(o.quando+'|'+o.acao,o);});
      const lgs=[...ml.values()];
      for(let i=0;i<lgs.length;i+=500)S.chk(await S.sb.from('logs').upsert(lgs.slice(i,i+500),{onConflict:'email_dono,quando,acao',ignoreDuplicates:true}));
      const escRows=[];
      [...ler('escalas'),...ler('escala')].forEach(v=>{
        if(Array.isArray(v))v.forEach(e=>e&&e.semanaInicio&&escRows.push({email_dono:S.getConta(),semana:e.semanaInicio,dados:e}));
        else if(v&&typeof v==='object')Object.entries(v).forEach(([s,e])=>e&&typeof e==='object'&&escRows.push({email_dono:S.getConta(),semana:e.semanaInicio||s,dados:e}));});
      if(escRows.length)S.chk(await S.sb.from('escala').upsert(escRows,{onConflict:'email_dono,semana'}));
      const emp=ler('empregador')[0];if(emp&&typeof emp==='object')S.chk(await S.sb.from('empregador').upsert({email_dono:S.getConta(),dados:emp},{onConflict:'email_dono'}));
      S.localStorage.setItem(flag,new Date().toISOString());
      const msg=`Migração: ${funcs.length} func, ${rows.length} batidas, ${lgs.length} logs`;
      if(forcar)S.log(msg);
      return msg;
    }catch(e){console.warn('Migração falhou',e);return 'Migração falhou: '+(e.message||e);}
  }
  return {contexto,vigente,encerrarConta,linhaFunc,linhaPonto,janelaNuvemDesde,lerPontosNuvem,garantirHistorico,carregarNuvem,nuvemPush,nuvemPushAgora,guardarEscalaPendente,sincronizarEscalaPendente,migrarTudoSunmiParaSupabase};

  }

  namespace.definir('data.supabase', Object.freeze({ criar }));
})(window.PontoProOperacional);
