"use client";

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { PHONE, WHATSAPP, unsplash, type Locale, type PagesDict } from "@/content";
import { RiseLines } from "./fx";
import { Illus } from "./Illus";

const ease = [0.16, 1, 0.3, 1] as const;

export function PageHero({
  title,
  lead,
  crumbs,
  image,
  children,
}: {
  title: string;
  lead: string;
  crumbs: { href: string; label: string }[];
  image?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-10%", "10%"]);
  return (
    <header className="relative bg-elevation px-5 pt-28 sm:px-8 lg:pt-32">
      <div className="mx-auto max-w-[1440px]">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-galv">
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-2">
                {i > 0 && <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden />}
                {i < crumbs.length - 1 ? (
                  <Link href={c.href} className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-bone sm:min-h-6 sm:min-w-0">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-bone">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-8 grid gap-8 pb-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:pb-16">
          <h1 className="t-mega">
            <RiseLines lines={[title]} />
          </h1>
          <motion.p
            className="t-lead text-bone/75"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease }}
          >
            {lead}
          </motion.p>
        </div>
        {children}
      </div>
      {image && (
        <motion.div
          ref={ref}
          className="theme-dark relative mx-auto mb-16 aspect-[16/9] max-w-[1600px] overflow-hidden rounded-md sm:aspect-[21/9] lg:mb-20"
          initial={reduce ? false : { clipPath: "inset(12% 6% 12% 6% round 12px)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 6px)" }}
          transition={{ duration: 1.4, delay: 0.2, ease }}
        >
          <motion.img
            src={unsplash(image, 2000)}
            // Phones get the 960px copy where one exists; the banner is the page's main image, so it loads first.
            srcSet={unsplash(image, 960) !== unsplash(image, 2000) ? `${unsplash(image, 960)} 960w, ${unsplash(image, 2000)} 1920w` : undefined}
            sizes="(max-width: 1600px) 100vw, 1600px"
            fetchPriority="high"
            alt=""
            className="absolute inset-0 h-[120%] w-full -translate-y-[10%] object-cover"
            style={{ y }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <Illus src={image} />
        </motion.div>
      )}
    </header>
  );
}

/* Content blocks fade up once, gently */
export function Reveal({ children, className, delay = 0, as = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" }) {
  const reduce = useReducedMotion();
  const M = as === "li" ? motion.li : motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </M>
  );
}

export function SectionHead({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
      <h2 id={id} className="t-h2">
        <RiseLines lines={[title]} inViewOnly />
      </h2>
      {lead && <p className="t-lead text-bone/70 lg:justify-self-end">{lead}</p>}
    </div>
  );
}

/* Closing call to action on every inner page.
   After cta.gallery: a mosaic of RGS's own site photos (Thenavia) under one centred card
   that offers a path per audience (Lockerland): quote, rental, WhatsApp. */
const CTA_MOSAIC = [
  "/images/offshore-night.webp",
  "/images/tank-scaffold.webp",
  "/images/facade-mast-climber.webp",
  "/images/scaffold-tower-crew.webp",
  "/images/marine-vessel-scaffold.webp",
  "/images/tube-stock.webp",
  "/images/highrise-scaffold.webp",
  "/images/suspended-deck-marine.webp",
  "/images/tank-yard.webp",
  "/images/waterproofing.webp",
  "/images/riyadh-skyline.webp",
];

export function CtaBand({ p, locale }: { p: PagesDict; locale: Locale }) {
  const c = p.common.cta;
  const paths = [
    { href: `/${locale}/contact`, label: c.button, line: c.quoteLine, primary: true, external: false },
    { href: `/${locale}/rental`, label: c.rent, line: c.rentLine, primary: false, external: false },
    { href: `https://wa.me/${WHATSAPP}`, label: c.wa, line: c.waLine, primary: false, external: true },
  ];
  return (
    <section className="theme-dark relative isolate overflow-hidden bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="cta-title">
      <div className="absolute inset-0 -z-10 grid grid-cols-3 gap-1 lg:grid-cols-6" aria-hidden>
        {CTA_MOSAIC.map((src, i) => (
          <div key={src} className={`overflow-hidden ${i === 0 ? "col-span-2" : ""}`}>
            <img src={unsplash(src, 960)} alt="" loading="lazy" className="h-full w-full object-cover grayscale-[35%]" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-black/35 [background-image:radial-gradient(ellipse_at_center,rgba(0,0,0,0.45),rgba(0,0,0,0.8))]" aria-hidden />

      <div className="mx-auto max-w-3xl rounded-2xl bg-amber p-7 text-black shadow-2xl shadow-black/60 sm:p-10 lg:p-12">
        <h2 id="cta-title" className="t-h2 max-w-[14ch]">
          {c.title}
        </h2>
        <p className="t-lead mt-5 max-w-xl text-black/80">{c.body}</p>
        <p className="mt-9 text-sm font-semibold text-black">{c.paths}</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {paths.map((x) => (
            <li key={x.href}>
              <a
                href={x.href}
                {...(x.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`group flex h-full flex-col justify-between gap-6 rounded-xl p-5 transition-[transform,background-color] duration-300 hover:-translate-y-0.5 ${
                  x.primary ? "bg-black text-bone hover:bg-steel-800" : "bg-black/10 text-black ring-1 ring-black/15 hover:bg-black/15"
                }`}
              >
                <span className="text-sm leading-snug opacity-80">{x.line}</span>
                <span className="flex items-center justify-between gap-3 text-lg font-semibold leading-tight">
                  {x.label}
                  <span aria-hidden className={`transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 ${x.primary ? "text-amber" : ""}`}>→</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a href={`tel:${PHONE}`} className="mt-7 inline-flex min-h-11 items-center text-black/80 underline underline-offset-4 hover:text-black" dir="auto">
          {c.call}
        </a>
      </div>
    </section>
  );
}
