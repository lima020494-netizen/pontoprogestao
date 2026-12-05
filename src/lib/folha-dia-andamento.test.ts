import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDomainContext } from './operational-domain-harness.ts';

const f = { pin: '1', nome: 'Maria de Nazaré Barros', escala: '6x1', status: 'Ativo', admissao: '2026-11-01' };

test('folha emitida hoje antes do expediente: hoje fica em andamento, ontem sem batida segue falta', () => {
  const data: Record<string, any> = { batidas: [], empregador: { hEntrada: '08:00' }, ocorrencias: [] };
  // 04/12/2026 06:48 em America/Belem (UTC-3)
  const ctx: any = createDomainContext({ get: (k: string, d: unknown) => data[k] ?? d, funcPorPin: () => f, agora: () => new Date('2026-12-04T09:48:00Z') });
  const folha = ctx.dadosFolha('1', '2026-12-03', '2026-12-04');
  const [ontem, hoje] = folha.linhas;
  assert.ok(ontem.previsto > 0 && hoje.previsto > 0);
  assert.equal(ontem.ocorrencia, 'FALTA');
  assert.equal(hoje.ocorrencia, 'DIA EM ANDAMENTO');
  assert.equal(hoje.saldo, 0);
  assert.equal(folha.tot.faltas, 1);
  assert.equal(folha.tot.faltantes, ontem.previsto);
});

test('dia atual é calculado no fuso America/Belem, não em UTC', () => {
  const data: Record<string, any> = { batidas: [], empregador: {}, ocorrencias: [] };
  // 05/12 01:00 UTC = 04/12 22:00 em Belém: 04/12 ainda é hoje
  const ctx: any = createDomainContext({ get: (k: string, d: unknown) => data[k] ?? d, funcPorPin: () => f, agora: () => new Date('2026-12-05T01:00:00Z') });
  assert.equal(ctx.diaEmAndamento('1', '2026-12-04'), true);
  assert.equal(ctx.diaEmAndamento('1', '2026-12-03'), false);
});
