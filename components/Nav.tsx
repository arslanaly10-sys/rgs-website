"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PHONE, WHATSAPP, projectSlugs, unsplash, type Dict, type Locale } from "@/content";
import { Lockup } from "./Logo";
import { Magnetic } from "./fx";
import { getP1 } from "@/content/p1";
import { CLIENT_PORTAL_URL } from "@/content/p2";

type GroupKey = "company" | "services" | "industries" | "projects" | "equipment" | "hseq" | "resources";
type NavItem = { key: GroupKey; href: string; label: string; kids: { href: string; name: string; line: string }[] | null };

/* Seven grouped top items (GM review). Services and Projects open the photo mega menus;
   the other groups open a short described list. Careers and Contact sit under Company. */
export function navGroups(t: Dict, locale: Locale): NavItem[] {
  const n = getP1(locale).nav;
  const g = (k: keyof typeof n.groups) => n.groups[k].map((x) => ({ href: x.path === "/portal" && CLIENT_PORTAL_URL ? CLIENT_PORTAL_URL : `/${locale}${x.path}`, name: x.name, line: x.line }));
  return [
    { key: "company", href: `/${locale}/about`, label: n.company, kids: g("company") },
    { key: "services", href: `/${locale}/services`, label: n.services, kids: null },
    {
      key: "industries",
      href: `/${locale}/industries`,
      label: n.industries,
      kids: [
        ...getP1(locale).industries.items.map((x) => ({ href: `/${locale}/industries/${x.id}`, name: x.name, line: "" })),
        ...g("industries").slice(1),
      ],
    },
    { key: "projects", href: `/${locale}/projects`, label: n.projects, kids: null },
    { key: "equipment", href: `/${locale}/equipment`, label: n.equipment, kids: g("equipment") },
    { key: "hseq", href: `/${locale}/safety`, label: n.hseq, kids: g("hseq") },
    { key: "resources", href: `/${locale}/media`, label: n.resources, kids: g("resources") },
  ];
}

export function Nav({ t, locale }: { t: Dict; locale: Locale }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<GroupKey | null>(null);
  const closeMenu = useCallback(() => setOpen(false), []);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openMega = (m: GroupKey) => {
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
  const groups = navGroups(t, locale);
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const groupActive = (it: NavItem) => isActive(it.href) || !!it.kids?.some((k) => !k.href.includes("#") && isActive(k.href));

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
        <nav className="mx-auto flex h-[72px] max-w-[1440px] sm:h-[88px] xl:h-[96px] items-center justify-between gap-6 px-5 sm:px-8 lg:gap-4 lg:px-6 xl:gap-4 xl:px-8" aria-label="Main">
          <Link href={`/${locale}`} aria-label="RGS home" className="flex min-h-11 shrink-0 items-center">
            <Lockup name={t.brandName} />
          </Link>
          <ul className="hidden items-center gap-4 text-sm xl:flex 2xl:gap-6">
            {groups.map((it) => {
              const { key, href, label } = it;
              const isMega = key === "services" || key === "projects";
              const hasMenu = isMega || !!it.kids;
              const linkCls = `relative whitespace-nowrap py-2 transition-colors hover:text-bone after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-amber after:transition-transform after:duration-300 hover:after:scale-x-100 rtl:after:origin-right ${
                groupActive(it) || mega === key ? "text-bone after:scale-x-100" : "text-bone/75 after:scale-x-0"
              }`;
              return (
                <li
                  key={key}
                  className={`flex items-center ${isMega ? "" : "relative"}`}
                  onPointerEnter={() => (hasMenu ? openMega(key) : leaveMega())}
                  onBlur={(e) => mega === key && !e.currentTarget.contains(e.relatedTarget as Node | null) && setMega(null)}
                >
                  <Link href={href} aria-current={isActive(href) ? "page" : undefined} className={linkCls}>
                    {label}
                  </Link>
                  {hasMenu && (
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
                    {hasMenu && mega === key && (
                      <motion.div
                        id={`mega-${key}`}
                        className={isMega ? "absolute inset-x-0 top-full px-5 text-base sm:px-8" : `absolute top-full pt-3 text-base ${key === "hseq" || key === "resources" ? "end-0" : "start-0"}`}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {isMega ? (
                          <MegaPanel which={key as "services" | "projects"} t={t} locale={locale} onPick={() => setMega(null)} />
                        ) : (
                          <ul className={`rounded-xl border border-steel-700 bg-steel-900 p-2 shadow-2xl shadow-black/40 ${it.kids!.length > 6 ? "grid w-[34rem] grid-cols-2" : "w-80"}`}>
                            {it.kids!.map((k) => (
                              <li key={k.href}>
                                <Link href={k.href} onClick={() => setMega(null)} className="group block rounded-lg p-3 transition-colors hover:bg-steel-800 focus-visible:bg-steel-800">
                                  <span className={`block font-semibold leading-tight transition-colors group-hover:text-amber ${isActive(k.href) ? "text-amber" : "text-bone"}`}>{k.name}</span>
                                  {k.line && <span className="mt-1 block text-[0.8rem] leading-snug text-galv">{k.line}</span>}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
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
            {CLIENT_PORTAL_URL && (
              <a href={CLIENT_PORTAL_URL} target="_blank" rel="noopener" className="hidden min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm text-bone/80 transition-colors hover:text-amber 2xl:inline-flex">
                {getP1(locale).nav.clientLogin}
              </a>
            )}
            <span className="hidden sm:block">
              <Magnetic strength={0.15}>
                <Link href={`/${locale}/contact`} className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-amber px-5 text-sm font-semibold text-black transition-colors hover:bg-bone">
                  {t.nav.quote}
                </Link>
              </Magnetic>
            </span>
            <button
              className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-steel-600 xl:hidden"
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
            items={groups}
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
  industries: "/images/tank-yard.webp",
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
  items: NavItem[];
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

  const sub: Partial<Record<GroupKey, { href: string; name: string }[]>> = {
    services: t.services.items.map((s) => ({ href: `/${locale}/services/${s.slug}`, name: s.name })),
    projects: t.projects.items.map((p, i) => ({ href: `/${locale}/projects/${projectSlugs[i]}`, name: p.name })),
  };
  for (const it of items) if (it.kids) sub[it.key] = it.kids;
  const allLabel = (key: GroupKey) => (key === "services" ? t.nav.allServices : key === "projects" ? t.projects.all : null);

  return (
    <motion.div
      id="mobile-menu"
      data-lenis-prevent
      className="fixed inset-0 z-40 flex flex-col bg-black pt-[72px] sm:pt-[88px] xl:hidden"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
    >
      <nav aria-label={t.nav.menu} className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
        <ol className="border-t border-steel-700">
          {items.map(({ key, href, label }, i) => {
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
                      {allLabel(key) ? (
                        <li className="pb-3">
                          <Link href={href} onClick={onClose} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-amber">
                            {allLabel(key)}
                            <span aria-hidden className="rtl:rotate-180">→</span>
                          </Link>
                        </li>
                      ) : (
                        <li className="pb-3" aria-hidden />
                      )}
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
        {CLIENT_PORTAL_URL && (
          <a href={CLIENT_PORTAL_URL} target="_blank" rel="noopener" className="mt-3 flex min-h-11 items-center justify-center text-sm text-bone/80 underline-offset-4 hover:text-amber hover:underline">
            {getP1(locale).nav.clientLogin}
          </a>
        )}
      </motion.div>
    </motion.div>
  );
}
