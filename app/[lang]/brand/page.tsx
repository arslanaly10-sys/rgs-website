import type { Metadata } from "next";
import Link from "next/link";
import { BayMark, Monogram, TagMark } from "@/components/Logo";
import { COUPLERS, TUBES } from "@/components/logo-geometry";

export const metadata: Metadata = { title: "RGS | Logo concepts", robots: { index: false } };

const palette = [
  { name: "Black", hex: "#000000", use: "Base. The night shift on site.", cls: "bg-black border border-steel-600" },
  { name: "Steel", hex: "#14181C", use: "Surfaces and panels.", cls: "bg-steel-800" },
  { name: "Galvanized", hex: "#8C949B", use: "Secondary text and lines.", cls: "bg-galv" },
  { name: "Bone", hex: "#ECE8DF", use: "Text and tubes.", cls: "bg-bone" },
  { name: "Safety amber", hex: "#FFB81C", use: "Couplers, actions, focus. Nothing else.", cls: "bg-amber" },
  { name: "Tag green", hex: "#2FBF71", use: "Only for the safe-to-use tag.", cls: "bg-tag-green" },
];

const anatomy = [
  { label: "Standard", desc: "The R's spine is a vertical standard, the tube every scaffold starts from." },
  { label: "Ledger", desc: "Horizontals in R, G and S are ledgers, set on a 6-lift grid." },
  { label: "Brace", desc: "The R's leg is a diagonal brace, the tube that keeps a scaffold square." },
  { label: "Coupler", desc: "Amber dots are couplers, the fittings that join it all together." },
];

export default async function Brand({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <div className="min-h-screen bg-black px-5 pb-32 pt-20 sm:px-8" dir="ltr" lang="en">
      <div className="mx-auto max-w-[1280px]">
        <header className="flex h-20 items-center justify-between">
          <Link href={`/${lang}`} className="text-sm text-galv hover:text-amber">Back to the homepage</Link>
          <span className="text-sm text-galv">RGS identity, concepts v1</span>
        </header>

        <section className="grid min-h-[80vh] place-items-center bg-elevation">
          <div className="w-full max-w-3xl text-center">
            <Monogram animate className="mx-auto w-full max-w-2xl" />
            <p className="mt-10 text-lg text-galv">Concept A, recommended: the scaffold-grid monogram.</p>
          </div>
        </section>

        <section className="mt-24 grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="t-h2">Built from real scaffold parts.</h1>
            <p className="t-lead mt-6 text-bone/75">
              Every stroke in the monogram is a tube you&apos;d find on an RGS site. Nothing is decoration, so the mark reads as
              scaffolding to the people who build it, and as a strong, simple RGS to everyone else.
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
            <svg viewBox="-16 -16 154 92" className="w-full" aria-label="Monogram construction grid">
              {Array.from({ length: 7 }, (_, i) => (
                <line key={`h${i}`} x1={-10} x2={132} y1={i * 10} y2={i * 10} stroke="#2c343b" strokeWidth={0.4} />
              ))}
              {Array.from({ length: 15 }, (_, i) => (
                <line key={`v${i}`} y1={-10} y2={70} x1={i * 10 - 8} x2={i * 10 - 8} stroke="#2c343b" strokeWidth={0.4} />
              ))}
              {TUBES.map(([x1, y1, x2, y2], i) => (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ece8df" strokeWidth={7.5} strokeLinecap="round" opacity={0.9} />
              ))}
              {TUBES.map(([x1, y1, x2, y2], i) => (
                <line key={`c${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000" strokeWidth={0.5} />
              ))}
              {COUPLERS.map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r={4.6} fill="#ffb81c" />
              ))}
              <text x={-12} y={78} fill="#8c949b" fontSize={4}>6-lift grid, 10-unit module, tube 7.5u, coupler ø9.2u</text>
            </svg>
          </div>
        </section>

        <section className="mt-28">
          <h2 className="t-h3">On every surface</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="grid aspect-[4/3] place-items-center rounded-md bg-black ring-1 ring-steel-700"><Monogram className="w-3/5" /></div>
            <div className="grid aspect-[4/3] place-items-center rounded-md bg-amber"><Monogram className="w-3/5" tube="#000" coupler="#000" title="RGS on amber" /></div>
            <div className="grid aspect-[4/3] place-items-center rounded-md bg-bone"><Monogram className="w-3/5" tube="#000" coupler="#e08e00" title="RGS on light" /></div>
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
              <Monogram className="h-5 w-auto" showCouplers={false} title="RGS at 20px" />
            </div>
          </div>
          <p className="mt-3 text-sm text-galv">Arabic name shown as a placeholder until RGS confirms its official Arabic trade name.</p>
        </section>

        <section className="mt-28">
          <h2 className="t-h3">Two alternatives</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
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
                <p className="mt-2 text-galv">The monogram punched into a scaffold inspection tag. Puts safety at the centre of the brand.</p>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mt-28">
          <h2 className="t-h3">Colour</h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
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

        <section className="mt-28 grid gap-8 md:grid-cols-3">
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
