"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { estimate, RULES, getScope, type ScopeInput, type ScopeResult, type SiteKind, type Structure } from "@/content/scope";
import { getP1 } from "@/content/p1";
import { Field, fieldInput } from "./Field";
import { RfqUploads, type RfqFile } from "./RfqUploads";
import { submitLead, track } from "@/lib/track";
import { WHATSAPP } from "@/content/contact";
import { gsap, useGSAP } from "@/lib/gsap";

type Locale = "en" | "ar";
const STRUCTURES: Structure[] = ["facade", "tank", "rack", "birdcage"];
const SITES: SiteKind[] = ["build", "live", "offshore"];
const DEFAULTS: Record<Structure, Pick<ScopeInput, "length" | "width" | "height">> = {
  facade: { length: 60, width: 10, height: 24 },
  tank: { length: 40, width: 10, height: 20 },
  rack: { length: 120, width: 6, height: 12 },
  birdcage: { length: 20, width: 15, height: 10 },
};

const label = "mb-2 block text-sm text-bone/85";

/** Elevation sketch of the proposed scaffold, drawn from the estimate. */
function Sketch({ s, r }: { s: Structure; r: ScopeResult }) {
  const w = 480;
  const h = 220;
  const x0 = 24;
  const y0 = 196;
  const bays = Math.max(2, Math.min(r.bays, 18));
  const lifts = Math.max(1, Math.min(r.lifts, 11));
  const bw = (w - 2 * x0) / bays;
  const lh = 168 / lifts;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full rounded-md bg-steel-800" role="img" aria-label="Elevation sketch">
      <rect x="0" y={y0} width={w} height={h - y0} className="fill-steel-700" />
      {s === "tank" && <rect x={x0 + 18} y={y0 - 168} width={w - 2 * x0 - 36} height="168" rx="6" className="fill-steel-700" />}
      {s === "facade" && <rect x={x0} y={y0 - 178} width={w - 2 * x0} height="178" className="fill-steel-700/70" />}
      {s === "rack" && [0, 1, 2].map((i) => <line key={i} x1={x0} x2={w - x0} y1={y0 - 50 - i * 40} y2={y0 - 50 - i * 40} strokeWidth="7" strokeLinecap="round" className="stroke-galv/40" />)}
      {Array.from({ length: bays + 1 }, (_, i) => (
        <line key={`s${i}`} x1={x0 + i * bw} x2={x0 + i * bw} y1={y0} y2={y0 - lifts * lh} strokeWidth="2" className="stroke-bone" />
      ))}
      {Array.from({ length: lifts }, (_, j) => (
        <g key={`l${j}`}>
          <line x1={x0} x2={x0 + bays * bw} y1={y0 - (j + 1) * lh} y2={y0 - (j + 1) * lh} strokeWidth="2" className="stroke-bone" />
          <line x1={x0} x2={x0 + bays * bw} y1={y0 - (j + 1) * lh + 3} y2={y0 - (j + 1) * lh + 3} strokeWidth="3" className="stroke-amber" />
        </g>
      ))}
      {Array.from({ length: Math.ceil(bays / 3) }, (_, k) => (
        <line key={`b${k}`} x1={x0 + k * 3 * bw} y1={y0} x2={x0 + (k * 3 + 1) * bw} y2={y0 - lifts * lh} strokeWidth="2" className="stroke-amber" />
      ))}
      <rect x={x0 + bw * 0.25} y={y0 - 34} width="16" height="22" rx="3" className="fill-tag-green" />
    </svg>
  );
}

const n0 = (n: number, l: Locale) => Math.round(n).toLocaleString(l === "ar" ? "ar-SA" : "en");
const range = (r: [number, number], l: Locale) => `${n0(r[0], l)}–${n0(Math.max(r[1], r[0]), l)}`;
const nonzero = (r: [number, number]): [number, number] => [Math.max(1, r[0]), Math.max(1, r[1])];

/** `trackHref` lets the standalone calculator keep tracking inside itself. */
export function InstantScope({ locale, ai, trackHref }: { locale: Locale; ai: boolean; trackHref?: (ref: string) => string }) {
  const x = getScope(locale);
  const r1 = getP1(locale).rfq;
  const [input, setInput] = useState<ScopeInput>({ structure: "facade", ...DEFAULTS.facade, weeks: 10, site: "build", sides: 1 });
  const res = useMemo(() => estimate(input), [input]);
  const set = <K extends keyof ScopeInput>(k: K, v: ScopeInput[K]) => setInput((p) => ({ ...p, [k]: v }));
  const pick = (s: Structure) => setInput((p) => ({ ...p, structure: s, ...DEFAULTS[s] }));

  const [files, setFiles] = useState<RfqFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [aiState, setAiState] = useState<"idle" | "reading" | "found" | "none">("idle");
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", project: "", location: "", notes: "" });
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "invalid" | "failed" | "sent">("idle");
  const [ref, setRef] = useState("");
  const [trackable, setTrackable] = useState(false);
  const started = useRef<number | null>(null);
  const onFiles = useCallback((f: RfqFile[]) => setFiles(f), []);
  const onBusy = useCallback((b: boolean) => setBusy(b), []);

  const readDrawing = async () => {
    const f = files.find((v) => v.kind !== "boq") ?? files[0];
    if (!f) return;
    setAiState("reading");
    try {
      const r = await fetch("/api/scope-read", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pathname: f.pathname }) });
      const d = await r.json();
      const sc = (d.items as { s: string; v: Record<string, unknown> }[] | undefined)?.find((x) => x.s === "scaffold")?.v;
      if (r.ok && d.ok && d.found && sc && ["facade", "tank", "rack", "birdcage"].includes(String(sc.structure))) {
        setInput((p) => ({
          ...p,
          structure: sc.structure as typeof p.structure,
          length: Number(sc.length) || p.length,
          width: Number(sc.width) || p.width,
          height: Number(sc.height) || p.height,
          sides: Number(sc.sides) || p.sides,
        }));
        setAiState("found");
        track("scope_ai_read", { locale, found: true });
      } else {
        setAiState("none");
        track("scope_ai_read", { locale, found: false });
      }
    } catch {
      setAiState("none");
    }
  };

  const summary = () => {
    const L = x.form;
    const R = x.result;
    return [
      `Instant Scope (indicative, generic assumptions)`,
      `${L.structure} ${L.structures[input.structure]}`,
      `${L.length[input.structure]}: ${input.length}`,
      input.structure === "birdcage" ? `${L.width}: ${input.width}` : "",
      input.structure === "facade" ? `${L.sides}: ${input.sides}` : "",
      `${L.height[input.structure]}: ${input.height}`,
      `${L.weeks}: ${input.weeks}`,
      `${L.site}: ${L.sites[input.site]}`,
      "",
      `${input.structure === "birdcage" ? `${n0(res.volume, "en")} m³ ${R.volume}` : `${n0(res.area, "en")} m² ${R.face}`}`,
      `${res.bays} × ${res.lifts} ${R.baysLifts}`,
      `${range([res.tonnes[0], res.tonnes[1]], "en")} t ${R.tonnes}`,
      `${range(nonzero(res.erectDays), "en")} ${R.erect}`,
      `${R.systemTitle}: ${R.systems[res.system]}`,
      form.notes ? `\n${form.notes}` : "",
    ]
      .filter((v) => v !== "")
      .join("\n");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 6) return setStatus("invalid");
    if (busy) return;
    setStatus("sending");
    const r = await submitLead({
      source: "scope",
      locale,
      name: form.name,
      phone: form.phone,
      email: form.email,
      company: form.company || undefined,
      details: summary().slice(0, 4000),
      rfq: Object.fromEntries(
        Object.entries({ project: form.project, location: form.location, height: `${input.height} m`, duration: `${input.weeks} weeks` }).filter(([, v]) => String(v).trim()),
      ),
      files,
      website: trap,
      elapsed: started.current ? Date.now() - started.current : 0,
    });
    if (r.ok && r.delivered) {
      setRef(r.ref ?? "");
      setTrackable(!!r.trackable);
      setStatus("sent");
      track("scope_submitted", { locale, structure: input.structure, files: files.length });
    } else {
      setStatus("failed");
    }
  };

  // GSAP: the sketch redraws when the structure changes; the figures settle in on every change.
  const outRef = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".sc-sketch line", { drawSVG: 0, duration: 0.6, stagger: 0.008, ease: "power2.out" });
      });
    },
    { scope: outRef, dependencies: [input.structure] },
  );
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".sc-kpi dd", { y: 8, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.04, overwrite: true });
      });
    },
    { scope: outRef, dependencies: [res] },
  );

  const isCage = input.structure === "birdcage";
  const kpis: [string, string][] = [
    isCage ? [`${n0(res.volume, locale)} m³`, x.result.volume] : [`${n0(res.area, locale)} m²`, x.result.face],
    [`${n0(res.bays, locale)} × ${n0(res.lifts, locale)}`, x.result.baysLifts],
    [range([Math.max(0.1, res.tonnes[0]), res.tonnes[1]], locale), x.result.tonnes],
    [range(nonzero(res.erectDays), locale), x.result.erect],
    [range(nonzero(res.dismantleDays), locale), x.result.dismantle],
    [n0(res.inspections, locale), x.result.inspections],
  ];

  const num = (k: "length" | "width" | "height" | "weeks", id: string, text: string, min: number, max: number) => (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="any"
        value={Number.isFinite(input[k]) ? input[k] : ""}
        onChange={(e) => set(k, e.target.value === "" ? NaN : Number(e.target.value))}
        dir="ltr"
        className={`${fieldInput} border-steel-600 rtl:text-right`}
      />
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-14 lg:py-[4.5rem]">
      <ol className="mb-8 flex flex-wrap gap-2 text-sm">
        {x.steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 rounded-full border border-steel-700 px-3 py-1.5 text-bone/85">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-amber text-xs font-bold text-black">{n0(i + 1, locale)}</span>
            {s}
          </li>
        ))}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Inputs */}
        <section aria-labelledby="scope-in" className="rounded-lg border border-steel-700 p-5 sm:p-6">
          <h2 id="scope-in" className="font-display text-xl font-semibold">
            {x.form.structure}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="scope-in">
            {STRUCTURES.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={input.structure === s}
                onClick={() => pick(s)}
                className={`min-h-12 rounded-md border px-3 text-start text-sm font-semibold transition-colors ${input.structure === s ? "border-amber bg-amber/10 text-bone" : "border-steel-600 text-bone/80 hover:border-bone/60"}`}
              >
                {x.form.structures[s]}
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {num("length", "sc-len", x.form.length[input.structure], 1, 2000)}
            {isCage && num("width", "sc-wid", x.form.width, 1, 500)}
            {input.structure === "facade" && (
              <div>
                <label htmlFor="sc-sides" className={label}>
                  {x.form.sides}
                </label>
                <select id="sc-sides" value={input.sides} onChange={(e) => set("sides", Number(e.target.value))} className={`${fieldInput} border-steel-600`}>
                  {[1, 2, 3, 4].map((v) => (
                    <option key={v} value={v}>
                      {n0(v, locale)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {num("height", "sc-ht", x.form.height[input.structure], 1, 200)}
            {num("weeks", "sc-wk", x.form.weeks, 1, 260)}
          </div>
          <fieldset className="mt-5">
            <legend className={label}>{x.form.site}</legend>
            <div className="flex flex-wrap gap-2">
              {SITES.map((s) => (
                <label key={s} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber ${input.site === s ? "border-amber bg-amber/10" : "border-steel-600"}`}>
                  <input type="radio" name="sc-site" value={s} checked={input.site === s} onChange={() => set("site", s)} className="sr-only" />
                  {x.form.sites[s]}
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        {/* Result */}
        <section ref={outRef} aria-labelledby="scope-out" aria-live="polite" className="theme-dark rounded-lg bg-steel-900 p-5 text-bone sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="scope-out" className="font-display text-xl font-semibold">
              {x.result.title}
            </h2>
            {!RULES.verified && <span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber">{locale === "ar" ? "تقديري" : "Indicative"}</span>}
          </div>
          <div className="sc-sketch mt-4" dir="ltr">
            <Sketch s={input.structure} r={res} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {kpis.map(([v, k]) => (
              <div key={k} className="sc-kpi rounded-md border border-steel-700 p-3">
                <dd className="font-display text-xl font-bold leading-tight">{v}</dd>
                <dt className="mt-1 text-xs text-galv">{k}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-4 rounded-md border-s-4 border-amber bg-steel-800 p-3 text-sm">
            <b className="block">{x.result.systemTitle}</b>
            {x.result.systems[res.system]}
          </div>
          <h3 className="mt-4 text-sm font-semibold">{x.result.risksTitle}</h3>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-bone/85">
            {res.risks.map((k) => (
              <li key={k}>{x.result.risks[k]}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-galv">{x.result.indicative}</p>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-steel-700 pt-5">
            <a
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent((locale === "ar" ? "مرحبًا، أرغب في التحدث مع مهندس RGS حول هذا النطاق:\n\n" : "Hello, I'd like to talk to an RGS engineer about this scope:\n\n") + summary().slice(0, 1500))}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("scope_engineer_whatsapp", { locale, structure: input.structure })}
              className="inline-flex min-h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black"
            >
              {locale === "ar" ? "تحدث مع مهندس عبر واتساب" : "Talk to an engineer on WhatsApp"}
            </a>
            <a href="#scope-send" className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-5 text-sm font-semibold text-bone hover:border-amber">
              {locale === "ar" ? "أرسل مع المخططات" : "Send with drawings"}
            </a>
          </div>
        </section>
      </div>

      {/* Send */}
      <section aria-labelledby="scope-send" className="mt-10 rounded-lg border border-steel-700 p-5 sm:p-8">
        <h2 id="scope-send" className="font-display text-2xl font-bold">
          {x.send.title}
        </h2>
        <p className="mt-2 max-w-2xl text-galv">{x.send.lead}</p>

        {status === "sent" ? (
          <div role="status" className="mt-6 rounded-md border border-tag-green/40 bg-tag-green/10 p-6">
            <p className="text-lg font-semibold">{x.send.doneTitle}</p>
            <p className="mt-1">
              {x.send.doneRef}: <b dir="ltr">{ref}</b>
            </p>
            {trackable ? (
              <Link href={trackHref ? trackHref(ref) : `/${locale}/track?ref=${encodeURIComponent(ref)}`} className="mt-3 inline-block font-semibold text-amber underline underline-offset-4">
                {x.send.doneTrack}
              </Link>
            ) : (
              <p className="mt-2 text-sm text-galv">{x.send.doneNoTrack}</p>
            )}
          </div>
        ) : (
          <form onSubmit={submit} onFocus={() => (started.current ??= Date.now())} noValidate className="mt-6 grid gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="sc-name" label={x.send.name} required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={status === "invalid" && form.name.trim().length < 2 ? x.send.invalid : undefined} />
              <Field id="sc-co" label={x.send.company} autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <Field id="sc-ph" label={x.send.phone} required type="tel" autoComplete="tel" ltr value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={status === "invalid" && form.phone.replace(/\D/g, "").length < 6 ? x.send.invalid : undefined} />
              <Field id="sc-em" label={x.send.email} type="email" autoComplete="email" ltr value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Field id="sc-pr" label={x.send.project} value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} />
              <Field id="sc-loc" label={x.send.location} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>

            <RfqUploads r={r1} onChange={onFiles} onBusy={onBusy} />

            {ai && files.some((f) => f.kind !== "boq") && (
              <div className="rounded-md border border-amber/40 bg-amber/5 p-4">
                <p className="font-semibold">{x.ai.title}</p>
                <p className="mt-1 text-sm text-galv">{x.ai.lead}</p>
                <button type="button" onClick={readDrawing} disabled={aiState === "reading"} className="mt-3 inline-flex min-h-11 items-center rounded-full border border-amber px-5 text-sm font-semibold text-amber disabled:opacity-60">
                  {aiState === "reading" ? x.ai.reading : x.ai.button}
                </button>
                {aiState === "found" && <p className="mt-2 text-sm text-tag-green">{x.ai.found}</p>}
                {aiState === "none" && <p className="mt-2 text-sm text-galv">{x.ai.none}</p>}
              </div>
            )}

            <div>
              <label htmlFor="sc-notes" className={label}>
                {x.send.notes}
              </label>
              <textarea id="sc-notes" rows={4} maxLength={1500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${fieldInput} h-auto border-steel-600 py-3`} />
            </div>

            <div className="sr-only" aria-hidden>
              <input tabIndex={-1} autoComplete="off" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
            </div>

            {status === "invalid" && <p className="text-sm text-tag-red">{x.send.invalid}</p>}
            {status === "failed" && <p className="text-sm text-tag-red">{x.send.error}</p>}
            <div>
              <button type="submit" disabled={status === "sending" || busy} className="inline-flex h-14 items-center rounded-full bg-amber px-8 text-lg font-semibold text-black disabled:opacity-70">
                {status === "sending" ? x.send.sending : x.send.submit}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

/** Look up an enquiry by reference and the last four digits of the phone. */
export function TrackForm({ locale }: { locale: Locale }) {
  const x = getScope(locale).track;
  const [ref, setRef] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("ref");
    if (q) setRef(q.toUpperCase().slice(0, 30));
  }, []);
  const [p4, setP4] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "notfound" | "disabled">("idle");
  const [data, setData] = useState<{ ref: string; status: string; receivedAt: string; history: { at: string; status: string }[] } | null>(null);
  const fmt = (iso: string) => new Date(iso).toLocaleString(locale === "ar" ? "ar-SA" : "en-GB", { timeZone: "Asia/Riyadh", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const go = async (e: FormEvent) => {
    e.preventDefault();
    setState("loading");
    setData(null);
    try {
      const r = await fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref, phone4: p4 }) });
      const d = await r.json();
      if (r.ok && d.ok) {
        setData(d);
        setState("idle");
      } else setState(r.status === 503 ? "disabled" : "notfound");
    } catch {
      setState("notfound");
    }
  };

  const order = ["received", "reviewing", "quoted", "won"];
  const reached = data ? Math.max(0, order.indexOf(data.status)) : 0;

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-14">
      <form onSubmit={go} className="grid max-w-2xl gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-end">
        <Field id="tr-ref" label={x.ref} required ltr value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="RGS-261228-XXXXXX" autoComplete="off" />
        <Field id="tr-p4" label={x.phone4} required ltr inputMode="numeric" maxLength={4} value={p4} onChange={(e) => setP4(e.target.value.replace(/\D/g, "").slice(0, 4))} autoComplete="off" />
        <button type="submit" disabled={state === "loading"} className="h-12 rounded-full bg-amber px-6 font-semibold text-black disabled:opacity-70">
          {x.submit}
        </button>
      </form>
      <div aria-live="polite" className="mt-6 max-w-2xl">
        {state === "notfound" && <p className="text-tag-red">{x.notFound}</p>}
        {state === "disabled" && <p className="text-galv">{x.disabled}</p>}
        {data && (
          <div className="rounded-lg border border-steel-700 p-5 sm:p-6">
            <p className="text-sm text-galv" dir="ltr">
              {data.ref}
            </p>
            <p className="mt-1 font-display text-2xl font-bold">{x.statuses[data.status] ?? data.status}</p>
            <p className="mt-2 text-bone/85">{x.explain[data.status]}</p>
            {data.status !== "closed" && (
              <ol className="mt-5 grid grid-cols-4 gap-2">
                {order.map((s, i) => (
                  <li key={s} className="text-xs">
                    <span className={`block h-2 rounded-full ${i <= reached ? "bg-amber" : "bg-steel-700"}`} />
                    <span className={`mt-2 block ${i <= reached ? "text-bone" : "text-galv"}`}>{x.statuses[s]}</span>
                  </li>
                ))}
              </ol>
            )}
            <ul className="mt-5 space-y-1 text-sm text-galv">
              {data.history.map((h, i) => (
                <li key={i}>
                  {fmt(h.at)}: {x.statuses[h.status] ?? h.status}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
