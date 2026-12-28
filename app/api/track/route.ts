import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { readRecord, REF_RE, storeEnabled } from "@/lib/store";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** A client looks up their own enquiry with its reference and the last four digits of their phone. */
export async function POST(req: Request) {
  if (!storeEnabled()) return NextResponse.json({ ok: false, error: "disabled" }, { status: 503 });
  if (limited(`track:${clientIp(req)}`, 10, 10 * 60_000)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  let body: { ref?: unknown; phone4?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const ref = String(body.ref ?? "").trim().toUpperCase();
  const phone4 = String(body.phone4 ?? "").replace(/\D/g, "").slice(-4);
  if (!REF_RE.test(ref) || phone4.length !== 4) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });

  const rec = await readRecord(ref);
  const match = rec && rec.phone4.length === 4 && timingSafeEqual(Buffer.from(rec.phone4), Buffer.from(phone4));
  if (!rec || !match) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });

  // Only the status trail goes back: no names, phone numbers or files.
  return NextResponse.json({
    ok: true,
    ref: rec.ref,
    kind: rec.kind,
    source: typeof rec.data.source === "string" ? rec.data.source : null,
    receivedAt: rec.receivedAt,
    status: rec.status,
    history: rec.history.map((h) => ({ at: h.at, status: h.status })),
  });
}
