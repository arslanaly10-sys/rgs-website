import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { en } from "@/content/en";
import { getDict, isLocale, locales } from "@/content";
import { load, pageMeta } from "@/lib";
import { ServiceDetail } from "@/components/pages/ServicesPages";
import { CtaBand, PageHero } from "@/components/Page";

type Params = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((lang) => en.services.items.map((s) => ({ lang, slug: s.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const s = getDict(lang).services.items.find((x) => x.slug === slug);
  if (!s) return {};
  return pageMeta(lang, `/services/${slug}`, s.name, `${s.line} ${s.detail}`);
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const { locale, t, p } = await load(params);
  const s = t.services.items.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <>
      <PageHero
        title={s.name}
        lead={s.line}
        image={s.image}
        crumbs={[
          { href: `/${locale}`, label: p.common.home },
          { href: `/${locale}/services`, label: t.nav.services },
          { href: `/${locale}/services/${slug}`, label: s.name },
        ]}
      />
      <ServiceDetail t={t} p={p} locale={locale} slug={slug} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
