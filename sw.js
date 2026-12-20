/* Offline: busca na rede primeiro (pega atualizações), cai no cache sem internet */
const CACHE = 'treino-v14';
const SHELL = ['./', './index.html', './css/style.css', './js/dots.js', './js/figure.js', './js/exercises.js',
  './js/workouts.js', './js/app.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok || r.type === 'opaque') cache.put(e.request, r.clone()); return r; });
    const timeout = new Promise(res => setTimeout(res, 2500));
    try {
      const r = await Promise.race([net, timeout]);
      if (r) return r;
    } catch { /* offline */ }
    return (await cache.match(e.request, { ignoreSearch: true })) || net;
  })());
});
