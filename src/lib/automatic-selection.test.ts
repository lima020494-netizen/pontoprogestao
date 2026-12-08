import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const html=readFileSync('public/vip-ponto.html','utf8');
const slice=(a:string,b:string)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
test('selection updates only the corresponding read-only view, never saves or exports',()=>{
 const calls:string[]=[];
 const ctx:any={calcBancoView:()=>calls.push('bank'),gerarFolha:()=>calls.push('sheet'),aplicarFiltrosRelatorios:()=>calls.push('report'),filtrarEscala:()=>calls.push('schedule'),atualizarContextoManual:()=>calls.push('manual')};
 runInNewContext(slice('function atualizarSelecaoModulo','function salvarBatidaManual'),ctx);
 for(const [ids,expected] of [[['bh-pin','bh-ini','bh-fim'],'bank'],[['fl-pin','fl-ini','fl-fim'],'sheet'],[['rel-pin','rel-setor'],'report'],[['escala-fim'],'schedule'],[['ib-pin','ib-data'],'manual']] as const){for(const id of ids){ctx.atualizarSelecaoModulo(id);assert.equal(calls.pop(),expected);}}
 ctx.atualizarSelecaoModulo('ib-h0');ctx.atualizarSelecaoModulo('oc-motivo');assert.deepEqual(calls,[]);
});
test('sheet never mixes an old period with a newly selected employee during history loading',async()=>{
 const nodes:Record<string,any>={'fl-out':{innerHTML:''},'fl-kpis':{innerHTML:''},'fl-pin':{value:'Ana'},'fl-ini':{value:'2026-10-01'},'fl-fim':{value:'2026-10-31'}};
 const pending:Array<()=>void>=[];const rendered:any[]=[];
 const ctx:any={$:(id:string)=>nodes[id],periodoFolhaValido:()=>({ini:nodes['fl-ini'].value,fim:nodes['fl-fim'].value}),garantirHistorico:()=>new Promise<void>(r=>pending.push(r)),htmlFolha:(...v:any[])=>{rendered.push(v);return v.join('|');},kpisFolha:()=>{}};
 runInNewContext(slice('let FOLHA_VIEW_CARGA','/* Presentation only:'),ctx);
 const first=ctx.gerarFolha();nodes['fl-pin'].value='Bruno';nodes['fl-ini'].value='2026-11-01';nodes['fl-fim'].value='2026-11-30';const second=ctx.gerarFolha();
 pending[1]!();await second;pending[0]!();await first;
 assert.deepEqual(rendered,[['Bruno','2026-11-01','2026-11-30']]);assert.equal(nodes['fl-out'].innerHTML,'Bruno|2026-11-01|2026-11-30');
});
test('closing the sheet while loading cannot render into a later view',async()=>{
 let release:()=>void=()=>{};let rendered=false;const nodes:Record<string,any>={'fl-out':{innerHTML:''},'fl-kpis':{innerHTML:''},'fl-pin':{value:'Ana'},'fl-ini':{value:'2026-10-01'},'fl-fim':{value:'2026-10-31'}};
 const ctx:any={$:(id:string)=>nodes[id],periodoFolhaValido:()=>({ini:'2026-10-01',fim:'2026-10-31'}),garantirHistorico:()=>new Promise<void>(r=>{release=r}),htmlFolha:()=>{rendered=true;return ''},kpisFolha:()=>{}};
 runInNewContext(slice('let FOLHA_VIEW_CARGA','/* Presentation only:'),ctx);const p=ctx.gerarFolha();delete nodes['fl-out'];release();await p;assert.equal(rendered,false);
});
