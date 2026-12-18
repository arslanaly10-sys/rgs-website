// Media centre: gallery, videos, news, blog and brochures, moved over from the old rgsksa.com.
// News items are short summaries in our words with a link to the original Construction Week
// articles (not copies). The blog post is RGS's own and is kept in full.
// Files live in public/media/ (photos, video posters), public/videos/ and public/brochures/.

export type Block = { h: string } | { p: string } | { ul: string[] };

type NewsItem = { slug: string; iso: string; date: string; source: string; url?: string; title: string; summary: string; image: string; body: Block[] };
type BlogItem = { slug: string; iso: string; date: string; category: string; readTime: string; title: string; summary: string; image: string; body: Block[] };

export type MediaDict = {
  hub: { title: string; lead: string; sections: { key: "gallery" | "videos" | "news" | "blog" | "brochures"; name: string; line: string }[]; latest: string };
  gallery: { title: string; lead: string; items: { src: string; caption: string }[]; more: string };
  videos: { title: string; lead: string; items: { src: string; poster: string; title: string; body: string; place: string }[]; noVideo: string };
  news: { title: string; lead: string; readMore: string; source: string; original: string; back: string; items: NewsItem[] };
  blog: { title: string; lead: string; readMore: string; back: string; items: BlogItem[]; cta: string; ctaButton: string };
  brochures: { title: string; lead: string; download: string; view: string; items: { file: string; title: string; body: string; size: string; cover: string; pages?: string }[]; coverLabel: string; coverBrand: string; coverYear: string; edition: string; askTitle: string; askBody: string; askButton: string };
  common: { media: string; all: string };
};

const BLOG_EN: Block[] = [
  { p: "In a plant turnaround, scaffolding is often the first trade in and the last trade out. Inspectors, welders and insulators can't start until their access is tagged, and the unit can't restart until the last structure is down. When scaffolding slips at either end, the whole window slips with it." },
  { p: "With a busy run of refinery and petrochemical turnarounds across the Kingdom in 2025 and 2026, including packages at Aramco's Riyadh and Jazan refineries and new long-term maintenance contracts at refinery and petrochemical complexes in Jubail, access planning deserves a place on the agenda long before mobilisation. Here are seven decisions EPC, turnaround and maintenance managers should lock down early." },
  { h: "1. Freeze the access list with the scope" },
  { p: "Every job card that needs work at height should carry its own access requirement: location, height, load, the trades that will use it and the date it's needed. Build that list while the scope is being frozen, not after." },
  { p: "Scope growth is where turnaround budgets break. Published benchmarks for large onshore turnarounds put average scope growth at around 23% of direct labour and material cost, against about 8% for top-quartile performers. Every late job usually brings a late scaffold request with it." },
  { h: "2. Challenge every scaffold request" },
  { p: "Not every job needs a scaffold. Ladders, mobile towers, powered platforms, rope access or a suspended platform may do the job faster. And when four trades need the same nozzle on different days, one well-planned tower can serve them all instead of being built twice." },
  { p: "Specialist turnaround consultants report cutting scaffold volume by about 30%, and sometimes 50%, by removing duplicate requests and running each request through an \"access options\" check first. Fewer bays means fewer man-hours at height, less congestion and a faster hand-back." },
  { h: "3. Know which scaffolds need a plan, and start the review early" },
  { p: "On Aramco facilities, scaffolding is governed by General Instruction 8.001, Safety Requirements for Scaffolds. Under the edition we reviewed, scaffolds taller than 12.2 m (40 ft) and \"special scaffolds\" may only be designed, erected, altered and dismantled by an Aramco-approved Specialized Scaffolding Contractor." },
  { p: "A scaffold counts as special if, for example:" },
  { ul: ["it is taller than 38 m,", "it is cantilevered more than 3 m, or", "it is a large platform hung from an existing structure such as a pipe rack or offshore deck."] },
  { p: "Special scaffolds also need a structural review by Aramco's Consulting Services Department." },
  { p: "Those reviews take time. An earlier edition of the GI asked for plans to reach the area Loss Prevention office at least two weeks before erection, and four weeks for special scaffolds. Always work from the current revision issued through your contract, because copies circulating online may be out of date. Either way, the tall and complex structures around columns, heaters and pipe racks should be identified and designed weeks before the window opens." },
  { h: "4. Check the contractor is on the right slate" },
  { p: "Aramco's Corporate Maintenance Services Department runs a separate General Bid Slate for Specialized Scaffolding Services, covering the supply, erection and dismantling of contractor-owned scaffolding to Aramco's Construction Safety Manual and Loss Prevention instructions. It's listed again in Aramco's 2026 sourcing requirements." },
  { p: "Before you award the access package, confirm your scaffolding subcontractor's approval status and ask for evidence. It avoids late surprises when the tall or special scaffolds come up for review." },
  { h: "5. Plan supervisors and inspectors, not just scaffolders" },
  { p: "Headcount plans often count scaffolders and forget the certified people who sign the tags. Under GI 8.001:" },
  { ul: ["every scaffold is built under a certified Scaffold Supervisor who must be on site, not just present at the end to sign;", "scaffolds over 6 m, and all special scaffolds, also need a separate certified Scaffold Inspector;", "green and yellow tags are valid for a maximum of two weeks, renewable up to eight weeks in total."] },
  { p: "On a turnaround with hundreds of structures, re-inspections alone are a full-time job. Plan certified supervisors and inspectors per shift, and match their certification grade (system scaffold or tube-and-coupler) to the systems on site." },
  { h: "6. Build the calendar around the heat" },
  { p: "Saudi Arabia's midday work ban applies to private-sector outdoor work from 12:00 to 3:00 p.m. In 2026 it ran from 15 June to 15 September. The ministry also stresses that managing heat stress doesn't stop when the ban ends." },
  { p: "For a summer window, three hours of erection time are lost every day. Your erection rates, shift pattern and material staging need to reflect that. Pre-staging material close to each unit before shutdown, where the plant allows it, protects the first critical days." },
  { h: "7. Agree release dates and track erected days" },
  { p: "Scaffold cost is driven by how long each structure stands, not just how many are built. A scaffold with no agreed release date tends to stay up until demobilisation, blocking access for other trades and adding rental days." },
  { p: "Give every request a needed-by date and a release date, put one access coordinator in charge of the register, and report erected days against plan each week. Plan dismantling in the order the restart needs it, so the unit can be handed back on time." },
  { h: "How RGS supports turnaround access" },
  { p: "RGS (Resa Gulf Scaffolding Co. Ltd.) is a Saudi Aramco General Bid Slate scaffolding contractor (GBS no. 10046370) and has received Saudi Aramco awards for health and safety and for scaffolding performance. We have provided access on Aramco offshore platforms and onshore facilities, and on petrochemical complexes in Jubail." },
  { p: "Our team covers the full access lifecycle:" },
  { ul: ["scaffold design and engineering;", "system and tube-and-fitting scaffolding;", "mast climbers, hoists, cradles and suspended platforms;", "inspection and dismantling."] },
  { p: "Because we also supply and install industrial insulation, one partner can provide the access and reinstate the insulation in the same window, with one coordinator and one schedule." },
  { p: "Sources: Saudi Aramco GI 8.001 Safety Requirements for Scaffolds; Saudi Aramco Corporate Maintenance Services Department; Ministry of Human Resources and Social Development (MHRSD); published industry turnaround benchmarks." },
];

const BLOG_AR: Block[] = [
  { p: "في أعمال الإيقاف الدوري للمصانع، تكون السقالات غالباً أول من يدخل الموقع وآخر من يغادره. فالمفتشون واللحامون وفنيو العزل لا يبدؤون حتى تُعلَّق بطاقة السقالة، والوحدة لا تعود للتشغيل حتى تُفك آخر سقالة. وإذا تأخرت السقالات في البداية أو النهاية، تأخرت نافذة الإيقاف كلها." },
  { p: "مع موجة نشطة من أعمال الإيقاف في المصافي ومجمعات البتروكيماويات في المملكة خلال 2025 و2026، ومنها حزم في مصفاتي أرامكو بالرياض وجازان وعقود صيانة طويلة الأجل في مجمعات الجبيل، يستحق تخطيط الوصول مكاناً على جدول الأعمال قبل التعبئة بوقت طويل. إليك سبعة قرارات ينبغي لمديري المشاريع والإيقاف والصيانة حسمها مبكراً." },
  { h: "1. ثبّت قائمة الوصول مع تثبيت نطاق العمل" },
  { p: "كل بطاقة عمل تتطلب العمل على ارتفاع يجب أن تحمل متطلبات الوصول الخاصة بها: الموقع والارتفاع والحمل والحِرف التي ستستخدمها والتاريخ المطلوب. أعِدّ هذه القائمة أثناء تثبيت النطاق، لا بعده." },
  { p: "تضخّم النطاق هو ما يكسر ميزانيات الإيقاف. وتشير المعايير المنشورة لأعمال الإيقاف البرية الكبيرة إلى أن متوسط تضخم النطاق يبلغ نحو 23% من تكلفة العمالة والمواد المباشرة، مقابل نحو 8% لأفضل الشركات أداءً. وكل عمل متأخر يأتي عادةً بطلب سقالة متأخر." },
  { h: "2. راجع كل طلب سقالة" },
  { p: "ليس كل عمل يحتاج إلى سقالة. فقد تنجز السلالم أو الأبراج المتنقلة أو المنصات الآلية أو الحبال أو المنصات المعلقة العمل أسرع. وعندما تحتاج أربع حِرف إلى الفوهة نفسها في أيام مختلفة، يمكن لبرج واحد مخطط جيداً أن يخدمها جميعاً بدلاً من بنائه مرتين." },
  { p: "ويذكر مستشارون متخصصون في أعمال الإيقاف أنهم خفّضوا حجم السقالات بنحو 30%، وأحياناً 50%، بحذف الطلبات المكررة وتمرير كل طلب أولاً على فحص \"خيارات الوصول\". فعدد أقل من الخانات يعني ساعات عمل أقل على ارتفاع، وازدحاماً أقل، وتسليماً أسرع." },
  { h: "3. اعرف أي السقالات تحتاج إلى مخطط، وابدأ المراجعة مبكراً" },
  { p: "في منشآت أرامكو، تخضع السقالات للتعليمات العامة 8.001 \"متطلبات السلامة للسقالات\". ووفق الإصدار الذي راجعناه، لا يجوز تصميم أو تركيب أو تعديل أو فك السقالات التي يزيد ارتفاعها على 12.2 م (40 قدماً) و\"السقالات الخاصة\" إلا من قِبل مقاول سقالات متخصص معتمد من أرامكو." },
  { p: "وتُعد السقالة خاصة، على سبيل المثال، إذا:" },
  { ul: ["زاد ارتفاعها على 38 م،", "أو امتدت بشكل ناتئ أكثر من 3 م،", "أو كانت منصة كبيرة معلقة من منشأة قائمة مثل حامل أنابيب أو سطح منصة بحرية."] },
  { p: "كما تحتاج السقالات الخاصة إلى مراجعة إنشائية من إدارة الخدمات الاستشارية في أرامكو." },
  { p: "وهذه المراجعات تستغرق وقتاً. فقد طلب إصدار سابق من التعليمات وصول المخططات إلى مكتب منع الخسائر في المنطقة قبل التركيب بأسبوعين على الأقل، وبأربعة أسابيع للسقالات الخاصة. اعمل دائماً بالإصدار الحالي الصادر عبر عقدك، لأن النسخ المتداولة على الإنترنت قد تكون قديمة. وفي كل الأحوال، ينبغي تحديد السقالات العالية والمعقدة حول الأعمدة والأفران وحوامل الأنابيب وتصميمها قبل بدء النافذة بأسابيع." },
  { h: "4. تأكد أن المقاول مسجّل في القائمة الصحيحة" },
  { p: "تدير إدارة خدمات الصيانة المؤسسية في أرامكو قائمة مناقصات عامة مستقلة لخدمات السقالات المتخصصة، تشمل توريد وتركيب وفك السقالات المملوكة للمقاول وفق دليل سلامة الإنشاءات وتعليمات منع الخسائر في أرامكو. وهي مدرجة مجدداً في متطلبات التوريد لأرامكو لعام 2026." },
  { p: "قبل ترسية حزمة الوصول، تحقق من حالة اعتماد مقاول السقالات واطلب ما يثبت ذلك. فهذا يجنّبك المفاجآت المتأخرة عند مراجعة السقالات العالية أو الخاصة." },
  { h: "5. خطّط للمشرفين والمفتشين، لا لفنيي السقالات فقط" },
  { p: "كثيراً ما تحسب خطط القوى العاملة فنيي السقالات وتنسى المعتمدين الذين يوقّعون البطاقات. ووفق التعليمات 8.001:" },
  { ul: ["تُبنى كل سقالة تحت إشراف مشرف سقالات معتمد يجب أن يكون في الموقع، لا أن يحضر في النهاية للتوقيع فقط؛", "تحتاج السقالات التي يزيد ارتفاعها على 6 م وجميع السقالات الخاصة إلى مفتش سقالات معتمد مستقل أيضاً؛", "البطاقتان الخضراء والصفراء صالحتان لأسبوعين كحد أقصى، وتُجدَّدان حتى ثمانية أسابيع إجمالاً."] },
  { p: "في إيقاف يضم مئات المنشآت، تكون إعادة الفحص وحدها عملاً بدوام كامل. خطّط لمشرفين ومفتشين معتمدين لكل وردية، وطابق درجة اعتمادهم (السقالات النظامية أو الأنابيب والوصلات) مع الأنظمة المستخدمة في الموقع." },
  { h: "6. ابنِ الجدول حول الحرارة" },
  { p: "يسري حظر العمل وقت الظهيرة في المملكة على أعمال القطاع الخاص في الأماكن المكشوفة من 12:00 حتى 3:00 عصراً. وفي 2026 امتد من 15 يونيو حتى 15 سبتمبر. وتؤكد الوزارة أن إدارة الإجهاد الحراري لا تتوقف بانتهاء الحظر." },
  { p: "في نافذة صيفية، تضيع ثلاث ساعات من وقت التركيب يومياً. ويجب أن تعكس معدلات التركيب ونظام الورديات وتجهيز المواد ذلك. كما أن تجهيز المواد مسبقاً قرب كل وحدة قبل الإيقاف، حيثما يسمح المصنع، يحمي الأيام الحرجة الأولى." },
  { h: "7. اتفق على مواعيد الفك وتابع أيام بقاء السقالة" },
  { p: "تكلفة السقالة تتحدد بمدة بقاء كل منشأة قائمة، لا بعددها فقط. والسقالة التي لا يُتفق على موعد فكها تبقى عادةً حتى إنهاء التعبئة، فتعيق وصول الحِرف الأخرى وتضيف أيام إيجار." },
  { p: "حدّد لكل طلب تاريخ احتياج وتاريخ فك، وكلّف منسق وصول واحداً بإدارة السجل، وارفع تقريراً أسبوعياً بأيام البقاء مقارنة بالخطة. وخطّط للفك بالترتيب الذي يحتاجه إعادة التشغيل، لتُسلَّم الوحدة في موعدها." },
  { h: "كيف تدعم RGS أعمال الإيقاف" },
  { p: "شركة ريسا الخليج للسقالات (RGS) مقاول سقالات مسجّل في قائمة المناقصات العامة لأرامكو السعودية (رقم 10046370)، وحصلت على جوائز من أرامكو السعودية في الصحة والسلامة وفي أداء السقالات. وقد وفّرنا الوصول على منصات أرامكو البحرية ومنشآتها البرية، وفي مجمعات البتروكيماويات بالجبيل." },
  { p: "ويغطي فريقنا دورة الوصول كاملة:" },
  { ul: ["تصميم السقالات وهندستها؛", "السقالات النظامية وسقالات الأنابيب والوصلات؛", "الرافعات الصاعدة والمصاعد والسلال والمنصات المعلقة؛", "الفحص والفك."] },
  { p: "ولأننا نورّد العزل الصناعي ونركّبه أيضاً، يمكن لشريك واحد أن يوفّر الوصول ويعيد العزل في النافذة نفسها، بمنسق واحد وجدول واحد." },
  { p: "المصادر: التعليمات العامة 8.001 لأرامكو السعودية \"متطلبات السلامة للسقالات\"؛ إدارة خدمات الصيانة المؤسسية في أرامكو السعودية؛ وزارة الموارد البشرية والتنمية الاجتماعية؛ معايير منشورة لأعمال الإيقاف في القطاع." },
];

export const mediaEn: MediaDict = {
  common: { media: "Media", all: "All media" },
  hub: {
    title: "Media centre",
    lead: "Site photos, system animations, news, practical articles and brochures to download.",
    latest: "Latest",
    sections: [
      { key: "gallery", name: "Gallery", line: "Photos from our yard and our sites." },
      { key: "videos", name: "Videos", line: "See how our systems go together." },
      { key: "news", name: "Press archive", line: "Past press coverage of RGS." },
      { key: "blog", name: "Blog", line: "Practical advice on access and safety." },
      { key: "brochures", name: "Brochures", line: "Download our division brochures." },
    ],
  },
  gallery: {
    title: "Gallery",
    lead: "Photos from our sites and our yard in Al Khobar.",
    more: "More from our projects",
    items: [
      { src: "/media/gallery/g1.webp", caption: "Scaffold stock staged in the yard at night" },
      { src: "/media/gallery/g2.webp", caption: "Mobile access tower ready for dispatch" },
      { src: "/media/gallery/g3.webp", caption: "System scaffold structure seen from below" },
      { src: "/media/gallery/g4.webp", caption: "Full-height scaffold around a storage tank" },
      { src: "/media/gallery/g5.webp", caption: "Tower scaffold on a process column" },
      { src: "/media/gallery/g6.webp", caption: "Façade scaffolding on a landmark build" },
      { src: "/media/gallery/g7.webp", caption: "Crew erecting a multi-level access scaffold" },
      { src: "/media/gallery/g8.webp", caption: "Bridged scaffold towers under assembly" },
    ],
  },
  videos: {
    title: "Videos",
    lead: "Step-by-step animations of the access systems RGS supplies and installs.",
    noVideo: "Your browser can't play this video.",
    items: [
      { src: "/videos/mast-climber-installation.mp4", poster: "/media/video/mast-climber-installation.webp", title: "Mast climber installation", body: "How a mast climbing platform goes together, from base and mast to deck extensions and guardrails: height-adjustable access for façade and high-rise work.", place: "3D animation" },
      { src: "/videos/resablok-birdcage.mp4", poster: "/media/video/resablok-birdcage.webp", title: "Resablok birdcage", body: "A walk-through of a Resablok birdcage scaffold with stair towers and a full working deck under the roof: stable access for construction, maintenance and industrial jobs.", place: "3D animation" },
    ],
  },
  news: {
    // Called "Press archive" while the newest item is from 2020; rename to "News" once recent news is added
    title: "Press archive",
    lead: "RGS in the press, from interviews to industry panels. Our archive of past coverage.",
    readMore: "Read the story",
    source: "Source",
    original: "Read the original article",
    back: "Press archive",
    items: [
      {
        slug: "the-future-is-digital",
        iso: "2020-06-02",
        date: "2 June 2020",
        source: "Construction Week",
        title: "The future is digital for Resa Gulf Scaffolding",
        summary: "General manager Ash T. Arshad tells Construction Week how RGS is training scaffolders on their phones, running sales remotely and tracking material on site in real time.",
        image: "/media/news/digital.webp",
        body: [
          { p: "In an interview with Construction Week, RGS general manager Ash T. Arshad explained why the company had started its move to digital before COVID-19, as part of its three-year \"Good to great\" plan, and how the pandemic sped it up." },
          { h: "Training in the palm of the hand" },
          { p: "When Saudi Aramco-certified supervisors, inspectors and work permit receivers were hard to find, RGS built its own training. Scaffolders use an app to study with video demonstrations and sit mock Aramco exams as often as they need. Better pay and bonuses reward the people who keep learning." },
          { h: "Tools for the whole team" },
          { p: "RGS also rolled out a private network where supervisors, QHSE managers and sales staff share drawings with site teams and solve problems together, a talent and appraisal system, a logistics programme that cuts wrong deliveries, and a prototype that lets engineers watch a scaffold go up on site remotely." },
          { p: "\"Remote working in our industry is limited,\" Arshad said, \"as the source of revenue is the supply, installation and dismantling of our own Resablok system scaffold and mast climbers. But design, engineering, sales and business development can run remotely, and now do.\"" },
        ],
      },
      {
        slug: "driving-forward-ksa-scaffolding",
        iso: "2020-05-15",
        date: "2020",
        source: "Construction Week",
        title: "RGS is driving forward the Kingdom's scaffolding industry",
        summary: "Revenue up 18.7% in a year, two Saudi Aramco awards and the highest number of Aramco-certified supervisors per scaffolder in the Kingdom: RGS's general manager on growing through performance.",
        image: "/media/news/driving-forward.webp",
        body: [
          { p: "Speaking to Construction Week, general manager Ash T. Arshad said RGS had grown revenue by 18.7% over the previous twelve months through its \"Fit for growth\" programme." },
          { h: "Where RGS works" },
          { p: "Onshore, RGS has worked on the Wasit Gas Program, the Jazan Integrated Gasification Combined Cycle project and Manifa. Offshore, on the Karan gas field, Abu Safa and the Marjan facilities. In petrochemicals, on the construction and maintenance of the Sadara complex and for SABIC affiliates." },
          { h: "Safety and performance" },
          { p: "\"We have attained the highest number of certified Aramco supervisors in the Kingdom per number of scaffolders,\" Arshad said. \"We have been awarded twice by Saudi Aramco: once for health and safety, and once for scaffolding performance.\" Every crew member receives technical and safety training, with the aim of zero scaffolding accidents." },
          { h: "Through the pandemic" },
          { p: "RGS set up a crisis plan early: scaffolders were housed near their sites, health checks and masks were routine, and crews were moved to other cities before travel bans began. No scaffolders were laid off." },
        ],
      },
      {
        slug: "leaders-ksa-2020-future-of-construction",
        iso: "2020-09-23",
        date: "23 September 2020",
        source: "Construction Week",
        url: "https://www.constructionweekonline.com/events/conferences/267458-leaders-ksa-2020-future-of-construction-panel-revealed",
        title: "RGS joins the Future of Construction panel at Leaders KSA 2020",
        summary: "RGS general manager Ash Arshad joined HKA, Reed Smith and Mott MacDonald to debate where Saudi construction is heading.",
        image: "/media/news/leaders-ksa.webp",
        body: [
          { p: "Construction Week's Leaders KSA Summit brought together the Kingdom's construction leaders on 29 and 30 September 2020. RGS general manager Ash Arshad sat on the panel \"The Future of Construction in Saudi Arabia\", alongside HKA partner John McKevitt, Reed Smith's head of Middle East Sachin Kerur and Mott MacDonald managing director Christopher Seymour." },
          { p: "The panel compared the market with a decade earlier and looked at the rise of entertainment projects such as cinemas and theme parks, changes in procurement, and the demand for public-private partnerships." },
        ],
      },
    ],
  },
  blog: {
    title: "Blog",
    lead: "Practical advice on access, safety and planning, from the people who build it.",
    readMore: "Read the article",
    back: "All articles",
    cta: "Planning a shutdown or turnaround? Send us your scope and drawings for a technical access proposal.",
    ctaButton: "Request a consultation",
    items: [
      {
        slug: "aramco-turnaround-scaffolding-7-things",
        iso: "2026-11-25",
        date: "25 November 2026",
        category: "Industry insights",
        readTime: "5 min read",
        title: "Aramco turnaround scaffolding: 7 things to lock down early",
        summary: "Planning an Aramco plant turnaround? The seven scaffolding decisions to settle before mobilisation, from GI 8.001 plan reviews to the summer work ban.",
        image: "/media/blog/refinery-tower-scaffolding.webp",
        body: BLOG_EN,
      },
    ],
  },
  brochures: {
    title: "Brochures",
    coverLabel: "Division brochure",
    coverBrand: "Resa Gulf Scaffolding",
    // The PDFs are the 2020 editions; new brochures are being prepared
    coverYear: "2020",
    edition: "2020 edition · update in progress",
    lead: "Everything each RGS division does, in one PDF you can share with your team.",
    download: "Download PDF",
    view: "Open",
    askTitle: "Need the full prequalification pack?",
    askBody: "Certificates, insurance, HSE documents and project references for vendor registration.",
    askButton: "Request the pack",
    items: [
      { file: "/brochures/rgs-construction.pdf", cover: "/images/brochure-construction.webp", title: "Construction", body: "Scaffolding, access and site services for building and civil projects.", size: "2.8 MB" },
      { file: "/brochures/rgs-industrial-services.pdf", cover: "/images/brochure-industrial-services.webp", title: "Industrial services", body: "Access, insulation and specialised services for oil, gas and petrochemical plants.", size: "2.9 MB" },
      { file: "/brochures/rgs-mast-climbers.pdf", cover: "/images/brochure-mast-climbers.webp", title: "Powered access: mast climbers", body: "Mast climbing platforms and hoists for façades and high-rise work.", size: "2.7 MB" },
      { file: "/brochures/rgs-waterproofing.pdf", cover: "/images/brochure-waterproofing.webp", title: "Waterproofing", body: "Our waterproof protection division: systems, applications and references.", size: "4.2 MB" },
    ],
  },
};

const GALLERY_AR = ["مخزون السقالات في الساحة ليلاً", "برج وصول متنقل جاهز للإرسال", "هيكل سقالات نظامية من الأسفل", "سقالات بكامل الارتفاع حول خزان", "سقالة برجية على عمود معالجة", "سقالات واجهات لمشروع بارز", "فريق يركّب سقالة وصول متعددة المستويات", "أبراج سقالات متصلة بجسر أثناء التركيب"];

export const mediaAr: MediaDict = {
  common: { media: "الوسائط", all: "كل الوسائط" },
  hub: {
    title: "المركز الإعلامي",
    lead: "صور من مواقعنا، ورسوم متحركة لأنظمتنا، وأخبار، ومقالات عملية، وكتيبات للتحميل.",
    latest: "الأحدث",
    sections: [
      { key: "gallery", name: "معرض الصور", line: "صور من ساحتنا ومواقعنا." },
      { key: "videos", name: "الفيديو", line: "شاهد كيف تُركّب أنظمتنا." },
      { key: "news", name: "أرشيف الصحافة", line: "تغطيات صحفية سابقة عن RGS." },
      { key: "blog", name: "المدونة", line: "نصائح عملية في الوصول والسلامة." },
      { key: "brochures", name: "الكتيبات", line: "حمّل كتيبات أقسامنا." },
    ],
  },
  gallery: {
    title: "معرض الصور",
    lead: "صور من مواقعنا ومن ساحتنا في الخبر.",
    more: "المزيد من مشاريعنا",
    items: mediaEn.gallery.items.map((x, i) => ({ ...x, caption: GALLERY_AR[i] })),
  },
  videos: {
    title: "الفيديو",
    lead: "رسوم متحركة توضّح خطوة بخطوة أنظمة الوصول التي توردها RGS وتركّبها.",
    noVideo: "متصفحك لا يدعم تشغيل هذا الفيديو.",
    items: [
      { ...mediaEn.videos.items[0], title: "تركيب رافعة صاعدة", body: "كيف تُركّب منصة صاعدة على سارية، من القاعدة والسارية إلى امتدادات المنصة والحواجز: وصول قابل لتعديل الارتفاع لأعمال الواجهات والأبراج.", place: "رسوم ثلاثية الأبعاد" },
      { ...mediaEn.videos.items[1], title: "سقالة ريسابلوك المكعبة", body: "جولة في سقالة ريسابلوك المكعبة مع أبراج الدرج ومنصة عمل كاملة تحت السقف: وصول ثابت لأعمال الإنشاء والصيانة والصناعة.", place: "رسوم ثلاثية الأبعاد" },
    ],
  },
  news: {
    title: "أرشيف الصحافة",
    lead: "RGS في الصحافة، من المقابلات إلى الندوات المتخصصة. أرشيف التغطيات السابقة.",
    readMore: "اقرأ الخبر",
    source: "المصدر",
    original: "اقرأ المقال الأصلي",
    back: "أرشيف الصحافة",
    items: [
      {
        ...mediaEn.news.items[0],
        date: "2 يونيو 2020",
        source: "كونستركشن ويك",
        title: "المستقبل رقمي في ريسا الخليج للسقالات",
        summary: "المدير العام آش ت. أرشد يروي لمجلة كونستركشن ويك كيف تدرّب RGS فنيي السقالات عبر هواتفهم، وتدير المبيعات عن بُعد، وتتابع المواد في الموقع لحظة بلحظة.",
        body: [
          { p: "في مقابلة مع مجلة كونستركشن ويك، شرح المدير العام لـ RGS آش ت. أرشد لماذا بدأت الشركة تحولها الرقمي قبل جائحة كوفيد-19 ضمن خطتها الثلاثية \"من جيد إلى عظيم\"، وكيف سرّعت الجائحة هذا التحول." },
          { h: "التدريب في راحة اليد" },
          { p: "عندما صعب العثور على مشرفين ومفتشين ومستلمي تصاريح عمل معتمدين من أرامكو السعودية، بنت RGS تدريبها الخاص. يستخدم فنيو السقالات تطبيقاً للدراسة بمقاطع فيديو توضيحية، ويخوضون اختبارات أرامكو التجريبية كلما احتاجوا. وتكافئ الرواتب والحوافز الأفضل من يواصل التعلم." },
          { h: "أدوات للفريق كله" },
          { p: "كما أطلقت RGS شبكة داخلية يتبادل فيها المشرفون ومديرو الجودة والسلامة وفريق المبيعات المخططات مع فرق الموقع ويحلّون المشكلات معاً، ونظاماً لإدارة المواهب والتقييم، وبرنامجاً لوجستياً يقلّل أخطاء التوريد، ونموذجاً أولياً يتيح للمهندسين متابعة تركيب السقالة عن بُعد." },
          { p: "وقال أرشد: \"العمل عن بُعد محدود في قطاعنا، لأن مصدر الإيراد هو توريد وتركيب وفك سقالات ريسابلوك النظامية والرافعات الصاعدة الخاصة بنا. لكن التصميم والهندسة والمبيعات وتطوير الأعمال يمكن إدارتها عن بُعد، وهذا ما نفعله الآن.\"" },
        ],
      },
      {
        ...mediaEn.news.items[1],
        date: "2020",
        source: "كونستركشن ويك",
        title: "RGS تقود تطوير قطاع السقالات في المملكة",
        summary: "نمو في الإيرادات بنسبة 18.7% خلال عام، وجائزتان من أرامكو السعودية، وأعلى عدد من المشرفين المعتمدين من أرامكو لكل فني سقالات في المملكة: المدير العام يتحدث عن النمو عبر الأداء.",
        body: [
          { p: "في حديثه إلى كونستركشن ويك، قال المدير العام آش ت. أرشد إن RGS رفعت إيراداتها بنسبة 18.7% خلال الأشهر الاثني عشر السابقة عبر برنامج \"جاهزون للنمو\"." },
          { h: "أين تعمل RGS" },
          { p: "في البر، عملت RGS في برنامج غاز واسط، ومشروع جازان المتكامل لتغويز الوقود والدورة المركبة، ومنيفة. وفي البحر، في حقل غاز كران وأبو سعفة ومرافق مرجان. وفي البتروكيماويات، في إنشاء مجمع صدارة وصيانته ولشركات تابعة لسابك." },
          { h: "السلامة والأداء" },
          { p: "قال أرشد: \"حققنا أعلى عدد من المشرفين المعتمدين من أرامكو في المملكة نسبةً إلى عدد فنيي السقالات، وكرّمتنا أرامكو السعودية مرتين: مرة في الصحة والسلامة، ومرة في أداء السقالات.\" ويتلقى كل فرد في الفريق تدريباً فنياً وتدريباً على السلامة، بهدف الوصول إلى صفر حوادث." },
          { h: "خلال الجائحة" },
          { p: "وضعت RGS خطة أزمة مبكراً: سُكّن فنيو السقالات قرب مواقعهم، وصارت الفحوص الصحية والكمامات روتيناً، ونُقلت الفرق إلى مدن أخرى قبل بدء قيود السفر. ولم يُسرَّح أي فني سقالات." },
        ],
      },
      {
        ...mediaEn.news.items[2],
        date: "23 سبتمبر 2020",
        source: "كونستركشن ويك",
        title: "RGS في ندوة مستقبل الإنشاءات بقمة Leaders KSA 2020",
        summary: "انضم المدير العام لـ RGS آش أرشد إلى HKA وريد سميث وموت ماكدونالد لمناقشة مستقبل قطاع الإنشاءات السعودي.",
        body: [
          { p: "جمعت قمة Leaders KSA التي نظمتها مجلة كونستركشن ويك قادة قطاع الإنشاءات في المملكة يومي 29 و30 سبتمبر 2020. وشارك المدير العام لـ RGS آش أرشد في ندوة \"مستقبل الإنشاءات في المملكة العربية السعودية\"، إلى جانب جون ماكيفيت الشريك في HKA، وساشين كيرور رئيس ريد سميث في الشرق الأوسط، وكريستوفر سيمور المدير العام لموت ماكدونالد." },
          { p: "وقارنت الندوة السوق بما كان عليه قبل عقد، وتناولت نمو مشاريع الترفيه مثل دور السينما والمدن الترفيهية، والتغيرات في المشتريات، والطلب على الشراكات بين القطاعين العام والخاص." },
        ],
      },
    ],
  },
  blog: {
    title: "المدونة",
    lead: "نصائح عملية في الوصول والسلامة والتخطيط، ممن يبنونها.",
    readMore: "اقرأ المقال",
    back: "كل المقالات",
    cta: "تخطط لإيقاف أو صيانة دورية؟ أرسل لنا نطاق العمل والمخططات لنعدّ لك عرضاً فنياً للوصول.",
    ctaButton: "اطلب استشارة",
    items: [
      {
        ...mediaEn.blog.items[0],
        date: "25 نوفمبر 2026",
        category: "رؤى القطاع",
        readTime: "5 دقائق قراءة",
        title: "سقالات الإيقاف في أرامكو: 7 أمور تحسمها مبكراً",
        summary: "تخطط لإيقاف دوري في أحد مصانع أرامكو؟ سبعة قرارات تخص السقالات يجب حسمها قبل التعبئة، من مراجعة مخططات التعليمات 8.001 إلى حظر العمل الصيفي.",
        body: BLOG_AR,
      },
    ],
  },
  brochures: {
    title: "الكتيبات",
    coverLabel: "كتيّب القسم",
    coverBrand: "ريسا الخليج للسقالات",
    coverYear: "2020",
    edition: "إصدار 2020 · التحديث قيد الإعداد",
    lead: "كل ما يقدمه كل قسم في RGS، في ملف PDF واحد تشاركه مع فريقك.",
    download: "تحميل PDF",
    view: "فتح",
    askTitle: "تحتاج ملف التأهيل المسبق كاملاً؟",
    askBody: "الشهادات والتأمين ومستندات السلامة والمشاريع المرجعية لتسجيل الموردين.",
    askButton: "اطلب الملف",
    items: [
      { ...mediaEn.brochures.items[0], title: "الإنشاءات", body: "السقالات والوصول وخدمات الموقع لمشاريع المباني والبنية التحتية." },
      { ...mediaEn.brochures.items[1], title: "الخدمات الصناعية", body: "الوصول والعزل والخدمات المتخصصة لمصانع النفط والغاز والبتروكيماويات." },
      { ...mediaEn.brochures.items[2], title: "الوصول الآلي: الرافعات الصاعدة", body: "منصات صاعدة على سارية ومصاعد لأعمال الواجهات والأبراج." },
      { ...mediaEn.brochures.items[3], title: "العزل المائي", body: "قسم الحماية من المياه: الأنظمة والتطبيقات والمراجع." },
    ],
  },
};

export const getMedia = (l: "en" | "ar") => (l === "ar" ? mediaAr : mediaEn);
