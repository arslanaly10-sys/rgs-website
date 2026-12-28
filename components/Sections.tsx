"use client";

import { LOGO_SIZE } from "@/content/logo-sizes";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { projectSlugs, isRender, unsplash, type Dict, type Locale } from "@/content";
import { Counter, Magnetic, RiseLines } from "./fx";
import { Illus } from "./Illus";
import { getP1 } from "@/content/p1";

const ease = [0.16, 1, 0.3, 1] as const;

/* ---------- Verified company statistics (renders nothing until RGS confirms a figure) ---------- */
export function Stats({ t }: { t: Dict }) {
  if (!t.stats.items.some((s) => s.verified)) return null;
  return (
    <section className="bg-black px-5 pt-16 sm:px-8" aria-label={t.stats.title}>
      <div className="mx-auto max-w-[1440px]">
        {/* Only figures RGS has confirmed are shown (verified: true in content) */}
        {t.stats.items.some((s) => s.verified) && (
        <dl className="grid grid-cols-2 gap-y-10 pb-4 lg:grid-cols-4">
          {t.stats.items.filter((s) => s.verified).map((s) => (
            <div key={s.label} className="flex flex-col border-s border-steel-700 ps-5">
              <dt className="order-2 mt-2 text-sm text-galv">{s.label}</dt>
              <dd className="font-display text-[2.1rem] font-extrabold leading-none text-bone sm:text-6xl lg:text-7xl">
                <Counter to={s.value} />
                <span className="text-amber">{s.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
        )}

      </div>
    </section>
  );
}

/* ---------- Intro ---------- */
export function Intro({ t }: { t: Dict }) {
  return (
    <section className="relative border-t border-steel-700 bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="intro-title">
      <div className="mx-auto max-w-[1440px]">
        <IntroPhoto caption={t.intro.caption} />

        <div className="mt-16 grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-24">
          <h2 id="intro-title" className="t-h2">
            <RiseLines lines={[t.intro.title]} inViewOnly />
          </h2>
          <div className="space-y-6 text-lg leading-relaxed text-bone/75 lg:pt-3">
            {t.intro.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function IntroPhoto({ caption }: { caption: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], reduce ? [1, 1] : [1.15, 1]);
  return (
    <motion.figure
      ref={ref}
      className="theme-dark relative overflow-hidden rounded-md"
      initial={reduce ? false : { clipPath: "inset(10% 8% 10% 8% round 16px)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 6px)" }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 1.4, ease }}
    >
      <div className="relative aspect-[4/3] sm:aspect-[21/9]">
        <motion.img src="/images/offshore-night.webp" srcSet="/images/w960/offshore-night.webp 960w, /images/offshore-night.webp 1672w" sizes="(max-width: 1440px) 100vw, 1440px" alt={caption} loading="lazy" className="absolute inset-0 h-[124%] w-full -translate-y-[12%] object-cover" style={{ y, scale }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <Illus src="/images/offshore-night.webp" className="bottom-auto top-4 sm:top-5" />
      </div>
      <figcaption className="absolute bottom-5 start-5 flex items-center gap-3 text-sm text-bone/85 sm:bottom-7 sm:start-7">
        <span className="h-2.5 w-2.5 rounded-full bg-amber" aria-hidden />
        {caption}
      </figcaption>
    </motion.figure>
  );
}

/* ---------- Services: big rows, a photo follows the pointer, rows open on click ---------- */
export function Services({ t, locale, onAsk }: { t: Dict; locale: Locale; onAsk: (slug: string) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  // The floating hover photos load only once a mouse first reaches the list, so phones never download them.
  const [armed, setArmed] = useState(false);
  const [open, setOpen] = useState<number | null>(0);
  const listRef = useRef<HTMLUListElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 450, damping: 36 });
  const y = useSpring(my, { stiffness: 450, damping: 36 });
  const reduce = useReducedMotion();

  return (
    <section id="services" className="relative bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="services-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 id="services-title" className="t-h2">
            <RiseLines lines={[t.services.title]} inViewOnly />
          </h2>
          <p className="t-lead text-bone/70 lg:justify-self-end">{t.services.lead}</p>
        </div>

        <ul
          ref={listRef}
          className="relative mt-16 border-t border-steel-700"
          onPointerMove={(e) => {
            const r = listRef.current!.getBoundingClientRect();
            mx.set(e.clientX - r.left);
            my.set(e.clientY - r.top);
          }}
          onPointerLeave={() => setHover(null)}
        >
          {/* floating photo, fine pointers only */}
          {!reduce && armed && (
            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-20 hidden h-56 w-80 overflow-hidden rounded-md [@media(pointer:fine)]:block"
              style={{ x, y, translateX: "-50%", translateY: "-115%" }}
              animate={{ opacity: hover !== null && hover !== open ? 1 : 0, scale: hover !== null && hover !== open ? 1 : 0.7 }}
              transition={{ duration: 0.35, ease }}
              aria-hidden
            >
              {t.services.items.map((s, i) => (
                <motion.img
                  key={s.slug}
                  src={unsplash(s.image, 640)}
                  alt=""
                  className={`absolute inset-0 h-full w-full ${isRender(s.image) ? "bg-[radial-gradient(circle_at_50%_45%,#f1ede5,#c9c4ba)] object-contain p-4" : "object-cover"}`}
                  animate={{ opacity: hover === i ? 1 : 0, scale: hover === i ? 1 : 1.15 }}
                  transition={{ duration: 0.5, ease }}
                />
              ))}
            </motion.div>
          )}

          {t.services.items.map((s, i) => {
            const isOpen = open === i;
            return (
              <li key={s.slug} className="border-b border-steel-700" onPointerEnter={(e) => { if (e.pointerType === "mouse") setArmed(true); setHover(i); }}>
                <button
                  className="group grid w-full grid-cols-[1fr_auto] items-center gap-4 py-7 text-start sm:py-9"
                  aria-expanded={isOpen}
                  aria-controls={`svc-${s.slug}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>
                    <span className={`t-h3 block transition-colors duration-300 ${isOpen ? "text-amber" : "group-hover:text-amber"}`}>{s.name}</span>
                    <span className="mt-2 block text-base text-galv">{s.line}</span>
                  </span>
                  <motion.span
                    className="relative flex h-12 w-12 items-center justify-center rounded-full border border-steel-600"
                    animate={{ rotate: isOpen ? 45 : 0, borderColor: isOpen ? "var(--color-amber)" : "var(--color-steel-600)" }}
                    aria-hidden
                  >
                    <span className="absolute h-0.5 w-4 bg-bone" />
                    <span className="absolute h-4 w-0.5 bg-bone" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`svc-${s.slug}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-8 pb-10 md:grid-cols-[1fr_1.1fr]">
                        <div className="relative aspect-[16/10] overflow-hidden rounded-md">
                          <motion.img
                            src={unsplash(s.image, 1000)}
                            alt=""
                            className={`h-full w-full ${isRender(s.image) ? "bg-[radial-gradient(circle_at_50%_45%,#f1ede5,#c9c4ba)] object-contain p-6" : "object-cover"}`}
                            initial={{ scale: 1.2 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 1.2, ease }}
                          />
                          <Illus src={s.image} />
                        </div>
                        <div className="flex flex-col justify-between gap-6">
                          <p className="max-w-xl text-lg leading-relaxed text-bone/80">{s.detail}</p>
                          <div className="flex flex-wrap gap-3">
                            <Link
                              href={`/${locale}/services/${s.slug}`}
                              className="inline-flex h-12 w-fit items-center rounded-full bg-amber px-6 text-sm font-semibold text-black transition-colors hover:bg-bone"
                            >
                              {s.cta}
                              <span aria-hidden className="ms-2 rtl:-scale-x-100">→</span>
                            </Link>
                            <button
                              onClick={() => onAsk(s.slug)}
                              className="inline-flex h-12 w-fit items-center rounded-full border border-amber px-6 text-sm font-semibold text-amber transition-colors hover:bg-amber hover:text-black"
                            >
                              {t.services.ask}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Process: a pinned ledger you travel along ---------- */
const PROCESS_IMAGES = [
  "/images/render-system-scaffold.webp",
  "/images/tube-stock.webp",
  "/images/highrise-scaffold.webp",
  "/images/scaffold-tower-crew.webp",
  "/images/tank-scaffold.webp",
];
export function Process({ t, rtl }: { t: Dict; rtl: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = t.process.steps.length;
  // Travel exactly the overflow, so the last step finishes at the far edge instead of drifting past it.
  const olRef = useRef<HTMLOListElement>(null);
  const [travel, setTravel] = useState(0);
  useEffect(() => {
    const measure = () => {
      const ol = olRef.current;
      if (ol) setTravel(Math.max(0, ol.scrollWidth - document.documentElement.clientWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, (rtl ? 1 : -1) * travel]);
  const line = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);

  if (reduce) {
    return (
      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8" aria-labelledby="process-title">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="process-title" className="t-h2">{t.process.title}</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-5">
            {t.process.steps.map((s, i) => (
              <li key={s.name}>
                <span className="font-display text-5xl text-amber">{i + 1}</span>
                <img src={unsplash(PROCESS_IMAGES[i], 700)} alt="" loading="lazy" className="mt-4 aspect-[16/10] w-full rounded-md object-cover" />
                <h3 className="t-h3 mt-3">{s.name}</h3>
                <p className="mt-3 text-galv">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative bg-steel-900" style={{ height: `${n * 50}svh` }} aria-labelledby="process-title">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
          <h2 id="process-title" className="t-h2">{t.process.title}</h2>
          <p className="t-lead mt-4 text-galv">{t.process.lead}</p>
        </div>
        <div className="relative mt-10 [@media(min-height:860px)]:mt-14">
          {/* the ledger */}
          <div className="absolute inset-x-0 top-[34px] h-1.5 bg-steel-700" />
          <motion.div className="absolute inset-x-0 top-[34px] h-1.5 bg-amber" style={{ scaleX: line, transformOrigin: rtl ? "right" : "left" }} />
          <motion.ol ref={olRef} className="flex w-max gap-0 ps-5 sm:ps-8 lg:ps-[max(2rem,calc((100vw-1440px)/2+2rem))]" style={{ x }}>
            {t.process.steps.map((s, i) => (
              <li key={s.name} className="w-[78vw] shrink-0 pe-10 sm:w-[46vw] lg:w-[30vw]">
                <div className="relative flex h-[76px] items-center">
                  <span className="relative z-10 flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-steel-900 bg-amber font-display text-3xl font-extrabold text-black">
                    {i + 1}
                  </span>
                </div>
                <div className="mt-6 aspect-[16/9] w-full max-w-md overflow-hidden rounded-md [@media(max-height:780px)]:hidden">
                  <img src={unsplash(PROCESS_IMAGES[i], 800)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
                <h3 className="t-h3 mt-6">{s.name}</h3>
                <p className="mt-3 max-w-sm text-lg leading-relaxed text-bone/70">{s.body}</p>
              </li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Projects: asymmetric gallery with clip reveals and parallax ---------- */
export function ProjectCard({ p, i, href, read }: { p: Dict["projects"]["items"][number]; i: number; href?: string; read?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-8%", "8%"]);
  const wide = i % 3 === 0;
  return (
    <motion.article
      ref={ref}
      className={`theme-dark-sm group relative ${wide ? "md:col-span-2" : ""}`}
      initial={reduce ? false : { clipPath: "inset(18% 0 0 0)", opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0 0 0)", opacity: 1 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 1.1, ease }}
    >
      <div className={`relative overflow-hidden rounded-md ${wide ? "aspect-[16/8]" : "aspect-[4/3]"}`}>
        <motion.img
          src={unsplash(p.image, wide ? 1800 : 1100)}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-[116%] w-full -translate-y-[8%] object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105"
          style={{ y: imgY }}
        />
        <div className="absolute inset-0 hidden bg-gradient-to-t from-black/90 via-black/30 to-transparent sm:block" />
        {href && <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0" />}
        <div className="absolute start-4 top-4 flex flex-wrap gap-2 text-xs sm:start-5 sm:top-5">
          <span className="rounded-full bg-amber px-3 py-1 font-semibold text-black">{p.sector}</span>
          {p.place && <span className="rounded-full bg-black/70 px-3 py-1 text-bone backdrop-blur">{p.place}</span>}
        </div>
        <Illus src={p.image} className="bottom-auto top-4 sm:top-5" />
      </div>
      {/* Phones: text sits under the photo. From sm up it lies over the photo's dark foot. */}
      <div className="pointer-events-none mt-5 sm:absolute sm:inset-x-7 sm:bottom-7 sm:mt-0 [&_a]:pointer-events-auto">
          <h3 className="t-h3 max-w-2xl">
            {href ? (
              <Link href={href} className="relative z-10 inline-flex min-h-11 items-center transition-colors hover:text-amber">
                {p.name}
              </Link>
            ) : (
              p.name
            )}
          </h3>
          <p className="mt-3 max-w-xl text-bone/75 transition-all duration-500 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
            {p.body}
          </p>
          {href && read && (
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber">
              {read}
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">→</span>
            </span>
          )}
      </div>
    </motion.article>
  );
}

export function Projects({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <section id="projects" className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="projects-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 id="projects-title" className="t-h2">
            <RiseLines lines={[t.projects.title]} inViewOnly />
          </h2>
          <p className="t-lead text-bone/70 lg:justify-self-end">{t.projects.lead}</p>
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {t.projects.items.map((p, i) => (
            <ProjectCard key={p.name} p={p} i={i} href={`/${locale}/projects/${projectSlugs[i]}`} read={t.projects.read} />
          ))}
        </div>
        <div className="mt-14 flex flex-wrap justify-center gap-4">
          <Magnetic>
            <Link href={`/${locale}/projects`} className="inline-flex h-14 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
              {t.projects.all}
            </Link>
          </Magnetic>
          <a href="#quote" className="inline-flex h-14 items-center rounded-full border border-steel-600 px-8 transition-colors hover:border-bone">
            {t.projects.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Safety: physical scaffold tags that swing and flip ---------- */
const tagColor: Record<string, string> = {
  green: "bg-tag-green",
  amber: "bg-amber",
  red: "bg-tag-red",
};

export function SafetyTag({ tag, i }: { tag: Dict["safety"]["tags"][number]; i: number }) {
  const [flipped, setFlipped] = useState(false);
  const reduce = useReducedMotion();
  return (
    <motion.li
      className="flex flex-col items-center"
      initial={reduce ? false : { rotate: -40, opacity: 0 }}
      whileInView={{ rotate: [-40, 14, -6, 0], opacity: 1 }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 1.6, delay: i * 0.18, ease: "easeOut" }}
      style={{ transformOrigin: "50% 0%" }}
    >
      <span className="h-10 w-0.5 bg-galv sm:h-14" aria-hidden />
      <motion.button
        className="relative h-[200px] w-full max-w-[240px] [perspective:1000px] sm:h-[300px]"
        whileHover={reduce ? undefined : { rotate: i === 1 ? -4 : 4 }}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        style={{ transformOrigin: "50% 0%" }}
      >
        <motion.span
          className="absolute inset-0 block [transform-style:preserve-3d]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.7, ease }}
        >
          <span className={`absolute inset-0 flex flex-col items-center rounded-2xl ${tagColor[tag.tone]} p-3 text-black sm:p-6 [backface-visibility:hidden]`}>
            <span className="h-4 w-4 rounded-full bg-black" />
            <span className="mt-auto max-w-full break-words text-center font-display text-[clamp(1.05rem,5.2vw,1.5rem)] font-extrabold uppercase leading-[0.95] sm:text-4xl">{tag.title}</span>
            <span className="mt-6 h-1 w-full rounded bg-black/25" />
            <span className="mt-2 h-1 w-2/3 self-start rounded bg-black/25" />
          </span>
          <span className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-steel-600 bg-steel-800 p-3 text-center text-sm leading-snug sm:p-6 sm:text-lg text-bone [backface-visibility:hidden] [transform:rotateY(180deg)]">
            {tag.body}
          </span>
        </motion.span>
      </motion.button>
    </motion.li>
  );
}

export function Safety({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <section id="safety" className="relative overflow-hidden bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="safety-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-32">
            <h2 id="safety-title" className="t-mega">
              <RiseLines lines={[t.safety.title]} inViewOnly />
            </h2>
            <p className="t-lead mt-8 text-bone/75">{t.safety.body}</p>
            <p className="mt-6 text-sm text-galv">{t.safety.hint}</p>
            <Link href={`/${locale}/safety`} className="mt-8 inline-flex h-12 items-center rounded-full border border-bone px-6 text-sm transition-colors hover:border-amber hover:bg-amber hover:text-black">
              {t.safety.more}
            </Link>
          </div>
          <div>
            {/* the tube the tags hang from */}
            <div className="h-2 rounded-full bg-galv/60" aria-hidden />
            <ul className="grid grid-cols-3 gap-3 sm:gap-5">
              {t.safety.tags.map((tag, i) => (
                <SafetyTag key={tag.title} tag={tag} i={i} />
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t border-steel-700 pt-12">
          <h3 className="t-h3 max-w-xl">{t.safety.certsTitle}</h3>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-3">
            {t.safety.certs.map((c) => (
              <li key={c.name} className="flex items-center gap-5 bg-steel-900 p-6">
                <CertBadge c={c} />
                <div>
                  <p className="font-display text-2xl font-bold">
                    {c.name}
                    {c.placeholder && <sup className="ms-1 text-base text-galv">*</sup>}
                  </p>
                  <p className="mt-1 text-sm text-galv">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href={`/${locale}/certifications`} className="group mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-amber">
            {getP1(locale).nav.groups.hseq[1].name}
            <span aria-hidden className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CertBadge({ c }: { c: Dict["safety"]["certs"][number] }) {
  const iso = c.logo ? null : /^ISO (\d+)/.exec(c.name);
  return (
    <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md bg-white p-2 ring-1 ring-steel-700">
      {c.logo ? (
        <img src={c.logo} alt={`${c.name} logo`} loading="lazy" className="max-h-full max-w-full object-contain" />
      ) : iso ? (
        <span className="flex flex-col items-center leading-none text-[#111827]" dir="ltr" aria-hidden>
          <span className="font-display text-sm font-extrabold tracking-[0.2em]">ISO</span>
          <span className="mt-0.5 h-0.5 w-8 bg-amber" />
          <span className="mt-1 font-display text-2xl font-extrabold">{iso[1]}</span>
        </span>
      ) : (
        <span className="font-display text-xl font-extrabold text-[#111827]">{c.name}</span>
      )}
    </span>
  );
}

/* ---------- Clients marquee: the client's logo pack on a moving strip ---------- */
export function Clients({ t, locale }: { t: Dict; locale?: Locale }) {
  // Logos still "for review" (relationship or artwork unconfirmed) stay hidden until RGS confirms them
  const logos = t.clients.logos.filter((l) => !l.review);
  const ar = locale === "ar";
  return (
    <section className="overflow-hidden border-y border-steel-700 bg-black py-16" aria-labelledby="clients-title">
      <h2 id="clients-title" className="mx-auto max-w-[1440px] px-5 text-sm text-galv sm:px-8">
        {t.clients.title}
      </h2>
      <div className="group/m mt-10 flex w-max marquee-track marquee-slow" aria-hidden>
        {[0, 1].map((k) => (
          <ul key={k} className="flex shrink-0 items-center gap-4 pe-4">
            {logos.map((l) => (
              <li
                key={`${k}-${l.src}`}
                className={`flex h-24 w-52 shrink-0 items-center justify-center rounded-xl px-6 ring-1 sm:h-28 sm:w-60 ${l.dark ? "bg-[#111827] ring-[#111827]" : "bg-white ring-steel-700"}`}
              >
                <img src={l.src} alt="" loading="lazy" width={LOGO_SIZE[l.src]?.[0]} height={LOGO_SIZE[l.src]?.[1]} className={`h-auto w-auto ${l.label ? "max-h-12 sm:max-h-14" : "max-h-14 sm:max-h-16"} max-w-full object-contain`} />
                {l.label && <span className="ms-3 text-sm font-semibold leading-tight text-[#101820]">{ar ? l.ar : l.name}</span>}
              </li>
            ))}
          </ul>
        ))}
      </div>
      <ul className="sr-only">
        {logos.map((l) => (
          <li key={l.src}>{ar ? l.ar : l.name}</li>
        ))}
      </ul>

      {/* Partners: suppliers, training and software, kept apart from clients */}
      <div className="mx-auto mt-14 max-w-[1440px] border-t border-steel-700 px-5 pt-10 sm:px-8">
        <h3 className="text-sm text-galv">{t.clients.partnersTitle}</h3>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {t.clients.partners.map((g) => ({ ...g, logos: g.logos.filter((l) => !l.review) })).filter((g) => g.logos.length > 0).map((g) => (
            <div key={g.label}>
              <p className="text-xs font-semibold uppercase tracking-wider text-steel-400">{ar ? g.ar : g.label}</p>
              <ul className="mt-3 flex flex-wrap gap-3">
                {g.logos.map((l) => (
                  <li key={l.src} className="flex h-20 w-40 items-center justify-center rounded-xl bg-white px-5 ring-1 ring-steel-700 sm:w-44">
                    <img src={l.src} alt={ar ? l.ar : l.name} loading="lazy" width={LOGO_SIZE[l.src]?.[0]} height={LOGO_SIZE[l.src]?.[1]} className={`h-auto w-auto ${l.tall ? "max-h-16" : "max-h-10"} max-w-full object-contain`} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Tamimi group: sectors as a lit coupler grid ---------- */
/* One photo per group sector, same order as t.tamimi.sectors in both languages */
const SECTOR_IMAGES = [
  "photo-1512917774080-9991f1c4c750", // Real estate
  "photo-1513828583688-c52646db42da", // Energy
  "photo-1486406146926-c627a92ad1ab", // Commercial
  "photo-1441986300917-64674bd600d8", // Retail
  "photo-1590283603385-17ffb3a7f29f", // Investments
  "photo-1545324418-cc1a3fa10c00", // Housing
  "photo-1555244162-803834f70033", // Catering
  "photo-1621905251189-08b45d6a269e", // Facility management
  "photo-1494412574643-ff11b0a5c1c3", // Logistics
  "photo-1519494026892-80bbd2d6fd0d", // Medical
  "photo-1503708928676-1cb796a0891e", // Infrastructure
  "/images/highrise-scaffold.webp", // Construction (RGS)
  "photo-1544197150-b99a580bb7a8", // Telecom & IT
  "photo-1542838132-92c53300491e", // Food industry
  "/images/offshore-night.webp", // Marine & offshore
];
export function Tamimi({ t }: { t: Dict }) {
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();
  return (
    <section id="group" className="relative overflow-hidden bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="group-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="theme-dark relative overflow-hidden rounded-md">
          <img src={unsplash("/images/riyadh-skyline.webp", 2000)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20 rtl:bg-gradient-to-l" />
          <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.3fr_auto] lg:items-end lg:p-16">
            <div>
              <h2 id="group-title" className="t-h2">
                <RiseLines lines={[t.tamimi.title]} inViewOnly />
              </h2>
              <p className="t-lead mt-6 text-bone/85">{t.tamimi.body}</p>
            </div>
            <div className="flex items-end gap-6">
              <span className="flex h-28 w-28 items-center justify-center rounded-md bg-white p-3">
                <img src="/images/logo-tamimi.webp" alt="Tamimi Group logo" loading="lazy" className="max-h-full max-w-full object-contain" />
              </span>
              <p className="leading-none">
                <span className="block font-display text-7xl font-extrabold text-amber">15</span>
                <span className="text-sm text-bone">{t.tamimi.sectorsLabel}</span>
              </p>
            </div>
          </div>
        </div>
        <ul className="theme-dark mt-px hidden grid-cols-2 gap-px overflow-hidden rounded-b-md bg-steel-700 sm:grid sm:grid-cols-3 lg:grid-cols-5" onPointerLeave={() => setActive(null)}>
          {t.tamimi.sectors.map((s, i) => {
            const on = active === i;
            const isRgs = s === "Construction" || s === "الإنشاءات";
            return (
              <motion.li
                key={s}
                onPointerEnter={() => setActive(i)}
                className={`group relative flex min-h-[150px] items-end overflow-hidden px-5 py-4 lg:min-h-[180px] ${isRgs ? "text-black" : ""}`}
                initial={reduce ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
              >
                <img
                  src={unsplash(SECTOR_IMAGES[i] ?? SECTOR_IMAGES[0], 600)}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-700 ease-out ${on ? "scale-105" : "scale-100"} ${isRgs || on ? "grayscale-0" : "grayscale-[60%]"}`}
                />
                <span
                  className={`absolute inset-0 transition-opacity duration-500 ${isRgs ? "bg-gradient-to-t from-amber via-amber/85 to-amber/30" : "bg-gradient-to-t from-black via-black/70 to-black/25"} ${!isRgs && on ? "opacity-80" : "opacity-100"}`}
                  aria-hidden
                />
                <span className="relative flex items-center gap-3">
                  <span className={`h-2 w-2 shrink-0 rounded-full transition-colors ${isRgs ? "bg-black" : on ? "bg-amber" : "bg-bone/50"}`} aria-hidden />
                  <span className={`leading-tight ${isRgs ? "font-semibold" : on ? "text-bone" : "text-bone/85"}`}>
                    {s}
                    {isRgs && <span className="ms-2 font-display text-xl font-extrabold">RGS</span>}
                  </span>
                </span>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Careers ---------- */
export function Careers({ t, locale }: { t: Dict; locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.5], reduce ? [1, 1] : [0.82, 1]);
  const radius = useTransform(scrollYProgress, [0, 0.5], reduce ? [6, 6] : [48, 6]);
  return (
    <section id="careers" ref={ref} className="bg-black py-10 sm:px-5" aria-labelledby="careers-title">
      <motion.div className="theme-dark relative mx-auto max-w-[1600px] overflow-hidden" style={{ scale, borderRadius: radius }}>
        <img src={unsplash("/images/scaffold-tower-crew.webp", 2000)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative grid gap-12 px-5 py-16 sm:px-12 lg:grid-cols-[1.2fr_1fr] lg:px-20 lg:py-20">
          <div>
            <h2 id="careers-title" className="t-h2">
              <RiseLines lines={[t.careers.title]} inViewOnly />
            </h2>
            <p className="t-lead mt-8 text-bone/80">{t.careers.body}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href={`/${locale}/careers`} className="inline-flex h-14 items-center rounded-full border border-bone px-8 transition-colors hover:border-amber hover:text-amber">
                {t.careers.more}
              </Link>
              <Magnetic>
                <a href="mailto:info@rgsksa.com?subject=Careers%20at%20RGS" className="inline-flex h-14 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
                  {t.careers.cta}
                </a>
              </Magnetic>
            </div>
          </div>
          <figure className="self-end border-s-4 border-amber ps-6">
            <blockquote lang="en" dir="ltr" className="text-left rtl:text-right font-display text-3xl font-bold leading-tight sm:text-4xl">
              “{t.careers.quote}”
            </blockquote>
            <figcaption className="mt-5 text-sm text-bone/85">
              <span className="text-bone">{t.careers.who}</span>, {t.careers.role}
            </figcaption>
          </figure>
        </div>
      </motion.div>
    </section>
  );
}
