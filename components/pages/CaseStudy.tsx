"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { projectServices, projectSlugs, unsplash, type CasesDict, type Dict, type Locale, type PagesDict } from "@/content";
import { Reveal, SectionHead } from "../Page";
import { Magnetic } from "../fx";
import { Illus } from "../Illus";

const ease = [0.16, 1, 0.3, 1] as const;

export function CaseStudy({ t, p, c, locale, index }: { t: Dict; p: PagesDict; c: CasesDict; locale: Locale; index: number }) {
  const pr = t.projects.items[index];
  const cs = c.items[index];
  const L = c.labels;
  const reduce = useReducedMotion();
  const names = Object.fromEntries(t.services.items.map((s) => [s.slug, s]));
  const svc = (projectServices[index] ?? []).map((slug) => names[slug]).filter(Boolean);
  const gallery = cs.gallery.filter((g) => g !== pr.image); // the header already shows the main photo
  const n = t.projects.items.length;
  const prev = (index - 1 + n) % n;
  const next = (index + 1) % n;

  // Only facts RGS has supplied are shown; empty ones are hidden until confirmed
  const facts: [string, string][] = ([
    [L.client, cs.client],
    [L.location, pr.place],
    [L.sector, pr.sector],
    [L.scale, cs.scale],
    [L.duration, cs.duration],
    [L.peakCrew, cs.peakCrew],
  ] as [string, string | null][]).filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <>
      {/* key facts */}
      <section className="bg-black px-5 sm:px-8" aria-label={L.caseStudy}>
        <div className="mx-auto max-w-[1440px]">
          <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-md bg-steel-700 md:grid-cols-3 ${facts.length > 3 ? "xl:grid-cols-6" : ""}`}>
            {facts.map(([k, v], i) => (
              <motion.div
                key={k}
                className="bg-steel-900 p-5 sm:p-6"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.6, ease }}
              >
                <dt className="text-xs uppercase tracking-wider text-galv">{k}</dt>
                <dd className="mt-2 text-lg leading-snug text-bone">{v}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>

      {/* challenge */}
      <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="cs-challenge">
        <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="cs-challenge" className="t-h2">{L.challenge}</h2>
          <Reveal>
            <p className="t-lead text-bone/85">{cs.challenge}</p>
          </Reveal>
        </div>
      </section>

      {/* approach: shown once RGS confirms the narrative */}
      {cs.verified && (
        <>
      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="cs-approach">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead id="cs-approach" title={L.approach} />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-md bg-steel-700 md:grid-cols-2">
            {cs.approach.map((s, i) => (
              <Reveal as="li" key={s.title} className="bg-steel-900 p-7 sm:p-9">
                <span className="font-display text-5xl font-extrabold text-amber">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-h3 mt-4">{s.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-bone/75">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
        </>
      )}

      {/* gallery */}
      <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="cs-gallery">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead id="cs-gallery" title={L.gallery} />
          <div className={`mt-12 grid gap-5 ${gallery.length >= 3 ? "md:grid-cols-[1.4fr_1fr] md:grid-rows-2" : "md:grid-cols-2"}`}>
            {gallery.map((src, i) => (
              <motion.figure
                key={src}
                className={`relative overflow-hidden rounded-md bg-steel-800 ${i === 0 && gallery.length >= 3 ? "aspect-[4/3] md:row-span-2 md:aspect-auto" : "aspect-[4/3]"}`}
                initial={reduce ? false : { clipPath: "inset(12% 0 0 0)", opacity: 0 }}
                whileInView={{ clipPath: "inset(0% 0 0 0)", opacity: 1 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 1, delay: i * 0.1, ease }}
              >
                <img
                  src={unsplash(src, i === 0 ? 1600 : 900)}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full ${src.includes("/render-") ? "bg-[radial-gradient(circle_at_50%_45%,#f1ede5,#c9c4ba)] object-contain p-8" : "object-cover"}`}
                />
                <Illus src={src} />
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* scope + services + safety */}
      <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby={cs.verified ? "cs-scope" : undefined}>
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-2">
          {cs.verified && (
          <div>
            <h2 id="cs-scope" className="t-h3">{L.scope}</h2>
            <ul className="mt-6 divide-y divide-steel-700 border-y border-steel-700">
              {cs.scope.map((s) => (
                <li key={s} className="flex gap-4 py-4 text-lg text-bone/85">
                  <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-amber" aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          )}
          <div className="space-y-12">
            <div>
              <h2 className="t-h3">{L.services}</h2>
              <ul className="mt-6 flex flex-wrap gap-3">
                {svc.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/${locale}/services/${s.slug}`} className="inline-flex h-12 items-center rounded-full border border-steel-600 px-5 transition-colors hover:border-amber hover:text-amber">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {cs.verified && (
            <div className="rounded-md border border-tag-green/30 bg-tag-green/[0.06] p-7">
              <h2 className="flex items-center gap-3 text-lg font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-tag-green" aria-hidden />
                {L.safety}
              </h2>
              <p className="mt-3 leading-relaxed text-bone/80">{cs.safety}</p>
            </div>
            )}
            <p className="text-sm text-steel-400">{L.note}</p>
          </div>
        </div>
      </section>

      {/* next / prev */}
      <nav className="border-t border-steel-700 bg-black px-5 sm:px-8" aria-label={L.all}>
        <div className="mx-auto grid max-w-[1440px] md:grid-cols-2">
          {[
            { i: prev, label: L.prev, align: "md:border-e md:border-steel-700" },
            { i: next, label: L.next, align: "md:text-end" },
          ].map(({ i, label, align }) => (
            <Link key={label} href={`/${locale}/projects/${projectSlugs[i]}`} className={`group flex items-center gap-6 py-10 ${align} ${label === L.next ? "md:flex-row-reverse md:ps-10" : "md:pe-10"}`}>
              <span className="relative hidden h-24 w-36 shrink-0 overflow-hidden rounded-md sm:block">
                <img src={unsplash(t.projects.items[i].image, 400)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </span>
              <span>
                <span className="block text-sm text-galv">{label}</span>
                <span className="mt-1 block font-display text-2xl font-bold uppercase leading-tight transition-colors group-hover:text-amber">{t.projects.items[i].name}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>

      <section className="bg-black px-5 pb-20 sm:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-center gap-4">
          <Magnetic>
            <Link href={`/${locale}/contact`} className="inline-flex h-14 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
              {L.discuss}
            </Link>
          </Magnetic>
          <Link href={`/${locale}/projects`} className="inline-flex h-14 items-center rounded-full border border-steel-600 px-8 transition-colors hover:border-bone">
            {L.all}
          </Link>
        </div>
      </section>
    </>
  );
}
