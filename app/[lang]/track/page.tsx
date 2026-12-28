import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getScope } from "@/content/scope";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { WHATSAPP } from "@/content";
import { TrackForm } from "@/components/Scope";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const x = getScope(lang).track;
  return { ...pageMeta(lang, "/track", x.title, x.lead), robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const x = getScope(locale).track;
  return (
    <>
      <PageHero title={x.title} lead={x.lead} crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/track`, label: x.title }]} />
      <TrackForm locale={locale} />
      <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby="stages-title">
        <div className="mx-auto max-w-[1440px] border-t border-steel-700 pt-12">
          <h2 id="stages-title" className="t-h3">
            {x.stagesTitle}
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(["received", "reviewing", "quoted", "won"] as const).map((k, i) => (
              <li key={k} className="rounded-lg border border-steel-700 bg-steel-900 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber font-display font-bold text-black">{i + 1}</span>
                <h3 className="mt-4 font-semibold text-bone">{x.statuses[k]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-galv">{x.explain[k]}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-4 rounded-lg bg-steel-900 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-bone/80">{x.help}</p>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-steel-600 px-5 font-semibold text-bone transition-colors hover:border-amber">
              {x.whatsapp}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
