"use client";

import { LazyCalculator as SiteCalculator } from "./LazyCalculator";
import type { CalcLocale } from "@/content/calculator";

/** The Site Calculator, with tracking and the PDF kept inside the standalone calculator. */
export function CalcTrackLink({ locale }: { locale: CalcLocale; ai?: boolean }) {
  const href = (ref: string) => {
    const embed = new URLSearchParams(location.search).has("embed") || window.self !== window.top;
    return `/calculator/${locale}/track?ref=${encodeURIComponent(ref)}${embed ? "&embed=1" : ""}`;
  };
  return <SiteCalculator locale={locale} trackHref={href} printBase={`/calculator/${locale}/print`} />;
}
