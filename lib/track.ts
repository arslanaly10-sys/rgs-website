"use client";

import { track as vercelTrack } from "@vercel/analytics";

type Props = Record<string, string | number | boolean | null>;
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** One call reports to Vercel Analytics and, when it is loaded, to Google Analytics 4. */
export function track(event: string, props: Props = {}) {
  try {
    vercelTrack(event, props);
    window.gtag?.("event", event, props);
  } catch {
    /* analytics must never break the page */
  }
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];

/** Keep the first campaign parameters of the visit, so a lead can be tied to its ad or post. */
export function captureUtm() {
  try {
    const q = new URLSearchParams(location.search);
    const found = Object.fromEntries(UTM_KEYS.filter((k) => q.get(k)).map((k) => [k, q.get(k)!.slice(0, 200)]));
    if (Object.keys(found).length && !sessionStorage.getItem("rgs-utm")) sessionStorage.setItem("rgs-utm", JSON.stringify(found));
    if (!sessionStorage.getItem("rgs-landing")) sessionStorage.setItem("rgs-landing", location.pathname);
  } catch {}
}

function utm(): Record<string, string> | undefined {
  try {
    const raw = sessionStorage.getItem("rgs-utm");
    const landing = sessionStorage.getItem("rgs-landing");
    const u = raw ? JSON.parse(raw) : {};
    if (landing) u.landing = landing;
    return Object.keys(u).length ? u : undefined;
  } catch {
    return undefined;
  }
}

export type LeadResult = { ok: boolean; ref?: string; delivered?: boolean; trackable?: boolean };

export async function submitLead(payload: Record<string, unknown>): Promise<LeadResult> {
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...payload, page: location.pathname, utm: utm() }),
    });
    const data = (await res.json().catch(() => ({}))) as LeadResult;
    return { ok: res.ok && !!data.ok, ref: data.ref, delivered: data.delivered, trackable: data.trackable };
  } catch {
    return { ok: false };
  }
}
