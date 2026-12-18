import type { Metadata } from "next";
import Link from "next/link";
import { BayMark, GridMonogram, Monogram, TagMark } from "@/components/Logo";
import { WORD_BRACES, WORD_LETTERS, WORD_RAIL, WORD_SLANTS } from "@/components/logo-geometry";

export const metadata: Metadata = { title: "RGS | Logo concepts", robots: { index: false } };

const palette = [
  { name: "White", hex: "#FFFFFF", use: "Page background, as on rgsksa.com.", cls: "bg-black border border-steel-600" },
  { name: "Mist", hex: "#F3F4F6", use: "Panels and alternate sections.", cls: "bg-steel-800 border border-steel-700" },
  { name: "Slate", hex: "#4B5563", use: "Secondary text.", cls: "bg-galv" },
  { name: "Ink", hex: "#111827", use: "Headings and body text.", cls: "bg-bone" },
  { name: "Rail amber", hex: "#FFB81C", use: "The guardrail over the RGS wordmark. Logo only.", cls: "bg-rail" },
  { name: "Action amber", hex: "#B45309", use: "Buttons, links and focus. Same amber family as the rail; passes 4.5:1 on white and under white text.", cls: "bg-amber" },
  { name: "Footer brown", hex: "#2A1405", use: "The amber-to-brown footer gradient.", cls: "bg-[#2A1405]" },
  { name: "Tag green", hex: "#15803D", use: "Only for the safe-to-use tag.", cls: "bg-tag-green" },
];

const anatomy = [
  { label: "Rail", desc: "The amber bar over the name is a guardrail, the first thing on every working platform." },
  { label: "Braces", desc: "Three triangles punched out of the R's spine are the brace pattern of a scaffold bay." },
  { label: "Weight", desc: "Heavy, even strokes read at a glance on a hoarding, a hard hat or a truck door." },
  { label: "Slant", desc: "Every cut end shares the rail's slant, so the name leans forward and moves." },
];

export default async function Brand({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <div className="min-h-screen bg-black px-5 pb-32 pt-20 sm:px-8" dir="ltr" lang="en">
      <div className="mx-auto max-w-[1280px]">
        <header className="flex h-20 items-center justify-between">
          <Link href={`/${lang}`} className="text-sm text-galv hover:text-amber">Back to the homepage</Link>
          <span className="text-sm text-galv">RGS identity, v3 (rgsksa.com colours, RGS wordmark)</span>
        </header>

        <section className="grid min-h-[80vh] place-items-center bg-elevation">
          <div className="w-full max-w-3xl text-center">
            <Monogram animate className="mx-auto w-full max-w-2xl" />
            <p className="mt-10 text-lg text-galv">The RGS wordmark, the primary logo: heavy letters under an amber guardrail, with a braced spine.</p>
          </div>
        </section>

        <section className="mt-16 grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="t-h2">Built like a scaffold.</h1>
            <p className="t-lead mt-6 text-bone/75">
              A bold RGS that keeps the green-and-orange spirit of the original badge, rebuilt with scaffold details. From a
              distance it&apos;s a strong, simple name. Up close, the people who build scaffolds see a guardrail and a braced bay.
            </p>
            <dl className="mt-10 space-y-5">
              {anatomy.map((a) => (
                <div key={a.label} className="grid grid-cols-[7rem_1fr] gap-4">
                  <dt className="font-display text-2xl font-bold text-amber">{a.label}</dt>
                  <dd className="text-bone/75">{a.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-md border border-steel-700 bg-steel-900 p-8">
            <svg viewBox="-4 -4 304 124" className="w-full" aria-label="Wordmark construction grid">
              {[8, 16, 24, 33, 64, 95, 104].map((y) => (
                <line key={`h${y}`} x1={0} x2={296} y1={y} y2={y} stroke="#2c343b" strokeWidth={0.5} />
              ))}
              {[10, 28, 88, 100, 182, 194, 276].map((x) => (
                <line key={`v${x}`} y1={0} y2={110} x1={x} x2={x} stroke="#2c343b" strokeWidth={0.5} />
              ))}
              <defs>
                <mask id="brand-grid" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="120">
                  <rect x="0" y="24" width="300" height="80" fill="#fff" />
                  <path d={WORD_BRACES} fill="#000" />
                  <path d={WORD_SLANTS} fill="#000" />
                </mask>
              </defs>
              <g mask="url(#brand-grid)" fill="none" stroke="#ece8df" strokeWidth={18} opacity={0.9}>
                {WORD_LETTERS.flatMap((l) => l.d).map((d) => <path key={d} d={d} />)}
              </g>
              <g fill="none" stroke="#000" strokeWidth={0.6}>
                {WORD_LETTERS.flatMap((l) => l.d).map((d) => <path key={`c${d}`} d={d} />)}
              </g>
              <path d={WORD_RAIL} fill="#ffb81c" />
              <text x={0} y={117} fill="#8c949b" fontSize={5}>Cap height 80u, stroke 18u, rail 8u at an 8u gap, all cuts at 24°</text>
            </svg>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="t-h3">On every surface</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="grid aspect-[4/3] place-items-center rounded-md bg-black ring-1 ring-steel-700"><Monogram className="w-3/5" /></div>
            <div className="grid aspect-[4/3] place-items-center rounded-md bg-amber"><Monogram className="w-3/5" tube="#000" coupler="#000" title="RGS on amber" /></div>
            <div className="grid aspect-[4/3] place-items-center rounded-md bg-white"><Monogram className="w-3/5" tube="#0B4D2C" coupler="#E0701F" title="RGS in print colours" /></div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
            <div className="flex items-center gap-5 rounded-md bg-steel-900 p-8">
              <Monogram className="h-14 w-auto" />
              <span className="border-s border-steel-600 ps-5 leading-tight">
                <span className="block font-display text-2xl font-bold uppercase">Resa Gulf</span>
                <span className="block font-display text-2xl font-bold uppercase text-galv">Scaffolding</span>
              </span>
            </div>
            <div className="flex items-center justify-end gap-5 rounded-md bg-steel-900 p-8" dir="rtl" lang="ar">
              <Monogram className="h-14 w-auto" />
              <span className="border-s border-steel-600 ps-5 font-arabic text-2xl font-bold leading-snug">
                ريسا الخليج
                <span className="block text-galv">للسقالات</span>
              </span>
            </div>
            <div className="flex items-center justify-center gap-6 rounded-md bg-steel-900 p-8">
              {/* app icon + small-size check */}
              <img src="/icon.svg" alt="App icon" className="h-16 w-16" />
              <Monogram className="h-5 w-auto" title="RGS at 20px" />
            </div>
          </div>
          <p className="mt-3 text-sm text-galv">Arabic name shown as a placeholder until RGS confirms its official Arabic trade name.</p>
        </section>

        <section className="mt-16">
          <h2 className="t-h3">Earlier concepts</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <figure className="rounded-md bg-steel-900 p-10">
              <GridMonogram className="h-24 w-auto" />
              <figcaption className="mt-8">
                <p className="font-display text-2xl font-bold">Concept A: the grid</p>
                <p className="mt-2 text-galv">Every stroke a scaffold tube, amber dots for couplers. Clever, but lighter and harder to read from a distance.</p>
              </figcaption>
            </figure>
            <figure className="rounded-md bg-steel-900 p-10">
              <div className="flex items-center gap-6">
                <BayMark className="h-28 w-28" />
                <span className="font-display text-7xl font-extrabold">RGS</span>
              </div>
              <figcaption className="mt-8">
                <p className="font-display text-2xl font-bold">Concept B: the bay</p>
                <p className="mt-2 text-galv">A single scaffold bay, braced and coupled, beside a plain wordmark. Calm and corporate, works well tiny.</p>
              </figcaption>
            </figure>
            <figure className="rounded-md bg-steel-900 p-10">
              <div className="flex items-center gap-8">
                <TagMark className="h-40 w-auto rotate-[-6deg]" />
                <span className="font-display text-5xl font-extrabold uppercase leading-[0.9]">Resa Gulf<br /><span className="text-galv">Scaffolding</span></span>
              </div>
              <figcaption className="mt-8">
                <p className="font-display text-2xl font-bold">Concept C: the tag</p>
                <p className="mt-2 text-galv">The grid monogram punched into a scaffold inspection tag. Puts safety at the centre of the brand.</p>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="t-h3">Colour</h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {palette.map((c) => (
              <li key={c.hex}>
                <div className={`aspect-square rounded-md ${c.cls}`} />
                <p className="mt-3 font-semibold">{c.name}</p>
                <p className="text-sm text-galv">{c.hex}</p>
                <p className="mt-1 text-sm text-bone/70">{c.use}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 grid gap-8 md:grid-cols-3">
          <div className="rounded-md bg-steel-900 p-8">
            <p className="text-sm text-galv">Display, Big Shoulders</p>
            <p className="mt-4 font-display text-6xl font-extrabold uppercase leading-[0.9]">Green tag or no go.</p>
            <p className="mt-4 text-sm text-galv">Condensed, born from industrial signage. Headlines only.</p>
          </div>
          <div className="rounded-md bg-steel-900 p-8">
            <p className="text-sm text-galv">Text, Instrument Sans</p>
            <p className="mt-4 text-xl leading-relaxed">Planned, built and inspected by crews who treat your site as if their own families worked on it.</p>
          </div>
          <div className="rounded-md bg-steel-900 p-8" dir="rtl" lang="ar">
            <p className="text-sm text-galv">العربية، IBM Plex Sans Arabic</p>
            <p className="mt-4 font-arabic text-4xl font-bold leading-snug">بطاقة خضراء أو لا صعود.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
