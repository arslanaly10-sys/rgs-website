/**
 * Passive fire protection engine for structural steel: cementitious spray or intumescent paint.
 *
 * Thicknesses depend on the exact section, its section factor, the limiting temperature and the
 * certified product, so the ranges here are broad rules of thumb only. They are not a fire
 * engineering design. Results are labelled indicative; the thickness schedule always comes from
 * the approved product's assessment and an RGS engineer confirms every scope before we quote.
 */

export type FireSystem = "cementitious" | "intumescent";
export type FireRating = 30 | 60 | 90 | 120;
export type Sections = "heavy" | "medium" | "light";
export type Measure = "tonnes" | "area";

export type FireInput = {
  system: FireSystem;
  rating: FireRating;
  measure: Measure;
  tonnes: number;
  area: number; // m² steel surface, if known
  sections: Sections;
  exposure: "internal" | "external";
  members: "beams" | "columns" | "mixed";
  height: number; // m, highest member above floor or ground
  site: "build" | "live" | "offshore";
};

export const FIRE_DEFAULT: FireInput = { system: "intumescent", rating: 60, measure: "tonnes", tonnes: 120, area: 2400, sections: "medium", exposure: "internal", members: "mixed", height: 8, site: "build" };

export const FIRE = {
  verified: false,
  /** Typical painted surface per tonne of steel, m²/t, by how heavy the sections are. */
  m2PerT: { heavy: 12, medium: 20, light: 30 } as Record<Sections, number>,
  /** Cementitious spray thickness, mm [lo, hi], by rating and section band. */
  cem: {
    30: { heavy: [10, 12], medium: [10, 15], light: [12, 18] },
    60: { heavy: [12, 16], medium: [15, 20], light: [18, 25] },
    90: { heavy: [18, 22], medium: [22, 28], light: [26, 34] },
    120: { heavy: [22, 28], medium: [28, 35], light: [32, 42] },
  } as Record<FireRating, Record<Sections, [number, number]>>,
  /** Intumescent dry film thickness, mm [lo, hi]. */
  int: {
    30: { heavy: [0.25, 0.4], medium: [0.35, 0.6], light: [0.5, 0.9] },
    60: { heavy: [0.6, 1.0], medium: [0.9, 1.6], light: [1.4, 2.4] },
    90: { heavy: [1.2, 2.0], medium: [1.8, 3.0], light: [2.6, 4.2] },
    120: { heavy: [2.0, 3.2], medium: [3.0, 4.6], light: [4.0, 6.0] },
  } as Record<FireRating, Record<Sections, [number, number]>>,
  density: 350, // kg/m³ applied, light-weight cementitious
  sprayLoss: 1.15,
  bag: 20, // kg
  volumeSolids: 0.7, // intumescent
  paintLoss: 1.3,
  perCoat: 0.6, // mm DFT per intumescent coat, typical
  primer: 0.15, // L/m²
  topcoat: 0.12, // L/m² sealer / top coat (external or decorative)
  out: { cementitious: [80, 120], intumescent: [120, 180] } as Record<FireSystem, [number, number]>, // m² per crew-day (per coat for intumescent)
  siteFactor: { build: 1, live: 0.8, offshore: 0.6 },
  scaffoldOver: 3,
};

export const FIRE_LIMITS: Partial<Record<keyof FireInput, [number, number]>> = { tonnes: [0.5, 20000], area: [5, 400000], height: [0, 120] };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export function fireClean(i: FireInput): FireInput {
  const o = { ...i };
  for (const [k, [lo, hi]] of Object.entries(FIRE_LIMITS) as [keyof FireInput, [number, number]][]) (o as Record<string, unknown>)[k] = clamp(Number(o[k]), lo, hi);
  if (![30, 60, 90, 120].includes(o.rating)) o.rating = 60;
  if (o.system === "cementitious" && o.rating === 30) o.rating = 60;
  return o;
}

export type FireResult = {
  input: FireInput;
  surface: number; // m²
  thickness: [number, number]; // mm (spray) or mm DFT (paint)
  coats: [number, number];
  kg: [number, number]; // cementitious
  bags: [number, number];
  litres: [number, number]; // intumescent
  primer: number;
  topcoat: number;
  crewDays: [number, number];
  scaffold: boolean;
  checks: ("schedule" | "product" | "prep" | "dft" | "weather" | "masking" | "damage" | "height" | "permits" | "authority")[];
};

export function fireproof(raw: FireInput): FireResult {
  const i = fireClean(raw);
  const surface = i.measure === "tonnes" ? i.tonnes * FIRE.m2PerT[i.sections] : i.area;
  const th = (i.system === "cementitious" ? FIRE.cem : FIRE.int)[i.rating][i.sections];
  const f = FIRE.siteFactor[i.site];
  let kg: [number, number] = [0, 0], bags: [number, number] = [0, 0], litres: [number, number] = [0, 0], coats: [number, number] = [1, 1], crew: [number, number];
  const [lo, hi] = FIRE.out[i.system];
  if (i.system === "cementitious") {
    kg = [surface * (th[0] / 1000) * FIRE.density * FIRE.sprayLoss, surface * (th[1] / 1000) * FIRE.density * FIRE.sprayLoss];
    bags = [Math.ceil(kg[0] / FIRE.bag), Math.ceil(kg[1] / FIRE.bag)];
    const passes = (t: number) => Math.max(1, Math.ceil(t / 15)); // spray in passes of up to ~15 mm
    coats = [passes(th[0]), passes(th[1])];
    crew = [(surface / hi) * (0.6 + 0.4 * coats[0]) / f, (surface / lo) * (0.6 + 0.4 * coats[1]) / f];
  } else {
    litres = [(surface * th[0]) / FIRE.volumeSolids * FIRE.paintLoss, (surface * th[1]) / FIRE.volumeSolids * FIRE.paintLoss];
    coats = [Math.max(1, Math.ceil(th[0] / FIRE.perCoat)), Math.max(1, Math.ceil(th[1] / FIRE.perCoat))];
    crew = [((surface / hi) * (coats[0] + 1)) / f, ((surface / lo) * (coats[1] + 1)) / f]; // + primer
  }
  const scaffold = i.height > FIRE.scaffoldOver;
  const checks: FireResult["checks"] = ["schedule", "product", "prep", "dft", "masking", "damage", "authority"];
  if (i.exposure === "external" || i.system === "cementitious") checks.splice(4, 0, "weather");
  if (scaffold) checks.push("height");
  if (i.site === "live") checks.push("permits");
  return {
    input: i,
    surface,
    thickness: th,
    coats,
    kg,
    bags,
    litres,
    primer: surface * FIRE.primer,
    topcoat: i.exposure === "external" || i.system === "intumescent" ? surface * FIRE.topcoat : 0,
    crewDays: [Math.max(0.5, crew[0]), Math.max(0.5, crew[1])],
    scaffold,
    checks,
  };
}
