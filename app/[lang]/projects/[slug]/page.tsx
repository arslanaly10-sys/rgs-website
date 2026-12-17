import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCases, getDict, isLocale, locales, projectSlugs } from "@/content";
import { load, pageMeta } from "@/lib";
import { CaseStudy } from "@/components/pages/CaseStudy";
import { CtaBand, PageHero } from "@/components/Page";

type Params = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((lang) => projectSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const i = projectSlugs.indexOf(slug);
  if (i < 0) return {};
  const pr = getDict(lang).projects.items[i];
  return {
    ...pageMeta(lang, `/projects/${slug}`, pr.name, pr.body),
    // The project's own photo when it is RGS's, otherwise the branded card
    openGraph: { title: pr.name, description: pr.body, images: [pr.image.startsWith("/") ? pr.image : `/${lang}/opengraph-image`] },
    twitter: { card: "summary_large_image", images: [pr.image.startsWith("/") ? pr.image : `/${lang}/opengraph-image`] },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const { locale, t, p } = await load(params);
  const i = projectSlugs.indexOf(slug);
  if (i < 0) notFound();
  const pr = t.projects.items[i];
  const c = getCases(locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: pr.name,
    about: pr.sector,
    locationCreated: pr.place,
    description: pr.body,
    creator: { "@type": "Organization", name: "Resa Gulf Scaffolding Co. Ltd." },
    inLanguage: locale,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        title={pr.name}
        lead={pr.body}
        image={pr.image}
        crumbs={[
          { href: `/${locale}`, label: p.common.home },
          { href: `/${locale}/projects`, label: t.nav.projects },
          { href: `/${locale}/projects/${slug}`, label: c.labels.caseStudy },
        ]}
      />
      <CaseStudy t={t} p={p} c={c} locale={locale} index={i} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
