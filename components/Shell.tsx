"use client";

import { useEffect, type ReactNode } from "react";
import type { Dict, Locale } from "@/content";
import { Cursor, SmoothScroll } from "./fx";
import { Nav } from "./Nav";
import { Footer } from "./Quote";
import { Assistant } from "./Assistant";
import { Consent } from "./Consent";
import { captureUtm } from "@/lib/track";

export function Shell({ t, locale, children, assistant = false }: { t: Dict; locale: Locale; children: ReactNode; assistant?: boolean }) {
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
      {/* The assistant only shows once its API key is set, so visitors never meet a button that cannot answer */}
      {assistant && <Assistant locale={locale} />}
      <Consent locale={locale} />
    </>
  );
}
