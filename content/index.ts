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

export const unsplash = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?w=${w}&q=70&auto=format&fit=crop`;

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
  ["scaffolding", "cradles"],
  ["scaffolding", "cradles"],
  ["scaffolding", "shoring"],
];
