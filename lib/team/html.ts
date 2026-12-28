import "server-only";
import { timingSafeEqual } from "node:crypto";
import { clientIp, limited } from "@/lib/rate-limit";

/* Shared by the team inbox and the dashboard: Basic auth on TEAM_PASSWORD and a plain HTML shell. */

export const HEADERS = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY" };

export function authorised(req: Request) {
  const pass = process.env.TEAM_PASSWORD;
  if (!pass || pass.length < 10) return false;
  const h = req.headers.get("authorization") ?? "";
  if (!h.startsWith("Basic ")) return false;
  const given = Buffer.from(h.slice(6), "base64").toString("utf8").split(":").slice(1).join(":");
  const a = Buffer.from(given);
  const b = Buffer.from(pass);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function deny(req: Request) {
  const pass = process.env.TEAM_PASSWORD;
  if (!pass) return new Response(page("Team inbox", "<p>The team inbox is switched off. Add TEAM_PASSWORD (at least 10 characters) to the Production environment in Vercel, then redeploy.</p>"), { status: 503, headers: HEADERS });
  if (pass.length < 10) return new Response(page("Team inbox", "<p>TEAM_PASSWORD is shorter than 10 characters, so the inbox stays locked. Set a longer one in Vercel and redeploy.</p>"), { status: 503, headers: HEADERS });
  limited(`team-fail:${clientIp(req)}`, 10, 10 * 60_000);
  return new Response("Sign in required", { status: 401, headers: { ...HEADERS, "www-authenticate": 'Basic realm="RGS team", charset="UTF-8"' } });
}

export const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Riyadh", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function page(title: string, body: string) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{margin:0;font:15px/1.5 system-ui,sans-serif;color:#111827;background:#f6f4f1}header{background:#111827;color:#fff;padding:14px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}header b{font-size:18px}header nav{display:flex;gap:14px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px}.card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:16px}.card h2{font-size:15px;margin:0 0 10px}.big{font-size:28px;font-weight:700}.draft{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px;margin-top:10px}.draft pre{background:#fff}button.alt{background:#fff;color:#b45309;border:1px solid #b45309}header a{color:#fde68a;text-decoration:none;font-weight:600}main{max-width:1100px;margin:0 auto;padding:20px}details{background:#fff;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:10px}summary{cursor:pointer;padding:14px 16px;display:flex;gap:12px;flex-wrap:wrap;align-items:center}summary code{font-weight:600}.s{font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;background:#fde68a}.s.quoted,.s.won{background:#bbf7d0}.s.closed{background:#e5e7eb}.in{padding:0 16px 16px}table{border-collapse:collapse;margin:6px 0}th{text-align:left;color:#6b7280;font-weight:500;padding:3px 14px 3px 0;vertical-align:top}pre{white-space:pre-wrap;background:#f6f4f1;padding:10px;border-radius:8px}form{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}select,input,button{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid #d1d5db}button{background:#b45309;color:#fff;border:0;font-weight:600}.muted{color:#6b7280}</style></head><body><header><b>RGS team</b><nav><a href="/team">Inbox</a><a href="/team/dashboard">Dashboard</a></nav></header><main>${body}</main></body></html>`;
}

