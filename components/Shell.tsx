"use client";

import { PageMotion } from "./PageMotion";
import { useEffect, type ReactNode } from "react";
import type { Dict, Locale } from "@/content";
import { Cursor, SmoothScroll } from "./fx";
import { Nav } from "./Nav";
import { Footer } from "./Quote";
import dynamic from "next/dynamic";
import { Consent } from "./Consent";
import { captureUtm } from "@/lib/track";

const Assistant = dynamic(() => import("./Assistant").then((m) => m.Assistant), { ssr: false });

export function Shell({ t, locale, children, assistant = false }: { t: Dict; locale: Locale; children: ReactNode; assistant?: boolean }) {
  useEffect(() => captureUtm(), []);
  return (
    <>
      <SmoothScroll />
      <PageMotion />
      <Cursor />
      <Nav t={t} locale={locale} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer t={t} locale={locale} />
      {/* Without an API key the assistant runs its labelled demo mode: it builds calculator scopes from typed jobs */}
      {assistant && <Assistant locale={locale} />}
      <Consent locale={locale} />
    </>
  );
}
