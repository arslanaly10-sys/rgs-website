/**
 * Instant Scope: the self-serve scaffold estimator, and the reference tracking page.
 *
 * RULES are generic planning assumptions, not RGS's own rates. Until RGS supplies its
 * productivity rates and design rules (`verified: true`), every result is labelled indicative,
 * and every scope goes to an RGS engineer before anything is quoted.
 */

export type Structure = "facade" | "tank" | "rack" | "birdcage";
export type SiteKind = "build" | "live" | "offshore";

export const RULES = {
  verified: false,
  bay: 2.5, // m, typical system scaffold bay
  lift: 2.0, // m, typical lift height
  kgPerM2: [15, 25] as [number, number], // component weight per m² of scaffold face
  kgPerM3: [8, 14] as [number, number], // birdcage, per m³ of scaffold volume
  m2PerCrewDay: [35, 50] as [number, number], // erection output of one crew per day
  m3PerCrewDay: [90, 140] as [number, number], // birdcage
  tankOffset: 0.75, // m, scaffold stands off the shell
  dismantleShare: 0.6, // dismantling takes about this share of erection time
  siteFactor: { build: 1, live: 0.8, offshore: 0.6 } as Record<SiteKind, number>,
};

export type ScopeInput = { structure: Structure; length: number; width: number; height: number; weeks: number; site: SiteKind; sides: number };

export type ScopeResult = {
  area: number;
  volume: number;
  run: number;
  bays: number;
  lifts: number;
  standards: number;
  tonnes: [number, number];
  erectDays: [number, number];
  dismantleDays: [number, number];
  inspections: number;
  system: "system" | "tube" | "mast" | "birdcage" | "radial";
  risks: ("permits" | "offshore" | "public" | "wind" | "ground" | "ties" | "loading")[];
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export function estimate(i: ScopeInput): ScopeResult {
  const L = clamp(i.length, 1, 2000);
  const W = clamp(i.width, 1, 500);
  const H = clamp(i.height, 1, 200);
  const weeks = Math.round(clamp(i.weeks, 1, 260));
  const sides = Math.round(clamp(i.sides, 1, 4));
  const f = RULES.siteFactor[i.site];
  const lifts = Math.ceil(H / RULES.lift);

  if (i.structure === "birdcage") {
    const volume = L * W * H;
    const bays = Math.ceil(L / RULES.bay) * Math.ceil(W / RULES.bay);
    const standards = (Math.ceil(L / RULES.bay) + 1) * (Math.ceil(W / RULES.bay) + 1);
    const erect: [number, number] = [volume / RULES.m3PerCrewDay[1] / f, volume / RULES.m3PerCrewDay[0] / f];
    return {
      area: L * W,
      volume,
      run: L,
      bays,
      lifts,
      standards,
      tonnes: [(volume * RULES.kgPerM3[0]) / 1000, (volume * RULES.kgPerM3[1]) / 1000],
      erectDays: erect,
      dismantleDays: [erect[0] * RULES.dismantleShare, erect[1] * RULES.dismantleShare],
      inspections: weeks,
      system: "birdcage",
      risks: [i.site === "live" ? "permits" : i.site === "offshore" ? "offshore" : "loading", "ground", H > 20 ? "ties" : "loading"].filter((v, k, a) => a.indexOf(v) === k) as ScopeResult["risks"],
    };
  }

  const run = i.structure === "tank" ? Math.PI * (L + 2 * RULES.tankOffset) : L * (i.structure === "facade" ? sides : 1);
  const area = run * H;
  const bays = Math.ceil(run / RULES.bay);
  const standards = (bays + (i.structure === "tank" ? 0 : 1)) * 2;
  const erect: [number, number] = [area / RULES.m2PerCrewDay[1] / f, area / RULES.m2PerCrewDay[0] / f];
  const system: ScopeResult["system"] = i.structure === "tank" ? "radial" : i.structure === "rack" ? "tube" : H > 45 ? "mast" : "system";
  const risks: ScopeResult["risks"] = [];
  risks.push(i.site === "live" ? "permits" : i.site === "offshore" ? "offshore" : "public");
  if (H > 30 || i.site === "offshore") risks.push("wind");
  risks.push(i.structure === "facade" ? "ties" : "ground");
  if (i.structure === "facade" && run > 30) risks.push("loading");

  return {
    area,
    volume: 0,
    run,
    bays,
    lifts,
    standards,
    tonnes: [(area * RULES.kgPerM2[0]) / 1000, (area * RULES.kgPerM2[1]) / 1000],
    erectDays: erect,
    dismantleDays: [erect[0] * RULES.dismantleShare, erect[1] * RULES.dismantleShare],
    inspections: weeks,
    system,
    risks,
  };
}

const en = {
  meta: { title: "Instant Scope: scaffold estimate in minutes", lead: "Describe your structure and get an indicative scaffold scope: system, bays, lifts, tonnage, crew-days and inspections. An RGS engineer then checks it and confirms the next steps." },
  badge: "New",
  title: "Instant Scope",
  lead: "Describe the structure. Get an indicative scaffold scope in seconds, then send it to an RGS engineer to check.",
  steps: ["Describe the structure", "See the indicative scope", "An engineer checks it"],
  form: {
    structure: "What needs access?",
    structures: { facade: "Building facade", tank: "Storage tank", rack: "Pipe rack", birdcage: "Interior birdcage" } as Record<Structure, string>,
    length: { facade: "Facade length (m)", tank: "Tank diameter (m)", rack: "Rack length (m)", birdcage: "Length (m)" } as Record<Structure, string>,
    width: "Width (m)",
    height: { facade: "Working height (m)", tank: "Tank height (m)", rack: "Working height (m)", birdcage: "Working height (m)" } as Record<Structure, string>,
    sides: "Sides of the building",
    weeks: "Time on hire (weeks)",
    site: "Site",
    sites: { build: "Construction site", live: "Live plant", offshore: "Offshore or marine" } as Record<SiteKind, string>,
  },
  result: {
    title: "Your indicative scope",
    face: "scaffold face",
    deck: "deck area",
    volume: "scaffold volume",
    baysLifts: "bays × lifts",
    tonnes: "components, tonnes",
    erect: "crew-days to erect",
    dismantle: "crew-days to dismantle",
    standards: "standards, approx.",
    inspections: "weekly inspections",
    systemTitle: "Proposed approach",
    systems: {
      system: "System scaffold with a stair tower and debris netting, tied back to the structure.",
      tube: "Tube & fitting to work around the pipes and supports, with system scaffold access towers.",
      mast: "Mast climbing work platforms for the facade, with system scaffold at the base and roof edge.",
      birdcage: "Birdcage scaffold with a full working deck, braced in both directions.",
      radial: "System scaffold in a radial layout around the shell, with a loading bay at the stair.",
    } as Record<ScopeResult["system"], string>,
    risksTitle: "Watch-outs our engineer will check",
    risks: {
      permits: "Hot work permits, gas testing and plant access rules on every shift",
      offshore: "Boat or crane transfers, weather windows and corrosion-resistant components",
      public: "Protecting the public and planning delivery slots",
      wind: "Wind loading at height: the tie and bracing pattern must be designed",
      ground: "Ground bearing under the base plates",
      ties: "Tie positions and anchor tests on the structure",
      loading: "Loading bays for materials, and the load class of each lift",
    } as Record<ScopeResult["risks"][number], string>,
    indicative: "Indicative only. Based on general planning assumptions (2.5 m bays, 2 m lifts, 15–25 kg per m², 35–50 m² per crew-day), not a design or a price. An RGS engineer confirms every scope before we quote.",
  },
  send: {
    title: "Send this scope to an RGS engineer",
    lead: "Add your details and any drawings. Our estimating team will acknowledge your enquiry within one working day and confirm the next steps for your quotation.",
    name: "Your name",
    company: "Company",
    phone: "Phone or WhatsApp",
    email: "Email",
    project: "Project or site name",
    location: "Location",
    notes: "Anything else we should know",
    submit: "Send to an engineer",
    sending: "Sending…",
    error: "That didn't go through. Please try again, or WhatsApp us on +966 50 724 9944.",
    invalid: "Please check the fields marked in red.",
    doneTitle: "Your scope is with our engineers",
    doneRef: "Your reference",
    doneTrack: "Track this request",
    doneNoTrack: "Keep this reference for when we call.",
    another: "Start another scope",
  },
  ai: {
    title: "Let AI read your drawing",
    lead: "Upload a drawing or site photo below, then press Read. AI suggests the structure and sizes; check them before you send.",
    button: "Read my drawing",
    reading: "Reading…",
    found: "Filled in from your drawing. Please check the numbers.",
    none: "We couldn't read sizes from that file. Enter them by hand.",
  },
  teaser: { title: "Get a scaffold scope before your next meeting", lead: "Describe the structure and Instant Scope gives an indicative scope in seconds. An RGS engineer checks it and confirms the next steps.", cta: "Try Instant Scope" },
  track: {
    title: "Track your request",
    stagesTitle: "What each stage means",
    help: "Lost your reference? It's in the confirmation we showed you and sent you. Or call 9200 16 980 or message us on WhatsApp with your name and phone number.",
    whatsapp: "Message us on WhatsApp",
    lead: "Enter the reference from your confirmation and the last four digits of the phone number you gave us.",
    ref: "Reference",
    phone4: "Last 4 digits of your phone",
    submit: "Check status",
    notFound: "We couldn't find that reference with those digits. Check both, or call 9200 16 980.",
    disabled: "Tracking isn't available right now. Call 9200 16 980 with your reference.",
    received: "Received",
    statuses: { received: "Received", reviewing: "With our engineers", quoted: "Quotation sent", won: "Confirmed", closed: "Closed" } as Record<string, string>,
    explain: {
      received: "We have your request. Our estimating team will acknowledge it within one working day.",
      reviewing: "An engineer is reviewing your request and may call you about the details.",
      quoted: "We have sent your quotation. Reply to it or call us with any questions.",
      won: "Your job is confirmed. Your project contact will plan the next steps with you.",
      closed: "This request is closed. Contact us if you need anything else.",
    } as Record<string, string>,
  },
};

const ar: typeof en = {
  meta: { title: "النطاق الفوري: تقدير السقالات خلال دقائق", lead: "صِف المنشأة واحصل على نطاق سقالات تقديري: النظام والفتحات والطوابق والأطنان وأيام العمل والفحوصات. ثم يراجعه مهندس من RGS ويؤكد الخطوات التالية." },
  badge: "جديد",
  title: "النطاق الفوري",
  lead: "صِف المنشأة واحصل على نطاق سقالات تقديري خلال ثوانٍ، ثم أرسله إلى مهندس من RGS لمراجعته.",
  steps: ["صِف المنشأة", "اطّلع على النطاق التقديري", "يراجعه مهندس"],
  form: {
    structure: "ما الذي يحتاج إلى وصول؟",
    structures: { facade: "واجهة مبنى", tank: "خزان تخزين", rack: "حامل أنابيب", birdcage: "سقالة داخلية (قفص)" },
    length: { facade: "طول الواجهة (م)", tank: "قطر الخزان (م)", rack: "طول الحامل (م)", birdcage: "الطول (م)" },
    width: "العرض (م)",
    height: { facade: "ارتفاع العمل (م)", tank: "ارتفاع الخزان (م)", rack: "ارتفاع العمل (م)", birdcage: "ارتفاع العمل (م)" },
    sides: "عدد جوانب المبنى",
    weeks: "مدة الإيجار (أسابيع)",
    site: "الموقع",
    sites: { build: "موقع إنشاء", live: "مصنع قيد التشغيل", offshore: "بحري" },
  },
  result: {
    title: "نطاقك التقديري",
    face: "مساحة واجهة السقالة",
    deck: "مساحة منصة العمل",
    volume: "حجم السقالة",
    baysLifts: "فتحات × طوابق",
    tonnes: "مكونات بالطن",
    erect: "أيام عمل الطاقم للتركيب",
    dismantle: "أيام عمل الطاقم للفك",
    standards: "قوائم رأسية تقريباً",
    inspections: "فحوصات أسبوعية",
    systemTitle: "الأسلوب المقترح",
    systems: {
      system: "سقالة نظامية مع برج سلالم وشبك حماية، مثبتة إلى المنشأة.",
      tube: "أنابيب ووصلات للالتفاف حول الأنابيب والدعامات، مع أبراج وصول نظامية.",
      mast: "منصات عمل متسلقة للواجهة، مع سقالة نظامية عند القاعدة وحافة السطح.",
      birdcage: "سقالة قفص بمنصة عمل كاملة ومدعمة في الاتجاهين.",
      radial: "سقالة نظامية بتوزيع دائري حول جدار الخزان، مع منطقة تحميل عند السلم.",
    },
    risksTitle: "نقاط سيراجعها مهندسنا",
    risks: {
      permits: "تصاريح العمل الساخن وفحص الغاز وقواعد دخول المصنع في كل وردية",
      offshore: "النقل بالقوارب أو الرافعات ونوافذ الطقس ومكونات مقاومة للتآكل",
      public: "حماية المارة وتنظيم مواعيد التوريد",
      wind: "أحمال الرياح على الارتفاع: يجب تصميم نمط التثبيت والتدعيم",
      ground: "قدرة تحمل الأرض تحت ألواح القاعدة",
      ties: "مواقع التثبيت واختبار المثبتات على المنشأة",
      loading: "مناطق تحميل المواد وفئة الحمل لكل طابق",
    },
    indicative: "تقديري فقط. مبني على افتراضات تخطيط عامة (فتحات 2.5 م وطوابق 2 م و15–25 كغ للمتر المربع و35–50 م² لكل يوم عمل طاقم)، وليس تصميماً أو سعراً. يراجع مهندس من RGS كل نطاق قبل تقديم عرض السعر.",
  },
  send: {
    title: "أرسل هذا النطاق إلى مهندس من RGS",
    lead: "أضف بياناتك وأي رسومات. سيؤكد فريق التسعير استلام طلبك خلال يوم عمل واحد ويوضح لك الخطوات التالية لعرض السعر.",
    name: "الاسم",
    company: "الشركة",
    phone: "الهاتف أو واتساب",
    email: "البريد الإلكتروني",
    project: "اسم المشروع أو الموقع",
    location: "الموقع الجغرافي",
    notes: "أي معلومات أخرى",
    submit: "أرسل إلى مهندس",
    sending: "جارٍ الإرسال…",
    error: "لم يتم الإرسال. حاول مرة أخرى أو راسلنا على واتساب ‎+966 50 724 9944.",
    invalid: "يرجى مراجعة الحقول المعلّمة باللون الأحمر.",
    doneTitle: "نطاقك لدى مهندسينا",
    doneRef: "رقمك المرجعي",
    doneTrack: "تابع هذا الطلب",
    doneNoTrack: "احتفظ بهذا الرقم المرجعي عند اتصالنا بك.",
    another: "ابدأ نطاقاً جديداً",
  },
  ai: {
    title: "دع الذكاء الاصطناعي يقرأ رسمتك",
    lead: "ارفع رسمة أو صورة للموقع أدناه، ثم اضغط اقرأ. يقترح الذكاء الاصطناعي نوع المنشأة والمقاسات؛ راجعها قبل الإرسال.",
    button: "اقرأ رسمتي",
    reading: "جارٍ القراءة…",
    found: "تمت التعبئة من رسمتك. يرجى مراجعة الأرقام.",
    none: "لم نتمكن من قراءة المقاسات من هذا الملف. أدخلها يدوياً.",
  },
  teaser: { title: "احصل على نطاق السقالات قبل اجتماعك القادم", lead: "صِف المنشأة ويعطيك النطاق الفوري تقديراً خلال ثوانٍ. ثم يراجعه مهندس من RGS ويؤكد الخطوات التالية.", cta: "جرّب النطاق الفوري" },
  track: {
    title: "تابع طلبك",
    stagesTitle: "ماذا تعني كل مرحلة",
    help: "فقدت رقمك المرجعي؟ تجده في رسالة التأكيد التي عرضناها وأرسلناها لك. أو اتصل على 920016980 أو راسلنا عبر واتساب باسمك ورقم هاتفك.",
    whatsapp: "راسلنا عبر واتساب",
    lead: "أدخل الرقم المرجعي من رسالة التأكيد وآخر أربعة أرقام من رقم الهاتف الذي أعطيتنا إياه.",
    ref: "الرقم المرجعي",
    phone4: "آخر 4 أرقام من هاتفك",
    submit: "تحقق من الحالة",
    notFound: "لم نجد هذا الرقم المرجعي مع هذه الأرقام. تحقق منهما أو اتصل على 920016980.",
    disabled: "المتابعة غير متاحة حالياً. اتصل على 920016980 مع رقمك المرجعي.",
    received: "تاريخ الاستلام",
    statuses: { received: "تم الاستلام", reviewing: "لدى مهندسينا", quoted: "تم إرسال عرض السعر", won: "تم التأكيد", closed: "مغلق" },
    explain: {
      received: "استلمنا طلبك. سيؤكد فريق التسعير استلامه خلال يوم عمل واحد.",
      reviewing: "يراجع أحد المهندسين طلبك وقد يتصل بك بشأن التفاصيل.",
      quoted: "أرسلنا عرض السعر. رد عليه أو اتصل بنا لأي استفسار.",
      won: "تم تأكيد عملك. سيخطط معك مسؤول المشروع للخطوات التالية.",
      closed: "هذا الطلب مغلق. تواصل معنا إذا احتجت أي شيء آخر.",
    },
  },
};

export type ScopeDict = typeof en;
export const getScope = (l: "en" | "ar"): ScopeDict => (l === "ar" ? ar : en);
