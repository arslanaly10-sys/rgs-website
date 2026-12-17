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
  return locales.flatMap((lang) => mediaEn.news.items.map((x) => ({ lang, slug: x.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const a = getMedia(lang).news.items.find((x) => x.slug === slug);
  if (!a) return {};
  const meta = pageMeta(lang, `/news/${slug}`, a.title, a.summary);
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
  const list = m.news;
  const a = list.items.find((x) => x.slug === slug);
  if (!a) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.summary,
    datePublished: a.iso,
    image: `${SITE_URL}${a.image}`,
    inLanguage: locale,
    mainEntityOfPage: `${SITE_URL}/${locale}/news/${a.slug}`,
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
          { href: `/${locale}/news`, label: list.title },
          { href: `/${locale}/news/${a.slug}`, label: a.title },
        ]}
      />
      <article className="bg-black px-5 pb-28 sm:px-8 lg:pb-36">
        <div className="mx-auto max-w-[760px]">
          <p className="mb-10 border-b border-steel-700 pb-6 text-sm text-galv">
            <time dateTime={a.iso}>{a.date}</time> · {a.source}
          </p>
          <ArticleBody blocks={a.body} />
          {"url" in a && a.url && (
            <p className="mt-12 rounded-md border border-steel-700 p-6 text-bone/80">
              {list.source}: {a.source} ·{" "}
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-amber underline underline-offset-4 hover:text-bone">
                {list.original}
              </a>
            </p>
          )}
          {!("url" in a && a.url) && (
            <p className="mt-12 text-sm text-galv">
              {list.source}: {a.source}
            </p>
          )}
          <Link href={`/${locale}/news`} className="group mt-16 inline-flex min-h-11 items-center gap-2 text-galv hover:text-amber">
            <span aria-hidden className="rtl:rotate-180">←</span> {list.back}
          </Link>
        </div>
      </article>
      <CtaBand p={p} locale={locale} />
    </>
  );
}
