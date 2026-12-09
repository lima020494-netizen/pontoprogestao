import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const html=readFileSync('public/vip-ponto.html','utf8');
const path='operacional/features/quiosque/quiosque-v20261203.js';
const source=readFileSync('public/'+path,'utf8');
const namespaceSource=readFileSync('public/operacional/boot/namespace-v20261110-etapa1.js','utf8');

type Timer={id:number,callback:()=>unknown,ms:number,cleared:boolean};
function fixture(overrides:Record<string,any>={}){
  const context:any={window:{},console};runInNewContext(namespaceSource+'\n'+source,context);
  const fields:Record<string,any>={
    'pin-display':{children:[],_innerHTML:'',get innerHTML(){return this._innerHTML;},set innerHTML(value:string){this._innerHTML=value;this.children=[];},appendChild(child:any){this.children.push(child);}},
    'nome-func':{textContent:'',innerHTML:''},'hist-dia':{innerHTML:''},'ok-ponto':null,
  };
  const timers:Timer[]=[];let nextTimer=1,pin='';const calls:any[]=[];
  const document={
    createElement:()=>({className:'',textContent:'',innerHTML:'',classList:{add(){},remove(){}},setAttribute(){}}),
    body:{appendChild:(node:any)=>{fields['ok-ponto']=node;}},
  };
  const employee={pin:'1234',nome:'Maria de Nazaré'};
  const punches=[
    {pin:'1234',data:'2026-12-03',hora:'09:26',nsr:'000000041'},
    {pin:'1234',data:'2026-12-03',hora:'17:51',nsr:'000000042'},
  ];
  const deps:any={
    $:(id:string)=>fields[id],document,lerPin:()=>pin,definirPin:(value:string)=>{pin=value;},
    setTimeout:(callback:()=>unknown,ms:number)=>{const timer={id:nextTimer++,callback,ms,cleared:false};timers.push(timer);return timer.id;},
    clearTimeout:(id:number)=>{const timer=timers.find(item=>item.id===id);if(timer)timer.cleared=true;},
    funcPorPin:(value:string)=>value===employee.pin?employee:null,
    jornadaAtualISO:()=> '2026-12-03',batidasJornada:()=>punches,
    brOf:(date:string)=>date.split('-').reverse().join('/'),esc:(value:unknown)=>String(value??''),
    migrarTudoSunmiParaSupabase:async()=>{calls.push('migracao');return 'Migração concluída';},
    carregarNuvem:async()=>{calls.push('nuvem');},atualizaStatus:()=>calls.push('status'),
    toast:(message:string)=>calls.push(message),...overrides,
  };
  const api=context.window.PontoProOperacional.obter('quiosque.terminal').criar(deps);
  return {api,fields,timers,calls,employee,punches,getPin:()=>pin};
}

function runTimer(timer:Timer|undefined){assert.ok(timer);assert.equal(timer.cleared,false);timer.callback();}

test('stage 7: PIN keeps four digits, one-second masking and automatic employee lookup',()=>{
  const h=fixture();for(const digit of ['1','2','3','4'])h.api.pinAdd(digit);
  assert.equal(h.getPin(),'1234');assert.equal(h.fields['pin-display'].children.length,4);
  assert.deepEqual(h.fields['pin-display'].children.map((child:any)=>child.textContent),['1','2','3','4']);
  h.api.pinAdd('5');assert.equal(h.getPin(),'1234');
  runTimer(h.timers.find(timer=>timer.ms===1000));
  assert.equal(h.fields['pin-display'].children[0].textContent,'•');
  runTimer(h.timers.find(timer=>timer.ms===250));
  assert.match(h.fields['hist-dia'].innerHTML,/Maria de Nazaré/);
  assert.ok(h.timers.some(timer=>timer.ms===5000));
});

test('stage 7: backspace and clear reset the visible PIN and employee history without touching punches',()=>{
  const h=fixture();h.api.pinAdd('1');h.api.pinAdd('2');h.fields['hist-dia'].innerHTML='histórico';
  h.api.pinBack();assert.equal(h.getPin(),'1');assert.equal(h.fields['hist-dia'].innerHTML,'');
  h.api.pinLimpar();assert.equal(h.getPin(),'');
  assert.deepEqual(h.fields['pin-display'].children.map((child:any)=>child.textContent),['','','','']);
  assert.equal(h.punches.length,2);
});

test('stage 7: unknown PIN preserves feedback and schedules the five-second cleanup',()=>{
  const h=fixture();for(const digit of ['0','0','0','0'])h.api.pinAdd(digit);
  runTimer(h.timers.find(timer=>timer.ms===250));
  assert.match(h.fields['nome-func'].innerHTML,/PIN não encontrado/);
  const cleanup=h.timers.find(timer=>timer.ms===5000);runTimer(cleanup);
  assert.equal(h.getPin(),'');assert.equal(h.fields['hist-dia'].innerHTML,'');
});

test('stage 7: legacy migration PIN still delegates migration, cloud refresh and status',async()=>{
  const h=fixture();for(const digit of ['9','9','9','9'])h.api.pinAdd(digit);
  runTimer(h.timers.find(timer=>timer.ms===250));for(let i=0;i<6;i++)await Promise.resolve();
  assert.deepEqual(h.calls.slice(0,3),['migracao','Migração concluída','nuvem']);
  assert.ok(h.calls.includes('status'));assert.equal(h.getPin(),'9999');
});

test('stage 7: daily history uses existing journey punches and only exposes receipt actions for the last NSR',()=>{
  const h=fixture();h.api.mostrarHistoricoDia(h.employee);
  const output=h.fields['hist-dia'].innerHTML;
  assert.match(output,/09:26/);assert.match(output,/17:51/);assert.match(output,/03\/12\/2026/);
  assert.match(output,/reimprimir\('000000042'\)/);assert.match(output,/emailComprovante\('000000042'\)/);
  assert.doesNotMatch(output,/reimprimir\('000000041'\)/);
  const empty=fixture({batidasJornada:()=>[]});empty.api.mostrarHistoricoDia(empty.employee);
  assert.match(empty.fields['hist-dia'].innerHTML,/Nenhuma marcação hoje/);
  assert.equal((empty.fields['hist-dia'].innerHTML.match(/disabled/g)||[]).length,2);
});

test('stage 7: confirmation shows the existing NSR and clears the PIN after two seconds',()=>{
  const h=fixture();for(const digit of ['1','2','3','4'])h.api.pinAdd(digit);
  h.api.confirmacaoRapida(h.employee,{hora:'09:26',tipo:'Entrada',nsr:'000000043',data:'2026-12-03'});
  const overlay=h.fields['ok-ponto'];assert.match(overlay.innerHTML,/Bom dia, Maria!/);
  assert.match(overlay.innerHTML,/NSR 000000043 · 03\/12\/2026/);
  runTimer(h.timers.find(timer=>timer.ms===2000));assert.equal(h.getPin(),'');
});

test('stage 7: every legacy kiosk handler delegates once and inline handlers are preserved',()=>{
  for(const name of ['renderPin','pinAdd','pinBack','pinLimpar','agendarLimpeza','buscarFuncionario','mostrarHistoricoDia','confirmacaoRapida']){
    assert.equal((html.match(new RegExp(`function ${name}\\(`,'g'))||[]).length,1,name);
    assert.match(html,new RegExp(`return QUIOSQUE_NUCLEO\\.${name}\\(`),name);
  }
  assert.equal((html.match(/PontoProOperacional\.obter\('quiosque\.terminal'\)\.criar\(/g)||[]).length,1);
  assert.ok(html.indexOf(`<script src="/${path}"></script>`)>html.indexOf('/operacional/features/portal/portal-colaborador-v20261203.js'));
  assert.ok(html.indexOf(`<script src="/${path}"></script>`)<html.indexOf('/* ---------- utilitários ---------- */'));
  const count=(value:string)=>(value.match(/on(?:click|change|input|submit|keydown|keyup)=/g)||[]).length;
  const portal=readFileSync('public/operacional/features/portal/portal-colaborador-v20261203.js','utf8');
  assert.equal(count(html)+count(source)+count(portal),240);
});

test('stage 7: fiscal punch and receipt engines remain byte-for-byte unchanged',()=>{
  const digest=(start:string,end:string)=>createHash('sha256').update(html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)+start.length))).digest('hex');
  assert.equal(digest('async function registrarPonto(){','function confirmacaoRapida(f,b){'),'505f16ca03e0f55492effd2ae63871052837a193a8155f15708d64f74e9c5a98');
  // Harbor Fog: only printer-indicator glyph and close-button SVG changed; receipt bytes remain protected below.
  assert.equal(digest('/* ============================== COMPROVANTE TÉRMICO','/* ============================== PIN GESTOR / PORTAL'),'2bdf19a011fba124bd769646ae7ceb2f76af3d25e766faa37265032529ef5005');
  assert.doesNotMatch(source,/\bregistrarPonto\s*\(|\bproximoNSR\s*\(|\bfilaAdd\s*\(|\bfilaPonto\s*\(|\bnuvemPush\s*\(|\bsincronizarPendentes\s*\(|\blocalStorage\b|\bindexedDB\b|\bfetch\s*\(|\bsetInterval\s*\(|\bimprimirComprovante\s*\(/);
});

test('stage 7: kiosk module is cached atomically without APIs, auth or company data',()=>{
  const sw=readFileSync('public/ponto-offline-sw.js','utf8');
  assert.match(sw,/ponto-static-20261209-harbor-v1/);assert.ok(sw.includes(`'/${path}'`));
  const assets=sw.slice(sw.indexOf('const ASSETS'),sw.indexOf('self.addEventListener'));
  assert.doesNotMatch(assets,/\/api\/|\/rest\/|\/auth\/|pontos_pendentes/);
});
