// Offline support. Bump CACHE whenever you change any file.
const CACHE = 'pocket-town-v19';
const ASSETS = [
  './',
  './index.html',
  './shared/app.css',
  './shared/crumbs.css',
  './shared/home.js',
  './shared/musicbox.js',
  './baby/',
  './baby/index.html',
  './baby/baby.css',
  './baby/baby.js',
  './baby/cards.js',
  './quest/',
  './quest/index.html',
  './quest/quest.css',
  './quest/quest.js',
  './quest/jump.js', './quest/reading.js',
  './town/',
  './town/index.html',
  './town/style.css',
  './town/game.js',
  './dash/',
  './dash/index.html',
  './dash/dash.css',
  './dash/dash.js',
  './dash/data.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, so players always get the newest version when online;
// fall back to the cached copy when offline.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === 'navigate') return (await caches.match('./index.html')) || Response.error();
        return Response.error();
      })
  );
});
