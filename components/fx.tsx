"use client";

import Lenis from "lenis";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  animate,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Monogram } from "./Logo";

/* Smooth scroll for the whole page. Off when the visitor prefers reduced motion. */
let lenisRef: Lenis | null = null;
export function SmoothScroll() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  useEffect(() => {
    lenisRef?.scrollTo(0, { immediate: true });
  }, [pathname]);
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenisRef = lenis;
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href")!;
      if (href === "#") return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -72, duration: 1.4 });
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      lenisRef = null;
    };
  }, [reduce]);
  return null;
}

/* Intro readiness: hero entrance waits for the loader curtain */
let introReady = false;
function markReady() {
  introReady = true;
  window.dispatchEvent(new Event("rgs:ready"));
}
export function useIntroReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (introReady) return setReady(true);
    const on = () => setReady(true);
    window.addEventListener("rgs:ready", on);
    return () => window.removeEventListener("rgs:ready", on);
  }, []);
  return ready;
}

/* Intro: the monogram builds itself tube by tube, then the curtain lifts. Shown once per session. */
export function Loader({ label }: { label: string }) {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (reduce || sessionStorage.getItem("rgs-intro")) {
      setShow(false);
      markReady();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => {
      sessionStorage.setItem("rgs-intro", "1");
      setShow(false);
      setTimeout(markReady, 350);
      document.documentElement.style.overflow = "";
    }, 2100);
    return () => {
      clearTimeout(t);
      document.documentElement.style.overflow = "";
    };
  }, [reduce]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-black"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <Monogram animate className="w-48 sm:w-64" />
          <motion.p
            className="text-sm text-galv"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {label}
          </motion.p>
          <motion.span
            className="absolute bottom-0 start-0 h-1 bg-amber"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.9, ease: [0.65, 0, 0.35, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* A coupler-shaped cursor that opens up over links and buttons. Fine pointers only. */
export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.4 });
  const [hover, setHover] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    if (!mq.matches) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHover(!!t.closest("a,button,input,select,textarea,[data-cursor]"));
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [x, y]);
  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[90] mix-blend-difference"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber"
        animate={{ width: hover ? 56 : 14, height: hover ? 56 : 14, backgroundColor: hover ? "rgba(255,184,28,0)" : "rgba(255,184,28,1)" }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
      />
    </motion.div>
  );
}

/* Buttons that lean toward the pointer */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 16 });
  const y = useSpring(0, { stiffness: 220, damping: 16 });
  const reduce = useReducedMotion();
  return (
    <motion.span
      ref={ref}
      className="inline-block"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/* Counts up once when scrolled into view */
export function Counter({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const reduce = useReducedMotion();
  // Render the real figure on the server (search engines, no-JS); reset to 0 only once
  // hydrated and only while the number is still below the fold, so the count-up still plays.
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!reduce && el && el.getBoundingClientRect().top > window.innerHeight) setV(0);
  }, [reduce]);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return (
    <span ref={ref} className={className}>
      {v.toLocaleString("en-US")}
    </span>
  );
}

/* Headline lines that rise out of a mask */
export function RiseLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  inViewOnly = false,
  play = true,
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  inViewOnly?: boolean;
  play?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const go = reduce || (play && (!inViewOnly || inView));
  return (
    <span ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="-mt-[0.12em] block overflow-hidden pb-[0.06em] pt-[0.12em]">
          <motion.span
            className={`block ${lineClassName ?? ""}`}
            initial={reduce ? false : { y: "105%" }}
            animate={go ? { y: "0%" } : undefined}
            transition={{ duration: 1, delay: delay + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* Smoothly scroll to an element, via Lenis when it is running */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef) lenisRef.scrollTo(el, { offset: -72, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}
