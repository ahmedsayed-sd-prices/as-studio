/* استوديو A.S. الرقمي — تطبيق العملاء */
(function () {
  'use strict';

  var API = 'https://studio-orders.n0otnam0e.workers.dev';
  var APK_URL = API + '/app.apk';
  var SHOW_APK = true; /* يتحول true بعد موافقة أحمد على الأسعار */
  var WA = '249993400058';
  var LS = 'as_orders_v1', LQ = 'as_queue_v1', LT = 'as_thread_';
  var POLL = 25000;

  var SERVICES = [
    { id: 'reel',    name: 'مونتاج ريلز',           from: 'من 15$',  d: 'ريل عمودي 30–60 ثانية: قص، نصوص على الشاشة، موسيقى، وتصدير جاهز للنشر.' },
    { id: 'design',  name: 'تصميم جرافيك',           from: 'من 10$',  d: 'بوست أو ستوري أو بنر جاهز للنشر بمقاس المنصة.' },
    { id: 'site',    name: 'موقع أو تطبيق ويب بسيط', from: 'من 50$', d: 'صفحة أو تطبيق شغّال على الموبايل، مع معاينة حية قبل التسليم.' },
    { id: 'logo',    name: 'لوجو وهوية',             from: 'من 25$',  d: 'لوجو بألوان وخطوط، وملفات جاهزة للاستخدام.' },
    { id: 'ident',   name: 'هوية بصرية كاملة',        from: 'من 60$',  d: 'لوجو + ألوان وخطوط + تطبيقات الهوية على البطاقة والسوشيال.' },
    { id: 'trans',   name: 'ترجمة عربي / إنجليزي',   from: 'من 10$',  d: 'ترجمة نص أو فيديو، مراجعة قبل التسليم.' },
    { id: 'subs',    name: 'ترجمة وسيرتايتل',        from: 'من 15$',  d: 'تفريغ الكلام، ترجمته، وحرق السيرتايتل على الفيديو.' },
    { id: 'write',   name: 'كتابة محتوى عربي',       from: 'من 10$',  d: 'منشورات أو وصف خدمات بأسلوب واضح يوصّل الفكرة.' },
    { id: 'thumb',   name: 'ثامبنيل يوتيوب',         from: 'من 10$',  d: 'صورة مصغّرة بخط واضح وصورة معبّرة ترفع نسبة الضغط.' },
    { id: 'landing', name: 'صفحة هبوط',              from: 'من 40$',  d: 'صفحة تعريف بخدمة أو منتج، مع زرار تواصل مباشر.' },
    { id: 'bot',     name: 'بوت تليجرام',            from: 'من 40$',  d: 'بوت يرد على العملاء، ويجاوب على الأسئلة، ويستقبل الطلبات.' }
  ];


  var ICONS = {
    reel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>',
    design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="12" height="12" rx="2.5"/><path d="M9 21h9a3 3 0 0 0 3-3V9"/></svg>',
    site: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>',
    trans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    subs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 14h4M13 14h4M7 10.5h10"/></svg>',
    write: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
    thumb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 17l5-4 3.5 3L16 12l4 4"/></svg>',
    landing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16V8m0 0l-3.5 3.5M12 8l3.5 3.5"/></svg>',
    ident: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4a3 3 0 0 0 3-3 5 5 0 0 0-5-5z"/><circle cx="8.5" cy="9" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="7.5" cy="13.5" r="1"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V4.5M9.5 13h.01M14.5 13h.01M9.5 16.5h5"/></svg>'
  };

  var SAMPLES = [
    { g: 'فيديو', items: [
      { t: 'موشن جرافيك ٢٥ ثانية', s: 'موشن عمودي بتعليق عربي وموسيقى', u: 'https://ahmedsayed-sd-prices.github.io/studio/' },
      { t: 'مونتاج فيديو ١٦ ثانية', s: 'قص وانتقالات وتصميم صوتي', u: 'https://ahmedsayed-sd-prices.github.io/studio/edit/' },
      { t: 'ريل عمودي ١٨ ثانية', s: 'ريل جاهز للنشر', u: 'https://ahmedsayed-sd-prices.github.io/studio/reel/' },
      { t: 'عرض شاشات تطبيق ٢٤ ثانية', s: 'جولة داخل تطبيق بتعليق عربي', u: 'https://ahmedsayed-sd-prices.github.io/studio/walkthrough/' }
    ]},
    { g: 'ترجمة وسيرتايتل', items: [
      { t: 'ترجمة وسيرتايتل', s: 'تفريغ وترجمة وحرق السيرتايتل', u: 'https://ahmedsayed-sd-prices.github.io/studio/subtitles/' },
      { t: 'ترجمة عربي / إنجليزي', s: 'نموذج ترجمة نص', u: 'https://ahmedsayed-sd-prices.github.io/studio/translation/' }
    ]},
    { g: 'تصميم وإعلان', items: [
      { t: 'إعلان منتج', s: 'نموذج إعلان قصير لمنتج', u: 'https://ahmedsayed-sd-prices.github.io/studio/ad/' }
    ]},
    { g: 'بوتات', items: [
      { t: 'بوت تليجرام', s: 'بوت يرد ويستقبل الطلبات', u: 'https://ahmedsayed-sd-prices.github.io/studio/bot/' }
    ]},
    { g: 'صفحات تنزيل', items: [
      { t: 'صفحة تنزيل — دليلك الحكومي', s: 'صفحة تطبيق فيها فيديو وزرار تنزيل', u: 'https://ahmedsayed-sd-prices.github.io/downloads/dalilak/' },
      { t: 'صفحة تنزيل — أسعار اليوم', s: 'نفس الطريقة لتطبيق أسعار', u: 'https://ahmedsayed-sd-prices.github.io/downloads/asaar-alyoum/' },
      { t: 'صفحة تنزيل — مدرّس الإنجليزي', s: 'صفحة تطبيق تعليمي', u: 'https://ahmedsayed-sd-prices.github.io/downloads/english-tutor/' }
    ]}
  ];

  var view = document.getElementById('view');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  var pollTimer = null;
  var currentRoute = '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function toast(msg, bad) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastEl.className = 'toast' + (bad ? ' bad' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }
  function lsGet(k, d) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function orders() { return lsGet(LS, []); }
  function saveOrder(o) {
    var list = orders().filter(function (x) { return x.id !== o.id; });
    list.unshift(o);
    lsSet(LS, list.slice(0, 40));
  }
  function patchOrder(id, patch) {
    var list = orders();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) {
      for (var k in patch) list[i][k] = patch[k];
    }
    lsSet(LS, list);
  }
  function findOrder(id) {
    var list = orders();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function waLink(text) {
    return 'https://wa.me/' + WA + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function statusLabel(s) {
    if (s === 'answered') return 'تم الرد';
    if (s === 'closed') return 'مغلق';
    return 'جديد';
  }
  function fmtTime(ts) {
    try {
      var d = new Date(ts);
      return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' · ' +
        d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  /* ---------- API ---------- */
  function api(path, body) {
    var opt = body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {};
    return fetch(API + path, opt).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok || j.error) throw new Error(j.error || ('http-' + r.status));
        return j;
      });
    });
  }

  /* ---------- views ---------- */
  function home() {
    return '<div class="fade">' +
      '<section class="hero">' +
        '<span class="kicker">استوديو A.S. الرقمي</span>' +
        '<h1>شغلك الرقمي جاهز: فيديو، تصميم، موقع، أو بوت</h1>' +
        '<p>اطلب من داخل التطبيق، وتابع طلبك هنا. الرد عليك بيوصلك في نفس الصفحة، ولو احتجت أي حاجة تكتب لينا مباشرة.</p>' +
        '<div class="stack">' +
          '<a class="btn" href="#/order">اطلب شغلك دلوقتي</a>' +
          '<div class="btn-row">' +
            '<a class="btn ghost" href="#/work">شوف نماذج شغلنا</a>' +
            '<a class="btn ghost" href="#/services">الخدمات والأسعار</a>' +
          '</div>' +
        '</div>' +
        '<div class="trust"><span>رد عليك داخل التطبيق</span><span>أسعار معلنة من البداية</span><span>معاينة قبل التسليم</span></div>' +
        (SHOW_APK ? '<a class="apk" href="' + APK_URL + '" download rel="noopener">' +
          '<span>نزّل التطبيق على أندرويد</span><small>APK — نفس المحتوى من غير متصفح</small></a>' : '') +
      '</section>' +
      '<h2 class="h1">أشهر الخدمات</h2>' +
      SERVICES.slice(0, 4).map(serviceCard).join('') +
      '<a class="btn ghost" href="#/services" style="margin-top:2px">كل الخدمات</a>' +
      '<p class="note">الأسعار «من» — السعر النهائي بيتفق عليه قبل ما نبدأ الشغل.</p>' +
      '</div>';
  }

  function serviceCard(s) {
    return '<a class="card" href="#/order?s=' + s.id + '">' +
      '<div class="svc"><div class="ico">' + (ICONS[s.id] || '') + '</div>' +
      '<div class="body"><div class="row"><h3>' + esc(s.name) + '</h3><span class="price">' + esc(s.from) + '</span></div>' +
      '<p>' + esc(s.d) + '</p><span class="go">اطلب الخدمة ←</span></div></div></a>';
  }

  function servicesView() {
    return '<div class="fade"><h2 class="h1">الخدمات</h2>' +
      '<p class="sub">اختار الخدمة اللي محتاجها واطلبها على طول.</p>' +
      SERVICES.map(serviceCard).join('') +
      '<p class="note">الأسعار «من» وبتتحدد نهائي حسب حجم الشغل. الدفع ٥٠٪ قبل البدء والباقي عند التسليم، عبر بنكك أو محفظة إلكترونية أو USDT.</p></div>';
  }

  function workView() {
    var out = '<div class="fade"><h2 class="h1">أعمالنا</h2>' +
      '<p class="sub">دي نماذج من صنع الاستوديو — كلها تفتح وتشتغل من هنا.</p>';
    SAMPLES.forEach(function (grp) {
      out += '<div class="group-title">' + esc(grp.g) + '</div>';
      grp.items.forEach(function (it) {
        out += '<a class="samp" href="' + esc(it.u) + '" target="_blank" rel="noopener">' +
          '<span class="play">▶</span><span class="body"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></span></a>';
      });
    });
    out += '<p class="note">النماذج دي من شغلنا الخاص. شغل الزباين ما بنعرضه بدون إذن.</p>' +
      '<a class="btn" href="#/order" style="margin-top:12px">عايز شغل زي ده؟ اطلب</a></div>';
    return out;
  }

  function orderForm(preselect) {
    var opts = SERVICES.map(function (s) {
      return '<option value="' + esc(s.name) + '"' + (preselect === s.id ? ' selected' : '') + '>' + esc(s.name) + ' — ' + esc(s.from) + '</option>';
    }).join('');
    return '<div class="fade"><h2 class="h1">اطلب شغلك</h2>' +
      '<p class="sub">املأ الخانات دي وبس. بعد الإرسال بيظهر ليك طلب برقم، والرد بيجيك هنا في نفس الصفحة.</p>' +
      '<form id="of" novalidate>' +
        '<label for="f-name">الاسم <span class="opt">(اللي نناديك بيه)</span></label>' +
        '<input id="f-name" name="name" autocomplete="name" placeholder="مثال: محمد" required>' +
        '<label for="f-phone">رقم الواتساب أو التلفون</label>' +
        '<input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0912345678" required>' +
        '<label for="f-service">الخدمة</label>' +
        '<select id="f-service" name="service" required><option value="">اختار الخدمة</option>' + opts +
          '<option value="خدمة تانية">خدمة تانية (اكتبها تحت)</option></select>' +
        '<label for="f-details">عايز شنو بالضبط؟</label>' +
        '<textarea id="f-details" name="details" placeholder="اكتب باختصار: نوع الشغل، الطول، الأسلوب اللي بتحبه، وأي تفاصيل مهمة." required></textarea>' +
        '<label for="f-link">رابط <span class="opt">(اختياري)</span></label>' +
        '<input id="f-link" name="link" type="url" inputmode="url" placeholder="لينك درايف أو يوتيوب أو صفحة عندك">' +
        '<label for="f-budget">الميزانية <span class="opt">(اختياري)</span></label>' +
        '<select id="f-budget" name="budget"><option value="">ما حددت — اقترحوا عليّ</option>' +
          '<option>أقل من 15$</option><option>15–50$</option><option>50–100$</option><option>100–300$</option><option>أكثر من 300$</option></select>' +
        '<p class="hint">لو عندك ملف على الموبايل (فيديو، صور، مستند)، ابعته على الواتس بعد إرسال الطلب واذكر رقم الطلب.</p>' +
        '<button class="btn" type="submit" id="sendBtn" style="margin-top:14px">إرسال الطلب</button>' +
        '<p class="fine">بإرسالك الطلب، بنستخدم رقمك عشان نرد عليك على الواتس أو هنا. ما بنشاركه مع حد.</p>' +
      '</form></div>';
  }

  function threadView(id) {
    var o = findOrder(id);
    if (!o) return '<div class="fade"><div class="empty">الطلب ده مش محفوظ على الجهاز ده.<br>افتحه من «طلباتي» أو ابدأ طلب جديد.</div><a class="btn" href="#/order">اطلب جديد</a></div>';
    return '<div class="fade" id="threadRoot" data-id="' + esc(id) + '">' +
      '<div class="ordline"><b>طلبك</b><span class="id">#' + esc(id) + '</span><span class="status ' + esc(o.status || 'new') + '" id="stPill">' + statusLabel(o.status) + '</span></div>' +
      '<p class="sub" id="stLine">' + esc(o.service || '') + '</p>' +
      '<div class="thread" id="msgs"><div class="empty">جارٍ تحميل المحادثة…</div></div>' +
      '<form class="composer" id="cf"><textarea id="cm" placeholder="اكتب رسالة للاستوديو…" rows="1"></textarea>' +
        '<button class="btn" type="submit">إرسال</button></form>' +
      '<div style="margin-top:14px"><a class="btn wa" href="' + waLink('مرحبا، عندي طلب رقم #' + id) + '" target="_blank" rel="noopener">كلّمنا على واتساب</a></div>' +
      '<p class="note">الردود بتظهر هنا أول ما تنزل. لو الشبكة ضعيفة، سيب الصفحة مفتوحة وهي بتحدّث لوحدها.</p>' +
      '</div>';
  }

  function ordersView() {
    var list = orders();
    if (!list.length) return '<div class="fade"><div class="empty">ما في طلبات على الجهاز ده لسه.</div><a class="btn" href="#/order">اطلب أول شغل</a></div>';
    var out = '<div class="fade"><h2 class="h1">طلباتي</h2><p class="sub">كل طلب فتحته من الجهاز ده، وتقدر تتابع الرد جواه.</p>';
    list.forEach(function (o) {
      out += '<a class="card" href="#/t/' + esc(o.id) + '"><div class="row">' +
        '<div><h3>#' + esc(o.id) + ' · ' + esc(o.service || 'طلب') + '</h3>' +
        '<p>' + esc(o.last || 'افتح الطلب تشوف الرد') + '</p></div>' +
        '<span class="status ' + esc(o.status || 'new') + '">' + statusLabel(o.status) + '</span></div></a>';
    });
    out += '<a class="btn ghost" href="#/order" style="margin-top:4px">طلب جديد</a></div>';
    return out;
  }

  /* ---------- thread logic ---------- */
  function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }

  function paintThread(o) {
    var box = document.getElementById('msgs');
    if (!box) return;
    var pill = document.getElementById('stPill');
    if (pill) { pill.className = 'status ' + (o.status || 'new'); pill.textContent = statusLabel(o.status); }
    var msgs = o.messages || [];
    var html = '';
    if (o.details) {
      html += '<div class="bub client"><b style="font-size:12px;color:#cfe0ff">طلبك</b><br>' + esc(o.details) +
        (o.budget ? '<br><span style="font-size:12px;color:#cfe0ff">الميزانية: ' + esc(o.budget) + '</span>' : '') +
        '<time>' + esc(fmtTime(o.createdAt)) + '</time></div>';
    }
    msgs.forEach(function (m) {
      html += '<div class="bub ' + (m.from === 'studio' ? 'studio' : 'client') + '">' + esc(m.text) +
        '<time>' + esc(fmtTime(m.at)) + '</time></div>';
    });
    var studioSaid = msgs.some(function (m) { return m.from === 'studio'; });
    if (!studioSaid) {
      html += '<div class="bub studio">وصلنا طلبك.<br>بنقرأ التفاصيل وبنجيك هنا بأول رد. لو مستعجل، اضغط زرار الواتساب تحت.' +
        '<time>' + esc(fmtTime(o.createdAt)) + '</time></div>';
    }
    box.innerHTML = html;
    var last = msgs.length ? msgs[msgs.length - 1].text : '';
    patchOrder(o.id, { status: o.status, last: String(last).slice(0, 90), service: o.service, createdAt: o.createdAt });
    lsSet(LT + o.id, o);
  }

  function loadThread(id, quiet) {
    var o = findOrder(id);
    if (!o) return;
    var cached = lsGet(LT + id, null);
    if (cached) paintThread(cached);
    api('/thread?id=' + encodeURIComponent(id) + '&token=' + encodeURIComponent(o.token))
      .then(function (j) { paintThread(j.order); })
      .catch(function (e) {
        if (!quiet && !cached) {
          var box = document.getElementById('msgs');
          if (box) box.innerHTML = '<div class="empty">تعذّر التحميل — الشبكة ضعيفة. بنحاول تاني…</div>';
        }
      });
  }

  function bindThread(id) {
    stopPoll();
    loadThread(id);
    pollTimer = setInterval(function () { loadThread(id, true); }, POLL);
    document.addEventListener('visibilitychange', function onVis() {
      if (document.hidden) { stopPoll(); }
      else if (location.hash.indexOf('#/t/' + id) === 0) { loadThread(id, true); }
      document.removeEventListener('visibilitychange', onVis);
    });
    var form = document.getElementById('cf');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ta = document.getElementById('cm');
      var text = (ta.value || '').trim();
      if (!text) return;
      var o = findOrder(id);
      if (!o) return;
      ta.value = '';
      api('/msg', { id: id, token: o.token, text: text })
        .then(function (j) { paintThread(j.order); })
        .catch(function (err) {
          ta.value = text;
          toast(err.message === 'closed' ? 'الطلب ده مغلق — كلّمنا على واتساب' : 'ما قدرنا نرسل — جرّب تاني', true);
        });
    });
  }

  /* ---------- order submit ---------- */
  function submitOrder(form) {
    var btn = document.getElementById('sendBtn');
    var data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      details: form.details.value.trim(),
      link: form.link.value.trim(),
      budget: form.budget.value
    };
    var bad = null;
    ['name', 'phone', 'service', 'details'].forEach(function (k) {
      var el = form[k];
      var ok = data[k] && data[k].length >= (k === 'details' ? 5 : 2);
      if (k === 'phone') ok = (data.phone.replace(/[^0-9]/g, '').length >= 7);
      el.classList.toggle('err', !ok);
      if (!ok && !bad) bad = k;
    });
    if (bad) {
      toast('كمّل الخانات المعلّمة بالأحمر', true);
      form[bad].focus();
      return;
    }
    btn.disabled = true;
    btn.textContent = 'جارٍ الإرسال…';

    api('/order', data).then(function (j) {
      saveOrder({ id: j.id, token: j.token, service: data.service, name: data.name, phone: data.phone, status: 'new', createdAt: Date.now(), last: '' });
      lsSet(LT + j.id, { id: j.id, status: 'new', service: data.service, createdAt: Date.now(), messages: [] });
      location.hash = '#/t/' + j.id;
      toast('وصلنا طلبك — رقم #' + j.id);
    }).catch(function () {
      var q = lsGet(LQ, []);
      q.push(data);
      lsSet(LQ, q);
      btn.disabled = false;
      btn.textContent = 'إرسال الطلب';
      toast('الشبكة ضعيفة — طلبك اتحفظ على الجهاز وبيتبعت أول ما يرجع النت', true);
    });
  }

  function flushQueue() {
    var q = lsGet(LQ, []);
    if (!q.length) return;
    var rest = [];
    var i = 0;
    (function next() {
      if (i >= q.length) {
        lsSet(LQ, rest);
        if (rest.length === 0) toast('اتبعث الطلب اللي كان محفوظ ✅');
        return;
      }
      var d = q[i++];
      api('/order', d).then(function (j) {
        saveOrder({ id: j.id, token: j.token, service: d.service, name: d.name, phone: d.phone, status: 'new', createdAt: Date.now(), last: '' });
        next();
      }).catch(function () { rest = q.slice(i - 1); lsSet(LQ, rest); });
    })();
  }

  /* ---------- router ---------- */
  function render() {
    var h = location.hash || '#/home';
    var route = h.split('?')[0];
    var qs = {};
    (h.split('?')[1] || '').split('&').forEach(function (kv) {
      if (!kv) return; var p = kv.split('='); qs[p[0]] = decodeURIComponent(p[1] || '');
    });
    stopPoll();
    currentRoute = route;

    if (route === '#/services') view.innerHTML = servicesView();
    else if (route === '#/work') view.innerHTML = workView();
    else if (route === '#/order') { view.innerHTML = orderForm(qs.s); }
    else if (route.indexOf('#/t/') === 0) {
      var id = route.slice(4);
      view.innerHTML = threadView(id);
      bindThread(id);
    }
    else if (route === '#/orders') view.innerHTML = ordersView();
    else view.innerHTML = home();

    var tab = route === '#/services' ? 'services' : route === '#/work' ? 'work' :
      (route === '#/orders' || route.indexOf('#/t/') === 0) ? 'orders' : 'home';
    Array.prototype.forEach.call(document.querySelectorAll('.tabs a'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-tab') === tab);
    });
    window.scrollTo(0, 0);

    var f = document.getElementById('of');
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); submitOrder(f); });
  }

  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = waLink('مرحبا، جاي من تطبيق الاستوديو');
    a.target = '_blank'; a.rel = 'noopener';
  });

  window.addEventListener('hashchange', render);
  window.addEventListener('online', function () { flushQueue(); if (currentRoute.indexOf('#/t/') === 0) loadThread(currentRoute.slice(4), true); });
  render();
  flushQueue();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
