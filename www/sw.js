const CACHE_NAME = 'g6pd-offline-v6';
const ASSETS = [
  './',
  './index.html',
  './drugs_db.js',
  './ornek_ilac_sablonu.xlsx',
  './manifest.json',
  './icon.svg'
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => { e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request))); });
