import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { ContactPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).contactPage;
  return pageMeta(lang, "/contact", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.contactPage.title}
        lead={p.contactPage.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/contact`, label: t.nav.contact }]}
      />
      <ContactPage t={t} p={p} locale={locale} />
    </>
  );
}
