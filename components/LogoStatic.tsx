import { useId } from "react";
import { WORD_BRACES, WORD_LETTERS, WORD_RAIL, WORD_SLANTS, WORD_STROKE, WORD_VIEWBOX } from "./logo-geometry";

/* The RGS wordmark without animation, so light pages (the calculator) don't load the motion library. */
export function StaticMonogram({ className, tube = "var(--color-bone)", coupler = "var(--color-rail)", title = "RGS" }: { className?: string; tube?: string; coupler?: string; title?: string }) {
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
        {WORD_LETTERS.map((l) => (
          <g key={l.id}>
            {l.d.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        ))}
      </g>
      <path d={WORD_RAIL} fill={coupler} />
    </svg>
  );
}
