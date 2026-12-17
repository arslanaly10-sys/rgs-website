"use client";

import { Prequal } from "../Prequal";
import { getExtras } from "@/content/extras";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { submitLead, track } from "@/lib/track";
import { isRender, projectServices, projectSlugs, unsplash, WHATSAPP, type Dict, type Locale, type PagesDict } from "@/content";
import { Counter, Magnetic } from "../fx";
import { Reveal, SectionHead } from "../Page";
import { Quote } from "../Quote";
import { CertBadge, SafetyTag, Tamimi } from "../Sections";

const ease = [0.16, 1, 0.3, 1] as const;

function FilterChips({ items, active, onPick, label }: { items: string[]; active: number; onPick: (i: number) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((c, i) => (
        <button
          key={c}
          aria-pressed={active === i}
          onClick={() => onPick(i)}
          className={`relative h-11 rounded-full px-5 text-sm transition-colors ${active === i ? "font-semibold text-black" : "border border-steel-600 text-bone/80 hover:border-bone"}`}
        >
          {active === i && <motion.span layoutId={`chip-${label}`} className="absolute inset-0 rounded-full bg-amber" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
          <span className="relative">{c}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Projects ---------- */
export function ProjectsPage({ t, p, locale }: { t: Dict; p: PagesDict; locale: Locale }) {
  const sectors = useMemo(() => [p.projectsPage.all, ...Array.from(new Set(t.projects.items.map((x) => x.sector)))], [t, p]);
  const [active, setActive] = useState(0);
  const names = Object.fromEntries(t.services.items.map((s) => [s.slug, s.name]));
  const list = t.projects.items.map((pr, i) => ({ pr, i })).filter(({ pr }) => active === 0 || pr.sector === sectors[active]);
  return (
    <section className="bg-black px-5 pb-28 sm:px-8" aria-label={p.projectsPage.title}>
      <div className="mx-auto max-w-[1440px]">
        <FilterChips items={sectors} active={active} onPick={setActive} label="sector" />
        <motion.ul layout className="mt-12 grid gap-x-5 gap-y-14 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map(({ pr, i }) => (
              <motion.li
                layout
                key={pr.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease }}
                className="group"
              >
                <article>
                  <Link href={`/${locale}/projects/${projectSlugs[i]}`} tabIndex={-1} aria-hidden className="relative block aspect-[4/3] overflow-hidden rounded-md">
                    <img src={unsplash(pr.image, 1200)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105" />
                    <div className="absolute start-5 top-5 flex gap-2 text-xs">
                      <span className="rounded-full bg-amber px-3 py-1 font-semibold text-black">{pr.sector}</span>
                      <span className="rounded-full bg-black/60 px-3 py-1 text-bone backdrop-blur">{pr.place}</span>
                    </div>
                  </Link>
                  <h2 className="t-h3 mt-6">
                    <Link href={`/${locale}/projects/${projectSlugs[i]}`} className="transition-colors hover:text-amber">
                      {pr.name}
                    </Link>
                  </h2>
                  <p className="mt-3 max-w-xl text-lg text-bone/75">{pr.body}</p>
                  <Link href={`/${locale}/projects/${projectSlugs[i]}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-amber hover:text-bone">
                    {t.projects.read}
                    <span aria-hidden className="rtl:rotate-180">→</span>
                  </Link>
                  <p className="mt-5 text-sm text-galv">{p.projectsPage.services}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {(projectServices[i] ?? []).map((slug) => (
                      <li key={slug}>
                        <Link href={`/${locale}/services/${slug}`} className="inline-flex rounded-full border border-steel-600 px-3 py-1 text-sm hover:border-amber hover:text-amber">
                          {names[slug]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {list.length === 0 && <p className="mt-12 text-galv">{p.projectsPage.empty}</p>}
      </div>
    </section>
  );
}

/* ---------- Safety ---------- */
export function SafetyPage({ t, p }: { t: Dict; p: PagesDict }) {
  const s = p.safetyPage;
  return (
    <>
      <section className="bg-black px-5 pb-28 sm:px-8 lg:pb-36" aria-labelledby="tags-title">
        <div className="mx-auto grid max-w-[1440px] gap-16 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="tags-title" className="t-h2">{s.tagsTitle}</h2>
            <p className="t-lead mt-6 text-bone/75">{s.tagsBody}</p>
            <p className="mt-6 text-sm text-galv">{t.safety.hint}</p>
          </div>
          <div>
            <div className="h-2 rounded-full bg-galv/60" aria-hidden />
            <ul className="grid grid-cols-3 gap-3 sm:gap-5">
              {t.safety.tags.map((tag, i) => (
                <SafetyTag key={tag.title} tag={tag} i={i} />
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-steel-900 px-5 py-24 sm:px-8 lg:py-32" aria-labelledby="principles-title">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead id="principles-title" title={s.principlesTitle} />
          <ul className="mt-14 grid gap-px overflow-hidden rounded-md bg-steel-700 md:grid-cols-2">
            {s.principles.map((x, i) => (
              <Reveal as="li" key={x.name} delay={i * 0.08} className="bg-steel-900 p-8 sm:p-10">
                <span className="block h-3 w-3 rounded-full bg-tag-green" aria-hidden />
                <h3 className="t-h3 mt-6">{x.name}</h3>
                <p className="mt-3 max-w-md text-lg text-bone/70">{x.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-black px-5 py-24 sm:px-8 lg:py-32" aria-labelledby="record-title">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="record-title" className="t-h2">{s.statsTitle}</h2>
          <dl className="mt-12 grid gap-10 md:grid-cols-3">
            {s.stats.map((x) => (
              <div key={x.label} className="flex flex-col border-s border-steel-700 ps-6">
                <dt className="order-2 mt-2 text-galv">{x.label}</dt>
                <dd className="font-display text-7xl font-extrabold sm:text-8xl">
                  <Counter to={x.value} />
                  <span className="text-amber">{x.suffix}</span>
                  <sup className="ms-1 text-base text-galv">*</sup>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-steel-400">{t.stats.note}</p>

          <h2 className="t-h3 mt-24">{s.certsTitle}</h2>
          <ul className="mt-8 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-4">
            {t.safety.certs.map((c) => (
              <li key={c.name} className="bg-black p-7">
                <CertBadge c={c} />
                <p className="mt-6 font-display text-3xl font-bold">
                  {c.name}
                  {c.placeholder && <sup className="ms-1 text-base text-galv">*</sup>}
                </p>
                <p className="mt-2 text-galv">{c.detail}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 flex flex-col gap-6 rounded-md border border-steel-700 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="t-h3">{s.policyTitle}</h2>
              <p className="mt-3 max-w-xl text-bone/70">{s.policyBody}</p>
            </div>
            <a href="mailto:info@rgsksa.com?subject=HSE%20documents%20request" className="inline-flex h-14 shrink-0 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
              {s.policyButton}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- Rental catalogue with a request list ---------- */
export function RentalPage({ p, locale }: { p: PagesDict; locale: Locale }) {
  const r = p.rentalPage;
  const [cat, setCat] = useState(0);
  const ex = getExtras(locale).rental;
  // The list lives in localStorage so it survives page changes and reloads on this device.
  const [picked, setPicked] = useState<Record<string, number>>({});
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("rgs-rental") || "{}");
      if (raw && typeof raw === "object") {
        const ok = Object.fromEntries(Object.entries(raw).filter(([k, v]) => r.items.some((x) => x.id === k) && typeof v === "number" && v > 0).map(([k, v]) => [k, Math.min(999, Math.floor(v as number))]));
        setPicked(ok);
      }
    } catch {}
    loaded.current = true;
  }, [r.items]);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem("rgs-rental", JSON.stringify(picked));
    } catch {}
  }, [picked]);
  const [open, setOpen] = useState(false);
  const cats = [r.all, ...r.categories];
  // While the phone request sheet is open, the floating assistant button would cover it.
  useEffect(() => {
    document.documentElement.dataset.sheet = open ? "open" : "";
    return () => {
      document.documentElement.dataset.sheet = "";
    };
  }, [open]);
  const items = r.items.filter((x) => cat === 0 || x.cat === cat - 1);
  const toggle = (id: string) => {
    if (firstPick.current === null) firstPick.current = Date.now();
    setPicked((s) => {
      const n = { ...s };
      if (n[id]) delete n[id];
      else n[id] = 1;
      return n;
    });
  };
  const setQty = (id: string, q: number) => setPicked((s) => ({ ...s, [id]: Math.max(1, Math.min(999, Math.floor(q) || 1)) }));
  const chosen = r.items.filter((x) => picked[x.id]);
  const line = (x: { id: string; name: string }) => `${x.name} × ${picked[x.id]}`;
  const [who, setWho] = useState({ name: "", phone: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [ref, setRef] = useState("");
  const firstPick = useRef<number | null>(null);
  const waHref = () => {
    const text = [r.waIntro, ...chosen.map((x) => `- ${line(x)}`), who.name ? `\n${r.name}: ${who.name}` : "", who.phone ? `${r.phone}: ${who.phone}` : ""].filter(Boolean).join("\n");
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  };
  const canSend = chosen.length > 0 && who.name.trim().length > 1 && who.phone.replace(/[^\d]/g, "").length >= 6;
  const send = async () => {
    if (!canSend || state === "sending") return;
    setState("sending");
    const res = await submitLead({
      source: "rental",
      locale,
      name: who.name,
      phone: who.phone,
      items: chosen.map(line),
      elapsed: firstPick.current ? Date.now() - firstPick.current : 0,
    });
    if (res.ok && res.delivered) {
      setRef(res.ref ?? "");
      setState("sent");
      setPicked({});
      track("rental_submitted", { locale, items: chosen.length });
    } else {
      setState("failed");
      track("rental_failed", { locale });
    }
  };

  const panel = (
    <div className="rounded-md border border-steel-700 bg-steel-900 p-6">
      <h2 className="t-h3">{r.listTitle}</h2>
      {chosen.length === 0 ? (
        <p className="mt-4 text-galv">{r.listEmpty}</p>
      ) : (
        <ul className="mt-5 space-y-2">
          <AnimatePresence initial={false}>
            {chosen.map((x) => (
              <motion.li
                key={x.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-b border-steel-700 pb-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <span>{x.name}</span>
                  <button onClick={() => toggle(x.id)} className="min-h-8 shrink-0 text-sm text-galv hover:text-tag-red">
                    {r.remove}
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2" role="group" aria-label={`${ex.qty}: ${x.name}`}>
                  <button type="button" aria-label={ex.less} onClick={() => setQty(x.id, picked[x.id] - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-steel-600 text-lg leading-none hover:border-amber">−</button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={999}
                    aria-label={ex.qty}
                    value={picked[x.id]}
                    onChange={(e) => setQty(x.id, Number(e.target.value))}
                    className="h-9 w-16 rounded-md border border-steel-600 bg-black text-center text-bone outline-none focus:border-amber"
                    dir="ltr"
                  />
                  <button type="button" aria-label={ex.more} onClick={() => setQty(x.id, picked[x.id] + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-steel-600 text-lg leading-none hover:border-amber">+</button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {state === "sent" ? (
        <p role="status" className="mt-6 rounded-md border border-tag-green/40 bg-tag-green/10 p-4 text-bone">
          {r.sent.replace("{ref}", ref)}
        </p>
      ) : (
        <>
          {chosen.length > 0 && (
            <div className="mt-6 space-y-3">
              <p className="text-sm font-semibold">{r.contactTitle}</p>
              <input
                aria-label={r.name}
                placeholder={r.name}
                autoComplete="name"
                value={who.name}
                onChange={(e) => setWho((w) => ({ ...w, name: e.target.value }))}
                className="h-12 w-full rounded-md border border-steel-600 bg-black px-4 text-bone outline-none placeholder:text-steel-400 focus:border-amber"
              />
              <input
                aria-label={r.phone}
                placeholder={r.phone}
                type="tel"
                autoComplete="tel"
                dir="ltr"
                value={who.phone}
                onChange={(e) => setWho((w) => ({ ...w, phone: e.target.value }))}
                className="h-12 w-full rounded-md border border-steel-600 bg-black px-4 text-bone outline-none placeholder:text-steel-400 focus:border-amber rtl:text-right"
              />
            </div>
          )}
          <button
            disabled={!canSend || state === "sending"}
            onClick={send}
            className="mt-4 inline-flex h-14 w-full items-center justify-center rounded-full bg-amber font-semibold text-black transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:bg-steel-700 disabled:text-steel-400"
          >
            {state === "sending" ? r.sending : r.send}
          </button>
          {state === "failed" && <p role="alert" className="mt-3 text-sm text-tag-red">{r.failed}</p>}
          {chosen.length > 0 && (
            <a
              href={waHref()}
              target="_blank"
              rel="noopener"
              onClick={() => track("whatsapp_click", { from: "rental", locale })}
              className="mt-3 block text-center text-sm text-galv underline underline-offset-4 hover:text-amber"
            >
              {r.whatsapp}
            </a>
          )}
        </>
      )}
      {chosen.length > 0 && state !== "sent" && (
        <div className="mt-4 flex items-center justify-between text-xs text-steel-400">
          <span>{ex.saved}</span>
          <button type="button" onClick={() => setPicked({})} className="min-h-8 underline underline-offset-4 hover:text-tag-red">
            {ex.clear}
          </button>
        </div>
      )}
      <p className="mt-4 text-xs text-steel-400">{r.note}</p>
    </div>
  );

  return (
    <section className="bg-black px-5 pb-28 sm:px-8" aria-label={r.title}>
      <div className="mx-auto max-w-[1440px]">
        <FilterChips items={cats} active={cat} onPick={setCat} label="category" />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
          <motion.ul layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {items.map((x) => {
                const on = !!picked[x.id];
                return (
                  <motion.li
                    layout
                    key={x.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.45, ease }}
                    className={`group flex flex-col overflow-hidden rounded-md border transition-colors ${on ? "border-amber" : "border-steel-700"}`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img src={unsplash(x.image, 700)} alt="" loading="lazy" className={`h-full w-full transition-transform ${isRender(x.image) ? "bg-[radial-gradient(circle_at_50%_45%,#f1ede5,#c9c4ba)] object-contain p-6" : "object-cover"} duration-700 group-hover:scale-105`} />
                      <span className="absolute start-4 top-4 rounded-full bg-black/70 px-3 py-1 text-xs backdrop-blur">{r.categories[x.cat]}</span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-2xl font-bold uppercase leading-tight">{x.name}</h3>
                      <p className="mt-2 flex-1 text-galv">{x.body}</p>
                      <button
                        onClick={() => toggle(x.id)}
                        aria-pressed={on}
                        className={`mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors ${
                          on ? "bg-amber text-black" : "border border-steel-600 hover:border-amber hover:text-amber"
                        }`}
                      >
                        <motion.span
                          aria-hidden
                          className={`block h-2.5 w-2.5 rounded-full ${on ? "bg-black" : "bg-amber"}`}
                          animate={{ scale: on ? [1, 1.8, 1] : 1 }}
                        />
                        {on ? r.added : r.add}
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
          <aside className="hidden lg:block">
            <div className="sticky top-28">{panel}</div>
          </aside>
        </div>
      </div>

      {/* mobile request bar */}
      <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="mb-2 max-h-[60vh] overflow-y-auto">
              {panel}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex h-14 w-full items-center justify-between rounded-full bg-amber px-6 font-semibold text-black shadow-2xl"
        >
          <span>{r.listTitle}</span>
          <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-black px-2 text-sm text-amber">{chosen.length}</span>
        </button>
      </div>
    </section>
  );
}

/* ---------- Careers ---------- */
export function CareersPage({ t, p }: { t: Dict; p: PagesDict }) {
  const c = p.careersPage;
  return (
    <>
      <section className="bg-black px-5 pb-24 sm:px-8 lg:pb-32" aria-labelledby="why-title">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="why-title" className="t-h2">{c.whyTitle}</h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-md bg-steel-700 sm:grid-cols-2 lg:grid-cols-4">
            {c.why.map((x, i) => (
              <Reveal as="li" key={x.name} delay={i * 0.08} className="bg-black p-8">
                <span className="block h-3 w-3 rounded-full bg-amber" aria-hidden />
                <h3 className="mt-6 font-display text-3xl font-bold uppercase leading-none">{x.name}</h3>
                <p className="mt-3 text-bone/70">{x.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-steel-900 px-5 py-24 sm:px-8 lg:py-32" aria-labelledby="roles-title">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead id="roles-title" title={c.rolesTitle} lead={c.rolesNote} />
          <ul className="mt-12 border-t border-steel-700">
            {c.roles.map((r) => (
              <li key={r.name} className="border-b border-steel-700">
                <a
                  href={`mailto:info@rgsksa.com?subject=${encodeURIComponent(`Application: ${r.name}`)}`}
                  className="group grid items-center gap-3 py-7 sm:grid-cols-[1.4fr_1fr_1fr_auto]"
                >
                  <span className="t-h3 transition-colors group-hover:text-amber">{r.name}</span>
                  <span className="text-galv">{r.place}</span>
                  <span className="text-galv">{r.type}</span>
                  <span className="inline-flex h-11 w-fit items-center rounded-full border border-steel-600 px-5 text-sm transition-colors group-hover:border-amber group-hover:bg-amber group-hover:text-black">
                    {c.apply}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-black px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-end">
          <figure className="border-s-4 border-amber ps-6">
            <blockquote lang="en" className="font-display text-4xl font-bold leading-tight sm:text-5xl">“{t.careers.quote}”</blockquote>
            <figcaption className="mt-5 text-sm text-galv">
              <span className="text-bone">{t.careers.who}</span>, {t.careers.role}
            </figcaption>
          </figure>
          <div className="rounded-md bg-steel-900 p-8 sm:p-10">
            <h2 className="t-h3">{c.applyTitle}</h2>
            <p className="mt-3 text-bone/70">{c.applyBody}</p>
            <div className="mt-8">
              <Magnetic>
                <a href="mailto:info@rgsksa.com?subject=CV%20for%20RGS" className="inline-flex h-14 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
                  {c.applyButton}
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- Media: gallery with a keyboard-friendly viewer ---------- */
export function MediaPage({ t, p }: { t: Dict; p: PagesDict }) {
  const m = p.mediaPage;
  const reduce = useReducedMotion();
  const photos = useMemo(() => {
    const all = [...t.projects.items.map((x) => ({ image: x.image, caption: x.name })), ...t.services.items.map((x) => ({ image: x.image, caption: x.name }))];
    const seen = new Set<string>();
    return all.filter((x) => (seen.has(x.image) ? false : (seen.add(x.image), true)));
  }, [t]);
  const [idx, setIdx] = useState<number | null>(null);
  const step = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);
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
  }, [idx, step]);

  return (
    <>
      <section className="bg-black px-5 pb-24 sm:px-8 lg:pb-32" aria-labelledby="gallery-title">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="gallery-title" className="t-h2">{m.galleryTitle}</h2>
          <p className="mt-3 text-sm text-steel-400">{m.galleryNote}</p>
          <ul className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {photos.map((ph, i) => (
              <Reveal as="li" key={ph.image} delay={(i % 3) * 0.08} className="mb-4 break-inside-avoid">
                <button onClick={() => setIdx(i)} className="group relative block w-full overflow-hidden rounded-md" aria-label={ph.caption}>
                  <img
                    src={unsplash(ph.image, 900)}
                    alt=""
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${i % 3 === 1 ? "aspect-[3/4]" : "aspect-[4/3]"}`}
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-start text-sm opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {ph.caption}
                  </span>
                </button>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-steel-900 px-5 py-24 sm:px-8" aria-labelledby="news-title">
        <div className="mx-auto max-w-[1440px]">
          <h2 id="news-title" className="t-h2">{m.newsTitle}</h2>
          <div className="mt-10 flex flex-col gap-6 rounded-md border border-dashed border-steel-600 p-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-lg text-bone/75">{m.newsEmpty}</p>
            <a href="https://www.linkedin.com/company/resa-gulf-scaffolding-co-ltd" target="_blank" rel="noopener noreferrer" className="inline-flex h-14 shrink-0 items-center rounded-full bg-amber px-8 font-semibold text-black hover:bg-bone">
              {m.follow}
            </a>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {idx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={photos[idx].caption}
            className="fixed inset-0 z-[95] flex flex-col bg-black/95 p-4 backdrop-blur sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIdx(null)}
          >
            <div className="flex items-center justify-between gap-4 text-sm" onClick={(e) => e.stopPropagation()}>
              <span className="text-galv">
                {idx + 1} / {photos.length}
              </span>
              <button autoFocus onClick={() => setIdx(null)} className="h-11 rounded-full border border-steel-600 px-5 hover:border-amber">
                {m.close}
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center py-6">
              <AnimatePresence mode="wait">
                <motion.img
                  key={photos[idx].image}
                  src={unsplash(photos[idx].image, 1800)}
                  alt={photos[idx].caption}
                  className="max-h-[78vh] max-w-full rounded-md object-contain"
                  initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  onClick={(e) => e.stopPropagation()}
                />
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => step(-1)} className="h-12 rounded-full border border-steel-600 px-5 hover:border-amber" aria-label={m.prev}>
                {m.prev}
              </button>
              <p className="hidden text-center sm:block">{photos[idx].caption}</p>
              <button onClick={() => step(1)} className="h-12 rounded-full border border-steel-600 px-5 hover:border-amber" aria-label={m.next}>
                {m.next}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- About ---------- */
export function AboutPage({ t, p, locale }: { t: Dict; p: PagesDict; locale: Locale }) {
  const a = p.aboutPage;
  return (
    <>
      <section className="bg-black px-5 pb-24 sm:px-8 lg:pb-32" aria-labelledby="story-title">
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-2">
          <div>
            <h2 id="story-title" className="t-h2">{a.storyTitle}</h2>
            <div className="mt-8 space-y-6 text-lg leading-relaxed text-bone/80">
              {a.story.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          </div>
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-md">
            <img src={"/images/marine-vessel-scaffold.webp"} alt="" loading="lazy" className="h-full w-full object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="bg-steel-900 px-5 py-24 sm:px-8 lg:py-32" aria-labelledby="values-title">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead id="values-title" title={a.valuesTitle} />
          <ul className="mt-14 grid gap-px overflow-hidden rounded-md bg-steel-700 md:grid-cols-2">
            {a.values.map((x, i) => (
              <Reveal as="li" key={x.name} delay={i * 0.08} className="bg-steel-900 p-8 sm:p-10">
                <span className="block h-3 w-3 rounded-full bg-amber" aria-hidden />
                <h3 className="t-h3 mt-6">{x.name}</h3>
                <p className="mt-3 max-w-md text-lg text-bone/70">{x.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Tamimi t={t} />

      <Prequal locale={locale} tone="panel" />

      <Office t={t} title={a.officeTitle} map={a.map} />
    </>
  );
}

function Office({ t, title, map, hours }: { t: Dict; title: string; map: string; hours?: string }) {
  return (
    <section className="border-t border-steel-700 bg-black px-5 py-24 sm:px-8" aria-labelledby="office-title">
      <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <h2 id="office-title" className="t-h2">{title}</h2>
        <address className="not-italic text-lg text-bone/80">
          <p className="mb-2 text-sm text-galv">{t.footer.office}</p>
          {t.footer.address.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {hours && <p className="mt-3 text-galv">{hours}</p>}
        </address>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Khobar+Pavilion+King+Faisal+Ibn+Abdulaziz+St+Al+Khobar"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 w-fit items-center rounded-full border border-bone px-8 transition-colors hover:border-amber hover:bg-amber hover:text-black"
        >
          {map}
        </a>
      </div>
    </section>
  );
}

/* ---------- Contact ---------- */
export function ContactPage({ t, p, locale }: { t: Dict; p: PagesDict; locale: Locale }) {
  const c = p.contactPage;
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <>
      <section className="bg-black px-5 pb-20 sm:px-8" aria-label={c.title}>
        <ul className="mx-auto grid max-w-[1440px] gap-4 md:grid-cols-3">
          {c.cards.map((x, i) => (
            <Reveal as="li" key={x.name} delay={i * 0.08}>
              <a
                href={x.href}
                target={x.href.startsWith("http") ? "_blank" : undefined}
                rel={x.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex h-full flex-col justify-between gap-10 rounded-md border border-steel-700 p-8 transition-colors hover:border-amber"
              >
                <span className="text-galv">{x.name}</span>
                <span className="font-display text-4xl font-bold transition-colors group-hover:text-amber" dir="ltr">
                  {x.value}
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </section>
      <Prequal locale={locale} />
      <Quote t={t} locale={locale} selected={selected} setSelected={setSelected} />
      <Office t={t} title={p.aboutPage.officeTitle} map={p.aboutPage.map} hours={c.hours} />
    </>
  );
}
