import { notFound } from "next/navigation";
import { getDict, getPages, isLocale, type Locale } from "@/content";

/* Resolve the locale and both dictionaries for a page, or 404 */
export async function load(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { locale: lang as Locale, t: getDict(lang), p: getPages(lang) };
}

export function pageMeta(locale: Locale, path: string, title: string, description: string) {
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { en: `/en${path}`, ar: `/ar${path}` },
    },
    openGraph: { title, description },
  };
}
