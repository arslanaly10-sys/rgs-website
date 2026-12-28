"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { getAi } from "@/content/ai";
import { estimate } from "@/content/scope";

type Locale = "en" | "ar";

/* Facade elevation geometry for the scene (viewBox 560 × 460). */
const XS = [70, 150, 230, 310, 390, 470];
const BASE = 400;
const TOP = 110;
const LIFT = 58;
const LIFTS = Array.from({ length: 5 }, (_, i) => BASE - (i + 1) * LIFT);

/**
 * "RGS AI Scaffolding" story, told with GSAP: a drawing is read, the scaffold is drawn,
 * the scope appears, an engineer stamps it, the green tag swings in and tracking fills.
 * Pinned and scrubbed by scroll on large screens; plays once in view on phones; shown
 * complete and still for visitors who prefer reduced motion.
 */
export function AiScaffold({ locale }: { locale: Locale }) {
  const x = getAi(locale);
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const ex = estimate({ structure: "facade", length: 60, width: 10, height: 24, weeks: 10, site: "build", sides: 1 });
  const fmt = (n: number) => Math.round(n).toLocaleString(locale === "ar" ? "ar-SA" : "en");

  // GSAP is fetched only as this section approaches, so it stays out of the page's start-up.
  // If the visitor is already past the section when it arrives, the scene simply stays complete.
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    let dead = false;
    let mm: gsap.MatchMedia | undefined;
    const go = ({ gsap, ScrollTrigger, SplitText }: typeof import("@/lib/gsap")) => {
      if (dead) return;
      if (section.getBoundingClientRect().top <= 0) return setStep(3);
      const q = gsap.utils.selector(root);
      mm = gsap.matchMedia();

      const build = () => {
        const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
        tl.addLabel("s0")
          .to({}, { duration: 0.4 })
          .addLabel("s1")
          .fromTo(q(".g-scan"), { y: TOP - 20, autoAlpha: 0 }, { y: BASE, autoAlpha: 1, duration: 1.1, ease: "none" })
          .from(q(".g-scanl"), { autoAlpha: 0, duration: 0.2 }, "<")
          .to(q(".g-scan, .g-scanl"), { autoAlpha: 0, duration: 0.2 })
          .from(q(".g-std"), { drawSVG: 0, duration: 0.7, stagger: 0.05 }, "<-0.6")
          .from(q(".g-led"), { drawSVG: 0, duration: 0.5, stagger: 0.07 }, "<0.3")
          .from(q(".g-brc"), { drawSVG: 0, duration: 0.4, stagger: 0.05 }, "<0.2")
          .from(q(".g-cpl"), { scale: 0, transformOrigin: "50% 50%", duration: 0.25, stagger: 0.01 }, "<0.2")
          .from(q(".g-kpi"), { autoAlpha: 0, y: 18, stagger: 0.12, duration: 0.45, ease: "back.out(1.6)" }, "<0.1")
          .addLabel("s2")
          .from(q(".g-stamp"), { autoAlpha: 0, scale: 1.8, rotate: -24, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(2)" })
          .addLabel("s3")
          .from(q(".g-tag"), { autoAlpha: 0, rotate: -55, transformOrigin: "50% 0%", duration: 0.9, ease: "elastic.out(1, 0.45)" })
          .from(q(".g-trk i"), { scaleX: 0, transformOrigin: "left center", stagger: 0.25, duration: 0.35 }, "<0.2")
          .from(q(".g-trk span"), { autoAlpha: 0, stagger: 0.25, duration: 0.3 }, "<")
          .addLabel("end");
        return tl;
      };

      // The drawing itself appears as the section arrives, so the panel is never empty.
      const intro = () =>
        gsap
          .timeline({ scrollTrigger: { trigger: q(".g-scene")[0], start: "top 85%", once: true } })
          .from(q(".g-sheet"), { autoAlpha: 0, scale: 0.96, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.01 })
          .from(q(".g-bld"), { drawSVG: 0, duration: 0.9 }, "<0.1")
          .from(q(".g-dim"), { drawSVG: "50% 50%", duration: 0.5, stagger: 0.1 }, "<0.4")
          .from(q(".g-dimt"), { autoAlpha: 0, y: 6, stagger: 0.1, duration: 0.3 }, "<0.2");

      const stepAt = (tl: gsap.core.Timeline) => {
        const t = tl.time();
        const s = ["s3", "s2", "s1", "s0"].find((l) => t >= tl.labels[l] - 0.05);
        setStep(s ? Number(s.slice(1)) : 0);
      };

      // Headline: words rise in once, whatever the screen.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(q(".g-title"), { type: "words", mask: "words" });
        gsap.from(split.words, { yPercent: 110, stagger: 0.06, duration: 0.8, scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
        return () => split.revert();
      });

      // Large screens: pin the section and scrub the story with scroll.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        intro();
        const tl = build();
        tl.eventCallback("onUpdate", () => stepAt(tl));
        ScrollTrigger.create({ trigger: q(".g-pin")[0], start: "top top+=72", end: "+=1800", pin: true, scrub: 0.6, animation: tl, anticipatePin: 1 });
      });

      // Phones and tablets: play once when the scene comes into view.
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        intro();
        const tl = build().pause();
        tl.eventCallback("onUpdate", () => stepAt(tl));
        ScrollTrigger.create({ trigger: q(".g-scene")[0], start: "top 70%", once: true, onEnter: () => tl.timeScale(1.4).play() });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => setStep(3));
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (section.getBoundingClientRect().top <= 0) return setStep(3);
        void import("@/lib/gsap").then(go);
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(section);
    return () => {
      dead = true;
      io.disconnect();
      mm?.revert();
    };
  }, []);

  return (
    <section ref={root} className="theme-dark relative bg-black text-bone" aria-labelledby="ai-title">
      <div className="g-pin px-5 py-12 sm:px-8 sm:py-14 lg:flex lg:min-h-[calc(100svh-72px)] lg:items-center lg:py-10">
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber/50 px-3 py-1 text-xs font-semibold text-amber">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber motion-reduce:animate-none" aria-hidden />
              {x.eyebrow}
            </span>
            <h2 id="ai-title" className="g-title mt-4 font-display text-4xl font-bold leading-[1.05] sm:text-5xl">
              {x.title}
            </h2>
            <p className="mt-4 max-w-xl text-bone/75">{x.lead}</p>
            <ol className="mt-8 space-y-2">
              {x.steps.map((s, i) => (
                <li
                  key={s.name}
                  aria-current={i === step ? "step" : undefined}
                  className={`rounded-lg border-s-4 px-4 py-3 transition-colors duration-300 ${i === step ? "border-amber bg-steel-800" : i < step ? "border-amber/40" : "border-steel-700"}`}
                >
                  <span className={`block font-semibold ${i <= step ? "text-bone" : "text-bone/70"}`}>{s.name}</span>
                  <span className={`mt-1 block text-sm transition-[opacity] duration-300 ${i === step ? "text-bone/85" : "text-bone/60"}`}>{s.body}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/instant-scope`} className="inline-flex h-12 items-center gap-2 rounded-full bg-amber px-6 font-semibold text-black transition-colors hover:bg-bone">
                {x.cta}
                <span aria-hidden className="rtl:rotate-180">→</span>
              </Link>
              <Link href={`/${locale}/track`} className="inline-flex h-12 items-center rounded-full border border-steel-600 px-6 font-semibold text-bone transition-colors hover:border-bone">
                {x.secondary}
              </Link>
            </div>
          </div>

          <div className="g-scene relative" dir="ltr">
            {/* scope chips and tracking sit in HTML around the drawing, so text reads well in both languages */}
            <div className="mb-2 flex min-h-8 flex-wrap gap-2" dir={locale === "ar" ? "rtl" : "ltr"}>
              {[
                [fmt(ex.area), x.scene.face],
                [`${fmt(ex.bays)} × ${fmt(ex.lifts)}`, x.scene.bays],
                [`${fmt(ex.tonnes[0])}–${fmt(ex.tonnes[1])}`, x.scene.tonnes],
              ].map(([v, k]) => (
                <span key={k} className="g-kpi rounded-md border border-steel-600 bg-black/85 px-3 py-1.5 text-xs backdrop-blur-sm">
                  <b className="font-display text-sm text-bone">{v}</b> <span className="text-galv">{k}</span>
                </span>
              ))}
            </div>
            <svg viewBox="0 0 560 460" className="h-auto w-full rounded-xl bg-steel-900" role="img" aria-label={x.scene.example}>
              <defs>
                <pattern id="g-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-steel-700" />
                </pattern>
                <linearGradient id="g-glow" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#fbbf24" stopOpacity="0" />
                  <stop offset="1" stopColor="#fbbf24" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <rect width="560" height="460" fill="url(#g-grid)" />
              {/* drawing sheet */}
              <g className="g-sheet">
                <rect x="40" y="70" width="460" height="350" rx="6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" className="text-galv/50" />
                <text x="40" y="62" fontSize="13" className="fill-galv font-sans">
                  {x.scene.drawing}
                </text>
              </g>
              <path className="g-bld" d={`M${XS[0]} ${BASE}V${TOP}H${XS[5]}V${BASE}`} fill="none" stroke="#9ca3af" strokeWidth="2" />
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2, 3, 4].map((c) => <rect key={`w${r}${c}`} className="g-sheet" x={XS[c] + 22} y={TOP + 26 + r * 68} width="36" height="30" fill="none" stroke="#6b7280" strokeWidth="1" />),
              )}
              <line className="g-dim" x1={XS[0]} x2={XS[5]} y1="440" y2="440" stroke="#fbbf24" strokeWidth="1.5" />
              <line className="g-dim" x1="520" x2="520" y1={TOP} y2={BASE} stroke="#fbbf24" strokeWidth="1.5" />
              <text className="g-dimt fill-amber font-sans" x="270" y="456" fontSize="13" textAnchor="middle">
                60 m
              </text>
              <text className="g-dimt fill-amber font-sans" x="530" y="260" fontSize="13">
                24 m
              </text>

              {/* AI scan */}
              <g className="g-scan">
                <rect x="40" y="-40" width="460" height="40" fill="url(#g-glow)" />
                <line x1="40" x2="500" y1="0" y2="0" stroke="#fbbf24" strokeWidth="2" />
              </g>
              <g className="g-scanl">
                <rect x="352" y="40" width="148" height="28" rx="14" fill="#fbbf24" />
                <text x="426" y="59" fontSize="13" textAnchor="middle" className="fill-black font-sans font-semibold">
                  {x.scene.scanning}…
                </text>
              </g>

              {/* scaffold */}
              {XS.map((sx) => (
                <line key={`s${sx}`} className="g-std" x1={sx - 14} x2={sx - 14} y1={BASE} y2={LIFTS[4] - 30} stroke="#f5efe6" strokeWidth="3.5" strokeLinecap="round" />
              ))}
              {LIFTS.map((ly) => (
                <g key={`l${ly}`}>
                  <line className="g-led" x1={XS[0] - 14} x2={XS[5] - 14} y1={ly} y2={ly} stroke="#f5efe6" strokeWidth="3" strokeLinecap="round" />
                  <line className="g-led" x1={XS[0] - 14} x2={XS[5] - 14} y1={ly - 4} y2={ly - 4} stroke="#b45309" strokeWidth="4" />
                </g>
              ))}
              {[0, 2, 4].map((c) => (
                <line key={`b${c}`} className="g-brc" x1={XS[c] - 14} y1={BASE} x2={XS[c + 1] - 14} y2={LIFTS[4]} stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              ))}
              {XS.flatMap((sx) => LIFTS.map((ly) => <circle key={`c${sx}${ly}`} className="g-cpl" cx={sx - 14} cy={ly} r="3.5" fill="#fbbf24" />))}

              {/* engineer stamp */}
              <g className="g-stamp">
                <rect x="300" y="300" width="210" height="44" rx="6" fill="#120904" fillOpacity="0.85" stroke="#2fbf71" strokeWidth="2.5" />
                <text x="405" y="327" fontSize="13" textAnchor="middle" direction={locale === "ar" ? "rtl" : "ltr"} className="fill-tag-green font-sans font-semibold">
                  ✓ {x.scene.checked}
                </text>
              </g>

              {/* green tag hanging from the first lift */}
              <g className="g-tag">
                <line x1={XS[0] + 6} y1={LIFTS[0]} x2={XS[0] + 6} y2={LIFTS[0] + 16} stroke="#9ca3af" strokeWidth="1.5" />
                <rect x={XS[0] - 16} y={LIFTS[0] + 16} width="44" height="56" rx="4" fill="#15803d" />
                <circle cx={XS[0] + 6} cy={LIFTS[0] + 24} r="3" fill="#120904" />
                <text x={XS[0] + 6} y={LIFTS[0] + 50} fontSize="9" textAnchor="middle" className="fill-white font-sans font-bold">
                  SAFE
                </text>
              </g>
            </svg>

            <div className="g-trk mt-2 grid grid-cols-3 gap-2 rounded-md border border-steel-700 p-2 text-[11px] sm:text-xs" dir={locale === "ar" ? "rtl" : "ltr"}>
              {x.scene.track.map((t) => (
                <div key={t}>
                  <i className="block h-1.5 rounded-full bg-amber" />
                  <span className="mt-1 block text-bone/85">{t}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-galv" dir={locale === "ar" ? "rtl" : "ltr"}>
              {x.scene.example}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Hero label: "RGS AI Scaffolding" decodes in with GSAP once the intro curtain lifts. */
export function HeroEyebrow({ locale, play }: { locale: Locale; play: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  const text = getAi(locale).eyebrow;
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!play || !el.current) return;
    let dead = false;
    let mm: gsap.MatchMedia | undefined;
    void import("@/lib/gsap").then(({ gsap }) => {
      if (dead || !el.current) return;
      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Arabic letters join, so Arabic only fades in (above); English decodes.
        if (locale !== "ar") gsap.to(el.current, { duration: 1.2, scrambleText: { text, chars: "01RGS/\\|+", speed: 0.5, revealDelay: 0.2 } });
      });
    });
    return () => {
      dead = true;
      mm?.revert();
    };
  }, [play, locale, text]);
  return (
    <motion.p
      className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber/50 bg-black/40 px-3 py-1 text-xs font-semibold text-amber backdrop-blur-sm [@media(max-height:760px)]:mb-3"
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={play ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5 }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden />
      <span ref={el} aria-label={text}>
        {text}
      </span>
    </motion.p>
  );
}
