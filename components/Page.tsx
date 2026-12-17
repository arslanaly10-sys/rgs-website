"use client";

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { unsplash, type Locale, type PagesDict } from "@/content";
import { Magnetic, RiseLines } from "./fx";
import { Monogram } from "./Logo";

const ease = [0.16, 1, 0.3, 1] as const;

export function PageHero({
  title,
  lead,
  crumbs,
  image,
  children,
}: {
  title: string;
  lead: string;
  crumbs: { href: string; label: string }[];
  image?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-10%", "10%"]);
  return (
    <header className="relative bg-elevation px-5 pt-36 sm:px-8 lg:pt-44">
      <div className="mx-auto max-w-[1440px]">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-galv">
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-2">
                {i > 0 && <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden />}
                {i < crumbs.length - 1 ? (
                  <Link href={c.href} className="hover:text-bone">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-bone">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-8 grid gap-8 pb-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:pb-24">
          <h1 className="t-mega">
            <RiseLines lines={[title]} />
          </h1>
          <motion.p
            className="t-lead text-bone/75"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease }}
          >
            {lead}
          </motion.p>
        </div>
        {children}
      </div>
      {image && (
        <motion.div
          ref={ref}
          className="relative mx-auto mb-24 aspect-[16/9] max-w-[1600px] overflow-hidden rounded-md sm:aspect-[21/9] lg:mb-32"
          initial={reduce ? false : { clipPath: "inset(12% 6% 12% 6% round 12px)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 6px)" }}
          transition={{ duration: 1.4, delay: 0.2, ease }}
        >
          <motion.img
            src={unsplash(image, 2000)}
            alt=""
            className="absolute inset-0 h-[120%] w-full -translate-y-[10%] object-cover"
            style={{ y }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </motion.div>
      )}
    </header>
  );
}

/* Content blocks fade up once, gently */
export function Reveal({ children, className, delay = 0, as = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" }) {
  const reduce = useReducedMotion();
  const M = as === "li" ? motion.li : motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </M>
  );
}

export function SectionHead({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
      <h2 id={id} className="t-h2">
        <RiseLines lines={[title]} inViewOnly />
      </h2>
      {lead && <p className="t-lead text-bone/70 lg:justify-self-end">{lead}</p>}
    </div>
  );
}

/* Amber closing band on every inner page */
export function CtaBand({ p, locale }: { p: PagesDict; locale: Locale }) {
  return (
    <section className="relative overflow-hidden bg-amber px-5 py-24 text-black sm:px-8 lg:py-32" aria-labelledby="cta-title">
      <Monogram className="pointer-events-none absolute -bottom-16 -end-10 w-[640px] max-w-[90vw] opacity-[0.12]" tube="#000" coupler="#000" showCouplers title="" />
      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="cta-title" className="t-mega max-w-[12ch]">
            {p.common.cta.title}
          </h2>
          <p className="t-lead mt-6 text-black/75">{p.common.cta.body}</p>
        </div>
        <div className="flex flex-col items-start gap-4">
          <Magnetic>
            <Link href={`/${locale}/contact`} className="inline-flex h-16 items-center rounded-full bg-black px-10 text-lg font-semibold text-bone transition-colors hover:bg-steel-700">
              {p.common.cta.button}
            </Link>
          </Magnetic>
          <a href="tel:920016980" className="text-black/80 underline underline-offset-4 hover:text-black" dir="auto">
            {p.common.cta.call}
          </a>
        </div>
      </div>
    </section>
  );
}
