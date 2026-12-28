/**
 * Heat-proofing calculator engine: roof thermal insulation (boards or sprayed foam) and
 * heat-reflective coatings.
 *
 * Coverage rates, densities and crew outputs are general industry figures, and the U-value uses
 * typical published conductivities. None of it is RGS's own data or a compliance check; results
 * are labelled indicative and an RGS engineer confirms every scope.
 */

export type RoofSystem = "boards" | "foam" | "coating";
export type BoardType = "xps" | "eps" | "pir";

export type RoofInput = {
  system: RoofSystem;
  board: BoardType;
  length: number; // m
  width: number; // m
  parapet: boolean; // insulate / coat the upturns round the edge
  upturn: number; // m, upturn height
  thickness: number; // mm (boards / foam)
  coats: number; // coating coats
  height: number; // m, roof height above ground
  site: "build" | "live" | "offshore";
};

export const ROOF_DEFAULT: RoofInput = {
  system: "boards",
  board: "xps",
  length: 40,
  width: 25,
  parapet: true,
  upturn: 0.3,
  thickness: 50,
  coats: 2,
  height: 12,
  site: "build",
};

export const ROOF = {
  verified: false,
  lambda: { xps: 0.034, eps: 0.038, pir: 0.024, foam: 0.024 } as Record<BoardType | "foam", number>, // W/m·K, typical
  rsi: 0.25, // m²K/W: slab, films and surface resistances together, typical
  board: 0.72, // m² per board (1.2 × 0.6 m)
  waste: 1.05,
  geotextile: 1.1, // overlaps
  gravel: 0.05, // m of ballast on an inverted roof
  gravelT: 1.6, // t/m³
  foamDensity: 45, // kg/m³
  topcoat: [1.0, 1.4] as [number, number], // L/m² UV top coat over sprayed foam (two coats)
  coatPerCoat: [0.4, 0.55] as [number, number], // L/m² per coat, reflective elastomeric
  primer: 0.15, // L/m²
  out: { boards: [120, 180], foam: [200, 300], coating: [250, 400] } as Record<RoofSystem, [number, number]>, // m² per crew-day
  thicknesses: { boards: [30, 40, 50, 75, 100], foam: [25, 40, 50, 75] } as Record<"boards" | "foam", number[]>,
  siteFactor: { build: 1, live: 0.8, offshore: 0.6 },
  scaffoldOver: 3,
};

export const ROOF_LIMITS: Partial<Record<keyof RoofInput, [number, number]>> = {
  length: [2, 1000],
  width: [2, 1000],
  upturn: [0.1, 1.5],
  thickness: [20, 150],
  coats: [1, 4],
  height: [2, 150],
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export function roofClean(i: RoofInput): RoofInput {
  const o = { ...i };
  for (const [k, [lo, hi]] of Object.entries(ROOF_LIMITS) as [keyof RoofInput, [number, number]][]) (o as Record<string, unknown>)[k] = clamp(Number(o[k]), lo, hi);
  o.coats = Math.round(o.coats);
  return o;
}

export type RoofResult = {
  input: RoofInput;
  roof: number; // m² flat roof
  upturns: number; // m²
  area: number; // m² treated
  boards: number;
  geotextile: number; // m²
  gravel: number; // t
  foamKg: number;
  topcoat: [number, number]; // L
  coating: [number, number]; // L
  primer: number; // L
  uValue: number | null; // W/m²K
  crewDays: [number, number];
  scaffold: boolean;
  checks: ("falls" | "waterproofing" | "loading" | "edge" | "uv" | "weather" | "fire" | "permits")[];
};

export function roof(raw: RoofInput): RoofResult {
  const i = roofClean(raw);
  const flat = i.length * i.width;
  const upturns = i.parapet ? 2 * (i.length + i.width) * i.upturn : 0;
  const area = flat + upturns;
  const t = i.thickness / 1000;
  const r: RoofResult = {
    input: i,
    roof: flat,
    upturns,
    area,
    boards: 0,
    geotextile: 0,
    gravel: 0,
    foamKg: 0,
    topcoat: [0, 0],
    coating: [0, 0],
    primer: 0,
    uValue: null,
    crewDays: [0, 0],
    scaffold: i.height > ROOF.scaffoldOver,
    checks: [],
  };
  if (i.system === "boards") {
    r.boards = Math.ceil((flat * ROOF.waste) / ROOF.board); // boards go on the flat roof; upturns get a protection board
    r.geotextile = flat * ROOF.geotextile;
    r.gravel = i.board === "xps" ? flat * ROOF.gravel * ROOF.gravelT : 0;
    r.uValue = 1 / (t / ROOF.lambda[i.board] + ROOF.rsi);
    r.checks.push("waterproofing", "falls", "loading");
  } else if (i.system === "foam") {
    r.foamKg = area * t * ROOF.foamDensity * ROOF.waste;
    r.topcoat = [area * ROOF.topcoat[0], area * ROOF.topcoat[1]];
    r.uValue = 1 / (t / ROOF.lambda.foam + ROOF.rsi);
    r.checks.push("falls", "uv", "weather", "fire");
  } else {
    r.coating = [area * ROOF.coatPerCoat[0] * i.coats, area * ROOF.coatPerCoat[1] * i.coats];
    r.primer = area * ROOF.primer;
    r.checks.push("waterproofing", "weather");
  }
  if (i.site === "live") r.checks.push("permits");
  r.checks.push("edge");
  const [lo, hi] = ROOF.out[i.system];
  const f = ROOF.siteFactor[i.site];
  r.crewDays = [Math.max(0.5, area / hi / f), Math.max(0.5, area / lo / f)];
  return r;
}
