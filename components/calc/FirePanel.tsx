"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import { FIRE, FIRE_LIMITS, fireproof, type FireInput, type FireRating, type FireSystem, type Sections } from "@/lib/calc/fire";
import { fireSolids } from "@/lib/calc/solids";
import { getCalc } from "@/content/calc";
import { getCalc2 } from "@/content/calc2";
import { getCalc3 } from "@/content/calc3";
import { track } from "@/lib/track";
import { FireDrawing } from "./LayerDrawing2";
import { Bullets, Choice, Group, Kpis, Layers, NumField, Rows, ViewSwitch, Wizard, num, range, type Locale } from "./ui";

const Layers3D = dynamic(() => import("./Layers3D"), { ssr: false, loading: () => <div className="grid h-[280px] place-items-center text-sm text-galv">…</div> });
const SYSTEMS: FireSystem[] = ["cementitious", "intumescent"];
const RATINGS: FireRating[] = [30, 60, 90, 120];
const SECTIONS: Sections[] = ["heavy", "medium", "light"];
const SITES = ["build", "live", "offshore"] as const;

export function FirePanel({ locale, value: v, onChange, step, setStep, addButton, actions, onScaffold }: { locale: Locale; value: FireInput; onChange: (v: FireInput) => void; step: number; setStep: (n: number) => void; addButton: ReactNode; actions: ReactNode; onScaffold: () => void }) {
  const t = getCalc(locale);
  const T = getCalc3(locale).fire;
  const tip = getCalc2(locale).ins;
  const [view, setView] = useState<"iso" | "3d">("iso");
  const r = useMemo(() => fireproof(v), [v]);
  const i = r.input;
  const mid = (r.thickness[0] + r.thickness[1]) / 2;
  const solids = useMemo(() => fireSolids(i, mid), [i, mid]);
  const set = <K extends keyof FireInput>(k: K, x: FireInput[K]) => onChange({ ...v, [k]: x });
  const lim = (k: keyof FireInput) => FIRE_LIMITS[k] ?? [0, 1000];
  const nf = (k: keyof FireInput, label: string) => <NumField key={k} id={`fx-${k}`} label={label} value={v[k] as number} onChange={(x) => set(k, x as never)} min={lim(k)[0]} max={lim(k)[1]} />;
  const cem = i.system === "cementitious";
  const MM = locale === "ar" ? "مم" : "mm";
  const d = cem ? 0 : 1;

  const body = [
    <div key="s">
      <Group label={T.systemTitle} cols="sm:grid-cols-1">
        {SYSTEMS.map((s) => (
          <Choice key={s} on={i.system === s} onClick={() => onChange({ ...v, system: s, rating: s === "cementitious" && v.rating === 30 ? 60 : v.rating })} title={T.systems[s].name} line={T.systems[s].line} />
        ))}
      </Group>
      <Group label={T.exposure}>
        {(["internal", "external"] as const).map((e) => (
          <Choice key={e} on={v.exposure === e} onClick={() => set("exposure", e)} title={T.exposures[e]} />
        ))}
      </Group>
    </div>,
    <div key="r">
      <Group label={T.ratingTitle} cols="grid-cols-2 sm:grid-cols-4">
        {RATINGS.map((n) => (
          <Choice key={n} on={i.rating === n} onClick={() => !(cem && n === 30) && set("rating", n)} title={T.rating(n)} dim={cem && n === 30} />
        ))}
      </Group>
      {cem && <p className="mt-2 text-xs text-galv">{T.notFor30}</p>}
      <Group label={T.members} cols="sm:grid-cols-3">
        {(["beams", "columns", "mixed"] as const).map((m) => (
          <Choice key={m} on={v.members === m} onClick={() => set("members", m)} title={T.memberKinds[m]} />
        ))}
      </Group>
    </div>,
    <div key="m">
      <Group label={T.steelTitle}>
        {(["tonnes", "area"] as const).map((m) => (
          <Choice key={m} on={v.measure === m} onClick={() => set("measure", m)} title={T.measure[m]} />
        ))}
      </Group>
      <div className="mt-4 grid grid-cols-2 gap-4">{v.measure === "tonnes" ? nf("tonnes", T.tonnes) : nf("area", T.area)}</div>
      <Group label={T.sections} cols="sm:grid-cols-3">
        {SECTIONS.map((s) => (
          <Choice key={s} on={v.sections === s} onClick={() => set("sections", s)} title={T.sectionKinds[s].name} line={T.sectionKinds[s].line} />
        ))}
      </Group>
    </div>,
    <div key="w" className="mt-3">
      <div className="grid grid-cols-2 gap-4">{nf("height", T.height)}</div>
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
    [range(r.thickness, locale, d), cem ? R.thicknessCem : R.thicknessInt],
    [range(r.coats, locale), cem ? R.passes : R.coats],
    [range(r.crewDays, locale), R.crew],
  ];
  const rows: [string, string][] = cem ? [[R.bags, range(r.bags, locale)], [R.kg, range(r.kg, locale)]] : [[R.litres, range(r.litres, locale)]];
  rows.push([R.primer, `≈ ${num(r.primer, locale)}`]);
  if (r.topcoat) rows.push([R.topcoat, `≈ ${num(r.topcoat, locale)}`]);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <section aria-label={t.start.services.fire.name} className="rounded-lg border border-steel-700 p-5 sm:p-6">
        <Wizard steps={T.steps} step={step} setStep={setStep} body={body[step]} last={addButton} locale={locale} back={t.back} next={t.next} />
      </section>
      <section aria-labelledby="fx-out" aria-live="polite" className="theme-blueprint bp-grid bp-panel rounded-xl p-5 text-bone sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="fx-out" className="font-display text-xl font-semibold">
            {t.result.title}
          </h2>
          {!FIRE.verified && <span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber">{t.result.indicative}</span>}
        </div>
        <ViewSwitch view={view} setView={(x) => (setView(x), x === "3d" && track("calc_3d", { locale, service: "fire" }))} iso={t.view.iso} three={t.view.three} />
        <div className="bp-sheet mt-3 rounded-md p-2" dir="ltr">
          {view === "iso" ? (
            <FireDrawing f={i} thickness={mid} thick={`${T.systems[i.system].name} · ${range(r.thickness, locale, d)} ${MM}`} layers={R.layers[i.system]} title={T.systems[i.system].name} />
          ) : (
            <Layers3D solids={solids} hint={t.view.drag} reset={t.view.reset} failed={t.view.failed} />
          )}
        </div>
        <Kpis list={kpis} />
        <Rows title={R.materialsTitle} rows={rows} />
        <Layers title={R.buildupTitle} list={R.layers[i.system]} />
        {r.scaffold && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border-s-4 border-amber bg-steel-800 p-3 text-sm">
            <span>{tip.scaffoldTip}</span>
            <button type="button" onClick={onScaffold} className="min-h-9 rounded-full bg-amber px-4 text-xs font-semibold text-black">
              {tip.scaffoldAdd}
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
