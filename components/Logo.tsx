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
  coupler = "var(--color-amber)",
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

/* Horizontal lockup used in the nav: monogram + descriptor */
export function Lockup({ name, className }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <RgsBadge className="h-11 w-11 shrink-0" />
      <span className="hidden border-s border-steel-600 ps-3 text-xs leading-tight text-galv sm:block">
        {name}
      </span>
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

/*
  The client's RGS badge from rgsksa.com, redrawn as a vector so it stays sharp at any size:
  an orange coupler-gear with the RGS letters in white.
*/
const BADGE_GEAR = "M75.19 13.49L78.18 5.49A97 97 0 0 1 121.82 5.49L124.81 13.49A90 90 0 0 1 143.63 21.28L143.63 21.28L151.40 17.74A97 97 0 0 1 182.26 48.60L178.72 56.37A90 90 0 0 1 186.51 75.19L186.51 75.19L194.51 78.18A97 97 0 0 1 194.51 121.82L186.51 124.81A90 90 0 0 1 178.72 143.63L178.72 143.63L182.26 151.40A97 97 0 0 1 151.40 182.26L143.63 178.72A90 90 0 0 1 124.81 186.51L124.81 186.51L121.82 194.51A97 97 0 0 1 78.18 194.51L75.19 186.51A90 90 0 0 1 56.37 178.72L56.37 178.72L48.60 182.26A97 97 0 0 1 17.74 151.40L21.28 143.63A90 90 0 0 1 13.49 124.81L13.49 124.81L5.49 121.82A97 97 0 0 1 5.49 78.18L13.49 75.19A90 90 0 0 1 21.28 56.37L21.28 56.37L17.74 48.60A97 97 0 0 1 48.60 17.74L56.37 21.28A90 90 0 0 1 75.19 13.49Z";
const BADGE_WORD = "M43.75 111.25V88.75H65.25A5 5 0 0 1 70.25 93.75V95A5 5 0 0 1 65.25 100H43.75M58 100L70.25 111.25M113.25 88.75H91.75A5 5 0 0 0 86.75 93.75V106.25A5 5 0 0 0 91.75 111.25H108.25A5 5 0 0 0 113.25 106.25V100H101M156.25 88.75H134.75A5 5 0 0 0 129.75 93.75V95A5 5 0 0 0 134.75 100H151.25A5 5 0 0 1 156.25 105V106.25A5 5 0 0 1 151.25 111.25H129.75";

export function RgsBadge({
  className,
  title = "RGS",
  fill = "var(--color-rgs)",
  ink = "#fff",
  animate = false,
  delay = 0,
}: { className?: string; title?: string; fill?: string; ink?: string; animate?: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  const run = animate && !reduce;
  return (
    <svg viewBox="0 0 200 200" className={className} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <motion.path
        d={BADGE_GEAR}
        fill={fill}
        initial={run ? { rotate: -90, scale: 0.6, opacity: 0 } : false}
        animate={run ? { rotate: 0, scale: 1, opacity: 1 } : undefined}
        style={{ transformOrigin: "100px 100px", transformBox: "view-box" }}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.path
        d={BADGE_WORD}
        fill="none"
        stroke={ink}
        strokeWidth={7.5}
        strokeLinejoin="round"
        initial={run ? { pathLength: 0 } : false}
        animate={run ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.9, delay: delay + 0.45, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}
