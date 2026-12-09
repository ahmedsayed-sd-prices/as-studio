/* A.S. Studio — if the app resumes into a thread that no longer loads, go home instead of a dead screen */
(function () {
  function home() {
    try {
      if (location.hash.indexOf('#/t/') !== 0) return;
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var k = localStorage.key(i) || '';
        if (/resume|last|thread/i.test(k)) localStorage.removeItem(k);
      }
      location.hash = '#/home';
    } catch (e) {}
  }
  var orig = window.fetch;
  if (!orig) return;
  window.fetch = function (u) {
    var p = orig.apply(this, arguments);
    try {
      if (String(u).indexOf('thread?') > -1) {
        p.then(function (r) { if (!r || !r.ok) home(); }).catch(home);
      }
    } catch (e) {}
    return p;
  };
})();
