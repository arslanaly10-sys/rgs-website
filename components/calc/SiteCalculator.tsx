"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ASSUME, DEFAULT_INPUT, FIELDS, LIMITS, PRESET, build, quantities, type Duty, type ScaffoldInput, type Site, type Structure, type System } from "@/lib/calc/scaffold";
import { getCalc, type CalcDict, type Service } from "@/content/calc";
import { getP1 } from "@/content/p1";
import { WHATSAPP } from "@/content/contact";
import { stat, submitLead, track } from "@/lib/track";
import { Field, fieldInput } from "@/components/Field";
import { RfqUploads, type RfqFile } from "@/components/RfqUploads";
import { IsoView } from "./IsoView";
import { ServiceArt } from "./ServiceArt";
import { InsPanel } from "./InsPanel";
import { RoofPanel } from "./RoofPanel";
import { decodeItems, encodeItems, sizeOf, type Item } from "@/lib/calc/items";
import { INS_DEFAULT, insulate, npsLabel, type InsInput } from "@/lib/calc/insulation";
import { ROOF_DEFAULT, roof, type RoofInput } from "@/lib/calc/roof";
import { getCalc2, type Calc2Dict } from "@/content/calc2";
import { getCalc3 } from "@/content/calc3";
import { WP_DEFAULT, waterproof, type WpInput } from "@/lib/calc/waterproof";
import { FIRE_DEFAULT, fireproof, type FireInput } from "@/lib/calc/fire";
import { WaterPanel } from "./WaterPanel";
import { ScopeBar } from "@/components/agent/ScopeBar";
import { ScopeScene } from "./ScopeScene";
import { readList, SCOPE_EVENT, writeList, type ScopeEventDetail } from "@/lib/agent/bus";
import { FirePanel } from "./FirePanel";

type Locale = "en" | "ar";
const Scaffold3D = dynamic(() => import("./Scaffold3D"), { ssr: false, loading: () => <div className="grid h-[320px] place-items-center text-sm text-galv">…</div> });
const Compare3D = dynamic(() => import("./Compare3D"), { ssr: false, loading: () => <div className="grid h-[300px] place-items-center text-sm text-galv">…</div> });

const SERVICES: Service[] = ["scaffold", "insulate", "waterproof", "heat", "fire"];
const READY: Service[] = ["scaffold", "insulate", "waterproof", "heat", "fire"];
const STRUCTURES: Structure[] = ["facade", "tank", "rack", "birdcage", "tower", "cantilever", "stair", "loading"];
const SYSTEMS: System[] = ["ringlock", "cuplock", "tube"];
const DUTIES: Duty[] = ["light", "medium", "heavy"];
const SITES: Site[] = ["build", "live", "offshore"];

const num = (n: number, l: Locale, d = 0) => n.toLocaleString(l === "ar" ? "ar-SA" : "en", { maximumFractionDigits: d, minimumFractionDigits: 0 });
const range = ([a, b]: [number, number], l: Locale, d = 0) => (Math.round(a * 10 ** d) === Math.round(b * 10 ** d) ? num(a, l, d) : `${num(a, l, d)}–${num(b, l, d)}`);

/* ------------------------------------------------------------- small parts */

function Choice({ on, onClick, title, line, badge }: { on: boolean; onClick: () => void; title: string; line?: string; badge?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={`flex min-h-14 w-full flex-col items-start justify-center rounded-md border px-3 py-2.5 text-start transition-colors ${on ? "border-amber bg-amber/10" : "border-steel-600 hover:border-bone/50"}`}
    >
      <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-bone">
        {title}
        {badge && <span className="shrink-0 text-xs font-normal text-galv">{badge}</span>}
      </span>
      {line && <span className="mt-0.5 text-xs leading-snug text-galv">{line}</span>}
    </button>
  );
}

function Group({ label, children, cols = "sm:grid-cols-2" }: { label: string; children: ReactNode; cols?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{label}</p>
      <div className={`grid grid-cols-1 gap-2 ${cols}`}>{children}</div>
    </div>
  );
}

/* --------------------------------------------------------------- summary */

function describe(i: ScaffoldInput, t: CalcDict, l: Locale) {
  const q = quantities(i);
  const S = t.sizes;
  const parts = [
    `${t.structure.items[i.structure].name} · ${t.system.items[i.system].name} · ${t.system.duties[i.duty].name}`,
    ...FIELDS[i.structure].map((k) => {
      const v = q.input[k];
      const label = k === "length" ? S.length[i.structure] : k === "width" ? S.width[i.structure] ?? "" : k === "height" ? S.height[i.structure] : k === "elevation" ? S.elevation : k === "sides" ? S.sides : k === "platforms" ? S.platforms : S.quantity;
      return `${label}: ${v}`;
    }),
    i.netting && q.netting ? S.netting : "",
    `${t.site.weeks}: ${i.weeks} · ${t.site.kinds[i.site]}`,
    `→ ${num(q.face, l)} ${i.structure === "birdcage" || i.structure === "loading" ? t.result.deck : t.result.face}, ${range(q.tonnes, l, 1)} ${t.result.tonnes}, ${range(q.erectDays, l)} ${t.result.erect}`,
  ];
  return parts.filter(Boolean).join("\n");
}

function describeIns(v: InsInput, T: Calc2Dict, l: Locale) {
  const r = insulate(v);
  const i = r.input;
  const I = T.ins;
  const size =
    i.kind === "pipe"
      ? `${I.nps}: ${npsLabel(i.nps)}, ${I.length.pipe}: ${i.length}, ${I.elbows}: ${i.elbows}, ${I.valves}: ${i.valves}, ${I.flanges}: ${i.flanges}`
      : i.kind === "tank"
        ? `${I.diameter}: ${i.diameter}, ${I.height}: ${i.height}${i.roof ? `, ${I.roof}` : ""}`
        : i.kind === "duct"
          ? `${I.ductW}: ${i.ductW}, ${I.ductH}: ${i.ductH}, ${I.length.duct}: ${i.length}`
          : `${I.area}: ${i.area}`;
  return [
    `${I.kinds[i.kind].name} · ${num(i.temp, l)} °C · ${I.materials[i.material].name} ${num(r.thickness, l)} mm · ${I.claddings[i.cladding]}`,
    size,
    `${I.elevation}: ${i.elevation}`,
    `→ ${num(r.surface, l)} ${I.r.surface}, ${num(r.volume, l, 1)} ${I.r.volume}, ${num(r.cladding, l)} ${I.r.cladding}, ${range(r.crewDays, l)} ${I.r.crew}`,
  ].join("\n");
}

function describeRoof(v: RoofInput, T: Calc2Dict, l: Locale) {
  const r = roof(v);
  const i = r.input;
  const R = T.roof;
  return [
    `${R.systems[i.system].name}${i.system === "boards" ? ` (${R.boards[i.board]})` : ""}${i.system === "coating" ? ` · ${R.coats}: ${i.coats}` : ` · ${num(i.thickness, l)} ${l === "ar" ? "مم" : "mm"}`}`,
    `${R.length}: ${i.length}, ${R.width}: ${i.width}${i.parapet ? `, ${R.upturn}: ${i.upturn}` : ""}, ${R.height}: ${i.height}`,
    `→ ${num(r.area, l)} ${R.r.area}${r.uValue ? `, U ≈ ${num(r.uValue, l, 2)} W/m²K` : ""}, ${range(r.crewDays, l)} ${R.r.crew}`,
  ].join("\n");
}

function describeWp(v: WpInput, l: Locale) {
  const r = waterproof(v), i = r.input, W = getCalc3(l).wp;
  const size = [`${W.length[i.area]}: ${i.length}`, `${W.width[i.area]}: ${i.width}`, i.area !== "roof" ? `${W.depth[i.area]}: ${i.depth}` : "", i.area === "wet" ? `${W.rooms}: ${i.rooms}` : "", `${W.penetrations}: ${i.penetrations}`].filter(Boolean).join(", ");
  return [`${W.areas[i.area].name} · ${W.systems[i.system].name}`, size, `→ ${num(r.area, l)} ${W.r.area}, ${range(r.crewDays, l)} ${W.r.crew}`].join("\n");
}

function describeFire(v: FireInput, l: Locale) {
  const r = fireproof(v), i = r.input, F = getCalc3(l).fire;
  const d = i.system === "cementitious" ? 0 : 1;
  return [
    `${F.systems[i.system].name} · ${F.rating(i.rating)} · ${F.exposures[i.exposure]} · ${F.memberKinds[i.members]}`,
    `${i.measure === "tonnes" ? `${F.tonnes}: ${i.tonnes}` : `${F.area}: ${i.area}`} · ${F.sections}: ${F.sectionKinds[i.sections].name} · ${F.height}: ${i.height}`,
    `→ ${num(r.surface, l)} ${F.r.surface}, ${range(r.thickness, l, d)} ${i.system === "cementitious" ? F.r.thicknessCem : F.r.thicknessInt}, ${range(r.crewDays, l)} ${F.r.crew}`,
  ].join("\n");
}

function describeItem(it: Item, t: CalcDict, T: Calc2Dict, l: Locale) {
  const head = `[${t.start.services[it.s].name}]`;
  const body = it.s === "scaffold" ? describe(it.v, t, l) : it.s === "insulate" ? describeIns(it.v, T, l) : it.s === "heat" ? describeRoof(it.v, T, l) : it.s === "waterproof" ? describeWp(it.v, l) : describeFire(it.v, l);
  return `${head}\n${body}`;
}

function itemLine(it: Item, t: CalcDict, T: Calc2Dict, l: Locale): [string, string] {
  if (it.s === "scaffold") {
    const q = quantities(it.v);
    return [t.structure.items[it.v.structure].name, `${t.system.items[it.v.system].name} · ${num(q.face, l)} ${it.v.structure === "birdcage" || it.v.structure === "loading" ? t.result.deck : t.result.face} · ${range(q.tonnes, l, 1)} t`];
  }
  if (it.s === "insulate") {
    const r = insulate(it.v);
    return [`${T.ins.kinds[r.input.kind].name}`, `${T.ins.materials[r.input.material].name} ${num(r.thickness, l)} mm · ${num(r.surface, l)} ${T.ins.r.surface}`];
  }
  if (it.s === "waterproof") {
    const r = waterproof(it.v), W = getCalc3(l).wp;
    return [W.areas[r.input.area].name, `${W.systems[r.input.system].name} · ${num(r.area, l)} ${W.r.area}`];
  }
  if (it.s === "fire") {
    const r = fireproof(it.v), F = getCalc3(l).fire;
    return [F.systems[r.input.system].name, `${F.rating(r.input.rating)} · ${num(r.surface, l)} ${F.r.surface}`];
  }
  const r = roof(it.v);
  return [T.roof.systems[r.input.system].name, `${num(r.area, l)} ${T.roof.r.area}`];
}

/* --------------------------------------------------------------- the tool */

export function SiteCalculator({ locale, trackHref, printBase }: { locale: Locale; trackHref?: (ref: string) => string; printBase: string }) {
  const t = getCalc(locale);
  const r1 = getP1(locale).rfq;
  const [service, setService] = useState<Service | null>(null);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState<ScaffoldInput>(DEFAULT_INPUT);
  const T2 = getCalc2(locale);
  const [ins, setIns] = useState<InsInput>(INS_DEFAULT);
  const [rf, setRf] = useState<RoofInput>(ROOF_DEFAULT);
  const [stepI, setStepI] = useState(0);
  const [stepR, setStepR] = useState(0);
  const [wp, setWp] = useState<WpInput>(WP_DEFAULT);
  const [fr, setFr] = useState<FireInput>(FIRE_DEFAULT);
  const [stepW, setStepW] = useState(0);
  const [stepF, setStepF] = useState(0);
  const [list, setList] = useState<Item[]>([]);
  const [view, setView] = useState<"iso" | "3d" | "cmp">("iso");
  const [mode, setMode] = useState<null | "send" | "visit">(null);
  const [copied, setCopied] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLElement>(null);

  useEffect(() => stat("calc_open"), []);
  // shared link (?s=…) and the saved request list
  useEffect(() => {
    const s = new URLSearchParams(location.search).get("s");
    const shared = s ? decodeItems(s) : null;
    const saved = readList();
    if (shared?.length) {
      load(shared[0]);
      setList(shared.length > 1 ? shared : saved);
    } else setList(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [agentRuns, setAgentRuns] = useState(0);
  useEffect(() => writeList(list, { source: "calc" }), [list]);
  // the scope agent (bar or site assistant) changed the list: show it, and open the first new item
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<ScopeEventDetail>).detail;
      if (d?.source !== "agent") return;
      const l = readList();
      setList(l);
      setAgentRuns((n) => n + 1);
      const it = l[d.focus ?? 0] ?? l[0];
      if (it) load(it);
    };
    window.addEventListener(SCOPE_EVENT, on);
    return () => window.removeEventListener(SCOPE_EVENT, on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const model = useMemo(() => build(input), [input]);
  const q = useMemo(() => quantities(input, model), [input, model]);
  const set = <K extends keyof ScaffoldInput>(k: K, v: ScaffoldInput[K]) => setInput((p) => ({ ...p, [k]: v }));
  const pick = (s: Structure) => setInput((p) => ({ ...p, ...PRESET[s], structure: s }));
  const current: Item | null = service === "scaffold" ? { s: "scaffold", v: input } : service === "insulate" ? { s: "insulate", v: ins } : service === "heat" ? { s: "heat", v: rf } : service === "waterproof" ? { s: "waterproof", v: wp } : service === "fire" ? { s: "fire", v: fr } : null;
  const items: Item[] = list.length ? list : current ? [current] : [];
  function load(it: Item) {
    setService(it.s);
    if (it.s === "scaffold") (setInput(it.v), setStep(3));
    else if (it.s === "insulate") (setIns(it.v), setStepI(3));
    else if (it.s === "heat") (setRf(it.v), setStepR(2));
    else if (it.s === "waterproof") (setWp(it.v), setStepW(3));
    else (setFr(it.v), setStepF(3));
  }

  const open = (s: Service) => {
    setService(s);
    track("calc_service", { locale, service: s });
    stat("calc_start", { svc: s });
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const shareUrl = (all: Item[]) => `${location.origin}${location.pathname}?s=${encodeItems(all)}`;
  const share = async () => {
    const url = shareUrl(items);
    track("calc_share", { locale, items: items.length });
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return void (await navigator.share({ title: t.print.title, url }));
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };
  const add = () => {
    if (!current) return;
    setList((l) => [...l, current].slice(0, 20));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
    track("calc_add", { locale, service: current.s });
    stat("item_added", { svc: current.s, kind: "calc", size: sizeOf(current) });
  };
  /** From insulation or roof work at height: keep that item, then size the access scaffold. */
  const toScaffold = () => {
    if (current && !list.some((x) => JSON.stringify(x) === JSON.stringify(current))) setList((l) => [...l, current].slice(0, 20));
    let next: ScaffoldInput = DEFAULT_INPUT;
    if (current?.s === "insulate") {
      const v = insulate(current.v).input;
      if (v.kind === "tank") next = { ...DEFAULT_INPUT, ...PRESET.tank, structure: "tank", length: v.diameter, height: v.height + 1 };
      else if (v.kind === "pipe") next = { ...DEFAULT_INPUT, ...PRESET.rack, structure: "rack", length: Math.min(200, v.length), height: v.elevation + 2 };
      else next = { ...DEFAULT_INPUT, ...PRESET.tower, structure: "tower", height: v.elevation + 2 };
    } else if (current?.s === "heat") next = { ...DEFAULT_INPUT, ...PRESET.stair, structure: "stair", height: roof(current.v).input.height };
    else if (current?.s === "waterproof") next = { ...DEFAULT_INPUT, ...PRESET.stair, structure: "stair", height: waterproof(current.v).input.height };
    else if (current?.s === "fire") {
      const h = fireproof(current.v).input.height;
      next = h > 10 ? { ...DEFAULT_INPUT, ...PRESET.birdcage, structure: "birdcage", height: h } : { ...DEFAULT_INPUT, ...PRESET.tower, structure: "tower", height: h };
    }
    setInput({ ...next, site: current?.v.site ?? next.site });
    setStep(2);
    setService("scaffold");
    track("calc_scaffold_suggest", { locale, from: current?.s ?? "" });
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const summary = () => items.map((i, n) => `${items.length > 1 ? `${n + 1}. ` : ""}${describeItem(i, t, T2, locale)}`).join("\n\n");
  const wa = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent((locale === "ar" ? "مرحبًا، أرغب في التحدث مع مهندس RGS حول هذا النطاق:\n\n" : "Hello, I'd like to talk to an RGS engineer about this scope:\n\n") + summary().slice(0, 1500))}`;
  const go = (m: "send" | "visit") => {
    setMode(m);
    track(m === "send" ? "calc_send_open" : "calc_visit_open", { locale });
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // phones: each Next/Back starts the step at the top, so the new fields are in view
  const firstStep = useRef(true);
  const [framed, setFramed] = useState(true);
  useEffect(() => setFramed(window.self !== window.top), []);
  useEffect(() => {
    if (firstStep.current) return void (firstStep.current = false);
    if (window.innerWidth < 640) top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, stepI, stepW, stepF, stepR]);

  /* ---- wizard steps ---- */
  const numField = (k: keyof ScaffoldInput, label: string, hint?: string) => {
    const [lo, hi] = LIMITS[k] ?? [0, 1000];
    const id = `cx-${k}`;
    return (
      <div key={k}>
        <label htmlFor={id} className="mb-2 block text-sm text-bone/85">
          {label}
        </label>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={lo}
          max={hi}
          step="any"
          dir="ltr"
          value={Number.isFinite(input[k] as number) ? (input[k] as number) : ""}
          onChange={(e) => set(k, (e.target.value === "" ? NaN : Number(e.target.value)) as never)}
          className={`${fieldInput} border-steel-600 rtl:text-right`}
        />
        {hint && <p className="mt-1 text-xs text-galv">{hint}</p>}
      </div>
    );
  };

  const stepBody = [
    <Group key="s" label={t.structure.title}>
      {STRUCTURES.map((s) => (
        <Choice key={s} on={input.structure === s} onClick={() => pick(s)} title={t.structure.items[s].name} line={t.structure.items[s].line} />
      ))}
    </Group>,
    <div key="y">
      <Group label={t.system.title} cols="sm:grid-cols-1">
        {SYSTEMS.map((s) => (
          <Choice key={s} on={input.system === s} onClick={() => set("system", s)} title={t.system.items[s].name} line={t.system.items[s].line} />
        ))}
      </Group>
      <Group label={t.system.duty} cols="sm:grid-cols-3">
        {DUTIES.map((d) => (
          <Choice
            key={d}
            on={(input.structure === "loading" ? "heavy" : input.duty) === d}
            onClick={() => input.structure !== "loading" && set("duty", d)}
            title={t.system.duties[d].name}
            line={`${t.system.duties[d].line} · ${ASSUME.load[d]}`}
          />
        ))}
      </Group>
      <p className="mt-2 text-xs text-galv">
        {t.system.bayNote}: {num(ASSUME.bay[input.structure === "loading" ? "heavy" : input.duty], locale, 1)} m
      </p>
    </div>,
    <div key="z" className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{t.sizes.title}</p>
      <div className="grid grid-cols-2 gap-4">
        {FIELDS[input.structure].map((k) => {
          if (k === "sides")
            return (
              <div key={k}>
                <label htmlFor="cx-sides" className="mb-2 block text-sm text-bone/85">
                  {t.sizes.sides}
                </label>
                <select id="cx-sides" value={input.sides} onChange={(e) => set("sides", Number(e.target.value))} className={`${fieldInput} border-steel-600`}>
                  {[1, 2, 3, 4].map((v) => (
                    <option key={v} value={v}>
                      {num(v, locale)}
                    </option>
                  ))}
                </select>
              </div>
            );
          if (k === "width" && input.structure === "facade" && input.sides < 2) return null;
          const label =
            k === "length" ? t.sizes.length[input.structure] : k === "width" ? t.sizes.width[input.structure] ?? "" : k === "height" ? t.sizes.height[input.structure] : k === "elevation" ? t.sizes.elevation : k === "platforms" ? t.sizes.platforms : t.sizes.quantity;
          return numField(k, label, k === "platforms" ? t.sizes.platformsHint : undefined);
        })}
      </div>
      {["facade", "tank", "rack", "cantilever"].includes(input.structure) && (
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-bone">
          <input type="checkbox" checked={input.netting} onChange={(e) => set("netting", e.target.checked)} className="h-5 w-5 accent-amber" />
          {t.sizes.netting}
        </label>
      )}
    </div>,
    <div key="w" className="mt-3">
      <p className="mb-2 text-sm font-semibold text-bone/85">{t.site.title}</p>
      <div className="grid grid-cols-2 gap-4">{numField("weeks", t.site.weeks)}</div>
      <Group label={t.site.kind} cols="sm:grid-cols-3">
        {SITES.map((s) => (
          <Choice key={s} on={input.site === s} onClick={() => set("site", s)} title={t.site.kinds[s]} />
        ))}
      </Group>
    </div>,
  ];

  const actions = (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-steel-700 pt-5">
                <a href={wa()} target="_blank" rel="noopener noreferrer" onClick={() => track("calc_whatsapp", { locale })} className="inline-flex min-h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black">
                  {t.actions.whatsapp}
                </a>
                <button type="button" onClick={() => go("send")} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-4 text-sm font-semibold text-bone hover:border-amber">
                  {t.actions.send}
                </button>
                <button type="button" onClick={() => go("visit")} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-4 text-sm font-semibold text-bone hover:border-amber">
                  {t.actions.visit}
                </button>
                <a href={`${printBase}?s=${encodeItems(items)}`} target="_blank" rel="noopener" onClick={() => track("calc_pdf", { locale, items: items.length })} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-4 text-sm font-semibold text-bone hover:border-amber">
                  {t.actions.pdf}
                </a>
                <button type="button" onClick={share} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-4 text-sm font-semibold text-bone hover:border-amber">
                  {copied ? `✓ ${t.actions.copied}` : t.actions.share}
                </button>
              </div>
  );
  const addButton = (
    <button type="button" onClick={add} className="inline-flex min-h-11 items-center rounded-full bg-amber px-6 text-sm font-semibold text-black">
      {justAdded ? `✓ ${t.actions.added}` : t.actions.add}
    </button>
  );

  /* ---- results ---- */
  const deck = input.structure === "birdcage" || input.structure === "loading";
  const kpis: [string, string][] = [
    [num(q.face, locale), deck ? t.result.deck : t.result.face],
    [`${num(q.bays, locale)} × ${num(q.lifts, locale)}`, t.result.baysLifts],
    [range(q.tonnes, locale, 1), t.result.tonnes],
    [range(q.erectDays, locale), t.result.erect],
    [range(q.dismantleDays, locale), t.result.dismantle],
    q.netting ? [num(q.netting, locale), t.result.netting] : [num(q.boardedArea, locale), t.result.boarded],
  ];
  if (input.structure === "birdcage") kpis[0] = [num(q.volume, locale), t.result.volume];
  const tl = q.timeline;
  const total = tl.erect + tl.hire + tl.dismantle;

  return (
    <div id="calculator" className="calc-warm mx-auto max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12">
      <ScopeBar locale={locale} />
      <div ref={top} className="scroll-mt-24" />
      {/* service tabs */}
      <div role="tablist" aria-label={t.start.title} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {SERVICES.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={service === s}
            onClick={() => open(s)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${service === s ? "border-amber bg-amber text-black" : "border-steel-600 text-bone hover:border-amber"}`}
          >
            {t.start.services[s].name}
            {!READY.includes(s) && <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${service === s ? "bg-black/15" : "bg-steel-800 text-galv"}`}>{t.start.soon}</span>}
          </button>
        ))}
      </div>

      {service === null && (
        <section aria-labelledby="cx-start" className="mt-6">
          <h2 id="cx-start" className="font-display text-2xl font-bold text-bone sm:text-3xl">
            {t.start.title}
          </h2>
          <p className="mt-2 max-w-2xl text-galv">{t.start.lead}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => open(s)}
                className="group flex flex-col overflow-hidden rounded-xl border border-steel-700 bg-white text-start shadow-[0_1px_2px_rgba(17,24,39,0.05)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-amber hover:shadow-[0_18px_40px_-18px_rgba(10,30,70,0.45)] focus-visible:-translate-y-1 motion-reduce:transform-none"
              >
                <span className="bp-grid relative block aspect-[2/1] w-full border-b border-steel-700 sm:aspect-[5/3]" dir="ltr">
                  <ServiceArt s={s} />
                  <span className="absolute start-3 top-3 rounded-full bg-[#061327]/70 px-2 py-0.5 font-mono text-[0.6rem] font-semibold tracking-wider text-[#8cc8ff]">
                    RGS · {String(SERVICES.indexOf(s) + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="flex flex-1 flex-col items-start p-5">
                  <span className="font-display text-lg font-semibold text-bone">{t.start.services[s].name}</span>
                  <span className="mt-1 text-sm leading-snug text-galv">{t.start.services[s].line}</span>
                  {!READY.includes(s) && <span className="mt-3 rounded-full bg-steel-800 px-2.5 py-1 text-xs font-semibold text-galv">{t.start.soon}</span>}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-amber">
                    {t.start.go}
                    <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden>
                      <path d="M3 8h10m-4-4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {service && !READY.includes(service) && (
        <section className="mt-6 rounded-lg border border-steel-700 bg-steel-900 p-6 sm:p-8">
          <ServiceIcon s={service} />
          <h2 className="mt-4 font-display text-2xl font-bold text-bone">{t.start.services[service].name}</h2>
          <p className="mt-2 max-w-2xl text-galv">{t.start.services[service].line}</p>
          <p className="mt-4 inline-block rounded-full bg-steel-800 px-3 py-1 text-xs font-semibold text-galv">{t.start.soon}</p>
          <div className="mt-6">
            <a
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${locale === "ar" ? "مرحبًا، أحتاج إلى" : "Hello, I need"} ${t.start.services[service].name}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black"
            >
              {t.start.soonAsk}
            </a>
          </div>
        </section>
      )}

      {service === "scaffold" && (
        <>
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            {/* wizard */}
            <section aria-label={t.start.services.scaffold.name} className="rounded-lg border border-steel-700 p-5 sm:p-6">
              <ol className="grid grid-cols-4 gap-1.5">
                {t.steps.map((s, n) => (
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
              <div className="mt-2">{stepBody[step]}</div>
              <div className="mt-6 flex justify-between gap-3">
                <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-5 text-sm font-semibold text-bone disabled:opacity-40">
                  {t.back}
                </button>
                {step < 3 ? (
                  <button type="button" onClick={() => setStep((s) => Math.min(3, s + 1))} className="inline-flex min-h-11 items-center rounded-full bg-amber px-6 text-sm font-semibold text-black">
                    {t.next}
                  </button>
                ) : (
                  addButton
                )}
              </div>
            </section>

            {/* result */}
            <section aria-labelledby="cx-out" aria-live="polite" className="theme-blueprint bp-grid bp-panel rounded-xl p-5 text-bone sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="cx-out" className="font-display text-xl font-semibold">
                  {t.result.title}
                </h2>
                {!ASSUME.verified && <span className="rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold text-amber">{t.result.indicative}</span>}
              </div>
              <div role="tablist" aria-label={t.view.iso} className="mt-4 inline-flex rounded-full border border-steel-700 p-1">
                {(["iso", "3d", "cmp"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => (setView(v), v !== "iso" && track(v === "3d" ? "calc_3d" : "calc_compare", { locale, structure: input.structure }))}
                    className={`min-h-9 rounded-full px-4 text-sm font-semibold ${view === v ? "bg-bone text-black" : "text-bone/80"}`}
                  >
                    {v === "iso" ? t.view.iso : v === "3d" ? t.view.three : t.compare.tab}
                  </button>
                ))}
              </div>
              <div className="bp-sheet mt-3 rounded-md p-2" dir="ltr">
                {view === "iso" ? <IsoView model={model} label={`${t.structure.items[input.structure].name}, ${t.view.iso}`} /> : view === "3d" ? <Scaffold3D model={model} hint={t.view.drag} reset={t.view.reset} failed={t.view.failed} /> : <Compare3D model={model} failed={t.view.failed} />}
              </div>
              {view === "cmp" && <CompareCards t={t} locale={locale} input={input} onUse={(s) => (set("system", s), setView("3d"))} />}

              <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {kpis.map(([v, k]) => (
                  <div key={k} className="rounded-md border border-steel-700 p-3">
                    <dd className="font-display text-xl font-bold leading-tight">{v}</dd>
                    <dt className="mt-1 text-xs text-galv">{k}</dt>
                  </div>
                ))}
              </dl>

              <h3 className="mt-5 text-sm font-semibold">{t.result.componentsTitle}</h3>
              <table className="mt-2 w-full text-sm">
                <tbody>
                  {q.components.map((c) => (
                    <tr key={c.key} className="border-b border-steel-800 last:border-0">
                      <td className="py-1.5 text-bone/85">{t.result.components[c.key]}</td>
                      <td className="py-1.5 text-end font-semibold tabular-nums">≈ {num(c.n, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h3 className="mt-5 text-sm font-semibold">
                {t.result.timelineTitle} <span className="font-normal text-galv">({t.result.crews(q.crews)})</span>
              </h3>
              <div className="mt-2 flex h-9 overflow-hidden rounded-md text-xs font-semibold" aria-hidden>
                <span className="flex items-center justify-center bg-amber text-black" style={{ width: `${Math.max(12, (tl.erect / total) * 100)}%` }}>
                  {t.result.timeline.erect}
                </span>
                <span className="flex flex-1 items-center justify-center bg-steel-700 text-bone">{t.result.timeline.hire}</span>
                <span className="flex items-center justify-center bg-galv/60 text-black" style={{ width: `${Math.max(12, (tl.dismantle / total) * 100)}%` }}>
                  {t.result.timeline.dismantle}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-galv">
                {t.result.timeline.erect} ≈ {num(tl.erect, locale, 1)} · {t.result.timeline.hire} {num(tl.hire, locale)} · {t.result.timeline.dismantle} ≈ {num(tl.dismantle, locale, 1)} {t.result.weeks}
              </p>

              <div className="mt-5 rounded-md border-s-4 border-amber bg-steel-800 p-3 text-sm">
                <b className="block">{t.result.approachTitle}</b>
                {t.result.approach[q.approach]}
              </div>
              <h3 className="mt-4 text-sm font-semibold">{t.result.checksTitle}</h3>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-bone/85">
                {q.checks.map((c) => (
                  <li key={c}>{t.result.checks[c]}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-galv">{t.result.assumptions(q.bay, q.load)}</p>

              {actions}
            </section>
          </div>

        </>
      )}

      {service === "insulate" && <InsPanel locale={locale} value={ins} onChange={setIns} step={stepI} setStep={setStepI} addButton={addButton} actions={actions} onScaffold={toScaffold} />}
      {service === "waterproof" && <WaterPanel locale={locale} value={wp} onChange={setWp} step={stepW} setStep={setStepW} addButton={addButton} actions={actions} onScaffold={toScaffold} />}
      {service === "fire" && <FirePanel locale={locale} value={fr} onChange={setFr} step={stepF} setStep={setStepF} addButton={addButton} actions={actions} onScaffold={toScaffold} />}
      {service === "heat" && <RoofPanel locale={locale} value={rf} onChange={setRf} step={stepR} setStep={setStepR} addButton={addButton} actions={actions} onScaffold={toScaffold} />}

      {((service && READY.includes(service)) || list.length > 0) && (
        <>
          {/* request list */}
          <section aria-labelledby="cx-list" className="mt-6 rounded-lg border border-steel-700 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="cx-list" className="font-display text-xl font-semibold text-bone">
                {t.actions.listTitle} <span className="text-galv">({num(list.length, locale)})</span>
              </h2>
              {service && (!list.length || (service === "scaffold" ? step < 3 : service === "insulate" ? stepI < 3 : service === "waterproof" ? stepW < 3 : service === "fire" ? stepF < 3 : stepR < 2)) ? (
                <button type="button" onClick={add} className="inline-flex min-h-11 items-center rounded-full border border-amber px-5 text-sm font-semibold text-amber">
                  {justAdded ? `✓ ${t.actions.added}` : t.actions.add}
                </button>
              ) : null}
            </div>
            {list.length ? (
              <ol className="mt-4 grid gap-2">
                {list.map((it, n) => {
                  const [name, line] = itemLine(it, t, T2, locale);
                  return (
                    <li key={n} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-steel-900 p-3 text-sm">
                      <span className="text-bone">
                        <span className="me-2 rounded-full bg-steel-800 px-2 py-0.5 text-[11px] font-semibold text-galv">{t.start.services[it.s].name}</span>
                        <b>
                          {num(n + 1, locale)}. {name}
                        </b>{" "}
                        <span className="text-galv">· {line}</span>
                      </span>
                      <span className="flex gap-2">
                        <button type="button" onClick={() => (load(it), top.current?.scrollIntoView({ behavior: "smooth" }))} className="min-h-9 rounded-full border border-steel-600 px-3 text-xs font-semibold text-bone hover:border-amber">
                          {t.actions.edit}
                        </button>
                        <button type="button" onClick={() => setList((l) => l.filter((_, k) => k !== n))} className="min-h-9 rounded-full border border-steel-600 px-3 text-xs font-semibold text-bone hover:border-tag-red">
                          {t.actions.remove}
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-galv">{t.actions.listEmpty}</p>
            )}
          </section>

          <ScopeScene list={list} locale={locale} auto={agentRuns} />

          {/* phones: the request is always one tap away */}
          {list.length > 0 && !mode && !framed && (
            <div className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-between gap-2 rounded-full border border-steel-700 bg-black/90 p-1.5 ps-4 shadow-2xl backdrop-blur-xl sm:hidden" data-phone-bar>
              <button type="button" onClick={() => document.getElementById("cx-list")?.scrollIntoView({ behavior: "smooth", block: "center" })} className="min-h-10 text-sm font-semibold text-bone">
                {t.actions.listTitle} ({num(list.length, locale)})
              </button>
              <button type="button" onClick={() => go("send")} className="inline-flex min-h-10 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black">
                {t.actions.send}
              </button>
            </div>
          )}

          {mode && (
            <section ref={formRef} className="scroll-mt-24">
              <SendForm key={mode} mode={mode} locale={locale} t={t} r1={r1} items={items} summary={summary} trackHref={trackHref} onClose={() => setMode(null)} />
            </section>
          )}
        </>
      )}
    </div>
  );
}

/* --------------------------------------------------------- send / visit */

function SendForm({
  mode,
  locale,
  t,
  r1,
  items,
  summary,
  trackHref,
}: {
  mode: "send" | "visit";
  locale: Locale;
  t: CalcDict;
  r1: ReturnType<typeof getP1>["rfq"];
  items: Item[];
  summary: () => string;
  trackHref?: (ref: string) => string;
  onClose: () => void;
}) {
  const s = t.send;
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", project: "", location: "", date: "", notes: "" });
  const [files, setFiles] = useState<RfqFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "invalid" | "failed" | "sent">("idle");
  const [ref, setRef] = useState("");
  const [trackable, setTrackable] = useState(false);
  const started = useRef<number | null>(null);
  const onFiles = useCallback((f: RfqFile[]) => setFiles(f), []);
  const onBusy = useCallback((b: boolean) => setBusy(b), []);
  const visit = mode === "visit";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending" || busy) return;
    if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 6) return setStatus("invalid");
    setStatus("sending");
    const res = await submitLead({
      source: visit ? "survey" : "scope",
      locale,
      name: form.name,
      phone: form.phone,
      email: form.email,
      company: form.company || undefined,
      services: [...new Set(items.map((i) => ({ scaffold: "Scaffolding", insulate: "Insulation", heat: "Heat-proofing", waterproof: "Waterproofing", fire: "Fireproofing" })[i.s]))],
      start: visit && form.date ? form.date : undefined,
      details: `${visit ? "Site visit request" : "Site Calculator scope"} (indicative, generic assumptions)\n\n${summary()}${form.notes ? `\n\n${form.notes}` : ""}`.slice(0, 4000),
      rfq: Object.fromEntries(Object.entries({ project: form.project, location: form.location }).filter(([, v]) => v.trim())),
      files,
      website: trap,
      elapsed: started.current ? Date.now() - started.current : 0,
    });
    if (res.ok && res.delivered) {
      setRef(res.ref ?? "");
      setTrackable(!!res.trackable);
      setStatus("sent");
      track(visit ? "calc_visit_sent" : "calc_sent", { locale, items: items.length, files: files.length });
      stat("request_sent", { kind: visit ? "visit" : "calc", svc: [...new Set(items.map((i) => i.s))].join("+") });
    } else setStatus("failed");
  };

  const P = s.panel;
  const svcs = [...new Set(items.map((i) => i.s))];
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent((locale === "ar" ? "مرحبًا، أرغب في التحدث مع مهندس RGS حول هذا النطاق:\n\n" : "Hello, I'd like to talk to an RGS engineer about this scope:\n\n") + summary().slice(0, 1500))}`;
  return (
    <div className="mt-6 grid overflow-hidden rounded-2xl border border-steel-700 bg-white shadow-[0_24px_60px_-36px_rgba(10,30,70,0.45)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)]">
      {/* the blueprint side: what is being sent, what happens next, and a quicker way to talk */}
      <aside className="theme-blueprint bp-grid relative flex flex-col p-6 sm:p-8">
        <span className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-[#8cc8ff] rtl:font-sans rtl:tracking-normal">RGS · {visit ? (locale === "ar" ? "زيارة موقع" : "Site visit") : locale === "ar" ? "التقدير" : "Estimating"}</span>
        <h2 className="mt-3 font-display text-2xl font-bold text-bone sm:text-3xl">{visit ? s.visitTitle : s.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-galv">{visit ? s.visitLead : s.lead}</p>

        {items.length > 0 && (
          <div className="mt-6 rounded-lg border border-steel-700 bg-steel-900/60 p-4">
            <p className="text-xs font-semibold text-galv">{P.sending}</p>
            <p className="mt-1 font-semibold text-bone">{P.items(items.length)}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {svcs.map((v) => (
                <span key={v} className="rounded-full border border-amber/40 bg-amber/10 px-2.5 py-1 text-xs font-semibold text-amber">
                  {t.start.services[v].name}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-galv">{P.nextTitle}</p>
        <ol className="relative mt-3 space-y-4 border-s border-dashed border-steel-600 ps-6">
          {(visit ? P.visitSteps : P.steps).map((st, i) => (
            <li key={st} className="relative text-sm leading-snug text-bone/90">
              <span className="absolute -start-[2.15rem] top-0 grid h-6 w-6 place-items-center rounded-full border border-amber bg-[#061327] font-mono text-[0.7rem] font-bold text-amber">{i + 1}</span>
              {st}
            </li>
          ))}
        </ol>

        <div className="mt-8 border-t border-steel-700 pt-5 lg:mt-auto">
          <p className="text-sm font-semibold text-bone">{P.talk}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("calc_whatsapp", { locale, where: "send" })} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25d366] px-4 text-sm font-semibold text-[#062b16] hover:brightness-110">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <path fill="currentColor" d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.8 11.9 11.9 0 004.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 001.8-1.3 2.3 2.3 0 00.2-1.3c-.1-.1-.3-.2-.5-.3z" />
              </svg>
              {P.wa}
            </a>
            <a href="tel:920016980" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-steel-600 px-4 text-sm font-semibold text-bone hover:border-amber hover:text-amber" dir="ltr">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
              <span dir="auto">{P.call}</span>
            </a>
          </div>
        </div>
      </aside>

      <div className="p-6 sm:p-8">
      {status === "sent" ? (
        <div role="status" className="rounded-md border border-tag-green/40 bg-tag-green/10 p-6">
          <p className="text-lg font-semibold">{s.doneTitle}</p>
          <p className="mt-1">
            {s.doneRef}: <b dir="ltr">{ref}</b>
          </p>
          {trackable ? (
            <Link href={trackHref ? trackHref(ref) : `/${locale}/track?ref=${encodeURIComponent(ref)}`} className="mt-3 inline-block font-semibold text-amber underline underline-offset-4">
              {s.doneTrack}
            </Link>
          ) : (
            <p className="mt-2 text-sm text-galv">{s.doneNoTrack}</p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} onFocus={() => (started.current ??= Date.now())} noValidate className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="cf-name" label={s.name} required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={status === "invalid" && form.name.trim().length < 2 ? s.invalid : undefined} />
            <Field id="cf-co" label={s.company} autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <Field id="cf-ph" label={s.phone} required type="tel" autoComplete="tel" ltr value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={status === "invalid" && form.phone.replace(/\D/g, "").length < 6 ? s.invalid : undefined} />
            <Field id="cf-em" label={s.email} type="email" autoComplete="email" ltr value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Field id="cf-pr" label={s.project} value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} />
            <Field id="cf-loc" label={s.location} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            {visit && <Field id="cf-date" label={s.date} type="date" ltr value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />}
          </div>
          {!visit && <RfqUploads r={r1} onChange={onFiles} onBusy={onBusy} />}
          <div>
            <label htmlFor="cf-notes" className="mb-2 block text-sm text-bone/85">
              {s.notes}
            </label>
            <textarea id="cf-notes" rows={4} maxLength={1500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${fieldInput} h-auto border-steel-600 py-3`} />
          </div>
          <div className="sr-only" aria-hidden>
            <input tabIndex={-1} autoComplete="off" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
          </div>
          {status === "invalid" && <p className="text-sm text-tag-red">{s.invalid}</p>}
          {status === "failed" && <p className="text-sm text-tag-red">{s.error}</p>}
          <div>
            <button type="submit" disabled={status === "sending" || busy} className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-amber px-8 text-lg font-semibold text-black shadow-[0_10px_24px_-12px_rgba(180,83,9,0.8)] transition-transform hover:-translate-y-0.5 disabled:opacity-70 sm:w-auto">
              {status === "sending" ? s.sending : visit ? s.submitVisit : s.submit}
              <svg viewBox="0 0 16 16" className="h-5 w-5 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden>
                <path d="M3 8h10m-4-4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <p className="mt-3 text-xs text-galv">{s.panel.privacy}</p>
          </div>
        </form>
      )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ icons */

function ServiceIcon({ s }: { s: Service }) {
  const c = "h-10 w-10 text-amber";
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (s === "scaffold")
    return (
      <svg viewBox="0 0 40 40" className={c} aria-hidden>
        <path {...p} d="M8 36V6M20 36V6M32 36V6M8 14h24M8 24h24M8 34h24M8 14l12 10M20 24l12 10" />
      </svg>
    );
  if (s === "insulate")
    return (
      <svg viewBox="0 0 40 40" className={c} aria-hidden>
        <path {...p} d="M4 20h32M4 14h32M4 26h32" />
        <rect {...p} x="10" y="9" width="10" height="22" rx="2" />
        <path {...p} d="M13 9v22M17 9v22" />
      </svg>
    );
  if (s === "waterproof")
    return (
      <svg viewBox="0 0 40 40" className={c} aria-hidden>
        <path {...p} d="M20 5c6 8 9 13 9 17a9 9 0 0 1-18 0c0-4 3-9 9-17Z" />
        <path {...p} d="M4 35h32" />
      </svg>
    );
  if (s === "heat")
    return (
      <svg viewBox="0 0 40 40" className={c} aria-hidden>
        <circle {...p} cx="20" cy="11" r="5" />
        <path {...p} d="M20 2v2M11 11H9M31 11h-2M13.5 4.5l1.4 1.4M26.5 4.5l-1.4 1.4M4 26l16-8 16 8M8 26v10h24V26" />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 40" className={c} aria-hidden>
      <path {...p} d="M20 4c2 6 9 9 9 18a9 9 0 0 1-18 0c0-5 3-7 4-11 2 3 3 4 5 4-1-4-1-7 0-11Z" />
      <path {...p} d="M6 36h28" />
    </svg>
  );
}

/** The three systems on this job, with the engine's own figures for each and plain pros and cons. */
function CompareCards({ t, locale, input, onUse }: { t: CalcDict; locale: Locale; input: ScaffoldInput; onUse: (s: System) => void }) {
  const C = t.compare;
  const DOT: Record<System, string> = { ringlock: "bg-[#fbbf24]", cuplock: "bg-[#34d399]", tube: "bg-[#f472b6]" };
  const rows = (["ringlock", "cuplock", "tube"] as System[]).map((s) => ({ s, q: quantities({ ...input, system: s }) }));
  return (
    <div className="mt-3">
      <p className="text-sm text-galv">{C.lead}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {rows.map(({ s, q }) => (
          <div key={s} className={`flex flex-col rounded-md border p-3 ${input.system === s ? "border-amber bg-amber/10" : "border-steel-700 bg-steel-900/60"}`}>
            <div className="flex items-center justify-between gap-2">
              <b className="font-display text-base">{t.system.items[s].name}</b>
              {input.system === s && <span className="rounded-full bg-amber px-2 py-0.5 text-[0.65rem] font-bold text-black">{C.current}</span>}
            </div>
            <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-galv">
              <span className={`h-2 w-2 rounded-full ${DOT[s]}`} aria-hidden />
              {C.joint[s]}
            </span>
            <dl className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <dd className="font-display text-lg font-bold tabular-nums">{range(q.erectDays, locale)}</dd>
                <dt className="text-[0.7rem] text-galv">{C.erect}</dt>
              </div>
              <div>
                <dd className="font-display text-lg font-bold tabular-nums">{range(q.tonnes, locale, 1)}</dd>
                <dt className="text-[0.7rem] text-galv">{C.weight}</dt>
              </div>
            </dl>
            <p className="mt-3 text-xs font-semibold text-tag-green">{C.good}</p>
            <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs text-bone/85">
              {C.points[s].good.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs font-semibold text-amber">{C.watch}</p>
            <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs text-bone/85">
              {C.points[s].watch.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            {input.system !== s && (
              <div className="mt-auto pt-3">
                <button type="button" onClick={() => onUse(s)} className="min-h-9 rounded-full border border-steel-600 px-3 text-xs font-semibold text-bone hover:border-amber hover:text-amber">
                  {C.use}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mt-2 text-[0.7rem] text-galv">{C.note}</p>
    </div>
  );
}
