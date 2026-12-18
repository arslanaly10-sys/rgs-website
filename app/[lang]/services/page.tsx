import type { Metadata } from "next";
import { load, pageMeta } from "@/lib";
import { getPages, isLocale } from "@/content";
import { ServicesClosing, ServicesIndex } from "@/components/pages/ServicesPages";
import { PageHero } from "@/components/Page";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang);
  return pageMeta(lang, "/services", p.servicesIndex.title, p.servicesIndex.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.servicesIndex.title}
        lead={p.servicesIndex.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/services`, label: t.nav.services }]}
      />
      <ServicesIndex t={t} p={p} locale={locale} />
      <ServicesClosing p={p} locale={locale} />
    </>
  );
}
