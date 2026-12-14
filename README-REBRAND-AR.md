# Vortigate — تطبيق الهوية الجديدة على الموقع كاملاً (ديسمبر 2026)

## نسخة احتياطية
النسخ الأصلية من كل الصفحات، ومن `styles.css` و`main.js` و`favicon.png` و`logo.png` و`sitemap.xml` و`robots.txt`، محفوظة في المجلد `_backup-before-rebrand/`. لاسترجاع أي ملف، انسخه من هناك إلى مكانه.

لا ترفع مجلد `_backup-before-rebrand` إلى GitHub: احذفه أو أضفه إلى `.gitignore` قبل الـ Push.

## ما تغيّر
**الصفحات المحدّثة (12):** `index` و`about-us` و`innovation-streams` و`virtual-reality-solutions` و`augmented-reality-solutions` و`mixed-reality-solutions` و`web-development` و`3danimation` و`showcases` و`products` و`partnership` و`contact-us`.

- **التصميم:** هيدر وفوتر جديدان بالشعار، وخلفية بيضاء بألوان البراند، وواجهة جديدة لكل صفحة فيها مسار التنقل (Breadcrumb).
- **المحتوى:** بقي نص كل صفحة كما هو، مع تنسيق جديد للكروت والتبويبات وأقسام الدعوة.
- **Showcases وProducts:** كانتا صفحتي "Page Under Maintenance". صارت فيهما المشاريع والمنتجات الحقيقية، وهذا أفضل للـ SEO من صفحة صيانة.
- **الأدوات:** Tally (كل النماذج) وTawk.to بقيت كما هي. وأضفت زر واتساب ثابتاً على الرقم +962 781313782 في كل الصفحات.
- **الشارات:** ودجت Clutch وشارة Hero Agencies موجودتان في الفوتر.
- **الأيقونة:** صار `assets/img/favicon.png` بالشعار الجديد، فتتغير أيقونة كل الصفحات تلقائياً، بما فيها صفحات الديمو.

## ملفات جديدة
- `assets/css/vortigate.css`: تصميم البراند الأساسي.
- `assets/css/vortigate-pages.css`: يعيد تنسيق محتوى الصفحات الداخلية. يُحمَّل بعد `styles.css` القديم، فلا تحذف القديم.
- `assets/js/vortigate.js`: يحل محل `main.js` في الصفحات المحدّثة. يشغّل قائمة الجوال، وظهور الأقسام عند التمرير، والهيدر.
- `assets/img/brand/`: ملفات الشعار الجديد.

## الـ SEO
- **الروابط:** لم يتغير أي رابط.
- **العناوين والأوصاف:** title وmeta description وkeywords في كل صفحة كما هي.
- **وسوم جديدة لكل صفحة:** canonical، وOpen Graph وTwitter، وبيانات BreadcrumbList المنظمة.
- **الصفحة الرئيسية:** فيها أيضاً بيانات Organization وWebSite المنظمة.
- **العناوين:** عنوان H1 واحد في كل صفحة. كانت Showcases وProducts فيهما عنوانا H1.
- **الروابط الداخلية:** صارت `./index` تشير إلى `./`، حتى لا تُحسب صفحتان مكررتان.
- **الملفات:** حُدّث `sitemap.xml` (حُذفت منه `/index`)، و`robots.txt`.

## صفحات لم أغيّرها
- `RealEstateDigitalPlatform` و`RealEstateDigitalPlatform-AR`
- `MEU-VRTour` و`tableConfig` و`vortigate-3d-config`
- `games/*` و`muhye-contact`

هذه تطبيقات وديمو لها واجهتها الخاصة. تغيرت فيها الأيقونة فقط.

## بعد الرفع
1. نفّذ Commit ثم Push إلى GitHub Pages.
2. في Google Search Console، أعد إرسال `sitemap.xml`، واطلب فهرسة الصفحات الرئيسية.
3. **⚠️ روابط معطلة:** الفوتر يربط إلى `/privacy` و`/terms`، والصفحتان غير موجودتين في المشروع (خطأ 404). أنشئهما، أو احذف الرابطين.

---

## التحديث الثاني: دعم اللغتين، وتحسين الـ SEO، وتهيئة الموقع لمحركات الذكاء الاصطناعي (GEO)

### العربية
- **الصفحات:** نسخة عربية كاملة من الصفحات الـ 12 داخل المجلد `ar/`، باتجاه من اليمين لليسار. الروابط مثل `vortigate.com/ar/` و`vortigate.com/ar/about-us`.
- **التصميم:** خط IBM Plex Sans Arabic، وBootstrap باتجاه RTL، وملف `assets/css/vortigate-rtl.css` الخاص بالاتجاه.
- **التنقل:** زر "العربية / English" في الهيدر ينقل الزائر إلى نفس الصفحة باللغة الأخرى.
- **الواتساب:** في الصفحات العربية، يفتح برسالة جاهزة بالعربي.
- **صفحة الديمو:** المنصة الرقمية للعقارات في النسخة العربية تفتح `RealEstateDigitalPlatform-AR`.
- **⚠️ ما لم يُترجم:** نماذج Tally ونافذة Tawk.to ما زالت بالإنجليزية. لترجمتها، أنشئ نسخاً عربية من النماذج في Tally، وأرسل لي روابطها لأربطها.

### الـ SEO
- **العنوان والوصف:** لكل صفحة عنوان (title) ووصف (meta description) خاص بها، بالإنجليزي والعربي. كانت كل الصفحات تستخدم نفس الوصف.
- **الربط بين اللغتين:** وسوم hreflang للإنجليزي والعربي وx-default في كل صفحة، و`og:locale` لكل لغة.
- **خريطة الموقع:** `sitemap.xml` يضم الـ 24 صفحة، مع روابط الترجمة لكل صفحة.
- **البيانات المنظمة:** Organization وWebSite وFAQPage في الرئيسية، وService في صفحات الخدمات، وAboutPage وContactPage، وBreadcrumbList في كل صفحة، وWebPage مع لغة كل صفحة.

### الـ GEO (الظهور في إجابات ChatGPT وClaude وPerplexity وGoogle AI)
- **`llms.txt`:** ملف في جذر الموقع يلخّص الشركة وحقائقها وروابط صفحاتها بالإنجليزي والعربي، بصيغة تفهمها نماذج الذكاء الاصطناعي.
- **الأسئلة الشائعة:** قسم في الرئيسية بستة أسئلة وإجابات واضحة (من نحن، الموقع، سنة التأسيس، القطاعات، الواقع المعزز دون تطبيق، طريقة التواصل)، بالإنجليزي والعربي.
- **`robots.txt`:** يسمح صراحةً لزواحف الذكاء الاصطناعي: GPTBot وOAI-SearchBot وChatGPT-User وClaudeBot وClaude-SearchBot وPerplexityBot وGoogle-Extended وApplebot-Extended.
- **بيانات الشركة المنظمة:** فيها `knowsAbout` لمجالات الخبرة، و`alternateName` (فورتيجيت)، والأسواق التي تخدمها، ولغات الدعم.

### بعد الرفع
1. أرسل `sitemap.xml` من جديد في Google Search Console وBing Webmaster Tools.
2. اختبر الصفحات على https://search.google.com/test/rich-results للتأكد من البيانات المنظمة.
3. تأكد أن `https://www.vortigate.com/llms.txt` يفتح بعد الرفع.
