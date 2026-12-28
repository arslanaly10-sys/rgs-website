import Anthropic from "@anthropic-ai/sdk";
import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { z } from "zod";
import { RFQ_PATH } from "@/lib/rfq-files";
import { clientIp, limited } from "@/lib/rate-limit";
import { makeItem } from "@/lib/calc/items";
import { headline, SCOPE_FIELDS } from "@/lib/agent/summary";
import { AGENT_MODEL } from "@/lib/agent/run";

export const runtime = "nodejs";
export const maxDuration = 60;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 20 * 1024 * 1024;
const MAX_INLINE = 4 * 1024 * 1024; // keeps the request under the hosting body limit

const Body = z.object({
  pathname: z.string().max(300).optional(),
  data: z.string().max(Math.ceil((MAX_INLINE * 4) / 3) + 8).optional(),
  type: z.string().max(80).optional(),
  name: z.string().max(200).optional(),
  /** Text pulled out of a CAD (DXF) file in the browser: notes, labels and dimensions. */
  text: z.string().max(12000).optional(),
  locale: z.enum(["en", "ar"]).optional(),
});

const Out = z.object({
  found: z.boolean(),
  summary: z.string().max(600).optional(),
  items: z.array(z.object({ service: z.enum(["scaffold", "insulate", "waterproof", "heat", "fire"]), values: z.record(z.string(), z.unknown()), evidence: z.string().max(300).optional() })).max(8).optional(),
  questions: z.array(z.string().max(200)).max(4).optional(),
});

const prompt = (lang: string) => `You help an RGS estimator (scaffolding, industrial insulation, waterproofing, roof heat-proofing and fireproofing). Read the attached drawing, site photo, tender document or CAD extract and pull out the work RGS could quote, as Site Calculator items.

${SCOPE_FIELDS}

Rules:
- Use only sizes the file clearly shows or states. Convert mm to m. Never guess a number: leave the key out and ask about it in questions.
- A tank's diameter goes in insulate.diameter, waterproof.length/width or scaffold.length (structure tank).
- Add the access scaffold item when the work is above 2.5 m and the file shows the height.
- One item per distinct piece of work (for example, two tanks of different sizes are two items). At most 8.
- summary: one or two sentences on what the file shows, in ${lang}. questions: up to 3 short questions in ${lang} for what is missing.
- found is false when the file shows no structure or work RGS could scope.

Return one JSON object and nothing else:
{"found": boolean, "summary": string, "items": [{"service": "...", "values": {...}, "evidence": "where in the file"}], "questions": [string]}`;

/** Reads one drawing, photo, tender PDF or CAD extract and suggests calculator items for every service. */
export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ ok: false, error: "disabled" }, { status: 503 });
  if (limited(`scope-read:${clientIp(req)}`, 6, 10 * 60_000)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  const b = parsed.data;
  const lang = b.locale === "ar" ? "Arabic" : "English";

  let bytes: Buffer | null = null;
  let type = (b.type || "").toLowerCase();
  if (b.pathname) {
    if (!process.env.BLOB_READ_WRITE_TOKEN || !RFQ_PATH.test(b.pathname) || b.pathname.includes("/boq-")) return NextResponse.json({ ok: false, error: "bad_path" }, { status: 400 });
    const blob = await get(b.pathname, { access: "private" }).catch(() => null);
    if (!blob || blob.statusCode !== 200) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
    type = (blob.blob.contentType || "").toLowerCase();
    bytes = Buffer.from(await new Response(blob.stream).arrayBuffer());
  } else if (b.data) {
    bytes = Buffer.from(b.data, "base64");
    if (bytes.length > MAX_INLINE) return NextResponse.json({ ok: false, error: "too_big" }, { status: 413 });
  }

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (bytes && (IMAGE_TYPES as readonly string[]).includes(type) && bytes.length <= MAX_IMAGE) {
    content.push({ type: "image", source: { type: "base64", media_type: type as (typeof IMAGE_TYPES)[number], data: bytes.toString("base64") } });
  } else if (bytes && type === "application/pdf" && bytes.length <= MAX_PDF) {
    content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: bytes.toString("base64") } });
  }
  if (b.text) content.push({ type: "text", text: `Text and dimensions extracted from the CAD file${b.name ? ` "${b.name.slice(0, 100)}"` : ""}:\n${b.text}` });
  if (!content.length) return NextResponse.json({ ok: true, found: false });
  content.push({ type: "text", text: prompt(lang) });

  try {
    const client = new Anthropic();
    const msg = await client.beta.messages.create(
      {
        model: AGENT_MODEL,
        max_tokens: 6000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "medium" },
        messages: [{ role: "user", content }],
      },
      { signal: AbortSignal.timeout(55_000) },
    );
    if (msg.stop_reason === "refusal") return NextResponse.json({ ok: true, found: false });
    const text = msg.content.map((x) => (x.type === "text" ? x.text : "")).join("");
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const out = Out.safeParse(JSON.parse(json || "{}"));
    if (!out.success || !out.data.found || !out.data.items?.length) return NextResponse.json({ ok: true, found: false, summary: out.success ? out.data.summary : undefined });
    const items = out.data.items.map((x) => makeItem(x.service, x.values));
    return NextResponse.json({ ok: true, found: true, summary: out.data.summary ?? "", questions: out.data.questions ?? [], items, headlines: items.map(headline) });
  } catch (e) {
    console.error("scope-read failed", e instanceof Anthropic.APIError ? e.status : (e as Error).name);
    return NextResponse.json({ ok: true, found: false });
  }
}
