"use client";

import type { ReactNode } from "react";
import type { Dict, Locale } from "@/content";
import { Cursor, SmoothScroll } from "./fx";
import { Nav } from "./Nav";
import { Footer } from "./Quote";

export function Shell({ t, locale, children }: { t: Dict; locale: Locale; children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <Nav t={t} locale={locale} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer t={t} locale={locale} />
    </>
  );
}
