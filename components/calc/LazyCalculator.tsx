"use client";

import dynamic from "next/dynamic";

/*
 * The Site Calculator is a large client app. Loading it after the page has painted keeps the
 * heading and text fast on slow phones; the placeholder holds its place so nothing jumps.
 */
const Placeholder = () => (
  <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12" aria-busy="true">
    <div className="h-[300px] animate-pulse rounded-xl border border-steel-700 bg-steel-900 sm:h-[260px]" />
    <div className="mt-6 flex gap-2">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="h-11 w-28 animate-pulse rounded-full bg-steel-900" />
      ))}
    </div>
    <div className="mt-6 h-[640px] animate-pulse rounded-xl bg-steel-900" />
  </div>
);

export const LazyCalculator = dynamic(() => import("./SiteCalculator").then((m) => m.SiteCalculator), { ssr: false, loading: Placeholder });
