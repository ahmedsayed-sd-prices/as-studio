/* استوديو A.S. : نحفظ ملفات التطبيق الأساسية حتى يفتح عند انقطاع النت. */
var PREFIX = 'as-studio-';
var CACHE = PREFIX + 'v47';
var ROOT = new URL(self.registration.scope);
var INDEX = new URL('index.html', ROOT).href;
var FILES = ['./', './index.html', './styles.css?v=22', './app.js?v=67',
  './svc-samples.js', './clip.js', './samples.js', './manifest.webmanifest',
  './icon.svg', './sample-transcribe.mp3'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (path) {
      return new Request(new URL(path, ROOT), { cache: 'reload' });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf(PREFIX) === 0 && key !== CACHE;
    }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || url.pathname.indexOf(ROOT.pathname) !== 0) return;
  if (req.headers.has('range') || /\/studio(?:-live)?\.html$/.test(url.pathname)) return;

  var page = req.mode === 'navigate';
  var shell = page && (url.pathname === ROOT.pathname || url.href.split('?')[0] === INDEX);
  var networkFirst = page || /\.(html|js|css|webmanifest)$/.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(function (cache) {
    function readNetwork() {
      return fetch(req).then(function (response) {
        if (response.status !== 200) return response;
        return cache.put(req, response.clone()).catch(function () {}).then(function () { return response; });
      });
    }
    function offline() {
      return cache.match(req).then(function (hit) {
        if (hit) return hit;
        if (shell) return cache.match(INDEX);
      }).then(function (hit) { return hit || Response.error(); });
    }
    if (networkFirst) return readNetwork().catch(offline);
    return cache.match(req).then(function (hit) { return hit || readNetwork(); });
  }));
});
