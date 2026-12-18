import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getP2 } from "@/content/p2";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { ShutdownBody } from "@/components/P2";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getP2(lang).shutdown;
  return pageMeta(lang, "/shutdowns", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const x = getP2(locale).shutdown;
  return (
    <>
      <PageHero title={x.title} lead={x.lead} image="/images/tank-scaffold.webp" crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/shutdowns`, label: x.title }]} />
      <ShutdownBody locale={locale} />
    </>
  );
}
