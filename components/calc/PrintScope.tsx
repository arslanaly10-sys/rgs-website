"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Monogram } from "@/components/Logo";
import { PHONE, WHATSAPP } from "@/content/contact";
import { getCalc } from "@/content/calc";
import { build, quantities, FIELDS } from "@/lib/calc/scaffold";
import { decodeItems, type Item } from "@/lib/calc/items";
import { INS, insulate } from "@/lib/calc/insulation";
import { roof } from "@/lib/calc/roof";
import { getCalc2 } from "@/content/calc2";
import { InsDrawing, RoofDrawing } from "./LayerDrawing";
import { FireDrawing, WaterDrawing } from "./LayerDrawing2";
import { waterproof } from "@/lib/calc/waterproof";
import { fireproof } from "@/lib/calc/fire";
import { getCalc3 } from "@/content/calc3";
import { wpLayers } from "./WaterPanel";
import { IsoView } from "./IsoView";

/** Printable summary of a shared calculation; the browser's print window saves it as a PDF. */
export function PrintScope({ locale }: { locale: "en" | "ar" }) {
  const t = getCalc(locale);
  const T2 = getCalc2(locale);
  const T3 = getCalc3(locale);
  const [items, setItems] = useState<Item[] | null>(null);
  const n = (v: number, d = 0) => v.toLocaleString(locale === "ar" ? "ar-SA" : "en", { maximumFractionDigits: d });
  const r = ([a, b]: [number, number], d = 0) => (n(a, d) === n(b, d) ? n(a, d) : `${n(a, d)}–${n(b, d)}`);

  useEffect(() => {
    const s = new URLSearchParams(location.search).get("s");
    setItems((s && decodeItems(s)) || []);
  }, []);
  useEffect(() => {
    if (!items?.length) return;
    const id = setTimeout(() => window.print(), 600);
    return () => clearTimeout(id);
  }, [items]);

  if (items === null) return null;
  const date = new Date().toLocaleDateString(locale === "ar" ? "ar-SA" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-[900px] bg-white px-6 py-8 text-[#111] print:px-0 print:py-0">
      <style>{`@page{size:A4;margin:14mm}@media print{.no-print{display:none!important}body{background:#fff!important}}`}</style>
      <header className="flex items-center justify-between border-b border-[#ddd] pb-4">
        <div className="flex items-center gap-3">
          <Monogram className="h-10 w-auto text-[#111]" title="RGS" />
          <div>
            <p className="font-display text-lg font-bold">{items.every((x) => x.s === "scaffold") ? t.print.title : items.every((x) => x.s === "insulate") ? T2.ins.printTitle : items.every((x) => x.s === "heat") ? T2.roof.printTitle : items.every((x) => x.s === "waterproof") ? T3.wp.printTitle : items.every((x) => x.s === "fire") ? T3.fire.printTitle : T2.scopeTitle}</p>
            <p className="text-xs text-[#555]">
              {t.print.generated}: {date}
            </p>
          </div>
        </div>
        <p className="text-end text-xs text-[#555]" dir="ltr">
          920 016 980 · +{WHATSAPP}
          <br />
          rgsksa.com
        </p>
      </header>
      <div className="no-print mt-4 flex items-center justify-between gap-3 rounded-md bg-[#fff7e6] p-3 text-sm">
        <span>{t.print.hint}</span>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-[#b45309] px-4 py-2 font-semibold text-white">
          {t.print.printNow}
        </button>
      </div>
      {items.map((item, k) => {
        const head = `${items.length > 1 ? `${n(k + 1)}. ` : ""}`;
        if (item.s === "insulate") {
          const q = insulate(item.v), i = q.input, I = T2.ins, R = I.r;
          const rows: [string, string][] = [
            [R.surface, n(q.surface)],
            ...(i.kind === "pipe" ? [[R.equiv, n(q.equivLength)] as [string, string]] : []),
            [R.thickness, `${n(q.thickness)} (${R.layers(q.layers)})`],
            [R.volume, n(q.volume, 1)],
            [R.cladding, n(q.cladding)],
            [R.crew, r(q.crewDays)],
            [q.packUnit === "sections" ? R.sections : R.slabs, `≈ ${n(q.sections)}`],
            [R.sheets, `≈ ${n(q.sheets)}`],
            [R.bands, `≈ ${n(q.bands)}`],
            ...(q.mastic ? [[R.mastic, `≈ ${n(q.mastic)}`] as [string, string]] : []),
          ];
          return (
            <section key={k} className="mt-6 break-inside-avoid border-b border-[#eee] pb-6">
              <h2 className="font-display text-xl font-bold">{head}{t.start.services.insulate.name}: {I.kinds[i.kind].name}</h2>
              <p className="text-sm text-[#555]">{n(i.temp)} °C · {I.materials[i.material].name} · {I.claddings[i.cladding]} {INS.claddingMm[i.cladding]} · {t.site.kinds[i.site]}</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-[1.1fr_1fr] print:grid-cols-[1.1fr_1fr]">
                <div className="rounded-md bg-[#151b22] p-2" dir="ltr"><InsDrawing i={i} thickness={q.thickness} layers={q.layers} cold={q.cold} L={{ base: R.buildup.base, ins: I.materials[i.material].name, vb: R.buildup.vb, clad: I.claddings[i.cladding], thick: (mm) => `${n(mm)} ${locale === "ar" ? "مم" : "mm"}`, title: I.kinds[i.kind].name }} /></div>
                <table className="w-full self-start text-sm"><tbody>{rows.map(([a, b]) => <tr key={a} className="border-b border-[#eee]"><td className="py-1 text-[#555]">{a}</td><td className="py-1 text-end font-semibold">{b}</td></tr>)}</tbody></table>
              </div>
              <p className="mt-3 text-sm"><b>{t.result.checksTitle}:</b> {q.checks.map((c) => R.checks[c]).join("; ")}</p>
              <p className="mt-2 text-xs text-[#555]">{I.assumptions}</p>
            </section>
          );
        }
        if (item.s === "heat") {
          const q = roof(item.v), i = q.input, F = T2.roof, R = F.r;
          const rows: [string, string][] = [[R.area, n(q.area)], [R.roof, n(q.roof)], [R.upturns, n(q.upturns)]];
          if (q.uValue) rows.push([R.u, n(q.uValue, 2)]);
          rows.push([R.crew, r(q.crewDays)]);
          if (q.boards) rows.push([R.boards, `≈ ${n(q.boards)}`]);
          if (q.geotextile) rows.push([R.geotextile, `≈ ${n(q.geotextile)}`]);
          if (q.gravel) rows.push([R.gravel, `≈ ${n(q.gravel, 1)}`]);
          if (q.foamKg) rows.push([R.foam, `≈ ${n(q.foamKg)}`]);
          if (q.topcoat[1]) rows.push([R.topcoat, r(q.topcoat)]);
          if (q.coating[1]) rows.push([R.coating, r(q.coating)]);
          if (q.primer) rows.push([R.primer, `≈ ${n(q.primer)}`]);
          return (
            <section key={k} className="mt-6 break-inside-avoid border-b border-[#eee] pb-6">
              <h2 className="font-display text-xl font-bold">{head}{t.start.services.heat.name}: {F.systems[i.system].name}</h2>
              <p className="text-sm text-[#555]">{F.length}: {n(i.length)} · {F.width}: {n(i.width)} · {F.height}: {n(i.height)} · {t.site.kinds[i.site]}</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-[1.1fr_1fr] print:grid-cols-[1.1fr_1fr]">
                <div className="rounded-md bg-[#151b22] p-2" dir="ltr"><RoofDrawing r={i} layers={R.layers[i.system]} title={F.systems[i.system].name} /></div>
                <table className="w-full self-start text-sm"><tbody>{rows.map(([a, b]) => <tr key={a} className="border-b border-[#eee]"><td className="py-1 text-[#555]">{a}</td><td className="py-1 text-end font-semibold">{b}</td></tr>)}</tbody></table>
              </div>
              <p className="mt-3 text-sm"><b>{R.buildupTitle}:</b> {R.layers[i.system].join(" · ")}</p>
              <p className="mt-1 text-sm"><b>{t.result.checksTitle}:</b> {q.checks.map((c) => R.checks[c]).join("; ")}</p>
              <p className="mt-2 text-xs text-[#555]">{F.assumptions}</p>
            </section>
          );
        }
        const section = (title: string, sub: string, pic: ReactNode, rows: [string, string][], extra: ReactNode) => (
          <section key={k} className="mt-6 break-inside-avoid border-b border-[#eee] pb-6">
            <h2 className="font-display text-xl font-bold">{head}{title}</h2>
            <p className="text-sm text-[#555]">{sub}</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-[1.1fr_1fr] print:grid-cols-[1.1fr_1fr]">
              <div className="rounded-md bg-[#151b22] p-2" dir="ltr">{pic}</div>
              <table className="w-full self-start text-sm"><tbody>{rows.map(([a, b]) => <tr key={a} className="border-b border-[#eee]"><td className="py-1 text-[#555]">{a}</td><td className="py-1 text-end font-semibold">{b}</td></tr>)}</tbody></table>
            </div>
            {extra}
          </section>
        );
        if (item.s === "waterproof") {
          const q = waterproof(item.v), i = q.input, W = T3.wp, R = W.r, L = wpLayers(i, locale);
          const rows: [string, string][] = [[R.area, n(q.area)], [R.flat, n(q.flat)], [R.vertical, n(q.vertical)], [R.crew, r(q.crewDays)]];
          if (q.rolls) rows.push([R.rolls(q.layers), `≈ ${n(q.rolls)}`]);
          if (q.kg[1]) rows.push([R.kg, r(q.kg)], [R.packs, r(q.packs)]);
          if (q.primer) rows.push([R.primer, `≈ ${n(q.primer)}`]);
          rows.push([R.detailsRow, `≈ ${n(q.details)}`]);
          if (q.protection) rows.push([R.protection, `≈ ${n(q.protection)}`]);
          return section(`${t.start.services.waterproof.name}: ${W.areas[i.area].name}`, `${W.systems[i.system].name} · ${t.site.kinds[i.site]}`, <WaterDrawing w={i} layers={L} title={W.areas[i.area].name} />, rows, (
            <>
              <p className="mt-3 text-sm"><b>{R.buildupTitle}:</b> {L.join(" · ")}</p>
              {q.test && <p className="mt-1 text-sm">{R.test[q.test]}</p>}
              <p className="mt-1 text-sm"><b>{t.result.checksTitle}:</b> {q.checks.map((c) => R.checks[c]).join("; ")}</p>
              <p className="mt-2 text-xs text-[#555]">{W.assumptions}</p>
            </>
          ));
        }
        if (item.s === "fire") {
          const q = fireproof(item.v), i = q.input, F = T3.fire, R = F.r, cem = i.system === "cementitious", d = cem ? 0 : 1;
          const rows: [string, string][] = [[R.surface, n(q.surface)], [cem ? R.thicknessCem : R.thicknessInt, r(q.thickness, d)], [cem ? R.passes : R.coats, r(q.coats)], [R.crew, r(q.crewDays)]];
          if (cem) rows.push([R.bags, r(q.bags)]);
          else rows.push([R.litres, r(q.litres)]);
          rows.push([R.primer, `≈ ${n(q.primer)}`]);
          if (q.topcoat) rows.push([R.topcoat, `≈ ${n(q.topcoat)}`]);
          const mm = locale === "ar" ? "مم" : "mm";
          return section(`${t.start.services.fire.name}: ${F.systems[i.system].name}`, `${F.rating(i.rating)} · ${F.exposures[i.exposure]} · ${F.memberKinds[i.members]} · ${t.site.kinds[i.site]}`, <FireDrawing f={i} thickness={(q.thickness[0] + q.thickness[1]) / 2} thick={`${r(q.thickness, d)} ${mm}`} layers={R.layers[i.system]} title={F.systems[i.system].name} />, rows, (
            <>
              <p className="mt-3 text-sm"><b>{R.buildupTitle}:</b> {R.layers[i.system].join(" · ")}</p>
              <p className="mt-1 text-sm"><b>{t.result.checksTitle}:</b> {q.checks.map((c) => R.checks[c]).join("; ")}</p>
              <p className="mt-2 text-xs text-[#555]">{F.assumptions}</p>
            </>
          ));
        }
        const it = item.v;
        const m = build(it);
        const q = quantities(it, m);
        const deck = it.structure === "birdcage" || it.structure === "loading";
        return (
          <section key={k} className="mt-6 break-inside-avoid border-b border-[#eee] pb-6">
            <h2 className="font-display text-xl font-bold">
              {head}
              {t.start.services.scaffold.name}: {t.structure.items[it.structure].name}
            </h2>
            <p className="text-sm text-[#555]">
              {t.system.items[it.system].name} · {t.system.duties[q.input.duty].name} ({q.load}) · {t.site.kinds[it.site]} · {t.site.weeks}: {n(it.weeks)}
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-[1.1fr_1fr] print:grid-cols-[1.1fr_1fr]">
              <div className="rounded-md bg-[#151b22] p-2" dir="ltr">
                <IsoView model={m} label={t.structure.items[it.structure].name} />
              </div>
              <table className="w-full self-start text-sm">
                <tbody>
                  {FIELDS[it.structure].map((f) => (
                    <tr key={f} className="border-b border-[#eee]">
                      <td className="py-1 text-[#555]">
                        {f === "length" ? t.sizes.length[it.structure] : f === "width" ? t.sizes.width[it.structure] : f === "height" ? t.sizes.height[it.structure] : f === "elevation" ? t.sizes.elevation : f === "sides" ? t.sizes.sides : f === "platforms" ? t.sizes.platforms : t.sizes.quantity}
                      </td>
                      <td className="py-1 text-end font-semibold">{n(q.input[f] as number, 1)}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-[#eee]"><td className="py-1 text-[#555]">{it.structure === "birdcage" ? t.result.volume : deck ? t.result.deck : t.result.face}</td><td className="py-1 text-end font-semibold">{n(it.structure === "birdcage" ? q.volume : q.face)}</td></tr>
                  <tr className="border-b border-[#eee]"><td className="py-1 text-[#555]">{t.result.baysLifts}</td><td className="py-1 text-end font-semibold">{n(q.bays)} × {n(q.lifts)}</td></tr>
                  <tr className="border-b border-[#eee]"><td className="py-1 text-[#555]">{t.result.tonnes}</td><td className="py-1 text-end font-semibold">{r(q.tonnes, 1)}</td></tr>
                  <tr className="border-b border-[#eee]"><td className="py-1 text-[#555]">{t.result.erect}</td><td className="py-1 text-end font-semibold">{r(q.erectDays)}</td></tr>
                  <tr className="border-b border-[#eee]"><td className="py-1 text-[#555]">{t.result.dismantle}</td><td className="py-1 text-end font-semibold">{r(q.dismantleDays)}</td></tr>
                  {q.netting > 0 && <tr><td className="py-1 text-[#555]">{t.result.netting}</td><td className="py-1 text-end font-semibold">{n(q.netting)}</td></tr>}
                </tbody>
              </table>
            </div>
            <h3 className="mt-4 text-sm font-semibold">{t.result.componentsTitle}</h3>
            <p className="mt-1 text-sm text-[#333]">{q.components.map((c) => `${t.result.components[c.key]}: ≈ ${n(c.n)}`).join(" · ")}</p>
            <p className="mt-3 text-sm"><b>{t.result.approachTitle}:</b> {t.result.approach[q.approach]}</p>
            <p className="mt-1 text-sm"><b>{t.result.checksTitle}:</b> {q.checks.map((c) => t.result.checks[c]).join("; ")}</p>
            <p className="mt-2 text-xs text-[#555]">{t.result.assumptions(q.bay, q.load)}</p>
          </section>
        );
      })}
      <p className="mt-2 text-xs text-[#555]">Resa Gulf Scaffolding Co. Ltd. · {PHONE}</p>
    </div>
  );
}
