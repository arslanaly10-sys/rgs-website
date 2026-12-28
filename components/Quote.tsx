"use client";
import { fieldInput } from "./Field";
import { CLIENT_PORTAL_URL } from "@/content/p2";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import type { RfqFile } from "./RfqUploads";

// The upload client only loads when a visitor switches to the detailed RFQ
const RfqUploads = dynamic(() => import("./RfqUploads").then((m) => m.RfqUploads), { ssr: false });
import { submitLead, track } from "@/lib/track";
import Link from "next/link";
import { openConsent } from "./Consent";
import { getScope } from "@/content/scope";
import { getLegal } from "@/content/legal";
import { getP1 } from "@/content/p1";
import { PHONE, WHATSAPP, type Dict, type Locale } from "@/content";
import { Monogram } from "./Logo";

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-11 rounded-full border px-5 text-sm transition-colors ${
        on ? "border-amber bg-amber font-semibold text-black" : "border-steel-600 text-bone/80 hover:border-bone"
      }`}
    >
      {children}
    </button>
  );
}

function Field({ id, label, type = "text", value, onChange, required, autoComplete }: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  autoComplete?: string;
}) {
  const ltr = type === "tel" || type === "email";
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-bone/85">
        {label}
        {required && (
          <span className="ms-1 text-amber" aria-hidden>
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        dir={ltr ? "ltr" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldInput} border-steel-600 ${ltr ? "rtl:text-right" : ""}`}
      />
    </div>
  );
}

export function Quote({ t, locale, selected, setSelected, headingLevel = 2 }: {
  t: Dict;
  locale: Locale;
  selected: string[];
  setSelected: (s: string[]) => void;
  headingLevel?: 1 | 2;
}) {
  const H = headingLevel === 1 ? "h1" : "h2";
  const [region, setRegion] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", details: "" });
  const [status, setStatus] = useState<"idle" | "error" | "waiting" | "sending" | "sent" | "failed">("idle");
  const [ref, setRef] = useState("");
  const [trackable, setTrackable] = useState(false);
  const [trap, setTrap] = useState("");
  const startedAt = useRef<number | null>(null);
  const r = getP1(locale).rfq;
  const [mode, setMode] = useState<"quick" | "detailed">("quick");
  const emptyRfq = { project: "", tenderRef: "", location: "", quantities: "", height: "", duration: "", deadline: "", technical: "" };
  const [rfq, setRfq] = useState(emptyRfq);
  const [files, setFiles] = useState<RfqFile[]>([]);
  const [busy, setBusy] = useState(false);
  const onFiles = useCallback((f: RfqFile[]) => setFiles(f), []);
  const onBusy = useCallback((b: boolean) => setBusy(b), []);
  const detailed = mode === "detailed";
  useEffect(() => {
    if (new URLSearchParams(location.search).get("type") === "detailed") setMode("detailed");
  }, []);
  const setR = (k: keyof typeof rfq) => (v: string) => {
    if (startedAt.current === null) startedAt.current = Date.now();
    setRfq((x) => ({ ...x, [k]: v }));
  };
  const set = (k: keyof typeof form) => (v: string) => {
    if (startedAt.current === null) {
      startedAt.current = Date.now();
      track("quote_started", { locale });
    }
    setForm((f) => ({ ...f, [k]: v }));
  };

  const toggle = (slug: string) =>
    setSelected(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]);

  const names = t.services.items.filter((s) => selected.includes(s.slug)).map((s) => s.name);
  const waLink = () => {
    const lines = [
      t.quote.waIntro,
      names.length ? `${t.quote.services} ${names.join(", ")}` : "",
      region ? `${t.quote.region} ${region}` : "",
      start ? `${t.quote.start} ${start}` : "",
      `${t.quote.name}: ${form.name}`,
      form.company ? `${t.quote.company}: ${form.company}` : "",
      `${t.quote.phone}: ${form.phone}`,
      form.email ? `${t.quote.email}: ${form.email}` : "",
      form.details ? `\n${form.details}` : "",
    ].filter(Boolean);
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (form.name.trim().length < 2 || form.phone.replace(/[^\d]/g, "").length < 6) {
      setStatus("error");
      return;
    }
    if (detailed && busy) {
      setStatus("waiting");
      return;
    }
    setStatus("sending");
    const res = await submitLead({
      source: detailed ? "rfq" : "quote",
      locale,
      ...form,
      company: detailed ? form.company : undefined,
      details: detailed ? undefined : form.details,
      services: names,
      region: detailed ? region ?? undefined : undefined,
      start: detailed ? start ?? undefined : undefined,
      ...(detailed
        ? { rfq: Object.fromEntries(Object.entries(rfq).filter(([, v]) => v.trim())), files }
        : {}),
      website: trap,
      elapsed: startedAt.current ? Date.now() - startedAt.current : 0,
    });
    if (res.ok && res.delivered) {
      setRef(res.ref ?? "");
      setTrackable(!!res.trackable);
      setStatus("sent");
      track(detailed ? "rfq_submitted" : "quote_submitted", { locale, services: names.length, region: region ?? "", files: files.length });
    } else {
      setStatus("failed");
      track("quote_failed", { locale });
    }
  };

  const reset = () => {
    setForm({ name: "", company: "", phone: "", email: "", details: "" });
    setSelected([]);
    setRegion(null);
    setStart(null);
    setRfq(emptyRfq);
    setStatus("idle");
    startedAt.current = null;
  };

  return (
    <section id="quote" className="relative overflow-hidden bg-steel-900 px-5 py-12 sm:py-14 sm:px-8 lg:py-[4.5rem]" aria-labelledby="quote-title">
      <Monogram className="pointer-events-none absolute -bottom-24 -start-24 w-[560px] opacity-[0.04]" showCouplers={false} title="" />
      <div className="relative mx-auto grid max-w-[1440px] gap-16 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <H id="quote-title" className="t-mega">{t.quote.title}</H>
          <p className="t-lead mt-8 text-bone/75">{t.quote.lead}</p>
          <div className="mt-12 space-y-2">
            <p className="text-galv">{t.quote.or}</p>
            <a href={`tel:${PHONE}`} className="flex min-h-12 items-center font-display text-4xl font-bold transition-colors hover:text-amber" dir="ltr">
              {t.quote.call}
            </a>
            <a href={`mailto:${t.quote.mail}`} className="flex min-h-11 items-center text-lg text-bone/80 underline decoration-steel-600 underline-offset-4 hover:decoration-amber">
              {t.quote.mail}
            </a>
          </div>
        </div>

        <form onSubmit={submit} noValidate className="space-y-12" lang={locale}>
          <div role="radiogroup" aria-label={t.quote.title} className="grid gap-2 sm:grid-cols-2">
            {(["quick", "detailed"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m);
                  track("quote_mode", { mode: m, locale });
                }}
                className={`rounded-xl border p-5 text-start transition-colors ${mode === m ? "border-amber bg-amber/10" : "border-steel-600 hover:border-bone"}`}
              >
                <span className="flex items-center gap-3 text-lg font-semibold">
                  <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${mode === m ? "border-amber" : "border-steel-400"}`} aria-hidden>
                    {mode === m && <span className="h-2.5 w-2.5 rounded-full bg-amber" />}
                  </span>
                  {m === "quick" ? r.quick : r.detailed}
                </span>
                <span className="mt-1.5 block ps-8 text-sm text-galv">{m === "quick" ? r.quickLine : r.detailedLine}</span>
              </button>
            ))}
          </div>
          {detailed && (
            <div className="grid gap-8 md:grid-cols-2">
              <Field id="company" label={t.quote.company} value={form.company} onChange={set("company")} autoComplete="organization" />
              <Field id="project" label={r.project} value={rfq.project} onChange={setR("project")} />
              <Field id="tenderRef" label={r.tenderRef} value={rfq.tenderRef} onChange={setR("tenderRef")} />
              <Field id="location" label={r.location} value={rfq.location} onChange={setR("location")} />
            </div>
          )}
          <fieldset>
            <legend className="text-lg font-semibold">{t.quote.services}</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {t.services.items.map((s) => (
                <Chip key={s.slug} on={selected.includes(s.slug)} onClick={() => toggle(s.slug)}>
                  {s.name}
                </Chip>
              ))}
            </div>
          </fieldset>
          {detailed && (
            <>
              <div className="grid gap-12 md:grid-cols-2">
                <fieldset>
                  <legend className="text-lg font-semibold">{t.quote.region}</legend>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {t.quote.regions.map((x) => (
                      <Chip key={x} on={region === x} onClick={() => setRegion(region === x ? null : x)}>
                        {x}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="text-lg font-semibold">{r.mobilisation}</legend>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {t.quote.starts.map((x) => (
                      <Chip key={x} on={start === x} onClick={() => setStart(start === x ? null : x)}>
                        {x}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="grid gap-8 md:grid-cols-2">
                <Field id="height" label={r.height} value={rfq.height} onChange={setR("height")} />
                <Field id="duration" label={r.duration} value={rfq.duration} onChange={setR("duration")} />
                <Field id="deadline" type="date" label={r.deadline} value={rfq.deadline} onChange={setR("deadline")} />
                <Field id="quantities" label={r.quantities} value={rfq.quantities} onChange={setR("quantities")} />
              </div>
            </>
          )}
          <div className="grid gap-8 md:grid-cols-2">
            <Field id="name" label={t.quote.name} value={form.name} onChange={set("name")} required autoComplete="name" />
            <Field id="phone" type="tel" label={t.quote.phone} value={form.phone} onChange={set("phone")} required autoComplete="tel" />
            <Field id="email" type="email" label={t.quote.email} value={form.email} onChange={set("email")} autoComplete="email" />
          </div>
          {detailed && <RfqUploads r={r} onChange={onFiles} onBusy={onBusy} />}
          <div>
            <label htmlFor="details" className="text-lg font-semibold">{detailed ? r.technical : t.quote.details}</label>
            <textarea
              id="details"
              rows={detailed ? 4 : 3}
              value={detailed ? rfq.technical : form.details}
              placeholder={t.quote.detailsHint}
              onChange={(e) => (detailed ? setR("technical") : set("details"))(e.target.value)}
              className="mt-3 w-full resize-none rounded-md border border-steel-600 bg-black px-4 py-3 text-bone outline-none placeholder:text-steel-400 focus:border-amber"
            />
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {status === "sent" ? (
              <div role="status" className="w-full rounded-md border border-tag-green/40 bg-tag-green/10 p-6">
                <p className="text-lg text-bone">{t.quote.sent.replace("{name}", form.name.trim().split(" ")[0]).replace("{ref}", ref)}</p>
                {trackable && (
                  <a href={`/${locale}/track?ref=${encodeURIComponent(ref)}`} className="mt-3 inline-block text-sm font-semibold text-amber underline underline-offset-4">
                    {getScope(locale).send.doneTrack}
                  </a>
                )}
                <button type="button" onClick={reset} className="mt-4 block text-sm text-galv underline underline-offset-4 hover:text-amber">
                  {t.quote.another}
                </button>
              </div>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="group relative inline-flex h-16 items-center overflow-hidden rounded-full bg-amber px-10 text-lg font-semibold text-black disabled:opacity-70"
                >
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
                  <span className="relative">{status === "sending" ? t.quote.sending : t.quote.submit}</span>
                </button>
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noopener"
                  onClick={() => track("whatsapp_click", { from: "quote", locale })}
                  className="inline-flex min-h-11 items-center text-sm text-galv underline decoration-steel-600 underline-offset-4 hover:text-amber hover:decoration-amber"
                >
                  {t.quote.whatsapp}
                </a>
              </>
            )}
          </div>
          <AnimatePresence mode="wait">
            {(status === "error" || status === "failed" || status === "waiting") && (
              <motion.p
                key={status}
                role="alert"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="-mt-6 max-w-lg text-sm text-tag-red"
              >
                {status === "error" ? t.quote.error : status === "waiting" ? r.waitUploads : t.quote.failed}
              </motion.p>
            )}
          </AnimatePresence>
          <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
            </label>
          </div>
        </form>
      </div>
    </section>
  );
}

/* The footer keeps the pages buyers look for; everything else is one click away in the menu */
const FOOTER_PATHS = ["/about", "/industries", "/rental", "/safety", "/certifications", "/careers", "/media", "/contact", "/portal"];

export function Footer({ t, locale }: { t: Dict; locale: Locale }) {
  const social = [
    ["LinkedIn", "https://www.linkedin.com/company/resa-gulf-scaffolding-co-ltd"],
    ["Instagram", "https://www.instagram.com/resagulf"],
    ["X", "https://twitter.com/ResaGulf"],
    ["Facebook", "https://www.facebook.com/Resagulf"],
  ];
  const g = getP1(locale).nav.groups;
  const seen = new Set<string>();
  const links = [
    [`/${locale}/services`, t.nav.services],
    [`/${locale}/projects`, t.nav.projects],
    ...[...g.company, ...g.industries, ...g.equipment, ...g.hseq, ...g.resources]
      .filter((x) => FOOTER_PATHS.includes(x.path))
      .map((x) => [x.path === "/portal" && CLIENT_PORTAL_URL ? CLIENT_PORTAL_URL : `/${locale}${x.path}`, x.name]),
  ].filter(([h]) => (seen.has(h) ? false : (seen.add(h), true)));
  return (
    <footer className="theme-dark bg-rgs-footer relative overflow-hidden px-5 pt-24 sm:px-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="t-h3 max-w-[14ch]">{t.footer.line}</p>
          </div>
          <address className="not-italic text-bone/75">
            <p className="mb-3 text-sm text-galv">{t.footer.office}</p>
            {t.footer.address.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <div className="mt-3" dir="ltr">
              {t.footer.phones.map((p) => (
                <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="flex min-h-11 w-fit items-center hover:text-amber rtl:ms-auto sm:min-h-8">
                  {p}
                </a>
              ))}
              <a href="mailto:info@rgsksa.com" className="flex min-h-11 w-fit items-center hover:text-amber rtl:ms-auto sm:min-h-8">
                info@rgsksa.com
              </a>
            </div>
          </address>
          <nav aria-label={t.footer.explore}>
            <p className="mb-3 text-sm text-galv">{t.footer.explore}</p>
            <ul className="grid grid-cols-2 gap-x-6">
              {links.map(([h, l]) => (
                <li key={h}>
                  <Link href={h} className="flex min-h-11 items-center text-bone/75 hover:text-amber sm:min-h-8">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-3 text-sm text-galv">{t.footer.follow}</p>
            <ul>
              {social.map(([n, h]) => (
                <li key={n}>
                  <a href={h} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center text-bone/75 hover:text-amber sm:min-h-8">
                    {n}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-14 flex items-end justify-between gap-8 border-t border-steel-700 pb-12 pt-14" aria-hidden>
          <Monogram className="g-footmark w-[min(560px,70vw)]" title="" />
          <p className="hidden text-end text-sm leading-relaxed text-steel-400 md:block">Resa Gulf Scaffolding Co. Ltd.<br />{t.tamimi.title}</p>
        </div>
        <div className="flex flex-col gap-4 border-t border-steel-700 py-8 text-sm text-galv sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.rights}</p>
          <div className="flex gap-6 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:min-w-11 [&>a]:items-center [&>a]:justify-center">
            <Link href={`/${locale}/privacy`} className="hover:text-bone">{t.footer.privacy}</Link>
            <button type="button" onClick={openConsent} className="inline-flex min-h-11 items-center hover:text-bone">{getLegal(locale).consent.settings}</button>
            <a href="https://www.rgsksa.com/terms" className="hover:text-bone">{t.footer.terms}</a>
            <a href="#main" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); document.getElementById("main")?.focus(); }} className="hover:text-amber">{t.footer.top}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
