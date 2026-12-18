import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getP2 } from "@/content/p2";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { VisionBody } from "@/components/P2";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getP2(lang).vision;
  return pageMeta(lang, "/vision-2030", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const x = getP2(locale).vision;
  return (
    <>
      <PageHero title={x.title} lead={x.lead} image="/images/riyadh-skyline.webp" crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/vision-2030`, label: x.title }]} />
      <VisionBody locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
