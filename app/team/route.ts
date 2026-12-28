import { readRecord, recentRecords, saveDraft, setStatus, STATUSES, REF_RE, storeEnabled, type Status, type StoredRecord } from "@/lib/store";
import { fileLink } from "@/lib/rfq-files";
import { draftReply } from "@/lib/copilot";
import { authorised, deny, esc, HEADERS, page, when } from "@/lib/team/html";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/*
 * The team inbox: every enquiry and application the website has saved, newest first, with a
 * status the client sees on the tracking page. Protected by HTTP Basic auth with TEAM_PASSWORD
 * (any user name). Without that variable the inbox stays switched off.
 */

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
${r.draft ? `<div class="draft"><b>Copilot draft</b> <span class="muted">${r.draft.ai ? "AI" : "Template"} · ${esc(when(r.draft.at))} · edit before you send it yourself</span><pre>${esc(r.draft.text)}</pre></div>` : ""}
<form method="post"><input type="hidden" name="ref" value="${esc(r.ref)}"><input type="hidden" name="action" value="draft"><button class="alt">${r.draft ? "Redraft reply" : "Draft a reply"}</button><span class="muted">Copilot drafts only. Nothing is sent to the client.</span></form>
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
  if (f.get("action") === "draft") {
    if (!REF_RE.test(ref)) return new Response("Bad request", { status: 400 });
    const rec = await readRecord(ref);
    if (!rec) return new Response("Not found", { status: 404 });
    const d = await draftReply(rec);
    await saveDraft(ref, { at: new Date().toISOString(), ...d });
    return Response.redirect(new URL(`/team?saved=${encodeURIComponent(ref)}`, req.url), 303);
  }
  const status = String(f.get("status") ?? "") as Status;
  if (!REF_RE.test(ref) || !STATUSES.includes(status)) return new Response("Bad request", { status: 400 });
  await setStatus(ref, status, String(f.get("note") ?? "").trim() || undefined);
  return Response.redirect(new URL(`/team?saved=${encodeURIComponent(ref)}`, req.url), 303);
}
