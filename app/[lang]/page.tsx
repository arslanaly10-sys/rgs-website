import { notFound } from "next/navigation";
import { Home } from "@/components/Home";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/content";
import { pageMeta } from "@/lib";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return { ...pageMeta(lang, "", t.meta.title, t.meta.description), title: { absolute: t.meta.title } };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <>
      <Home t={t} locale={lang} />
    </>
  );
}
