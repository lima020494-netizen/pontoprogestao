import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createDomainContext, operationalSlice } from './operational-domain-harness';

const employee = { pin: '1', nome: 'Colaboradora Sem Escala', escala: '6x1', status: 'Ativo', admissao: '2026-11-23', inicioVigenciaBancoHoras: '2026-11-23' };
const punches = [
  { pin: '1', data: '2026-11-29', hora: '08:00', tipo: 'Entrada', nsr: '1' },
  { pin: '1', data: '2026-11-29', hora: '16:00', tipo: 'Saída', nsr: '2' },
];

function fixture(closedUntil = '') {
  const store: Record<string, any> = {
    funcionarios: [employee], batidas: [...punches], ocorrencias: [], feriados: [], escalas: {},
    empregador: { fatorBancoDomFeriado: 2 }, dsr_presumidos: {}, ponto_fechamento: closedUntil ? { ate: closedUntil } : {},
  };
  const logs: string[] = [], modals: string[] = [];
  const nodes: Record<string, any> = {
    'pf-ate': { value: '2026-11-30' },
    'pf-erro': { textContent: '', classList: { remove() {} } },
    'pr-motivo': { value: '' },
    'pr-erro': { textContent: '', classList: { remove() {} } },
  };
  let packages = 0;
  const context = createDomainContext({
    get: (key: string, fallback: unknown) => store[key] ?? fallback,
    set: (key: string, value: unknown) => { store[key] = value; },
    funcPorPin: () => employee,
    hojeISO: () => '2026-12-07',
    getHoraOficial: () => new Date('2026-12-07T12:00:00Z'),
    GERENCIADOR: { nome: 'Gestor Fictício', funcao: 'Gerente' },
    $: (id: string) => nodes[id],
    abrirModal: (html: string) => { modals.push(html); }, fecharModal: () => {}, atualizarStatusFechamento: () => {},
    log: (message: string) => { logs.push(message); }, toast: () => {},
    ABA: 'folha', SUB: '', navegarGestor: () => {}, renderGestaoBatidas: () => {},
  });
  context.RELATORIOS_NUCLEO = { gerarPacoteContador: async () => { packages++; } };
  vm.runInContext(
    operationalSlice('function abrirFechamentoPacote(', 'function oferecerReaberturaFechamento(') +
    operationalSlice('function oferecerReaberturaFechamento(', '/* ============================== GESTOR — ABAS'),
    context,
  );
  return { store, logs, modals, nodes, context, generated: () => packages };
}

test('closing date locks the closing day and earlier dates, never later dates', () => {
  const { context } = fixture('2026-11-30');
  assert.equal(context.pontoFechadoAte(), '2026-11-30');
  assert.equal(context.diaFechado('2026-11-29'), true);
  assert.equal(context.diaFechado('2026-11-30'), true);
  assert.equal(context.diaFechado('2026-12-01'), false);
  assert.equal(context.periodoTemDiaFechado('2026-12-01', '2026-12-31'), false);
  assert.equal(context.periodoTemDiaFechado('2026-11-25', '2026-12-31'), true);
});

test('package review lists the presumed DSR and suggests the month end without forcing closure', () => {
  const { context, modals, generated } = fixture();
  context.abrirFechamentoPacote({ ini: '2026-11-01', fim: '2026-11-30' });
  assert.match(modals[0]!, /id="pf-ate" value="2026-11-30"/);
  assert.match(modals[0]!, /1 DSR presumido pra revisar/);
  assert.match(modals[0]!, /Colaboradora Sem Escala · 23\/11\/2026/);
  assert.match(modals[0]!, /Gerar sem fechar/);
  assert.equal(generated(), 0, 'opening the review never generates or closes by itself');
});

test('confirmed closing consolidates the presumed DSR with audit and then generates the package', async () => {
  const { context, store, logs, generated } = fixture();
  context.window.__fechamentoPacote = { ini: '2026-11-01', fim: '2026-11-30' };
  await context.confirmarFechamentoPacote();
  assert.equal(store['ponto_fechamento'].ate, '2026-11-30');
  const saved = store['dsr_presumidos']['1|2026-11-23'];
  assert.equal(saved.consolidado, true);
  assert.equal(saved.consolidadoAte, '2026-11-30');
  assert.equal(saved.por, 'Gestor Fictício');
  assert.ok(logs.some(line => line.includes('DSR presumido consolidado no fechamento')));
  assert.ok(logs.some(line => line.includes('Ponto fechado até 30/11/2026')));
  assert.equal(generated(), 1);
  assert.equal(context.dadosFolha('1', '2026-11-23', '2026-11-23').linhas[0].ocorrencia, 'DSR');
  assert.equal(JSON.stringify(store['batidas']), JSON.stringify(punches), 'closing never rewrites punches or NSRs');
});

test('closing requires an identified manager and a date inside the suggested package month', async () => {
  const { context, store, nodes, generated } = fixture();
  context.GERENCIADOR = null;
  context.window.__fechamentoPacote = { ini: '2026-11-01', fim: '2026-11-30' };
  await context.confirmarFechamentoPacote();
  assert.equal(store['ponto_fechamento'].ate, undefined);
  assert.match(nodes['pf-erro'].textContent, /Painel do Gestor/);
  context.GERENCIADOR = { nome: 'Gestor Fictício' };
  nodes['pf-ate'].value = '2026-12-01';
  await context.confirmarFechamentoPacote();
  assert.equal(store['ponto_fechamento'].ate, undefined);
  assert.match(nodes['pf-erro'].textContent, /até o fim do mês/);
  assert.equal(generated(), 0);
});

test('trying to adjust a closed day offers reopening and no unauthenticated caller can reopen', () => {
  const { context, modals } = fixture('2026-11-30');
  assert.equal(context.oferecerReaberturaFechamento('2026-12-01'), false);
  assert.equal(context.oferecerReaberturaFechamento('2026-11-29'), true);
  assert.match(modals.at(-1)!, /Período fechado\. Reabrir\?/);
  context.GERENCIADOR = null;
  assert.equal(context.oferecerReaberturaFechamento('2026-11-29'), true);
  assert.equal(modals.length, 1, 'no reopening dialog or action is offered without a manager');
});

test('reopening requires a reason, records audit and makes the consolidated DSR reviewable again', () => {
  const { context, store, nodes, logs } = fixture();
  context.window.__fechamentoPacote = { ini: '2026-11-01', fim: '2026-11-30' };
  return context.confirmarFechamentoPacote().then(() => {
    assert.equal(context.oferecerReaberturaFechamento('2026-11-23'), true);
    nodes['pr-motivo'].value = 'abc';
    context.confirmarReaberturaPonto();
    assert.equal(store['ponto_fechamento'].ate, '2026-11-30');
    assert.match(nodes['pr-erro'].textContent, /mín. 5 caracteres/);
    nodes['pr-motivo'].value = 'Correção autorizada pelo responsável';
    context.confirmarReaberturaPonto();
    assert.equal(store['ponto_fechamento'].ate, '');
    assert.equal(store['ponto_fechamento'].ultimoFechadoAte, '2026-11-30');
    assert.equal(store['ponto_fechamento'].historico.at(-1).acao, 'reabertura');
    assert.equal(store['ponto_fechamento'].historico.at(-1).motivo, 'Correção autorizada pelo responsável');
    assert.ok(logs.some(line => line.includes('Ponto reaberto') && line.includes('Correção autorizada pelo responsável')));
    assert.equal(context.dsrPresumidoDia('1', '2026-11-23').consolidado, false);
    assert.equal(context.dadosFolha('1', '2026-11-23', '2026-11-23').tot.faltas, 0);
  });
});

test('closed manual adjustment returns before allocating NSR or changing any punch', () => {
  const { context, store } = fixture('2026-11-30');
  let allocations = 0;
  context.TIPOS = ['Entrada', 'Saída Intervalo', 'Entrada Intervalo', 'Saída'];
  context.proximoNSR = () => { allocations++; return '3'; };
  vm.runInContext(operationalSlice('function registrarBatidaManual(', 'function camposQuatroBatidas('), context);
  const error = context.registrarBatidaManual({ pin: '1', data: '2026-11-23', hora: '08:00', tipo: 'Entrada', motivo: 'Ajuste autorizado', autorizadoPor: 'Gestor', simular: true });
  assert.equal(error, 'Período fechado. Reabrir?');
  assert.equal(allocations, 0);
  assert.equal(JSON.stringify(store['batidas']), JSON.stringify(punches));
});

test('generating without closing leaves the date and presumed DSR unchanged', () => {
  const { context, store, generated } = fixture();
  context.gerarSemFecharPacote();
  assert.equal(store['ponto_fechamento'].ate, undefined);
  assert.deepEqual(store['dsr_presumidos'], {});
  assert.equal(generated(), 1);
});
