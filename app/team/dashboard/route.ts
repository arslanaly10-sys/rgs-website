import { recentRecords, storeEnabled } from "@/lib/store";
import { readStats, type Stat } from "@/lib/stats";
import { authorised, deny, esc, HEADERS, page } from "@/lib/team/html";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/*
 * Usage dashboard for RGS management: how the calculator and the scope agent are used, which
 * services and job sizes people ask about, and where visits come from. Anonymous counts only;
 * enquiries themselves stay in the inbox. Same sign-in as the inbox (TEAM_PASSWORD).
 */

const SVC: Record<string, string> = { scaffold: "Scaffolding", insulate: "Insulation", waterproof: "Waterproofing", heat: "Heat-proofing", fire: "Fireproofing" };
const SRC: Record<string, string> = { embed: "rgsksa.com embed", rgsksa: "Link from rgsksa.com", whatsapp: "WhatsApp", referral: "Other sites", site: "This website", direct: "Direct / typed" };
const SIZE: Record<string, string> = { s: "Small", m: "Medium", l: "Large" };
const AMBER = "#b45309";

const count = <T,>(xs: T[], key: (x: T) => string) => {
  const m = new Map<string, number>();
  for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

/** Horizontal bars with the value at the end of each bar. */
function bars(rows: [string, number][], label: (k: string) => string = (k) => k) {
  if (!rows.length) return `<p class="muted">No data yet.</p>`;
  const max = Math.max(...rows.map((r) => r[1]));
  const h = 26;
  const body = rows
    .map(([k, v], i) => {
      const w = Math.max(2, (v / max) * 170);
      return `<text x="0" y="${i * h + 17}" font-size="13" fill="#374151">${esc(label(k))}</text><rect x="140" y="${i * h + 5}" width="${w}" height="16" rx="3" fill="${AMBER}"/><text x="${146 + w}" y="${i * h + 18}" font-size="12" fill="#111827" font-weight="600">${v}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 360 ${rows.length * h}" width="100%" role="img">${body}</svg>`;
}

/** Daily totals as a column chart over the period. */
function daily(stats: Stat[], days: number) {
  const out: [string, number][] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    out.push([d, stats.filter((s) => s.day === d && s.e === "calc_open").length]);
  }
  const max = Math.max(1, ...out.map((o) => o[1]));
  const w = 640 / out.length;
  const cols = out.map(([d, v], i) => `<rect x="${i * w + 1}" y="${120 - (v / max) * 110}" width="${w - 2}" height="${(v / max) * 110}" fill="${AMBER}"><title>${d}: ${v}</title></rect>`).join("");
  return `<svg viewBox="0 0 640 140" width="100%" role="img">${cols}<text x="0" y="137" font-size="11" fill="#6b7280">${out[0][0]}</text><text x="640" y="137" font-size="11" fill="#6b7280" text-anchor="end">${out[out.length - 1][0]}</text></svg>`;
}

export async function GET(req: Request) {
  if (!authorised(req)) return deny(req);
  if (!storeEnabled()) return new Response(page("Dashboard", "<p>No Blob store is connected, so nothing is being counted.</p>"), { headers: HEADERS });
  const days = Math.min(90, Math.max(7, Number(new URL(req.url).searchParams.get("days")) || 30));
  const [stats, recs] = await Promise.all([readStats(days), recentRecords(200)]);
  const n = (e: string) => stats.filter((s) => s.e === e).length;

  const funnel: [string, number][] = [
    ["Opened the calculator", n("calc_open")],
    ["Chose a service", n("calc_start")],
    ["Added an item", n("item_added")],
    ["Sent a request", n("request_sent")],
  ];
  const items = stats.filter((s) => s.e === "item_added");
  const agentRows: [string, number][] = [
    ["Messages to the agent", n("agent_message")],
    ["Scopes built by the agent", stats.filter((s) => s.e === "agent_scope" && s.kind !== "read").length],
    ["Drawings and files read", n("agent_upload")],
    ["Voice used", n("agent_voice")],
    ["3D site opened", n("scene_open")],
    ["Requests sent from the agent", stats.filter((s) => s.e === "request_sent" && s.kind === "agent").length],
  ];
  const opens = stats.filter((s) => s.e === "calc_open");
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const leads = recs.filter((r) => r.kind === "lead" && r.receivedAt >= since);
  const conv = n("calc_open") ? Math.round((n("request_sent") / n("calc_open")) * 1000) / 10 : 0;

  const body = `<p class="muted">Last ${days} days · anonymous counts, no personal data · <a href="?days=7">7</a> · <a href="?days=30">30</a> · <a href="?days=90">90 days</a></p>
<div class="grid">
<div class="card"><h2>Enquiries saved</h2><div class="big">${leads.length}</div><p class="muted">All forms, the calculator, the agent and WhatsApp. Open them in the inbox.</p></div>
<div class="card"><h2>Calculator to request</h2><div class="big">${conv}%</div><p class="muted">Requests sent per calculator visit.</p></div>
<div class="card"><h2>Agent-built scopes</h2><div class="big">${agentRows[1][1]}</div><p class="muted">Jobs described in words or voice that the agent turned into a scope.</p></div>
</div>
<div class="card" style="margin-top:14px"><h2>Calculator visits per day</h2>${daily(stats, days)}</div>
<div class="grid" style="margin-top:14px">
<div class="card"><h2>Funnel</h2>${bars(funnel)}</div>
<div class="card"><h2>Services asked about</h2>${bars(count(items, (s) => s.svc), (k) => SVC[k] ?? k)}</div>
<div class="card"><h2>Job sizes</h2>${bars(count(items.filter((s) => s.size !== "-"), (s) => `${s.svc}~${s.size}`).slice(0, 10), (k) => `${SVC[k.split("~")[0]] ?? k} · ${SIZE[k.split("~")[1]] ?? ""}`)}</div>
<div class="card"><h2>How items were made</h2>${bars(count(items, (s) => s.kind), (k) => ({ calc: "Calculator steps", agent: "Agent (typed or voice)", upload: "Read from a file", demo: "Agent demo" })[k] ?? k)}</div>
<div class="card"><h2>Scope agent</h2>${bars(agentRows)}</div>
<div class="card"><h2>Where visits come from</h2>${bars(count(opens, (s) => s.src), (k) => SRC[k] ?? k)}</div>
<div class="card"><h2>Language</h2>${bars(count(opens, (s) => s.loc), (k) => (k === "ar" ? "Arabic" : "English"))}</div>
<div class="card"><h2>Enquiries by source</h2>${bars(count(leads, (r) => String((r.data as Record<string, unknown>).source ?? "other")))}</div>
</div>`;
  return new Response(page("RGS dashboard", body), { headers: HEADERS });
}
