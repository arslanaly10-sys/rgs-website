import { timingSafeEqual } from "node:crypto";
import { recentRecords, setStatus, STATUSES, REF_RE, storeEnabled, type Status, type StoredRecord } from "@/lib/store";
import { fileLink } from "@/lib/rfq-files";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
 * The team inbox: every enquiry and application the website has saved, newest first, with a
 * status the client sees on the tracking page. Protected by HTTP Basic auth with TEAM_PASSWORD
 * (any user name). Without that variable the inbox stays switched off.
 */

const HEADERS = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY" };

function authorised(req: Request) {
  const pass = process.env.TEAM_PASSWORD;
  if (!pass || pass.length < 10) return false;
  const h = req.headers.get("authorization") ?? "";
  if (!h.startsWith("Basic ")) return false;
  const given = Buffer.from(h.slice(6), "base64").toString("utf8").split(":").slice(1).join(":");
  const a = Buffer.from(given);
  const b = Buffer.from(pass);
  return a.length === b.length && timingSafeEqual(a, b);
}

function deny(req: Request) {
  const pass = process.env.TEAM_PASSWORD;
  if (!pass) return new Response(page("Team inbox", "<p>The team inbox is switched off. Add TEAM_PASSWORD (at least 10 characters) to the Production environment in Vercel, then redeploy.</p>"), { status: 503, headers: HEADERS });
  if (pass.length < 10) return new Response(page("Team inbox", "<p>TEAM_PASSWORD is shorter than 10 characters, so the inbox stays locked. Set a longer one in Vercel and redeploy.</p>"), { status: 503, headers: HEADERS });
  limited(`team-fail:${clientIp(req)}`, 10, 10 * 60_000);
  return new Response("Sign in required", { status: 401, headers: { ...HEADERS, "www-authenticate": 'Basic realm="RGS team", charset="UTF-8"' } });
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Riyadh", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function details(r: StoredRecord) {
  const d = r.data as Record<string, unknown>;
  const flat: [string, unknown][] = [
    ["Name", d.name],
    ["Company", d.company],
    ["Phone", d.phone],
    ["Email", d.email],
    ["Role", d.role],
    ["Services", Array.isArray(d.services) ? d.services.join(", ") : ""],
    ["Items", Array.isArray(d.items) ? d.items.join(", ") : ""],
    ["Site", d.region],
    ["Start", d.start],
    ...Object.entries((d.rfq as Record<string, unknown>) ?? {}),
    ["Page", d.page],
  ];
  const rows = flat.filter(([, v]) => v).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
  const files = [
    ...(Array.isArray(d.files) ? (d.files as { name: string; kind: string; pathname: string }[]) : []).map((f) => `<li><a href="${esc(fileLink(f.pathname, 1))}">${esc(f.name)}</a> (${esc(f.kind)})</li>`),
    ...(typeof d.cv === "string" ? [`<li><a href="${esc(fileLink(d.cv, 1))}">CV</a></li>`] : []),
  ].join("");
  const phone = String(d.phone ?? "").replace(/\D/g, "");
  return `<table>${rows}</table>${d.details ? `<pre>${esc(d.details)}</pre>` : ""}${files ? `<ul>${files}</ul>` : ""}${phone ? `<p><a href="https://wa.me/${esc(phone)}">WhatsApp ${esc(d.name)}</a></p>` : ""}`;
}

function page(title: string, body: string) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{margin:0;font:15px/1.5 system-ui,sans-serif;color:#111827;background:#f6f4f1}header{background:#111827;color:#fff;padding:14px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}header b{font-size:18px}header span{opacity:.7}main{max-width:1100px;margin:0 auto;padding:20px}details{background:#fff;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:10px}summary{cursor:pointer;padding:14px 16px;display:flex;gap:12px;flex-wrap:wrap;align-items:center}summary code{font-weight:600}.s{font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;background:#fde68a}.s.quoted,.s.won{background:#bbf7d0}.s.closed{background:#e5e7eb}.in{padding:0 16px 16px}table{border-collapse:collapse;margin:6px 0}th{text-align:left;color:#6b7280;font-weight:500;padding:3px 14px 3px 0;vertical-align:top}pre{white-space:pre-wrap;background:#f6f4f1;padding:10px;border-radius:8px}form{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}select,input,button{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid #d1d5db}button{background:#b45309;color:#fff;border:0;font-weight:600}.muted{color:#6b7280}</style></head><body><header><b>RGS team inbox</b><span>Enquiries and applications saved by the website</span></header><main>${body}</main></body></html>`;
}

export async function GET(req: Request) {
  if (!authorised(req)) return deny(req);
  if (!storeEnabled()) return new Response(page("Team inbox", "<p>No Blob store is connected, so nothing is being saved.</p>"), { headers: HEADERS });
  const recs = await recentRecords(80);
  const u = new URL(req.url);
  const done = u.searchParams.get("saved");
  const list = recs.length
    ? recs
        .map(
          (r) => `<details${done === r.ref ? " open" : ""}><summary><code>${esc(r.ref)}</code><span class="s ${esc(r.status)}">${esc(r.status)}</span><span>${esc(r.summary)}</span><span class="muted">${esc(when(r.receivedAt))}</span></summary><div class="in">${details(r)}
<form method="post"><input type="hidden" name="ref" value="${esc(r.ref)}"><label>Status <select name="status">${STATUSES.map((s) => `<option${s === r.status ? " selected" : ""}>${s}</option>`).join("")}</select></label><input name="note" maxlength="300" placeholder="Internal note (optional)"><button>Save</button></form>
<p class="muted">${r.history.map((h) => `${esc(when(h.at))}: ${esc(h.status)}${h.note ? ` · ${esc(h.note)}` : ""}`).join("<br>")}</p></div></details>`,
        )
        .join("")
    : "<p>No enquiries saved yet.</p>";
  return new Response(page("Team inbox", `<p class="muted">Showing the latest ${recs.length}. File links expire after one day; reload for fresh ones. Clients see the status on the tracking page.</p>${list}`), { headers: HEADERS });
}

export async function POST(req: Request) {
  if (!authorised(req)) return deny(req);
  const f = await req.formData();
  const ref = String(f.get("ref") ?? "");
  const status = String(f.get("status") ?? "") as Status;
  if (!REF_RE.test(ref) || !STATUSES.includes(status)) return new Response("Bad request", { status: 400 });
  await setStatus(ref, status, String(f.get("note") ?? "").trim() || undefined);
  return Response.redirect(new URL(`/team?saved=${encodeURIComponent(ref)}`, req.url), 303);
}
