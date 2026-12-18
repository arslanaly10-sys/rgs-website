import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { clientIp, limited } from "@/lib/rate-limit";
import { RFQ_PATH } from "@/lib/rfq-files";

export const runtime = "nodejs";

const TYPES = [
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

/** Tells the form whether uploads are switched on (a Blob store is connected). */
export function GET() {
  return NextResponse.json({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}

/** Signs a browser upload of one RFQ attachment into the private store. */
export async function POST(req: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "uploads_disabled" }, { status: 503 });
  if (limited(`rfq-upload:${clientIp(req)}`, 20, 10 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  try {
    const res = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!RFQ_PATH.test(pathname) || !["boq", "drawing", "photo"].includes(clientPayload ?? "")) throw new Error("bad_path");
        return {
          allowedContentTypes: TYPES,
          maximumSizeInBytes: 25 * 1024 * 1024,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60_000,
        };
      },
    });
    return NextResponse.json(res);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
