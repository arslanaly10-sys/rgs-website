import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getMedia } from "@/content/media";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { BlogPage } from "@/components/pages/MediaCentre";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = getMedia(lang).blog;
  return pageMeta(lang, "/blog", m.title, m.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const m = getMedia(locale);
  return (
    <>
      <PageHero
        title={m.blog.title}
        lead={m.blog.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/media`, label: t.nav.media }, { href: `/${locale}/blog`, label: m.blog.title }]}
      />
      <BlogPage locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
