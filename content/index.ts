import { en, type Dict } from "./en";
import { ar } from "./ar";

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export function getDict(locale: Locale): Dict {
  return locale === "ar" ? ar : en;
}

/* Local RGS photos start with "/", anything else is an Unsplash photo id */
/* Local photos wider than 960px also ship a 960px copy in /images/w960/, used wherever the
   requested width is 1200px or less (cards, tiles, menu previews), so phones download less. */
const W960 = new Set(["service-scaffolding", "service-waterproofing", "service-insulation", "service-mast-climbers", "service-hoists", "service-shoring", "service-cradles", "service-v-deck", "al-bargash-facade", "cinema-sphere-max-3d", "safaniyah-offshore-platform", "marine-vessel-scaffold", "offshore-night", "riyadh-skyline", "suspended-deck-marine", "tank-scaffold", "tank-yard"]);
export const unsplash = (id: string, w = 1200) => {
  if (!id.startsWith("/")) return `https://images.unsplash.com/${id}?w=${w}&q=70&auto=format&fit=crop`;
  const m = /^\/images\/([a-z0-9-]+)\.webp$/.exec(id);
  return m && w <= 1200 && W960.has(m[1]) ? `/images/w960/${m[1]}.webp` : id;
};
export const isRender = (src: string) => src.includes("/render-");

export const WHATSAPP = "966507249944";
export const PHONE = "920016980";

export type { Dict };

import { pagesEn, type PagesDict } from "./pages.en";
import { pagesAr } from "./pages.ar";
export type { PagesDict };
export function getPages(locale: Locale): PagesDict {
  return locale === "ar" ? pagesAr : pagesEn;
}

/* Which services each homepage project used, by project index */
export const projectServices: string[][] = [
  ["scaffolding", "rental"],
  ["scaffolding", "insulation"],
  ["mast-climbers", "hoists"],
  ["scaffolding", "v-deck"],
  ["scaffolding", "v-deck"],
  ["scaffolding", "shoring"],
];

import { casesEn } from "./cases.en";
import { casesAr } from "./cases.ar";
export type { CaseStudy, CasesDict } from "./cases.en";
export const projectSlugs = casesEn.items.map((c) => c.slug);
export const getCases = (l: Locale) => (l === "ar" ? casesAr : casesEn);

/* AI-generated illustrations. They show the type of work, never a specific RGS project,
   employee or installation, so every one carries an "Illustrative image" tag on the page. */
const ILLUSTRATIVE = /\/(service-[a-z-]+|brochure-[a-z-]+|al-bargash-facade|cinema-sphere-max-3d|safaniyah-offshore-platform|marine-vessel-scaffold|tank-scaffold|tank-yard|suspended-deck-marine|offshore-night)\.webp$/;
export const isIllustrative = (src: string) => ILLUSTRATIVE.test(src);
