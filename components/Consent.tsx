"use client";

import Link from "next/link";
import Script from "next/script";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { Locale } from "@/content";
import { getLegal } from "@/content/legal";

const KEY = "rgs-consent";
type Choice = "granted" | "denied";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** Opens the banner again from any "Cookie settings" link. */
export function openConsent() {
  window.dispatchEvent(new Event("rgs:consent-open"));
}

/**
 * Cookie notice for Saudi PDPL: Google Analytics only loads after the visitor accepts.
 * Vercel Analytics is cookieless and keeps running either way.
 */
export function Consent({ locale }: { locale: Locale }) {
  const c = getLegal(locale).consent;
  const reduce = useReducedMotion();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (saved === "granted" || saved === "denied") setChoice(saved);
    else setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener("rgs:consent-open", reopen);
    return () => window.removeEventListener("rgs:consent-open", reopen);
  }, []);

  const decide = (v: Choice) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    // Withdrawing consent: clear the GA cookies that were already set and reload without GA.
    if (v === "denied" && choice === "granted") {
      document.cookie.split(";").map((s) => s.split("=")[0].trim()).filter((n) => n.startsWith("_ga")).forEach((n) => {
        document.cookie = `${n}=; Max-Age=0; path=/; domain=${location.hostname.replace(/^www\./, ".")}`;
        document.cookie = `${n}=; Max-Age=0; path=/`;
      });
      location.reload();
      return;
    }
    setChoice(v);
    setOpen(false);
  };

  return (
    <>
      {GA_ID && choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      <AnimatePresence>
        {open && (
          <motion.div
            role="region"
            aria-label={c.settings}
            className="fixed inset-x-0 bottom-0 z-[70] flex items-center gap-3 border-t border-steel-700 bg-steel-900 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl sm:inset-x-auto sm:start-5 sm:bottom-5 sm:block sm:max-w-sm sm:rounded-xl sm:border sm:p-5"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="min-w-0 flex-1 text-xs leading-snug text-bone/85 sm:text-sm sm:leading-relaxed">
              {c.text}{" "}
              <Link href={`/${locale}/privacy`} className="text-amber underline underline-offset-4 hover:text-bone">
                {c.policy}
              </Link>
            </p>
            <div className="flex shrink-0 flex-col gap-2 sm:mt-4 sm:flex-row sm:gap-3">
              <button type="button" onClick={() => decide("granted")} className="min-h-9 rounded-full bg-amber px-4 text-sm font-semibold text-black hover:bg-bone sm:min-h-11 sm:flex-1 sm:px-5">
                {c.accept}
              </button>
              <button type="button" onClick={() => decide("denied")} className="min-h-9 rounded-full border border-steel-700 px-4 text-sm font-semibold text-bone hover:border-bone sm:min-h-11 sm:flex-1 sm:px-5">
                {c.reject}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
