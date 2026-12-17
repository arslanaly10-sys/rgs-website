import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { AboutPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).aboutPage;
  return pageMeta(lang, "/about", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.aboutPage.title}
        lead={p.aboutPage.lead}
        image="photo-1531834685032-c34bf0d84c77"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/about`, label: t.nav.about }]}
      />
      <AboutPage t={t} p={p} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
