import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/content";
import { getP1 } from "@/content/p1";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { IndustryDetail } from "@/components/P2";

type Params = Promise<{ lang: string; slug: string }>;
const ids = getP1("en").industries.items.map((x) => x.id);

export function generateStaticParams() {
  return locales.flatMap((lang) => ids.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const it = getP1(lang).industries.items.find((x) => x.id === slug);
  if (!it) return {};
  return pageMeta(lang, `/industries/${slug}`, it.name, it.body);
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const { locale, t, p } = await load(params);
  const x = getP1(locale).industries;
  const it = x.items.find((i) => i.id === slug);
  if (!it) notFound();
  return (
    <>
      <PageHero
        title={it.name}
        lead={it.body}
        image={it.image}
        crumbs={[
          { href: `/${locale}`, label: p.common.home },
          { href: `/${locale}/industries`, label: x.title },
          { href: `/${locale}/industries/${slug}`, label: it.name },
        ]}
      />
      <IndustryDetail t={t} locale={locale} id={slug} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
