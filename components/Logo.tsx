"use client";

import { motion, useReducedMotion } from "motion/react";

import { useId } from "react";
import {
  COUPLERS,
  TUBES,
  WORD_BRACES,
  WORD_LETTERS,
  WORD_RAIL,
  WORD_SLANTS,
  WORD_STROKE,
  WORD_VIEWBOX,
} from "./logo-geometry";
export { COUPLERS, TUBES };

type Props = {
  className?: string;
  /** Letter colour */
  tube?: string;
  /** Rail (accent) colour */
  coupler?: string;
  animate?: boolean;
  delay?: number;
  /** Show the amber top rail */
  showCouplers?: boolean;
  title?: string;
};

/*
  RGS wordmark: heavy geometric letters under an amber guardrail.
  The R's spine carries three punched-out brace triangles, the pattern of a braced scaffold bay.
  Prop names are kept from the first monogram so every placement updates at once.
*/
export function Monogram({
  className,
  tube = "var(--color-bone)",
  coupler = "var(--color-rail)",
  animate = false,
  delay = 0,
  showCouplers = true,
  title = "RGS",
  pace = 1,
}: Props & { pace?: number }) {
  const reduce = useReducedMotion();
  const run = animate && !reduce;
  const mask = `rgs-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox={WORD_VIEWBOX} className={className} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="120">
          <rect x="0" y="24" width="300" height="80" fill="#fff" />
          <path d={WORD_BRACES} fill="#000" />
          <path d={WORD_SLANTS} fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${mask})`} fill="none" stroke={tube} strokeWidth={WORD_STROKE}>
        {WORD_LETTERS.map((l, i) => (
          <motion.g
            key={l.id}
            initial={run ? { opacity: 0, y: 14 } : false}
            animate={run ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6 * pace, delay: delay + (0.15 + i * 0.1) * pace, ease: [0.16, 1, 0.3, 1] }}
          >
            {l.d.map((d) => (
              <path key={d} d={d} />
            ))}
          </motion.g>
        ))}
      </g>
      {showCouplers && (
        <motion.path
          d={WORD_RAIL}
          fill={coupler}
          initial={run ? { scaleX: 0 } : false}
          animate={run ? { scaleX: 1 } : undefined}
          style={{ transformOrigin: "10px 12px", transformBox: "view-box" }}
          transition={{ duration: 0.8 * pace, delay: delay + 0.55 * pace, ease: [0.65, 0, 0.35, 1] }}
        />
      )}
    </svg>
  );
}

/* Earlier concept: the scaffold-grid monogram, kept for the brand page */
export function GridMonogram({ className, tube = "var(--color-bone)", coupler = "var(--color-amber)" }: Props) {
  return (
    <svg viewBox="-6 -6 134 72" className={className} aria-hidden>
      {TUBES.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={tube} strokeWidth={7.5} strokeLinecap="round" />
      ))}
      {COUPLERS.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={4.6} fill={coupler} />
      ))}
    </svg>
  );
}

/* Horizontal lockup used in the nav: the RGS wordmark beside the Global Construction mark, as on rgsksa.com.
   `name` stays for callers; the link around the lockup carries the accessible name. */
export function Lockup({ className }: { name?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 sm:gap-4 lg:gap-3 xl:gap-4 ${className ?? ""}`}>
      <Monogram className="h-9 w-auto shrink-0 sm:h-12 lg:h-9 xl:h-14" title="" />
      <span className="h-9 w-px shrink-0 bg-steel-600 sm:h-12 lg:h-9 xl:h-14" aria-hidden />
      <img src="/images/logo-global-construction.webp" alt="" width={246} height={114} className="h-11 w-auto shrink-0 sm:h-14 lg:h-11 xl:h-[68px]" />
    </span>
  );
}

/* Concept B: a single scaffold bay as a symbol */
export function BayMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-6 -6 72 72" className={className} aria-hidden>
      {[
        [0, 0, 0, 60],
        [60, 0, 60, 60],
        [0, 0, 60, 0],
        [0, 30, 60, 30],
        [0, 60, 60, 60],
        [0, 60, 60, 0],
      ].map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-bone)" strokeWidth={7} strokeLinecap="round" />
      ))}
      {[
        [0, 0],
        [60, 0],
        [0, 30],
        [60, 30],
        [0, 60],
        [60, 60],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={4.4} fill="var(--color-amber)" />
      ))}
    </svg>
  );
}

/* Concept C: the monogram punched into a scaffold inspection tag */
export function TagMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 150" className={className} aria-hidden>
      <path d="M14 0h72l14 14v122a14 14 0 0 1-14 14H14A14 14 0 0 1 0 136V14Z" fill="var(--color-amber)" />
      <circle cx="50" cy="20" r="7" fill="var(--color-black)" />
      <g transform="translate(12 60) scale(0.58)">
        {TUBES.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-black)" strokeWidth={9} strokeLinecap="round" />
        ))}
      </g>
      <rect x="12" y="118" width="76" height="4" rx="2" fill="var(--color-black)" opacity=".35" />
      <rect x="12" y="128" width="48" height="4" rx="2" fill="var(--color-black)" opacity=".35" />
    </svg>
  );
}

