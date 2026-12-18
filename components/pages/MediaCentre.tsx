"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { unsplash, type Locale, type PagesDict } from "@/content";
import { getMedia, type Block } from "@/content/media";
import { track } from "@/lib/track";
import { Reveal } from "../Page";
import { Monogram } from "../Logo";
import { Illus } from "../Illus";

const Arrow = () => (
  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">
    →
  </span>
);

/* ---------- Photo viewer shared by the gallery ---------- */
type Photo = { src: string; caption: string };
function Lightbox({ photos, idx, setIdx, labels }: { photos: Photo[]; idx: number | null; setIdx: (i: number | null) => void; labels: PagesDict["mediaPage"] }) {
  const reduce = useReducedMotion();
  const step = useCallback((d: number) => setIdx(idx === null ? null : (idx + d + photos.length) % photos.length), [idx, photos.length, setIdx]);
  useEffect(() => {
    if (idx === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") step(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") step(document.dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", on);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", on);
      document.documentElement.style.overflow = "";
    };
  }, [idx, step, setIdx]);
  return (
    <AnimatePresence>
      {idx !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={photos[idx].caption}
          className="theme-dark fixed inset-0 z-[95] flex flex-col bg-black/95 p-4 backdrop-blur sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIdx(null)}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between gap-4 text-sm" onClick={(e) => e.stopPropagation()}>
            <span className="text-galv" dir="ltr">
              {idx + 1} / {photos.length}
            </span>
            <button autoFocus onClick={() => setIdx(null)} className="h-11 rounded-full border border-steel-600 px-5 hover:border-amber">
              {labels.close}
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center py-6">
            <AnimatePresence mode="wait">
              <motion.img
                key={photos[idx].src}
                src={photos[idx].src}
                alt={photos[idx].caption}
                className="max-h-[78vh] max-w-full rounded-md object-contain"
                initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
              />
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => step(-1)} className="h-12 rounded-full border border-steel-600 px-5 hover:border-amber">
              {labels.prev}
            </button>
            <p className="hidden text-center sm:block">{photos[idx].caption}</p>
            <button onClick={() => step(1)} className="h-12 rounded-full border border-steel-600 px-5 hover:border-amber">
              {labels.next}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PhotoGrid({ photos, onOpen, offset = 0 }: { photos: Photo[]; onOpen: (i: number) => void; offset?: number }) {
  return (
    <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
      {photos.map((ph, i) => (
        <Reveal as="li" key={ph.src} delay={(i % 3) * 0.06} className="mb-4 break-inside-avoid">
          <button onClick={() => onOpen(offset + i)} className="theme-dark group relative block w-full overflow-hidden rounded-md bg-steel-900" aria-label={ph.caption}>
            <img src={ph.src} alt="" loading="lazy" className="w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-start text-sm opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {ph.caption}
            </span>
          </button>
        </Reveal>
      ))}
    </ul>
  );
}

/* ---------- Gallery ---------- */
export function GalleryPage({ locale, p, projectPhotos }: { locale: Locale; p: PagesDict; projectPhotos: Photo[] }) {
  const m = getMedia(locale).gallery;
  const all = [...m.items, ...projectPhotos];
  const [idx, setIdx] = useState<number | null>(null);
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={m.title}>
      <div className="mx-auto max-w-[1440px]">
        <PhotoGrid photos={m.items} onOpen={setIdx} />
        {projectPhotos.length > 0 && (
          <>
            <h2 className="t-h3 mb-8 mt-14">{m.more}</h2>
            <PhotoGrid photos={projectPhotos} onOpen={setIdx} offset={m.items.length} />
          </>
        )}
      </div>
      <Lightbox photos={all} idx={idx} setIdx={setIdx} labels={p.mediaPage} />
    </section>
  );
}

/* ---------- Videos ---------- */
export function VideosPage({ locale }: { locale: Locale }) {
  const m = getMedia(locale).videos;
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={m.title}>
      <ul className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-2">
        {m.items.map((v, i) => (
          <Reveal as="li" key={v.src} delay={i * 0.08}>
            <div className="overflow-hidden rounded-md border border-steel-700 bg-steel-900">
              <video
                controls
                playsInline
                preload="none"
                poster={v.poster}
                className="aspect-video w-full bg-black object-contain"
                onPlay={() => track("video_play", { video: v.src, locale })}
              >
                <source src={v.src} type="video/mp4" />
                {m.noVideo}
              </video>
            </div>
            <p className="mt-5 text-sm text-galv">{v.place}</p>
            <h2 className="t-h3 mt-1">{v.title}</h2>
            <p className="mt-3 max-w-xl text-bone/75">{v.body}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ---------- News and blog lists ---------- */
type Card = { slug: string; date: string; iso: string; title: string; summary: string; image: string; meta: string };
function ArticleList({ items, base, more }: { items: Card[]; base: string; more: string }) {
  const [first, ...rest] = items;
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20">
      <div className="mx-auto max-w-[1440px]">
        {first && (
          <Reveal>
            <Link href={`${base}/${first.slug}`} className="group grid overflow-hidden rounded-md border border-steel-700 bg-steel-900 transition-colors hover:border-amber lg:grid-cols-[1.2fr_1fr]">
              <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto">
                <img src={first.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="flex flex-col justify-between gap-10 p-8 sm:p-10">
                <div>
                  <p className="text-sm text-galv">
                    <time dateTime={first.iso}>{first.date}</time> · {first.meta}
                  </p>
                  <h2 className="t-h3 mt-4 transition-colors group-hover:text-amber">{first.title}</h2>
                  <p className="mt-4 text-lg text-bone/75">{first.summary}</p>
                </div>
                <span className="inline-flex items-center gap-2 font-semibold text-amber">
                  {more} <Arrow />
                </span>
              </div>
            </Link>
          </Reveal>
        )}
        {rest.length > 0 && (
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {rest.map((x, i) => (
              <Reveal as="li" key={x.slug} delay={i * 0.08}>
                <Link href={`${base}/${x.slug}`} className="group flex h-full flex-col overflow-hidden rounded-md border border-steel-700 transition-colors hover:border-amber">
                  <div className="relative aspect-[16/9] overflow-hidden bg-steel-900">
                    <img src={unsplash(x.image, 960)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-8 p-7">
                    <div>
                      <p className="text-sm text-galv">
                        <time dateTime={x.iso}>{x.date}</time> · {x.meta}
                      </p>
                      <h2 className="mt-3 font-display text-3xl font-bold uppercase leading-tight transition-colors group-hover:text-amber">{x.title}</h2>
                      <p className="mt-3 text-bone/70">{x.summary}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber">
                      {more} <Arrow />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function NewsPage({ locale }: { locale: Locale }) {
  const n = getMedia(locale).news;
  return <ArticleList base={`/${locale}/news`} more={n.readMore} items={n.items.map((x) => ({ ...x, meta: x.source }))} />;
}
export function BlogPage({ locale }: { locale: Locale }) {
  const b = getMedia(locale).blog;
  return <ArticleList base={`/${locale}/blog`} more={b.readMore} items={b.items.map((x) => ({ ...x, meta: `${x.category} · ${x.readTime}` }))} />;
}

/* ---------- One article (news or blog) ---------- */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6 text-lg leading-relaxed text-bone/85">
      {blocks.map((b, i) =>
        "h" in b ? (
          <h2 key={i} className="t-h3 !mt-14 text-bone">
            {b.h}
          </h2>
        ) : "ul" in b ? (
          <ul key={i} className="space-y-3 ps-6">
            {b.ul.map((li) => (
              <li key={li} className="relative before:absolute before:-start-5 before:top-3 before:h-1.5 before:w-1.5 before:rounded-full before:bg-amber">
                {li}
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.p}</p>
        ),
      )}
    </div>
  );
}

/* ---------- Brochures ---------- */
/* Brochure cover in the house style: black, amber rail, full-colour site photo */
function BrochureCover({ title, photo, label, brand, year, no }: { title: string; photo: string; label: string; brand: string; year: string; no: number }) {
  return (
    <span className="theme-dark relative flex aspect-[3/4] flex-col overflow-hidden rounded-sm bg-black shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)] ring-1 ring-steel-700 transition-transform duration-500 group-hover:-translate-y-1">
      <span className="absolute inset-x-0 top-0 z-10 h-1.5 bg-amber" />
      <span className="relative h-[58%] overflow-hidden">
        <img src={unsplash(photo, 960)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <Illus src={photo} className="bottom-2 end-2 px-2 py-0.5 text-[0.6rem]" />
        <span className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent via-55% to-black" />
        <span className="absolute start-4 top-5">
          <Monogram className="h-6 w-auto" title="" />
        </span>
        <span className="absolute end-4 top-5 font-display text-sm font-bold text-bone/80">
          <span dir="ltr">{String(no).padStart(2, "0")}</span>
        </span>
      </span>
      <span className="relative flex flex-1 flex-col justify-end p-4 sm:p-5">
        <span className="mb-3 block h-1 w-10 bg-amber" />
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-amber">{label}</span>
        <span className="mt-2 font-display text-[1.65rem] font-extrabold uppercase leading-[0.95] text-bone">{title}</span>
        <span className="mt-4 flex items-center justify-between border-t border-steel-700 pt-3 text-[0.65rem] text-galv">
          <span>{brand}</span>
          <span dir="ltr">{year}</span>
        </span>
      </span>
    </span>
  );
}

export function BrochuresPage({ locale }: { locale: Locale }) {
  const b = getMedia(locale).brochures;
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={b.title}>
      <div className="mx-auto max-w-[1440px]">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {b.items.map((x, i) => (
            <Reveal as="li" key={x.file} delay={i * 0.06} className="flex flex-col rounded-md border border-steel-700 bg-steel-900 p-7">
              <a href={x.file} target="_blank" rel="noopener" tabIndex={-1} aria-hidden className="group mb-8 block">
                <BrochureCover title={x.title} photo={x.cover} label={b.coverLabel} brand={b.coverBrand} year={b.coverYear} no={i + 1} />
              </a>
              <h2 className="font-display text-2xl font-bold uppercase leading-tight">{x.title}</h2>
              <p className="mt-2 flex-1 text-galv">{x.body}</p>
              <div className="mt-6 flex items-center gap-3">
                <a
                  href={x.file}
                  download
                  onClick={() => track("brochure_download", { file: x.file, locale })}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-amber px-5 text-sm font-semibold text-black transition-colors hover:bg-bone"
                >
                  {b.download}
                </a>
                <a href={x.file} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-full border border-steel-600 px-4 text-sm hover:border-amber" aria-label={`${b.view}: ${x.title}`}>
                  {b.view}
                </a>
              </div>
              <p className="mt-3 text-xs text-steel-400">
                <span dir="ltr">PDF · {x.size}</span> · {b.edition}
              </p>
            </Reveal>
          ))}
        </ul>
        <div className="mt-16 flex flex-col gap-6 rounded-md border border-steel-700 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="t-h3">{b.askTitle}</h2>
            <p className="mt-3 max-w-xl text-bone/70">{b.askBody}</p>
          </div>
          <Link href={`/${locale}/contact#prequal`} className="inline-flex h-14 shrink-0 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
            {b.askButton}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Hub ---------- */
export function MediaHub({ locale }: { locale: Locale }) {
  const m = getMedia(locale);
  const cover: Record<string, string> = {
    gallery: m.gallery.items[0].src,
    videos: m.videos.items[0].poster,
    news: m.news.items[0].image,
    blog: m.blog.items[0].image,
    brochures: "/images/tube-stock.webp",
  };
  const latest = [
    ...m.blog.items.map((x) => ({ ...x, href: `/${locale}/blog/${x.slug}`, kind: m.hub.sections[3].name })),
    ...m.news.items.map((x) => ({ ...x, href: `/${locale}/news/${x.slug}`, kind: m.hub.sections[2].name })),
  ]
    .sort((a, b) => b.iso.localeCompare(a.iso))
    .slice(0, 3);
  return (
    <>
      <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20">
        <ul className="mx-auto grid max-w-[1440px] gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {m.hub.sections.map((s, i) => (
            <Reveal as="li" key={s.key} delay={i * 0.06} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
              <Link href={`/${locale}/${s.key}`} className="theme-dark group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-md">
                <img src={unsplash(cover[s.key], 960)} alt="" loading={i < 2 ? undefined : "lazy"} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10" />
                <span className="relative p-6 sm:p-8">
                  <span className="t-h3 flex items-center gap-3 transition-colors group-hover:text-amber">
                    {s.name} <Arrow />
                  </span>
                  <span className="mt-2 block text-bone/75">{s.line}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="latest-title">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="latest-title" className="t-h2">{m.hub.latest}</h2>
          <ul className="mt-12 border-t border-steel-700">
            {latest.map((x) => (
              <li key={x.href} className="border-b border-steel-700">
                <Link href={x.href} className="group grid gap-2 py-7 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:gap-8">
                  <span className="text-sm text-galv">
                    {x.kind} · <time dateTime={x.iso}>{x.date}</time>
                  </span>
                  <span className="text-xl font-semibold transition-colors group-hover:text-amber sm:text-2xl">{x.title}</span>
                  <span className="hidden text-amber sm:block">
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

