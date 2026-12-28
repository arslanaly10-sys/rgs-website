"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { isRender, projectServices, projectSlugs, unsplash, WHATSAPP, type Dict, type Locale, type PagesDict } from "@/content";
import { Reveal, SectionHead } from "../Page";
import { ProjectCard } from "../Sections";
import { RiseLines } from "../fx";
import { Illus } from "../Illus";

const ease = [0.16, 1, 0.3, 1] as const;

export function ServicesIndex({ t, p, locale }: { t: Dict; p: PagesDict; locale: Locale }) {
  const bySlug = Object.fromEntries(t.services.items.map((s) => [s.slug, s]));
  return (
    <div className="bg-black px-5 pb-16 sm:px-8 lg:pb-20">
      <div className="mx-auto max-w-[1440px] space-y-16">
        {p.servicesIndex.groups.map((g, gi) => (
          <section key={g.name} aria-labelledby={`grp-${gi}`}>
            <h2 id={`grp-${gi}`} className="flex items-center gap-4 text-lg text-galv">
              <span className="h-3 w-3 rounded-full bg-amber" aria-hidden />
              {g.name}
            </h2>
            <ul className="mt-6 border-t border-steel-700">
              {g.slugs.map((slug, si) => {
                const s = bySlug[slug];
                return (
                  <li key={slug} className="border-b border-steel-700">
                    <Link href={`/${locale}/services/${slug}`} className="group grid items-center gap-6 py-8 sm:grid-cols-[1fr_auto] sm:py-10">
                      <span className="grid gap-x-6 sm:grid-cols-[3.5rem_1fr]">
                        <span className="font-display text-lg font-semibold text-amber sm:pt-2" dir="ltr">
                          {gi === 0 ? String(si + 1).padStart(2, "0") : ""}
                        </span>
                        <span>
                          <span className="t-h2 block transition-colors duration-300 group-hover:text-amber">{s.name}</span>
                          <span className="mt-3 block max-w-xl text-lg font-medium text-bone">{s.line}</span>
                          <span className="mt-2 block max-w-2xl text-galv">{s.detail}</span>
                          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber">
                            {s.cta}
                            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1">→</span>
                          </span>
                        </span>
                      </span>
                      <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-md sm:w-72 lg:w-[26rem]">
                        <img src={unsplash(s.image, 960)} alt="" loading="lazy" className={`h-full w-full ${isRender(s.image) ? "bg-[radial-gradient(circle_at_50%_45%,#f1ede5,#c9c4ba)] object-contain p-4" : "object-cover"} transition-transform duration-700 group-hover:scale-105`} />
                        <Illus src={s.image} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/* Closing block on the services index: one partner, two ways to start */
export function ServicesClosing({ p, locale }: { p: PagesDict; locale: Locale }) {
  const c = p.servicesIndex.closing;
  return (
    <section className="relative overflow-hidden border-t border-steel-700 bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="svc-closing">
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber">{c.kicker}</p>
          <h2 id="svc-closing" className="t-h2 mt-4 max-w-[16ch]">{c.title}</h2>
        </div>
        <div>
          <p className="t-lead text-galv">{c.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${locale}/contact`} className="inline-flex h-12 items-center rounded-full bg-amber px-6 text-sm font-semibold text-black transition-colors hover:bg-bone">
              {c.primary}
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-full border border-steel-600 px-6 text-sm font-semibold text-bone transition-colors hover:border-amber hover:text-amber"
            >
              {c.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceDetail({ t, p, locale, slug }: { t: Dict; p: PagesDict; locale: Locale; slug: string }) {
  const reduce = useReducedMotion();
  const s = t.services.items.find((x) => x.slug === slug)!;
  const extra = p.serviceDetail.items[slug];
  const related = t.projects.items.map((pr, i) => ({ pr, i })).filter(({ i }) => projectServices[i]?.includes(slug));
  const others = t.services.items.filter((x) => x.slug !== slug);

  return (
    <>
      <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]">
        <div className="mx-auto grid max-w-[1440px] gap-16 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <p className="text-2xl leading-relaxed text-bone/85 sm:text-3xl sm:leading-snug">{s.detail}</p>
            <h2 className="mt-14 text-lg text-galv">{p.serviceDetail.sectorsTitle}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {extra.sectors.map((x) => (
                <li key={x} className="rounded-full border border-steel-600 px-4 py-2 text-sm">
                  {x}
                </li>
              ))}
            </ul>
          </Reveal>
          <div>
            <h2 className="t-h3">{p.serviceDetail.includesTitle}</h2>
            {/* a standard with couplers: one coupler per item */}
            <ol className="relative mt-8 space-y-7 ps-10">
              <motion.span
                aria-hidden
                className="absolute bottom-2 start-[9px] top-2 w-1.5 rounded-full bg-bone"
                initial={reduce ? false : { scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease }}
                style={{ originY: 0 }}
              />
              {extra.includes.map((x, i) => (
                <motion.li
                  key={x}
                  className="relative text-lg leading-snug"
                  initial={reduce ? false : { opacity: 0, x: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.12 }}
                >
                  <motion.span
                    aria-hidden
                    className="absolute -start-10 top-0.5 h-6 w-6 rounded-full border-4 border-black bg-amber"
                    initial={reduce ? false : { scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 500, damping: 16, delay: 0.3 + i * 0.12 }}
                  />
                  {x}
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="svc-process">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="svc-process" className="t-h2">
            <RiseLines lines={[p.serviceDetail.processTitle]} inViewOnly />
          </h2>
          <ol className="g-proc relative mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
            <span aria-hidden className="absolute inset-x-0 top-[22px] hidden h-1 bg-steel-700 md:block" />
            <span aria-hidden className="g-proc-fill absolute inset-x-0 top-[22px] hidden h-1 origin-left bg-amber rtl:origin-right md:block" />
            {t.process.steps.map((st, i) => (
              <Reveal as="li" key={st.name} delay={i * 0.08} className="relative">
                <div>
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-4 border-steel-900 bg-amber font-display text-2xl font-extrabold text-black">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold uppercase">{st.name}</h3>
                  <p className="mt-2 text-galv">{st.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="svc-related">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead id="svc-related" title={p.serviceDetail.projectsTitle} />
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {related.slice(0, 2).map(({ pr, i: idx }, i) => (
                <ProjectCard key={pr.name} p={pr} i={i + 1} href={`/${locale}/projects/${projectSlugs[idx]}`} read={t.projects.read} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-steel-700 bg-black px-5 py-20 sm:px-8" aria-labelledby="svc-more">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-6">
            <h2 id="svc-more" className="t-h3">{p.serviceDetail.more}</h2>
            <Link href={`/${locale}/services`} className="inline-flex min-h-11 items-center text-sm text-galv hover:text-amber">
              {p.common.allServices}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/${locale}/services/${o.slug}`} className="inline-flex h-12 items-center rounded-full border border-steel-600 px-5 transition-colors hover:border-amber hover:text-amber">
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
