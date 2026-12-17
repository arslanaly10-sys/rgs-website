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
