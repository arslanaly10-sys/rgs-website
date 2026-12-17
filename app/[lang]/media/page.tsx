import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { MediaPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).mediaPage;
  return pageMeta(lang, "/media", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.mediaPage.title}
        lead={p.mediaPage.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/media`, label: t.nav.media }]}
      />
      <MediaPage t={t} p={p} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
