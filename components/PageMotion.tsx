"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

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
const visibleNow = (el: Element) => el.getBoundingClientRect().top < innerHeight * 0.9;

export function PageMotion() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const main = document.getElementById("main");
        if (!main) return;
        const splits: SplitText[] = [];

        // Scroll progress
        gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

        // Sub-headings (h2/h3 written as plain text, not already animated)
        main.querySelectorAll<HTMLElement>("h2.t-h3, h3.t-h3, h2.t-h2:not(:has(span))").forEach((h) => {
          if (motionOwned(h) || visibleNow(h) || h.closest("#ai-title, .g-pin")) return;
          const s = SplitText.create(h, { type: "words", mask: "words" });
          splits.push(s);
          gsap.from(s.words, { yPercent: 105, duration: 0.7, stagger: 0.04, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
        });

        // Cards and list items in batches
        const cards = Array.from(main.querySelectorAll<HTMLElement>("a.group, article, li.rounded-lg, li.rounded-md, div.rounded-lg.border, figure")).filter(
          (el) => !motionOwned(el) && !visibleNow(el) && !el.closest("header, nav, form, .g-pin, [data-no-gsap]") && el.offsetHeight > 40 && !el.parentElement?.closest("a.group, article, figure"),
        );
        if (cards.length) {
          gsap.set(cards, { autoAlpha: 0, y: 28 });
          ScrollTrigger.batch(cards, {
            start: "top 90%",
            once: true,
            onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, overwrite: true, clearProps: "transform,visibility,opacity" }),
          });
        }

        // Large photos: slow settle from a slight zoom while they cross the viewport
        main.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
          const box = img.parentElement;
          if (!box || img.closest("header, .g-pin, [data-no-gsap]") || motionOwned(img)) return;
          if (img.clientWidth < 360 || getComputedStyle(box).overflow !== "hidden") return;
          gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: 0.5 } });
        });

        // Closing CTA mosaic: alternate columns drift against each other
        main.querySelectorAll<HTMLElement>('section[aria-labelledby="cta-title"]').forEach((sec) => {
          const tiles = sec.querySelectorAll<HTMLElement>("[aria-hidden] > div.overflow-hidden");
          tiles.forEach((t, i) =>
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

        // Images and fonts change heights after load; measure again once they settle.
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh, { once: true });
        const t = setTimeout(refresh, 1200);
        return () => {
          clearTimeout(t);
          window.removeEventListener("load", refresh);
          splits.forEach((s) => s.revert());
        };
      });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return <div ref={bar} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-amber rtl:origin-right" style={{ transform: "scaleX(0)" }} />;
}
