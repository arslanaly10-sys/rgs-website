import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getMedia } from "@/content/media";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { NewsPage } from "@/components/pages/MediaCentre";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = getMedia(lang).news;
  return pageMeta(lang, "/news", m.title, m.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const m = getMedia(locale);
  return (
    <>
      <PageHero
        title={m.news.title}
        lead={m.news.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/media`, label: t.nav.media }, { href: `/${locale}/news`, label: m.news.title }]}
      />
      <NewsPage locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
