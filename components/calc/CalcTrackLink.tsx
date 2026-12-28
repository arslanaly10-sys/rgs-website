"use client";

import { InstantScope } from "@/components/Scope";
import type { CalcLocale } from "@/content/calculator";

/** The Instant Scope tool, with its tracking link kept inside the standalone calculator. */
export function CalcTrackLink({ locale, ai }: { locale: CalcLocale; ai: boolean }) {
  const href = (ref: string) => {
    const embed = new URLSearchParams(location.search).has("embed") || window.self !== window.top;
    return `/calculator/${locale}/track?ref=${encodeURIComponent(ref)}${embed ? "&embed=1" : ""}`;
  };
  return <InstantScope locale={locale} ai={ai} trackHref={href} />;
}
