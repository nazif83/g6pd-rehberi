const CACHE_NAME = 'g6pd-offline-v11-12';
const ASSETS = [
  './',
  './index.html',
  './drugs_db.js',
  './version.json',
  './ornek_ilac_sablonu.xlsx',
  './manifest.json?v=11',
  './icon.svg?v=11',
  './icon-192.png?v=11',
  './icon-512.png?v=11',
  './apple-touch-icon.png?v=11'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  const isNav = e.request.mode === 'navigate' || url.endsWith('/') || url.endsWith('/index.html') || url.includes('index.html?');

  // Always Network-First for version.json, cache-busted requests, and index.html
  if (url.includes('version.json') || url.includes('?t=') || isNav) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then((resp) => {
          if (resp && resp.status === 200 && isNav) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
          }
          return resp;
        })
        .catch(() => caches.match(e.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((resp) => {
        if (resp && resp.status === 200 && url.includes('zxing')) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
