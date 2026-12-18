import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/content";
import { getMedia, mediaEn } from "@/content/media";
import { load, pageMeta } from "@/lib";
import { SITE_URL } from "@/lib/site";
import { CtaBand, PageHero } from "@/components/Page";
import { ArticleBody } from "@/components/pages/MediaCentre";

type Params = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((lang) => mediaEn.blog.items.map((x) => ({ lang, slug: x.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const a = getMedia(lang).blog.items.find((x) => x.slug === slug);
  if (!a) return {};
  const meta = pageMeta(lang, `/blog/${slug}`, a.title, a.summary);
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: a.iso, images: [a.image] },
    twitter: { card: "summary_large_image", images: [a.image] },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const { locale, t, p } = await load(params);
  const m = getMedia(locale);
  const list = m.blog;
  const a = list.items.find((x) => x.slug === slug);
  if (!a) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.summary,
    datePublished: a.iso,
    image: `${SITE_URL}${a.image}`,
    inLanguage: locale,
    mainEntityOfPage: `${SITE_URL}/${locale}/blog/${a.slug}`,
    publisher: { "@id": `${SITE_URL}/#org` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        title={a.title}
        lead={a.summary}
        image={a.image}
        crumbs={[
          { href: `/${locale}`, label: p.common.home },
          { href: `/${locale}/media`, label: t.nav.media },
          { href: `/${locale}/blog`, label: list.title },
          { href: `/${locale}/blog/${a.slug}`, label: a.title },
        ]}
      />
      <article className="bg-black px-5 pb-16 sm:px-8 lg:pb-20">
        <div className="mx-auto max-w-[760px]">
          <p className="mb-10 border-b border-steel-700 pb-6 text-sm text-galv">
            <time dateTime={a.iso}>{a.date}</time> · {`${a.category} · ${a.readTime}`}
          </p>
          <ArticleBody blocks={a.body} />
          <div className="mt-14 flex flex-col gap-6 rounded-md bg-amber p-8 text-black sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-lg font-semibold">{list.cta}</p>
            <Link href={`/${locale}/contact`} className="inline-flex h-14 shrink-0 items-center justify-center rounded-full bg-black px-8 font-semibold text-bone hover:bg-steel-900">
              {list.ctaButton}
            </Link>
          </div>
          <Link href={`/${locale}/blog`} className="group mt-16 inline-flex min-h-11 items-center gap-2 text-galv hover:text-amber">
            <span aria-hidden className="rtl:rotate-180">←</span> {list.back}
          </Link>
        </div>
      </article>
      <CtaBand p={p} locale={locale} />
    </>
  );
}
