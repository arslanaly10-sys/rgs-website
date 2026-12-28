import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getScope } from "@/content/scope";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { InstantScope } from "@/components/Scope";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getScope(lang).meta;
  return pageMeta(lang, "/instant-scope", x.title, x.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const x = getScope(locale);
  return (
    <>
      <PageHero title={x.title} lead={x.lead} crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/instant-scope`, label: x.title }]} />
      <InstantScope locale={locale} ai={Boolean(process.env.ANTHROPIC_API_KEY && process.env.BLOB_READ_WRITE_TOKEN)} />
    </>
  );
}
