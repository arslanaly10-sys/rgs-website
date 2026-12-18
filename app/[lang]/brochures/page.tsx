import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getMedia } from "@/content/media";
import { load, pageMeta } from "@/lib";
import { DocSlots } from "@/components/P2";
import { CtaBand, PageHero } from "@/components/Page";
import { BrochuresPage } from "@/components/pages/MediaCentre";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = getMedia(lang).brochures;
  return pageMeta(lang, "/brochures", m.title, m.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const m = getMedia(locale);
  return (
    <>
      <PageHero
        title={m.brochures.title}
        lead={m.brochures.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/media`, label: t.nav.media }, { href: `/${locale}/brochures`, label: m.brochures.title }]}
      />
      <BrochuresPage locale={locale} />
      <DocSlots locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
