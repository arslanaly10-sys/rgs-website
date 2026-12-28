"use client";

import { useEffect, useState } from "react";
import { Monogram } from "@/components/Logo";
import { PHONE, WHATSAPP } from "@/content/contact";
import { getCalc } from "@/content/calc";
import { build, decode, quantities, FIELDS, type ScaffoldInput } from "@/lib/calc/scaffold";
import { IsoView } from "./IsoView";

/** Printable summary of a shared calculation; the browser's print window saves it as a PDF. */
export function PrintScope({ locale }: { locale: "en" | "ar" }) {
  const t = getCalc(locale);
  const [items, setItems] = useState<ScaffoldInput[] | null>(null);
  const n = (v: number, d = 0) => v.toLocaleString(locale === "ar" ? "ar-SA" : "en", { maximumFractionDigits: d });
  const r = ([a, b]: [number, number], d = 0) => (n(a, d) === n(b, d) ? n(a, d) : `${n(a, d)}–${n(b, d)}`);

  useEffect(() => {
    const s = new URLSearchParams(location.search).get("s");
    setItems((s && decode(s)) || []);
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
            <p className="font-display text-lg font-bold">{t.print.title}</p>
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
      {items.map((it, k) => {
        const m = build(it);
        const q = quantities(it, m);
        const deck = it.structure === "birdcage" || it.structure === "loading";
        return (
          <section key={k} className="mt-6 break-inside-avoid border-b border-[#eee] pb-6">
            <h2 className="font-display text-xl font-bold">
              {items.length > 1 ? `${n(k + 1)}. ` : ""}
              {t.structure.items[it.structure].name}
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
