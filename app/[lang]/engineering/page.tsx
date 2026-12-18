import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getP1 } from "@/content/p1";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { ConsultBand, EngineeringCaps } from "@/components/P1";
import { Process } from "@/components/Sections";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getP1(lang).engineering;
  return pageMeta(lang, "/engineering", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const x = getP1(locale).engineering;
  return (
    <>
      <PageHero
        title={x.title}
        lead={x.lead}
        image="/images/service-shoring.webp"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/engineering`, label: x.title }]}
      />
      <EngineeringCaps locale={locale} />
      <Process t={t} rtl={locale === "ar"} />
      <ConsultBand locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
