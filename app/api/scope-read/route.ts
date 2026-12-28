import Anthropic from "@anthropic-ai/sdk";
import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { z } from "zod";
import { RFQ_PATH } from "@/lib/rfq-files";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "claude-opus-5-5";
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 20 * 1024 * 1024;

const Out = z.object({
  found: z.boolean(),
  structure: z.enum(["facade", "tank", "rack", "birdcage"]).nullable().optional(),
  length: z.number().positive().max(2000).nullable().optional(),
  width: z.number().positive().max(500).nullable().optional(),
  height: z.number().positive().max(200).nullable().optional(),
  sides: z.number().int().min(1).max(4).nullable().optional(),
});

const PROMPT = `You help a scaffolding estimator. Read the attached drawing or site photo and extract only what it clearly shows.
Return one JSON object and nothing else:
{"found": boolean, "structure": "facade"|"tank"|"rack"|"birdcage"|null, "length": number|null, "width": number|null, "height": number|null, "sides": number|null}
- structure: facade (building elevation), tank (storage tank: put the DIAMETER in length), rack (pipe rack), birdcage (interior space needing a full deck).
- All sizes in metres. Convert from mm if the drawing uses mm. Height is the working height that needs access.
- width only for birdcage. sides only for a facade (how many building sides need scaffold, 1 to 4).
- Use null for anything not stated or measurable. Never guess a number that the drawing does not show.
- found is false when the file is not a drawing or photo of a structure, or shows no usable sizes.`;

/** Reads one uploaded drawing or photo with Claude and suggests the Instant Scope inputs. */
export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY || !process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ ok: false, error: "disabled" }, { status: 503 });
  if (limited(`scope-read:${clientIp(req)}`, 6, 10 * 60_000)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  let pathname = "";
  try {
    pathname = String(((await req.json()) as { pathname?: unknown }).pathname ?? "");
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  if (!RFQ_PATH.test(pathname) || pathname.includes("/boq-")) return NextResponse.json({ ok: false, error: "bad_path" }, { status: 400 });

  const blob = await get(pathname, { access: "private" }).catch(() => null);
  if (!blob || blob.statusCode !== 200) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const type = (blob.blob.contentType || "").toLowerCase();
  const bytes = Buffer.from(await new Response(blob.stream).arrayBuffer());

  let source: Anthropic.Beta.BetaContentBlockParam;
  if ((IMAGE_TYPES as readonly string[]).includes(type) && bytes.length <= MAX_IMAGE) {
    source = { type: "image", source: { type: "base64", media_type: type as (typeof IMAGE_TYPES)[number], data: bytes.toString("base64") } };
  } else if (type === "application/pdf" && bytes.length <= MAX_PDF) {
    source = { type: "document", source: { type: "base64", media_type: "application/pdf", data: bytes.toString("base64") } };
  } else {
    return NextResponse.json({ ok: true, found: false });
  }

  try {
    const client = new Anthropic();
    const msg = await client.beta.messages.create(
      {
        model: MODEL,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        messages: [{ role: "user", content: [source, { type: "text", text: PROMPT }] }],
      },
      { signal: AbortSignal.timeout(55_000) },
    );
    if (msg.stop_reason === "refusal") return NextResponse.json({ ok: true, found: false });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const parsed = Out.safeParse(JSON.parse(json || "{}"));
    if (!parsed.success || !parsed.data.found) return NextResponse.json({ ok: true, found: false });
    const d = parsed.data;
    const clean = Object.fromEntries(Object.entries(d).filter(([, v]) => v !== null && v !== undefined));
    if (!("length" in clean) && !("height" in clean)) return NextResponse.json({ ok: true, found: false });
    return NextResponse.json({ ok: true, ...clean, found: true });
  } catch (e) {
    console.error("scope-read failed", e instanceof Anthropic.APIError ? e.status : (e as Error).name);
    return NextResponse.json({ ok: true, found: false });
  }
}
