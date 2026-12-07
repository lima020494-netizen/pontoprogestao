import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDomainContext } from './operational-domain-harness';

type ScheduleDay = { pin: string; dia: string; tipo: string };
function fixture(days: ScheduleDay[] = [], holidays: string[] = [], factor = 2, weekStart = 1) {
  const employee = { pin: '1234', nome: 'Teste', escala: '6x1', status: 'Ativo', admissao: '2026-10-26' };
  const punches = ['2026-11-01', '2026-11-08'].flatMap(data => ['08:00', '16:00'].map((hora, i) => ({
    pin: employee.pin, data, hora, tipo: i ? 'Saída' : 'Entrada', nsr: `${data}-${i}`,
  })));
  // Estes cenários testam a escala explícita. Sem ela, o DSR móvel da Etapa 2
  // propositalmente neutraliza o fator quando há uma ausência útil na semana.
  const trabalho = ['2026-10-26', '2026-11-02'].flatMap(inicio => Array.from({ length: 6 }, (_, i) => ({
    pin: employee.pin, dia: new Date(Date.parse(inicio + 'T12:00:00Z') + i * 86400000).toISOString().slice(0, 10), tipo: 'Trabalhado',
  })));
  const escala = new Map(trabalho.map(item => [item.dia, item]));
  days.forEach(item => { if (item.pin === employee.pin) escala.set(item.dia, item); });
  const store: Record<string, unknown> = {
    funcionarios: [employee], batidas: punches, ocorrencias: [],
    empregador: { fatorBancoDomFeriado: factor }, config: { inicioSemana: weekStart },
    feriados: holidays.map(data => ({ data, nome: 'Feriado' })),
    escalas: { periodo: { semanaInicio: '2026-10-19', semanaFim: '2026-11-15', folgas: [...escala.values(), ...days.filter(item => item.pin !== employee.pin)] } },
  };
  const original = JSON.stringify(store);
  const domain = createDomainContext({ get: (key: string, fallback: unknown) => store[key] ?? fallback, funcPorPin: () => employee });
  return { domain, store, original, movement: (date = '2026-11-01', planned = 0, worked = 480) => domain.movimentoBancoDia('1234', date, planned, worked) };
}
const dsr = (dia: string, pin = '1234'): ScheduleDay => ({ pin, dia, tipo: 'DSR' });

test('Sunday without another scheduled DSR credits 480 × 2 = 960 minutes', () => {
  assert.equal(fixture().movement().saldo, 960);
});
test('Sunday with Wednesday DSR in the same Monday–Sunday week credits 480 minutes, across month boundary', () => {
  assert.equal(fixture([dsr('2026-10-28')]).movement().saldo, 480);
});
test('Sunday with another DSR follows ordinary planned-load subtraction, not doubled work', () => {
  const f = fixture([dsr('2026-10-28'), { pin: '1234', dia: '2026-11-01', tipo: 'Trabalhado' }]);
  assert.equal(f.movement('2026-11-01', 440, 480).saldo, 40);
  const sheet = f.domain.dadosFolha('1234', '2026-11-01', '2026-11-01');
  assert.equal(sheet.linhas[0].saldo, 40);
  assert.equal(sheet.banco.creditos, 40);
});
test('DSR in the previous or next week never neutralizes this Sunday', () => {
  for (const date of ['2026-10-25', '2026-11-02']) assert.equal(fixture([dsr(date)]).movement().saldo, 960);
});
test('another employee DSR never neutralizes this employee Sunday', () => {
  assert.equal(fixture([dsr('2026-10-28', '5678')]).movement().saldo, 960);
});
test('DSR marked on the worked Sunday itself is not a DSR in another day', () => {
  assert.equal(fixture([dsr('2026-11-01')]).movement().saldo, 960);
});
test('generic and compensatory rest are not presumed to be scheduled DSR', () => {
  for (const tipo of ['Folga', 'Folga Compensada', 'Folga Domingo']) {
    assert.equal(fixture([{ pin: '1234', dia: '2026-10-28', tipo }]).movement().saldo, 960);
  }
});
test('Sunday holiday retains factor 2 even with another scheduled DSR', () => {
  assert.equal(fixture([dsr('2026-10-28')], ['2026-11-01']).movement().saldo, 960);
});
test('weekday holiday retains factor 2 even with scheduled DSR', () => {
  assert.equal(fixture([dsr('2026-10-28')], ['2026-10-30']).movement('2026-10-30').saldo, 960);
});
test('configured factor 1 remains simple on Sundays and holidays', () => {
  assert.equal(fixture([], [], 1).movement().saldo, 480);
  assert.equal(fixture([dsr('2026-10-28')], ['2026-11-01'], 1).movement().saldo, 480);
});
test('ordinary weekday and unworked rest keep their previous neutral behavior', () => {
  const f = fixture([dsr('2026-10-28')]);
  assert.equal(f.movement('2026-10-30', 440, 480).saldo, 40);
  assert.equal(f.movement('2026-11-01', 0, 0).saldo, 0);
});
test('configured Sunday-start week checks its later DSR rather than the previous week', () => {
  assert.equal(fixture([dsr('2026-11-04')], [], 2, 0).movement().saldo, 480);
  assert.equal(fixture([dsr('2026-10-28')], [], 2, 0).movement().saldo, 960);
});
test('retroactive bank opening and current credits reuse the Sunday rule without rewriting records', () => {
  const f = fixture([dsr('2026-10-28')]);
  const bank = f.domain.calcBanco('1234', '2026-11-08', '2026-11-08');
  assert.equal(bank.anterior, 480); // Nov 1 with DSR in its week
  assert.equal(bank.creditos, 960); // Nov 8 without DSR in its week
  assert.equal(bank.debitos, 0);
  assert.equal(bank.atual, 1440);
  const sheet = f.domain.dadosFolha('1234', '2026-11-01', '2026-11-08');
  assert.equal(sheet.banco.creditos, 1440);
  assert.equal(sheet.linhas.reduce((total: number, row: { saldo: number }) => total + row.saldo, 0), 1440);
  assert.equal(JSON.stringify(f.store), f.original, 'all source records and NSRs remain unchanged');
});