"use client";

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Dict, Locale } from "@/content";
import { Magnetic, RiseLines, useIntroReady } from "./fx";
import { Monogram } from "./Logo";

const XS = [40, 172, 304, 436, 568];
const LIFTS = 6;
const GROUND = 680;
const LIFT_H = 108;
const y = (k: number) => GROUND - k * LIFT_H;
const START = 0.04;
const SPAN = 0.105; // scroll share per lift; scaffold complete at ~0.67

function Lift({ k, p }: { k: number; p: MotionValue<number> }) {
  const a = START + (k - 1) * SPAN;
  const b = a + SPAN;
  const standards = useTransform(p, [a, a + SPAN * 0.45], [0, 1]);
  const ledgers = useTransform(p, [a + SPAN * 0.35, a + SPAN * 0.8], [0, 1]);
  const braces = useTransform(p, [a + SPAN * 0.6, b], [0, 1]);
  const boards = useTransform(p, [a + SPAN * 0.7, b], [0, 1]);
  const couplers = useTransform(p, [a + SPAN * 0.75, b], [0, 1]);
  const label = useTransform(p, [a + SPAN * 0.8, b], [0, 1]);
  // round caps draw a dot even at pathLength 0, so hide each tube until it starts
  const sOp = useTransform(standards, (v) => (v > 0.01 ? 1 : 0));
  const lOp = useTransform(ledgers, (v) => (v > 0.01 ? 1 : 0));
  const bOp = useTransform(braces, (v) => (v > 0.01 ? 1 : 0));
  const y0 = y(k - 1);
  const y1 = y(k);
  return (
    <g>
      {XS.map((x) => (
        <motion.line key={`s${x}`} x1={x} y1={y0} x2={x} y2={y1} stroke="var(--color-bone)" strokeWidth={5} strokeLinecap="round" style={{ pathLength: standards, opacity: sOp }} />
      ))}
      <motion.line x1={XS[0]} y1={y1} x2={XS[4]} y2={y1} stroke="var(--color-bone)" strokeWidth={5} strokeLinecap="round" style={{ pathLength: ledgers, opacity: lOp }} />
      {/* facade bracing zig-zags through the end bays */}
      {[0, 3].map((j) => {
        const up = (j + k) % 2 === 0;
        return (
          <motion.line
            key={`b${j}`}
            x1={XS[j]}
            y1={up ? y0 : y1}
            x2={XS[j + 1]}
            y2={up ? y1 : y0}
            stroke="var(--color-galv)"
            strokeWidth={3.5}
            strokeLinecap="round"
            style={{ pathLength: braces, opacity: bOp }}
          />
        );
      })}
      {/* boards */}
      <motion.rect x={XS[0]} y={y1 - 9} width={XS[4] - XS[0]} height={7} fill="var(--color-steel-600)" style={{ scaleX: boards, transformOrigin: `${XS[0]}px ${y1}px`, transformBox: "view-box" }} />
      {/* guardrail on each working lift */}
      <motion.line x1={XS[0]} y1={y1 - 52} x2={XS[4]} y2={y1 - 52} stroke="var(--color-steel-400)" strokeWidth={2.5} style={{ pathLength: boards, opacity: k === LIFTS ? lOp : 0.6 }} />
      {XS.map((x) => (
        <motion.circle
          key={`c${x}`}
          cx={x}
          cy={y1}
          r={7}
          fill="var(--color-amber)"
          style={{ scale: couplers, transformOrigin: `${x}px ${y1}px`, transformBox: "view-box" }}
        />
      ))}
      <motion.text x={XS[4] + 16} y={y1 + 5} fill="var(--color-galv)" fontSize={15} style={{ opacity: label }} className="font-sans">
        +{(k * 2).toFixed(1)} m
      </motion.text>
    </g>
  );
}

export function Hero({ t, locale }: { t: Dict; locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const ready = useIntroReady();
  // after the intro, the first lift builds itself to invite scrolling
  const auto = useMotionValue(0);
  useEffect(() => {
    if (!ready || reduce) return;
    const c = animate(auto, START + SPAN, { duration: 1.8, delay: 0.5, ease: [0.45, 0, 0.2, 1] });
    return () => c.stop();
  }, [ready, reduce, auto]);
  const p = useTransform([scrollYProgress, auto], ([v, a]: number[]) => (reduce ? 1 : Math.max(v, a)));
  const [step, setStep] = useState(0);
  useMotionValueEvent(p, "change", (v) => setStep(v < 0.12 ? 0 : v < 0.67 ? 1 : v < 0.78 ? 2 : 3));

  const tagSwing = useTransform(p, [0.78, 0.84, 0.9, 0.95], [-70, 18, -8, 0]);
  const tagOpacity = useTransform(p, [0.77, 0.8], [0, 1]);
  const hint = useTransform(p, [0, 0.06], [1, 0]);
  const baseplates = useTransform(p, [0, START], [0, 1]);
  const textY = useTransform(p, [0.85, 1], ["0%", "-6%"]);

  return (
    <section ref={ref} className="relative" style={{ height: reduce ? "100svh" : "340svh" }} aria-labelledby="hero-title">
      <div className="sticky top-0 flex h-svh items-end overflow-hidden bg-elevation grain">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/60 to-transparent lg:hidden" />
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] gap-10 px-5 pb-10 pt-28 sm:px-8 [@media(max-height:760px)]:pb-6 [@media(max-height:760px)]:pt-24 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:pb-16">
          <motion.div style={{ y: textY }} className="relative z-10">
            {/* Hero logo: the RGS wordmark with the Global Construction mark, as on rgsksa.com */}
            <motion.div
              className="mb-8 flex items-center gap-5 sm:mb-10 sm:gap-7 [@media(max-height:760px)]:mb-5"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.7 }}
            >
              <Monogram className="h-10 w-auto sm:h-14 [@media(max-height:760px)]:h-10" title="RGS" />
              <span className="h-10 w-px bg-steel-600 sm:h-14" aria-hidden />
              <img src="/images/logo-global-construction.webp" alt="Global Construction" width={246} height={114} className="h-12 w-auto sm:h-16 [@media(max-height:760px)]:h-12" />
            </motion.div>
            <h1 id="hero-title" className="t-mega" style={{ fontSize: "clamp(2.4rem, min(5.2vw, 8svh), 6.4rem)" }}>
              <RiseLines lines={t.hero.title} play={ready} />
            </h1>
            <motion.p
              className="t-lead mt-7 text-bone/80 [@media(max-height:760px)]:mt-4"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: reduce ? 0 : 0.4, duration: 0.8 }}
            >
              {t.hero.lead}
            </motion.p>
            <motion.div
              className="mt-9 flex flex-wrap items-center gap-4 [@media(max-height:760px)]:mt-5"
              initial={reduce ? false : { opacity: 0 }}
              animate={ready ? { opacity: 1 } : undefined}
              transition={{ delay: reduce ? 0 : 0.6 }}
            >
              <Magnetic>
                <a href="#quote" className="inline-flex h-14 items-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone">
                  {t.hero.primary}
                </a>
              </Magnetic>
              <Link href={`/${locale}/projects`} className="inline-flex h-14 items-center rounded-full border border-steel-600 bg-black/85 px-7 text-bone backdrop-blur transition-colors hover:border-bone">
                {t.hero.secondary}
              </Link>
            </motion.div>

            <ol className="mt-12 hidden gap-2 sm:flex [@media(max-height:820px)]:!hidden" aria-label="Build progress">
              {t.hero.steps.map((s, i) => (
                <li key={s} className="flex items-center gap-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-colors duration-500 ${
                      i < step ? "bg-amber" : i === step ? (i === 3 ? "bg-tag-green" : "bg-amber") : "bg-steel-600"
                    }`}
                  />
                  <span className={`transition-colors duration-500 ${i <= step ? "text-bone" : "text-steel-400"}`}>{s}</span>
                  {i < 3 && <span className="mx-1 h-px w-6 bg-steel-600" />}
                </li>
              ))}
            </ol>
          </motion.div>

          {/* The scaffold */}
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[560px] opacity-25 lg:relative lg:max-w-none lg:opacity-100">
            <div className="relative aspect-[640/720] w-full">
              <svg viewBox="0 0 640 720" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                <line x1={-400} y1={GROUND + 2} x2={1040} y2={GROUND + 2} stroke="var(--color-steel-600)" strokeWidth={2} />
                {XS.map((x) => (
                  <motion.rect key={x} x={x - 14} y={GROUND - 2} width={28} height={6} fill="var(--color-galv)" style={{ opacity: baseplates }} />
                ))}
                {Array.from({ length: LIFTS }, (_, i) => (
                  <Lift key={i} k={i + 1} p={p} />
                ))}
              </svg>
              {/* inspection tag swings onto the second standard */}
              <motion.div
                className="absolute w-[22%] min-w-[88px] origin-top"
                style={{ left: `${(XS[1] / 640) * 100 - 1}%`, top: `${(y(3) / 720) * 100}%`, rotate: tagSwing, opacity: tagOpacity }}
                aria-hidden
              >
                <div className="mx-auto h-5 w-0.5 bg-galv" />
                <div className="rounded-lg bg-tag-green p-3 text-black shadow-[0_20px_60px_-10px_rgba(47,191,113,.5)]">
                  <div className="mx-auto mb-2 h-2.5 w-2.5 rounded-full bg-black" />
                  <p className="font-display text-xl font-extrabold uppercase leading-none sm:text-2xl">{t.hero.tag.title}</p>
                  <p className="mt-2 text-[0.65rem] leading-tight opacity-80">{t.hero.tag.by}</p>
                  <p className="text-[0.65rem] leading-tight opacity-80">{t.hero.tag.date}</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {!reduce && (
          <motion.div style={{ opacity: hint }} className="absolute bottom-5 start-1/2 z-10 -translate-x-1/2 rtl:translate-x-1/2 text-xs text-galv">
            <span className="flex flex-col items-center gap-2">
              {t.hero.scrollHint}
              <motion.span className="h-8 w-px bg-amber" animate={{ scaleY: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.8 }} style={{ originY: 0 }} />
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
