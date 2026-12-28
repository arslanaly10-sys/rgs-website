import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackForm } from "@/components/Scope";
import { CalcFrame } from "@/components/calc/CalcFrame";
import { CALC, isCalcLocale } from "@/content/calculator";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function CalculatorTrack({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isCalcLocale(lang)) notFound();
  const t = CALC[lang];
  return (
    <CalcFrame locale={lang} path="/track">
      <section className="bg-black px-5 pt-10 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-[1200px]">
          <Link href={`/calculator/${lang}`} className="text-sm font-semibold text-amber underline underline-offset-4">
            {t.backToCalc}
          </Link>
          <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3rem)] font-bold text-bone">{t.trackTitle}</h1>
          <p className="mt-3 max-w-2xl text-lg text-bone/80">{t.trackLead}</p>
        </div>
      </section>
      <TrackForm locale={lang} />
    </CalcFrame>
  );
}
