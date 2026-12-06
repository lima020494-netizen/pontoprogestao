import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createDomainContext } from './operational-domain-harness.ts';

const html=readFileSync('public/vip-ponto.html','utf8');
const path='operacional/features/portal/portal-colaborador-v20261203.js';
const source=readFileSync('public/'+path,'utf8');
const namespaceSource=readFileSync('public/operacional/boot/namespace-v20261110-etapa1.js','utf8');

function fixture(overrides:Record<string,any>={}){
  const context:any={window:{},console};runInNewContext(namespaceSource+'\n'+source,context);
  const employee={pin:'1234',nome:'Maria da Silva',email:'maria@example.invalid'};
  const fields:Record<string,any>={
    'pe-ini':{value:'2026-11-01'},'pe-fim':{value:'2026-11-30'},
    'pe-out':{innerHTML:'',firstElementChild:{kpis:true}},
  };
  const calls:any[]=[];const toasts:string[]=[];const logs:string[]=[];
  const sheet={marker:'folha-oficial'};const saves:string[]=[];
  const deps:any={
    $:(id:string)=>fields[id],funcPorPin:(pin:string)=>pin===employee.pin?employee:null,
    hojeISO:()=> '2026-11-15',esc:(v:unknown)=>String(v??''),brOf:(v:string)=>v,
    abrirPinModal:(...args:any[])=>calls.push({tipo:'pin',args}),fecharPinModal:()=>calls.push({tipo:'fecha-pin'}),
    abrirModal:(conteudo:string)=>calls.push({tipo:'modal',conteudo}),
    htmlFolha:(...args:any[])=>{calls.push({tipo:'html',args});return '<article>Folha oficial</article>';},
    kpisFolha:(...args:any[])=>calls.push({tipo:'kpis',args}),
    gerarFolhaMTE:(...args:any[])=>{calls.push({tipo:'modelo',args});return sheet;},
    gerarPDFComLogo:async (dados:any)=>{calls.push({tipo:'pdf',dados});return {doc:{save:(nome:string)=>saves.push(nome)}};},
    toast:(m:string)=>toasts.push(m),log:(m:string)=>logs.push(m),MESES:['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],
    getSb:()=>({auth:{getSession:async()=>({data:{session:{access_token:'sessao-de-teste'}}})}}),
    fetch:async(...args:any[])=>{calls.push({tipo:'fetch',args});return {ok:true,json:async()=>({url:'https://preview.example/vip-ponto.html?folha_token=token-opaco'})};},
    navigator:{clipboard:{writeText:async(url:string)=>calls.push({tipo:'clipboard',url})}},
    location:{href:''},
    ...overrides,
  };
  const api=context.window.PontoProOperacional.obter('portal.colaborador').criar(deps);
  return {api,employee,fields,calls,toasts,logs,sheet,saves,deps};
}

test('stage 6: PIN keeps invalid feedback and opens only the matching employee portal',()=>{
  const {api,calls,fields}=fixture();api.pedirPinPortal();
  const pin=calls.find(c=>c.tipo==='pin');assert.ok(pin);assert.equal(pin.args[0],'Portal do Empregado');
  const callback=pin.args[2];assert.equal(callback('9999'),'PIN não encontrado.');
  assert.equal(callback('1234'),null);assert.ok(calls.some(c=>c.tipo==='fecha-pin'));
  const modal=calls.find(c=>c.tipo==='modal');assert.match(modal.conteudo,/Portal do Empregado — Maria da Silva/);
  assert.match(modal.conteudo,/id="pe-ini" value="2026-11-01"/);assert.match(modal.conteudo,/id="pe-fim" value="2026-11-15"/);
});

test('stage 6: portal rendering reuses the shared sheet and KPI results without another calculation',()=>{
  const {api,calls,fields}=fixture();api.portalGerar('1234');
  assert.deepEqual(calls.find(c=>c.tipo==='html').args,['1234','2026-11-01','2026-11-30']);
  assert.deepEqual(calls.find(c=>c.tipo==='kpis').args,['1234','2026-11-01','2026-11-30',fields['pe-out'].firstElementChild]);
  assert.match(fields['pe-out'].innerHTML,/Folha oficial/);
});

test('stage 6: portal PDF uses the same official sheet model and generator',async()=>{
  const {api,calls,sheet,saves,logs}=fixture();await api.baixarFolhaPortal('1234');
  assert.deepEqual(calls.find(c=>c.tipo==='modelo').args,['1234','2026-11-01','2026-11-30']);
  const pdf=calls.find(c=>c.tipo==='pdf').dados;assert.equal(pdf.folhas.length,1);assert.equal(pdf.folhas[0],sheet);
  assert.deepEqual(saves,['Folha_Maria_da_Silva_Novembro.pdf']);
  assert.equal(logs[0],'Portal: Maria da Silva baixou a folha em PDF (2026-11-01–2026-11-30)');
});

test('stage 6: monthly link posts only PIN and competence with the authenticated session',async()=>{
  const {api,calls,deps,logs}=fixture();await api.solicitarFolhaPorEmailPortal('1234');
  const request=calls.find(c=>c.tipo==='fetch');assert.equal(request.args[0],'/api/public/folha-link');
  assert.equal(request.args[1].method,'POST');assert.equal(request.args[1].headers.authorization,'Bearer sessao-de-teste');
  assert.deepEqual(JSON.parse(request.args[1].body),{pin:'1234',competencia:'2026-11'});
  assert.ok(!JSON.parse(request.args[1].body).email_dono);
  assert.match(deps.location.href,/^mailto:maria%40example\.invalid\?subject=/);
  assert.ok(deps.location.href.includes(encodeURIComponent('https://preview.example/vip-ponto.html?folha_token=token-opaco')));
  assert.equal(logs[0],'Portal: link mensal gerado para Maria da Silva (2026-11)');
});

test('stage 6: cross-month periods and missing sessions never create a link',async()=>{
  const first=fixture();first.fields['pe-fim'].value='2026-12-01';await first.api.solicitarFolhaPorEmailPortal('1234');
  assert.equal(first.toasts[0],'O link é mensal. Selecione datas do mesmo mês.');assert.ok(!first.calls.some(c=>c.tipo==='fetch'));
  const second=fixture({getSb:()=>({auth:{getSession:async()=>({data:{session:null}})}})});await second.api.solicitarFolhaPorEmailPortal('1234');
  assert.equal(second.toasts[0],'Entre novamente para gerar o link seguro.');assert.ok(!second.calls.some(c=>c.tipo==='fetch'));
});

test('stage 6: employee without e-mail uses native sharing with the same temporary URL',async()=>{
  const shared:any[]=[];const employee={pin:'1234',nome:'Maria da Silva',email:''};
  const {api,deps,logs}=fixture({funcPorPin:()=>employee,navigator:{share:async(data:any)=>shared.push(data),clipboard:{writeText:async()=>{}}}});
  await api.solicitarFolhaPorEmailPortal('1234');assert.equal(shared.length,1);
  assert.match(shared[0].text,/token-opaco/);assert.equal(deps.location.href,'');
  assert.equal(logs[0],'Portal: link mensal compartilhado com Maria da Silva');
});

test('stage 6: all legacy handlers delegate once and the composed namespace exposes the module',()=>{
  for(const name of ['pedirPinPortal','portalEmpregado','portalGerar','baixarFolhaPortal','solicitarFolhaPorEmailPortal']){
    assert.equal((html.match(new RegExp(`function ${name}\\(`,'g'))||[]).length,1,name);
    assert.match(html,new RegExp(`return RELATORIOS_NUCLEO\\.${name}\\(`),name);
    const {RELATORIOS_NUCLEO:r}=createDomainContext();assert.equal(typeof r[name],'function',name);
  }
  assert.ok(html.indexOf(`carregarModuloGestor('/${path}')`)>html.indexOf("carregarModuloGestor('/operacional/reports/exportacoes-v20261110-etapa4.js')"));
  assert.ok(html.indexOf(`carregarModuloGestor('/${path}')`)<html.indexOf("carregarModuloGestor('/operacional/reports/nucleo-v20261110-etapa4.js')"));
  const count=(s:string)=>(s.match(/on(?:click|change|input|submit|keydown|keyup)=/g)||[]).length;
  const kiosk=readFileSync('public/operacional/features/quiosque/quiosque-v20261203.js','utf8');
  assert.equal(count(html)+count(source)+count(kiosk),232,'as extrações não podem perder handlers inline');
});

test('stage 6: portal module is cached atomically without touching fiscal writes or sync',()=>{
  const sw=readFileSync('public/ponto-offline-sw.js','utf8');assert.match(sw,/ponto-static-20261206-quiosque-domingo-v2/);assert.ok(sw.includes(`'/${path}'`));
  const assets=sw.slice(sw.indexOf('const ASSETS'),sw.indexOf('self.addEventListener'));assert.doesNotMatch(assets,/\/api\/|\/rest\/|\/auth\/|pontos_pendentes/);
  assert.doesNotMatch(source,/\bfilaPonto\s*\(|\bnuvemPush\s*\(|\blocalStorage\b|\bindexedDB\b|\bsetInterval\s*\(|\bmovimentoBancoDia\s*\(|\bcalcBanco\s*\(/);
});
