import type { Metadata } from "next";
import { isLocale } from "@/content";
import { getMedia } from "@/content/media";
import { load, pageMeta } from "@/lib";
import { CtaBand, PageHero } from "@/components/Page";
import { GalleryPage } from "@/components/pages/MediaCentre";
import type { Dict } from "@/content";

/* RGS's own project photos (local files only, no stock) to follow the gallery */
function projectPhotos(t: Dict) {
  const seen = new Set<string>();
  return [...t.projects.items, ...t.services.items]
    .filter((x) => x.image.startsWith("/images/") && !x.image.includes("/render-") && !seen.has(x.image) && (seen.add(x.image), true))
    .map((x) => ({ src: x.image, caption: x.name }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = getMedia(lang).gallery;
  return pageMeta(lang, "/gallery", m.title, m.lead);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { locale, t, p } = await load(params);
  const m = getMedia(locale);
  return (
    <>
      <PageHero
        title={m.gallery.title}
        lead={m.gallery.lead}
        crumbs={[{ href: `/${locale}`, label: p.common.home }, { href: `/${locale}/media`, label: t.nav.media }, { href: `/${locale}/gallery`, label: m.gallery.title }]}
      />
      <GalleryPage locale={locale} p={p} projectPhotos={projectPhotos(t)} />
      <CtaBand p={p} locale={locale} />
    </>
  );
}
