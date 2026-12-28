import "server-only";
import { randomBytes } from "node:crypto";
import { get, list, put } from "@vercel/blob";

/**
 * The website's record store: every enquiry and application is saved as a private JSON
 * file in the connected Blob store, so nothing is lost when email is not configured.
 * One file per record keeps writes simple; the team inbox reads the latest ones back.
 * Kept behind this small interface so it can move to a Postgres database later.
 */

export const STATUSES = ["received", "reviewing", "quoted", "won", "closed"] as const;
export type Status = (typeof STATUSES)[number];

export type StoredRecord = {
  ref: string;
  kind: "lead" | "application";
  receivedAt: string;
  status: Status;
  history: { at: string; status: Status; note?: string }[];
  /** Last four digits of the phone, so a client can look up their own reference. */
  phone4: string;
  summary: string;
  data: Record<string, unknown>;
  /** The estimator copilot's draft reply. The team edits and sends it themselves. */
  draft?: { at: string; text: string; ai: boolean };
};

export const storeEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** RGS-YYMMDD-XXXXXX: six unambiguous characters, about a billion per day. */
export function makeRef(prefix = "RGS") {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const b = randomBytes(6);
  const tail = Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join("");
  return `${prefix}-${ymd}-${tail}`;
}

export const REF_RE = /^RGS-(HR-)?\d{6}-[A-Z0-9]{4,6}$/;
const pathFor = (ref: string) => `records/${ref}.json`;

export async function saveRecord(r: Omit<StoredRecord, "status" | "history" | "receivedAt">): Promise<boolean> {
  if (!storeEnabled()) return false;
  const now = new Date().toISOString();
  const rec: StoredRecord = { ...r, receivedAt: now, status: "received", history: [{ at: now, status: "received" }] };
  try {
    await put(pathFor(r.ref), JSON.stringify(rec), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false });
    return true;
  } catch (e) {
    console.error("record save failed", r.ref, (e as Error).name);
    return false;
  }
}

export async function readRecord(ref: string): Promise<StoredRecord | null> {
  if (!storeEnabled() || !REF_RE.test(ref)) return null;
  const res = await get(pathFor(ref), { access: "private", useCache: false }).catch(() => null);
  if (!res || res.statusCode !== 200) return null;
  try {
    return JSON.parse(await new Response(res.stream).text()) as StoredRecord;
  } catch {
    return null;
  }
}

export async function setStatus(ref: string, status: Status, note?: string): Promise<StoredRecord | null> {
  const rec = await readRecord(ref);
  if (!rec) return null;
  rec.status = status;
  rec.history.push({ at: new Date().toISOString(), status, ...(note ? { note: note.slice(0, 300) } : {}) });
  await put(pathFor(ref), JSON.stringify(rec), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  return rec;
}

export async function saveDraft(ref: string, draft: StoredRecord["draft"]): Promise<StoredRecord | null> {
  const rec = await readRecord(ref);
  if (!rec) return null;
  rec.draft = draft;
  await put(pathFor(ref), JSON.stringify(rec), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  return rec;
}

/** Newest records first. Reads at most `limit` files. */
export async function recentRecords(limit = 60): Promise<StoredRecord[]> {
  if (!storeEnabled()) return [];
  const blobs: { pathname: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "records/", limit: 1000, cursor });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor && blobs.length < 5000);
  // Refs carry the date, so sorting by name and upload time gives newest first.
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
  const refs = blobs.slice(0, limit).map((b) => b.pathname.replace(/^records\//, "").replace(/\.json$/, ""));
  const recs = await Promise.all(refs.map((r) => readRecord(r)));
  return recs.filter((r): r is StoredRecord => !!r).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}

/** Saves a private file (a CV) next to the records. Returns its pathname. */
export async function saveFile(pathname: string, bytes: Uint8Array, contentType: string) {
  if (!storeEnabled()) return null;
  try {
    const b = await put(pathname, Buffer.from(bytes), { access: "private", contentType, addRandomSuffix: true });
    return b.pathname;
  } catch (e) {
    console.error("file save failed", (e as Error).name);
    return null;
  }
}
