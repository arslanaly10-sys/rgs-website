/* One request can hold scaffolding, insulation and heat-proofing items together. This file
   packs them into a short share link and turns each into plain text for WhatsApp and the lead. */
import { decode as decodeScaffold, DEFAULT_INPUT, clean, type ScaffoldInput } from "./scaffold";
import { INS_DEFAULT, insClean, type InsInput } from "./insulation";
import { ROOF_DEFAULT, roofClean, type RoofInput } from "./roof";

export type Item = { s: "scaffold"; v: ScaffoldInput } | { s: "insulate"; v: InsInput } | { s: "heat"; v: RoofInput };

const DEF = { scaffold: DEFAULT_INPUT, insulate: INS_DEFAULT, heat: ROOF_DEFAULT } as const;
const KEYS = { scaffold: Object.keys(DEFAULT_INPUT), insulate: Object.keys(INS_DEFAULT), heat: Object.keys(ROOF_DEFAULT) } as Record<Item["s"], string[]>;
const ENUMS: Record<string, string[]> = {
  kind: ["pipe", "tank", "duct", "equipment"],
  material: ["rockwool", "calsil", "pir", "cellglass"],
  cladding: ["aluminium", "stainless", "galvanised"],
  system: ["boards", "foam", "coating", "ringlock", "cuplock", "tube"],
  board: ["xps", "eps", "pir"],
  site: ["build", "live", "offshore"],
};

const b64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

export function encodeItems(items: Item[]): string {
  return "2" + b64(JSON.stringify(items.slice(0, 20).map((it) => [it.s, KEYS[it.s].map((k) => (it.v as Record<string, unknown>)[k])])));
}

function fix<T extends object>(def: T, keys: string[], row: unknown[]): T {
  const o: Record<string, unknown> = { ...(def as Record<string, unknown>) };
  keys.forEach((k, n) => {
    const v = row[n];
    const d = (def as Record<string, unknown>)[k];
    if (typeof d === "number" && typeof v === "number" && Number.isFinite(v)) o[k] = v;
    else if (typeof d === "boolean" && typeof v === "boolean") o[k] = v;
    else if (typeof d === "string" && typeof v === "string" && (!ENUMS[k] || ENUMS[k].includes(v))) o[k] = v;
  });
  return o as T;
}

export function decodeItems(s: string): Item[] | null {
  if (!s) return null;
  if (s[0] !== "2") {
    const old = decodeScaffold(s); // links made before the request list held other services
    return old ? old.map((v) => ({ s: "scaffold", v })) : null;
  }
  try {
    const rows = JSON.parse(unb64(s.slice(1))) as [Item["s"], unknown[]][];
    if (!Array.isArray(rows) || rows.length > 20) return null;
    const out: Item[] = [];
    for (const [svc, row] of rows) {
      if (!Array.isArray(row)) continue;
      if (svc === "scaffold") {
        const one = decodeScaffold(encodeScaffoldRow(row));
        if (one?.[0]) out.push({ s: "scaffold", v: clean(one[0]) });
      } else if (svc === "insulate") out.push({ s: "insulate", v: insClean(fix(DEF.insulate, KEYS.insulate, row)) });
      else if (svc === "heat") out.push({ s: "heat", v: roofClean(fix(DEF.heat, KEYS.heat, row)) });
    }
    return out;
  } catch {
    return null;
  }
}

/* The scaffold decoder already validates its own fields; feed it one row in its own format. */
function encodeScaffoldRow(row: unknown[]) {
  return b64(JSON.stringify([row]));
}
