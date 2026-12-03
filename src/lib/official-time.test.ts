import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync('public/operacional/core/hora-oficial-v20261203.js', 'utf8');
const html = readFileSync('public/vip-ponto.html', 'utf8');
const route = readFileSync('src/routes/api/public/hora.ts', 'utf8');
const utc = (value: string) => Date.parse(value);

function fixture(handler: (url: string) => Record<string, string> | null, cachedOffset = 0) {
  const context: any = { window: {}, console };
  runInNewContext(readFileSync('public/operacional/boot/namespace-v20261110-etapa1.js', 'utf8'), context);
  runInNewContext(source, context, { filename: 'hora-oficial-v20261203.js' });
  let deviceMs = utc('2026-12-03T10:00:00.000Z');
  let monoMs = 1000;
  const calls: string[] = [];
  const savedOffsets: number[] = [];
  const service = context.window.PontoProOperacional.obter('core.horaOficial').criar({
    fetch: async (url: string) => {
      calls.push(url);
      monoMs += 100;
      deviceMs += 100;
      const body = handler(url);
      return { ok: Boolean(body), json: async () => body || {} };
    },
    dateNow: () => deviceMs,
    performanceNow: () => monoMs,
    lerOffset: () => cachedOffset,
    salvarOffset: (value: number) => savedOffsets.push(value),
  });
  return {
    service, calls, savedOffsets,
    advanceMono(ms: number) { monoMs += ms; },
    changeDeviceClock(ms: number) { deviceMs += ms; },
  };
}

test('hora oficial: servidor do app é a primeira fonte e mudança no Android não altera a hora da batida', async () => {
  const server = utc('2026-12-03T12:00:00.000Z');
  const f = fixture(url => url === '/api/public/hora' ? { utc_datetime: '2026-12-03T12:00:00.000Z' } : null);
  const state = await f.service.sincronizar();
  assert.equal(state.fonte, 'SERVIDOR_APP');
  assert.equal(state.confiavel, true);
  assert.equal(state.rotulo, 'Hora do servidor');
  assert.equal(state.sincronizadaEm, '2026-12-03T12:00:00.050Z');
  assert.equal(f.service.agora().toISOString(), '2026-12-03T12:00:00.050Z', 'metade do tempo de resposta é compensada');
  assert.deepEqual(f.calls, ['/api/public/hora']);
  assert.equal(f.savedOffsets[0], server - utc('2026-12-03T10:00:00.050Z'));

  f.changeDeviceClock(6 * 60 * 60 * 1000);
  assert.equal(f.service.agora().toISOString(), '2026-12-03T12:00:00.050Z');
  f.advanceMono(1000);
  assert.equal(f.service.agora().toISOString(), '2026-12-03T12:00:01.050Z');
});

test('hora oficial: WorldTimeAPI e TimeAPI são usadas somente como reservas, nessa ordem', async () => {
  const world = fixture(url => url.includes('worldtimeapi.org') ? { utc_datetime: '2026-12-03T12:00:00.000Z' } : null);
  await world.service.sincronizar();
  assert.equal(world.service.fonte(), 'WORLDTIMEAPI');
  assert.equal(world.service.rotulo(), 'Hora oficial (reserva)');
  assert.deepEqual(world.calls, ['/api/public/hora', 'https://worldtimeapi.org/api/timezone/America/Belem']);

  const timeapi = fixture(url => url.includes('timeapi.io') ? { dateTime: '2026-12-03T12:00:00' } : null);
  await timeapi.service.sincronizar();
  assert.equal(timeapi.service.fonte(), 'TIMEAPI');
  assert.equal(timeapi.calls.length, 3);
  assert.equal(timeapi.service.agora().toISOString(), '2026-12-03T12:00:00.050Z');
});

test('hora oficial: falha de uma nova sincronização conserva a âncora oficial já recebida', async () => {
  let available = true;
  const f = fixture(url => available && url === '/api/public/hora' ? { utc_datetime: '2026-12-03T12:00:00.000Z' } : null);
  await f.service.sincronizar();
  available = false;
  const state = await f.service.sincronizar();
  assert.equal(state.confiavel, true);
  assert.equal(state.fonte, 'SERVIDOR_APP');
  assert.equal(f.service.agora().toISOString(), '2026-12-03T12:00:00.350Z', 'as três tentativas decorrem sem saltar para o relógio do aparelho');
});

test('hora oficial: sem qualquer fonte, o fallback local também não salta quando o relógio muda', async () => {
  const f = fixture(() => null);
  const state = await f.service.sincronizar();
  assert.equal(state.confiavel, false);
  assert.equal(state.fonte, 'LOCAL');
  f.changeDeviceClock(24 * 60 * 60 * 1000);
  f.advanceMono(250);
  assert.equal(f.service.agora().toISOString(), '2026-12-03T10:00:00.550Z', '300 ms das tentativas + 250 ms decorridos');
});

test('hora oficial: cada batida nova grava fonte, sincronização e o mesmo instante usado na tela', () => {
  assert.match(html, /fonteHora:HORA_OFICIAL\.fonte\(\),horaSincronizadaEm:HORA_OFICIAL\.sincronizadaEm\(\)/);
  assert.match(html, /criadoEm:agora\.toISOString\(\)/);
  assert.match(html, /fonteHora:HORA_OFICIAL\.fonte\(\),horaSincronizadaEm:HORA_OFICIAL\.sincronizadaEm\(\),criadoEm:getHoraOficial\(\)\.toISOString\(\)/);
  assert.match(html, /\$\{HORA_OFICIAL\.rotulo\(\)\}/);
  assert.ok(source.indexOf("url:'/api/public/hora'") < source.indexOf('worldtimeapi.org'));
  assert.ok(source.indexOf('worldtimeapi.org') < source.indexOf('timeapi.io'));
});

test('hora oficial: endpoint público devolve apenas UTC e fonte, sem cache ou dados privados', () => {
  assert.match(route, /createFileRoute\("\/api\/public\/hora"\)/);
  assert.match(route, /new Date\(\)\.toISOString\(\)/);
  assert.match(route, /cache-control": "no-store, no-cache, must-revalidate/);
  assert.doesNotMatch(route, /supabase|authorization|request\.json|email|pin/i);
});
