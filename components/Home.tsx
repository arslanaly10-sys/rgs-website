"use client";

import { useState } from "react";
import type { Dict, Locale } from "@/content";
import { Loader, scrollToId } from "./fx";
import { Hero } from "./Hero";
import { Quote } from "./Quote";
import { AiScaffold } from "./AiScaffold";
import { Clients, Intro, Projects, Safety, Services, Stats, Tamimi } from "./Sections";
import { EngineeringTeaser, IndustriesGrid, WhyChoose } from "./P1";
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
      {/* Kept short: equipment, coverage map and documents live on their own pages */}
      <Stats t={t} />
      <Clients t={t} locale={locale} />
      <AiScaffold locale={locale} />
      <Intro t={t} />
      <Services t={t} locale={locale} onAsk={ask} />
      <WhyChoose t={t} locale={locale} />
      <EngineeringTeaser locale={locale} />
      <IndustriesGrid t={t} locale={locale} teaser />
      <Projects t={t} locale={locale} />
      <Safety t={t} locale={locale} />
      <Tamimi t={t} />
      <Testimonials locale={locale} />
      <Quote t={t} locale={locale} selected={selected} setSelected={setSelected} />
    </>
  );
}
