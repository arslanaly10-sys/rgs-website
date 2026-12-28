"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { SplitText } from "gsap/SplitText";

/*
 * Site-wide GSAP layer, rebuilt on every page change. It only takes elements that the
 * existing motion/react animations leave alone (anything motion controls carries an inline
 * opacity or transform at load), so the two never fight over the same element.
 *
 *  - an amber scroll-progress bar under the header
 *  - section sub-headings rise in word by word
 *  - cards and list items arrive in staggered batches
 *  - large photos ease from a slight zoom as they cross the screen
 *  - the closing call-to-action mosaic drifts in columns
 *  - the footer RGS mark draws itself like scaffold tubes
 *
 * Everything is off for visitors who prefer reduced motion.
 */

const motionOwned = (el: Element) => {
  for (let n: Element | null = el; n && n.tagName !== "MAIN" && n.tagName !== "BODY"; n = n.parentElement) {
    const s = (n as HTMLElement).style;
    if (s && (s.opacity !== "" || s.transform !== "" || s.clipPath !== "")) return true;
  }
  return false;
};

export function PageMotion() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dead = false;
    let mm: gsap.MatchMedia | undefined;
    const go = ({ gsap, ScrollTrigger, SplitText }: typeof import("@/lib/gsap")) => {
      if (dead) return;
      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const main = document.getElementById("main");
        if (!main) return;
        const splits: SplitText[] = [];

        // Scroll progress (cheap, so it starts at once)
        gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

        // All layout reads happen first, then all writes, to avoid repeated reflows.
        let ctx: gsap.Context | undefined;
        const setup = () => {
          ctx = gsap.context(() => {
            const vh = innerHeight;
            const below = (el: Element) => el.getBoundingClientRect().top >= vh * 0.9;

            // ---- read phase ----
            const heads = Array.from(main.querySelectorAll<HTMLElement>("h2.t-h3, h3.t-h3, h2.t-h2:not(:has(span))")).filter(
              (h) => !motionOwned(h) && !h.closest("#ai-title, .g-pin") && below(h),
            );
            const cards = Array.from(main.querySelectorAll<HTMLElement>("a.group, article, li.rounded-lg, li.rounded-md, div.rounded-lg.border, figure")).filter(
              (el) => !el.closest("header, nav, form, .g-pin, [data-no-gsap]") && !el.parentElement?.closest("a.group, article, figure") && !motionOwned(el) && el.offsetHeight > 40 && below(el),
            );
            const imgs = Array.from(main.querySelectorAll<HTMLImageElement>("img")).filter((img) => {
              const box = img.parentElement;
              return box && box.classList.contains("overflow-hidden") && !img.closest("header, .g-pin, [data-no-gsap]") && !motionOwned(img) && img.clientWidth >= 360;
            });

            // ---- write phase ----
            heads.forEach((h) => {
              const sp = SplitText.create(h, { type: "words", mask: "words" });
              splits.push(sp);
              gsap.from(sp.words, { yPercent: 105, duration: 0.7, stagger: 0.04, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
            });

            if (cards.length) {
              gsap.set(cards, { autoAlpha: 0, y: 28 });
              ScrollTrigger.batch(cards, {
                start: "top 90%",
                once: true,
                onEnter: (bt) => gsap.to(bt, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, overwrite: true, clearProps: "transform,visibility,opacity" }),
              });
            }

            // Large photos: slow settle from a slight zoom while they cross the viewport
            imgs.forEach((img) =>
              gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.5 } }),
            );

            // Closing CTA mosaic: alternate columns drift against each other
            main.querySelectorAll<HTMLElement>('section[aria-labelledby="cta-title"]').forEach((sec) => {
              sec.querySelectorAll<HTMLElement>("[aria-hidden] > div.overflow-hidden").forEach((t, i) =>
                gsap.fromTo(t, { yPercent: i % 2 ? 12 : -12 }, { yPercent: i % 2 ? -12 : 12, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 0.6 } }),
              );
              const card = sec.querySelector(".bg-amber");
              if (card) gsap.from(card, { y: 60, autoAlpha: 0, duration: 0.9, scrollTrigger: { trigger: sec, start: "top 75%", once: true } });
            });

            // Process timelines: the amber line fills as you scroll through the steps
            main.querySelectorAll<HTMLElement>(".g-proc").forEach((ol) => {
              const fill = ol.querySelector(".g-proc-fill");
              if (fill) gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ol, start: "top 80%", end: "bottom 55%", scrub: 0.5 } });
            });

            // Footer mark: tubes draw in as the footer arrives
            const mark = document.querySelectorAll(".g-footmark g[mask] path");
            if (mark.length) {
              gsap.from(mark, { drawSVG: 0, duration: 0.8, stagger: 0.06, ease: "power2.out", scrollTrigger: { trigger: ".g-footmark", start: "top bottom", once: true } });
            }
          });
        };
        setup();

        // ScrollTrigger re-measures by itself on window load and resize, so no extra refresh here.
        return () => {
          splits.forEach((sp) => sp.revert());
          ctx?.revert();
        };
      });
    };
    // GSAP itself is fetched only once the browser is idle, so it isn't part of start-up.
    const load = () => void import("@/lib/gsap").then(go);
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(load, { timeout: 2500 }) : window.setTimeout(load, 400);
    return () => {
      dead = true;
      if (idle) window.cancelIdleCallback(id);
      else clearTimeout(id);
      mm?.revert();
    };
  }, [pathname]);

  return <div ref={bar} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-amber rtl:origin-right" style={{ transform: "scaleX(0)" }} />;
}
