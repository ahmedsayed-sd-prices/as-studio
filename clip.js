/* A.S. Digital Studio — real video samples for app-tour and motion graphic */
(function () {
  var SRC = 'clip-v2.mp4';
  var WANT = { 'عرض شاشات تطبيق': 1, 'موشن جرافيك': 1 };
  function upgrade() {
    var cards = document.querySelectorAll('.samp');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.getAttribute('data-vid') === '1') continue;
      var b = c.querySelector('.body b');
      if (!b || !WANT[b.textContent.trim()]) continue;
      var shot = c.querySelector('.shot');
      if (!shot) continue;
      var img = shot.querySelector('img');
      var poster = img ? img.getAttribute('src') : '';
      var v = document.createElement('video');
      v.className = 'sampvid';
      v.style.cssText = 'display:block;width:100%;height:auto;max-height:560px;border-radius:14px;background:#000;margin:0 auto';
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      if (poster) v.poster = poster;
      v.src = SRC;
      shot.innerHTML = '';
      shot.appendChild(v);
      c.setAttribute('data-vid', '1');
    }
  }
  function boot() {
    upgrade();
    var view = document.getElementById('view');
    if (view && window.MutationObserver) {
      new MutationObserver(function () { upgrade(); }).observe(view, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
