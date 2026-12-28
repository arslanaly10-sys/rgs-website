import { get } from "@vercel/blob";
import { verifyPath } from "@/lib/rfq-files";

export const runtime = "nodejs";

/** Streams a private RFQ attachment to whoever holds the signed link from the lead email. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const p = u.searchParams.get("p") ?? "";
  const s = u.searchParams.get("s") ?? "";
  const e = Number(u.searchParams.get("e"));
  if (!verifyPath(p, s, e)) return new Response("Not found", { status: 404 });
  const r = await get(p, { access: "private" }).catch(() => null);
  if (!r || r.statusCode !== 200) return new Response("Not found", { status: 404 });
  const name = p.split("/").pop() ?? "file";
  return new Response(r.stream, {
    headers: {
      "content-type": r.blob.contentType || "application/octet-stream",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
    },
  });
}
