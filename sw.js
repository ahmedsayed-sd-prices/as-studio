/* استوديو A.S. — كاش بسيط: التطبيق يفتح بدون نت، والمحتوى الجديد يوصل أول ما النت يشتغل */
var CACHE = 'as-studio-v35';
var FILES = ['./', './index.html', './styles.css?v=19', './app.js?v=34', './manifest.webmanifest', './icon.svg', './sample-transcribe.mp3'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var isPage = req.mode === 'navigate' || /\.(html|js|css)$/.test(url.pathname) || url.pathname === '/as-studio/';
  if (isPage) {
    /* الشبكة الأول: أي تعديل في المحتوى يظهر فوراً، والكاش بس لو النت وقع */
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return r;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) {
      var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return r;
    });
  }));
});
