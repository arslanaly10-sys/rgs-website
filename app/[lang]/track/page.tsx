import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getScope } from "@/content/scope";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { TrackForm } from "@/components/Scope";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getScope(lang).track;
  return { ...pageMeta(lang, "/track", x.title, x.lead), robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const x = getScope(locale).track;
  return (
    <>
      <PageHero title={x.title} lead={x.lead} crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/track`, label: x.title }]} />
      <TrackForm locale={locale} />
    </>
  );
}
