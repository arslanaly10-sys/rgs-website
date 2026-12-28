/* One request can hold scaffolding, insulation and heat-proofing items together. This file
   packs them into a short share link and turns each into plain text for WhatsApp and the lead. */
import { decode as decodeScaffold, DEFAULT_INPUT, clean, type ScaffoldInput } from "./scaffold";
import { INS_DEFAULT, insClean, type InsInput } from "./insulation";
import { ROOF_DEFAULT, roofClean, type RoofInput } from "./roof";
import { WP_DEFAULT, wpClean, type WpInput } from "./waterproof";
import { FIRE_DEFAULT, fireClean, type FireInput } from "./fire";

export type Item = { s: "scaffold"; v: ScaffoldInput } | { s: "insulate"; v: InsInput } | { s: "heat"; v: RoofInput } | { s: "waterproof"; v: WpInput } | { s: "fire"; v: FireInput };

export const DEF = { scaffold: DEFAULT_INPUT, insulate: INS_DEFAULT, heat: ROOF_DEFAULT, waterproof: WP_DEFAULT, fire: FIRE_DEFAULT } as const;
export const KEYS = { scaffold: Object.keys(DEFAULT_INPUT), insulate: Object.keys(INS_DEFAULT), heat: Object.keys(ROOF_DEFAULT), waterproof: Object.keys(WP_DEFAULT), fire: Object.keys(FIRE_DEFAULT) } as Record<Item["s"], string[]>;
export const ENUMS: Record<string, string[]> = {
  kind: ["pipe", "tank", "duct", "equipment"],
  material: ["rockwool", "calsil", "pir", "cellglass"],
  cladding: ["aluminium", "stainless", "galvanised"],
  system: ["boards", "foam", "coating", "ringlock", "cuplock", "tube", "bitumen", "pu", "pvc", "crystalline", "hdpe", "cementitious", "liquid", "epoxy", "intumescent"],
  area: ["roof", "basement", "wet", "tank"],
  measure: ["tonnes", "area"],
  sections: ["heavy", "medium", "light"],
  exposure: ["internal", "external"],
  members: ["beams", "columns", "mixed"],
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
      else if (svc === "waterproof") out.push({ s: "waterproof", v: wpClean(fix(DEF.waterproof, KEYS.waterproof, row)) });
      else if (svc === "fire") out.push({ s: "fire", v: fireClean(fix(DEF.fire, KEYS.fire, row)) });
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

/**
 * Builds a valid item from loose values (from the AI agent, the text parser or a drawing):
 * unknown keys and wrong types are dropped, then the engine's own clean() clamps the sizes.
 */
export function makeItem(s: Item["s"], values: Record<string, unknown>, base?: Item["v"]): Item {
  const def = (base ?? DEF[s]) as Record<string, unknown>;
  const row = KEYS[s].map((k) => {
    const v = values[k];
    if (typeof def[k] === "number" && typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
    return v === undefined ? def[k] : v;
  });
  if (s === "scaffold") {
    const o = fix(def, KEYS.scaffold, row) as unknown as ScaffoldInput;
    if (!["ringlock", "cuplock", "tube"].includes(o.system)) o.system = (def.system as ScaffoldInput["system"]) ?? "ringlock";
    const structures = ["facade", "tank", "rack", "birdcage", "tower", "cantilever", "stair", "loading"];
    if (!structures.includes(o.structure)) o.structure = "facade";
    if (!["light", "medium", "heavy"].includes(o.duty)) o.duty = "medium";
    return { s, v: clean(o) };
  }
  if (s === "insulate") return { s, v: insClean(fix(def as InsInput, KEYS.insulate, row)) };
  if (s === "heat") return { s, v: roofClean(fix(def as RoofInput, KEYS.heat, row)) };
  if (s === "waterproof") return { s, v: wpClean(fix(def as WpInput, KEYS.waterproof, row)) };
  const f = fix(def as FireInput, KEYS.fire, row);
  if (![30, 60, 90, 120].includes(f.rating)) f.rating = 60;
  return { s, v: fireClean(f) };
}

/** A rough size band for the anonymous usage dashboard: small, medium or large. */
export function sizeOf(it: Item): "s" | "m" | "l" {
  const band = (x: number, a: number, b: number) => (x < a ? "s" : x < b ? "m" : "l");
  switch (it.s) {
    case "scaffold":
      return band(it.v.height, 10, 30);
    case "insulate":
      return it.v.kind === "tank" ? band(it.v.diameter, 10, 30) : band(it.v.kind === "equipment" ? 0 : it.v.length, 50, 300);
    case "waterproof":
      return band(it.v.length * it.v.width, 300, 2000);
    case "heat":
      return band(it.v.length * it.v.width, 300, 2000);
    case "fire":
      return it.v.measure === "tonnes" ? band(it.v.tonnes, 50, 300) : band(it.v.area, 500, 3000);
  }
}
