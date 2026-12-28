"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import { WP, WP_FIELDS, WP_LIMITS, WP_PRESET, WP_SYSTEMS, waterproof, type WpArea, type WpInput } from "@/lib/calc/waterproof";
import { wpSolids } from "@/lib/calc/solids";
import { getCalc } from "@/content/calc";
import { getCalc2 } from "@/content/calc2";
import { getCalc3 } from "@/content/calc3";
import { track } from "@/lib/track";
import { WaterDrawing } from "./LayerDrawing2";
import { Bullets, Check, Choice, Group, Kpis, Layers, NumField, Rows, ViewSwitch, Wizard, num, range, type Locale } from "./ui";

const Layers3D = dynamic(() => import("./Layers3D"), { ssr: false, loading: () => <div className="grid h-[280px] place-items-center text-sm text-galv">…</div> });
const AREAS: WpArea[] = ["roof", "basement", "wet", "tank"];
const SITES = ["build", "live", "offshore"] as const;

export function wpLayers(v: WpInput, l: Locale) {
  const L = getCalc3(l).wp.r.layers[v.system];
  return L[v.area] ?? Object.values(L)[0] ?? [];
}

export function WaterPanel({ locale, value: v, onChange, step, setStep, addButton, actions, onScaffold }: { locale: Locale; value: WpInput; onChange: (v: WpInput) => void; step: number; setStep: (n: number) => void; addButton: ReactNode; actions: ReactNode; onScaffold: () => void }) {
  const t = getCalc(locale);
  const T = getCalc3(locale).wp;
  const tip = getCalc2(locale).ins;
  const [view, setView] = useState<"iso" | "3d">("iso");
  const r = useMemo(() => waterproof(v), [v]);
  const i = r.input;
  const solids = useMemo(() => wpSolids(i), [i]);
  const set = <K extends keyof WpInput>(k: K, x: WpInput[K]) => onChange({ ...v, [k]: x });
  const lim = (k: keyof WpInput) => WP_LIMITS[k] ?? [0, 1000];
  const nf = (k: keyof WpInput, label: string) => <NumField key={k} id={`wx-${k}`} label={label} value={v[k] as number} onChange={(x) => set(k, x as never)} min={lim(k)[0]} max={lim(k)[1]} />;
  const layers = wpLayers(i, locale);

  const body = [
    <Group key="a" label={T.areaTitle}>
      {AREAS.map((a) => (
        <Choice key={a} on={v.area === a} onClick={() => onChange({ ...v, ...WP_PRESET[a], area: a })} title={T.areas[a].name} line={T.areas[a].line} />
      ))}
    </Group>,
    <div key="s">
      <Group label={T.systemTitle} cols="sm:grid-cols-1">
        {WP_SYSTEMS[i.area].map((s) => (
          <Choice key={s} on={i.system === s} onClick={() => set("system", s)} title={T.systems[s].name} line={T.systems[s].line} />
        ))}
      </Group>
      {i.area === "tank" && <p className="mt-3 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-300">{T.potable}</p>}
    </div>,
    <div key="z" className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{T.sizesTitle}</p>
      <div className="grid grid-cols-2 gap-4">
        {WP_FIELDS[i.area].map((k) => nf(k, k === "length" ? T.length[i.area] : k === "width" ? T.width[i.area] : k === "depth" ? T.depth[i.area] : k === "rooms" ? T.rooms : T.penetrations))}
        {i.area === "roof" && v.parapet && nf("upturn", T.upturn)}
      </div>
      {i.area === "roof" && <Check label={T.parapet} checked={v.parapet} onChange={(x) => set("parapet", x)} />}
    </div>,
    <div key="w" className="mt-3">
      {i.area === "roof" && <div className="grid grid-cols-2 gap-4">{nf("height", T.height)}</div>}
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
    [num(r.flat, locale), R.flat],
    [num(r.vertical, locale), R.vertical],
    [num(r.details, locale), R.details],
    [range(r.crewDays, locale), R.crew],
  ];
  const rows: [string, string][] = [];
  if (r.rolls) rows.push([R.rolls(r.layers), `≈ ${num(r.rolls, locale)}`]);
  if (r.kg[1]) rows.push([R.kg, range(r.kg, locale)], [R.packs, range(r.packs, locale)]);
  if (r.primer) rows.push([R.primer, `≈ ${num(r.primer, locale)}`]);
  rows.push([R.detailsRow, `≈ ${num(r.details, locale)}`]);
  if (r.protection) rows.push([R.protection, `≈ ${num(r.protection, locale)}`]);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <section aria-label={t.start.services.waterproof.name} className="rounded-lg border border-steel-700 p-5 sm:p-6">
        <Wizard steps={T.steps} step={step} setStep={setStep} body={body[step]} last={addButton} locale={locale} back={t.back} next={t.next} />
      </section>
      <section aria-labelledby="wx-out" aria-live="polite" className="theme-blueprint bp-grid bp-panel rounded-xl p-5 text-bone sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="wx-out" className="font-display text-xl font-semibold">
            {t.result.title}
          </h2>
          {!WP.verified && <span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber">{t.result.indicative}</span>}
        </div>
        <ViewSwitch view={view} setView={(x) => (setView(x), x === "3d" && track("calc_3d", { locale, service: "waterproof" }))} iso={t.view.iso} three={t.view.three} />
        <div className="bp-sheet mt-3 rounded-md p-2" dir="ltr">
          {view === "iso" ? <WaterDrawing w={i} layers={layers} title={T.areas[i.area].name} /> : <Layers3D solids={solids} hint={t.view.drag} reset={t.view.reset} failed={t.view.failed} />}
        </div>
        <Kpis list={kpis} />
        <Rows title={R.materialsTitle} rows={rows} />
        <Layers title={R.buildupTitle} list={layers} />
        {r.test && <p className="mt-4 rounded-md border-s-4 border-sky-400 bg-steel-800 p-3 text-sm">{R.test[r.test]}</p>}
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
