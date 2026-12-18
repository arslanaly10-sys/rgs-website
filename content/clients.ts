/*
  Client logos for the "Trusted on sites" strip, from the client's logo pack (Dec 2026).
  The IPAF training body and the Penetron and Bitumat material brands are kept apart from clients,
  following the pack's own review notes, in a separate Partners strip (PARTNER_GROUPS below).
  Software vendors (Microsoft, Autodesk) are left out: every company uses them, so they add no proof.
  `dark: true` marks logos drawn in white, which need a dark tile. `label: true` prints the company name beside a mark that does not spell it out. `tall: true` lets near-square marks use more of the tile height.
  Files in the pack's "For review" folder still need RGS to confirm the relationship and current artwork.
*/
export type ClientLogo = { name: string; ar: string; src: string; dark?: boolean; review?: boolean; tall?: boolean; label?: boolean };

export const CLIENT_LOGOS: ClientLogo[] = [
  { name: "Saudi Aramco", ar: "أرامكو السعودية", src: "/clients/aramco.webp" },
  { name: "Sadara Chemical Company", ar: "صدارة للكيميائيات", src: "/clients/sadara.svg", dark: true },
  { name: "SABIC", ar: "سابك", src: "/clients/sabic.webp", review: true },
  { name: "YASREF", ar: "ياسرف", src: "/clients/yasref.webp" },
  { name: "Qiddiya", ar: "القدية", src: "/clients/qiddiya.webp", review: true },
  { name: "Consolidated Contractors Company", ar: "شركة اتحاد المقاولين", src: "/clients/ccc-mark.svg", label: true },
  { name: "El Seif Engineering Contracting", ar: "السيف مهندسون مقاولون", src: "/clients/el-seif.webp" },
  { name: "Almana", ar: "المانع", src: "/clients/almana.svg", dark: true },
  { name: "SRACO", ar: "سراكو", src: "/clients/sraco.webp", dark: true },
  { name: "Saipem", ar: "سايبم", src: "/clients/saipem.webp", review: true },
  { name: "Hyundai E&C", ar: "هيونداي للهندسة والإنشاءات", src: "/clients/hyundai-ec.webp", review: true },
  { name: "Sinopec", ar: "سينوبك", src: "/clients/sinopec.webp", review: true },
  { name: "SEPCO", ar: "سيبكو", src: "/clients/sepco.webp", review: true },
  { name: "COOEC", ar: "كووك", src: "/clients/cooec.webp" },
  { name: "ENPPI", ar: "إنبي", src: "/clients/enppi.webp" },
  { name: "Petrojet", ar: "بتروجت", src: "/clients/petrojet.webp" },
  { name: "ANABEEB", ar: "أنابيب", src: "/clients/anabeeb.webp" },
  { name: "BCC", ar: "BCC", src: "/clients/bcc.webp", dark: true },
  { name: "Star", ar: "ستار", src: "/clients/star.svg" },
  { name: "Eastern Cement", ar: "أسمنت الشرقية", src: "/clients/eastern-cement.webp", review: true },
];

/* Partners and suppliers, grouped by what they give RGS. Shown under the client strip. */
export type PartnerGroup = { label: string; ar: string; logos: ClientLogo[] };

export const PARTNER_GROUPS: PartnerGroup[] = [
  {
    label: "Waterproofing materials",
    ar: "مواد العزل المائي",
    logos: [
      { name: "Penetron", ar: "بينترون", src: "/clients/penetron.webp" },
      { name: "Bitumat", ar: "بيتومات", src: "/clients/bitumat.webp" },
    ],
  },
  {
    label: "Training and certification",
    ar: "التدريب والاعتماد",
    logos: [{ name: "IPAF", ar: "IPAF", src: "/clients/ipaf.webp", review: true }],
  },
  {
    label: "Other partners",
    ar: "شركاء آخرون",
    logos: [{ name: "B4b", ar: "B4b", src: "/clients/b4b.svg", tall: true }],
  },
];
