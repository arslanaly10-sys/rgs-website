/**
 * "RGS AI Scaffolding" positioning: the homepage story section and the hero eyebrow.
 * Every step describes something the website does today (Instant Scope, engineer review,
 * request tracking). Planned products from the 2030 proposal stay out until they ship.
 */

const en = {
  eyebrow: "RGS AI Scaffolding",
  title: "Engineered by people. Accelerated by AI.",
  lead: "From the first sketch to the green tag, software takes the waiting out of scaffolding, and qualified people make every decision that matters.",
  steps: [
    { name: "Describe the job", body: "Tell Instant Scope what needs access: a facade, a tank, a pipe rack or an interior." },
    { name: "Get a scope in seconds", body: "Instant Scope works out the system, bays, lifts, tonnage and crew-days while you watch." },
    { name: "An engineer checks it", body: "An RGS engineer reviews every scope. We acknowledge your enquiry within one working day." },
    { name: "Track it online", body: "Follow your request with its reference, from received to confirmed, without chasing anyone." },
  ],
  scene: {
    drawing: "Your drawing",
    scanning: "Reading sizes",
    scope: "Indicative scope",
    face: "m² face",
    bays: "bays × lifts",
    tonnes: "t components",
    checked: "Checked by an RGS engineer",
    tag: "Safe to use",
    track: ["Received", "With our engineers", "Quotation sent"],
    example: "Example: a 60 m × 24 m facade",
  },
  cta: "Try Instant Scope",
  secondary: "Track a request",
};

const ar: typeof en = {
  eyebrow: "RGS للسقالات بالذكاء الاصطناعي",
  title: "يصممها البشر. ويسرّعها الذكاء الاصطناعي.",
  lead: "من أول رسمة إلى بطاقة السلامة الخضراء، تختصر التقنية الانتظار في أعمال السقالات، ويتخذ المختصون كل قرار مهم.",
  steps: [
    { name: "صِف العمل", body: "أخبر النطاق الفوري بما يحتاج إلى وصول: واجهة أو خزان أو حامل أنابيب أو مساحة داخلية." },
    { name: "احصل على النطاق خلال ثوانٍ", body: "يحسب النطاق الفوري النظام والفتحات والطوابق والأطنان وأيام العمل أمامك." },
    { name: "يراجعه مهندس", body: "يراجع مهندس من RGS كل نطاق. ونؤكد استلام طلبك خلال يوم عمل واحد." },
    { name: "تابعه عبر الإنترنت", body: "تابع طلبك برقمه المرجعي من الاستلام حتى التأكيد، دون الحاجة إلى المتابعة الهاتفية." },
  ],
  scene: {
    drawing: "رسمتك",
    scanning: "قراءة المقاسات",
    scope: "النطاق التقديري",
    face: "م² واجهة",
    bays: "فتحات × طوابق",
    tonnes: "طن مكونات",
    checked: "راجعه مهندس من RGS",
    tag: "آمنة للاستخدام",
    track: ["تم الاستلام", "لدى مهندسينا", "تم إرسال عرض السعر"],
    example: "مثال: واجهة 60 م × 24 م",
  },
  cta: "جرّب النطاق الفوري",
  secondary: "تابع طلبك",
};

export type AiDict = typeof en;
export const getAi = (l: "en" | "ar"): AiDict => (l === "ar" ? ar : en);
