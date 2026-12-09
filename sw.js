/* Reading Coach — offline cache.
 * Lessons happen in cars, on planes and in waiting rooms. Everything the app
 * needs is cached on first visit; nothing is ever fetched from anywhere else.
 */
/* The version is part of the cache name on purpose: this worker answers from
   the cache first, so without a new name an installed copy would serve the
   old app for ever. Bump it whenever a file in FILES changes. */
var CACHE = 'reading-coach-v19';
var FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css',
  'js/data/phonemes.js', 'js/data/levels.js', 'js/data/worlds.js', 'js/data/method.js',
  'js/art.js',
  'js/fx.js', 'js/storage.js',
  'js/sync.js', 'js/audio.js', 'js/engine.js', 'js/screens.js', 'js/app.js',
  'fonts/andika-400.woff2', 'fonts/andika-700.woff2',
  'fonts/nunito-var.woff2', 'fonts/quicksand-var.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      /* cache: 'reload' is the whole point. Without it c.add() is allowed
         to answer from the browser's HTTP cache, and Pages sends
         max-age=600 — so a worker bumped to pick up new files could
         quietly re-cache the old ones and nothing would change. */
      return c.add(new Request(f, { cache: 'reload' }))
        .catch(function () { /* one missing file must not break install */ });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
