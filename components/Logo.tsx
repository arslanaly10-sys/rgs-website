"use client";

import { motion, useReducedMotion } from "motion/react";

/*
  RGS monogram: every stroke is a scaffold tube on a 6-lift grid.
  R: a standard, two ledgers, a transom and its leg is a diagonal brace.
  G and S: ledgers and standards only. Amber dots are couplers.
*/
import { COUPLERS, TUBES } from "./logo-geometry";
export { COUPLERS, TUBES };

type Props = {
  className?: string;
  tube?: string;
  coupler?: string;
  animate?: boolean;
  delay?: number;
  showCouplers?: boolean;
  title?: string;
};

export function Monogram({
  className,
  tube = "var(--color-bone)",
  coupler = "var(--color-amber)",
  animate = false,
  delay = 0,
  showCouplers = true,
  title = "RGS",
}: Props) {
  const reduce = useReducedMotion();
  const run = animate && !reduce;
  return (
    <svg viewBox="-6 -6 134 72" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      {TUBES.map(([x1, y1, x2, y2], i) => (
        <motion.line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={tube}
          strokeWidth={7.5}
          strokeLinecap="round"
          initial={run ? { pathLength: 0, opacity: 0 } : false}
          animate={run ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.45, delay: delay + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
      {showCouplers &&
        COUPLERS.map(([cx, cy], i) => (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r={4.6}
            fill={coupler}
            initial={run ? { scale: 0 } : false}
            animate={run ? { scale: 1 } : undefined}
            style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box" }}
            transition={{ type: "spring", stiffness: 500, damping: 18, delay: delay + 0.75 + i * 0.03 }}
          />
        ))}
    </svg>
  );
}

/* Horizontal lockup used in the nav: monogram + descriptor */
export function Lockup({ name, className }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <Monogram className="h-7 w-auto" />
      <span className="hidden border-s border-steel-600 ps-3 text-[0.7rem] leading-tight text-galv sm:block">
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
