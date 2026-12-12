import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Load only in the Bun test runtime; do not inject Bun globals into the web app's types.
const { test, expect } = createRequire(import.meta.url)('bun:test');

// Strict mode exposes the same three failures; normal CI treats them as known failures.
const knownRisk = process.env['PONTO_RISKS_STRICT'] === '1' ? test : test.failing;
const read = (path: string) => readFileSync(path, 'utf8');

function registry(files: string[], extra: Record<string, unknown> = {}) {
  const context: any = { window: {}, console, ...extra };
  runInNewContext(read('public/operacional/boot/namespace-v20261110-etapa1.js'), context);
  for (const file of files) runInNewContext(read(`public/operacional/${file}`), context);
  return context.window.PontoProOperacional;
}

function punch(pin: string, hora: string) {
  return { pin, hora, data: '2026-12-10', tipo: 'Entrada', nsr: '000000001',
    criadoEm: `2026-12-10T${hora}:00-03:00`, fonte: 'SERVIDOR_APP' };
}

async function collision() {
  const modules = registry(['data/fila-offline-v20261110-etapa3.js', 'data/supabase-v20261110-etapa3.js']);
  const stored = new Map<string, any>();
  const writes: any[] = [];
  const originals = [punch('1', '08:00'), punch('2', '08:01')];
  const before = JSON.stringify(originals);
  const cleared: string[] = [];
  const sb = { from(table: string) {
    expect(table).toBe('pontos');
    return { async upsert(rows: any[], options: { onConflict: string }) {
      expect(options.onConflict).toBe('email_dono,nsr');
      // PostgREST conflict-key semantics, across two independently successful requests.
      for (const row of rows) {
        writes.push(row);
        stored.set(`${row.email_dono}|${row.nsr}`, row);
      }
      return { data: [], error: null };
    } };
  } };
  const results = [];
  for (const original of originals) {
    const S: any = { sb, getConta: () => 'empresa-a@example.invalid',
      filaListar: async () => [original], pendentesLS: () => [], get: () => [original],
      filaRemover: async (nsrs: string[]) => { cleared.push(...nsrs); }, salvaPendentes: () => {},
      chk: (r: any) => { if (r.error) throw r.error; }, setNuvemOk: () => {}, atualizaStatus: () => {} };
    Object.assign(S, modules.obter('data.supabase').criar(S));
    const queue = modules.obter('data.fila-offline').criar(S);
    results.push(await queue.sincronizarPendentes());
  }
  return { originals, before, stored, writes, results, cleared };
}

function clock() {
  let mono = 0;
  let online = true;
  const modules = registry(['core/hora-oficial-v20261203.js']);
  const service = modules.obter('core.horaOficial').criar({
    performanceNow: () => mono, dateNow: () => Date.parse('2026-12-10T12:00:00Z'),
    lerOffset: () => 0, salvarOffset: () => {},
    fetch: async () => ({ ok: online, json: async () => ({ utc_datetime: '2026-12-10T12:00:00Z' }) }),
  });
  return { service, ageOffline() { online = false; mono += 365 * 24 * 60 * 60 * 1000; } };
}

async function delayedWrite(switchCompany: boolean) {
  let company = 'empresa-a@example.invalid';
  const timers = new Map<number, () => Promise<unknown>>();
  let next = 0;
  const modules = registry(['data/supabase-v20261110-etapa3.js'], {
    setTimeout: (fn: () => Promise<unknown>, delay: number) => {
      expect(delay).toBe(400); timers.set(++next, fn); return next;
    },
    clearTimeout: (id: number) => timers.delete(id),
  });
  const writes: any[] = [];
  const original = { razao: 'Empresa A', cnpj: 'ficticio-a' };
  const before = JSON.stringify(original);
  const S: any = {
    getConta: () => company,
    sb: { from: (table: string) => {
      expect(table).toBe('empregador');
      return { upsert: async (row: any) => { writes.push(row); return { error: null }; } };
    } },
    chk: (r: any) => { if (r.error) throw r.error; },
    cacheEstavelInvalidar: async () => {}, setNuvemOk: () => {},
  };
  Object.assign(S, modules.obter('data.supabase').criar(S));
  S.nuvemPush('empregador', original);
  expect(writes).toHaveLength(0);
  expect(timers.size).toBe(1);
  if (switchCompany) company = 'empresa-b@example.invalid';
  for (const callback of timers.values()) await callback();
  return { writes, original, before };
}

knownRisk('P1 [falha esperada]: dois terminais devem preservar duas marcações diferentes com NSR coincidente', async () => {
  const f = await collision();
  expect(f.results).toEqual([1, 1]);
  expect(f.writes).toHaveLength(2);
  expect(f.writes[0].dados.pin).not.toBe(f.writes[1].dados.pin);
  expect(f.cleared).toEqual(['000000001', '000000001']);
  expect(JSON.stringify(f.originals)).toBe(f.before);
  // Today there is only one persisted row although both queues report success.
  expect(f.stored.size).toBe(2);
});

knownRisk('P2 [falha esperada]: uma âncora sem renovação por um ano não deve permanecer confiável', async () => {
  const f = clock();
  expect((await f.service.sincronizar()).confiavel).toBe(true);
  const anchor = f.service.sincronizadaEm();
  f.ageOffline();
  const state = await f.service.sincronizar();
  expect(state.sincronizadaEm).toBe(anchor);
  expect(f.service.agora().toISOString()).toBe('2027-12-10T12:00:00.000Z');
  // This long outage demonstrates missing expiry, not a proposed production TTL.
  expect(state.confiavel).toBe(false);
});

test('P3 [corrigido na Etapa 1]: gravação agendada na empresa A não é enviada à empresa B', async () => {
  const f = await delayedWrite(true);
  expect(f.writes).toHaveLength(1);
  expect(JSON.stringify(f.original)).toBe(f.before);
  expect(f.writes[0].dados).toEqual(f.original);
  expect(f.writes[0].email_dono).toBe('empresa-a@example.invalid');
});

test('controle P1: reenvio da mesma marcação mantém chave e conteúdo, sem criar outra marcação', async () => {
  const f = await collision();
  const row = f.writes[0];
  const retry = new Map<string, unknown>();
  for (const copy of [row, row]) retry.set(`${copy.email_dono}|${copy.nsr}`, copy.dados);
  expect(retry.size).toBe(1);
  expect([...retry.values()]).toEqual([f.originals[0]]);
});

test('controle P2: âncora recém-sincronizada tem fonte e instante oficiais', async () => {
  const f = clock();
  expect((await f.service.sincronizar()).confiavel).toBe(true);
  expect(f.service.fonte()).toBe('SERVIDOR_APP');
  expect(f.service.agora().toISOString()).toBe('2026-12-10T12:00:00.000Z');
});

test('controle P3: sem troca de empresa a gravação agendada permanece na empresa A', async () => {
  const f = await delayedWrite(false);
  expect(f.writes).toHaveLength(1);
  expect(f.writes[0].email_dono).toBe('empresa-a@example.invalid');
  expect(f.writes[0].dados).toEqual(f.original);
});
function dataModules(company: { atual: string }, extra: Record<string, unknown> = {}) {
  const timers = new Map<number, () => unknown>();
  let next = 0;
  const modules = registry(['data/fila-offline-v20261110-etapa3.js', 'data/supabase-v20261110-etapa3.js'], {
    setTimeout: (fn: () => unknown) => { timers.set(++next, fn); return next; },
    clearTimeout: (id: number) => timers.delete(id), ...extra,
  });
  return { modules, timers };
}

test('P3: trocar de empresa cancela o temporizador e grava já na empresa de origem', async () => {
  const company = { atual: 'empresa-a@example.invalid' };
  const { modules, timers } = dataModules(company);
  const writes: any[] = [];
  const S: any = { getConta: () => company.atual, getUsuario: () => 'gestor@example.invalid',
    sb: { from: () => ({ upsert: async (row: any) => { writes.push(row); return { error: null }; } }) },
    chk: (r: any) => { if (r.error) throw r.error; }, cacheEstavelInvalidar: async () => {}, setNuvemOk: () => {} };
  Object.assign(S, modules.obter('data.supabase').criar(S));
  S.nuvemPush('empregador', { razao: 'Empresa A' });
  expect(await S.encerrarConta()).toBe(1);
  expect(timers.size).toBe(0);
  company.atual = 'empresa-b@example.invalid';
  expect(writes.map(w => w.email_dono)).toEqual(['empresa-a@example.invalid']);
});

test('P3: resposta de leitura iniciada antes da troca é descartada', async () => {
  const company = { atual: 'empresa-a@example.invalid' };
  const { modules } = dataModules(company);
  let liberar: (v: unknown) => void = () => {};
  const batidas: any[] = [];
  const S: any = { getConta: () => company.atual, getNuvemDesde: () => '2026-12-01', addDias: (d: string) => d,
    get: (k: string) => k === 'batidas' ? batidas : [], set: (_k: string, v: any) => { batidas.splice(0, batidas.length, ...v); },
    sb: {} };
  Object.assign(S, modules.obter('data.supabase').criar(S));
  S.lerPontosNuvem = () => new Promise(r => { liberar = r; });
  const carga = S.garantirHistorico('2026-11-01');
  await S.encerrarConta();
  liberar([{ nsr: '000000009', dados: { nsr: '000000009', pin: '1' } }]);
  await carga;
  expect(batidas).toHaveLength(0);
});

test('P3: sincronização da fila usa a empresa em que começou mesmo se a troca ocorrer no meio', async () => {
  const company = { atual: 'empresa-a@example.invalid' };
  const { modules } = dataModules(company);
  const rows: any[] = [];
  const removed: any[] = [];
  const S: any = { getConta: () => company.atual, IDB: { mem: [] }, localStorage: { getItem: () => null, setItem: () => {} },
    filaListar: async (conta: string) => { expect(conta).toBe('empresa-a@example.invalid'); return [punch('1', '08:00')]; },
    get: () => [], chk: (r: any) => r, setNuvemOk: () => {}, atualizaStatus: () => {},
    sb: { from: () => ({ upsert: async (r: any[]) => { company.atual = 'empresa-b@example.invalid'; rows.push(...r); return { error: null }; } }) } };
  Object.assign(S, modules.obter('data.supabase').criar(S));
  const fila = modules.obter('data.fila-offline').criar(S);
  Object.assign(S, fila, { filaListar: S.filaListar, filaRemover: async (n: string[], conta: string) => removed.push([n, conta]) });
  expect(await fila.sincronizarPendentes()).toBe(1);
  expect(rows[0].email_dono).toBe('empresa-a@example.invalid');
  expect(removed).toEqual([[['000000001'], 'empresa-a@example.invalid']]);
});

test('P3: fila offline grava por empresa e informa se a marcação ficou no aparelho', async () => {
  const company = { atual: 'empresa-a@example.invalid' };
  const { modules } = dataModules(company);
  const stored: any[] = [];
  const ls = new Map<string, string>();
  const S: any = { getConta: () => company.atual, IDB: { mem: [] },
    localStorage: { getItem: (k: string) => ls.get(k) ?? null, setItem: (k: string, v: string) => ls.set(k, v) } };
  Object.assign(S, modules.obter('data.fila-offline').criar(S));
  S.idbTx = async (_m: string, fn: (s: any) => void) => fn({ put: (x: any) => stored.push(x) });
  expect(await S.filaAdd(punch('1', '08:00'))).toBe(true);
  expect(stored[0]).toMatchObject({ id: 'empresa-a@example.invalid|000000001', conta: 'empresa-a@example.invalid' });
  S.idbTx = async () => { throw new Error('sem IDB'); };
  expect(await S.filaAdd(punch('2', '08:01'), 'empresa-a@example.invalid')).toBe(true);
  expect(S.pendentesLS('empresa-a@example.invalid')).toEqual(['000000001']);
  expect(S.pendentesLS('empresa-b@example.invalid')).toEqual([]);
});
