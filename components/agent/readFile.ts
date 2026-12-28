"use client";

import { dxfText, dxfToPng, parseDxf } from "@/lib/agent/dxf";
import { parseJob } from "@/lib/agent/parse";
import type { Item } from "@/lib/calc/items";

export type ReadResult =
  | { kind: "items"; items: Item[]; summary: string; questions: string[] }
  | { kind: "none"; summary?: string }
  | { kind: "msg"; text: "dwg" | "tooBig" | "demoRead" | "error" };

const MAX_INLINE = 4 * 1024 * 1024;

const toB64 = async (b: Blob) => {
  const buf = new Uint8Array(await b.arrayBuffer());
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
};

/** Photos are shrunk to 1600 px JPEG first, so they stay small and quick to send. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej()), "image/jpeg", 0.85));
  } catch {
    return file;
  }
}

/** DXF numbers without a unit are in the drawing's units: label them so the reader converts mm to m. */
function withUnits(text: string, units: string) {
  const u = units === "unknown" ? "mm" : units;
  if (u !== "mm" && u !== "cm") return text;
  return text.replace(/(?<![\w.-])(\d{3,}(?:\.\d+)?)(?![\d.])(?!\s*(?:mm|cm|m\b|°|%|t\b|min|c\b|deg))/gi, `$1 ${u}`);
}

export async function readFile(file: File, locale: "en" | "ar", ai: boolean): Promise<ReadResult> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".dwg")) return { kind: "msg", text: "dwg" };
  try {
    if (name.endsWith(".dxf")) {
      if (file.size > 30 * 1024 * 1024) return { kind: "msg", text: "tooBig" };
      const d = parseDxf(await file.text());
      const text = dxfText(d);
      if (!ai) {
        const p = parseJob(withUnits(text, d.units));
        return p.items.length ? { kind: "items", items: p.items, summary: "", questions: [] } : { kind: "none" };
      }
      const png = await dxfToPng(d);
      return send({ data: png ? await toB64(png) : undefined, type: "image/png", text, name: file.name, locale });
    }
    if (!ai) return { kind: "msg", text: "demoRead" };
    if (file.type.startsWith("image/")) {
      const img = await shrink(file);
      if (img.size > MAX_INLINE) return { kind: "msg", text: "tooBig" };
      return send({ data: await toB64(img), type: img.type || "image/jpeg", name: file.name, locale });
    }
    if (file.type === "application/pdf" || name.endsWith(".pdf")) {
      if (file.size > MAX_INLINE) return { kind: "msg", text: "tooBig" };
      return send({ data: await toB64(file), type: "application/pdf", name: file.name, locale });
    }
    return { kind: "none" };
  } catch {
    return { kind: "msg", text: "error" };
  }
}

async function send(body: Record<string, unknown>): Promise<ReadResult> {
  const r = await fetch("/api/scope-read", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 413) return { kind: "msg", text: "tooBig" };
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return { kind: "msg", text: "error" };
  if (!d.found || !Array.isArray(d.items) || !d.items.length) return { kind: "none", summary: d.summary };
  return { kind: "items", items: d.items as Item[], summary: d.summary ?? "", questions: d.questions ?? [] };
}
