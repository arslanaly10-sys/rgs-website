import "server-only";
import { randomBytes } from "node:crypto";
import { list, put } from "@vercel/blob";
import { storeEnabled } from "./store";

/*
 * Anonymous usage counts for the team dashboard. Each event is one tiny private blob whose
 * name carries the labels (stats/YYYY-MM-DD/event~service~source~locale~kind~size~id), so
 * counting is a listing, with no read of any file and no personal data stored.
 */

export const EVENTS = ["calc_open", "calc_start", "item_added", "request_sent", "agent_message", "agent_scope", "agent_voice", "agent_upload", "scene_open"] as const;
export type StatEvent = (typeof EVENTS)[number];
export type Stat = { day: string; e: string; svc: string; src: string; loc: string; kind: string; size: string };

const clean = (v: unknown) => String(v ?? "").toLowerCase().replace(/[^a-z0-9+-]/g, "").slice(0, 24) || "-";

export async function saveStat(raw: Record<string, unknown>) {
  if (!storeEnabled()) return false;
  const e = clean(raw.e);
  if (!(EVENTS as readonly string[]).includes(e)) return false;
  const day = new Date().toISOString().slice(0, 10);
  const name = [e, clean(raw.svc), clean(raw.src), clean(raw.loc), clean(raw.kind), clean(raw.size), randomBytes(4).toString("hex")].join("~");
  await put(`stats/${day}/${name}`, "1", { access: "private", contentType: "text/plain", addRandomSuffix: false });
  return true;
}

/** Every event of the last `days` days, newest day first. Lists at most 20,000. */
export async function readStats(days = 30): Promise<Stat[]> {
  if (!storeEnabled()) return [];
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const out: Stat[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "stats/", limit: 1000, cursor });
    for (const b of page.blobs) {
      const [, day, name] = b.pathname.split("/");
      if (!day || day < since || !name) continue;
      const [e, svc, src, loc, kind, size] = name.split("~");
      out.push({ day, e, svc, src, loc, kind, size });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor && out.length < 20_000);
  return out;
}
