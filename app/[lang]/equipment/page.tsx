import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getP1 } from "@/content/p1";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { EquipmentPage } from "@/components/P1";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getP1(lang).equipment;
  return pageMeta(lang, "/equipment", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const x = getP1(locale).equipment;
  return (
    <>
      <PageHero
        title={x.title}
        lead={x.lead}
        image="/images/tube-stock.webp"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/equipment`, label: x.title }]}
      />
      <EquipmentPage t={t} locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
