/* Reading Coach — offline cache.
 * Lessons happen in cars, on planes and in waiting rooms. Everything the app
 * needs is cached on first visit; nothing is ever fetched from anywhere else.
 */
var CACHE = 'reading-coach-v1';
var FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css',
  'js/data/phonemes.js', 'js/data/levels.js',
  'js/art.js', 'js/storage.js', 'js/audio.js', 'js/engine.js', 'js/screens.js', 'js/app.js',
  'fonts/andika-400.woff2', 'fonts/andika-700.woff2',
  'fonts/nunito-var.woff2', 'fonts/quicksand-var.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return c.add(f).catch(function () { /* one missing file must not break install */ });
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
