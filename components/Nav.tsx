"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PHONE, WHATSAPP, projectSlugs, unsplash, type Dict, type Locale } from "@/content";
import { Lockup } from "./Logo";
import { getMedia } from "@/content/media";
import { Magnetic } from "./fx";

export function navLinks(t: Dict, locale: Locale) {
  return [
    [`/${locale}/services`, t.nav.services],
    [`/${locale}/projects`, t.nav.projects],
    [`/${locale}/safety`, t.nav.safety],
    [`/${locale}/rental`, t.nav.rental],
    [`/${locale}/media`, t.nav.media],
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
  const closeMenu = useCallback(() => setOpen(false), []);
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
  const mobile = [...links, [`/${locale}/contact`, t.nav.contact] as const];
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <a href="#main" className="sr-only z-[120] rounded bg-amber px-4 py-2 text-black focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid || open || mega ? "bg-black/90 shadow-[0_1px_0_rgb(17_24_39/0.08)] backdrop-blur-xl" : "bg-black/70 backdrop-blur-md"}`}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        onPointerLeave={leaveMega}
      >
        <nav className="mx-auto flex h-[72px] max-w-[1440px] sm:h-[88px] xl:h-[96px] items-center justify-between gap-6 px-5 sm:px-8 lg:gap-4 lg:px-6 xl:gap-6 xl:px-8" aria-label="Main">
          <Link href={`/${locale}`} aria-label="RGS home" className="flex min-h-11 shrink-0 items-center">
            <Lockup name={t.brandName} />
          </Link>
          <ul className="hidden items-center gap-4 text-sm lg:flex xl:gap-7">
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
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-bone/80 transition-colors hover:text-amber"
              lang={other}
            >
              {t.nav.lang}
            </Link>
            <span className="hidden sm:block">
              <Magnetic strength={0.15}>
                <Link href={`/${locale}/contact`} className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-amber px-5 text-sm font-semibold text-black transition-colors hover:bg-bone">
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
          <MobileMenu
            t={t}
            locale={locale}
            items={mobile}
            isActive={isActive}
            otherPath={otherPath}
            other={other}
            onClose={closeMenu}
          />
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
    : t.projects.items.map((p, i) => ({ href: `/${locale}/projects/${projectSlugs[i]}`, name: p.name, line: [p.sector, p.place].filter(Boolean).join(" · "), img: p.image }));
  return (
    <div className="mx-auto mt-2 grid max-w-[1376px] grid-cols-[minmax(280px,1fr)_2.4fr] gap-2 rounded-xl border border-steel-700 bg-steel-900 p-2 shadow-2xl shadow-black/60">
      <Link href={feature.href} onClick={onPick} className="theme-dark group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-lg p-6">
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

/* Mobile menu, after navbar.gallery's mobile patterns: numbered rows with a photo
   (JT Studio), Services and Projects opening in place (Rox, Serbyte), and the main
   actions pinned at the foot (Mora). */
const MOBILE_THUMBS: Record<string, string> = {
  services: "/images/tank-scaffold.webp",
  projects: "/images/offshore-night.webp",
  safety: "/images/scaffold-tower-crew.webp",
  rental: "/images/tube-stock.webp",
  careers: "/images/highrise-scaffold.webp",
  about: "/images/marine-vessel-scaffold.webp",
  media: "/images/riyadh-skyline.webp",
  contact: "/images/facade-mast-climber.webp",
};

function MobileMenu({
  t,
  locale,
  items,
  isActive,
  otherPath,
  other,
  onClose,
}: {
  t: Dict;
  locale: Locale;
  items: readonly (readonly [string, string])[];
  isActive: (href: string) => boolean;
  otherPath: string;
  other: Locale;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    html.dataset.menu = "open"; // hides the floating assistant button (globals.css)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      delete html.dataset.menu;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const sub: Record<string, { href: string; name: string }[]> = {
    services: t.services.items.map((s) => ({ href: `/${locale}/services/${s.slug}`, name: s.name })),
    projects: t.projects.items.map((p, i) => ({ href: `/${locale}/projects/${projectSlugs[i]}`, name: p.name })),
    media: getMedia(locale).hub.sections.map((s) => ({ href: `/${locale}/${s.key}`, name: s.name })),
  };

  return (
    <motion.div
      id="mobile-menu"
      data-lenis-prevent
      className="fixed inset-0 z-40 flex flex-col bg-black pt-[72px] sm:pt-[88px] lg:hidden"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
    >
      <nav aria-label={t.nav.menu} className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
        <ol className="border-t border-steel-700">
          {items.map(([href, label], i) => {
            const key = href.split("/").pop() ?? "";
            const kids = sub[key];
            const isOpen = expanded === key;
            return (
              <motion.li
                key={href}
                className="border-b border-steel-700"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.035, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-3">
                  <Link href={href} onClick={onClose} className="group flex min-h-[60px] flex-1 items-center gap-4" aria-current={isActive(href) ? "page" : undefined}>
                    <span className="w-6 font-mono text-xs text-galv tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className={`font-display text-[1.9rem] font-extrabold uppercase leading-none transition-colors group-hover:text-amber ${isActive(href) ? "text-amber" : "text-bone"}`}>
                      {label}
                    </span>
                  </Link>
                  {kids ? (
                    <button
                      type="button"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-steel-600 text-bone"
                      aria-expanded={isOpen}
                      aria-controls={`m-sub-${key}`}
                      aria-label={t.nav.expand.replace("{name}", label)}
                      onClick={() => setExpanded(isOpen ? null : key)}
                    >
                      <svg viewBox="0 0 10 6" className={`h-1.5 w-2.5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden>
                        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </button>
                  ) : (
                    MOBILE_THUMBS[key] && (
                      <span className="h-11 w-14 shrink-0 overflow-hidden rounded-md" aria-hidden>
                        <img src={MOBILE_THUMBS[key]} alt="" className="h-full w-full object-cover" />
                      </span>
                    )
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {kids && isOpen && (
                    <motion.ul
                      id={`m-sub-${key}`}
                      className="overflow-hidden ps-10"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {kids.map((k) => (
                        <li key={k.href}>
                          <Link href={k.href} onClick={onClose} className={`flex min-h-11 items-center text-[0.95rem] hover:text-amber ${isActive(k.href) ? "text-amber" : "text-bone/80"}`}>
                            {k.name}
                          </Link>
                        </li>
                      ))}
                      <li className="pb-3">
                        <Link href={href} onClick={onClose} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-amber">
                          {key === "services" ? t.nav.allServices : key === "media" ? getMedia(locale).common.all : t.projects.all}
                          <span aria-hidden className="rtl:rotate-180">→</span>
                        </Link>
                      </li>
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ol>
      </nav>
      <motion.div
        className="border-t border-steel-700 bg-steel-900 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <Link href={`/${locale}/contact`} onClick={onClose} className="flex h-14 w-full items-center justify-center rounded-full bg-amber text-base font-semibold text-black">
          {t.nav.quote}
        </Link>
        <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center rounded-full border border-steel-600 text-bone">
            {t.nav.whatsapp}
          </a>
          <a href={`tel:${PHONE}`} className="flex h-11 items-center justify-center rounded-full border border-steel-600 text-bone">
            {t.nav.call}
          </a>
          <Link href={otherPath} hrefLang={other} lang={other} onClick={onClose} className="flex h-11 items-center justify-center rounded-full border border-steel-600 text-bone">
            {t.nav.lang}
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
