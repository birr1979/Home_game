// Offline support. Bump CACHE whenever you change any file.
const CACHE = 'home-games-v25';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './shared/app.css',
  './shared/crumbs.css',
  './shared/home.js',
  './shared/musicbox.js',
  './shared/ask.js',
  './shared/ask.css',
  './shared/questions.js',
  './shared/coder.js',
  './shared/coder.css',
  './shared/arena.js',
  './shared/arena.css',
  './amen/',
  './amen/index.html',
  './amen/baby/',
  './amen/baby/index.html',
  './amen/baby/baby.css',
  './amen/baby/baby.js',
  './amen/baby/cards.js',
  './amen/dash/',
  './amen/dash/index.html',
  './amen/dash/dash.css',
  './amen/dash/dash.js',
  './amen/dash/data.js',
  './maki/',
  './maki/index.html',
  './maki/quest/',
  './maki/quest/index.html',
  './maki/quest/quest.css',
  './maki/quest/quest.js',
  './maki/quest/jump.js',
  './maki/quest/reading.js',
  './maki/quest/maths.js',
  './maki/maki.css',
  './maki/books/',
  './maki/books/index.html',
  './maki/books/books.js',
  './maki/music/',
  './maki/music/index.html',
  './maki/music/music.js',
  './maki/town/',
  './maki/town/index.html',
  './maki/town/style.css',
  './maki/town/game.js',
  './nati/',
  './nati/index.html',
  './nati/nati.css',
  './nati/natibank.js',
  './nati/football/',
  './nati/football/index.html',
  './nati/football/football.js',
  './nati/tech/',
  './nati/tech/index.html',
  './nati/tech/tech.js',
  './nati/school/',
  './nati/school/index.html',
  './nati/school/school.js',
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
