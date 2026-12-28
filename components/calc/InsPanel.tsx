"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import { INS, INS_FIELDS, INS_LIMITS, NPS, insulate, materialsFor, npsLabel, type Cladding, type InsInput, type InsKind, type InsMaterial } from "@/lib/calc/insulation";
import { insSolids } from "@/lib/calc/solids";
import { getCalc } from "@/content/calc";
import { getCalc2 } from "@/content/calc2";
import { fieldInput } from "@/components/Field";
import { track } from "@/lib/track";
import { InsDrawing } from "./LayerDrawing";
import { Bullets, Check, Choice, Group, Kpis, Layers, NumField, Rows, ViewSwitch, Wizard, num, range, type Locale } from "./ui";

const Layers3D = dynamic(() => import("./Layers3D"), { ssr: false, loading: () => <div className="grid h-[280px] place-items-center text-sm text-galv">…</div> });

const KINDS: InsKind[] = ["pipe", "tank", "duct", "equipment"];
const MATS: InsMaterial[] = ["rockwool", "calsil", "pir", "cellglass"];
const CLADS: Cladding[] = ["aluminium", "stainless", "galvanised"];
const SITES = ["build", "live", "offshore"] as const;

export function InsPanel({ locale, value: v, onChange, step, setStep, addButton, actions, onScaffold }: { locale: Locale; value: InsInput; onChange: (v: InsInput) => void; step: number; setStep: (n: number) => void; addButton: ReactNode; actions: ReactNode; onScaffold: () => void }) {
  const t = getCalc(locale);
  const T = getCalc2(locale).ins;
  const [view, setView] = useState<"iso" | "3d">("iso");
  const r = useMemo(() => insulate(v), [v]);
  const solids = useMemo(() => insSolids(r.input, r.thickness, r.cold), [r]);
  const set = <K extends keyof InsInput>(k: K, x: InsInput[K]) => onChange({ ...v, [k]: x });
  const lim = (k: keyof InsInput) => INS_LIMITS[k] ?? [0, 1000];
  const suits = materialsFor(r.input.temp);
  const MM = locale === "ar" ? "مم" : "mm";
  const cladMm = (c: Cladding) => INS.claddingMm[c].replace("mm", MM);
  const setTemp = (temp: number) => {
    const ok = Number.isFinite(temp) ? materialsFor(Math.min(650, Math.max(-200, temp))) : [];
    onChange({ ...v, temp, material: ok.length && !ok.includes(v.material) ? ok[0] : v.material });
  };
  const nf = (k: keyof InsInput, label: string, hint?: string) => <NumField key={k} id={`ix-${k}`} label={label} value={v[k] as number} onChange={(x) => set(k, x as never)} min={lim(k)[0]} max={lim(k)[1]} hint={hint} />;

  const body = [
    <Group key="k" label={T.kindTitle}>
      {KINDS.map((k) => (
        <Choice key={k} on={v.kind === k} onClick={() => set("kind", k)} title={T.kinds[k].name} line={T.kinds[k].line} />
      ))}
    </Group>,
    <div key="t" className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{T.serviceTitle}</p>
      <div className="grid grid-cols-2 gap-4">{nf("temp", T.temp)}</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {T.presets.map(([name, temp]) => (
          <button key={name} type="button" onClick={() => setTemp(temp)} className={`min-h-9 rounded-full border px-3 text-xs font-semibold ${v.temp === temp ? "border-amber bg-amber/10 text-bone" : "border-steel-600 text-bone/85 hover:border-amber"}`}>
            {name} · <span dir="ltr">{num(temp, locale)} °C</span>
          </button>
        ))}
      </div>
      <p className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${r.cold ? "bg-sky-500/15 text-sky-300" : "bg-amber/15 text-amber"}`}>{r.cold ? T.cold : T.hot}</p>
    </div>,
    <div key="m">
      <Group label={T.material}>
        {MATS.map((m) => (
          <Choice key={m} on={v.material === m} onClick={() => set("material", m)} title={T.materials[m].name} line={T.materials[m].line} badge={suits.includes(m) ? T.suits : T.notSuited} dim={!suits.includes(m)} />
        ))}
      </Group>
      <Group label={T.cladding} cols="sm:grid-cols-3">
        {CLADS.map((c) => (
          <Choice key={c} on={v.cladding === c} onClick={() => set("cladding", c)} title={T.claddings[c]} line={cladMm(c)} />
        ))}
      </Group>
      <div className="mt-4 grid grid-cols-2 gap-4">{nf("thickness", T.thickness, T.thicknessHint(r.suggested))}</div>
    </div>,
    <div key="s" className="mt-3">
      <div className="grid grid-cols-2 gap-4">
        {INS_FIELDS[v.kind].map((k) => {
          if (k === "nps")
            return (
              <div key={k}>
                <label htmlFor="ix-nps" className="mb-2 block text-sm text-bone/85">
                  {T.nps}
                </label>
                <select id="ix-nps" dir="ltr" value={v.nps} onChange={(e) => set("nps", Number(e.target.value))} className={`${fieldInput} border-steel-600 rtl:text-right`}>
                  {NPS.map(([n, od]) => (
                    <option key={n} value={n}>
                      {npsLabel(n)} · {od} mm
                    </option>
                  ))}
                </select>
              </div>
            );
          if (k === "roof") return null;
          const label = k === "length" ? T.length[v.kind] : (T[k as "elbows"] as string);
          return nf(k, label);
        })}
        {nf("elevation", T.elevation)}
      </div>
      {v.kind === "tank" && <Check label={T.roof} checked={v.roof} onChange={(x) => set("roof", x)} />}
      <Group label={t.site.kind} cols="sm:grid-cols-3">
        {SITES.map((s) => (
          <Choice key={s} on={v.site === s} onClick={() => set("site", s)} title={t.site.kinds[s]} />
        ))}
      </Group>
    </div>,
  ];

  const R = T.r;
  const kpis: [string, string][] = [
    [num(r.surface, locale), R.surface],
    r.input.kind === "pipe" ? [num(r.equivLength, locale), R.equiv] : [num(r.thickness, locale), `${R.thickness} · ${R.layers(r.layers)}`],
    [num(r.volume, locale, 1), R.volume],
    [num(r.cladding, locale), R.cladding],
    [range(r.crewDays, locale), R.crew],
    r.input.kind === "pipe" ? [num(r.thickness, locale), `${R.thickness} · ${R.layers(r.layers)}`] : [num(r.sections, locale), R.slabs],
  ];
  const rows: [string, string][] = [
    [r.packUnit === "sections" ? R.sections : R.slabs, `≈ ${num(r.sections, locale)}`],
    [R.sheets, `≈ ${num(r.sheets, locale)}`],
    [R.bands, `≈ ${num(r.bands, locale)}`],
  ];
  if (r.mastic) rows.push([R.mastic, `≈ ${num(r.mastic, locale)}`]);
  const build = [R.buildup.base, `${R.buildup.ins}: ${T.materials[r.input.material].name}, ${num(r.thickness, locale)} ${MM} (${R.layers(r.layers)})`, ...(r.cold ? [R.buildup.vb] : []), `${R.buildup.clad}: ${T.claddings[r.input.cladding]} ${cladMm(r.input.cladding)}`];

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <section aria-label={getCalc(locale).start.services.insulate.name} className="rounded-lg border border-steel-700 p-5 sm:p-6">
        <Wizard steps={T.steps} step={step} setStep={setStep} body={body[step]} last={addButton} locale={locale} back={t.back} next={t.next} />
      </section>
      <section aria-labelledby="ix-out" aria-live="polite" className="theme-blueprint bp-grid bp-panel rounded-xl p-5 text-bone sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ix-out" className="font-display text-xl font-semibold">
            {t.result.title}
          </h2>
          {!INS.verified && <span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber">{t.result.indicative}</span>}
        </div>
        <ViewSwitch view={view} setView={(x) => (setView(x), x === "3d" && track("calc_3d", { locale, service: "insulate" }))} iso={t.view.iso} three={t.view.three} />
        <div className="bp-sheet mt-3 rounded-md p-2" dir="ltr">
          {view === "iso" ? (
            <InsDrawing i={r.input} thickness={r.thickness} layers={r.layers} cold={r.cold} L={{ base: R.buildup.base, ins: T.materials[r.input.material].name, vb: R.buildup.vb, clad: T.claddings[r.input.cladding], thick: (mm) => `${num(mm, locale)} ${MM}`, title: T.kinds[r.input.kind].name }} />
          ) : (
            <Layers3D solids={solids} hint={t.view.drag} reset={t.view.reset} failed={t.view.failed} />
          )}
        </div>
        {!r.materialOk && <p className="mt-3 rounded-md bg-tag-red/15 p-3 text-sm text-bone">{T.materials[r.input.material].name}: {T.notSuited}</p>}
        <Kpis list={kpis} />
        <Rows title={R.materialsTitle} rows={rows} />
        <Layers title={R.buildupTitle} list={build} />
        {r.scaffold && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border-s-4 border-amber bg-steel-800 p-3 text-sm">
            <span>{T.scaffoldTip}</span>
            <button type="button" onClick={onScaffold} className="min-h-9 rounded-full bg-amber px-4 text-xs font-semibold text-black">
              {T.scaffoldAdd}
            </button>
          </div>
        )}
        <Bullets title={t.result.checksTitle} list={r.checks.map((c) => R.checks[c])} />
        <p className="mt-4 text-xs text-galv">{T.assumptions}</p>
        {actions}
      </section>
    </div>
  );
}
