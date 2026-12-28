import { clientIp, limited } from "@/lib/rate-limit";
import { saveStat } from "@/lib/stats";

export const runtime = "nodejs";

/** Receives the anonymous usage counts the calculator and agent send (see lib/track.ts stat()). */
export async function POST(req: Request) {
  if (limited(`stats:${clientIp(req)}`, 80, 10 * 60_000)) return new Response(null, { status: 429 });
  const text = await req.text().catch(() => "");
  if (text.length > 600) return new Response(null, { status: 413 });
  let body: Record<string, unknown> = {};
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  await saveStat(body).catch(() => false);
  return new Response(null, { status: 204 });
}
