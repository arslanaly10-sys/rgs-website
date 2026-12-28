/* Text for the standalone Scaffold Calculator (calculator/<lang>), which can sit beside or inside rgsksa.com. */
export const CALC = {
  en: {
    title: "RGS Site Calculator",
    metaTitle: "Site Calculator: scaffolding, insulation and waterproofing | RGS",
    lead: "Work out an indicative scope in a few steps, with a 3D view, quantities and a component list. Then talk to an RGS engineer, send it with your drawings or book a site visit.",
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
    title: "حاسبة المواقع من RGS",
    metaTitle: "حاسبة المواقع: السقالات والعزل والعزل المائي | RGS",
    lead: "احسب نطاقًا تقديريًا في خطوات قليلة، مع عرض ثلاثي الأبعاد وكميات وقائمة مكونات. ثم تحدث مع مهندس RGS أو أرسله مع مخططاتك أو احجز زيارة موقع.",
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
