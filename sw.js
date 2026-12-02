const CACHE_NAME = 'nexuswms-v7';
const CORE_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './scripts/app-core.js',
  './scripts/app-operations.js',
  './scripts/app-workflows.js',
  './dashboard.html',
  './inbound-supplier.html',
  './inventory.html',
  './opening-stock.html',
  './locations.html',
  './rack-barcode.html',
  './rack-scanner.html',
  './occupancy.html',
  './dock.html',
  './picking-list.html',
  './outbound.html',
  './delivery-tracking.html',
  './wh-transfer.html',
  './stock-adjustment.html',
  './stock-opname.html',
  './cycle-count.html',
  './stock-mutation.html',
  './reports.html',
  './employees.html',
  './assets.html',
  './master-config.html',
  './sop-manager.html',
  './account.html',
  './logs.html',
  './master-db.html'
];

self.addEventListener('install', function(event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function(cache) { return cache.addAll(CORE_FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).then(function(response) {
    var copy = response.clone();
    caches.open(CACHE_NAME).then(function(cache) { cache.put(event.request, copy); });
    return response;
  }).catch(function() { return caches.match(event.request).then(function(cached) { return cached || caches.match('./index.html'); }); }));
});
