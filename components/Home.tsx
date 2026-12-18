"use client";

import { useState } from "react";
import type { Dict, Locale } from "@/content";
import { Loader, scrollToId } from "./fx";
import { Hero } from "./Hero";
import { Quote } from "./Quote";
import { Careers, Clients, Intro, Process, Projects, Safety, Services, Tamimi } from "./Sections";
import { Testimonials } from "./Extras";

export function Home({ t, locale }: { t: Dict; locale: Locale }) {
  const [selected, setSelected] = useState<string[]>([]);
  const ask = (slug: string) => {
    setSelected((s) => (s.includes(slug) ? s : [...s, slug]));
    scrollToId("quote");
  };
  return (
    <>
      <Loader label={t.loader} />
      <Hero t={t} locale={locale} />
      <Intro t={t} />
      <Services t={t} locale={locale} onAsk={ask} />
      <Process t={t} rtl={locale === "ar"} />
      <Projects t={t} locale={locale} />
      <Safety t={t} locale={locale} />
      <Clients t={t} locale={locale} />
      <Testimonials locale={locale} />
      <Tamimi t={t} />
      <Careers t={t} locale={locale} />
      <Quote t={t} locale={locale} selected={selected} setSelected={setSelected} />
    </>
  );
}
