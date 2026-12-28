"use client";

import { useEffect, useState } from "react";

/*
 * Photo to 3D. Three scripted sample photos (labelled Demo): the photo is scanned under a
 * blueprint overlay, what it "sees" is boxed and named, and the scope then lands in the
 * calculator, where the 3D site view builds it. Sizes are example values, said so plainly.
 * The visitor's own photo goes through the normal upload reader instead.
 */

type Box = { x: number; y: number; w: number; h: number; en: string; ar: string };
export type PhotoSample = { src: string; en: string; ar: string; boxes: Box[]; text: { en: string; ar: string } };

export const PHOTO_SAMPLES: PhotoSample[] = [
  {
    src: "/images/scan/tank-scaffold.webp",
    en: "Tank in scaffolding",
    ar: "خزان بالسقالات",
    boxes: [
      { x: 14, y: 6, w: 64, h: 88, en: "Storage tank", ar: "خزان تخزين" },
      { x: 16, y: 10, w: 60, h: 80, en: "Access scaffold, all round", ar: "سقالة وصول حول الخزان" },
    ],
    text: {
      en: "Storage tank about 30 m diameter and 18 m high, needs access scaffolding all round and insulation, 120 °C",
      ar: "خزان قطره ٣٠ م وارتفاعه ١٨ م يحتاج سقالات وعزل حراري ١٢٠ درجة",
    },
  },
  {
    src: "/images/scan/highrise-scaffold.webp",
    en: "High-rise facade",
    ar: "واجهة برج",
    boxes: [
      { x: 38, y: 8, w: 40, h: 90, en: "Building facade", ar: "واجهة مبنى" },
      { x: 40, y: 22, w: 36, h: 40, en: "Facade scaffold", ar: "سقالة واجهة" },
    ],
    text: { en: "Building facade 40 m long and 60 m high, scaffolding on one side", ar: "واجهة مبنى طولها ٤٠ م وارتفاعها ٦٠ م سقالات من جهة واحدة" },
  },
  {
    src: "/images/scan/waterproofing.webp",
    en: "Flat roof",
    ar: "سطح مستوٍ",
    boxes: [
      { x: 4, y: 40, w: 92, h: 56, en: "Roof deck", ar: "سطح المبنى" },
      { x: 52, y: 52, w: 26, h: 24, en: "Torch-on membrane", ar: "غشاء بالشعلة" },
    ],
    text: { en: "Flat roof waterproofing, 50 by 30 m, torch-on membrane", ar: "عزل مائي لسطح ٥٠ في ٣٠ م" },
  },
];

const T = {
  en: { title: "Photo to 3D", demo: "Demo", lead: "Pick a sample site photo. The agent reads it and builds the job in 3D below.", steps: ["Reading the photo", "Finding structures", "Building your 3D scope"], note: "Sample photos with example sizes, not measured from the photo. Your own photo works once the AI is switched on." },
  ar: { title: "من صورة إلى ثلاثي الأبعاد", demo: "تجريبي", lead: "اختر صورة موقع نموذجية. يقرأها المساعد ويبني العمل ثلاثي الأبعاد بالأسفل.", steps: ["أقرأ الصورة", "أحدد المنشآت", "أبني نطاقك ثلاثي الأبعاد"], note: "صور نموذجية بمقاسات مثالية، لا تُقاس من الصورة. صورتك الخاصة تعمل عند تشغيل الذكاء الاصطناعي." },
};

export function PhotoScan({ locale, disabled, onRead }: { locale: "en" | "ar"; disabled?: boolean; onRead: (s: PhotoSample) => void }) {
  const t = T[locale];
  const [cur, setCur] = useState<PhotoSample | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!cur) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? 250 : 900;
    setStep(0);
    const ids = [setTimeout(() => setStep(1), d), setTimeout(() => setStep(2), d * 2), setTimeout(() => (onRead(cur), setStep(3)), d * 3)];
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur]);

  return (
    <div className="mt-4 rounded-xl border border-steel-700 bg-steel-900/50 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <b className="text-sm text-bone">{t.title}</b>
        <span className="rounded-full border border-amber/50 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-amber">{t.demo}</span>
        <span className="text-xs text-galv">{t.lead}</span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="grid grid-cols-3 content-start items-start gap-2 sm:grid-cols-1 lg:grid-cols-3">
          {PHOTO_SAMPLES.map((s) => (
            <button
              key={s.src}
              type="button"
              disabled={disabled || (cur !== null && step < 3)}
              onClick={() => setCur({ ...s })}
              className={`group overflow-hidden rounded-md border text-start transition-colors disabled:opacity-60 ${cur?.src === s.src ? "border-amber" : "border-steel-700 hover:border-amber"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover sm:aspect-[16/7] lg:aspect-[4/3]" />
              <span className="block px-2 py-1 text-[0.7rem] font-semibold text-bone/90">{s[locale]}</span>
            </button>
          ))}
        </div>
        {cur && (
          <div className="relative overflow-hidden rounded-md border border-steel-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cur.src} alt={cur[locale]} className="aspect-[16/10] w-full object-cover" />
            <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(140,200,255,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(140,200,255,.22) 1px, transparent 1px)", backgroundSize: "28px 28px" }} aria-hidden />
            <div className="pointer-events-none absolute inset-0 bg-[#061327]/35" aria-hidden />
            {step < 3 && <div className="bp-scan pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[#8cc8ff] shadow-[0_0_18px_4px_rgba(140,200,255,0.75)]" style={{ ["--scan-h" as string]: "calc(min(60vw, 420px))" }} aria-hidden />}
            {step >= 1 &&
              cur.boxes.map((b, i) => (
                <div
                  key={i}
                  className="absolute rounded-[3px] border-2 transition-opacity duration-500"
                  style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, borderColor: i ? "#fbbf24" : "#8cc8ff", opacity: step >= 1 + i ? 1 : 0, boxShadow: `0 0 16px ${i ? "rgba(251,191,36,.45)" : "rgba(140,200,255,.45)"}` }}
                >
                  <span className={`absolute start-0 px-1.5 py-0.5 text-[0.65rem] font-bold text-[#061327] ${b.y < 12 ? "top-0 rounded-ee-[3px]" : "-top-px -translate-y-full rounded-t-[3px]"}`} style={{ background: i ? "#fbbf24" : "#8cc8ff" }}>
                    {b[locale]}
                  </span>
                </div>
              ))}
            <p className="absolute bottom-2 start-2 rounded-full bg-[#061327]/85 px-3 py-1 text-xs font-semibold text-bone" role="status">
              {step < 3 ? `${t.steps[step]}…` : t.steps[2]}
              {step >= 3 && " ✓"}
            </p>
          </div>
        )}
      </div>
      <p className="mt-2 text-[0.65rem] text-steel-400">{t.note}</p>
    </div>
  );
}
