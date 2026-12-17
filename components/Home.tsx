"use client";

import { useState } from "react";
import type { Dict, Locale } from "@/content";
import { Cursor, Loader, SmoothScroll } from "./fx";
import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { Footer, Quote } from "./Quote";
import { Careers, Clients, Intro, Process, Projects, Safety, Services, Tamimi } from "./Sections";

export function Home({ t, locale }: { t: Dict; locale: Locale }) {
  const [selected, setSelected] = useState<string[]>([]);
  const ask = (slug: string) => {
    setSelected((s) => (s.includes(slug) ? s : [...s, slug]));
    document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <>
      <SmoothScroll />
      <Loader label={t.loader} />
      <Cursor />
      <Nav t={t} locale={locale} />
      <main id="main">
        <Hero t={t} />
        <Intro t={t} />
        <Services t={t} onAsk={ask} />
        <Process t={t} rtl={locale === "ar"} />
        <Projects t={t} />
        <Safety t={t} />
        <Clients t={t} />
        <Tamimi t={t} />
        <Careers t={t} />
        <Quote t={t} locale={locale} selected={selected} setSelected={setSelected} />
      </main>
      <Footer t={t} />
    </>
  );
}
