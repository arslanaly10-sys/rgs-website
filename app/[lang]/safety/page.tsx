import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { HseDocs, HseKpis } from "@/components/Extras";
import { SafetyPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).safetyPage;
  return pageMeta(lang, "/safety", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.safetyPage.title}
        lead={p.safetyPage.lead}
        image="photo-1541888946425-d81bb19240f5"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/safety`, label: t.nav.safety }]}
      />
      <SafetyPage t={t} p={p} locale={locale} />
      <HseKpis locale={locale} />
      <HseDocs locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
