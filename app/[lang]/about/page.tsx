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
        image="/images/riyadh-skyline.webp"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/about`, label: t.nav.about }]}
      />
      <AboutPage t={t} p={p} locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
