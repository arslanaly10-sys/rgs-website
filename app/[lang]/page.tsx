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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: "Resa Gulf Scaffolding Co. Ltd. (RGS)",
    url: "https://www.rgsksa.com",
    telephone: "+966-9200-16-980",
    email: "info@rgsksa.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Khobar Pavilion, 2nd floor, King Faisal Ibn Abdulaziz St., Rawabi",
      addressLocality: "Al Khobar",
      postalCode: "34421",
      addressCountry: "SA",
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Home t={t} locale={lang} />
    </>
  );
}
