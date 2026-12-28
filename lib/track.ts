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

/** Where this visit came from, for the team dashboard: the rgsksa.com embed, WhatsApp, the new site or direct. */
function visitSource(): string {
  try {
    if (new URLSearchParams(location.search).has("embed") || window.self !== window.top) return "embed";
    const r = document.referrer;
    const u = sessionStorage.getItem("rgs-utm") ?? "";
    if (/whatsapp|wa\.me/i.test(r + u)) return "whatsapp";
    if (/rgsksa\.com/i.test(r)) return "rgsksa";
    if (r && new URL(r).host !== location.host) return "referral";
    return r ? "site" : "direct";
  } catch {
    return "direct";
  }
}

/**
 * An anonymous count for the RGS usage dashboard: an event name and a few labels, no personal
 * data, no cookies. The server ignores it when no store is connected.
 */
export function stat(e: string, props: { svc?: string; kind?: string; size?: string } = {}) {
  try {
    const body = JSON.stringify({ e, src: visitSource(), loc: document.documentElement.lang === "ar" ? "ar" : "en", ...props });
    if (!navigator.sendBeacon?.("/api/stats", new Blob([body], { type: "application/json" }))) fetch("/api/stats", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  } catch {}
}
