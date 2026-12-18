"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { projectServices, projectSlugs, unsplash, type Dict, type Locale } from "@/content";
import { getP1 } from "@/content/p1";
import { getP2, CLIENT_PORTAL_URL, type EnquiryType } from "@/content/p2";
import { KSA_PATH, KSA_VIEW, project } from "@/content/ksa-map";
import { Reveal, SectionHead } from "./Page";
import { ProjectCard } from "./Sections";
import { Illus } from "./Illus";
import { EnquiryForm } from "./Enquiry";

const Arrow = () => (
  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">
    →
  </span>
);

/* ---------- Industry detail ---------- */
export function IndustryDetail({ t, locale, id }: { t: Dict; locale: Locale; id: string }) {
  const p1 = getP1(locale).industries;
  const d = getP2(locale).industry;
  const it = p1.items.find((x) => x.id === id)!;
  const x = d.items[id];
  const svc = t.services.items.filter((s) => it.services.includes(s.slug));
  return (
    <>
      <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20">
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="t-h3">{d.challengesTitle}</h2>
            <ul className="mt-8 border-t border-steel-700">
              {x.challenges.map((c, i) => (
                <Reveal as="li" key={c} delay={i * 0.06} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-steel-700 py-5 text-lg">
                  <span className="font-mono text-sm text-amber tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {c}
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-h3">{d.approachTitle}</h2>
            <p className="t-lead mt-8 text-bone/80">{x.approach}</p>
            <h3 className="mt-12 text-sm text-galv">{d.servicesTitle}</h3>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {svc.map((s) => (
                <li key={s.slug}>
                  <Link href={`/${locale}/services/${s.slug}`} className="group flex min-h-14 items-center justify-between gap-3 rounded-md border border-steel-700 px-5 transition-colors hover:border-amber">
                    <span className="font-semibold">{s.name}</span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/${locale}/contact?type=detailed#quote`} className="group mt-10 inline-flex h-14 items-center gap-2 rounded-full bg-amber px-7 font-semibold text-black hover:bg-bone">
              {d.cta}
              <Arrow />
            </Link>
          </div>
        </div>
      </section>
      {x.projects.length > 0 && (
        <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="ind-projects">
          <div className="mx-auto max-w-[1440px]">
            <SectionHead id="ind-projects" title={d.projectsTitle} />
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {x.projects.slice(0, 4).map((idx, i) => (
                <ProjectCard key={idx} p={t.projects.items[idx]} i={i + 1} href={`/${locale}/projects/${projectSlugs[idx]}`} read={t.projects.read} />
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="border-t border-steel-700 bg-black px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <Link href={`/${locale}/industries`} className="group inline-flex min-h-11 items-center gap-2 text-galv hover:text-amber">
            <span aria-hidden className="rotate-180 rtl:rotate-0">→</span>
            {d.back}
          </Link>
          <ul className="flex flex-wrap gap-2">
            {p1.items
              .filter((o) => o.id !== id)
              .map((o) => (
                <li key={o.id}>
                  <Link href={`/${locale}/industries/${o.id}`} className="inline-flex min-h-10 items-center rounded-full border border-steel-600 px-4 text-sm hover:border-amber hover:text-amber">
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

/* ---------- Saudi coverage map: regions to explore, confirmed pins only ---------- */
const REGION_LABEL: Record<string, [number, number]> = { east: [50.2, 23.6], "central-west": [42.2, 22.6], north: [38.6, 29.6] };
/* Projects published on this site by region (by index in t.projects.items) */
const REGION_PROJECTS: Record<string, number[]> = { east: [0, 1, 2, 3, 4], "central-west": [], north: [] };

export function CoverageMap({ t, locale }: { t: Dict; locale: Locale }) {
  const m = getP2(locale).map;
  const [region, setRegion] = useState("east");
  const pins = m.pins.filter((p) => p.verified);
  // regions appear once they have a published project, so the map never advertises an empty area
  const regions = m.regions.filter((g) => REGION_PROJECTS[g.id]?.length);
  const r = m.regions.find((x) => x.id === region)!;
  const list = REGION_PROJECTS[region].map((i) => ({ i, p: t.projects.items[i] }));
  return (
    <section id="coverage" className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="map-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="map-title" title={m.title} lead={m.lead} />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-start">
          <div className="relative rounded-md border border-steel-700 bg-steel-900 p-4 sm:p-8">
            <svg viewBox={`0 0 ${KSA_VIEW.w} ${KSA_VIEW.h}`} className="h-auto w-full" style={{ direction: "ltr" }} role="img" aria-label={m.title}>
              <path d={KSA_PATH} fill="currentColor" className="text-steel-800" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
              {regions.map((g) => {
                const c = project(...REGION_LABEL[g.id]);
                const on = g.id === region;
                return (
                  <g key={g.id} className="cursor-pointer" onClick={() => setRegion(g.id)}>
                    <circle cx={c.x} cy={c.y} r={on ? 120 : 100} fill="var(--color-amber)" fillOpacity={on ? 0.16 : 0.06} stroke="var(--color-amber)" strokeOpacity={on ? 0.6 : 0.2} strokeDasharray="6 6" style={{ transition: "all .4s" }} />
                    <text x={c.x} y={c.y + 6} textAnchor="middle" fontSize="26" fontWeight="600" fill="currentColor" className={on ? "text-bone" : "text-galv"}>
                      {g.name}
                    </text>
                  </g>
                );
              })}
              {pins.map((p) => {
                const c = project(p.lon, p.lat);
                return (
                  <g key={p.id}>
                    {p.type === "office" ? (
                      <>
                        <circle cx={c.x} cy={c.y} r="22" fill="var(--color-amber)" fillOpacity="0.25">
                          <animate attributeName="r" values="14;30;14" dur="2.4s" repeatCount="indefinite" />
                        </circle>
                        <rect x={c.x - 9} y={c.y - 9} width="18" height="18" fill="var(--color-amber)" stroke="white" strokeWidth="3" />
                      </>
                    ) : (
                      <circle cx={c.x} cy={c.y} r="9" fill="currentColor" className="text-bone" stroke="var(--color-amber)" strokeWidth="4" />
                    )}
                    <text x={c.x - 18} y={c.y - 18} textAnchor="end" fontSize="24" fontWeight="600" fill="currentColor" className="text-bone">
                      {p.type === "office" ? `${p.name} · ${m.headOffice}` : p.name}
                    </text>
                  </g>
                );
              })}
            </svg>
            <ul className="mt-4 flex flex-wrap gap-5 text-sm text-galv">
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 bg-amber" aria-hidden />
                {m.legendOffice}
              </li>
              {pins.some((p) => p.type === "project") && (
                <li className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full border-2 border-amber bg-bone" aria-hidden />
                  {m.legendProject}
                </li>
              )}
            </ul>
          </div>
          <div>
            <div className={`flex-wrap gap-2 ${regions.length > 1 ? "flex" : "hidden"}`} role="tablist" aria-label={m.title}>
              {regions.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={g.id === region}
                  onClick={() => setRegion(g.id)}
                  className={`h-11 rounded-full border px-5 text-sm transition-colors ${g.id === region ? "border-amber bg-amber font-semibold text-black" : "border-steel-600 text-bone/80 hover:border-bone"}`}
                >
                  {g.name}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={region} role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-8">
                <h3 className="t-h3">{r.name}</h3>
                <p className="mt-3 text-bone/75">{r.body}</p>
                <p className="mt-8 text-sm text-galv">{m.projectsIn}</p>
                {list.length ? (
                  <ul className="mt-3 border-t border-steel-700">
                    {list.map(({ i, p }) => (
                      <li key={i} className="border-b border-steel-700">
                        <Link href={`/${locale}/projects/${projectSlugs[i]}`} className="group flex min-h-14 items-center justify-between gap-4 py-3 hover:text-amber">
                          <span>
                            <span className="block font-semibold">{p.name}</span>
                            <span className="text-sm text-galv">{[p.sector, p.place].filter(Boolean).join(" · ")}</span>
                          </span>
                          <Arrow />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-bone/75">{m.none}</p>
                )}
                <dl className="mt-8 text-sm">
                  <dt className="text-galv">{m.contact}</dt>
                  <dd className="mt-1" dir="auto">{m.contactValue}</dd>
                </dl>
                <Link href={`/${locale}/contact?enquiry=survey#enquiry`} className="group mt-6 inline-flex h-12 items-center gap-2 rounded-full border border-bone px-6 text-sm hover:border-amber hover:bg-amber hover:text-black">
                  {m.ask}
                  <Arrow />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Shutdowns & turnarounds ---------- */
export function ShutdownBody({ locale }: { locale: Locale }) {
  const s = getP2(locale).shutdown;
  const caps = s.caps.filter((c) => c.verified);
  return (
    <>
      <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby="sd-caps">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="sd-caps" className="t-h2">{s.capsTitle}</h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-4">
            {caps.map((c, i) => (
              <Reveal as="li" key={c.name} delay={i * 0.06} className="bg-black p-7">
                <span className="block h-3 w-3 rounded-full bg-amber" aria-hidden />
                <h3 className="mt-6 text-xl font-semibold">{c.name}</h3>
                <p className="mt-3 text-bone/70">{c.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="sd-steps">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="sd-steps" className="t-h2">{s.stepsTitle}</h2>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
            <span aria-hidden className="absolute inset-x-0 top-[22px] hidden h-1 bg-steel-700 md:block" />
            {s.steps.map((st, i) => (
              <Reveal as="li" key={st.name} delay={i * 0.08} className="relative">
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-4 border-steel-900 bg-amber font-display text-2xl font-extrabold text-black">{i + 1}</span>
                <h3 className="mt-5 text-xl font-semibold">{st.name}</h3>
                <p className="mt-2 text-galv">{st.body}</p>
              </Reveal>
            ))}
          </ol>
          <Link href={`/${locale}/blog`} className="group mt-12 inline-flex min-h-11 items-center gap-2 font-semibold text-amber">
            {s.blog}
            <Arrow />
          </Link>
        </div>
      </section>
      <section id="shutdown-form" className="scroll-mt-24 bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="sd-form">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="sd-form" className="t-h2">{s.formTitle}</h2>
            <p className="t-lead mt-6 text-bone/75">{s.formLead}</p>
          </div>
          <EnquiryForm locale={locale} kind="shutdown" />
        </div>
      </section>
    </>
  );
}

/* ---------- Vision 2030 ---------- */
export function VisionBody({ locale }: { locale: Locale }) {
  const v = getP2(locale).vision;
  const items = v.items.filter((x) => x.verified);
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={v.title}>
      <div className="mx-auto max-w-[1440px]">
        <ul className="grid gap-px overflow-hidden rounded-md bg-steel-700 md:grid-cols-2">
          {items.map((x, i) => (
            <Reveal as="li" key={x.name} delay={i * 0.08} className="bg-steel-900 p-8 sm:p-10">
              <span className="block h-3 w-3 rounded-full bg-amber" aria-hidden />
              <h2 className="t-h3 mt-6">{x.name}</h2>
              <p className="mt-3 max-w-lg text-lg text-bone/75">{x.body}</p>
            </Reveal>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`/${locale}/careers`} className="group inline-flex h-12 items-center gap-2 rounded-full bg-amber px-6 text-sm font-semibold text-black hover:bg-bone">
            {v.careers}
            <Arrow />
          </Link>
          <Link href={`/${locale}/services/training`} className="group inline-flex h-12 items-center gap-2 rounded-full border border-bone px-6 text-sm hover:border-amber hover:bg-amber hover:text-black">
            {v.training}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Service page extras: gallery, FAQs, datasheet, inline enquiry ---------- */
export function ServiceExtras({ t, locale, slug }: { t: Dict; locale: Locale; slug: string }) {
  const x = getP2(locale);
  const s = t.services.items.find((v) => v.slug === slug)!;
  const faqs = x.faqs[slug] ?? [];
  const sheet = x.docs.datasheets[slug];
  const imgs = Array.from(new Set([s.image, ...t.projects.items.filter((_, i) => projectServices[i]?.includes(slug)).map((p) => p.image)])).slice(0, 4);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      {imgs.length > 1 && (
        <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby="svc-gallery">
          <div className="mx-auto max-w-[1440px]">
            <h2 id="svc-gallery" className="t-h3">{x.galleryTitle}</h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {imgs.map((src) => (
                <li key={src} className="theme-dark relative aspect-[4/3] overflow-hidden rounded-md">
                  <img src={unsplash(src, 960)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <Illus src={src} className="bottom-2 end-2 px-2 py-0.5 text-[0.6rem]" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="svc-faq">
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="svc-faq" className="t-h2">{x.faqTitle}</h2>
            <ul className="mt-10 border-t border-steel-700">
              {faqs.map((f, i) => (
                <li key={f.q} className="border-b border-steel-700">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open === i}
                      aria-controls={`faq-${i}`}
                      onClick={() => setOpen(open === i ? null : i)}
                      className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-start text-lg font-semibold hover:text-amber"
                    >
                      {f.q}
                      <span aria-hidden className={`text-2xl text-amber transition-transform ${open === i ? "rotate-45" : ""}`}>+</span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open === i && (
                      <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <p className="pb-6 text-bone/75">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
            {sheet && (
              <a href={sheet} download className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full border border-bone px-6 text-sm hover:border-amber hover:bg-amber hover:text-black">
                {x.datasheet} <span className="text-galv group-hover:text-black">PDF</span>
              </a>
            )}
          </div>
          <div id="ask" className="scroll-mt-24">
            <h2 className="t-h3">{x.inlineTitle}</h2>
            <div className="mt-8">
              <EnquiryForm locale={locale} kind="quote" service={s.name} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- Contact: other ways to start ---------- */
const TYPES: EnquiryType[] = ["survey", "tender", "consult", "availability", "shutdown"];

export function EnquiryChooser({ locale }: { locale: Locale }) {
  const e = getP2(locale).enquiry;
  const [kind, setKind] = useState<EnquiryType>("survey");
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("enquiry") as EnquiryType | null;
    if (q && TYPES.includes(q)) setKind(q);
  }, []);
  return (
    <section id="enquiry" className="scroll-mt-24 border-t border-steel-700 bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="enq-title">
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 id="enq-title" className="t-h2">{e.title}</h2>
          <p className="t-lead mt-6 text-bone/75">{e.lead}</p>
          <div role="radiogroup" aria-label={e.title} className="mt-8 grid gap-2">
            {TYPES.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={kind === k}
                onClick={() => setKind(k)}
                className={`rounded-xl border p-4 text-start transition-colors ${kind === k ? "border-amber bg-amber/10" : "border-steel-700 hover:border-steel-400"}`}
              >
                <span className="block font-semibold">{e.types[k].name}</span>
                <span className="mt-1 block text-sm text-galv">{e.types[k].line}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="t-h3">{e.types[kind].name}</h3>
          <div className="mt-6">
            <EnquiryForm key={kind} locale={locale} kind={kind} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Company documents (each slot appears once its PDF is added) ---------- */
export function DocSlots({ locale }: { locale: Locale }) {
  const d = getP2(locale).docs;
  const items = d.items.filter((x) => x.file);
  if (!items.length) return null;
  return (
    <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="docs-slots">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="docs-slots" title={d.title} lead={d.lead} />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x) => (
            <li key={x.id}>
              <a href={x.file} download className="group flex min-h-16 items-center justify-between rounded-md border border-steel-700 px-5 hover:border-amber">
                <span className="font-semibold">{x.name}</span>
                <span className="text-sm text-galv">PDF</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Client portal: coming soon ---------- */
export function PortalBody({ locale }: { locale: Locale }) {
  const x = getP2(locale).portal;
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby="portal-features">
      <div className="mx-auto max-w-[1440px]">
        <p className="inline-flex rounded-full bg-amber px-4 py-1.5 text-sm font-semibold text-black">{x.badge}</p>
        {CLIENT_PORTAL_URL && (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={CLIENT_PORTAL_URL} target="_blank" rel="noopener" className="group inline-flex h-14 items-center gap-2 rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
              {x.open}
              <Arrow />
            </a>
            <p className="max-w-xl text-sm text-bone/70">{x.demoNote}</p>
          </div>
        )}
        <h2 id="portal-features" className="t-h2 mt-14">{x.featuresTitle}</h2>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-3">
          {x.features.map((f, i) => (
            <Reveal as="li" key={f.name} delay={(i % 3) * 0.06} className="bg-steel-900 p-7">
              <h3 className="text-xl font-semibold">{f.name}</h3>
              <p className="mt-2 text-bone/70">{f.body}</p>
            </Reveal>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <p className="text-bone/80">{x.notify}</p>
          <Link href={`/${locale}/contact?enquiry=consult#enquiry`} className="group inline-flex h-12 items-center gap-2 rounded-full border border-bone px-6 text-sm hover:border-amber hover:bg-amber hover:text-black">
            {x.notifyCta}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
