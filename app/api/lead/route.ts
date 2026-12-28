import { NextResponse } from "next/server";
import { track } from "@vercel/analytics/server";
import { deliverLead, LeadSchema } from "@/lib/lead";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (limited(`lead:${clientIp(req)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  // Spam trap: a hidden field people never see. Timing alone never drops a lead: browser
  // autofill can complete a form in under a second without focusing a field.
  const { website, elapsed, ...rest } = body;
  if (typeof website === "string" && website.trim()) {
    return NextResponse.json({ ok: true, ref: "RGS-OK", delivered: true });
  }

  const parsed = LeadSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid", fields: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });
  }

  const fast = typeof elapsed === "number" && elapsed > 0 && elapsed < 1500;
  const d = await deliverLead(parsed.data, { fast });
  await track("lead_submitted", { source: parsed.data.source, locale: parsed.data.locale, delivered: d.emailed || d.webhooked || d.stored }).catch(() => {});
  return NextResponse.json({ ok: true, ref: d.ref, delivered: d.emailed || d.webhooked || d.stored, trackable: d.stored });
}
