"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { submitLead, track } from "@/lib/track";
import { getExtras } from "@/content/extras";
import { getP2, type EnquiryType } from "@/content/p2";
import { WHATSAPP, type Locale } from "@/content";
import { Field } from "./Field";

type Kind = EnquiryType | "quote";

/* Extra fields per enquiry type: [key, label key, input type] */
const EXTRA: Record<Kind, [string, keyof ReturnType<typeof getP2>["enquiry"]["fields"], string][]> = {
  survey: [["site", "site", "text"], ["date", "date", "date"]],
  tender: [["tenderRef", "tenderRef", "text"], ["deadline", "deadline", "date"], ["site", "site", "text"]],
  consult: [["site", "site", "text"]],
  availability: [["equipment", "equipment", "text"], ["period", "period", "text"], ["site", "site", "text"]],
  shutdown: [["plant", "plant", "text"], ["window", "window", "text"]],
  quote: [["site", "site", "text"], ["date", "date", "date"]],
};
/* The free-text question for each type */
const MESSAGE: Record<Kind, keyof ReturnType<typeof getP2>["enquiry"]["fields"]> = {
  survey: "topic",
  tender: "scope",
  consult: "topic",
  availability: "topic",
  shutdown: "scope",
  quote: "topic",
};

/**
 * One form for the secondary enquiry journeys (site survey, tender invitation, technical
 * consultation, equipment availability, shutdown planning) and the inline service enquiry.
 * Each type arrives in the team inbox with its own label.
 */
export function EnquiryForm({ locale, kind, service, onDone }: { locale: Locale; kind: Kind; service?: string; onDone?: () => void }) {
  const e = getP2(locale).enquiry;
  const ex = getExtras(locale);
  const uid = useId();
  const [f, setF] = useState<Record<string, string>>({ name: "", company: "", phone: "", email: "", message: "" });
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [ref, setRef] = useState("");
  const [trap, setTrap] = useState("");
  const started = useRef<number | null>(null);
  const set = (k: string) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (started.current === null) started.current = Date.now();
    setF((v) => ({ ...v, [k]: ev.target.value }));
  };
  useEffect(() => {
    setState("idle");
    setTried(false);
  }, [kind]);

  const errs = {
    name: f.name.trim().length > 1 ? "" : ex.form.errName,
    phone: f.phone.replace(/[^\d]/g, "").length >= 6 ? "" : ex.form.errPhone,
    email: !f.email || /\S+@\S+\.\S+/.test(f.email) ? "" : ex.form.errEmail,
  };
  const show = (k: keyof typeof errs) => (tried ? errs[k] : "");
  const extra = EXTRA[kind];
  const label = kind === "quote" ? service ?? "" : e.types[kind].name;

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (state === "sending") return;
    setTried(true);
    if (errs.name || errs.phone || errs.email) return;
    setState("sending");
    const lines = extra.map(([k, lk]) => (f[k]?.trim() ? `${e.fields[lk]}: ${f[k].trim()}` : "")).filter(Boolean);
    const res = await submitLead({
      source: kind,
      locale,
      name: f.name,
      phone: f.phone,
      email: f.email,
      company: f.company || undefined,
      services: service ? [service] : undefined,
      region: f.site?.trim() || undefined,
      start: f.date || f.window || undefined,
      details: [label, ...lines, f.message.trim()].filter(Boolean).join("\n").slice(0, 4000),
      website: trap,
      elapsed: started.current ? Date.now() - started.current : 0,
    });
    if (res.ok && res.delivered) {
      setRef(res.ref ?? "");
      setState("sent");
      track("enquiry_submitted", { kind, locale });
      onDone?.();
    } else {
      setState("failed");
      track("enquiry_failed", { kind, locale });
    }
  };

  if (state === "sent") {
    return (
      <p role="status" className="rounded-md border border-tag-green/40 bg-tag-green/10 p-5 text-bone">
        {e.sent.replace("{name}", f.name.trim().split(" ")[0]).replace("{ref}", ref)}
      </p>
    );
  }

  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent([label, f.message].filter(Boolean).join("\n"))}`;
  return (
    <form onSubmit={submit} noValidate lang={locale} className="relative">
      <p className="text-sm text-galv">{ex.form.requiredNote}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field id={`${uid}-name`} label={ex.prequal.name} required autoComplete="name" value={f.name} onChange={set("name")} error={show("name")} />
        <Field id={`${uid}-company`} label={ex.prequal.company} autoComplete="organization" value={f.company} onChange={set("company")} />
        <Field id={`${uid}-phone`} label={ex.prequal.phone} required type="tel" ltr autoComplete="tel" value={f.phone} onChange={set("phone")} error={show("phone")} />
        <Field id={`${uid}-email`} label={ex.prequal.email.replace(/\s*\*$/, "")} type="email" ltr autoComplete="email" value={f.email} onChange={set("email")} error={show("email")} />
        {extra.map(([k, lk, type]) => (
          <Field key={k} id={`${uid}-${k}`} label={e.fields[lk]} type={type} value={f[k] ?? ""} onChange={set(k)} />
        ))}
      </div>
      <label htmlFor={`${uid}-msg`} className="mb-2 mt-4 block text-sm text-bone/85">
        {e.fields[MESSAGE[kind]]}
      </label>
      <textarea
        id={`${uid}-msg`}
        rows={3}
        value={f.message}
        onChange={set("message")}
        className="w-full resize-none rounded-md border border-steel-600 bg-black px-4 py-3 text-bone outline-none focus:border-amber"
      />
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" disabled={state === "sending"} className="inline-flex h-14 items-center justify-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone disabled:opacity-60">
          {state === "sending" ? ex.prequal.sending : e.send}
        </button>
        <a href={wa} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { from: kind, locale })} className="inline-flex min-h-11 items-center text-sm text-galv underline underline-offset-4 hover:text-amber">
          {ex.prequal.whatsapp}
        </a>
      </div>
      {state === "failed" && (
        <p role="alert" className="mt-4 max-w-lg text-sm text-tag-red">
          {e.failed}
        </p>
      )}
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(ev) => setTrap(ev.target.value)} name="website" />
        </label>
      </div>
    </form>
  );
}
