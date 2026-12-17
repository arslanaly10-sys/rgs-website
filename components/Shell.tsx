"use client";

import { useEffect, type ReactNode } from "react";
import type { Dict, Locale } from "@/content";
import { Cursor, SmoothScroll } from "./fx";
import { Nav } from "./Nav";
import { Footer } from "./Quote";
import { Assistant } from "./Assistant";
import { Consent } from "./Consent";
import { captureUtm } from "@/lib/track";

export function Shell({ t, locale, children }: { t: Dict; locale: Locale; children: ReactNode }) {
  useEffect(() => captureUtm(), []);
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <Nav t={t} locale={locale} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer t={t} locale={locale} />
      <Assistant locale={locale} />
      <Consent locale={locale} />
    </>
  );
}
