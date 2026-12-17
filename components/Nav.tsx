"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { projectSlugs, unsplash, type Dict, type Locale } from "@/content";
import { Lockup } from "./Logo";
import { Magnetic } from "./fx";

export function navLinks(t: Dict, locale: Locale) {
  return [
    [`/${locale}/services`, t.nav.services],
    [`/${locale}/projects`, t.nav.projects],
    [`/${locale}/safety`, t.nav.safety],
    [`/${locale}/rental`, t.nav.rental],
    [`/${locale}/careers`, t.nav.careers],
    [`/${locale}/about`, t.nav.about],
  ] as const;
}

export function Nav({ t, locale }: { t: Dict; locale: Locale }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<"services" | "projects" | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openMega = (m: "services" | "projects") => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(m);
  };
  const leaveMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(null), 160);
  };
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega]);
  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(v > prev && v > 400 && !open && !mega);
    setSolid(v > 40);
  });
  useEffect(() => {
    setOpen(false);
    setMega(null);
  }, [pathname]);

  const other = locale === "en" ? "ar" : "en";
  const otherPath = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`);
  const links = navLinks(t, locale);
  const mobile = [...links, [`/${locale}/media`, t.nav.media] as const, [`/${locale}/contact`, t.nav.contact] as const];
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <a href="#main" className="sr-only z-[120] rounded bg-amber px-4 py-2 text-black focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid || open || mega ? "bg-black/80 backdrop-blur-xl" : "bg-gradient-to-b from-black/85 via-black/50 to-transparent"}`}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        onPointerLeave={leaveMega}
      >
        <nav className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8" aria-label="Main">
          <Link href={`/${locale}`} aria-label="RGS home">
            <Lockup name={t.brandName} />
          </Link>
          <ul className="hidden items-center gap-7 text-sm lg:flex">
            {links.map(([href, label]) => {
              const key = href.endsWith("/services") ? "services" : href.endsWith("/projects") ? "projects" : null;
              const linkCls = `relative py-2 transition-colors hover:text-bone after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-amber after:transition-transform after:duration-300 hover:after:scale-x-100 rtl:after:origin-right ${
                isActive(href) || (key && mega === key) ? "text-bone after:scale-x-100" : "text-bone/75 after:scale-x-0"
              }`;
              return (
                <li
                  key={href}
                  className="flex items-center"
                  onPointerEnter={() => (key ? openMega(key) : leaveMega())}
                  onBlur={(e) => key && mega === key && !e.currentTarget.contains(e.relatedTarget as Node | null) && setMega(null)}
                >
                  <Link href={href} aria-current={isActive(href) ? "page" : undefined} className={linkCls}>
                    {label}
                  </Link>
                  {key && (
                    <button
                      type="button"
                      className="-me-2 ms-0.5 grid h-8 w-6 place-items-center text-bone/60 hover:text-amber"
                      aria-expanded={mega === key}
                      aria-controls={`mega-${key}`}
                      aria-label={t.nav.open.replace("{name}", label)}
                      // Mouse clicks keep it open (hover already opened it); Enter/Space (detail 0) toggles
                      onClick={(e) => setMega((m) => (m === key && e.detail === 0 ? null : key))}
                    >
                      <svg viewBox="0 0 10 6" className={`h-1.5 w-2.5 transition-transform duration-300 ${mega === key ? "rotate-180" : ""}`} aria-hidden>
                        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </button>
                  )}
                  <AnimatePresence>
                    {key && mega === key && (
                      <motion.div
                        id={`mega-${key}`}
                        className="absolute inset-x-0 top-full px-5 text-base sm:px-8"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <MegaPanel which={key} t={t} locale={locale} onPick={() => setMega(null)} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-3">
            <Link
              href={otherPath}
              hrefLang={other}
              aria-label={t.nav.langLabel}
              className="rounded-full px-3 py-2 text-sm text-bone/80 transition-colors hover:text-amber"
              lang={other}
            >
              {t.nav.lang}
            </Link>
            <span className="hidden sm:block">
              <Magnetic strength={0.25}>
                <Link href={`/${locale}/contact`} className="inline-flex h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black transition-colors hover:bg-bone">
                  {t.nav.quote}
                </Link>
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
            className="fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto bg-black px-6 pb-12 pt-24 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="space-y-1">
              {mobile.map(([href, label], i) => (
                <motion.li key={href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.04 }}>
                  <Link href={href} onClick={() => setOpen(false)} className={`t-h2 block py-1 hover:text-amber ${isActive(href) ? "text-amber" : ""}`}>
                    {label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* Mega menu panel: a photo feature card beside a described list (pattern from navbar.gallery mega menus) */
function MegaPanel({ which, t, locale, onPick }: { which: "services" | "projects"; t: Dict; locale: Locale; onPick: () => void }) {
  const svc = which === "services";
  const feature = svc
    ? { img: "/images/tank-scaffold.webp", title: t.services.title, body: t.services.lead, href: `/${locale}/services`, cta: t.nav.allServices }
    : { img: t.projects.items[0].image, title: t.projects.title, body: t.projects.lead, href: `/${locale}/projects`, cta: t.projects.all };
  const items = svc
    ? t.services.items.map((s) => ({ href: `/${locale}/services/${s.slug}`, name: s.name, line: s.line, img: s.image }))
    : t.projects.items.map((p, i) => ({ href: `/${locale}/projects/${projectSlugs[i]}`, name: p.name, line: `${p.sector} · ${p.place}`, img: p.image }));
  return (
    <div className="mx-auto mt-2 grid max-w-[1376px] grid-cols-[minmax(280px,1fr)_2.4fr] gap-2 rounded-xl border border-steel-700 bg-steel-900 p-2 shadow-2xl shadow-black/60">
      <Link href={feature.href} onClick={onPick} className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-lg p-6">
        <img src={unsplash(feature.img, 700)} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        <span className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" aria-hidden />
        <span className="relative font-display text-3xl font-extrabold uppercase leading-[0.95]">{feature.title}</span>
        <span className="relative mt-3 text-sm text-bone/80">{feature.body}</span>
        <span className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber">
          {feature.cta}
          <span aria-hidden className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">→</span>
        </span>
      </Link>
      <ul className={`grid content-start gap-1 p-2 ${svc ? "grid-cols-3" : "grid-cols-2"}`}>
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} onClick={onPick} className="group flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-steel-800 focus-visible:bg-steel-800">
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-steel-800">
                <img src={unsplash(it.img, 160)} alt="" loading="lazy" className={`h-full w-full ${it.img.includes("/render-") ? "object-contain p-1" : "object-cover"} transition-transform duration-500 group-hover:scale-110`} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-tight text-bone transition-colors group-hover:text-amber">{it.name}</span>
                <span className="mt-1 block text-[0.8rem] leading-snug text-galv">{it.line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
