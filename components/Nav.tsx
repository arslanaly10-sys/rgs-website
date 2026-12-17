"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import type { Dict, Locale } from "@/content";
import { Lockup } from "./Logo";
import { Magnetic } from "./fx";

export function Nav({ t, locale }: { t: Dict; locale: Locale }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(v > prev && v > 400 && !open);
    setSolid(v > 40);
  });
  const other = locale === "en" ? "ar" : "en";
  const links = [
    ["#services", t.nav.services],
    ["#projects", t.nav.projects],
    ["#safety", t.nav.safety],
    ["#group", t.nav.group],
    ["#careers", t.nav.careers],
  ] as const;

  return (
    <>
      <a href="#main" className="sr-only z-[120] rounded bg-amber px-4 py-2 text-black focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid ? "bg-black/75 backdrop-blur-xl" : ""}`}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <nav className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8" aria-label="Main">
          <Link href={`/${locale}`} aria-label="RGS home">
            <Lockup name={t.brandName} />
          </Link>
          <ul className="hidden items-center gap-8 text-sm text-bone/80 lg:flex">
            {links.map(([href, label]) => (
              <li key={href}>
                <a href={href} className="relative py-2 transition-colors hover:text-bone after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-amber after:transition-transform after:duration-300 hover:after:scale-x-100 rtl:after:origin-right">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <Link
              href={`/${other}`}
              hrefLang={other}
              aria-label={t.nav.langLabel}
              className="rounded-full px-3 py-2 text-sm text-bone/80 transition-colors hover:text-amber"
              lang={other}
            >
              {t.nav.lang}
            </Link>
            <span className="hidden sm:block">
              <Magnetic strength={0.25}>
                <a href="#quote" className="inline-flex h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black transition-colors hover:bg-bone">
                  {t.nav.quote}
                </a>
              </Magnetic>
            </span>
            <button
              className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-steel-600 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.close : t.nav.menu}
              onClick={() => setOpen((o) => !o)}
            >
              <motion.span className="block h-0.5 w-5 bg-bone" animate={{ rotate: open ? 45 : 0, y: open ? 4 : 0 }} />
              <motion.span className="block h-0.5 w-5 bg-bone" animate={{ rotate: open ? -45 : 0, y: open ? -4 : 0 }} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-end bg-black px-6 pb-12 pt-24 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="space-y-1">
              {[...links, ["#quote", t.nav.quote] as const].map(([href, label], i) => (
                <motion.li key={href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.05 }}>
                  <a href={href} onClick={() => setOpen(false)} className="t-h2 block py-1 hover:text-amber">
                    {label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
