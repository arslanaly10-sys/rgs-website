import type { Metadata } from "next";
import { getPages, isLocale } from "@/content";
import { load, pageMeta } from "@/lib";
import { CoverageMap } from "@/components/P2";
import { CtaBand, PageHero } from "@/components/Page";
import { ProjectsPage } from "@/components/pages/More";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPages(lang).projectsPage;
  return pageMeta(lang, "/projects", p.title, p.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  return (
    <>
      <PageHero
        title={p.projectsPage.title}
        lead={p.projectsPage.lead}
        image="/images/offshore-night.webp"
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/projects`, label: t.nav.projects }]}
      />
      <ProjectsPage t={t} p={p} locale={locale} />
      <CoverageMap t={t} locale={locale} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
