import { NextResponse } from "next/server";
import { Resend } from "resend";
import { makeRef, saveFile, saveRecord } from "@/lib/store";
import { track } from "@vercel/analytics/server";
import { z } from "zod";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX = 4 * 1024 * 1024; // Vercel functions accept about 4.5 MB per request
const Fields = z.object({
  locale: z.enum(["en", "ar"]),
  role: z.string().trim().max(120),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(40).regex(/^[+\d\s()-]+$/),
  email: z.string().trim().email().max(160),
  experience: z.string().trim().max(20).optional(),
});

/* Check the file by its first bytes, not its name: PDF, Word 97-2003 (OLE) or .docx (zip) */
function kind(b: Uint8Array): "pdf" | "doc" | "docx" | null {
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "pdf";
  if (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0) return "doc";
  if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04) return "docx";
  return null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  if (limited(`apply:${clientIp(req)}`, 3, 10 * 60_000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }
  if (Number(req.headers.get("content-length") || 0) > MAX + 200_000) {
    return NextResponse.json({ ok: false, error: "too_big" }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_form" }, { status: 400 });
  }

  // Spam traps, as on the lead form
  const trap = form.get("website");
  const elapsed = Number(form.get("elapsed") || 0);
  if (typeof trap === "string" && trap.trim()) {
    return NextResponse.json({ ok: true, ref: "RGS-OK", delivered: true });
  }

  const parsed = Fields.safeParse({
    locale: form.get("locale"),
    role: form.get("role") ?? "",
    name: form.get("name"),
    phone: form.get("phone"),
    email: form.get("email"),
    experience: form.get("experience") || undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid", fields: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });
  }

  const cv = form.get("cv");
  if (!(cv instanceof File) || cv.size === 0) return NextResponse.json({ ok: false, error: "no_cv" }, { status: 422 });
  if (cv.size > MAX) return NextResponse.json({ ok: false, error: "too_big" }, { status: 413 });
  const bytes = new Uint8Array(await cv.arrayBuffer());
  const k = kind(bytes);
  if (!k) return NextResponse.json({ ok: false, error: "bad_type" }, { status: 415 });

  const a = parsed.data;
  const d = new Date();
  const ref = makeRef("RGS-HR");
  const safeName = a.name.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 60) || "applicant";
  const filename = `CV-${safeName}.${k}`;

  // Keep the CV and the application on file, so nothing is lost without email.
  const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const cvPath = await saveFile(`cv/${ym}/${ref}.${k}`, bytes, { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }[k]);
  const stored = cvPath
    ? await saveRecord({
        ref,
        kind: "application",
        phone4: a.phone.replace(/\D/g, "").slice(-4),
        summary: `${elapsed > 0 && elapsed < 1500 ? "[check: sent very fast] " : ""}Job application: ${a.role || "Any role"} from ${a.name}`,
        data: { ...a, cv: cvPath },
      })
    : false;

  let delivered = stored;
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const rows: [string, string][] = (
      [
        ["Role", a.role],
        ["Name", a.name],
        ["Phone", a.phone],
        ["Email", a.email],
        ["Experience", a.experience ? `${a.experience} years` : ""],
        ["Language", a.locale === "ar" ? "Arabic" : "English"],
      ] as [string, string][]
    ).filter(([, v]) => v);
    const from = process.env.LEAD_FROM_EMAIL || "RGS Website <onboarding@resend.dev>";
    const to = (process.env.HR_TO_EMAIL || process.env.LEAD_TO_EMAIL || "info@rgsksa.com").split(",").map((s) => s.trim()).filter(Boolean);
    const { error } = await new Resend(key).emails.send({
      from,
      to,
      replyTo: a.email,
      subject: `[${ref}] Job application: ${a.role || "Any role"} from ${a.name}`,
      html: `<div style="font-family:system-ui,sans-serif;max-width:620px"><h2 style="margin:0 0 12px">Job application · ${ref}</h2><table style="border-collapse:collapse">${rows
        .map(([k2, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#666">${esc(k2)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`)
        .join("")}</table><p style="margin-top:16px;color:#666">CV attached. Keep applications no longer than the privacy policy allows.</p></div>`,
      text: [`Job application ${ref}`, ...rows.map(([k2, v]) => `${k2}: ${v}`), "CV attached."].join("\n"),
      attachments: [{ filename, content: Buffer.from(bytes) }],
    });
    if (error) console.error("application email failed", ref, error.name);
    else delivered = true;
  } else {
    if (!stored) console.warn("application not delivered: no store or RESEND_API_KEY", ref);
  }

  await track("application_submitted", { locale: a.locale, delivered }).catch(() => {});
  return NextResponse.json({ ok: true, ref, delivered });
}
