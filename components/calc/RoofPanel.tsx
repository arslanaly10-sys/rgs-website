"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import { ROOF, ROOF_LIMITS, roof, type BoardType, type RoofInput, type RoofSystem } from "@/lib/calc/roof";
import { roofSolids } from "@/lib/calc/solids";
import { getCalc } from "@/content/calc";
import { getCalc2 } from "@/content/calc2";
import { fieldInput } from "@/components/Field";
import { track } from "@/lib/track";
import { RoofDrawing } from "./LayerDrawing";
import { Bullets, Check, Choice, Group, Kpis, Layers, NumField, Rows, ViewSwitch, Wizard, num, range, type Locale } from "./ui";

const Layers3D = dynamic(() => import("./Layers3D"), { ssr: false, loading: () => <div className="grid h-[280px] place-items-center text-sm text-galv">…</div> });
const SYSTEMS: RoofSystem[] = ["boards", "foam", "coating"];
const BOARDS: BoardType[] = ["xps", "eps", "pir"];
const SITES = ["build", "live", "offshore"] as const;

export function RoofPanel({ locale, value: v, onChange, step, setStep, addButton, actions, onScaffold }: { locale: Locale; value: RoofInput; onChange: (v: RoofInput) => void; step: number; setStep: (n: number) => void; addButton: ReactNode; actions: ReactNode; onScaffold: () => void }) {
  const t = getCalc(locale);
  const T = getCalc2(locale).roof;
  const T1 = getCalc2(locale).ins;
  const [view, setView] = useState<"iso" | "3d">("iso");
  const r = useMemo(() => roof(v), [v]);
  const solids = useMemo(() => roofSolids(r.input), [r]);
  const set = <K extends keyof RoofInput>(k: K, x: RoofInput[K]) => onChange({ ...v, [k]: x });
  const lim = (k: keyof RoofInput) => ROOF_LIMITS[k] ?? [0, 1000];
  const nf = (k: keyof RoofInput, label: string) => <NumField key={k} id={`rx-${k}`} label={label} value={v[k] as number} onChange={(x) => set(k, x as never)} min={lim(k)[0]} max={lim(k)[1]} />;
  const pickSystem = (s: RoofSystem) => {
    const list = s === "coating" ? null : ROOF.thicknesses[s];
    onChange({ ...v, system: s, thickness: list && !list.includes(v.thickness) ? list[2] : v.thickness });
  };

  const body = [
    <div key="s">
      <Group label={T.systemTitle} cols="sm:grid-cols-1">
        {SYSTEMS.map((s) => (
          <Choice key={s} on={v.system === s} onClick={() => pickSystem(s)} title={T.systems[s].name} line={T.systems[s].line} />
        ))}
      </Group>
      {v.system === "boards" && (
        <Group label={T.board} cols="sm:grid-cols-3">
          {BOARDS.map((b) => (
            <Choice key={b} on={v.board === b} onClick={() => set("board", b)} title={T.boards[b]} line={T.boardLines[b]} />
          ))}
        </Group>
      )}
    </div>,
    <div key="r" className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{T.roofTitle}</p>
      <div className="grid grid-cols-2 gap-4">
        {nf("length", T.length)}
        {nf("width", T.width)}
        {v.system === "coating" ? (
          nf("coats", T.coats)
        ) : (
          <div>
            <label htmlFor="rx-th" className="mb-2 block text-sm text-bone/85">
              {T.thickness}
            </label>
            <select id="rx-th" dir="ltr" value={v.thickness} onChange={(e) => set("thickness", Number(e.target.value))} className={`${fieldInput} border-steel-600 rtl:text-right`}>
              {ROOF.thicknesses[v.system].map((n) => (
                <option key={n} value={n}>
                  {num(n, locale)} {locale === "ar" ? "مم" : "mm"}
                </option>
              ))}
            </select>
          </div>
        )}
        {v.parapet && nf("upturn", T.upturn)}
      </div>
      <Check label={T.parapet} checked={v.parapet} onChange={(x) => set("parapet", x)} />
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
    [num(r.area, locale), R.area],
    [num(r.roof, locale), R.roof],
    [num(r.upturns, locale), R.upturns],
    [range(r.crewDays, locale), R.crew],
  ];
  if (r.uValue) kpis.splice(2, 0, [num(r.uValue, locale, 2), R.u]);
  const rows: [string, string][] = [];
  if (r.boards) rows.push([R.boards, `≈ ${num(r.boards, locale)}`]);
  if (r.geotextile) rows.push([R.geotextile, `≈ ${num(r.geotextile, locale)}`]);
  if (r.gravel) rows.push([R.gravel, `≈ ${num(r.gravel, locale, 1)}`]);
  if (r.foamKg) rows.push([R.foam, `≈ ${num(r.foamKg, locale)}`]);
  if (r.topcoat[1]) rows.push([R.topcoat, range(r.topcoat, locale)]);
  if (r.coating[1]) rows.push([R.coating, range(r.coating, locale)]);
  if (r.primer) rows.push([R.primer, `≈ ${num(r.primer, locale)}`]);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <section aria-label={t.start.services.heat.name} className="rounded-lg border border-steel-700 p-5 sm:p-6">
        <Wizard steps={T.steps} step={step} setStep={setStep} body={body[step]} last={addButton} locale={locale} back={t.back} next={t.next} />
      </section>
      <section aria-labelledby="rx-out" aria-live="polite" className="theme-blueprint bp-grid bp-panel rounded-xl p-5 text-bone sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="rx-out" className="font-display text-xl font-semibold">
            {t.result.title}
          </h2>
          {!ROOF.verified && <span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber">{t.result.indicative}</span>}
        </div>
        <ViewSwitch view={view} setView={(x) => (setView(x), x === "3d" && track("calc_3d", { locale, service: "heat" }))} iso={t.view.iso} three={t.view.three} />
        <div className="bp-sheet mt-3 rounded-md p-2" dir="ltr">
          {view === "iso" ? <RoofDrawing r={r.input} layers={R.layers[r.input.system]} title={T.systems[r.input.system].name} /> : <Layers3D solids={solids} hint={t.view.drag} reset={t.view.reset} failed={t.view.failed} />}
        </div>
        <Kpis list={kpis} />
        <Rows title={R.materialsTitle} rows={rows} />
        <Layers title={R.buildupTitle} list={R.layers[r.input.system]} />
        {r.scaffold && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border-s-4 border-amber bg-steel-800 p-3 text-sm">
            <span>{T1.scaffoldTip}</span>
            <button type="button" onClick={onScaffold} className="min-h-9 rounded-full bg-amber px-4 text-xs font-semibold text-black">
              {T1.scaffoldAdd}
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
