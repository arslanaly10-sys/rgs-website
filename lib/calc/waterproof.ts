/**
 * Waterproofing engine: roofs and terraces, basements and foundations, wet areas, water tanks.
 *
 * Coverage rates, roll sizes, overlaps and crew outputs are general industry figures, not RGS's
 * own and not a specification. Results are labelled indicative and an RGS engineer confirms the
 * system, product and scope before anything is quoted.
 */

export type WpArea = "roof" | "basement" | "wet" | "tank";
export type WpSystem = "bitumen" | "pu" | "pvc" | "crystalline" | "hdpe" | "cementitious" | "liquid" | "epoxy";

export type WpInput = {
  area: WpArea;
  system: WpSystem;
  length: number; // m
  width: number; // m
  depth: number; // m: basement wall height below ground, tank depth, wet-area upturn
  rooms: number; // wet areas: how many rooms of this size
  penetrations: number; // drains, pipes and outlets that need detailing
  parapet: boolean; // roofs: turn the membrane up the parapet
  upturn: number; // m, roof upturn height
  height: number; // m, roof height above ground (access)
  site: "build" | "live" | "offshore";
};

export const WP_SYSTEMS: Record<WpArea, WpSystem[]> = {
  roof: ["bitumen", "pu", "pvc"],
  basement: ["bitumen", "crystalline", "hdpe"],
  wet: ["cementitious", "liquid"],
  tank: ["cementitious", "epoxy"],
};

export const WP_DEFAULT: WpInput = { area: "roof", system: "bitumen", length: 30, width: 20, depth: 3, rooms: 6, penetrations: 6, parapet: true, upturn: 0.3, height: 9, site: "build" };

/** Sizes that suit each area when the client switches. */
export const WP_PRESET: Record<WpArea, Partial<WpInput>> = {
  roof: { length: 30, width: 20, penetrations: 6, system: "bitumen" },
  basement: { length: 40, width: 25, depth: 3.5, penetrations: 8, system: "bitumen" },
  wet: { length: 3, width: 2.5, depth: 0.3, rooms: 6, penetrations: 2, system: "cementitious" },
  tank: { length: 6, width: 4, depth: 3, penetrations: 3, system: "cementitious" },
};

export const WP = {
  verified: false,
  roll: { bitumen: 10, pvc: 40, hdpe: 36 } as Partial<Record<WpSystem, number>>, // m² per roll (1×10, 2×20, 1.2×30)
  overlap: { bitumen: 1.15, pvc: 1.1, hdpe: 1.1 } as Partial<Record<WpSystem, number>>,
  layers: { roof: 2, basement: 1 } as Partial<Record<WpArea, number>>, // bitumen: base + cap on roofs
  primer: { bitumen: 0.3, pu: 0.15, cementitious: 0, liquid: 0.15, crystalline: 0, epoxy: 0.15, pvc: 0, hdpe: 0 } as Record<WpSystem, number>, // L/m²
  /** kg/m² for the full liquid or slurry system (all coats). */
  kg: { pu: [1.5, 2.0], crystalline: [1.0, 1.5], cementitious: [2.0, 3.0], liquid: [1.2, 1.6], epoxy: [0.4, 0.6] } as Partial<Record<WpSystem, [number, number]>>,
  bag: { pu: 25, crystalline: 25, cementitious: 25, liquid: 20, epoxy: 10 } as Partial<Record<WpSystem, number>>, // kg per pack
  out: { bitumen: [60, 90], pu: [80, 120], pvc: [100, 150], crystalline: [80, 120], hdpe: [120, 180], cementitious: [40, 60], liquid: [50, 80], epoxy: [40, 60] } as Record<WpSystem, [number, number]>, // m²/crew-day
  detailM: 1.5, // m of detail strip per penetration
  siteFactor: { build: 1, live: 0.8, offshore: 0.6 },
  scaffoldOver: 3,
};

export const WP_LIMITS: Partial<Record<keyof WpInput, [number, number]>> = {
  length: [1, 1000],
  width: [1, 1000],
  depth: [0.1, 20],
  rooms: [1, 500],
  penetrations: [0, 1000],
  upturn: [0.1, 1.5],
  height: [0, 150],
};

export const WP_FIELDS: Record<WpArea, (keyof WpInput)[]> = {
  roof: ["length", "width", "penetrations"],
  basement: ["length", "width", "depth", "penetrations"],
  wet: ["length", "width", "depth", "rooms", "penetrations"],
  tank: ["length", "width", "depth", "penetrations"],
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export function wpClean(i: WpInput): WpInput {
  const o = { ...i };
  for (const [k, [lo, hi]] of Object.entries(WP_LIMITS) as [keyof WpInput, [number, number]][]) (o as Record<string, unknown>)[k] = clamp(Number(o[k]), lo, hi);
  o.rooms = Math.round(o.rooms);
  o.penetrations = Math.round(o.penetrations);
  if (!WP_SYSTEMS[o.area].includes(o.system)) o.system = WP_SYSTEMS[o.area][0];
  return o;
}

export type WpResult = {
  input: WpInput;
  flat: number; // m² horizontal
  vertical: number; // m² walls / upturns
  area: number; // m² treated
  rolls: number;
  layers: number;
  kg: [number, number];
  packs: [number, number];
  primer: number; // L
  details: number; // m of reinforcement / detail strip (corners, penetrations)
  protection: number; // m² protection board or screed
  crewDays: [number, number];
  scaffold: boolean;
  test: "flood" | "fill" | null;
  checks: ("substrate" | "falls" | "details" | "flood" | "protection" | "groundwater" | "potable" | "cure" | "tiles" | "edge" | "permits" | "hot")[];
};

export function waterproof(raw: WpInput): WpResult {
  const i = wpClean(raw);
  const plan = i.length * i.width;
  const perim = 2 * (i.length + i.width);
  let flat = plan, vertical = 0;
  if (i.area === "roof") vertical = i.parapet ? perim * i.upturn : 0;
  else if (i.area === "basement") vertical = perim * i.depth;
  else if (i.area === "wet") {
    flat = plan * i.rooms;
    vertical = perim * i.depth * i.rooms;
  } else vertical = perim * i.depth;
  const area = flat + vertical;
  const s = i.system;
  const layers = s === "bitumen" ? (WP.layers[i.area] ?? 1) : 1;
  const roll = WP.roll[s];
  const rolls = roll ? Math.ceil((area * (WP.overlap[s] ?? 1.1) * layers) / roll) : 0;
  const k = WP.kg[s];
  const kg: [number, number] = k ? [area * k[0], area * k[1]] : [0, 0];
  const bag = WP.bag[s] ?? 25;
  const packs: [number, number] = k ? [Math.ceil(kg[0] / bag), Math.ceil(kg[1] / bag)] : [0, 0];
  const corners = i.area === "wet" ? perim * i.rooms + 4 * i.depth * i.rooms : i.area === "tank" ? perim + 4 * i.depth : perim;
  const details = corners + i.penetrations * WP.detailM;
  const protection = i.area === "basement" && s !== "crystalline" ? vertical : i.area === "roof" && s !== "pvc" ? flat : 0;
  const [lo, hi] = WP.out[s];
  const f = WP.siteFactor[i.site];
  const detailDays = i.penetrations * 0.05;
  const crewDays: [number, number] = [Math.max(0.5, (area / hi) * layers / f + detailDays), Math.max(0.5, (area / lo) * layers / f + detailDays)];
  const checks: WpResult["checks"] = ["substrate", "details"];
  if (i.area === "roof") checks.push("falls", "flood", "protection", "edge");
  if (i.area === "basement") checks.push("groundwater", "protection");
  if (i.area === "wet") checks.push("falls", "flood", "tiles");
  if (i.area === "tank") checks.push("potable", "cure");
  if (s === "bitumen") checks.push("hot");
  if (i.site === "live") checks.push("permits");
  return {
    input: i,
    flat,
    vertical,
    area,
    rolls,
    layers,
    kg,
    packs,
    primer: area * WP.primer[s],
    details,
    protection,
    crewDays,
    scaffold: i.area === "roof" && i.height > WP.scaffoldOver,
    test: i.area === "roof" || i.area === "wet" ? "flood" : i.area === "tank" ? "fill" : null,
    checks,
  };
}
