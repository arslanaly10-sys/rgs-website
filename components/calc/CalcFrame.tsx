"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { StaticMonogram as Monogram } from "@/components/LogoStatic";
import { CALC, type CalcLocale } from "@/content/calculator";
import { PHONE } from "@/content/contact";

/**
 * Light page frame for the standalone calculator. With ?embed=1 (inside an iframe on rgsksa.com)
 * the header and footer drop away and the page reports its height to the parent page, so the
 * frame can grow with it.
 */
export function CalcFrame({ locale, path, children }: { locale: CalcLocale; path: "" | "/track"; children: ReactNode }) {
  const t = CALC[locale];
  const [embed, setEmbed] = useState(false);
  useEffect(() => {
    const on = new URLSearchParams(location.search).has("embed") || window.self !== window.top;
    setEmbed(on);
    if (!on) return;
    const post = () => window.parent.postMessage({ type: "rgs-calculator:height", height: document.documentElement.scrollHeight }, "*");
    const ro = new ResizeObserver(post);
    ro.observe(document.body);
    post();
    return () => ro.disconnect();
  }, []);
  const other = locale === "en" ? "ar" : "en";
  const q = embed ? "?embed=1" : "";

  return (
    <>
      {!embed && (
        <header className="border-b border-steel-700 bg-black">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
            <a href="https://www.rgsksa.com" className="flex items-center gap-3" aria-label="RGS, rgsksa.com">
              <Monogram className="h-9 w-auto" title="" />
              <span className="hidden font-display text-sm font-semibold text-bone sm:inline">{t.title}</span>
            </a>
            <nav className="flex items-center gap-2 text-sm">
              <Link href={`/calculator/${locale}/track${q}`} className="hidden min-h-11 items-center rounded-full px-3 font-semibold text-bone hover:text-amber sm:inline-flex">
                {t.track}
              </Link>
              <a href={`tel:${PHONE}`} className="inline-flex min-h-11 items-center rounded-full px-3 font-semibold text-bone hover:text-amber" dir="ltr">
                {t.call} {PHONE}
              </a>
              <Link href={`/calculator/${other}${path}${q}`} hrefLang={other} lang={other} className="inline-flex min-h-11 items-center rounded-full border border-steel-600 px-4 font-semibold text-bone hover:border-amber">
                {t.other}
              </Link>
            </nav>
          </div>
        </header>
      )}
      <main id="main">{children}</main>
      {!embed && (
        <footer className="border-t border-steel-700 bg-black">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 py-8 text-sm text-galv sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="max-w-2xl">{t.footer}</p>
            <a href="https://www.rgsksa.com" className="font-semibold text-bone hover:text-amber">
              {t.back}
            </a>
          </div>
        </footer>
      )}
    </>
  );
}
