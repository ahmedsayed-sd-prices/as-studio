/* استوديو A.S. الرقمي — تطبيق العملاء */
(function () {
  'use strict';

  var API = 'https://as-studio-api.pages.dev';
  var API2 = 'https://studio-orders.n0otnam0e.workers.dev';
  var HOSTKEY = 'as_host_v1';
  try {
    if (localStorage.getItem('as_host_v2') !== '1') {
      localStorage.removeItem(HOSTKEY);
      localStorage.setItem('as_host_v2', '1');
    }
  } catch (e) {}
  var CKKEY = 'as_client_v1';
  function clientKey() {
    var k = lsGet(CKKEY, '');
    if (!k) { k = 'a:' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10); lsSet(CKKEY, k); }
    return k;
  }
  var LS = 'as_orders_v1', LQ = 'as_queue_v1', LT = 'as_thread_', SK = 'as_seen_', LD = 'as_draft_';
  var POLL = 10000;

  var SERVICES = [
    { id: 'reel',    name: 'مونتاج ريلز',            from: '10$',  d: 'ريل عمودي ٣٠–٦٠ ثانية، مقصوص ومنسّق، مع نصوص على الشاشة وموسيقى، وجاهز للنشر على طول.' },
    { id: 'design',  name: 'تصميم جرافيك',            from: '5$',   d: 'بوست أو ستوري أو بنر بمقاس المنصة، جاهز للنشر زي ما هو.',
      sample: { t: 'بوست وستوري', s: 'نموذج من الاستوديو: تصاميم بمقاسات المنصة', img: 'sample-design.svg' } },
    { id: 'site',    name: 'موقع أو تطبيق ويب بسيط',  from: '30$', d: 'صفحة أو تطبيق بسيط يشتغل على الموبايل، وبتشوفه قبل التسليم.',
      sample: { t: 'صفحة سريعة', s: 'نموذج من الاستوديو: صفحة تفتح على الموبايل', img: 'sample-site.svg' } },
    { id: 'app',     name: 'تطبيق معقّد (نظام كامل)', from: '90$', d: 'نظام كامل: شاشات متعددة، تسجيل دخول، لوحة تحكم، وقاعدة بيانات، وبتشوفه قبل التسليم.',
      sample: { t: 'لوحة تحكم', s: 'نموذج من الاستوديو: طلبات وصلاحيات وقاعدة بيانات', img: 'sample-app.svg?v=2' } },
    { id: 'android', name: 'تطبيق أندرويد (ملف APK)', from: '45$', d: 'تطبيق أندرويد بيتثبت من ملف واحد، بيشتغل من غير نت، وبتستلم الملف جاهز للتوزيع.',
      sample: { t: 'شاشات تطبيق جاهز', s: 'نموذج توضيحي لشاشات التطبيق اللي بتستلمه', img: 'sample-android.svg' } },
    { id: 'pwa',     name: 'تطبيق ويب يشتغل بدون نت', from: '35$', d: 'تطبيق بيفتح من المتصفح وبيتثبت على الشاشة الرئيسية، وبيشتغل حتى لو النت قطع.',
      sample: { t: 'تطبيق ويب بدون نت', s: 'نموذج توضيحي لواجهة بتشتغل بدون إنترنت', img: 'sample-pwa.svg', live: 'https://ahmedsayed-sd-prices.github.io/sudan-prices/' } },
    { id: 'shop',    name: 'نظام إدارة دكان أو متجر', from: '70$', d: 'بيع وشراء ومخزون وحسابات الدكان في مكان واحد، بواجهة عربية بسيطة.',
      sample: { t: 'لوحة إدارة الدكان', s: 'نموذج توضيحي للمبيعات والمخزون', img: 'sample-shop.svg' } },
    { id: 'stock',   name: 'نظام مخزون وتوزيع',       from: '85$', d: 'تسجيل الأصناف والكميات وحركة التوزيع، وتقارير بتوريك وين رايح شغلك.',
      sample: { t: 'شاشة المخزون والتوزيع', s: 'نموذج توضيحي لجدول الأصناف والنواقص', img: 'sample-stock.svg' } },
    { id: 'cash',    name: 'نظام حسابات وخزنة',       from: '85$', d: 'دخل ومصروف ورصيد، وكل حركة مسجلة، مع ملخص واضح لآخر الشهر.',
      sample: { t: 'شاشة الحسابات والخزنة', s: 'نموذج توضيحي للرصيد والحركات', img: 'sample-cash.svg', live: 'https://ahmedsayed-sd-prices.github.io/khazna/' } },
    { id: 'guide',   name: 'دليل مدن وخدمات',         from: '30$', d: 'محتوى مرتب في دليل سهل التصفح، بيشتغل على الموبايل وبدون تعقيد.',
      sample: { t: 'واجهة دليل المدن', s: 'نموذج توضيحي لصفحات الدليل والبحث', img: 'sample-guide.svg', live: 'https://ahmedsayed-sd-prices.github.io/sd-gov-guide/' } },
    { id: 'jobs',    name: 'موقع وظائف وفرص',         from: '30$', d: 'صفحة وظائف بتعرض الفرص وتستقبل الطلبات، وبتتحدث بسهولة.',
      sample: { t: 'واجهة موقع الوظائف', s: 'نموذج توضيحي لبطاقات الفرص والتقديم', img: 'sample-jobs.svg', live: 'https://ahmedsayed-sd-prices.github.io/sudan-jobs/' } },
    { id: 'calc',    name: 'حاسبة تفاعلية',           from: '25$', d: 'حاسبة بتحسب النتيجة على طول حسب الأرقام اللي تدخلها، مع شرح بسيط لكل خطوة.',
      sample: { t: 'شاشة الحاسبة', s: 'نموذج توضيحي للمدخلات والنتيجة', img: 'sample-calc.svg', live: 'https://ahmedsayed-sd-prices.github.io/solar/' } },
    { id: 'motion',  name: 'موشن جرافيك',             from: '20$', d: 'موشن قصير بعربي واضح، مناسب للإعلان أو التعريف بالخدمة.',
      sample: { t: 'موشن جرافيك', s: 'نموذج من الاستوديو: فيديو حقيقي من شغلنا، شغّله هنا', img: 'sample-motion.svg', live: 'https://ahmedsayed-sd-prices.github.io/studio/', btn: 'شغّل الفيديو', hint: 'نموذج موشن من الاستوديو' } },
    { id: 'walk',    name: 'عرض شاشات تطبيق (فيديو)', from: '20$', d: 'فيديو قصير بيوري شاشات تطبيقك واحدة واحدة، جاهز للمتجر أو السوشيال.',
      sample: { t: 'عرض شاشات تطبيق', s: 'نموذج من الاستوديو: فيديو حقيقي من شغلنا، شغّله هنا', img: 'demo-dukkani-3.jpg?v=1', video: 'demo-dukkani-3.mp4?v=1' } },
    { id: 'logo',    name: 'لوجو وهوية',              from: '12$',  d: 'لوجو بألوان وخطوط تناسب شغلك، وملفات جاهزة للاستخدام.',
      sample: { t: 'شعار ونسخ', s: 'نموذج من الاستوديو: الشعار ونسخه والألوان', img: 'sample-logo.svg', file: 'brand-logo.svg' } },
    { id: 'ident',   name: 'هوية بصرية كاملة',         from: '35$', d: 'لوجو وألوان وخطوط، مع تطبيق الهوية على البطاقة والسوشيال.',
      sample: { t: 'ملف الهوية', s: 'نموذج من الاستوديو: شعار وألوان وكارت عمل', img: 'sample-ident.svg?v=2', file: 'brand-identity.svg' } },
    { id: 'trans',   name: 'ترجمة عربي / إنجليزي',     from: '5$',   d: 'ترجمة نص أو فيديو، وبنراجعها معاك قبل التسليم.',
      sample: { t: 'نص عربي وإنجليزي', s: 'نموذج من الاستوديو: النص الأصلي والترجمة', img: 'sample-trans.svg' } },
    { id: 'subs',    name: 'ترجمة وسيرتايتل',          from: '9$',   d: 'بنفرّغ الكلام ونترجمه، ونحرّق السيرتايتل على الفيديو.',
      sample: { t: 'سيرتايتل على الفيديو', s: 'نموذج من الاستوديو: الترجمة وملف SRT', img: 'sample-subs.svg' } },
    { id: 'transcribe', name: 'تفريغ صوتي',          from: '5$',   d: 'نفرّغ التسجيل ونكتبه نص عربي مرتب، ونقدر نطلع منه سيرتايتل موقّت.',
      sample: { t: 'نموذج تفريغ صوتي', s: 'اجتماع خيالي بأصوات مولّدة للعرض، شغّل بالصوت', img: 'svc-transcribe.jpg?v=1', video: 'svc-transcribe.mp4?v=1' } },
    { id: 'write',   name: 'كتابة محتوى عربي',         from: '5$',   d: 'منشورات أو وصف خدمات بكلام واضح يوصّل فكرتك.',
      sample: { t: 'مقال منسّق', s: 'نموذج من الاستوديو: عنوان وفقرات ونقاط', img: 'sample-write.svg' } },
    { id: 'thumb',   name: 'ثامبنيل يوتيوب',           from: '6$',   d: 'صورة مصغّرة بخط واضح وصورة معبّرة، ترفع نسبة الضغط.',
      sample: { t: 'ثامبنيل ١٢٨٠×٧٢٠', s: 'نموذج من الاستوديو: نص كبير يقرأه من الموبايل', img: 'sample-thumb.svg' } },
    { id: 'landing', name: 'صفحة هبوط',                from: '25$', d: 'صفحة تعريف بخدمة أو منتج، مع زرار تواصل مباشر.',
      sample: { t: 'صفحة هبوط', s: 'نموذج من الاستوديو: عنوان وزر واضح', img: 'sample-landing.svg' } },
    { id: 'bot',     name: 'بوت تليجرام',              from: '25$', d: 'بوت تليجرام بيرد على عملائك، ويجاوب على الأسئلة، ويستقبل الطلبات.',
      sample: { t: 'محادثة البوت', s: 'نموذج من الاستوديو: أزرار وردود جاهزة', img: 'sample-bot.svg' } },
    { id: 'edit',    name: 'مونتاج فيديو (يوتيوب وقصير)', from: '10$', d: 'مونتاج فيديو بانتقالات وتايبوغرافي ومزج صوت، أفقي أو عمودي، وبتستلم الملف جاهز للنشر.',
      sample: { t: 'مونتاج فيديو', s: 'نموذج من الاستوديو: مقطع مونتاج، شغّله هنا', img: 'sample-edit.jpg', live: 'https://ahmedsayed-sd-prices.github.io/studio/edit/', hint: 'نموذج مونتاج من الاستوديو' } },
    { id: 'ui',      name: 'تصميم واجهة تطبيق',        from: '30$', d: 'شاشات تطبيق مرتبة بألوان وخطوط واضحة، بتشوفها قبل التنفيذ، وبتستلم ملفات جاهزة للمبرمج.',
      sample: { t: 'واجهة تطبيق', s: 'نموذج من الاستوديو: شاشات بحث وسلة وإضافة', img: 'sample-ui.jpg' } },
    { id: 'social',  name: 'تصميم بوستات وستوري (باقة ٥)', from: '25$', d: 'خمسة تصاميم سوشيال بهوية واحدة، بوستات أو ستوري بمقاس المنصة، جاهزة للنشر.',
      sample: { t: 'بوست عرض', s: 'نموذج من الاستوديو: بوست عرض بهوية موحدة', img: 'sample-social.jpg' } },
    { id: 'ad',      name: 'إعلان منتج (ريل قصير)',    from: '10$', d: 'إعلان قصير لمنتجك بترجمة عربية وموسيقى، جاهز للنشر على السوشيال.',
      sample: { t: 'إعلان منتج ١٨ ثانية', s: 'نموذج من الاستوديو: إعلان ريل بترجمة وموسيقى', img: 'sample-ad.jpg', vid: 'https://ahmedsayed-sd-prices.github.io/studio/ad/' } },
    { id: 'store',   name: 'متجر إلكتروني (بيع أونلاين)', from: '70$', d: 'متجر بيع أونلاين: منتجات، سلة، وإتمام الطلب، وبيوصلك الطلب في مكان واحد.',
      sample: { t: 'صفحة المتجر', s: 'نموذج من الاستوديو: منتجات وسلة وإتمام طلب', img: 'sample-store.svg' } },
    { id: 'deck',    name: 'عرض تقديمي (سلايدات)',     from: '20$', d: 'عرض تقديمي مرتب بالعربي: شرائح واضحة، أرقام، وخلاصة، جاهز للاجتماع أو العرض.',
      sample: { t: 'شرائح العرض', s: 'نموذج من الاستوديو: شرائح وأرقام وخلاصة', img: 'sample-deck.svg' } },
    { id: 'data',    name: 'إدخال وتنظيم بيانات',      from: '10$', d: 'إدخال بياناتك في ملف مرتب: توحيد الأرقام، ترتيب الصفوف، وملخص في الآخر.',
      sample: { t: 'ملف بيانات منظّم', s: 'نموذج من الاستوديو: صفوف وملخص', img: 'sample-data.svg' } },
    { id: 'research',name: 'بحث وتجميع معلومات',        from: '10$', d: 'بحث مرتب بمصادره: تجميع المعلومات، ترتيبها، وخلاصة تقرأها في دقيقة.',
      sample: { t: 'تقرير بحث', s: 'نموذج من الاستوديو: نتائج ومصادر وخلاصة', img: 'sample-research.svg' } },
    { id: 'cv', name: 'تصميم السيرة الذاتية', from: '7$', d: 'سيرة ذاتية مرتبة بالعربي أو الإنجليزي، ملف PDF جاهز للإرسال والطباعة.',
      sample: { t: 'نموذج سيرة ذاتية', s: 'نموذج من الاستوديو بأسماء وبيانات خيالية', img: 'svc-cv.jpg?v=2', video: 'svc-cv.mp4?v=2' } },
    { id: 'menu', name: 'منيو رقمي بكود QR', from: '20$', d: 'منيو مطعمك أو كافيهك بالصور والأسعار، يفتح من أي تلفون بكود على الطاولة.',
      sample: { t: 'نموذج منيو رقمي', s: 'نموذج من الاستوديو بأسماء وبيانات خيالية', img: 'svc-menu.jpg?v=2', video: 'svc-menu.mp4?v=2' } },
    { id: 'invite', name: 'دعوة مناسبة إلكترونية', from: '8$', d: 'دعوة متحركة لزفاف أو تخرج أو افتتاح، بالأسماء والموعد، جاهزة للإرسال.',
      sample: { t: 'نموذج دعوة إلكترونية', s: 'نموذج من الاستوديو بأسماء وبيانات خيالية', img: 'svc-invite.jpg?v=2', video: 'svc-invite.mp4?v=2' } },
    { id: 'card', name: 'تصميم بطاقة العمل', from: '8$', d: 'بطاقة عمل بوجهين، بألوان شغلك، جاهزة للمطبعة وللإرسال.',
      sample: { t: 'نموذج بطاقة عمل', s: 'نموذج من الاستوديو بأسماء وبيانات خيالية', img: 'svc-card.jpg?v=1', video: 'svc-card.mp4?v=1' } },
    { id: 'flyer', name: 'تصميم فلاير وبروشور', from: '10$', d: 'فلاير أو بروشور لعرض أو افتتاح أو منتج، للطباعة وللسوشيال.',
      sample: { t: 'نموذج فلاير وبروشور', s: 'نموذج من الاستوديو بأسماء وبيانات خيالية', img: 'svc-flyer.jpg?v=1', video: 'svc-flyer.mp4?v=1' } },
    { id: 'info', name: 'تصميم إنفوجرافيك', from: '10$', d: 'معلوماتك وأرقامك في صورة واحدة سهلة القراءة والمشاركة.',
      sample: { t: 'نموذج إنفوجرافيك', s: 'نموذج من الاستوديو بأرقام خيالية للعرض', img: 'svc-info.jpg?v=1', video: 'svc-info.mp4?v=1' } },
    { id: 'profile', name: 'تصميم بروفايل شركة', from: '25$', d: 'ملف تعريفي لشركتك أو مشروعك: مين إنتو، خدماتكم، وأعمالكم.',
      sample: { t: 'نموذج بروفايل شركة', s: 'نموذج من الاستوديو لشركة خيالية', img: 'svc-profile.jpg?v=1', video: 'svc-profile.mp4?v=1' } },
    { id: 'pack', name: 'تصميم عبوة أو ملصق منتج', from: '20$', d: 'تصميم علبة أو ملصق لمنتجك، بمقاسات جاهزة للمطبعة.',
      sample: { t: 'نموذج ملصق عبوة', s: 'نموذج من الاستوديو لمنتج خيالي', img: 'svc-pack.jpg?v=1', video: 'svc-pack.mp4?v=1' } },
    { id: 'cover', name: 'تصميم غلاف كتاب', from: '10$', d: 'غلاف كتاب أو مذكرة أو كتيب إلكتروني.',
      sample: { t: 'نموذج غلاف كتاب', s: 'نموذج من الاستوديو لكتاب خيالي', img: 'svc-cover.jpg?v=1', video: 'svc-cover.mp4?v=1' } },
    { id: 'shirt', name: 'تصميم تيشيرت', from: '10$', d: 'تصميم مطبوعات للتيشيرتات والزي والفعاليات.',
      sample: { t: 'نموذج تصميم تيشيرت', s: 'نموذج من الاستوديو لنادي خيالي', img: 'svc-shirt.jpg?v=1', video: 'svc-shirt.mp4?v=1' } },
    { id: 'photo', name: 'تعديل صور وإزالة خلفية', from: '5$', d: 'تحسين الصور، إزالة الخلفية، وتجهيز صور المنتجات.',
      sample: { t: 'نموذج تعديل صورة منتج', s: 'نموذج من الاستوديو لمنتج خيالي', img: 'svc-photo.jpg?v=1', video: 'svc-photo.mp4?v=1' } },
    { id: 'format', name: 'تنسيق ملفات وتحويل PDF إلى Word', from: '5$', d: 'تنسيق ملفات Word والبحوث، وتحويل PDF أو الصور لنص قابل للتعديل.' },
    { id: 'excel', name: 'ملف Excel ولوحة متابعة', from: '10$', d: 'ملف Excel بمعادلات ورسوم لمتابعة المبيعات أو المخزون أو المصروفات.',
      sample: { t: 'نموذج ملف Excel', s: 'نموذج من الاستوديو لمحل خيالي', img: 'svc-excel.jpg?v=1', video: 'svc-excel.mp4?v=1' } },
    { id: 'voice', name: 'تعليق صوتي بالذكاء الاصطناعي', from: '10$', d: 'تعليق صوتي عربي لفيديوهاتك وإعلاناتك، بأصوات ذكاء اصطناعي.' },
    { id: 'proof', name: 'تدقيق لغوي', from: '5$', d: 'مراجعة الإملاء والنحو والصياغة في ملفك أو محتواك.' },
    { id: 'ads', name: 'إدارة الإعلانات الممولة', from: '15$', d: 'تجهيز حملة إعلانية واحدة ومتابعتها أسبوع. ميزانية الإعلان بيدفعها العميل للمنصة براها.' },
    { id: 'pages', name: 'إدارة صفحات التواصل (شهرياً)', from: '20$', d: 'محتوى ونشر ومتابعة لصفحة واحدة: ١٢ منشور في الشهر.' },
    { id: 'podcast', name: 'مونتاج بودكاست وتنظيف الصوت', from: '10$', d: 'تنقية الصوت من الضوضاء، قص الأخطاء، وضبط المستوى.' },
    { id: 'seo', name: 'تحسين الظهور في محركات البحث', from: '15$', d: 'تحسين عناوين ومحتوى موقعك عشان يتلقى أسهل في البحث، بدون ضمان ترتيب معين.' },
    { id: 'bizplan', name: 'خطة عمل لمشروعك', from: '25$', d: 'خطة عمل مرتبة: الفكرة، السوق، التكاليف، وخطوات التنفيذ.' }
  ];

  /* كلمات إنجليزية وشائعة بيكتبها الزباين في البحث، بتطابق نفس الخدمة */
  var SERVICE_ALIASES = {
    reel: 'reel reels tiktok instagram video ريل',
    design: 'design poster banner post story بوست بنر ستوري',
    site: 'website site web page موقع ويب',
    app: 'app system dashboard نظام',
    android: 'android apk اندرويد',
    pwa: 'pwa offline install',
    shop: 'pos shop dukani دكان متجر',
    stock: 'stock inventory مخزون',
    cash: 'accounting cash money حسابات',
    guide: 'guide directory دليل',
    jobs: 'jobs job hiring وظائف',
    calc: 'calculator calc حاسبة',
    motion: 'motion animation موشن',
    walk: 'walkthrough screens demo',
    logo: 'logo لوقو',
    ident: 'branding identity brand هوية',
    trans: 'translation translate english ترجمة',
    subs: 'subtitle subtitles caption ترجمة',
    transcribe: 'transcription voice تفريغ',
    write: 'writing content writer كتابة',
    thumb: 'thumbnail youtube يوتيوب',
    landing: 'landing page',
    bot: 'bot telegram تليقرام',
    edit: 'video edit editing montage youtube فيديو مونتاج',
    ui: 'ui ux interface واجهة',
    social: 'social media posts سوشيال',
    ad: 'ad ads advertising video اعلان',
    store: 'store ecommerce online متجر اونلاين',
    deck: 'presentation slides powerpoint عرض',
    data: 'data entry excel بيانات اكسل',
    research: 'research info بحث',
    cv: 'cv resume سيرة ذاتية وظيفة',
    menu: 'menu qr مطعم كافيه منيو قائمة طعام',
    invite: 'invitation wedding دعوة زفاف تخرج افتتاح',
    card: 'business card بطاقة كرت',
    flyer: 'flyer brochure فلاير بروشور إعلان مطبوع',
    info: 'infographic انفوجرافيك',
    profile: 'company profile بروفايل ملف تعريفي شركة',
    pack: 'packaging label عبوة ملصق ديباجة',
    cover: 'book cover غلاف كتاب',
    shirt: 'tshirt تيشيرت طباعة زي',
    photo: 'photo edit photoshop تعديل صور خلفية',
    format: 'word pdf format تنسيق تحويل بحث',
    excel: 'excel dashboard اكسل جدول',
    voice: 'voice over تعليق صوتي',
    proof: 'proofreading تدقيق لغوي إملاء',
    ads: 'ads facebook instagram اعلان ممول',
    pages: 'social media management ادارة صفحات',
    podcast: 'podcast audio بودكاست صوت',
    seo: 'seo google بحث قوقل',
    bizplan: 'business plan خطة عمل دراسة'
  };


  var EXTRA = {
    android: { get: ['ملف APK جاهز للتثبيت', 'بيشتغل من غير نت', 'بيتحدث أول ما يرجع الاتصال'], need: ['فكرة التطبيق ومحتواه', 'الشاشات الأساسية', 'الاسم والأيقونة لو عندك'] },
    pwa:     { get: ['يفتح من المتصفح ويتثبت على الشاشة', 'بيشتغل بدون نت', 'تحديثات تظهر لوحدها'], need: ['المحتوى أو البيانات اللي يعرضها', 'الشاشات المطلوبة', 'الاسم والأيقونة'] },
    shop:    { get: ['بيع وشراء ومخزون', 'حسابات الدكان وملخص يومي', 'واجهة عربية بسيطة'], need: ['نوع البضاعة والأسعار', 'هل في أكثر من مستخدم', 'أي تقارير محتاجها'] },
    stock:   { get: ['تسجيل الأصناف والكميات', 'حركة التوزيع والتقارير', 'تنبيهات النقص'], need: ['الأصناف أو الفئات', 'مين اللي بيستخدم النظام', 'طريقة التوزيع الحالية'] },
    cash:    { get: ['دخل ومصروف ورصيد', 'كل حركة مسجلة بتاريخها', 'ملخص واضح لآخر الشهر'], need: ['أنواع الحركات اللي تسجلها', 'هل في أكثر من خزنة', 'أي تقرير محتاجه'] },
    guide:   { get: ['محتوى مرتب وسهل التصفح', 'بحث سريع', 'يشتغل على الموبايل'], need: ['نوع المحتوى وأقسامه', 'مصدر البيانات', 'الشعار لو موجود'] },
    jobs:    { get: ['صفحة وظائف مرتبة', 'استقبال الطلبات', 'تحديث الفرص بسهولة'], need: ['نوع الوظائف', 'طريقة استقبال الطلبات', 'أي فلترة محتاجها'] },
    calc:    { get: ['نتيجة فورية حسب الأرقام', 'شرح بسيط لكل خطوة', 'يشتغل على الموبايل'], need: ['المعادلة أو طريقة الحساب', 'المدخلات المطلوبة', 'أمثلة على نتائج متوقعة'] },
    motion:  { get: ['موشن قصير بعربي واضح', 'موسيقى مناسبة', 'مقاس يناسب المنصة'], need: ['الفكرة أو النص', 'المدة التقريبية', 'أي ستايل بتحبه'] },
    walk:    { get: ['فيديو بيوري شاشات تطبيقك', 'تعليق عربي واضح', 'جاهز للمتجر والسوشيال'], need: ['صور أو لقطات الشاشات', 'الترتيب اللي تحبه', 'اسم التطبيق'] },
    reel:    { get: ['ريل عمودي ٣٠–٦٠ ثانية جاهز للنشر', 'قص ونصوص على الشاشة وموسيقى', 'تصدير بمقاس المنصة اللي تختارها'], need: ['اللقطات أو الفيديو الخام', 'الهدف من الريل والمنصة', 'أي ستايل أو أمثلة بتحبها'] },
    design:  { get: ['تصميم بمقاس المنصة', 'ملف جاهز للنشر', 'ضبط الألوان والخطوط على النسخة الأخيرة'], need: ['المقاس والمنصة', 'النص أو العرض المطلوب', 'اللوجو أو الألوان لو موجودة'] },
    site:    { get: ['صفحة أو تطبيق بسيط يشتغل على الموبايل', 'بتشوفه قبل التسليم', 'تصميم عربي مرتاح على الموبايل'], need: ['فكرة الموقع والهدف منه', 'المحتوى أو الخدمات اللي تعرضها', 'أي أمثلة لمواقع بتحبها'] },
    app:     { get: ['نظام كامل بعدة شاشات', 'تسجيل دخول ولوحة تحكم', 'قاعدة بيانات، وبتشوفه قبل التسليم'], need: ['فكرة النظام والمشكلة اللي بيحلها', 'الشاشات أو الوظائف الأساسية', 'أمثلة لتطبيقات بتحبها'] },
    logo:    { get: ['لوجو بألوان وخطوط', 'ملفات جاهزة للاستخدام', 'نسخة فاتحة ونسخة غامقة'], need: ['اسم النشاط ووصفه', 'الاستخدام الأساسي (سوشيال، لافتة، موقع)', 'ألوان أو ستايل بتحبه'] },
    ident:   { get: ['لوجو وألوان وخطوط', 'تطبيق الهوية على البطاقة والسوشيال', 'ملفات مرتبة للاستخدام'], need: ['اسم النشاط ووصفه', 'الاستخدام الأساسي', 'أمثلة هويات بتحبها'] },
    trans:   { get: ['ترجمة عربي / إنجليزي', 'مراجعة معاك قبل التسليم', 'ملف نصي منسق'], need: ['النص أو الملف', 'اتجاه الترجمة', 'أي مصطلحات لازم تفضل زي ما هي'] },
    subs:    { get: ['تفريغ الكلام وترجمته', 'سيرتايتل محروق على الفيديو', 'ملف الفيديو النهائي'], need: ['الفيديو', 'اللغة المطلوبة', 'لو فيه أسماء أو مصطلحات مهمة'] },
    transcribe: { get: ['نص عربي مرتب وجاهز للنسخ', 'مراجعة معاك قبل التسليم', 'سيرتايتل موقّت لو طلبته'], need: ['التسجيل الصوتي أو ملف الفيديو', 'اللهجة أو اللغة', 'لو فيه أسماء أو مصطلحات مهمة'] },
    write:   { get: ['نص عربي واضح', 'منشورات أو وصف خدمة', 'مراجعة معاك قبل التسليم'], need: ['الموضوع والهدف', 'الجمهور المستهدف', 'النبرة اللي تحبها'] },
    thumb:   { get: ['صورة مصغّرة بمقاس يوتيوب', 'خط واضح وصورة معبّرة', 'ملف جاهز للرفع'], need: ['عنوان الفيديو', 'صورة أو لقطة تفضلها', 'ألوان القناة لو موجودة'] },
    landing: { get: ['صفحة تعريف بخدمة أو منتج', 'زرار تواصل مباشر', 'بتشوفها قبل التسليم'], need: ['الخدمة أو المنتج', 'العرض الأساسي', 'طريقة التواصل اللي تحبها'] },
    bot:     { get: ['بوت تليجرام بيرد على العملاء', 'يستقبل الطلبات ويجمع البيانات', 'بيشتغل على حسابك'], need: ['نوع الأسئلة اللي يرد عليها', 'البيانات اللي تجمعها من العميل', 'اسم البوت المطلوب'] },
    edit:    { get: ['مونتاج مرتب وانتقالات نظيفة', 'تايبوغرافي ومزج صوت', 'ملف جاهز للنشر بمقاس المنصة'], need: ['اللقطات الخام', 'المدة والمنصة', 'ستايل أو أمثلة بتحبها'] },
    ui:      { get: ['شاشات مرتبة بألوان وخطوط واضحة', 'بتشوفها قبل التنفيذ', 'ملفات جاهزة للمبرمج'], need: ['فكرة التطبيق ووظائفه', 'الشاشات المطلوبة', 'الاسم والألوان لو موجودة'] },
    social:  { get: ['خمسة تصاميم بهوية واحدة', 'بوست أو ستوري بمقاس المنصة', 'ملفات جاهزة للنشر'], need: ['اسم النشاط والعرض', 'الألوان واللوجو لو موجودين', 'المنصة والمقاس'] },
    ad:      { get: ['إعلان قصير لمنتجك', 'ترجمة عربية وموسيقى', 'جاهز للنشر على السوشيال'], need: ['صور أو فيديو المنتج', 'اسم المنتج والميزة الأساسية', 'المنصة والمدة'] },
    store:   { get: ['صفحة منتجات وسلة وإتمام طلب', 'تشتغل على الموبايل', 'بتشوفها قبل التسليم'], need: ['المنتجات والأسعار', 'طريقة الدفع والتوصيل', 'الاسم والألوان لو موجودة'] },
    deck:    { get: ['شرائح مرتبة بالعربي', 'أرقام ورسوم واضحة', 'ملف جاهز للعرض'], need: ['الموضوع والهدف من العرض', 'الأرقام أو البيانات اللي تعرضها', 'عدد الشرائح التقريبي'] },
    data:    { get: ['ملف مرتب بدون تكرار', 'توحيد الأرقام والتواريخ', 'ملخص وإجماليات في الآخر'], need: ['البيانات أو الصور اللي عندك', 'الأعمدة المطلوبة', 'أي ترتيب أو تصفية تحبها'] },
    research:{ get: ['معلومات مجمعة ومرتبة', 'مصادر مذكورة مع كل معلومة', 'خلاصة قصيرة تقرأها بسرعة'], need: ['الموضوع أو السؤال', 'اللغة والعمق المطلوب', 'الشكل النهائي (ملف أو نص)'] },
    cv:      { get: ['تصميم مرتب وواضح', 'عربي أو إنجليزي', 'ملف PDF جاهز للإرسال والطباعة'], need: ['خبرتك وتعليمك ومهاراتك', 'الوظيفة أو المجال المستهدف', 'صورة لو داير تضيفها'] },
    menu:    { get: ['صفحة منيو بالصور والأسعار', 'كود QR جاهز للطباعة', 'تفتح من أي تلفون'], need: ['قائمة الأصناف وأسعارها', 'صور الأصناف لو متوفرة', 'اسم المحل وشعاره'] },
    invite:  { get: ['فيديو دعوة متحرك', 'بالأسماء والموعد والمكان', 'جاهز للإرسال بالواتساب'], need: ['نوع المناسبة', 'الأسماء والتاريخ والمكان', 'الألوان أو الستايل المفضل'] },
    card: { get: ['تصميم وجهين', 'ملف PDF للطباعة', 'صورة للواتساب'], need: ['الاسم والمسمى', 'الشعار لو عندك', 'البيانات الدايرها على البطاقة'] },
    flyer: { get: ['تصميم مرتب وواضح', 'ملف للطباعة', 'نسخة للسوشيال'], need: ['نص العرض أو المحتوى', 'الصور والشعار لو عندك', 'المقاس المطلوب'] },
    info: { get: ['تصميم يرتب المعلومة', 'أيقونات ورسوم', 'صورة بجودة عالية'], need: ['المعلومات أو الأرقام', 'الجمهور المستهدف', 'المقاس أو المنصة'] },
    profile: { get: ['ملف مرتب بعدة صفحات', 'صياغة الأقسام', 'ملف PDF جاهز'], need: ['معلومات الشركة وخدماتها', 'الشعار والصور', 'عدد الصفحات التقريبي'] },
    pack: { get: ['تصميم بمقاس العبوة', 'ملف للمطبعة', 'صورة عرض للتصميم'], need: ['اسم المنتج ومعلوماته', 'مقاس العبوة أو صورتها', 'الشعار لو عندك'] },
    cover: { get: ['تصميم الغلاف', 'مقاس للطباعة أو للنشر الإلكتروني', 'صورة للإعلان'], need: ['العنوان واسم المؤلف', 'موضوع الكتاب', 'المقاس'] },
    shirt: { get: ['تصميم بدقة الطباعة', 'خلفية شفافة', 'معاينة على التيشيرت'], need: ['الفكرة أو العبارة', 'الألوان', 'الشعار لو عندك'] },
    photo: { get: ['صورة معدّلة بجودة عالية', 'خلفية شفافة أو جديدة', 'مقاس المنصة'], need: ['الصور الأصلية', 'التعديل المطلوب', 'عدد الصور'] },
    format: { get: ['ملف Word منسّق', 'عناوين وفهرس مرتب', 'نسخة PDF'], need: ['الملف أو الصور', 'شروط التنسيق لو في', 'عدد الصفحات'] },
    excel: { get: ['ملف بمعادلات جاهزة', 'ملخص ورسوم', 'ورقة إدخال سهلة'], need: ['البيانات أو نموذج منها', 'الداير تتابعه', 'أي تقارير مطلوبة'] },
    voice: { get: ['ملف صوت واضح', 'اختيار صوت رجل أو امرأة', 'جاهز للدمج في الفيديو'], need: ['النص', 'نوع الصوت والأسلوب', 'مدة تقريبية'] },
    proof: { get: ['نص مصحّح', 'صياغة أوضح', 'ملف جاهز'], need: ['النص أو الملف', 'اللغة', 'عدد الصفحات'] },
    ads: { get: ['إعداد الحملة والجمهور', 'تصميم أو نص الإعلان حسب الاتفاق', 'تقرير بالنتائج'], need: ['المنتج أو الخدمة', 'المنصة والميزانية', 'المنطقة المستهدفة'] },
    pages: { get: ['خطة محتوى للشهر', 'تصميم ونشر المنشورات', 'تقرير شهري'], need: ['رابط أو اسم الصفحة', 'نوع نشاطك', 'عدد المنشورات المطلوب'] },
    podcast: { get: ['صوت نظيف ومتوازن', 'قص التوقفات والأخطاء', 'مقدمة وموسيقى حسب الطلب'], need: ['ملف التسجيل', 'المدة', 'أي أجزاء تتشال'] },
    seo: { get: ['فحص للموقع', 'كلمات البحث المناسبة', 'تحسين العناوين والوصف'], need: ['رابط أو اسم الموقع', 'نشاطك ومنطقتك', 'صلاحية التعديل لو متوفرة'] },
    bizplan: { get: ['ملف خطة عمل', 'تقدير التكاليف والإيرادات', 'خلاصة للعرض على ممول أو شريك'], need: ['فكرة المشروع', 'المنطقة ورأس المال المتوقع', 'أي أرقام عندك'] }
  };
  var SVC_GROUPS = { reel: ['فيديو'], design: ['تصميم وإعلان'], site: ['بوتات', 'صفحات تنزيل'], app: ['بوتات', 'صفحات تنزيل'], logo: ['تصميم وإعلان'], ident: ['تصميم وإعلان'], trans: ['ترجمة وسيرتايتل'], subs: ['ترجمة وسيرتايتل'], transcribe: ['ترجمة وسيرتايتل'], write: ['تصميم وإعلان'], thumb: ['تصميم وإعلان'], landing: ['صفحات تنزيل'], bot: ['بوتات'] };
    SERVICES.forEach(function (s) {
          var t = (window.SVC_SAMPLES || {})[s.id];
          if (!t || !t.img) return;
          s.sample = { t: t.t || s.name, s: t.s || '', img: t.img };
    });
    SVC_GROUPS.site = SVC_GROUPS.app = SVC_GROUPS.landing = null;
    var SVC_IMG = { site: 'svc-site.svg', app: 'svc-app.svg', pwa: 'svc-pwa.svg', shop: 'svc-shop.svg', cash: 'svc-cash.svg', guide: 'svc-guide.svg', jobs: 'svc-jobs.svg', calc: 'svc-calc.svg', landing: 'svc-landing.svg' };
    SERVICES.forEach(function (s) {
          if (!SVC_IMG[s.id]) return;
          var t = (window.SVC_SAMPLES || {})[s.id] || {};
          s.sample = { t: t.t || s.name, s: t.s || '', img: SVC_IMG[s.id] };
    });
  var SVC_REAL = {
    reel: { t: 'ريل ورشة أثاث — دار الخشب', s: 'ريل عمودي لعلامة خيالية، بنصوص وموسيقى', img: 'reel-furniture.jpg?v=1', video: 'reel-furniture.mp4?v=1' },
    edit: { s: 'مقطع مقصوص بتعليق وانتقالات', img: 'sample-edit.jpg', live: 'https://ahmedsayed-sd-prices.github.io/studio/edit/', btn: 'شغّل الفيديو', hint: 'نموذج مونتاج من الاستوديو' },
    write: { t: 'مقال جاهز — خمس خطوات لاختيار اسم مشروعك', s: 'مستند Word حقيقي بيفتح هنا', img: 'svc-write.svg', live: 'doc-article.html?v=2', hint: 'المستند بيفتح جوه التطبيق وتقرأه كامل', btn: 'افتح المستند' }
  };
  SERVICES.forEach(function (s) {
        var r = SVC_REAL[s.id]; if (!r) return;
        var b = s.sample || {};
        s.sample = { t: r.t || b.t || s.name, s: r.s || b.s || '', img: r.img || b.img, video: r.video, live: r.live, hint: r.hint, btn: r.btn };
  });
  var BRIEF = 'نوع الشغل: \nالمقاس أو المنصة: \nالموعد اللي محتاجه: \nالميزانية التقريبية: \nأمثلة أو ستايل بتحبه: ';

  var ICONS = {
    reel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>',
    design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="12" height="12" rx="2.5"/><path d="M9 21h9a3 3 0 0 0 3-3V9"/></svg>',
    site: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>',
    trans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    subs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 14h4M13 14h4M7 10.5h10"/></svg>',
    transcribe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/></svg>',
    write: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
    thumb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 17l5-4 3.5 3L16 12l4 4"/></svg>',
    app: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 6h6M9 9.5h6"/></svg>',
    android: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M9.5 6h5M10.5 18h3"/></svg>',
    pwa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M3 9l1.6-4.2A2 2 0 0 1 6.5 3.5h11a2 2 0 0 1 1.9 1.3L21 9"/><path d="M9 13h6"/></svg>',
    stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-5 9 5-9 5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="12" cy="12" r="3"/><path d="M6.5 9v6M17.5 9v6"/></svg>',
    guide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M8 7.5h7M8 11h5"/></svg>',
    jobs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7.5" width="18" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 13h18"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>',
    motion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10.5 9.5v5l4-2.5z" fill="currentColor" stroke="none"/><path d="M17.5 3.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/></svg>',
    walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M9.5 6.5h5M9.5 10h5M9.5 13.5h3"/><path d="M4 8.5l-1.5 1.5L4 11.5"/></svg>',
    landing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16V8m0 0l-3.5 3.5M12 8l3.5 3.5"/></svg>',
    ident: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4a3 3 0 0 0 3-3 5 5 0 0 0-5-5z"/><circle cx="8.5" cy="9" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="7.5" cy="13.5" r="1"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V4.5M9.5 13h.01M14.5 13h.01M9.5 16.5h5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 10h18M3 14h18M8 6v12M16 6v12"/></svg>',
    ui: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M9.5 6.5h5M9.5 10h5M9.5 13.5h5M9.5 17h3"/></svg>',
    social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="13" height="13" rx="2.5"/><path d="M8 21h10a3 3 0 0 0 3-3V8"/><path d="M6.5 12l2.5-3 2 2.5 1.5-1.5"/></svg>',
    ad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a2 2 0 0 0 2 2h2l6 4V4L8 8H6a2 2 0 0 0-2 2z"/><path d="M18 9.5a4 4 0 0 1 0 5"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.2l2.6 12h12l2.2-8.5H6"/></svg>',
    deck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M12 16v4M8 20h8"/><path d="M7 12l3-3 2.5 2.5L16 8"/></svg>',
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M3 15h18M9 9.5V20"/></svg>',
    research:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5"/></svg>',
    cv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="9" r="2.3"/><path d="M8.5 15h7M8.5 18h5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="6" height="6" rx="1"/><rect x="14" y="3" width="6" height="6" rx="1"/><rect x="4" y="15" width="6" height="6" rx="1"/><path d="M14 14h3v3h-3zM20 20v.01M20 14v.01M14 20v.01"/></svg>',
    invite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 11h6M7 14h9"/></svg>',
    flyer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/></svg>',
    pack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/></svg>',
    cover: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/></svg>',
    shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l-5 4 3 4 2-1v9h8v-9l2 1 3-4-5-4c-1 3-7 3-8 0z"/></svg>',
    photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-3 4 4"/></svg>',
    format: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/></svg>',
    excel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/></svg>',
    voice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    proof: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/></svg>',
    ads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l8 4V6l-8 4zM18 9a4 4 0 0 1 0 6"/></svg>',
    pages: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/></svg>',
    podcast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    seo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/></svg>',
    bizplan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/></svg>'
  };

  var SAMPLES = [
    { g: 'فيديو', items: [
      { t: 'موشن جرافيك ٢٥ ثانية', s: 'موشن عمودي بتعليق عربي وموسيقى', u: 'https://ahmedsayed-sd-prices.github.io/studio/' },
      { t: 'مونتاج فيديو ١٦ ثانية', s: 'قص وانتقالات وتصميم صوتي', u: 'https://ahmedsayed-sd-prices.github.io/studio/edit/' },
      { t: 'ريل قهوة — بُنّ الضُّحى', s: 'ريل عمودي لعلامة خيالية، بنصوص وموسيقى', img: 'reel-coffee.jpg?v=1', video: 'reel-coffee.mp4?v=1', lazyVideo: true },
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
    { g: 'أنظمة وتطبيقات', items: [
      { t: 'دكاني — إدارة الدكان', s: 'نظام إدارة دكان كامل', u: 'https://ahmedsayed-sd-prices.github.io/dukkani/' },
      { t: 'إيكو — توزيع الأدوية', s: 'نظام إدارة وتوزيع', u: 'https://ahmedsayed-sd-prices.github.io/eco-pharma/' },
      { t: 'خزنة', s: 'نظام حسابات وخزنة', u: 'https://ahmedsayed-sd-prices.github.io/khazna/' },
      { t: 'أسعار اليوم', s: 'تطبيق أسعار وبيانات حية', u: 'https://ahmedsayed-sd-prices.github.io/sudan-prices/' },
      { t: 'دليل السفر بين المدن', s: 'دليل محتوى منظم', u: 'https://ahmedsayed-sd-prices.github.io/safar/' },
      { t: 'فرص عمل السودان', s: 'موقع وظائف وفرص', u: 'https://ahmedsayed-sd-prices.github.io/sudan-jobs/' },
      { t: 'حاسبة الطاقة الشمسية', s: 'حاسبة تفاعلية', u: 'https://ahmedsayed-sd-prices.github.io/solar/' },
      { t: 'دليل الأكواد والخدمات', s: 'دليل USSD للخدمات', u: 'https://ahmedsayed-sd-prices.github.io/ussd/' }
    ]},
    { g: 'صفحات تنزيل', items: [
      { t: 'صفحة تنزيل — دليلك الحكومي', s: 'صفحة تطبيق فيها فيديو وزرار تنزيل', u: 'https://ahmedsayed-sd-prices.github.io/downloads/dalilak/' },
      { t: 'صفحة تنزيل — أسعار اليوم', s: 'نفس الطريقة لتطبيق أسعار', u: 'https://ahmedsayed-sd-prices.github.io/downloads/asaar-alyoum/' },
      { t: 'صفحة تنزيل — مدرّس الإنجليزي', s: 'صفحة تطبيق تعليمي', u: 'https://ahmedsayed-sd-prices.github.io/downloads/english-tutor/' }
    ]}
  ];

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e;
    syncInstallButton();
  });
  var view = document.getElementById('view');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  var pollTimer = null;
  var currentRoute = '', renderedHash = null, viewEpoch = 0;
  var threadReads = Object.create(null);

  /* One real history entry per navigation. Browser/Android and the header share it. */
  var NAV_KEY = 'studioNav2', renderedEntry = null, restoreThreadY = null;
  var scrollPositions = Object.create(null), scrollKeys = [], backLock = 0, navCounter = 0;
  try { history.scrollRestoration = 'manual'; } catch (_) {}
  /* نماذج تفتح جوه الاستوديو: صفحات النماذج وملفاتها المرسومة بتتعرض في عارض داخلي. */
  function viewSlug(u) {
    return String(u).replace(/^https:\/\/ahmedsayed-sd-prices\.github\.io\//, '').replace(/\?.*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function viewFor(slug) {
    var items = [];
    SAMPLES.forEach(function (g) { items = items.concat(g.items, WORK_ADDITIONS[g.g] || []); });
    SERVICES.forEach(function (x) { if (x.sample) items.push(x.sample); });
    for (var i = 0; i < items.length; i++) {
      var links = [items[i].u, items[i].vid, /\.svg$/.test(items[i].file || '') ? items[i].file : null];
      for (var j = 0; j < links.length; j++) if (links[j] && viewSlug(links[j]) === slug) return { url: links[j], title: items[i].t };
    }
    return null;
  }
  function viewerView(v) {
    return '<div class="fade viewer"><h2 class="viewer-title">' + esc(v.title) + '</h2>' +
      '<iframe class="viewframe" src="' + esc(v.url) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="' + esc(v.title) + '"></iframe>' +
      '<a class="btn" href="#/chat?t=' + encodeURIComponent('عايز شغل زي: ' + v.title) + '">عايز زي ده</a></div>';
  }
  function cleanHash(hash) {
    if (typeof hash !== 'string' || !hash || hash === '#/') return '#/home';
    var route = hash.split('?')[0];
    if (route === '#/chat' || route === '#/order') return hash;
    if (/^#\/(?:home|services|work|orders|how|faq)$/.test(route)) return route;
    if (/^#\/s\/[a-z0-9-]+$/.test(route)) return SERVICES.some(function (x) { return x.id === route.slice(4); }) ? route : '#/services';
    if (/^#\/t\/[A-Z0-9]{6}$/.test(route)) return route;
    if (/^#\/v\/[a-z0-9-]+$/.test(route)) return viewFor(route.slice(4)) ? route : '#/work';
    return '#/home';
  }
  function parentOf(route) {
    if (route.indexOf('#/s/') === 0) return '#/services';
    if (route.indexOf('#/v/') === 0) return '#/work';
    if (route.indexOf('#/t/') === 0) return '#/orders';
    return '#/home';
  }
  function newEntry(route) { return { route:route, key:Date.now().toString(36)+'-'+(++navCounter).toString(36)+'-'+Math.random().toString(36).slice(2,8) }; }
  function navState(hash) {
    var v = history.state && history.state[NAV_KEY];
    if (!v || !v.entry || v.entry.route !== hash || typeof v.entry.key !== 'string' || !Array.isArray(v.trail) || v.trail.length>40) return null;
    return v;
  }
  function storeState(nav, hash, replace) {
    var extra = history.state && typeof history.state === 'object' ? history.state : {};
    var state = Object.assign({},extra); state[NAV_KEY] = nav;
    if (replace) history.replaceState(state, '', hash); else history.pushState(state, '', hash);
  }
  function navAt(hash) {
    var known = navState(hash);
    if (known) return known;
    var fresh = {entry:newEntry(hash),trail:[]};
    var url=(!location.hash&&hash==='#/home') ? location.pathname + location.search : hash;
    try { storeState(fresh,url,true); } catch (_) {}
    return fresh;
  }
  function recordScroll() {
    if (!renderedEntry) return;
    var k=renderedEntry.key;
    if (!(k in scrollPositions)) scrollKeys.push(k);
    scrollPositions[k]=Math.max(0,window.scrollY || window.pageYOffset || 0);
    if (scrollKeys.length>60) delete scrollPositions[scrollKeys.shift()];
  }
  function travel(delta) {
    if (backLock) return;
    recordScroll();
    try { backLock=setTimeout(function () { backLock=0; },700); history.go(delta); }
    catch (_) { clearTimeout(backLock); backLock=0; }
  }
  function go(hash, replace) {
    hash=cleanHash(hash);
    var current=cleanHash(location.hash), here=navAt(current), trail=here.trail;
    if (hash===current || backLock) return;
    if (!replace && trail.length) {
      // Re-selecting the exact predecessor, or selecting Home already in this app's history, pops instead of duplicating it.
      if (trail[trail.length-1].route===hash) { travel(-1); return; }
      if (hash==='#/home') for (var i=trail.length-1;i>=0;i--) if (trail[i].route===hash) { travel(i-trail.length); return; }
    }
    recordScroll();
    try { storeState({entry:newEntry(hash),trail:replace?trail:trail.concat([here.entry]).slice(-40)},hash,replace); }
    catch (_) { if (replace) location.replace(hash); else location.hash=hash; return; }
    render();
  }
  function studioBack() {
    var current=cleanHash(location.hash), here=navAt(current);
    if (backLock || current==='#/home') return;
    if (here.trail.length) { travel(-1); return; }
    // A cold open on a deep link gets a safe parent, never an unrelated website.
    go(parentOf(current.split('?')[0]),true);
  }
  function historyChanged() {
    if (backLock) { clearTimeout(backLock); backLock=0; }
    render();
  }
  document.addEventListener('click', function (e) {
    var lb = e.target && e.target.closest ? e.target.closest('.live-open') : null;
    if (lb) {
      var box = lb.parentNode;
      var src = box.getAttribute('data-live') || '';
      if (src) box.innerHTML = '<iframe class="liveframe' + (/\.html$/.test(src) ? ' doc' : '') + '" src="' + esc(src) + '" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="نموذج من الاستوديو"></iframe>';
      return;
    }
    var a = e.target;
    while (a && a !== document && !(a.tagName && a.tagName.toLowerCase() === 'a')) a = a.parentNode;
    if (!a || a === document) return;
    if (a.hasAttribute('data-focus-composer')) {
      var composer = document.getElementById('cm');
      if (composer) { e.preventDefault(); composer.focus(); }
      return;
    }
    if (a.hasAttribute('data-work-apk')) {
      var downloadStatus = document.getElementById('workDownloadStatus');
      if (navigator.onLine === false) {
        e.preventDefault();
        if (downloadStatus) downloadStatus.textContent = 'التنزيل بيحتاج اتصال بالنت.';
      } else if (downloadStatus) downloadStatus.textContent = 'جاري التنزيل…';
      return;
    }
    if (a.getAttribute('data-ext')) {
      if (navigator.onLine === false) {
        e.preventDefault();
        toast('النماذج بتحتاج نت عشان تفتح، جرّبها بعد ما يرجع الاتصال');
      }
      return;
    }
    var href = a.getAttribute('href') || '';
    if (href.indexOf('#/') !== 0) return;
    e.preventDefault();
    if (href.indexOf('#/v/') === 0 && navigator.onLine === false) { toast('النماذج بتحتاج نت عشان تفتح، جرّبها بعد ما يرجع الاتصال'); return; }
    go(href, false);
  }, false);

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
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function records(key) {
    var value = lsGet(key, []);
    return Array.isArray(value) ? value.filter(function (x) { return x && typeof x === 'object' && !Array.isArray(x); }) : [];
  }
  function savedThread(id) {
    var value = lsGet(LT + id, null);
    if (!value || value.id !== id || !Array.isArray(value.messages)) return null;
    value.messages = value.messages.filter(function (m) { return m && typeof m === 'object' && !Array.isArray(m); });
    return value;
  }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* ---------- وقت نسبي + مؤشر القراءة + شارة المحادثات ---------- */
  function rel(ts) {
    if (!ts) return '';
    var d = Date.now() - ts;
    if (d < 60000) return 'الآن';
    if (d < 3600000) return 'قبل ' + Math.floor(d / 60000) + ' دقيقة';
    if (d < 86400000) return 'قبل ' + Math.floor(d / 3600000) + ' ساعة';
    if (d < 172800000) return 'امبارح';
    return fmtTime(ts).split(' · ')[0];
  }
  function studioLast(o) {
    var mx = 0;
    (o.messages || []).forEach(function (m) { if (m.from === 'studio' && m.at > mx) mx = m.at; });
    if (o.seenAt && o.seenAt > mx) mx = o.seenAt;
    return mx;
  }
  function markSeen(o) { var mx = studioLast(o); if (mx) lsSet(SK + o.id, mx); }
  function unreadCount() {
    var n = 0;
    orders().forEach(function (o) {
      var c = savedThread(o.id);
      if (!c || !c.messages) return;
      var seen = lsGet(SK + o.id, 0);
      if (c.messages.some(function (m) { return m.from === 'studio' && m.at > seen; })) n++;
    });
    return n;
  }
  function paintBadge() {
    var el = document.getElementById('tabBadge');
    if (!el) return;
    var n = unreadCount();
    if (n > 0) { el.textContent = n > 9 ? '٩+' : String(n); el.hidden = false; }
    else { el.hidden = true; el.textContent = ''; }
  }
  var refreshing = false, ordersSig = '';
  function refreshCaches() {
    if (refreshing || navigator.onLine === false || document.hidden) return;
    var list = orders().slice(0, 8), i = 0;
    if (!list.length) { paintBadge(); return; }
    refreshing = true;
    (function next() {
      if (i >= list.length || navigator.onLine === false || document.hidden) {
        refreshing = false;
        paintBadge();
        if (currentRoute === '#/orders') {
          var sig = orders().map(function (x) { return x.id + '|' + x.status + '|' + (x.lastAt || 0) + '|' + (x.last || ''); }).join('~');
          if (sig !== ordersSig) { ordersSig = sig; try { view.innerHTML = ordersView(); } catch (e) {} }
        }
        return;
      }
      var o = list[i++];
      if (!o.token || currentRoute === '#/t/' + o.id) return next();
      readThreadForView(o).then(function (order) {
          if (currentRoute !== '#/t/' + o.id) {
            noticeReply(o.id, order);
            lsSet(LT + o.id, order);
            patchOrder(o.id, { status: order.status, lastAt: order.lastAt || order.createdAt,
              last: lastText(order), service: order.service });
          }
          next();
        }).catch(function () { next(); });
    })();
  }
  function lastText(o) {
    var m = o.messages || [];
    return m.length ? String(m[m.length - 1].text || '').slice(0, 90) : '';
  }
  function saveDraft(id, text) {
    if (text && text.trim()) lsSet(LD + (id || 'new'), text);
    else lsDel(LD + (id || 'new'));
  }
  function getDraft(id) { var text = lsGet(LD + (id || 'new'), ''); return typeof text === 'string' ? text : ''; }
  /* ---------- صدى محلي: رسالة العميل تظهر لحظة ما يدوس إرسال ---------- */
  var LP = 'as_pend_';
  var lastPainted = null;
  function pendGet(id) {
    var viewId = id || 'new';
    var q = queueRead();
    var prior = records(LP + viewId).filter(function (p) { return !q.some(function (d) { return d.u === p.u; }); });
    return prior.map(function(p) { return Object.assign({},p,{st:'needs'}); }).concat(q.filter(function (d) { return (d.uiId || d.id || 'new') === viewId; }).map(function (d) {
      return {u:d.u, t:d.text || (d.order && (d.order.details || d.order.service)) || '', at:d.at || Date.now(),
        st:d.issue ? 'needs' : (activeSend === d.u ? activeStage : 'queued')};
    }));
  }
  function pendDrop(id, u) {
    var key = LP + (id || 'new');
    lsSet(key, records(key).filter(function (p) { return p.u !== u; }));
  }
  function pendSig(id) {
    var a = pendGet(id);
    return JSON.stringify(a.map(function (p) { return [p.u,p.t,p.at,p.st]; }));
  }
  function pendHtml(id) {
    return pendGet(id).map(function (p) {
      return '<div class="bub client pend" data-pending="' + esc(p.u) + '"><span class="ptxt">' + esc(p.t) + '</span>' +
        '<time>' + esc(fmtTime(p.at)) + '</time>' +
        '<em class="pst ' + esc(p.st) + '">' + (p.st === 'needs'
          ? 'الإرسال ما اكتمل. الرسالة محفوظة.'
          : p.st === 'checking' ? 'بنأكد وصولها…'
          : p.st === 'queued' ? (navigator.onLine === false
              ? 'محفوظة على الجهاز. بنرسلها لما يرجع الاتصال.'
              : 'الإرسال لسه ما اتأكد. بنحاول تاني تلقائياً.')
          : 'قيد الإرسال…') + '</em>' + (p.st === 'needs'
            ? '<button type="button" class="btn ghost pending-edit" data-edit-pending="' + esc(p.u) + '">راجع الرسالة</button>' : '') + '</div>';
    }).join('');
  }
  function echoPaint(id) {
    if (!document.getElementById('msgs')) return;
    var o = lastPainted;
    if (id) {
      var st = savedThread(id);
      if (st && (!o || o.id !== id || (st.messages || []).length >= (o.messages || []).length)) o = st;
      if (!o || o.id !== id) o = findOrder(id);
    }
    if (o) paintThread(o);
  }
  function paintStartPend() {
    var box = document.getElementById('pendBox');
    if (box) box.innerHTML = pendHtml('new');
  }
  function netBar() {
    var el = document.getElementById('netBar');
    if (!el) return;
    if (navigator.onLine === false) el.hidden = false; else el.hidden = true;
  }

  function orders() { return records(LS).filter(function (o) { return typeof o.id === 'string' && o.id.length > 0; }); }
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

  function statusLabel(s) {
    if (s === 'answered') return 'تم الرد عليك';
    if (s === 'quoted') return 'في انتظار الدفع حسب عرضك';
    if (s === 'payclaim') return 'بنراجع تحويلك';
    if (s === 'paid') return 'بنشتغل على طلبك';
    if (s === 'delivered') return 'جاهز لمراجعتك';
    if (s === 'revision') return 'بنعدل ملاحظاتك';
    if (s === 'done') return 'تم التسليم';
    if (s === 'closed') return 'تم';
    return 'في انتظار الرد';
  }
  function fmtTime(ts) {
    try {
      var d = new Date(ts);
      return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' · ' +
        d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  /* ---------- API ---------- */
  /* لو المتصفح القديم ما فيهوش fetch، بنبعت بـ XMLHttpRequest بدل ما الرسالة تضيع */
  function xhrSend(url, o) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open(o.method || 'GET', url, true);
      x.timeout = o.timeout || (o.body ? 30000 : 15000);
      if (o.headers) for (var h in o.headers) { try { x.setRequestHeader(h, o.headers[h]); } catch (e) {} }
      x.onload = function () {
        var j = null;
        try { j = JSON.parse(x.responseText); } catch (e) { j = null; }
        if (!j) return rej(new Error('bad-response'));
        if (x.status >= 400 || j.error) return rej(new Error(j.error || ('http-' + x.status)));
        res(j);
      };
      x.onerror = function () { rej(new Error('network')); };
      x.ontimeout = function () { rej(new Error('timeout')); };
      x.onabort = function () { rej(new Error('timeout')); };
      try { x.send(o.body || null); } catch (e) { rej(new Error('network')); }
    });
  }

  function baseHost() { try { var h = localStorage.getItem(HOSTKEY); return (h === 'b' || h === '"b"') ? API2 : API; } catch (e) { return API; } }
  function setHost(base) { try { localStorage.setItem(HOSTKEY, base === API2 ? 'b' : 'a'); } catch (e) {} }
  function netErr(e) {
    var c = (e && e.message) || '';
    if (/^(closed|denied|empty|not-found|too-many|bad-json|name|phone|service|details)$/.test(c)) return false;
    if (c.indexOf('http-4') === 0) return false;
    return true;
  }
  function api(path, body, settings) {
    settings = settings || {};
    var opt = body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {};
    function once(base) {
      var o = { method: opt.method || 'GET', headers: opt.headers || {}, cache: 'no-store' };
      if (opt.body) o.body = opt.body;
      if (typeof fetch !== 'function' || !window.AbortController) { o.timeout=settings.timeout; return xhrSend(base+path,o); }
      var ctl = null, t = null;
      if (window.AbortController) {
        ctl = new AbortController(); o.signal = ctl.signal;
        t = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, settings.timeout || (opt.body ? 60000 : 20000));
      }
      return fetch(base + path, o).then(function (r) {
        return r.json().then(function (j) {
          if (!j || !r.ok || j.error) throw new Error((j && j.error) || ('http-' + r.status));
          return j;
        }, function () { throw new Error(r.ok ? 'bad-response' : ('http-' + r.status)); });
      }).then(function (value) { if (t) clearTimeout(t); return value; }, function (err) {
        if (t) clearTimeout(t); throw err;
      });
    }
    var first = settings.host || baseHost();
    if (settings.single) return once(first);
    var other = first === API ? API2 : API;
    var p = once(first);
    if (!body && !settings.skipRepeat) p = p.catch(function () { return once(first); });
    return p.catch(function (e) {
      if (!netErr(e)) throw e;
      return once(other).then(function (j) { setHost(other); return j; });
    });
  }

  var REASONS = {
    'too-many': 'الإرسال متأخر شوية؛ بنحاول تاني تلقائياً.',
    'empty': 'اكتب رسالة أطول شوية',
    'service': 'اختار الخدمة المطلوبة الأول',
    'details': 'اكتب تفاصيل أكتر عن الطلب',
    'closed': 'المحادثة دي اتقفلت'
  };
  function failToast(err) {
    var c = (err && err.message) || '';
    if (REASONS[c]) { toast(REASONS[c], true); return; }
    toast('ما اتأكد وصول الطلب. راجع الحالة قبل ما تحاول تاني.', true);
  }

  /* ---------- قطع مساعدة ---------- */
  function chipsHtml() {
    var picks = ['reel', 'design', 'site', 'trans'];
    return '<div class="chips">' + picks.map(function (id) {
      var x = SERVICES.filter(function (y) { return y.id === id; })[0];
      return x ? '<button type="button" class="chip" data-svc="' + esc(x.id) + '">' + esc(x.name) + '</button>' : '';
    }).join('') + '</div>';
  }
  function pricesHtml() {
    return '<details class="prices"><summary>الخدمات والأسعار</summary>' +
      SERVICES.map(function (x) {
        return '<div class="prow"><span>' + esc(x.name) + '</span>' + sdgHtml(x, 'i') + '<b>' + esc(x.from) + '</b></div>';
      }).join('') +
      '<p class="note">الأسعار نهائية وما بتتغير بعد الاتفاق.</p>' + rateNoteHtml() + '</details>';
  }

  /* ---------- views ---------- */
  function home() {
    return '<div class="fade">' +
      '<section class="hero">' +
        '<span class="kicker">استوديو A.S. الرقمي</span>' +
        '<h1>خدمات رقمية كاملة: تصميم، فيديو، مواقع وتطبيقات، وبوتات</h1>' +
        '<p>من بوست واحد لتطبيق كامل على الموبايل، أحنا معاك خطوة بخطوة. اكتب اللي محتاجه هنا، والرد بيوصلك في نفس المحادثة.</p>' +
        '<div class="stack">' +
          '<a class="btn" href="#/chat">ابدأ محادثة</a>' +
          '<div class="btn-row">' +
            '<a class="btn ghost" href="#/work">شوف نماذج شغلنا</a>' +
            '<a class="btn ghost" href="#/services">الخدمات والأسعار</a>' +
          '</div>' +
        '</div>' +
        '<div class="trust"><span>بنرد عليك في نفس المحادثة</span><span>الأسعار واضحة من الأول</span><span>بتشوف الشغل قبل التسليم</span></div>' +
      '</section>' +
      '<div class="btn-row" style="margin-bottom:12px"><a class="btn ghost" href="#/how">إزاي بنشتغل</a><a class="btn ghost" href="#/faq">أسئلة شائعة</a></div>' +
      installHtml() +
      '<h2 class="h1">خدمات بنعملها كتير</h2>' +
      SERVICES.slice(0, 4).map(serviceCard).join('') +
      '<a class="btn ghost" href="#/services" style="margin-top:2px">كل الخدمات</a>' +
      '<p class="note">الأسعار نهائية بالدولار، ومعاها ما يعادلها بالجنيه.</p>' +
      rateNoteHtml() +
      '</div>';
  }
  function serviceCard(s) {
    return '<a class="card" href="#/s/' + s.id + '">' +
      '<div class="svc"><div class="ico">' + (ICONS[s.id] || '') + '</div>' +
      '<div class="body"><div class="row"><h3>' + esc(s.name) + '</h3>' + priceHtml(s) + '</div>' +
      '<p>' + esc(s.d) + '</p><span class="go">شوف التفاصيل والسعر ←</span></div></div></a>';
  }

  function priceHtml(x) {
    return '<div class="pricebox"><span class="price">' + esc(x.from) + '</span>' + sdgHtml(x, 'span') + '</div>';
  }
  /* سعر الجنيه: رقم واحد لليوم كله من rate.json، بيتحدث مع أول جولة كل يوم. */
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var RATE = null;
  function goodRate(r) {
    if (!r || !(r.usd > 1000) || !/^\d{4}-\d\d-\d\d$/.test(r.date)) return false;
    var age = Date.now() - Date.parse(r.date + 'T00:00:00+02:00');
    return age > -864e5 && age < 3 * 864e5;
  }
  try { var saved = JSON.parse(localStorage.getItem('as-rate')); if (goodRate(saved)) RATE = saved; } catch (e) {}
  function sdgText(usd) {
    return RATE && usd > 0 ? Math.round(usd * RATE.usd).toLocaleString('en-US') + ' جنيه' : '';
  }
  function sdgHtml(x, tag) {
    var usd = parseFloat(x.from) || 0;
    return '<' + tag + ' class="sdg" data-usd="' + usd + '">' + sdgText(usd) + '</' + tag + '>';
  }
  function rateNote() {
    return RATE ? 'سعر الجنيه ليوم ' + Number(RATE.date.slice(8)) + ' ' + MONTHS[RATE.date.slice(5, 7) - 1] + '، ثابت طول اليوم ويتحدد من جديد كل صباح.' : '';
  }
  function rateNoteHtml() { return '<p class="note ratenote">' + rateNote() + '</p>'; }
  function paintRate() {
    Array.prototype.forEach.call(document.querySelectorAll('.sdg[data-usd]'), function (el) { el.textContent = sdgText(Number(el.getAttribute('data-usd'))); });
    Array.prototype.forEach.call(document.querySelectorAll('.ratenote'), function (el) { el.textContent = rateNote(); });
  }
  function loadRate() {
    fetch('rate.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (r) {
      if (!goodRate(r)) return;
      RATE = { date: r.date, usd: r.usd };
      try { localStorage.setItem('as-rate', JSON.stringify(RATE)); } catch (e) {}
      paintRate();
    }).catch(function () {});
  }
  loadRate();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) loadRate(); });
  var V = { dukkani: ['-3','بيع ومخزون وفاتورة'], 'eco-pharma': ['-2','مخزون ونواقص وتوزيع'], khazna: ['-2','دخل ومصروف ورصيد'], safar: ['-2','مسافة ووقت وسعر'], solar: ['-2','حساب البطارية والألواح'], 'sudan-prices': ['-2','الأسعار تتغير مع القسم'], 'sudan-jobs': ['-2','فلتر المدينة وبطاقات الفرص'], ussd: ['-2','أكواد الخدمات جاهزة'], 'downloads-dalilak': ['-2','صفحة تنزيل — دليل حكومي'], 'downloads-asaar-alyoum': ['-2','صفحة تنزيل — أسعار اليوم'], 'downloads-english-tutor': ['-2','صفحة تنزيل — تعليمي'] };
  SAMPLES.forEach(function (g) {
        if (g.g !== 'أنظمة وتطبيقات' && g.g !== 'صفحات تنزيل') return;
        g.items.forEach(function (it) {
                var seg = it.u.split('github.io/')[1].split('/').filter(Boolean).join('-');
                if (V[seg]) { it.video = 'demo-' + seg + V[seg][0] + '.mp4?v=1'; it.img = 'demo-' + seg + V[seg][0] + '.jpg?v=1'; it.s = V[seg][1]; delete it.u; }
                else { it.u = 'demo-' + seg + '.html'; it.s = 'نموذج من الاستوديو يفتح ويشتغل'; }
        });
  });  var DT = { 'دكاني — إدارة الدكان': 'نموذج إدارة دكان', 'إيكو — توزيع الأدوية': 'نموذج إدارة وتوزيع', 'خزنة': 'نموذج حسابات وخزنة', 'أسعار اليوم': 'نموذج أسعار اليوم', 'دليل السفر بين المدن': 'نموذج دليل سفر', 'فرص عمل السودان': 'نموذج وظائف', 'حاسبة الطاقة الشمسية': 'نموذج حاسبة شمسية', 'دليل الأكواد والخدمات': 'نموذج دليل أكواد', 'صفحة تنزيل — دليلك الحكومي': 'نموذج صفحة تنزيل — دليل حكومي', 'صفحة تنزيل — أسعار اليوم': 'نموذج صفحة تنزيل — أسعار', 'صفحة تنزيل — مدرّس الإنجليزي': 'نموذج صفحة تنزيل — تعليمي' };
    SAMPLES.forEach(function (g) { g.items.forEach(function (it) { if (DT[it.t]) it.t = DT[it.t]; }); });
  var WORK_ADDITIONS = {
    'تصميم وإعلان': [
      { t: 'لوجو وهوية: علامة واحدة وطريقة ثابتة', s: 'فيديو من الاستوديو يوضح كيف بنبني شكل الهوية من علامة واحدة.', img: 'portfolio-logo-identity.jpg', video: 'portfolio-logo-identity.mp4', lazyVideo: true },
      { t: 'تصميم جرافيك: من فكرة خام لتصميم متظبط', s: 'من رسمة أولية لتصميم جاهز، خطوة بخطوة في فيديو من الاستوديو.', img: 'portfolio-graphic-design.jpg', video: 'portfolio-graphic-design.mp4', lazyVideo: true },
      { t: 'ثامبنيل يوتيوب: قبل وبعد', s: 'الفيديو بيوري نفس الصورة قبل وبعد ترتيب العناصر واختيار العنوان.', img: 'portfolio-youtube-thumbnail.jpg', video: 'portfolio-youtube-thumbnail.mp4', lazyVideo: true },
      { t: 'نوّار | صفحة هبوط وحملة إعلانية', s: 'كركديه فوّار خيالي: صفحة الهبوط، كابشن سوداني وإعلان قصير من الاستوديو.', img: 'portfolio-nawwar.jpg', live: 'https://ahmedsayed-sd-prices.github.io/studio/nawwar/', btn: 'افتح صفحة نوّار', hint: 'نموذج للعرض، ما للبيع.' }
    ]
  };
  var WORK_DOWNLOADS = [
    { t:'أسعار اليوم', file:'asaar-alyoum.apk' },
    { t:'دليلك الحكومي', file:'Dalilak-Government-Guide-v1.0.apk' },
    { t:'مدرّس الإنجليزي', file:'english-tutor-3.6.apk' },
    { t:'شير', file:'../share-app/Share-4.11-session-build69.apk' }
  ];
  function sampCard(it) {
    if (it.live) {
      return '<div class="samp samp-shot samp-live">' +
        '<div class="shot"><img src="' + esc(it.img) + '" alt="' + esc(it.t) + ' — نموذج من الاستوديو" loading="lazy"></div>' +
        '<div class="body"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></div>' +
        '<div class="livebox" data-live="' + esc(it.live) + '">' +
        '<button class="btn live-open" type="button">' + esc(it.btn || 'شغّل النموذج الحقيقي') + '</button>' +
        '<small class="live-hint">' + esc(it.hint || 'تطبيق حقيقي بيشتغل هنا، جرّبه بنفسك') + '</small></div>' +
        '<a class="samp-cta" href="#/chat?t=' + encodeURIComponent('عايز شغل زي: ' + it.t) + '">عايز زي ده</a></div>';
    }
    if (it.audio) {
      return '<div class="samp samp-shot samp-sound">' +
        '<div class="body"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></div>' +
        '<audio class="snd" controls preload="metadata" src="' + esc(it.audio) + '"></audio>' +
        (it.tr ? '<div class="tr"><div class="tr-h">النص اللي طلع من التسجيل</div><p>' + esc(it.tr) + '</p></div>' : '') +
        '<a class="samp-cta" href="#/chat?t=' + encodeURIComponent('عايز شغل زي: ' + it.t) + '">عايز زي ده</a></div>';
    }
    if (it.video) {
      return '<div class="samp samp-shot samp-sound">' +
        '<div class="body"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></div>' +
        '<video class="snd pv" controls playsinline preload="' + (it.lazyVideo ? 'none' : 'metadata') + '" poster="' + esc(it.img || '') + '" src="' + esc(it.video) + '"></video>' +
        '<a class="samp-cta" href="#/chat?t=' + encodeURIComponent('عايز شغل زي: ' + it.t) + '">عايز زي ده</a></div>';
    }
    if (it.img) {
      return '<div class="samp samp-shot">' +
        '<div class="shot"><img src="' + esc(it.img) + '" alt="' + esc(it.t) + ' — نموذج توضيحي" loading="lazy"></div>' +
        '<div class="body"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></div>' +
        (it.vid ? '<a class="samp-vid" href="#/v/' + viewSlug(it.vid) + '">▶ شوف الفيديو</a>' : '') +
        (it.file ? (window.StudioNative && /\.svg$/.test(it.file) ? '<a class="samp-vid" href="#/v/' + viewSlug(it.file) + '">▶ افتح ملف النموذج</a>' :
          '<a class="samp-vid" data-ext="1" href="' + esc(it.file) + '" download>⬇ نزّل ملف النموذج</a>') : '') +
        '<a class="samp-cta" href="#/chat?t=' + encodeURIComponent('عايز شغل زي: ' + it.t) + '">عايز زي ده</a></div>';
    }
    return '<div class="samp"><a class="samp-main" href="#/v/' + viewSlug(it.u) + '">' +
      '<span class="play">▶</span><span class="body"><b>' + esc(it.t) + '</b><small>' + esc(it.s) + '</small></span></a>' +
      '<a class="samp-cta" href="#/chat?t=' + encodeURIComponent('عايز شغل زي: ' + it.t) + '">عايز زي ده</a></div>';
  }
  function samplesFor(id) {
    var groups = SVC_GROUPS[id] || [], out = [];
    SAMPLES.forEach(function (g) { if (groups.indexOf(g.g) >= 0) out = out.concat(g.items); });
    return out.slice(0, 3);
  }
  function serviceView(s) {
    var x = EXTRA[s.id] || { get: [], need: [] }, rel = samplesFor(s.id);
    return '<div class="fade"><a class="back" href="#/services">→ كل الخدمات</a>' +
      '<div class="svchead"><div class="ico">' + (ICONS[s.id] || '') + '</div>' +
      '<div><h2 class="h1">' + esc(s.name) + '</h2>' + priceHtml(s) + '</div></div>' +
      '<p class="sub">' + esc(s.d) + '</p>' +
      rateNoteHtml() +
      '<div class="panel"><h3>اللي بتاخده</h3><ul class="ticks">' + x.get.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +

      (s.sample ? '<div class="group-title">نموذج من الشغل</div>' + sampCard(s.sample) : '') +
      (rel.length ? '<div class="group-title">نماذج قريبة من الخدمة دي</div>' + rel.map(sampCard).join('') : '') +
      '<a class="btn" href="#/chat?s=' + s.id + '" style="margin-top:12px">اطلب ' + esc(s.name) + '</a>' +
      '<p class="note">السعر نهائي زي ما هو مكتوب. للطلبات الجديدة، الدفع كامل قبل بدء الشغل. ابعت تفاصيل طلبك هنا، وبنبدأ بعد ما نتأكد من وصول كامل المبلغ.</p>' + '</div>';
  }
  function howView() {
    var steps = [
      ['تكتب طلبك هنا', 'افتح محادثة واكتب اللي محتاجه: نوع الشغل، المقاس، والموعد اللي في بالك.'],
      ['بنرد عليك ونحدد السعر', 'بنقرأ طلبك ونرد عليك في نفس المحادثة بسعر نهائي واضح، قبل أي شغل.'],
      ['الدفع كامل قبل الشغل', 'بعد ما نتفق على التفاصيل، بنرسل ليك بيانات الدفع في نفس المحادثة. بنبدأ بعد تأكيد وصول كامل المبلغ.'],
      ['بتشوف معاينة', 'بنشتغل وبنوريك معاينة، وبنظبط معاك اللي تحبه.'],
      ['مراجعة لحدي ما ترضى', 'بيوصلك الشغل وتراجعه على راحتك، وبنعدل معاك لحدي ما تكون راضي، في حدود الشغل المتفقين عليه.']
    ];
    return '<div class="fade"><a class="back" href="#/home">→ الرئيسية</a><h2 class="h1">إزاي بنشتغل</h2>' +
      '<p class="sub">خمس خطوات واضحة، من أول رسالة لحد التسليم.</p>' +
      '<ol class="steps">' + steps.map(function (st, i) {
        return '<li><b>' + (i + 1) + '. ' + esc(st[0]) + '</b><p>' + esc(st[1]) + '</p></li>';
      }).join('') + '</ol>' +
      '<a class="btn" href="#/chat">ابدأ محادثة</a></div>';
  }
  function faqView() {
    var qs = [
      ['السعر بيتحدد إزاي؟', 'كل خدمة سعرها مكتوب قدامها في التطبيق بالدولار، ومعاه ما يعادله بالجنيه. رقم الجنيه بيتحدد مرة كل صباح ويثبت طول اليوم. سعر الدولار اللي بتشوفه هو النهائي، وبيتفق عليه قبل بدء الشغل، وما في أي إضافة بعد كده.'],
      ['أدفع إمتى؟', 'بعد ما نتفق على طلبك، بنرسل ليك بيانات الدفع هنا. للطلبات الجديدة، بتدفع المبلغ كامل، وبنبدأ الشغل بعد ما نتأكد من وصوله.'],
      ['أقدر أشوف الشغل قبل ما أستلمه؟', 'طبعاً. بنسلمك الشغل وتراجعه على راحتك، وأحنا بنظبط معاك ملاحظاتك.'],
      ['مين اللي بيرد عليّ؟', 'أحنا الاستوديو نفسه، وبنرد عليك في نفس المحادثة اللي فتحتها من التطبيق. ما في فورمات ولا إيميلات ولا وسيط.'],
      ['رسالتي بتروح فين؟', 'بتوصل للاستوديو بس، عشان نقدر نرد عليك وننفذ طلبك، وما بنشاركها مع أي حد تاني.'],
      ['لو طلبي مش موجود في القائمة؟', 'اكتبه في المحادثة وأحنا بنقريه. لو نقدر نعمله بنقولك السعر، ولو ما بنقدر نعمله بنقولك بصراحة وبنوجهك للأفضل.'],
      ['ولو الشغل محتاج تعديل؟', 'بنعدل معاك حسب ملاحظاتك لحدي ما تكون راضي، وما محددين ليك وقت. التعديلات بتكون في حدود الشغل المتفقين عليه، ولو حبيت تضيف شغل جديد أو مختلف بنتفق عليه براه بكل سرور.']
    ];
    return '<div class="fade"><a class="back" href="#/home">→ الرئيسية</a><h2 class="h1">أسئلة شائعة</h2>' +
      '<p class="sub">إجابات بسيطة على الأسئلة اللي بتتكرر قبل الطلب. ولو عندك سؤال تاني، اكتبه في المحادثة وأحنا بنجاوبك.</p>' +
      qs.map(function (q) { return '<details class="faq"><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') +
      '<a class="btn" href="#/chat" style="margin-top:12px">ابدأ محادثة</a></div>';
  }
  function stageIndex(status) {
    if (status === 'quoted') return 2;
    if (status === 'payclaim') return 2;
    if (status === 'paid') return 3;
    if (status === 'delivered' || status === 'revision') return 4;
    if (status === 'done' || status === 'closed') return 5;
    return 1;
  }
  function progressInner(status) {
    var idx = stageIndex(status);
    var labels = ['التفاصيل', 'الدفع', 'التنفيذ', 'المراجعة', 'التسليم'];
    return labels.map(function (l, i) {
      var st = (i + 1) < idx ? 'done' : ((i + 1) === idx ? 'now' : '');
      return '<div class="pstep ' + st + '"><i>' + (i + 1) + '</i><span>' + l + '</span></div>';
    }).join('');
  }
  function actionCard(o) {
    var st = o.status || 'new';
    if (st === 'quoted') {
      return '<div class="actcard pay"><b>الخطوة الجاية: الدفع حسب العرض في المحادثة</b>' +
        (o.price ? '<div class="amount" aria-label="السعر المسجّل في العرض">' + esc(o.price) + '</div>' : '') +
        '<p>السعر الظاهر هو سعر العرض. المبلغ المطلوب للتحويل وبيانات الدفع بنأكدها ليك في نفس المحادثة. بعد ما تحوّل، اضغط الزر عشان نراجع التحويل.</p>' +
        '<button class="btn" type="button" id="payBtn">حوّلت المبلغ</button>' +
        '<p class="fine">بنبدأ بعد ما نتأكد من الدفع حسب الاتفاق في عرضك.</p></div>';
    }
    if (st === 'payclaim') {
      return '<div class="actcard ok"><b>وصلنا إنك حوّلت المبلغ</b>' +
        (o.price ? '<div class="amount">' + esc(o.price) + '</div>' : '') +
        '<p>وصلنا إنك حوّلت. الاستوديو بيراجع التحويل بنفسه، وأول ما يتأكد بنبدأ ونكتب لك هنا.</p></div>';
    }
    if (st === 'paid') {
      return '<div class="actcard ok"><b>تم تأكيد الدفع وبدأنا الشغل</b>' +
        '<p>الشغل بياخد ساعات حسب نوع الطلب، وأقصى مدة ٢٤ ساعة. وأول ما يخلص بيوصلك هنا للمراجعة.</p></div>';
    }
    if (st === 'delivered') {
      var reBtn = '<a class="btn ghost" href="#/t/' + esc(o.id) + '" style="margin-top:8px">اطلب تاني</a>';
      return '<div class="actcard review"><b>الشغل جاهز، شوفه على راحتك</b>' +
        '<p>راجعه براحتك، وما في وقت محدد. بنعدل معاك لحدي ما تكون راضي، في حدود الشغل المتفقين عليه.</p>' +
        '<button class="btn" type="button" id="revBtn">اكتب ملاحظاتي</button>' + reBtn + '</div>';
    }
    if (st === 'revision') {
      return '<div class="actcard"><b>وصلتنا ملاحظاتك</b><p>بنعدلها دلوقتي، ونرجع نسلمك في نفس المحادثة.</p></div>';
    }
    if (st === 'done' || st === 'closed') {
      return '<div class="actcard done"><b>تم تسليم طلبك، شكراً ليك</b>' +
        '<p>المحادثة دي بتفضل مفتوحة. لو محتاج شغل تاني، ابدأ من هنا وبنكمل في نفس المحادثة.</p>' +
        '<a class="btn" href="#/t/' + esc(o.id) + '" data-focus-composer>اطلب تاني</a></div>';
    }
    return '';
  }
  function installHtml() {
    if (window.StudioNative) return '';
    return '<button class="install" id="installBtn" type="button" hidden>ثبّت التطبيق على الشاشة الرئيسية</button>';
  }
  function syncInstallButton() {
    var b = document.getElementById('installBtn');
    if (!b) return;
    b.hidden = !deferredPrompt;
    b.onclick = function () {
      if (!deferredPrompt) return;
      try { deferredPrompt.prompt(); } catch (e) {}
      deferredPrompt = null; b.hidden = true;
    };
  }

  var SERVICE_GROUPS = {
    video: 'reel motion walk subs edit ad podcast',
    design: 'design logo ident thumb ui social cv invite card flyer info profile pack cover shirt photo',
    web: 'site app android pwa shop stock cash guide jobs calc landing bot store menu',
    content: 'trans transcribe write deck data research format excel voice proof ads pages seo bizplan'
  };
  function servicesView() {
    return '<div class="fade"><h2 class="h1">الخدمات</h2>' +
      '<p class="sub">اختار الخدمة اللي محتاجها واطلبها على طول.</p>' +
      '<input id="svcSearch" class="search" type="search" placeholder="دور على خدمة…" aria-label="ابحث في الخدمات" autocomplete="off">' +
      '<div class="svc-category"><label for="svcGroup">نوع الخدمة</label>' +
      '<select id="svcGroup" class="search"><option value="">كل الخدمات</option>' +
      '<option value="video">فيديو ومونتاج</option><option value="design">تصميم وهوية</option>' +
      '<option value="web">مواقع وتطبيقات وأنظمة</option><option value="content">محتوى ومستندات وبيانات</option></select></div>' +
      '<div class="svc-tools"><p id="svcCount" class="note svc-count" role="status" aria-atomic="true"></p><button type="button" class="btn ghost" id="svcClear" hidden>إعادة ضبط البحث</button></div>' +
      '<div id="svcList">' + SERVICES.map(serviceCard).join('') + '</div>' +
      '<div id="svcEmpty" class="empty" hidden><p>ما لقينا خدمة مطابقة.</p>' +
      '<a class="btn" href="#/chat">اسألنا في المحادثة</a></div>' +
      '<p class="note">الأسعار نهائية لكل خدمة. للطلبات الجديدة، الدفع كامل قبل بدء الشغل عبر بنكك أو محفظة إلكترونية أو USDT. بنبدأ بعد تأكيد وصول كامل المبلغ.</p>' + rateNoteHtml() + '</div>';
  }
  function workView() {
    var out = '<div class="fade"><h2 class="h1">أعمالنا</h2>' +
      '<p class="sub">دي نماذج من صنع الاستوديو، كلها تفتح وتشتغل من هنا.</p>';
    SAMPLES.forEach(function (grp) {
      out += '<div class="group-title">' + esc(grp.g) + '</div>';
      grp.items.forEach(function (it) { out += sampCard(it); });
      (WORK_ADDITIONS[grp.g] || []).forEach(function (it) { out += sampCard(it); });
    });
    out += '<div class="group-title">نزّل التطبيقات على أندرويد</div>' +
      '<div class="panel" id="workDownloads"><p class="sub">دي نسخ العرض الأصلية من التطبيقات. التنزيل يبدأ من هنا.</p>' +
      WORK_DOWNLOADS.map(function(app) {
        return '<a class="btn ghost" style="margin-top:8px" href="' + esc(app.file) + '" download data-work-apk>نزّل ' + esc(app.t) + ' (APK)</a>';
      }).join('') + '<p class="note" id="workDownloadStatus" role="status"></p></div>';
    out += '<p class="note">النماذج دي من شغلنا الخاص. شغل الزباين ما بنعرضه بدون إذن.</p>' +
      '<a class="btn" href="#/chat" style="margin-top:12px">عايز شغل زي ده؟ كلّمنا هنا</a></div>';
    return out;
  }
  function resumeHtml() {
    var list = orders();
    var open = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].status !== 'closed' && list[i].status !== 'done') { open = list[i]; break; }
    }
    if (!open) return '';
    return '<a class="btn ghost" href="#/t/' + esc(open.id) + '" style="margin:6px 0 10px">كمّل محادثتك الأخيرة</a>';
  }
  function chatStartView(pre, text) {
    var prefill = pre ? 'عايز خدمة: ' + pre.name + ' — ' + pre.from : (text || '');
    return '<div class="fade" id="chatRoot">' +
      '<div class="ordline"><b>محادثة الاستوديو</b><span class="status new">ابدأ هنا</span></div>' +
      '<div class="thread" id="msgs">' +
        '<div id="pendBox">' + pendHtml('new') + '</div>' +
        '<div class="bub studio">أهلاً وسهلاً بيك في استوديو A.S. الرقمي.<br>اكتب لنا اللي محتاجه: نوع الشغل، والتفاصيل (المقاس أو المدة، والميعاد أو الميزانية لو في).<br>بنرد عليك هنا في نفس المحادثة.' +
        '<time>الآن</time></div>' +
      '</div>' +
      chipsHtml() +
      resumeHtml() +
      '<form class="composer" id="cf"><textarea id="cm" maxlength="1500" rows="2" placeholder="اكتب رسالتك هنا…">' + esc(getDraft('new') || prefill) + '</textarea>' +
        '<button class="btn" type="submit" id="sendBtn">إرسال</button></form>' +
      '<p class="note">لو النت قطع، التطبيق بيحفظ رسالتك وبيحاول يرسلها لما يرجع. لو طلبك مهم، انتظر رد الاستوديو هنا عشان تتأكد إننا استلمناه.</p>' +
      pricesHtml() +
      '</div>';
  }
  function bindPendingEdit(id) {
    var msgs = document.getElementById('msgs');
    if (!msgs) return;
    msgs.addEventListener('click', function(e) {
      var target=e.target.closest && e.target.closest('[data-edit-pending]');
      if (!target) return;
      var u=target.getAttribute('data-edit-pending');
      var p=pendGet(id).filter(function(x) { return x.u===u && x.st==='needs'; })[0];
      var ta=document.getElementById('cm');
      if (!p || !ta) return;
      ta.focus();
      if (ta.value.trim()) { toast('احفظ أو كمّل المسودة الحالية قبل مراجعة الرسالة.',true); return; }
      if (!lsSet(LD + id,p.t)) { toast('ما قدرنا نحفظ المسودة. الرسالة ما زالت محفوظة.',true); return; }
      ta.value=p.t;
      if (!queueChange(u,null)) return;
      pendDrop(id,u);
      if (id==='new') paintStartPend(); else echoPaint(id);
    });
  }
  function bindChatStart() {
    var form = document.getElementById('cf');
    if (!form) return;
    bindPendingEdit('new');
    var composer = document.getElementById('cm');
    if (composer) composer.addEventListener('input', function () { saveDraft('new', composer.value); });
    Array.prototype.forEach.call(document.querySelectorAll('.chip[data-svc]'), function (c) {
      c.addEventListener('click', function () {
        var x = SERVICES.filter(function (y) { return y.id === c.getAttribute('data-svc'); })[0];
        var ta0 = document.getElementById('cm');
        if (!x || !ta0) return;
        ta0.value = 'عايز خدمة: ' + x.name + ' — ' + x.from + '. ';
        saveDraft('new', ta0.value);
        try { ta0.focus(); } catch (e) {}
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      startChat(form);
    });
  }  function threadView(id) {
    var o = findOrder(id);
    if (!o) return '<div class="fade"><div class="empty">المحادثة دي مش محفوظة على الجهاز ده.<br>افتحها من «محادثاتي» أو ابدأ محادثة جديدة.</div><a class="btn" href="#/chat">ابدأ محادثة</a></div>';
    return '<div class="fade" id="threadRoot" data-id="' + esc(id) + '">' +
      '<div class="ordline"><b>محادثة #' + esc(id) + '</b><span class="status ' + esc(o.status || 'new') + '" id="stPill">' + statusLabel(o.status) + '</span></div>' +
      '<p class="sub" id="stLine">' + esc(o.service || '') + '</p>' +
      '<div class="prog" id="prog">' + progressInner(o.status) + '</div>' +
      '<div class="thread" id="msgs"><div class="empty">بنحمّل المحادثة…</div></div>' +
      '<form class="composer" id="cf"><textarea id="cm" maxlength="1500" placeholder="اكتب رسالتك للاستوديو…" rows="1">' + esc(getDraft(id)) + '</textarea>' +
        '<button class="btn" type="submit">إرسال</button></form>' +
      '<p class="note">لو طلبك مهم، انتظر رد الاستوديو هنا عشان تتأكد إننا استلمناه.</p>' +
      pricesHtml() +
      '<button class="jump" id="jump" type="button" hidden>أحدث رسالة ↓</button>' +
      '</div>';
  }
  function ordersView() {
    var list = orders();
    if (!list.length) return '<div class="fade"><div class="empty">ما في محادثات على الجهاز ده لسه.</div><a class="btn" href="#/chat">ابدأ محادثة</a></div>';
    var out = '<div class="fade"><h2 class="h1">محادثاتي</h2><p class="sub">كل محادثة فتحتها من الجهاز ده، والرد بيجيك جواها.</p>';
    list.forEach(function (o) {
      var seen = lsGet(SK + o.id, 0);
      var c = savedThread(o.id);
      var fresh = !!(c && c.messages && c.messages.some(function (m) { return m.from === 'studio' && m.at > seen; }));
      out += '<a class="card' + (fresh ? ' fresh' : '') + '" href="#/t/' + esc(o.id) + '"><div class="row">' +
        '<div><h3>#' + esc(o.id) + '</h3>' +
        '<p>' + (fresh ? '<b class="newtag">رد جديد</b> ' : '') + esc(o.last || 'افتح المحادثة تشوف الرد') + '</p>' +
        '<small class="when">' + esc(rel(o.lastAt || o.createdAt)) + '</small></div>' +
        '<span class="status ' + esc(o.status || 'new') + '">' + statusLabel(o.status) + '</span></div></a>';
    });
    out += '</div>';
    return out;
  }
  function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }

  function paintThread(o) {
    var box = document.getElementById('msgs');
    var threadRoot=document.getElementById('threadRoot');
    if (!box || !o || !threadRoot || threadRoot.getAttribute('data-id')!==o.id) return;
    var sig = JSON.stringify([o.status, o.seenAt || 0, o.details || '', o.budget || '', o.deliveredAt || 0,
      o.revisionUntil || 0, o.price || '', o.messages || [], pendSig(o.id),
      Math.floor(Date.now() / 3600000), pushState()]);
    if (box.getAttribute('data-sig') === sig && box.children.length) return;
    lastPainted = o;
    box.setAttribute('data-sig', sig);
    var wasNear = nearBottom();
    var pill = document.getElementById('stPill');
    if (pill && pill.getAttribute('data-status') !== o.status) {
      pill.setAttribute('data-status', o.status || 'new');
      pill.className = 'status ' + (o.status || 'new'); pill.textContent = statusLabel(o.status);
    }
    var pg = document.getElementById('prog');
    if (pg && pg.getAttribute('data-status') !== o.status) {
      pg.setAttribute('data-status', o.status || 'new'); pg.innerHTML = progressInner(o.status);
    }
    var msgs = o.messages || [];
    var html = '';
    if (o.details) {
      html += '<div class="bub client"><b style="font-size:12px;color:#cfe0ff">رسالتك</b><br>' + esc(o.details) +
        (o.budget ? '<br><span style="font-size:12px;color:#cfe0ff">الميزانية: ' + esc(o.budget) + '</span>' : '') +
        '<time>' + esc(fmtTime(o.createdAt)) + '</time></div>';
    }
    msgs.forEach(function (m) {
      html += '<div class="bub ' + (m.from === 'studio' ? 'studio' : 'client') + '">' + esc(m.text) +
        '<time>' + (m.from === 'client' ? 'تم الإرسال · ' : '') + esc(fmtTime(m.at)) + '</time></div>';
    });
    html += pendHtml(o.id);
    var lastM = msgs.length ? msgs[msgs.length - 1] : null;
    var studioSaid = msgs.some(function (m) { return m.from === 'studio'; });
    var clientSaid = !!o.details || msgs.some(function (m) { return m.from === 'client'; });
    /* Mark only, no words: the last saved message is the client's and the studio has not answered yet.
       It clears when a studio reply lands, and after a day so it never implies a reply that is not coming. */
    var waitingSince = lastM ? (lastM.from === 'client' ? lastM.at : 0) : (clientSaid ? o.createdAt : 0);
    if (waitingSince && Date.now() - waitingSince < 86400000 && !pendGet(o.id).length &&
        o.status !== 'closed' && o.status !== 'done') {
      html += '<div class="waitmark" role="status" aria-label="في انتظار الرد"><i></i><i></i><i></i></div>';
    }
    html += actionCard(o);
    if (clientSaid && o.status !== 'closed') html += pushCard();
    box.innerHTML = html;
    var on = document.getElementById('notifyOn');
    if (on) on.addEventListener('click', function () { enablePush(on); });
    var off = document.getElementById('notifyOff');
    if (off) off.addEventListener('click', disablePush);
    var cf0 = document.getElementById('cf');
    if (cf0) cf0.style.display = '';
    var pb = document.getElementById('payBtn');
    if (pb) pb.addEventListener('click', function () {
      pb.disabled = true; pb.textContent = 'بنبعت…';
      var tk = (findOrder(o.id) || {}).token || o.token || '';
      api('/payclaim', { id: o.id, token: tk }).then(function (j) {
        var upd = (j && j.order) || {};
        if (upd.status) o.status = upd.status;
        if (upd.messages) o.messages = upd.messages;
        lsSet(LT + o.id, o);
        paintThread(o);
        toast('وصلنا. بنبلغ الاستوديو يراجع التحويل');
      }).catch(function (err) {
        pb.disabled = false; pb.textContent = 'حوّلت المبلغ';
        failToast(err);
      });
    });
    var rb = document.getElementById('revBtn');
    if (rb) rb.addEventListener('click', function () {
      var ta0 = document.getElementById('cm');
      if (!ta0) return;
      ta0.value = 'ملاحظاتي: '; saveDraft(o.id, ta0.value);
      try { ta0.focus(); } catch (e) {}
    });
    var last = lastM ? lastM.text : '';
    patchOrder(o.id, { status: o.status, last: String(last).slice(0, 90), service: o.service,
      createdAt: o.createdAt, lastAt: o.lastAt || o.createdAt });
    lsSet(LT + o.id, o);
    markSeen(o);
    paintBadge();
    if (threadFirstPaint && restoreThreadY !== null) { window.scrollTo(0,restoreThreadY); restoreThreadY=null; }
    else if (threadFirstPaint || wasNear) scrollBottom(true);
    threadFirstPaint = false;
    if (scrollRef) scrollRef();
  }

  /* ---------- تنبيه وصول رد الاستوديو: صوت وبانر جوه التطبيق، وإشعار من المتصفح لو العميل سمح ---------- */
  var TOLD = 'as_told_', PUSH = 'as_push_on', audio = null, baseTitle = document.title, pushBusy = false;
  function unlockAudio() {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!audio) audio = new A();
      if (audio.state === 'suspended') audio.resume();
    } catch (e) {}
  }
  document.addEventListener('pointerdown', unlockAudio, true);
  document.addEventListener('keydown', unlockAudio, true);
  function chime() {
    try {
      if (!audio || audio.state !== 'running') return;
      [[659.25, 0], [880, 0.14], [1318.5, 0.28]].forEach(function (n) {
        var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + n[1];
        o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.6);
      });
    } catch (e) {}
  }
  function showBanner(id) {
    var b = document.getElementById('replyBanner');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'replyBanner';
      b.className = 'reply-banner'; b.setAttribute('role', 'alert'); document.body.appendChild(b);
    }
    b.textContent = '🔔 وصلك رد من الاستوديو';
    b.hidden = false;
    b.onclick = function () { b.hidden = true; location.hash = '#/t/' + id; scrollBottom(true); };
    clearTimeout(b._t); b._t = setTimeout(function () { b.hidden = true; }, 8000);
  }
  /* Called with every freshly read thread, before it replaces the saved copy. */
  function noticeReply(id, fresh) {
    var prev = savedThread(id);
    if (!prev || !fresh) return;
    function top(o) { var mx = 0; (o.messages || []).forEach(function (m) { if (m.from === 'studio' && m.at > mx) mx = m.at; }); return mx; }
    var at = top(fresh);
    if (at <= Math.max(top(prev), lsGet(TOLD + id, 0), lsGet(SK + id, 0)) || Date.now() - at > 86400000) return;
    lsSet(TOLD + id, at);
    chime(); showBanner(id);
    try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) {}
    if (document.hidden) {
      document.title = '● رد جديد · ' + baseTitle;
      /* With push on, the service worker shows the system notification; avoid a second one. */
      if (!lsGet(PUSH, 0) && window.Notification && Notification.permission === 'granted' && navigator.serviceWorker) {
        navigator.serviceWorker.ready.then(function (r) {
          r.showNotification('استوديو A.S.', { body: 'وصلك رد جديد. افتح المحادثة.', tag: 'studio-reply', renotify: true, icon: 'icon.svg' });
        }).catch(function () {});
      }
    }
  }
  /* Keeps checking recently active chats while the app is open on another screen or in a background tab. */
  var watching = false, lastWatch = 0;
  function watchReplies(now) {
    if (watching || navigator.onLine === false) return;
    if (!now && document.hidden && Date.now() - lastWatch < 55000) return;
    var list = orders().filter(function (o) {
      var c = savedThread(o.id), at = (c && c.lastAt) || o.lastAt || o.createdAt || 0;
      return o.token && c && Date.now() - at < 172800000 && (document.hidden || currentRoute !== '#/t/' + o.id);
    }).slice(0, 3);
    if (!list.length) return;
    watching = true; lastWatch = Date.now();
    Promise.all(list.map(function (o) {
      return readThreadForView(o).then(function (order) {
        noticeReply(o.id, order);
        if (document.hidden || currentRoute !== '#/t/' + o.id) {
          lsSet(LT + o.id, order);
          patchOrder(o.id, { status: order.status, lastAt: order.lastAt || order.createdAt, last: lastText(order), service: order.service });
        }
      }).catch(function () {});
    })).then(function () { watching = false; paintBadge(); });
  }
  setInterval(function () { watchReplies(false); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) document.title = baseTitle; });

  /* Inside the Android app the phone itself shows notifications (Firebase), through this bridge. */
  var NATIVE = window.StudioNative || null, nativeAnswer = null;
  window.studioNativePermission = function (answer) { var done = nativeAnswer; nativeAnswer = null; if (done) done(answer); };
  function askPermission() {
    if (!NATIVE) return Notification.requestPermission();
    return new Promise(function (resolve) { nativeAnswer = resolve; NATIVE.requestPermission(); });
  }
  function permission() { return NATIVE ? NATIVE.permission() : Notification.permission; }
  function pushKey() {
    var ids = pushTargets().map(function (o) { return o.id; }).join();
    if (!ids || !NATIVE) return ids;
    var token = NATIVE.token();
    return token ? ids + '|' + token : '';
  }
  function pushSupported() {
    if (NATIVE) return true;
    return !!(window.Notification && window.PushManager && navigator.serviceWorker && window.fetch);
  }
  function pushState() {
    if (!pushSupported() || (!NATIVE && Notification.permission === 'denied')) return 'none';
    return permission() === 'granted' && lsGet(PUSH, 0) ? 'on' : 'ask';
  }
  function keyBytes(k) {
    var raw = atob(k.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((k.length + 3) % 4));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function pushTargets() { return orders().filter(function (o) { return o.id && o.token; }).slice(0, 5); }
  var pushSynced = '';
  function syncPush() {
    if (pushBusy || pushState() !== 'on' || navigator.onLine === false) return Promise.resolve();
    var ids = pushKey();
    if (!ids || ids === pushSynced) return Promise.resolve();
    pushBusy = true;
    return subscribePush().then(function () { pushSynced = ids; pushBusy = false; }, function () { pushBusy = false; });
  }
  function subscribePush() {
    if (NATIVE) {
      var device = NATIVE.token();
      if (!device) return Promise.resolve();
      return Promise.all(pushTargets().map(function (o) {
        return api('/push/fcm/subscribe', { id: o.id, token: o.token, device: device });
      }));
    }
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        if (sub) return sub;
        return api('/push/key').then(function (j) {
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(j.key) });
        });
      });
    }).then(function (sub) {
      var json = sub.toJSON();
      return Promise.all(pushTargets().map(function (o) {
        return api('/push/subscribe', { id: o.id, token: o.token, subscription: { endpoint: json.endpoint } });
      }));
    });
  }
  /* The browser's own permission dialog, asked once per device as soon as the app is opened.
     Chrome can ask on load; other browsers need a tap, so there it follows the first tap anywhere. */
  var ASKED = 'as_push_asked', askTap = null;
  function cancelAutoAsk() { if (askTap) { document.removeEventListener('click', askTap, true); askTap = null; } }
  function autoAsk() {
    cancelAutoAsk();
    if (!pushSupported() || lsGet(ASKED, 0)) return;
    if (NATIVE) { if (permission() !== 'denied') { lsSet(ASKED, 1); enablePush(null); } return; }
    if (Notification.permission !== 'default') return;
    function ask() {
      cancelAutoAsk();
      if (Notification.permission !== 'default' || lsGet(ASKED, 0)) return;
      lsSet(ASKED, 1);
      toast('اسمح بالإشعارات عشان ننبهك لما يصل الرد');
      enablePush(null);
    }
    var ua = navigator.userAgent || '';
    if ((/Chrome\//.test(ua) && !/iPhone|iPad/.test(ua)) || (navigator.userActivation && navigator.userActivation.isActive)) { ask(); return; }
    askTap = ask;
    document.addEventListener('click', askTap, true);
  }
  function enablePush(btn) {
    if (btn) { btn.disabled = true; lsSet(ASKED, 1); cancelAutoAsk(); }
    Promise.resolve(askPermission()).then(function (answer) {
      if (answer !== 'granted') throw new Error('denied');
      return subscribePush();
    }).then(function () {
      lsSet(PUSH, 1); pushSynced = pushKey();
      toast('تمام، حننبهك لما يصل الرد'); repaintThread();
    }).catch(function () {
      if (btn) { btn.disabled = false; toast('ما قدرنا نشغّل الإشعارات على الجهاز ده', true); }
      repaintThread();
    });
  }
  function disablePush() {
    lsDel(PUSH); pushSynced = '';
    if (NATIVE) {
      pushTargets().forEach(function (o) { api('/push/fcm/unsubscribe', { id: o.id, token: o.token, device: NATIVE.token() }).catch(function () {}); });
      toast('وقفنا الإشعارات'); repaintThread(); return;
    }
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      var endpoint = sub.endpoint;
      return Promise.all(pushTargets().map(function (o) {
        return api('/push/unsubscribe', { id: o.id, token: o.token, endpoint: endpoint }).catch(function () {});
      })).then(function () { return sub.unsubscribe(); });
    }).catch(function () {});
    toast('وقفنا الإشعارات'); repaintThread();
  }
  function repaintThread() {
    var box = document.getElementById('msgs');
    if (box && lastPainted) { box.removeAttribute('data-sig'); paintThread(lastPainted); }
  }
  function pushCard() {
    var st = pushState();
    if (st !== 'ask') return ''; /* once it is on there is nothing to show */
    return '<div class="notify-ask"><button type="button" id="notifyOn">🔔 نبّهني لما يصل الرد</button>' +
      '<small>' + (NATIVE ? 'التلفون' : 'المتصفح') + ' حيسألك تسمح بالإشعارات. الإشعار ما بيعرض نص الرسالة.</small></div>';
  }
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type === 'studio-reply') { watchReplies(true); if (visHandler) visHandler(); }
      if (d.type === 'studio-open') openReplied();
    });
  }
  setInterval(syncPush, 15000);

  /* ---------- تحديث تطبيق الأندرويد من جوه التطبيق ---------- */
  var update = null, updateStep = 'idle', lastUpdateCheck = 0;
  function updateButton(pct) {
    var b = document.getElementById('appUpdate');
    if (!update) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'appUpdate'; b.className = 'app-update';
      b.addEventListener('click', function () { NATIVE.update(update.url, update.sha256, update.versionCode); });
      document.body.appendChild(b);
    }
    b.disabled = updateStep === 'downloading';
    b.textContent = updateStep === 'downloading' ? 'بنزّل في التحديث ' + (pct || 0) + '٪' :
      updateStep === 'install' ? 'وافق على التثبيت' :
      updateStep === 'allow' ? 'اسمح بالتثبيت وارجع' :
      updateStep === 'error' ? 'ما نزل التحديث، حاول تاني' : '⬇ تحديث التطبيق';
  }
  function checkUpdate() {
    if (!NATIVE || Date.now() - lastUpdateCheck < 600000) return;
    lastUpdateCheck = Date.now();
    fetch('studio2.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      update = j.versionCode > NATIVE.version() ? j : null;
      updateButton();
    }).catch(function () { lastUpdateCheck = 0; });
  }
  window.studioUpdate = function (step, pct) { updateStep = step; updateButton(pct); };
  window.studioNativeChanged = function () { checkUpdate(); syncPush(); };
  if (NATIVE) { checkUpdate(); setInterval(checkUpdate, 60000); }
  /* A new chat changes the screen: register it for notifications straight away. */
  window.addEventListener('hashchange', function () { setTimeout(syncPush, 500); });
  /* A tapped notification lands on the chat that has the new reply, not on the list. */
  window.studioNativeOpen = function () { openReplied(); };
  function openReplied() {
    var list = orders().filter(function (o) { return o.id && o.token; }).slice(0, 5);
    if (!list.length) return;
    Promise.all(list.map(function (o) {
      return readThreadForView(o).then(function (t) {
        var at = 0;
        (t.messages || []).forEach(function (m) { if (m.from === 'studio' && m.at > at) at = m.at; });
        return { id: o.id, at: at > lsGet(SK + o.id, 0) ? at : 0 };
      }, function () { return { id: o.id, at: 0 }; });
    })).then(function (found) {
      found.sort(function (a, b) { return b.at - a.at; });
      var pick = found[0].at ? found[0].id : (list.length === 1 ? list[0].id : '');
      location.hash = pick ? '#/t/' + pick : '#/orders';
    });
  }

  var threadFirstPaint = true, scrollRef = null, visHandler = null;
  function nearBottom() {
    var root = document.scrollingElement || document.documentElement;
    return (root.scrollHeight - root.scrollTop - window.innerHeight) < 160;
  }
  function scrollBottom(force) {
    if (!force && !nearBottom()) return;
    var root = document.scrollingElement || document.documentElement;
    window.scrollTo(0, root.scrollHeight);
  }
  function bindJump() {
    var btn = document.getElementById('jump');
    if (!btn) return;
    if (scrollRef) window.removeEventListener('scroll', scrollRef);
    scrollRef = function () {
      var show = !nearBottom();
      btn.hidden = !show;
    };
    window.addEventListener('scroll', scrollRef, { passive: true });
    btn.onclick = function () {
      var root = document.scrollingElement || document.documentElement;
      window.scrollTo({ top: root.scrollHeight, behavior: 'smooth' });
      btn.hidden = true;
    };
  }

  function readThreadForView(o) {
    var id = o.id, token = o.token;
    var pending = threadReads[id];
    if (pending && pending.token === token) return pending.promise;
    var request = { token: token };
    var path = '/thread?id=' + encodeURIComponent(id) + '&token=' + encodeURIComponent(token);
    function done() { if (threadReads[id] === request) delete threadReads[id]; }
    request.promise = api(path, null, { timeout:6500, skipRepeat:true }).then(function (j) {
      var fresh = j && j.order;
      if (!fresh || fresh.id !== id || !Array.isArray(fresh.messages) || fresh.messages.some(function (m) { return !m || typeof m !== 'object' || Array.isArray(m); })) throw new Error('bad-response');
      var cached = savedThread(id);
      if (cached && (Number(cached.lastAt || 0) > Number(fresh.lastAt || 0) || cached.messages.length > fresh.messages.length)) return cached;
      return fresh;
    }).then(function (order) { done(); return order; }, function (err) { done(); throw err; });
    threadReads[id] = request;
    return request.promise;
  }

  function loadThread(id) {
    var o = findOrder(id), epoch = viewEpoch;
    if (!o) return;
    var cached = savedThread(id);
    if (!lastPainted || lastPainted.id !== id) {
      if (cached) paintThread(cached);
      else if (pendGet(id).length) paintThread(o);
    }
    function isCurrent() { return viewEpoch === epoch && currentRoute === '#/t/' + id; }
    function showUnavailable() {
      var empty = document.querySelector('#msgs > .empty');
      if (empty && isCurrent() && !savedThread(id) && !pendGet(id).length) {
        empty.textContent = navigator.onLine === false ? 'النت مقطوع. الرسائل المحفوظة بتظهر هنا لو موجودة.' : 'المحادثة ما اتحدّثت هسع. بنحاول تاني لما الاتصال يسمح.';
      }
    }
    if (navigator.onLine === false) { showUnavailable(); return; }
    if (document.hidden || !o.token) return;
    readThreadForView(o).then(function (order) { if (isCurrent()) { noticeReply(id, order); paintThread(order); } }).catch(showUnavailable);
  }

  function bindThread(id) {
    threadFirstPaint = true;
    bindJump();
    bindPendingEdit(id);
    loadThread(id);
    function startPoll() {
      if (!pollTimer && !document.hidden && navigator.onLine !== false) pollTimer = setInterval(function () { loadThread(id); }, POLL);
    }
    startPoll();
    visHandler = function () {
      if (currentRoute !== '#/t/' + id) return;
      if (document.hidden || navigator.onLine === false) { stopPoll(); return; }
      loadThread(id);
      startPoll();
    };
    document.addEventListener('visibilitychange', visHandler);
    var msgs0 = document.getElementById('msgs');
    if (msgs0) msgs0.addEventListener('click', function (e) {
      var el = e.target;
      while (el && el !== msgs0 && !(el.classList && el.classList.contains('pend'))) el = el.parentNode;
      if (el && el !== msgs0 && !(e.target.closest && e.target.closest('[data-edit-pending]'))) flushQueue();
    });
    var form = document.getElementById('cf');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ta = document.getElementById('cm');
      var text = (ta.value || '').trim();
      if (text.length < 2) { toast('اكتب رسالة أطول شوية', true); return; }
      var o = findOrder(id);
      if (!o || !queueMsg({id:id,token:o.token,text:text})) return;
      ta.value = ''; saveDraft(id, ''); echoPaint(id);
    });
    var cm = document.getElementById('cm');
    if (cm) {
      cm.addEventListener('input', function () { saveDraft(id, cm.value); });
      cm.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (form) form.dispatchEvent(new Event('submit', { cancelable: true })); }
      });
    }
  }

  /* ---------- chat start ---------- */
  function startChat(form) {
    var ta = document.getElementById('cm');
    var text = (ta.value || '').trim();
    if (text.length < 2) { toast('اكتب رسالتك الأول، وأحنا معاك', true); ta.focus(); return; }
    if (!queueMsg({text:text})) return;
    ta.value = ''; saveDraft('new', ''); paintStartPend();
  }

  /* One durable item per send. Acknowledging a send can never replace newer queue entries. */
  var flushing = false, flushTimer = null, retryAt = 0, rateWait = false, activeSend = '', activeStage = '';
  function queueRead() { return records(LQ).filter(function (d) { return typeof d.u === 'string'; }); }
  function queueChange(u, patch) {
    var q = queueRead();
    var updated = patch ? q.map(function (d) { return d.u === u ? Object.assign({},d,patch) : d; })
      : q.filter(function (d) { return d.u !== u; });
    return lsSet(LQ, updated);
  }
  function queueMsg(d) {
    if (d.text && d.text.length > 1500) { toast('اختصر الرسالة لـ 1500 حرف أو قسّمها على رسالتين.', true); return false; }
    d.at = Date.now();
    d.u = 'p' + d.at + Math.random().toString(36).slice(2,10);
    d.uiId = d.id || 'new';
    var q = queueRead(); q.push(d);
    if (!lsSet(LQ,q)) { toast('ما قدرنا نحفظ الرسالة. النص لسه في خانة الكتابة.',true); return false; }
    if (!flushing && retryAt <= Date.now()) scheduleFlush(0);
    return true;
  }
  function scheduleFlush(delay) {
    clearTimeout(flushTimer);
    flushTimer = setTimeout(function () { flushTimer = null; flushQueue(); },delay);
  }
  function repaintSend(d) {
    if ((d.uiId || d.id || 'new') === 'new') paintStartPend();
    else echoPaint(d.uiId || d.id);
  }
  function selectClient(o,d) {
    if (!o || !Array.isArray(o.messages)) return false;
    if (d.order && !d.text) return o.id === d.refId && (o.details || o.service || o.createdAt);
    return o.messages.some(function(m) {
      return m.from === 'client' && Number(m.at) > (d.floor || 0) && String(m.text).replace(/\r/g,'').trim() === String(d.text).replace(/\r/g,'').trim();
    });
  }
  function threadRead(d) {
    var id = d.refId || d.id, token = d.refToken || d.token;
    return api('/thread?id=' + encodeURIComponent(id) + '&token=' + encodeURIComponent(token),null,{host:d.host,single:true,timeout:11000})
      .then(function(j) { if (!j.order || j.order.id !== id) throw new Error('bad-response'); return j.order; });
  }
  function confirmSend(d, order) {
    var id=d.refId || d.id, token=d.refToken || d.token;
    if (!id || !token || order.id !== id) throw new Error('bad-response');
    // A reconnect can verify a server save after the original HTTP acknowledgement was lost.
    if (window.StudioReceipt) {
      var route=d.id?'/msg':d.order?'/order':'/chat';
      window.StudioReceipt.post(window.StudioReceipt.choose(route,{id:id,token:token},{ok:true,id:id,token:token,order:order}));
    }
    if (!lsSet(LT + id,order)) throw new Error('storage');
    var old=findOrder(id);
    if (old) patchOrder(id,{status:order.status,last:lastText(order),lastAt:order.lastAt || order.createdAt});
    else saveOrder({id:id,token:token,service:order.service || '',status:order.status || 'new',createdAt:order.createdAt || Date.now(),last:lastText(order),lastAt:order.lastAt || order.createdAt || Date.now()});
    var q=queueRead().filter(function(x) { return x.u !== d.u; });
    if (!d.id && !d.order) q=q.map(function(x) {
      if (!x.id && !x.order && !x.refId) return Object.assign({},x,{id:id,token:token,uiId:id,host:d.host});
      return x;
    });
    if (!lsSet(LQ,q)) throw new Error('storage');
    pendDrop(d.uiId || d.id || 'new',d.u);
    if (d.uiId && d.uiId!=='new') pendDrop('new',d.u);
    if (d.host) setHost(d.host);
    if (currentRoute === '#/t/' + id) paintThread(order);
    else if (!d.id && (currentRoute === '#/chat' || currentRoute === '#/order')) go('#/t/' + id,true);
    else repaintSend(d);
  }
  function transmit(d) {
    var fresh = !d.id && !d.refId;
    var path = fresh ? (d.order ? '/order' : '/chat') : '/msg';
    var data = fresh ? (d.order || {text:d.text,clientKey:clientKey()}) : {id:d.refId || d.id,token:d.refToken || d.token,text:d.text};
    if (!queueChange(d.u,{floor:d.floor,host:d.host,attempted:true})) return Promise.reject(new Error('storage'));
    return api(path,data,{host:d.host,single:true,timeout:16000}).then(function(j) {
      if (!j || j.ok !== true) throw new Error('bad-response');
      // A successful API send is now the trigger, before local storage or view updates.
      if (window.StudioReceipt) window.StudioReceipt.post(window.StudioReceipt.choose(path,data,j));
      if (fresh) {
        if (!j.id || !j.token) throw new Error('bad-response');
        d.refId=j.id; d.refToken=j.token; d.ack=true;
        if (!queueChange(d.u,{refId:d.refId,refToken:d.refToken,ack:true})) throw new Error('storage');
      } else {
        d.ack=true;
        if (!queueChange(d.u,{ack:true})) throw new Error('storage');
      }
      activeStage='checking'; repaintSend(d);
      return threadRead(d).then(function(o) { if (!selectClient(o,d)) throw new Error('not-stored'); return o; });
    });
  }
  function sendOne(d) {
    if (!d.host) d.host=baseHost();
    if (d.floor == null) {
      var cached=d.id && savedThread(d.id);
      // The server timestamp cursor avoids mistaking an older identical message for this one.
      d.floor=cached ? (cached.messages || []).reduce(function (n,m) { return Math.max(n,Number(m.at)||0); },0)
        : Math.max(0,(d.at || Date.now())-15000);
    }
    if ((d.refId || d.id) && (d.attempted || d.ack)) {
      activeStage='checking'; repaintSend(d);
      return threadRead(d).then(function(o) {
        if (selectClient(o,d)) return o;
        if (d.order && d.refId) throw new Error('order-unverified');
        d.ack=false;
        queueChange(d.u,{ack:false});
        activeStage='sending'; repaintSend(d);
        return transmit(d);
      });
    }
    return transmit(d);
  }
  var lockBusy=false;
  function flushQueue() {
    if (flushing || lockBusy || navigator.onLine === false || !queueRead().some(function(d) { return !d.issue; })) return;
    if (!navigator.locks || !navigator.locks.request) return flushOne();
    lockBusy=true;
    navigator.locks.request('as-studio-message-outbox',{ifAvailable:true},function(lock) {
      if (!lock) { if (!flushTimer) scheduleFlush(1000); return; }
      return flushOne();
    }).then(function() { lockBusy=false; },function() { lockBusy=false; if (!flushTimer) scheduleFlush(1500); });
  }
  function flushOne() {
    if (flushing || navigator.onLine === false) return;
    if (Date.now() < retryAt) { if (!flushTimer) scheduleFlush(retryAt-Date.now()); return; }
    var q=queueRead();
    // Preserve legacy queue items and assign IDs before the first mutation.
    var legacy=false;
    q.forEach(function(d) { if (!d.u) { d.u='legacy'+Date.now()+Math.random().toString(36).slice(2); legacy=true; } });
    if (legacy && !lsSet(LQ,q)) return;
    var d=q.filter(function(x) { return !x.issue; })[0];
    if (!d) return;
    flushing=true; activeSend=d.u; activeStage='sending'; repaintSend(d);
    function release() { flushing=false; activeSend=''; activeStage=''; repaintSend(d); }
    return sendOne(d).then(function(o) { confirmSend(d,o); release(); retryAt=0; rateWait=false; scheduleFlush(0); }).catch(function(err) {
      var code=(err && err.message) || 'network';
      lsSet('as_lasterr_v1',String(code).slice(0,40));
      var hard=/^(empty|bad-json|service|details|phone|name|closed|denied|not-found|http-400)$/.test(code);
      var known=!!(d.id || d.refId);
      if (hard) {
        // An explicit rejected request did not save. Try the known alternate once for an incompatible legacy host.
        if (!known && !d.order && !d.compatTried && code==='phone') {
          queueChange(d.u,{host:d.host===API ? API2 : API,compatTried:true});
        } else queueChange(d.u,{issue:code});
        release(); scheduleFlush(0); return;
      }
      var attempts=(d.attempts || 0)+1;
      rateWait=/^(?:too-many|http-429)$/.test(code);
      var wait=rateWait ? 30000 : Math.min(45000,3500*Math.pow(2,Math.min(4,attempts-1)));
      var patch={attempts:attempts};
      // An acknowledged new thread stays bound to its server ID. Never recreate it after a failed receipt read.
      if (!d.ack && (!known || attempts>1) && netErr(err) && code !== 'not-stored' && code !== 'storage') patch.host=d.host===API ? API2 : API;
      queueChange(d.u,patch);
      release(); retryAt=Date.now()+wait;
      if (navigator.onLine !== false) scheduleFlush(wait);
    });
  }

  function serviceSearchKey(value) {
    return String(value || '').toLowerCase()
      .replace(/[\u0640\u064B-\u065F\u0670]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا')
      .replace(/\u0649/g, 'ي')
      .trim();
  }

  var lastServiceQuery = '', lastServiceGroup = '';
  function bindServices() {
    var inp = document.getElementById('svcSearch');
    var list = document.getElementById('svcList');
    var empty = document.getElementById('svcEmpty');
    var group = document.getElementById('svcGroup');
    var count = document.getElementById('svcCount');
    var clear = document.getElementById('svcClear');
    if (!inp || !list || !empty || !group || !count || !clear) return;
    inp.value = lastServiceQuery;
    group.value = lastServiceGroup;
    function filter() {
      lastServiceQuery = inp.value;
      lastServiceGroup = group.value;
      var members = group.value ? SERVICE_GROUPS[group.value].split(' ') : null;
      var terms = serviceSearchKey(inp.value).split(/\s+/).filter(Boolean);
      var shown = 0;
      Array.prototype.forEach.call(list.children, function (card, i) {
        var sv = SERVICES[i] || {};
        var hay = serviceSearchKey(sv.name + ' ' + sv.d + ' ' + sv.from + ' ' + (SERVICE_ALIASES[sv.id] || ''));
        var ok = (!members || members.indexOf(sv.id) >= 0) && terms.every(function (term) { return hay.indexOf(term) >= 0; });
        card.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
      clear.hidden = !inp.value && !group.value;
      var summary = terms.length || group.value ? 'نتائج البحث: ' + shown + ' من ' + SERVICES.length : 'عدد الخدمات: ' + SERVICES.length;
      if (count.textContent !== summary) count.textContent = summary;
    }
    inp.addEventListener('input', filter);
    group.addEventListener('change', filter);
    function clearSearch() {
      inp.value = '';
      group.value = '';
      inp.focus();
      filter();
    }
    clear.addEventListener('click', clearSearch);
    filter();
  }

  function bindChat() {
    stopPoll();
    var form = document.getElementById('cf');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); startChat(form); });
    var ta = document.getElementById('cm');
    if (ta) {
      ta.addEventListener('input', function () { saveDraft('new', ta.value); });
      if (!ta.value) { try { ta.focus(); } catch (e) {} }
    }
    var bb = document.getElementById('briefBtn');
    if (bb) bb.addEventListener('click', function () {
      if (!ta) return;
      ta.value = BRIEF; saveDraft('new', ta.value);
      try { ta.focus(); } catch (e) {}
    });
    Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (b) {
      b.addEventListener('click', function () {
        var x = SERVICES.filter(function (y) { return y.id === b.getAttribute('data-svc'); })[0];
        if (!x || !ta) return;
        ta.value = 'عايز خدمة: ' + x.name + ' (' + x.from + ')';
        saveDraft('new', ta.value);
        try { ta.focus(); } catch (e) {}
      });
    });
  }

  /* ---------- router ---------- */
  function render() {
    var h=cleanHash(location.hash), priorState=history.state&&history.state[NAV_KEY];
    if (location.hash && location.hash!==h) {
      try { storeState({entry:newEntry(h),trail:priorState&&Array.isArray(priorState.trail)?priorState.trail:[]},h,true); } catch (_) {}
    }
    var nav=navAt(h);
    if (h===renderedHash && renderedEntry && renderedEntry.key===nav.entry.key) return;
    recordScroll();
    renderedEntry=nav.entry;
    var priorY=Object.prototype.hasOwnProperty.call(scrollPositions,nav.entry.key)?scrollPositions[nav.entry.key]:null;
    restoreThreadY=priorY;
    viewEpoch++;
    lastPainted = null;
    var route = h.split('?')[0];
    var threadId = null;
    var qs = {};
    (h.split('?')[1] || '').split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i < 1) return;
      var key = kv.slice(0, i);
      if (key !== 's' && key !== 't') return;
      try { qs[key] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {}
    });
    stopPoll();
    if (visHandler) { document.removeEventListener('visibilitychange', visHandler); visHandler = null; }
    if (scrollRef) { window.removeEventListener('scroll', scrollRef); scrollRef = null; }
    currentRoute = route;

    if (route === '#/services') { view.innerHTML = servicesView(); bindServices(); }
    else if (route.indexOf('#/s/') === 0) {
      var sid = route.slice(4);
      var svc = SERVICES.filter(function (x) { return x.id === sid; })[0];
      view.innerHTML = svc ? serviceView(svc) : servicesView();
      if (!svc) bindServices();
    }
    else if (route === '#/how') view.innerHTML = howView();
    else if (route === '#/faq') view.innerHTML = faqView();
    else if (route === '#/work') view.innerHTML = workView();
    else if (route.indexOf('#/v/') === 0) view.innerHTML = viewerView(viewFor(route.slice(4)));
    else if (route === '#/chat' || route === '#/order') {
      var pre = qs.s ? SERVICES.filter(function (x) { return x.id === qs.s; })[0] : null;
      view.innerHTML = chatStartView(pre, qs.t);
      bindChatStart();
    }
    else if (route.indexOf('#/t/') === 0) {
      threadId = route.slice(4);
      view.innerHTML = threadView(threadId);
    }
    else if (route === '#/orders') {
      view.innerHTML = ordersView();
      ordersSig = orders().map(function (x) { return x.id + '|' + x.status + '|' + (x.lastAt || 0) + '|' + (x.last || ''); }).join('~');
      refreshCaches();
    }
    else {
      view.innerHTML = home();
    }

    var tab = (route === '#/services' || route.indexOf('#/s/') === 0) ? 'services' : (route === '#/work' || route.indexOf('#/v/') === 0) ? 'work' :
      (route === '#/orders' || route.indexOf('#/t/') === 0 || route === '#/chat') ? 'orders' : 'home';
    Array.prototype.forEach.call(document.querySelectorAll('.tabs a'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-tab') === tab);
    });
    window.scrollTo(0,priorY===null?0:priorY);
    paintBadge();
    netBar();
    var bb2 = document.getElementById('backBtn');
    if (bb2) {
      bb2.hidden = route === '#/home';
      bb2.onclick = studioBack;
    }
    var rc = document.getElementById('resumeChip');
    if (rc) {
      var lo = orders()[0];
      if (lo && route !== '#/t/' + lo.id) { rc.href = '#/t/' + lo.id; rc.hidden = false; } else { rc.hidden = true; }
    }
    syncInstallButton();

    // A cached thread paints synchronously. Bind it after resetting the route scroll and layout.
    if (threadId !== null && document.getElementById('threadRoot')) bindThread(threadId);

    var f = document.getElementById('of');
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); startChat(f); });
    renderedHash = h;
    if (window.StudioBoot) window.StudioBoot.ready();
  }

  window.addEventListener('popstate', historyChanged);
  window.addEventListener('hashchange', historyChanged);
  window.addEventListener('online', function () {
    netBar(); if (!rateWait) retryAt=0; flushQueue(); refreshCaches();
    if (visHandler) visHandler();
  });
  window.addEventListener('offline', function () { if (visHandler) visHandler(); netBar(); paintStartPend(); if (lastPainted) { var box=document.getElementById('msgs'); if (box) box.removeAttribute('data-sig'); echoPaint(lastPainted.id); } });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { netBar(); flushQueue(); refreshCaches(); }
  });
  render();
  autoAsk();
  flushQueue();
  if (/[?&]from=push\b/.test(location.search)) {
    history.replaceState(history.state, '', location.pathname + location.hash);
    openReplied();
  }
  refreshCaches();
  setInterval(function () { if (queueRead().length) flushQueue(); }, 5000);

  if ('serviceWorker' in navigator) {
    /* A new version took over: reload once so it shows on this same open. Drafts are saved as they are
       typed; still, wait while the customer is typing or a message is on its way. */
    var hadWorker = !!navigator.serviceWorker.controller, reloadDue = false;
    var reloadWhenIdle = function () {
      var el = document.activeElement;
      var typing = !document.hidden && el && /^(TEXTAREA|INPUT)$/.test(el.tagName) && el.value;
      if (typing || queueRead().length) { setTimeout(reloadWhenIdle, 3000); return; }
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      var updated = hadWorker;
      hadWorker = true;
      if (!updated || reloadDue) return;
      reloadDue = true;
      reloadWhenIdle();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function (r){
        if (navigator.serviceWorker.controller) r.update().catch(function () {});
        var last=Date.now();
        document.addEventListener('visibilitychange',function(){
          if(!document.hidden&&Date.now()-last>600000){last=Date.now();r.update().catch(function(){});}
        });
      }).catch(function () {});
    });
  }
})();
