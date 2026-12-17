import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { CareersPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).careersPage;
  return pageMeta(lang, "/careers", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.careersPage.title}
        lead={p.careersPage.lead}
        image="photo-1621905251189-08b45d6a269e"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/careers`, label: t.nav.careers }]}
      />
      <CareersPage t={t} p={p} locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
