"use client";

import Link from "next/link";
import type { Locale } from "@/content";
import { getExtras } from "@/content/extras";
import { Reveal, SectionHead } from "./Page";

/* Every placeholder block carries this, so sample content is never mistaken for the real thing. */
export function SampleTag({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-amber/50 px-3 py-1 text-xs font-semibold text-amber">
      <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden />
      {getExtras(locale).sampleTag}
    </span>
  );
}

/* ---------- Client testimonials (sample until RGS supplies approved quotes) ---------- */
export function Testimonials({ locale }: { locale: Locale }) {
  const x = getExtras(locale).testimonials;
  const items = x.items.filter((q) => q.verified);
  if (!items.length) return null;
  return (
    <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="testimonials-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="testimonials-title" title={x.title} lead={x.lead} />
        <ul className="mt-14 grid gap-5 lg:grid-cols-3">
          {items.map((q, i) => (
            <Reveal as="li" key={q.role} delay={i * 0.08} className="flex flex-col justify-between gap-10 rounded-md border border-steel-700 bg-steel-900 p-8">
              <figure className="flex h-full flex-col justify-between gap-10">
                <blockquote className="text-xl leading-relaxed text-bone/90">
                  <span className="mb-4 block font-display text-6xl leading-none text-amber" aria-hidden>
                    “
                  </span>
                  {q.quote}
                </blockquote>
                <figcaption className="border-t border-steel-700 pt-5 text-sm">
                  <span className="block text-bone">{q.role}</span>
                  <span className="text-galv">{q.org}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- HSE: monthly figures and documents ---------- */
export function HseKpis({ locale }: { locale: Locale }) {
  const x = getExtras(locale).hse;
  const stats = x.stats.filter((s) => s.verified);
  if (!stats.length) return null;
  return (
    <section className="border-t border-steel-700 bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="kpi-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="kpi-title" title={x.statsTitle} lead={x.statsLead} />
        <dl className="mt-14 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col bg-black p-8">
              <dt className="order-2 mt-3 text-galv">{s.label}</dt>
              <dd className="font-display text-6xl font-extrabold text-tag-green" dir="ltr">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function HseDocs({ locale }: { locale: Locale }) {
  const x = getExtras(locale).hse;
  return (
    <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="docs-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="docs-title" title={x.docsTitle} lead={x.docsLead} />
        <ul className="mt-12 border-t border-steel-700">
          {x.docs.map((d) => (
            <li key={d} className="border-b border-steel-700">
              <Link href={`/${locale}/contact#prequal`} className="group flex min-h-16 items-center justify-between gap-6 py-4">
                <span className="flex items-center gap-4 text-lg">
                  <svg viewBox="0 0 20 24" className="h-6 w-5 shrink-0 text-galv transition-colors group-hover:text-amber" aria-hidden>
                    <path d="M2 1h11l5 5v17H2z M13 1v5h5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  </svg>
                  {d}
                </span>
                <span className="inline-flex h-10 shrink-0 items-center rounded-full border border-steel-600 px-5 text-sm transition-colors group-hover:border-amber group-hover:bg-amber group-hover:text-black">
                  {x.request}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Leadership and team (names and photos to come from RGS) ---------- */
export function Team({ locale }: { locale: Locale }) {
  const x = getExtras(locale).team;
  const members = x.members.filter((m) => m.verified);
  if (!members.length) return null;
  return (
    <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="team-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="team-title" title={x.title} lead={x.lead} />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((m, i) => (
            <Reveal as="li" key={m.role} delay={i * 0.06}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-md border border-dashed border-steel-600 bg-steel-900">
                <svg viewBox="0 0 100 125" className="absolute inset-x-0 bottom-0 mx-auto w-3/4 text-steel-700" aria-hidden>
                  <circle cx="50" cy="42" r="20" fill="currentColor" />
                  <path d="M8 125c0-26 19-44 42-44s42 18 42 44z" fill="currentColor" />
                </svg>
                <span className="absolute start-0 top-0 h-1.5 w-1/3 bg-amber" aria-hidden />
              </div>
              <p className="mt-5 font-display text-2xl font-bold uppercase leading-tight">{m.role}</p>
              <p className="mt-1 text-galv">{m.name}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
