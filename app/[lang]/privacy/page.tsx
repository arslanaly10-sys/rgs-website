import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { getLegal } from "@/content/legal";
import { load, pageMeta } from "@/lib";
import { PageHero } from "@/components/Page";
import { CookieSettingsLink } from "@/components/CookieSettingsLink";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const l = getLegal(lang).privacy;
  return pageMeta(lang, "/privacy", l.title, l.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, p } = await load(params);
  const l = getLegal(locale);
  return (
    <>
      <PageHero
        title={l.privacy.title}
        lead={l.privacy.lead}
        crumbs={[{ href: `/${locale}`, label: getPages(locale).common.home }, { href: `/${locale}/privacy`, label: l.privacy.title }]}
      />
      <section className="bg-black px-5 pb-16 pt-4 sm:px-8 lg:pb-20">
        <div className="mx-auto max-w-[760px]">
          <p className="rounded-md border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber-deep">{l.privacy.draft}</p>
          <p className="mt-6 text-sm text-galv">{l.privacy.updated}</p>
          {l.privacy.sections.map((s) => (
            <div key={s.h} className="mt-12">
              <h2 className="t-h3">{s.h}</h2>
              {s.body.map((b) => (
                <p key={b} className="mt-4 leading-relaxed text-bone/80">
                  {b}
                </p>
              ))}
            </div>
          ))}
          <p className="mt-12">
            <CookieSettingsLink label={l.consent.settings} className="inline-flex min-h-11 items-center rounded-full border border-steel-700 px-5 text-sm font-semibold hover:border-amber" />
          </p>
        </div>
      </section>
    </>
  );
}
