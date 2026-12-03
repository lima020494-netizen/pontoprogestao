import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync('public/vip-ponto.html', 'utf8');
const sw = readFileSync('public/ponto-offline-sw.js', 'utf8');
const register = readFileSync('public/ponto-offline-register.js', 'utf8');
const read = (path: string) => readFileSync(`public/${path}`, 'utf8');

const essential = [
  'supabase-2.117.3.min.js',
  'operacional/boot/namespace-v20261110-etapa1.js',
  'operacional/core/formatos-v20261110-etapa1.js',
  'operacional/core/hora-oficial-v20261203.js',
  'operacional/boot/contexto-v20261110-etapa1.js',
  'operacional/boot/compatibilidade-v20261110-etapa1.js',
  'operacional/domain/escala-v20261110-etapa2.js',
  'operacional/domain/jornada-v20261110-etapa2.js',
  'operacional/domain/nucleo-v20261110-etapa2.js',
  'operacional/data/armazenamento-v20261110-etapa3.js',
  'operacional/data/indexeddb-v20261110-etapa3.js',
  'operacional/data/fila-offline-v20261110-etapa3.js',
  'operacional/data/supabase-v20261110-etapa3.js',
  'operacional/data/nucleo-v20261110-etapa3.js',
  'operacional/features/quiosque/quiosque-v20261203.js',
];
// Loaded only when the employee taps the portal in the light kiosk (sheet on screen, no PDF), but precached for offline use.
const portalOnDemand = [
  'operacional/domain/ocorrencias-v20261110-etapa2.js',
  'operacional/domain/banco-v20261110-etapa2.js',
  'operacional/reports/documentos-v20261110-etapa4.js',
  'operacional/reports/folha-v20261110-etapa4.js',
  'operacional/features/portal/portal-colaborador-v20261203.js',
  'operacional/reports/nucleo-v20261110-etapa4.js',
];
const managerOnly = [
  'qrcode-generator.min.js',
  'operacional/domain/ocorrencias-v20261110-etapa2.js',
  'operacional/domain/banco-v20261110-etapa2.js',
  'operacional/domain/painel-dia-v20261114.js',
  'operacional/domain/painel-periodo-v20261118.js',
  'operacional/domain/painel-executivo-v20261123.js',
  'operacional/reports/documentos-v20261110-etapa4.js',
  'operacional/reports/folha-v20261110-etapa4.js',
  'operacional/reports/fiscal-v20261110-etapa4.js',
  'operacional/reports/exportacoes-v20261110-etapa4.js',
  'operacional/features/portal/portal-colaborador-v20261203.js',
  'operacional/features/gestor/intervalo-refeicao-v20261202.js',
  'operacional/reports/relatorios-analiticos-v20261120.js',
  'operacional/reports/nucleo-v20261110-etapa4.js',
  'operacional/gestor/matriz-escala-v20261112.js',
  'operacional/gestor/seletor-periodo-v20261118.js',
  'operacional/gestor/colaboradores-v20261121.js',
  'operacional/gestor/visao-movel-v20261125.js',
  'operacional/gestor/layout-mobile-v20261203.js',
];

test('Quiosque Leve: only the terminal mode selects the reduced boot and disables visual effects', () => {
  assert.match(html, /MODO_QUIOSQUE_LEVE=new URLSearchParams\(location\.search\)\.get\('modo'\)==='quiosque'/);
  assert.match(html, /classList\.toggle\('quiosque-leve',MODO_QUIOSQUE_LEVE\)/);
  assert.match(html, /\.quiosque-leve \*,\.quiosque-leve \*::before,\.quiosque-leve \*::after\{animation:none!important;transition:none!important/);
  assert.match(html, /\.quiosque-leve \.login-manual-link\{display:none!important\}/);
  assert.doesNotMatch(html, /\.quiosque-leve \.kiosk-portal-action/);
  assert.match(html, /let RELATORIOS_NUCLEO=MODO_QUIOSQUE_LEVE\?null:/);
  assert.match(html, /const VISAO_MOVEL=MODO_QUIOSQUE_LEVE\?null:/);
  assert.match(html, /const MATRIZ_ESCALA=MODO_QUIOSQUE_LEVE\?null:/);
});

test('Quiosque Leve: manager, reports, schedule editor, portal and export modules are conditional', () => {
  for (const path of essential) {
    assert.ok(html.includes(`<script src="/${path}"></script>`), `${path} deve continuar no boot essencial`);
    assert.ok(sw.includes(`'/${path}'`), `${path} deve continuar no pacote offline essencial`);
  }
  for (const path of managerOnly) {
    assert.ok(!html.includes(`<script src="/${path}"></script>`), `${path} não pode ser script estático`);
    assert.ok(html.includes(`carregarModuloGestor('/${path}')`), `${path} deve ficar condicionado ao Gestor`);
    assert.ok(!html.includes(`<link rel="preload" as="script" href="/${path}"/>`), `${path} não pode ter preload no Quiosque`);
  }
  assert.doesNotMatch(html, /^<link rel="stylesheet" href="\/operacional\/gestor\/layout-mobile-v20261203\.css"\/>$/m);
  assert.match(html, /if\(!MODO_QUIOSQUE_LEVE\)PontoProOperacional\.obter\('gestor\.colaboradores'\)\.iniciar/);
});

test('Quiosque Leve: the reduced domain retains civil overnight journeys without loading bank or panels', () => {
  const context: any = { window: {}, console };
  for (const path of [
    'operacional/boot/namespace-v20261110-etapa1.js',
    'operacional/core/formatos-v20261110-etapa1.js',
    'operacional/domain/escala-v20261110-etapa2.js',
    'operacional/domain/jornada-v20261110-etapa2.js',
    'operacional/domain/nucleo-v20261110-etapa2.js',
  ]) runInNewContext(read(path), context, { filename: path });
  const punches = [
    { pin: '1234', data: '2026-12-02', jornada: '2026-12-02', hora: '22:00', tipo: 'Entrada', nsr: '000000001' },
    { pin: '1234', data: '2026-12-03', jornada: '2026-12-02', hora: '05:00', tipo: 'Saída', nsr: '000000002' },
  ];
  const original = JSON.stringify(punches);
  const data: Record<string, any> = {
    batidas: punches,
    escalas: { semana: { semanaInicio: '2026-11-30', semanaFim: '2026-12-06', folgas: [{ pin: '1234', dia: '2026-12-02', tipo: 'Trabalhado', horarioEntrada: '22:00' }] } },
  };
  const api = context.window.PontoProOperacional.obter('domain.nucleo').criar({ get: (key: string, fallback: unknown) => data[key] ?? fallback, cargaEscala: () => 440 });
  assert.equal(api.horarioEscala('1234', '2026-12-02'), '22:00');
  assert.deepEqual(Array.from(api.batidasJornada('1234', '2026-12-02'), (row: any) => row.nsr), ['000000001', '000000002']);
  assert.equal(api.calcBanco, undefined);
  assert.equal(api.calcularPainelDia, undefined);
  assert.equal(JSON.stringify(punches), original);
});

test('Quiosque Leve: queue retry and reconnect remain active while manager refresh is gated', () => {
  assert.match(html, /setInterval\(\(\)=>\{if\(CONTA\)sincronizarPendentes\(\);\},120000\)/);
  assert.match(html, /window\.addEventListener\('online',async\(\)=>\{await sincronizarPendentes\(\);if\(CONTA&&!CARREGANDO\)await carregarNuvem\(true\);\}\)/);
  assert.match(html, /function mostrarCentralGestor\(\)\{\s*if\(MODO_QUIOSQUE_LEVE\)return;/);
  assert.match(html, /if\(!MODO_QUIOSQUE_LEVE\)relogioGestor=setInterval\(atualizarPainelExecutivo,30000\)/);
  assert.doesNotMatch(html, /postgres_changes|\.channel\s*\(/);
});

test('Quiosque Leve: service worker installs only essentials and caches manager assets on explicit manager boot', async () => {
  const handlers = new Map<string, (event: any) => void>();
  const batches: string[][] = [];
  const cache = { addAll: async (assets: string[]) => { batches.push([...assets]); } };
  const context: any = {
    URL, console,
    self: {
      location: { origin: 'https://preview.example' },
      addEventListener: (name: string, handler: (event: any) => void) => handlers.set(name, handler),
      skipWaiting: async () => {}, clients: { claim: async () => {} },
    },
    caches: { open: async () => cache },
  };
  runInNewContext(sw, context);
  let install!: Promise<void>;
  handlers.get('install')?.({ waitUntil: (promise: Promise<void>) => { install = promise; } });
  await install;
  assert.equal(batches.length, 1);
  for (const path of essential) assert.ok(batches[0]!.includes(`/${path}`), path);
  for (const path of portalOnDemand) assert.ok(batches[0]!.includes(`/${path}`), path);
  for (const path of managerOnly.filter(p => !portalOnDemand.includes(p))) assert.ok(!batches[0]!.includes(`/${path}`), path);
  for (const path of ['jspdf-2.5.1.umd.min.js', 'jspdf.plugin.autotable.min.js', 'jszip-3.10.1.min.js', 'xlsx-0.18.5.full.min.js']) assert.ok(!batches[0]!.includes(`/${path}`), path);
  let manager!: Promise<void>;
  handlers.get('message')?.({ data: { type: 'CACHE_MANAGER_ASSETS' }, waitUntil: (promise: Promise<void>) => { manager = promise; } });
  await manager;
  assert.equal(batches.length, 2);
  for (const path of managerOnly.filter(p => !portalOnDemand.includes(p))) assert.ok(batches[1]!.includes(`/${path}`), path);
  for (const path of ['jspdf-2.5.1.umd.min.js', 'jspdf.plugin.autotable.min.js', 'jszip-3.10.1.min.js', 'xlsx-0.18.5.full.min.js']) assert.ok(batches[1]!.includes(`/${path}`), path);
  assert.doesNotMatch(batches.flat().join('\n'), /\/api\/|\/rest\/|\/auth\/|pontos_pendentes/);
});

test('Quiosque Leve: visual observers never start, while manager boot requests its offline package', async () => {
  const run = async (light: boolean) => {
    let observers = 0;
    const messages: any[] = [];
    const context: any = {
      Promise, WeakSet, console,
      document: { documentElement: { classList: { contains: () => light } }, querySelectorAll: () => [], body: {} },
      navigator: { serviceWorker: { register: async () => ({}), ready: Promise.resolve({ active: { postMessage: (message: any) => messages.push(message) } }) } },
      MutationObserver: class { constructor() { observers++; } observe() {} },
      ResizeObserver: class { observe() {} }, requestAnimationFrame: () => {},
    };
    runInNewContext(register, context);
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    return { observers, messages };
  };
  const kiosk = await run(true);
  assert.equal(kiosk.observers, 0); assert.equal(kiosk.messages.length, 0);
  const manager = await run(false);
  assert.equal(manager.observers, 1); assert.equal(manager.messages.length, 1); assert.equal(manager.messages[0].type, 'CACHE_MANAGER_ASSETS');
});

test('Quiosque Leve: portal loads on demand and hides PDF and link actions', () => {
  for (const path of portalOnDemand) assert.ok(html.includes(`'/${path}'`), path);
  assert.match(html, /portalSemPdf:MODO_QUIOSQUE_LEVE/);
  const portal = read('operacional/features/portal/portal-colaborador-v20261203.js');
  assert.match(portal, /S\.portalSemPdf\?'':`<button class="btn" onclick="baixarFolhaPortal/);
});
