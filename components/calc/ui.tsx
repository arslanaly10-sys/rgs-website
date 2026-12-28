"use client";

import type { ReactNode } from "react";
import { fieldInput } from "@/components/Field";

export type Locale = "en" | "ar";
export const num = (n: number, l: Locale, d = 0) => n.toLocaleString(l === "ar" ? "ar-SA" : "en", { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const range = ([a, b]: [number, number], l: Locale, d = 0) => (Math.round(a * 10 ** d) === Math.round(b * 10 ** d) ? num(a, l, d) : `${num(a, l, d)}–${num(b, l, d)}`);

export function Choice({ on, onClick, title, line, badge, dim }: { on: boolean; onClick: () => void; title: string; line?: string; badge?: string; dim?: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={`flex min-h-14 w-full flex-col items-start justify-center rounded-md border px-3 py-2.5 text-start transition-colors ${on ? "border-amber bg-amber/10" : "border-steel-600 hover:border-bone/50"} ${dim && !on ? "opacity-60" : ""}`}
    >
      <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-bone">
        {title}
        {badge && <span className="shrink-0 text-xs font-normal text-galv">{badge}</span>}
      </span>
      {line && <span className="mt-0.5 text-xs leading-snug text-galv">{line}</span>}
    </button>
  );
}

export function Group({ label, children, cols = "sm:grid-cols-2" }: { label: string; children: ReactNode; cols?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{label}</p>
      <div className={`grid grid-cols-1 gap-2 ${cols}`}>{children}</div>
    </div>
  );
}

export function NumField({ id, label, value, onChange, min, max, hint }: { id: string; label: string; value: number; onChange: (v: number) => void; min: number; max: number; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-bone/85">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="any"
        dir="ltr"
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
        className={`${fieldInput} border-steel-600 rtl:text-right`}
      />
      {hint && <p className="mt-1 text-xs text-galv">{hint}</p>}
    </div>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-bone">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-amber" />
      {label}
    </label>
  );
}

/** Numbered step chips, Back / Next, and the last step's add button. */
export function Wizard({ steps, step, setStep, body, last, locale, back, next }: { steps: string[]; step: number; setStep: (n: number) => void; body: ReactNode; last: ReactNode; locale: Locale; back: string; next: string }) {
  const end = steps.length - 1;
  return (
    <>
      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((s, n) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => setStep(n)}
              aria-current={step === n ? "step" : undefined}
              className={`flex min-h-11 w-full flex-col items-start justify-center rounded-md px-2 text-start text-xs font-semibold transition-colors ${step === n ? "bg-amber text-black" : n < step ? "bg-steel-800 text-bone" : "bg-steel-900 text-galv"}`}
            >
              <span className="opacity-70">{num(n + 1, locale)}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-2">{body}</div>
      <div className="mt-6 flex justify-between gap-3">
        <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-5 text-sm font-semibold text-bone disabled:opacity-40">
          {back}
        </button>
        {step < end ? (
          <button type="button" onClick={() => setStep(Math.min(end, step + 1))} className="inline-flex min-h-11 items-center rounded-full bg-amber px-6 text-sm font-semibold text-black">
            {next}
          </button>
        ) : (
          last
        )}
      </div>
    </>
  );
}

/** The drawing / 3D switch above a result. */
export function ViewSwitch({ view, setView, iso, three }: { view: "iso" | "3d"; setView: (v: "iso" | "3d") => void; iso: string; three: string }) {
  return (
    <div role="tablist" aria-label={iso} className="mt-4 inline-flex rounded-full border border-steel-700 p-1">
      {(["iso", "3d"] as const).map((v) => (
        <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`min-h-9 rounded-full px-4 text-sm font-semibold ${view === v ? "bg-bone text-black" : "text-bone/80"}`}>
          {v === "iso" ? iso : three}
        </button>
      ))}
    </div>
  );
}

export function Kpis({ list }: { list: [string, string][] }) {
  return (
    <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {list.map(([v, k]) => (
        <div key={k} className="rounded-md border border-steel-700 p-3">
          <dd className="font-display text-xl font-bold leading-tight">{v}</dd>
          <dt className="mt-1 text-xs text-galv">{k}</dt>
        </div>
      ))}
    </dl>
  );
}

export function Rows({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <>
      <h3 className="mt-5 text-sm font-semibold">{title}</h3>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-steel-800 last:border-0">
              <td className="py-1.5 text-bone/85">{k}</td>
              <td className="py-1.5 text-end font-semibold tabular-nums">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function Bullets({ title, list }: { title: string; list: string[] }) {
  return (
    <>
      <h3 className="mt-4 text-sm font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-bone/85">
        {list.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </>
  );
}

export function Layers({ title, list }: { title: string; list: string[] }) {
  return (
    <>
      <h3 className="mt-5 text-sm font-semibold">{title}</h3>
      <ol className="mt-2 grid gap-1 text-sm">
        {list.map((l, k) => (
          <li key={l} className="flex items-center gap-2 rounded bg-steel-800 px-3 py-1.5">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber text-[11px] font-bold text-black">{k + 1}</span>
            {l}
          </li>
        ))}
      </ol>
    </>
  );
}
