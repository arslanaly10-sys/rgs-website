import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getMedia } from "@/content/media";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { VideosPage } from "@/components/pages/MediaCentre";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = getMedia(lang).videos;
  return pageMeta(lang, "/videos", m.title, m.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const m = getMedia(locale);
  return (
    <>
      <PageHero
        title={m.videos.title}
        lead={m.videos.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/media`, label: t.nav.media }, { href: `/${locale}/videos`, label: m.videos.title }]}
      />
      <VideosPage locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
