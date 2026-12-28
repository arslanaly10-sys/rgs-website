import { notFound } from "next/navigation";
import { CalcFrame } from "@/components/calc/CalcFrame";
import { CalcTrackLink } from "@/components/calc/CalcTrackLink";
import { CALC, isCalcLocale } from "@/content/calculator";

export default async function CalculatorPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isCalcLocale(lang)) notFound();
  const t = CALC[lang];
  return (
    <CalcFrame locale={lang} path="">
      <section className="bg-black px-5 pb-2 pt-10 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-[1200px]">
          <h1 className="font-display text-[clamp(2rem,5vw,3.25rem)] font-bold leading-tight text-bone">{t.title}</h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-bone/80">{t.lead}</p>
        </div>
      </section>
      <CalcTrackLink locale={lang} ai={Boolean(process.env.ANTHROPIC_API_KEY && process.env.BLOB_READ_WRITE_TOKEN)} />
    </CalcFrame>
  );
}
