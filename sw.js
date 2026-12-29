importScripts('receipt.js?v=1');
/* استوديو A.S. : نحفظ ملفات التطبيق الأساسية حتى يفتح عند انقطاع النت. */
var PREFIX = 'as-studio-';
var CACHE = PREFIX + 'v77';
var PREVIOUS = PREFIX + 'v76';
var ROOT = new URL(self.registration.scope);
var INDEX = new URL('index.html', ROOT).href;
var CORE = ['./index.html', './styles.css?v=32', './app.js?v=95'];
var OPTIONAL = ['./receipt.js?v=1', './svc-samples.js', './clip.js', './samples.js?v=2',
  './manifest.webmanifest', './icon.svg', './sample-transcribe.mp3'];
var BUNDLE = CORE.concat(OPTIONAL).map(function (path) { return new URL(path, ROOT).href; });
function fresh(path) { return new Request(new URL(path, ROOT), { cache:'reload' }); }

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(CORE.map(fresh)).then(function () {
      return Promise.all(OPTIONAL.map(function (path) { return c.add(fresh(path)).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf(PREFIX) === 0 && key !== CACHE && key !== PREVIOUS;
    }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  var ordersAPI=url.origin==='https://as-studio-api.pages.dev'||url.origin==='https://studio-orders.n0otnam0e.workers.dev';
  if(req.method==='POST'&&ordersAPI&&StudioReceipt.sentPath(url.pathname)&&e.clientId&&!url.search){
    var inspection=Promise.resolve(false);
    var copy=req.clone();
    var sameApp=self.clients.get(e.clientId).then(function(c){return !!c&&new URL(c.url).origin===ROOT.origin&&new URL(c.url).pathname.indexOf(ROOT.pathname)===0;}).catch(function(){return false;});
    var net=fetch(req).then(function(response){
      if(response.ok&&response.type!=='opaque'){
        var receipt=response.clone();
        inspection=sameApp.then(function(allowed){
          if(!allowed)return false;
          return Promise.all([copy.json(),receipt.json()]).then(function(both){return StudioReceipt.post(StudioReceipt.choose(url.pathname,both[0],both[1]));});
        }).catch(function(){return false;});
      }
      return response;
    });
    e.respondWith(net);
    e.waitUntil(net.then(function(){return inspection;}).catch(function(){return false;}));
    return;
  }
  if (req.method !== 'GET' || url.origin !== ROOT.origin || url.pathname.indexOf(ROOT.pathname) !== 0) return;
  if (req.headers.has('range') || /\/(studio2\.json|as-studio2\.apk)$/.test(url.pathname) || /\/studio(?:-live)?\.html$/.test(url.pathname)) return;

  var page = req.mode === 'navigate';
  var shell = page && (url.pathname === ROOT.pathname || url.href.split('?')[0] === INDEX);
  var networkFirst = page || /\.(html|js|css|webmanifest)$/.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(function (cache) {
    function readNetwork() {
      return fetch(req, {cache:'no-cache'}).then(function (response) {
        if (response.status >= 500) throw new Error('network-unavailable');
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
    // Serve a previously installed shell and its own versioned assets together.
    // A future worker installs its whole new core before it can take over.
    if (shell) return cache.match(INDEX).then(function (hit) { return hit || readNetwork().catch(offline); });
    if (BUNDLE.indexOf(url.href) >= 0) return cache.match(req).then(function (hit) { return hit || readNetwork().catch(offline); });
    if (networkFirst) return readNetwork().catch(offline);
    return cache.match(req).then(function (hit) { return hit || readNetwork(); });
  }));
});

/* رد جديد من الاستوديو. الإشعار بدون نص الرسالة. */
function appWindows() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    return list.filter(function (c) { return c.url.indexOf(ROOT.href) === 0; });
  });
}
self.addEventListener('push', function (e) {
  e.waitUntil(appWindows().then(function (list) {
    list.forEach(function (c) { c.postMessage({ type: 'studio-reply' }); });
    // An app on screen plays its own sound and banner.
    if (list.some(function (c) { return c.visibilityState === 'visible' && c.focused; })) return;
    return self.registration.showNotification('استوديو A.S.', {
      body: 'وصلك رد جديد. افتح المحادثة.', tag: 'studio-reply', renotify: true,
      icon: new URL('icon.svg', ROOT).href, vibrate: [120, 60, 120]
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(appWindows().then(function (list) {
    if (list.length) return list[0].focus().then(function (c) { (c || list[0]).postMessage({ type: 'studio-open' }); });
    return self.clients.openWindow(new URL('index.html?from=push#/orders', ROOT).href);
  }));
});
