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
    // Repeat the share image: a page's own openGraph object replaces the layout's.
    openGraph: { title, description, images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" as const, images: [`/${locale}/opengraph-image`] },
  };
}
