/* Text for the standalone Scaffold Calculator (calculator/<lang>), which can sit beside or inside rgsksa.com. */
export const CALC = {
  en: {
    title: "Scaffold Calculator",
    metaTitle: "Scaffold Calculator | RGS",
    lead: "Describe the job and get an indicative scaffold scope in seconds: bays, lifts, tonnage and crew-days. Then talk to an RGS engineer or send it with your drawings for a checked quotation.",
    back: "rgsksa.com",
    track: "Track a request",
    call: "Call",
    other: "العربية",
    trackTitle: "Track your request",
    trackLead: "Enter your reference and the last four digits of your phone number.",
    backToCalc: "Back to the calculator",
    footer: "Resa Gulf Scaffolding Co. Ltd., part of Tamimi Holdings. Figures are indicative until an RGS engineer confirms them.",
  },
  ar: {
    title: "حاسبة السقالات",
    metaTitle: "حاسبة السقالات | RGS",
    lead: "صف العمل واحصل على نطاق تقديري للسقالات خلال ثوانٍ: الفتحات والمستويات والأطنان وأيام العمل. ثم تحدث مع مهندس RGS أو أرسله مع مخططاتك للحصول على عرض سعر مُراجَع.",
    back: "rgsksa.com",
    track: "تتبع طلبًا",
    call: "اتصل",
    other: "English",
    trackTitle: "تتبع طلبك",
    trackLead: "أدخل الرقم المرجعي وآخر أربعة أرقام من رقم هاتفك.",
    backToCalc: "العودة إلى الحاسبة",
    footer: "شركة ريسا الخليج للسقالات المحدودة، إحدى شركات التميمي القابضة. الأرقام تقديرية حتى يؤكدها مهندس من RGS.",
  },
} as const;
export type CalcLocale = keyof typeof CALC;
export const isCalcLocale = (v: string): v is CalcLocale => v === "en" || v === "ar";
