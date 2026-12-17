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
            className="fixed inset-x-3 bottom-3 z-[70] rounded-xl border border-steel-700 bg-steel-900 p-5 shadow-2xl sm:inset-x-auto sm:start-5 sm:bottom-5 sm:max-w-sm"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-sm leading-relaxed text-bone/85">
              {c.text}{" "}
              <Link href={`/${locale}/privacy`} className="text-amber underline underline-offset-4 hover:text-bone">
                {c.policy}
              </Link>
            </p>
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={() => decide("granted")} className="min-h-11 flex-1 rounded-full bg-amber px-5 text-sm font-semibold text-black hover:bg-bone">
                {c.accept}
              </button>
              <button type="button" onClick={() => decide("denied")} className="min-h-11 flex-1 rounded-full border border-steel-700 px-5 text-sm font-semibold text-bone hover:border-bone">
                {c.reject}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
