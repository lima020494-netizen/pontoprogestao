import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDomainContext } from './operational-domain-harness';

type Punch = { pin: string; data: string; hora: string; tipo: string; nsr: string };
const employee = { pin: '1', nome: 'Colaboradora sem escala', escala: '6x1', status: 'Ativo', admissao: '2026-11-02', inicioVigenciaBancoHoras: '2026-11-02' };
const sundayPunch: Punch[] = [
  { pin: '1', data: '2026-11-08', hora: '08:00', tipo: 'Entrada', nsr: '1' },
  { pin: '1', data: '2026-11-08', hora: '16:00', tipo: 'Saída', nsr: '2' },
];

function fixture(overrides: Record<string, unknown> = {}) {
  const store: Record<string, any> = {
    funcionarios: [employee], batidas: [...sundayPunch], ocorrencias: [], feriados: [], escalas: {},
    empregador: { fatorBancoDomFeriado: 2 }, dsr_presumidos: {}, ...overrides,
  };
  const original = JSON.stringify(store['batidas']);
  const domain = createDomainContext({
    get: (key: string, fallback: unknown) => store[key] ?? fallback,
    funcPorPin: (pin: string) => store['funcionarios'].find((f: any) => f.pin === pin),
    hojeISO: () => '2026-11-09',
  });
  return { store, domain, original };
}

test('without a schedule, the first eligible weekday absence becomes immediate presumed DSR', () => {
  const { domain, store, original } = fixture();
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02')?.data, '2026-11-02');
  assert.equal(domain.previstoDia(employee, '2026-11-02'), 0);
  const sheet = domain.dadosFolha('1', '2026-11-02', '2026-11-08');
  assert.equal(sheet.linhas[0].ocorrencia, 'DSR PRESUMIDO');
  assert.equal(sheet.linhas[0].saldo, 0);
  assert.equal(sheet.tot.faltas, 5, 'Tuesday through Saturday remain absences');
  assert.equal(JSON.stringify(store['batidas']), original, 'no fiscal punch or NSR is created or changed');
});

test('only one presumed DSR exists per Monday–Sunday week and Sunday is not doubled', () => {
  const { domain } = fixture();
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02')?.consolidado, false);
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-03'), null);
  assert.equal(domain.movimentoBancoDia('1', '2026-11-08', 0, 480).saldo, 480);
  const bank = domain.calcBanco('1', '2026-11-02', '2026-11-08');
  assert.equal(bank.creditos, 480);
  assert.equal(bank.debitos, 0);
});

test('a formal occurrence is not overwritten and the next empty weekday can be presumed', () => {
  const { domain } = fixture({ ocorrencias: [{ pin: '1', data: '2026-11-02', tipo: 'Atestado médico' }] });
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02'), null);
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-03')?.data, '2026-11-03');
});

test('a holiday and days without planned work are not eligible presumed DSR', () => {
  const fiveTwo = { ...employee, escala: '5x2' };
  const { domain } = fixture({ funcionarios: [fiveTwo], feriados: [{ data: '2026-11-02', nome: 'Feriado' }] });
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02'), null);
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-03')?.data, '2026-11-03');
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-07'), null, 'Saturday has no planned work in 5x2');
});

test('any explicit schedule entry for that employee in the week disables presumed DSR', () => {
  const { domain } = fixture({ escalas: { semana: { semanaInicio: '2026-11-02', semanaFim: '2026-11-08', folgas: [{ pin: '1', dia: '2026-11-04', tipo: 'Trabalhado' }] } } });
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02'), null);
  assert.equal(domain.movimentoBancoDia('1', '2026-11-08', 0, 480).saldo, 960);
  assert.equal(domain.dadosFolha('1', '2026-11-02', '2026-11-02').linhas[0].ocorrencia, 'FALTA');
});

test('another employee schedule does not disable this employee presumed DSR', () => {
  const { domain } = fixture({ escalas: { semana: { semanaInicio: '2026-11-02', semanaFim: '2026-11-08', folgas: [{ pin: '2', dia: '2026-11-04', tipo: 'DSR' }] } } });
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02')?.data, '2026-11-02');
});

test('undoing the presumed DSR restores that absence and the Sunday factor, without moving another absence', () => {
  const { domain } = fixture({ dsr_presumidos: { '1|2026-11-02': { pin: '1', data: '2026-11-02', desfeito: true } } });
  assert.equal(domain.dsrPresumidoSemana('1', '2026-11-08'), null);
  assert.equal(domain.previstoDia(employee, '2026-11-02'), 440);
  assert.equal(domain.dadosFolha('1', '2026-11-02', '2026-11-02').linhas[0].ocorrencia, 'FALTA');
  assert.equal(domain.movimentoBancoDia('1', '2026-11-08', 0, 480).saldo, 960);
});

test('a consolidated presumed DSR remains definitive and is listed once for closing review', () => {
  const { domain } = fixture({ dsr_presumidos: { '1|2026-11-02': { pin: '1', data: '2026-11-02', consolidado: true } } });
  assert.equal(domain.dsrPresumidoDia('1', '2026-11-02')?.consolidado, true);
  assert.equal(domain.dadosFolha('1', '2026-11-02', '2026-11-02').linhas[0].ocorrencia, 'DSR');
  assert.equal(domain.dsrPresumidosPeriodo('2026-11-02', '2026-11-08').length, 1);
});

test('without Sunday work there is no presumed DSR, even with past absences', () => {
  const { domain } = fixture({ batidas: [] });
  assert.equal(domain.dsrPresumidoSemana('1', '2026-11-08'), null);
  assert.equal(domain.dadosFolha('1', '2026-11-02', '2026-11-03').tot.faltas, 2);
});

test('treatment shows presumed DSR in purple and never as a pending absence', () => {
  const { domain } = fixture();
  const row = domain.triagemTratamentoDia(employee, '2026-11-02', '2026-11-09');
  assert.equal(row.st.cor, 'purple');
  assert.equal(row.st.titulo, 'DSR presumido');
  assert.equal(row.st.pendente, false);
  assert.equal(row.st.falta, false);
});
