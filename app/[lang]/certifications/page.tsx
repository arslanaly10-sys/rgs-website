import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getP1 } from "@/content/p1";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { CertificationsPage } from "@/components/P1";
import { Prequal } from "@/components/Prequal";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getP1(lang).certifications;
  return pageMeta(lang, "/certifications", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const x = getP1(locale).certifications;
  return (
    <>
      <PageHero
        title={x.title}
        lead={x.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/safety`, label: t.nav.safety }, { href: `/${locale}/certifications`, label: x.title }]}
      />
      <CertificationsPage locale={locale} />
      <Prequal locale={locale} tone="panel" />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
