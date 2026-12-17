"use client";

import { useRef, useState, type FormEvent } from "react";
import { WHATSAPP, type Locale } from "@/content";
import { getExtras } from "@/content/extras";
import { submitLead, track } from "@/lib/track";

const input =
  "h-12 w-full rounded-md border border-steel-600 bg-black px-4 text-bone outline-none placeholder:text-steel-400 focus:border-amber";

/**
 * "Request the prequalification pack": procurement teams pick the documents they need.
 * Sent as a lead until RGS supplies the real PDFs to link directly.
 */
export function Prequal({ locale, tone = "dark" }: { locale: Locale; tone?: "dark" | "panel" }) {
  const x = getExtras(locale).prequal;
  const [docs, setDocs] = useState<string[]>([x.docs[0]]);
  const [f, setF] = useState({ name: "", company: "", phone: "", email: "" });
  const [state, setState] = useState<"idle" | "error" | "sending" | "sent" | "failed">("idle");
  const [ref, setRef] = useState("");
  const [trap, setTrap] = useState("");
  const started = useRef<number | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (started.current === null) started.current = Date.now();
    setF((v) => ({ ...v, [k]: e.target.value }));
  };
  const toggle = (d: string) => setDocs((s) => (s.includes(d) ? s.filter((v) => v !== d) : [...s, d]));
  const valid = f.name.trim().length > 1 && f.phone.replace(/[^\d]/g, "").length >= 6 && /\S+@\S+\.\S+/.test(f.email);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    if (!valid) return setState("error");
    setState("sending");
    const r = await submitLead({
      source: "prequal",
      locale,
      ...f,
      items: docs.map((d) => d.replace(/\*$/, "")),
      website: trap,
      elapsed: started.current ? Date.now() - started.current : 0,
    });
    if (r.ok && r.delivered) {
      setRef(r.ref ?? "");
      setState("sent");
      track("prequal_submitted", { locale, docs: docs.length });
    } else {
      setState("failed");
      track("prequal_failed", { locale });
    }
  };

  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent([x.waIntro, ...docs.map((d) => `- ${d.replace(/\*$/, "")}`), f.company ? `\n${x.company}: ${f.company}` : ""].join("\n"))}`;

  return (
    <section id="prequal" className={`scroll-mt-28 px-5 py-24 sm:px-8 lg:py-32 ${tone === "panel" ? "bg-steel-900" : "bg-black"}`} aria-labelledby="prequal-title">
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 id="prequal-title" className="t-h2">{x.title}</h2>
          <p className="t-lead mt-6 text-bone/75">{x.lead}</p>
          <p className="mt-6 text-sm text-steel-400">{x.note}</p>
        </div>
        <form onSubmit={submit} noValidate lang={locale} className="relative">
          <fieldset>
            <legend className="text-lg font-semibold">{x.docsLabel}</legend>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {x.docs.map((d) => {
                const on = docs.includes(d);
                return (
                  <li key={d}>
                    <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-2 text-sm transition-colors ${on ? "border-amber bg-amber/10 text-bone" : "border-steel-700 text-bone/75 hover:border-steel-400"}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(d)} className="h-4 w-4 shrink-0 accent-[var(--color-amber)]" />
                      {d}
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          {state === "sent" ? (
            <p role="status" className="mt-8 rounded-md border border-tag-green/40 bg-tag-green/10 p-5 text-bone">
              {x.sent.replace("{ref}", ref)}
            </p>
          ) : (
            <>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <input aria-label={x.name} placeholder={x.name} autoComplete="name" value={f.name} onChange={set("name")} className={input} />
                <input aria-label={x.company} placeholder={x.company} autoComplete="organization" value={f.company} onChange={set("company")} className={input} />
                <input aria-label={x.phone} placeholder={x.phone} type="tel" dir="ltr" autoComplete="tel" value={f.phone} onChange={set("phone")} className={`${input} rtl:text-right`} />
                <input aria-label={x.email} placeholder={x.email} type="email" dir="ltr" autoComplete="email" value={f.email} onChange={set("email")} className={`${input} rtl:text-right`} />
              </div>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                <button type="submit" disabled={state === "sending" || docs.length === 0} className="inline-flex h-14 items-center justify-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone disabled:opacity-60">
                  {state === "sending" ? x.sending : x.send}
                </button>
                <a href={wa} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { from: "prequal", locale })} className="text-sm text-galv underline underline-offset-4 hover:text-amber">
                  {x.whatsapp}
                </a>
              </div>
              {(state === "error" || state === "failed") && (
                <p role="alert" className="mt-4 max-w-lg text-sm text-tag-red">
                  {state === "error" ? x.error : x.failed}
                </p>
              )}
            </>
          )}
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
