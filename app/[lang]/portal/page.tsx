import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getP2 } from "@/content/p2";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { PortalBody } from "@/components/P2";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getP2(lang).portal;
  return pageMeta(lang, "/portal", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const x = getP2(locale).portal;
  return (
    <>
      <PageHero title={x.title} lead={x.lead} crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/portal`, label: x.title }]} />
      <PortalBody locale={locale} />
    </>
  );
}
