(function(){
  var MAP = {
    'مقال جاهز — خمس خطوات لاختيار اسم مشروعك': [['sample-article.docx','⬇ نزّل ملف المقال']],
    'كميات ومخزون': [['sample-stock.xlsx','⬇ نزّل ملف المخزون']],
    'ملف الهوية': [['brand-identity.pdf','⬇ نزّل ملف الهوية (PDF)']]
  };
  /* صورة: داخل تطبيق الأندرويد ممكن تفتح فوق التطبيق، فنعرض زرها في المتصفح بس. */
  if (!window.StudioNative) MAP['صورة الفيديو'] = [['sample-thumb.png','⬇ نزّل الثامبنيل PNG']];
  function add(){
    var cards = document.querySelectorAll('.samp');
    for (var i=0;i<cards.length;i++){
      var c = cards[i];
      if (c.getAttribute('data-file') === '1') continue;
      var b = c.querySelector('.body b');
      if (!b) continue;
      var list = MAP[b.textContent.trim()];
      if (!list) continue;
      var cta = c.querySelector('.samp-cta');
      for (var j=0;j<list.length;j++){
        var a = document.createElement('a');
        a.className = 'samp-vid';
        a.href = list[j][0];
        a.setAttribute('download','');
        a.textContent = list[j][1];
        if (cta) c.insertBefore(a, cta); else c.appendChild(a);
      }
      c.setAttribute('data-file','1');
    }
  }
  function boot(){
    add();
    var v = document.getElementById('view');
    if (v && window.MutationObserver) new MutationObserver(add).observe(v,{childList:true,subtree:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
