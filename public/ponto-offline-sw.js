/* Static files only. Never cache API/auth/company responses. */
const CACHE = 'ponto-static-20261211-logos-v1';
const SHELL = '/vip-ponto.html';
const KIOSK_ASSETS = [SHELL, '/supabase-2.117.3.min.js',
  '/operacional/boot/namespace-v20261110-etapa1.js', '/operacional/core/formatos-v20261110-etapa1.js',
  '/operacional/core/hora-oficial-v20261203.js',
  '/operacional/boot/contexto-v20261110-etapa1.js', '/operacional/boot/compatibilidade-v20261110-etapa1.js',
  '/operacional/domain/escala-v20261110-etapa2.js', '/operacional/domain/jornada-v20261110-etapa2.js',
  '/operacional/domain/nucleo-v20261110-etapa2.js',
  '/operacional/data/armazenamento-v20261110-etapa3.js', '/operacional/data/indexeddb-v20261110-etapa3.js',
  '/operacional/data/fila-offline-v20261110-etapa3.js', '/operacional/data/supabase-v20261110-etapa3.js',
  '/operacional/data/nucleo-v20261110-etapa3.js', '/operacional/features/quiosque/quiosque-v20261203.js',
  '/operacional/domain/ocorrencias-v20261110-etapa2.js', '/operacional/domain/banco-v20261110-etapa2.js',
  '/operacional/reports/documentos-v20261110-etapa4.js', '/operacional/reports/folha-v20261110-etapa4.js',
  '/operacional/features/portal/portal-colaborador-v20261203.js', '/operacional/reports/nucleo-v20261110-etapa4.js',
  '/ponto-offline-register.js', '/favicon-v20261211.png', '/favicon.png', '/icon-quiosque.png',
  '/pwa-icon-192-v20261211.png', '/pwa-icon-512-v20261211.png', '/pwa-icon-maskable-192-v20261211.png',
  '/pwa-icon-maskable-512-v20261211.png', '/apple-touch-icon-v20261211.png', '/manifest.webmanifest', '/__l5e/assets-v1/16e55e34-2e08-4583-b3f0-b587b7678852/ponto-pro-gestao-logo-v20261211.jpg', '/__l5e/assets-v1/e9165a8d-c248-4149-a293-9f9fcc8b800d/ponto-pro-quiosque-logo-v20261211.jpg'];
const MANAGER_ASSETS = ['/jspdf-2.5.1.umd.min.js', '/jspdf.plugin.autotable.min.js',
  '/jszip-3.10.1.min.js', '/xlsx-0.18.5.full.min.js', '/qrcode-generator.min.js',
  '/operacional/domain/painel-dia-v20261114.js', '/operacional/domain/painel-periodo-v20261118.js',
  '/operacional/domain/painel-executivo-v20261123.js',
  '/operacional/reports/fiscal-v20261110-etapa4.js', '/operacional/reports/exportacoes-v20261110-etapa4.js',
  '/operacional/gestor/layout-mobile-v20261203.js', '/operacional/gestor/layout-mobile-v20261203.css',
  '/operacional/gestor/colaboradores-v20261121.js', '/operacional/gestor/visao-movel-v20261125.js',
  '/operacional/features/gestor/intervalo-refeicao-v20261202.js', '/operacional/reports/relatorios-analiticos-v20261120.js',
  '/operacional/gestor/matriz-escala-v20261112.js',
  '/operacional/gestor/seletor-periodo-v20261118.js', '/vip-logo.png', '/icon-gestor.png'];
const ASSETS = [...KIOSK_ASSETS, ...MANAGER_ASSETS];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(KIOSK_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ponto-static-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'CACHE_MANAGER_ASSETS') {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(MANAGER_ASSETS)));
  }
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname === SHELL) {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(SHELL, copy)));
      }
      return response;
    }).catch(() => caches.match(SHELL)));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match(url.pathname);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok) await cache.put(url.pathname, response.clone());
      return response;
    }));
  }
});
