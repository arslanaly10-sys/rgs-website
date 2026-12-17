"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import Link from "next/link";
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

const field =
  "peer h-14 w-full rounded-none border-0 border-b border-steel-600 bg-transparent px-0 pt-4 text-lg text-bone outline-none transition-colors placeholder-shown:pt-0 focus:border-amber focus:outline-none focus-visible:outline-none";

function Field({ id, label, type = "text", value, onChange, required, autoComplete }: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder=" "
        required={required}
        autoComplete={autoComplete}
        dir={type === "tel" || type === "email" ? "ltr" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute start-0 top-0 text-xs text-galv transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-lg peer-focus:top-0 peer-focus:text-xs peer-focus:text-amber"
      >
        {label}
      </label>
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
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const toggle = (slug: string) =>
    setSelected(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setStatus("error");
      return;
    }
    const names = t.services.items.filter((s) => selected.includes(s.slug)).map((s) => s.name);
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
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    setStatus("sent");
  };

  return (
    <section id="quote" className="relative overflow-hidden bg-steel-900 px-5 py-28 sm:px-8 lg:py-36" aria-labelledby="quote-title">
      <Monogram className="pointer-events-none absolute -end-20 -top-10 w-[720px] opacity-[0.04]" showCouplers={false} title="" />
      <div className="relative mx-auto grid max-w-[1440px] gap-16 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <H id="quote-title" className="t-mega">{t.quote.title}</H>
          <p className="t-lead mt-8 text-bone/75">{t.quote.lead}</p>
          <div className="mt-12 space-y-2">
            <p className="text-galv">{t.quote.or}</p>
            <a href={`tel:${PHONE}`} className="block font-display text-4xl font-bold transition-colors hover:text-amber" dir="ltr">
              {t.quote.call}
            </a>
            <a href={`mailto:${t.quote.mail}`} className="block text-lg text-bone/80 underline decoration-steel-600 underline-offset-4 hover:decoration-amber">
              {t.quote.mail}
            </a>
          </div>
        </div>

        <form onSubmit={submit} noValidate className="space-y-12" lang={locale}>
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
          <div className="grid gap-12 md:grid-cols-2">
            <fieldset>
              <legend className="text-lg font-semibold">{t.quote.region}</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {t.quote.regions.map((r) => (
                  <Chip key={r} on={region === r} onClick={() => setRegion(region === r ? null : r)}>
                    {r}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-lg font-semibold">{t.quote.start}</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {t.quote.starts.map((r) => (
                  <Chip key={r} on={start === r} onClick={() => setStart(start === r ? null : r)}>
                    {r}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <Field id="name" label={t.quote.name} value={form.name} onChange={set("name")} required autoComplete="name" />
            <Field id="company" label={t.quote.company} value={form.company} onChange={set("company")} autoComplete="organization" />
            <Field id="phone" type="tel" label={t.quote.phone} value={form.phone} onChange={set("phone")} required autoComplete="tel" />
            <Field id="email" type="email" label={t.quote.email} value={form.email} onChange={set("email")} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="details" className="text-lg font-semibold">{t.quote.details}</label>
            <textarea
              id="details"
              rows={3}
              value={form.details}
              placeholder={t.quote.detailsHint}
              onChange={(e) => set("details")(e.target.value)}
              className="mt-3 w-full resize-none border-0 border-b border-steel-600 bg-transparent py-3 text-lg text-bone outline-none placeholder:text-steel-400 focus:border-amber focus-visible:outline-none"
            />
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <button type="submit" className="group relative inline-flex h-16 items-center overflow-hidden rounded-full bg-amber px-10 text-lg font-semibold text-black">
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
              <span className="relative">{t.quote.submit}</span>
            </button>
            <AnimatePresence mode="wait">
              {status !== "idle" && (
                <motion.p
                  key={status}
                  role={status === "error" ? "alert" : "status"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`max-w-sm text-sm ${status === "error" ? "text-tag-red" : "text-tag-green"}`}
                >
                  {status === "error" ? t.quote.error : t.quote.sent}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>
    </section>
  );
}

export function Footer({ t, locale }: { t: Dict; locale: Locale }) {
  const social = [
    ["LinkedIn", "https://www.linkedin.com/company/resa-gulf-scaffolding-co-ltd"],
    ["Instagram", "https://www.instagram.com/resagulf"],
    ["X", "https://twitter.com/ResaGulf"],
    ["Facebook", "https://www.facebook.com/Resagulf"],
  ];
  const links = [
    [`/${locale}/services`, t.nav.services],
    [`/${locale}/projects`, t.nav.projects],
    [`/${locale}/safety`, t.nav.safety],
    [`/${locale}/rental`, t.nav.rental],
    [`/${locale}/careers`, t.nav.careers],
    [`/${locale}/media`, t.nav.media],
    [`/${locale}/about`, t.nav.about],
    [`/${locale}/contact`, t.nav.contact],
  ];
  return (
    <footer className="relative overflow-hidden bg-black px-5 pt-24 sm:px-8">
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
            <div className="mt-4 space-y-1" dir="ltr">
              {t.footer.phones.map((p) => (
                <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="block w-fit hover:text-amber rtl:ms-auto">
                  {p}
                </a>
              ))}
              <a href="mailto:info@rgsksa.com" className="block w-fit hover:text-amber rtl:ms-auto">
                info@rgsksa.com
              </a>
            </div>
          </address>
          <nav aria-label={t.footer.explore}>
            <p className="mb-3 text-sm text-galv">{t.footer.explore}</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
              {links.map(([h, l]) => (
                <li key={h}>
                  <Link href={h} className="text-bone/75 hover:text-amber">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-3 text-sm text-galv">{t.footer.follow}</p>
            <ul className="space-y-1">
              {social.map(([n, h]) => (
                <li key={n}>
                  <a href={h} target="_blank" rel="noopener noreferrer" className="text-bone/75 hover:text-amber">
                    {n}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-20 flex items-end justify-between gap-8 border-t border-steel-700 pb-12 pt-14" aria-hidden>
          <Monogram className="w-[min(560px,70vw)]" title="" />
          <p className="hidden text-end text-sm leading-relaxed text-steel-400 md:block">Resa Gulf Scaffolding Co. Ltd.<br />{t.tamimi.title}</p>
        </div>
        <div className="flex flex-col gap-4 border-t border-steel-700 py-8 text-sm text-galv sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.rights}</p>
          <div className="flex gap-6">
            <a href="https://www.rgsksa.com/privacy" className="hover:text-bone">{t.footer.privacy}</a>
            <a href="https://www.rgsksa.com/terms" className="hover:text-bone">{t.footer.terms}</a>
            <a href="#main" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); document.getElementById("main")?.focus(); }} className="hover:text-amber">{t.footer.top}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
