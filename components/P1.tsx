"use client";

import Link from "next/link";
import { useState } from "react";
import { unsplash, type Dict, type Locale } from "@/content";
import { getP1 } from "@/content/p1";
import { RiseLines } from "./fx";
import { Reveal, SectionHead } from "./Page";
import { Illus } from "./Illus";
import { CertBadge } from "./Sections";

const Arrow = () => (
  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">
    →
  </span>
);

const btn =
  "group inline-flex h-12 items-center gap-2 rounded-full border border-bone px-6 text-sm transition-colors hover:border-amber hover:bg-amber hover:text-black";

/* ---------- Why choose RGS: numbered differentiators, last cell is the call to action ---------- */
export function WhyChoose({ t, locale }: { t: Dict; locale: Locale }) {
  const w = getP1(locale).why;
  const items = w.items.filter((x) => x.verified);
  return (
    <section id="why-rgs" className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="why-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="why-title" title={w.title} lead={w.lead} />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x, i) => (
            <Reveal as="li" key={x.name} delay={(i % 4) * 0.06} className="flex flex-col bg-steel-900 p-7 sm:p-8">
              <span className="font-mono text-xs text-amber tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-xl font-semibold leading-tight">{x.name}</h3>
              <p className="mt-3 text-bone/70">{x.body}</p>
            </Reveal>
          ))}
          {items.length % 4 !== 0 && (
            <li className="flex bg-amber" style={{ gridColumn: `span ${4 - (items.length % 4)} / span ${4 - (items.length % 4)}` }}>
              <Link href={`/${locale}/contact`} className="group flex w-full flex-col justify-between gap-8 p-7 text-black sm:p-8">
                <span className="text-sm font-semibold text-black/70">{t.quote.title}</span>
                <span className="flex items-center justify-between gap-3 text-xl font-semibold">
                  {t.nav.quote}
                  <Arrow />
                </span>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

/* A line drawing of a scaffold elevation with dimension marks, used where real drawings will go */
function Drawing() {
  const xs = [40, 130, 220, 310, 400];
  const ys = [40, 110, 180, 250, 320];
  return (
    <svg viewBox="0 0 460 380" className="h-full w-full" style={{ direction: "ltr" }} aria-hidden>
      <defs>
        <pattern id="eng-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="currentColor" strokeOpacity="0.08" />
        </pattern>
      </defs>
      <rect width="460" height="380" fill="url(#eng-grid)" />
      {xs.map((x) => (
        <line key={`s${x}`} x1={x} y1={ys[0]} x2={x} y2={350} stroke="currentColor" strokeWidth="3" />
      ))}
      {ys.map((y) => (
        <line key={`l${y}`} x1={xs[0]} y1={y} x2={xs[4]} y2={y} stroke="currentColor" strokeWidth="2.5" />
      ))}
      {[0, 2].map((b) => (
        <line key={`b${b}`} x1={xs[b]} y1={ys[4]} x2={xs[b + 1]} y2={ys[1]} stroke="var(--color-amber)" strokeWidth="2" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={`p${i}`} x={xs[i] - 10} y="350" width="20" height="6" fill="currentColor" />
      ))}
      <line x1="430" y1={ys[0]} x2="430" y2="350" stroke="var(--color-amber)" strokeDasharray="4 4" />
      <text x="438" y="200" fontSize="12" fill="currentColor" opacity="0.6" transform="rotate(90 438 200)">
        H
      </text>
      <line x1={xs[0]} y1="368" x2={xs[1]} y2="368" stroke="var(--color-amber)" />
      <text x="78" y="378" fontSize="11" fill="currentColor" opacity="0.6">
        L
      </text>
    </svg>
  );
}

/* ---------- Engineering teaser on the homepage ---------- */
export function EngineeringTeaser({ locale }: { locale: Locale }) {
  const e = getP1(locale).engineering;
  const caps = e.caps.filter((c) => c.verified);
  return (
    <section className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="eng-title">
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <h2 id="eng-title" className="t-h2">
            <RiseLines lines={[e.teaserTitle]} inViewOnly />
          </h2>
          <p className="t-lead mt-6 text-bone/75">{e.teaserBody}</p>
          <ul className="mt-8 border-t border-steel-700">
            {caps.map((c) => (
              <li key={c.name} className="flex items-center gap-4 border-b border-steel-700 py-4">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber" aria-hidden />
                <span className="text-lg">{c.name}</span>
              </li>
            ))}
          </ul>
          <Link href={`/${locale}/engineering`} className={`${btn} mt-8`}>
            {e.teaserCta}
            <Arrow />
          </Link>
        </div>
        <Reveal className="aspect-[46/38] rounded-md border border-steel-700 bg-steel-900 p-4 text-bone/80">
          <Drawing />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Industries: photo tiles ---------- */
export function IndustriesGrid({ t, locale, teaser = false }: { t: Dict; locale: Locale; teaser?: boolean }) {
  const x = getP1(locale).industries;
  const names = Object.fromEntries(t.services.items.map((s) => [s.slug, s.name]));
  const body = (
    <ul className={`grid sm:grid-cols-2 lg:grid-cols-3 ${teaser ? "mt-10 gap-2 sm:mt-14 sm:gap-4" : "mt-14 gap-4"}`}>
      {x.items.map((it, i) => (
        <Reveal as="li" key={it.id} delay={(i % 3) * 0.06}>
          <div id={teaser ? undefined : it.id} className="group relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-md border border-steel-700 bg-steel-900">
            <div className={`theme-dark relative aspect-[16/10] overflow-hidden ${teaser ? "hidden sm:block" : ""}`}>
              <img src={unsplash(it.image, 960)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
              <Illus src={it.image} />
            </div>
            <div className={`flex flex-1 flex-col ${teaser ? "p-4 sm:p-6" : "p-6"}`}>
              <h3 className="text-xl font-semibold">
                <Link href={`/${locale}/industries/${it.id}`} className="after:absolute after:inset-0 hover:text-amber">
                  {it.name}
                </Link>
              </h3>
              <p className={`mt-2 text-bone/70 ${teaser ? "text-sm sm:text-base" : ""}`}>{it.body}</p>
              {!teaser && (
                <div className="mt-6">
                  <p className="text-sm text-galv">{x.solutions}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {it.services.map((s) => (
                      <li key={s}>
                        <Link href={`/${locale}/services/${s}`} className="relative z-10 inline-flex min-h-9 items-center rounded-full border border-steel-600 px-3 text-sm hover:border-amber hover:text-amber">
                          {names[s]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      ))}
    </ul>
  );
  if (!teaser) return <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={x.title}><div className="mx-auto max-w-[1440px]">{body}</div></section>;
  return (
    <section id="industries" className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="ind-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="ind-title" title={x.teaserTitle} lead={x.lead} />
        {body}
      </div>
    </section>
  );
}

/* ---------- Equipment: what we can mobilise ---------- */
function EquipmentRows({ t, locale, compact }: { t: Dict; locale: Locale; compact?: boolean }) {
  const q = getP1(locale).equipment;
  const showCapacity = q.rows.some((r) => r.verified && r.capacity);
  const svc = new Set(t.services.items.map((s) => s.slug));
  return (
    <div className="overflow-hidden rounded-md border border-steel-700">
      <table className="w-full text-start">
        <thead className={compact ? "sr-only" : "bg-steel-800 text-sm text-galv"}>
          <tr>
            <th scope="col" className="px-5 py-4 text-start font-medium">{q.tableName}</th>
            <th scope="col" className="px-5 py-4 text-start font-medium">{q.tableSupply}</th>
            {showCapacity && <th scope="col" className="px-5 py-4 text-start font-medium">{q.tableCapacity}</th>}
          </tr>
        </thead>
        <tbody>
          {q.rows.map((r) => (
            <tr key={r.name} className={`border-t border-steel-700 ${compact ? "first:border-t-0" : ""}`}>
              <th scope="row" className="w-[34%] px-5 py-5 text-start align-top text-lg font-semibold">
                {r.slug && svc.has(r.slug) ? (
                  <Link href={`/${locale}/services/${r.slug}`} className="hover:text-amber">
                    {r.name}
                  </Link>
                ) : (
                  r.name
                )}
              </th>
              <td className="px-5 py-5 align-top text-bone/75">{r.supply}</td>
              {showCapacity && <td className="px-5 py-5 align-top font-semibold">{r.verified ? r.capacity : ""}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EquipmentTeaser({ t, locale }: { t: Dict; locale: Locale }) {
  const q = getP1(locale).equipment;
  return (
    <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="equip-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead id="equip-title" title={q.teaserTitle} lead={q.lead} />
        <div className="mt-12">
          <EquipmentRows t={t} locale={locale} compact />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/${locale}/equipment`} className={btn}>
            {q.teaserCta}
            <Arrow />
          </Link>
          <Link href={`/${locale}/rental`} className="group inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm text-bone/80 hover:text-amber">
            {q.rentalCta}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function EquipmentPage({ t, locale }: { t: Dict; locale: Locale }) {
  const q = getP1(locale).equipment;
  return (
    <>
      <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={q.title}>
        <div className="mx-auto max-w-[1440px]">
          <EquipmentRows t={t} locale={locale} />
          <p className="mt-4 text-sm text-galv">{q.capacityNote}</p>
          {q.datasheets.length > 0 && (
            <div className="mt-14">
              <h2 className="t-h3">{q.datasheetsTitle}</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {q.datasheets.map((d) => (
                  <li key={d.file}>
                    <a href={d.file} className="flex min-h-14 items-center justify-between rounded-md border border-steel-700 px-5 hover:border-amber" download>
                      {d.name} <span className="text-sm text-galv">PDF</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
      <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="rent-title">
        <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <h2 id="rent-title" className="t-h2">{q.rentalTitle}</h2>
            <p className="t-lead mt-5 text-bone/75">{q.rentalBody}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href={`/${locale}/rental`} className="group inline-flex h-12 items-center gap-2 rounded-full bg-amber px-6 text-sm font-semibold text-black hover:bg-bone">
              {q.rentalCta}
              <Arrow />
            </Link>
            <Link href={`/${locale}/contact?enquiry=availability#enquiry`} className={btn}>
              {q.availabilityCta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- Engineering page ---------- */
export function EngineeringCaps({ locale }: { locale: Locale }) {
  const e = getP1(locale).engineering;
  const caps = e.caps.filter((c) => c.verified);
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby="caps-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <h2 id="caps-title" className="t-h2">{e.capsTitle}</h2>
            <Reveal className="mt-10 aspect-[46/38] rounded-md border border-steel-700 bg-steel-900 p-4 text-bone/80">
              <Drawing />
            </Reveal>
          </div>
          <ol className="border-t border-steel-700">
            {caps.map((c, i) => (
              <Reveal as="li" key={c.name} delay={i * 0.04} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-steel-700 py-7">
                <span className="font-mono text-sm text-amber tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl font-semibold">{c.name}</h3>
                  <p className="mt-2 text-bone/70">{c.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function ConsultBand({ locale }: { locale: Locale }) {
  const e = getP1(locale).engineering;
  return (
    <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="consult-title">
      <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <h2 id="consult-title" className="t-h2">{e.consultTitle}</h2>
          <p className="t-lead mt-5 text-bone/75">{e.consultBody}</p>
        </div>
        <div className="lg:justify-self-end">
          <Link href={`/${locale}/contact?enquiry=consult#enquiry`} className="group inline-flex h-14 items-center gap-2 rounded-full bg-amber px-7 font-semibold text-black hover:bg-bone">
            {e.consultCta}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Certifications centre ---------- */
export function CertificationsPage({ locale }: { locale: Locale }) {
  const c = getP1(locale).certifications;
  const cats = c.categories.filter((k) => c.items.some((i) => i.cat === k.key));
  const [active, setActive] = useState<string | null>(null);
  const shown = cats.filter((k) => !active || k.key === active);
  return (
    <section className="bg-black px-5 pb-16 sm:px-8 lg:pb-20" aria-label={c.title}>
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap gap-2" role="group" aria-label={c.title}>
          {[{ key: null as string | null, name: locale === "ar" ? "الكل" : "All" }, ...cats].map((k) => (
            <button
              key={k.key ?? "all"}
              type="button"
              aria-pressed={active === k.key}
              onClick={() => setActive(k.key)}
              className={`h-11 rounded-full border px-5 text-sm transition-colors ${active === k.key ? "border-amber bg-amber font-semibold text-black" : "border-steel-600 text-bone/80 hover:border-bone"}`}
            >
              {k.name}
            </button>
          ))}
        </div>
        {shown.map((k) => (
          <div key={k.key} className="mt-14">
            <h2 className="t-h3">{k.name}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {c.items
                .filter((i) => i.cat === k.key)
                .map((i) => {
                  const facts = ([
                    [c.issuer, i.issuer],
                    [c.number, i.number],
                    [c.scope, i.scope],
                    [c.valid, i.expiry],
                  ] as [string, string][]).filter(([, v]) => v);
                  return (
                    <li key={i.name} className="flex gap-5 rounded-md border border-steel-700 bg-steel-900 p-6">
                      <CertBadge c={{ name: i.name.startsWith("ISO") ? i.name : i.name.split(" ")[0], detail: i.body, logo: i.logo, placeholder: false }} />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-xl font-semibold">{i.name}</h3>
                        <p className="mt-1 text-bone/70">{i.body}</p>
                        {facts.length > 0 && (
                          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                            {facts.map(([kk, v]) => (
                              <div key={kk} className="contents">
                                <dt className="text-galv">{kk}</dt>
                                <dd dir="auto">{v}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        <a href="#prequal" className="group mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-amber">
                          {c.request}
                          <Arrow />
                        </a>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Brochures and prequalification band ---------- */
export function ResourcesBand({ locale }: { locale: Locale }) {
  const r = getP1(locale).resources;
  return (
    <section className="border-t border-steel-700 bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="res-title">
      <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <h2 id="res-title" className="t-h2">{r.title}</h2>
          <p className="t-lead mt-5 text-bone/75">{r.body}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link href={`/${locale}/brochures`} className={btn}>
            {r.brochures}
            <Arrow />
          </Link>
          <Link href={`/${locale}/contact#prequal`} className="group inline-flex h-12 items-center gap-2 rounded-full bg-amber px-6 text-sm font-semibold text-black hover:bg-bone">
            {r.prequal}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- About: GM message and history, shown once RGS confirms them ---------- */
export function GmMessage({ locale }: { locale: Locale }) {
  const a = getP1(locale).about;
  if (!a.gm.verified || !a.gm.body.length) return null;
  return (
    <section className="bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="gm-title">
      <div className="mx-auto max-w-[1440px]">
        <p id="gm-title" className="text-sm text-galv">{a.gmTitle}</p>
        <blockquote className="mt-6">
          <p className="t-h2 max-w-[20ch]">{a.gm.headline}</p>
          <div className="mt-8 max-w-3xl space-y-5 text-lg text-bone/80">
            {a.gm.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <footer className="mt-8">
            <span className="font-semibold">{a.gm.name}</span>
            <span className="text-galv"> · {a.gm.title}</span>
          </footer>
        </blockquote>
      </div>
    </section>
  );
}

export function History({ locale }: { locale: Locale }) {
  const a = getP1(locale).about;
  const items = a.history.filter((h) => h.verified);
  if (!items.length) return null;
  return (
    <section id="history" className="bg-black px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="history-title">
      <div className="mx-auto max-w-[1440px]">
        <h2 id="history-title" className="t-h2">{a.historyTitle}</h2>
        <ol className="mt-12 border-s border-steel-700">
          {items.map((h) => (
            <li key={h.year + h.text} className="relative ps-8 pb-10">
              <span className="absolute -start-1.5 top-1.5 h-3 w-3 rounded-full bg-amber" aria-hidden />
              <p className="font-display text-2xl font-bold">{h.year}</p>
              <p className="mt-2 max-w-2xl text-bone/75">{h.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
