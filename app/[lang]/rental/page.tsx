import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { RentalPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).rentalPage;
  return pageMeta(lang, "/rental", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.rentalPage.title}
        lead={p.rentalPage.lead}
        image="/images/tube-stock.webp"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/rental`, label: t.nav.rental }]}
      />
      <RentalPage p={p} locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
