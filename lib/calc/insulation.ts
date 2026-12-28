/**
 * Insulation calculator engine: hot and cold insulation for pipes, tanks, ducts and equipment.
 *
 * Thicknesses, fitting allowances, pack sizes and crew outputs are general industry rules of
 * thumb, not RGS's own figures and not a thermal design. Results are labelled indicative and an
 * RGS engineer confirms every scope (including the thermal design) before anything is quoted.
 */

export type InsKind = "pipe" | "tank" | "duct" | "equipment";
export type InsMaterial = "rockwool" | "calsil" | "pir" | "cellglass";
export type Cladding = "aluminium" | "stainless" | "galvanised";

export type InsInput = {
  kind: InsKind;
  temp: number; // °C operating temperature
  material: InsMaterial;
  cladding: Cladding;
  thickness: number; // mm; 0 = use the suggested thickness
  nps: number; // pipe nominal size in inches
  length: number; // m: pipe run or duct length
  elbows: number;
  valves: number;
  flanges: number; // flange pairs
  diameter: number; // m: tank / vessel diameter
  height: number; // m: tank height or vessel length
  roof: boolean; // insulate the tank roof
  ductW: number; // mm
  ductH: number; // mm
  area: number; // m²: equipment surface
  elevation: number; // m: working height above ground
  site: "build" | "live" | "offshore";
};

export const INS_DEFAULT: InsInput = {
  kind: "pipe",
  temp: 180,
  material: "rockwool",
  cladding: "aluminium",
  thickness: 0,
  nps: 6,
  length: 120,
  elbows: 8,
  valves: 2,
  flanges: 4,
  diameter: 12,
  height: 10,
  roof: true,
  ductW: 800,
  ductH: 500,
  area: 60,
  elevation: 6,
  site: "live",
};

/** Common pipe sizes: nominal size (inch) → outside diameter (mm). */
export const NPS: [number, number][] = [
  [0.5, 21.3], [0.75, 26.7], [1, 33.4], [1.5, 48.3], [2, 60.3], [3, 88.9], [4, 114.3], [6, 168.3], [8, 219.1], [10, 273.1], [12, 323.9], [14, 355.6], [16, 406.4], [18, 457.2], [20, 508], [24, 609.6],
];
export const npsLabel = (n: number) => (n === 0.5 ? '½"' : n === 0.75 ? '¾"' : n === 1.5 ? '1½"' : `${n}"`);

export const INS = {
  verified: false,
  /** Usable temperature range per material, °C. */
  range: { rockwool: [0, 650], calsil: [0, 650], pir: [-50, 120], cellglass: [-260, 430] } as Record<InsMaterial, [number, number]>,
  /** Thermal conductivity at typical mean temperature, W/m·K (for reference only). */
  lambda: { rockwool: 0.045, calsil: 0.065, pir: 0.025, cellglass: 0.045 } as Record<InsMaterial, number>,
  /** Pre-formed pipe section length, m. */
  section: { rockwool: 1.0, calsil: 0.914, pir: 1.0, cellglass: 0.6 } as Record<InsMaterial, number>,
  slab: 0.72, // m² per slab / board (1.2 × 0.6 m)
  maxLayer: 100, // mm; thicker insulation goes on in two layers
  fittingM: { elbow: 1.0, valve: 1.5, flange: 0.6 }, // m of straight pipe each fitting is worth
  waste: 1.08,
  claddingOverlap: 1.12,
  sheet: 2.0, // m² per cladding sheet (1 × 2 m)
  claddingMm: { aluminium: "0.7–0.9 mm", stainless: "0.5–0.6 mm", galvanised: "0.6–0.8 mm" } as Record<Cladding, string>,
  mastic: 1.2, // L/m² vapour-barrier mastic for cold service
  /** Pipe metres one crew insulates and clads per day, by size band. */
  pipeOut: { small: [25, 35], medium: [12, 20], large: [6, 10] } as Record<"small" | "medium" | "large", [number, number]>,
  flatOut: [15, 25] as [number, number], // m² per crew-day on tanks, ducts and equipment
  crewSize: 4,
  siteFactor: { build: 1, live: 0.8, offshore: 0.6 },
  scaffoldOver: 2.5, // m: above this working height, suggest scaffolding
};

export const INS_LIMITS: Partial<Record<keyof InsInput, [number, number]>> = {
  temp: [-200, 650],
  thickness: [0, 250],
  length: [1, 5000],
  elbows: [0, 500],
  valves: [0, 200],
  flanges: [0, 400],
  diameter: [0.5, 100],
  height: [0.5, 40],
  ductW: [100, 4000],
  ductH: [100, 4000],
  area: [1, 20000],
  elevation: [0, 80],
};

export const INS_FIELDS: Record<InsKind, (keyof InsInput)[]> = {
  pipe: ["nps", "length", "elbows", "valves", "flanges"],
  tank: ["diameter", "height", "roof"],
  duct: ["ductW", "ductH", "length"],
  equipment: ["area"],
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export function insClean(i: InsInput): InsInput {
  const o = { ...i };
  for (const [k, [lo, hi]] of Object.entries(INS_LIMITS) as [keyof InsInput, [number, number]][]) (o as Record<string, unknown>)[k] = clamp(Number(o[k]), lo, hi);
  o.elbows = Math.round(o.elbows);
  o.valves = Math.round(o.valves);
  o.flanges = Math.round(o.flanges);
  if (!NPS.some(([n]) => n === o.nps)) o.nps = 6;
  return o;
}

/** Materials that suit the temperature, best first. */
export function materialsFor(temp: number): InsMaterial[] {
  // Below 15 °C (cold service) only closed-cell materials keep moisture out; fibrous rock wool
  // and calcium silicate are for hot service.
  const all: InsMaterial[] = temp < 15 ? ["pir", "cellglass"] : temp <= 120 ? ["rockwool", "pir", "cellglass", "calsil"] : temp <= 430 ? ["rockwool", "calsil", "cellglass"] : ["rockwool", "calsil"];
  return all.filter((m) => temp >= INS.range[m][0] && temp <= INS.range[m][1]);
}

/** Rule-of-thumb thickness (mm) by temperature and size; large flat surfaces use the larger column. */
export function suggestThickness(temp: number, odMm: number | null): number {
  const big = odMm === null || odMm > 60.3;
  if (temp < 0) {
    if (temp >= -20) return big ? 50 : 40;
    if (temp >= -50) return big ? 75 : 50;
    return big ? 100 : 75;
  }
  if (temp < 15) return big ? 40 : 25; // chilled water, anti-condensation
  if (temp <= 100) return big ? 40 : 25;
  if (temp <= 200) return big ? 50 : 40;
  if (temp <= 300) return big ? 75 : 50;
  if (temp <= 400) return big ? 100 : 75;
  return big ? 125 : 100;
}

export type InsResult = {
  input: InsInput;
  cold: boolean;
  thickness: number; // mm used
  suggested: number;
  layers: number;
  od: number | null; // mm, pipes
  equivLength: number; // m of pipe including fitting allowances
  surface: number; // m² of surface insulated
  volume: number; // m³ of insulation
  sections: number; // pipe sections, or slabs for flat surfaces
  packUnit: "sections" | "slabs";
  cladding: number; // m² of cladding sheet
  sheets: number;
  bands: number; // bands / screws, approximate
  mastic: number; // L, cold service
  crewDays: [number, number];
  materialOk: boolean;
  scaffold: boolean; // work at height: suggest scaffolding
  checks: ("cui" | "vapour" | "supports" | "hotwork" | "permits" | "height" | "weather" | "asbestos")[];
};

export function insulate(raw: InsInput): InsResult {
  const i = insClean(raw);
  const cold = i.temp < 15;
  const od = i.kind === "pipe" ? NPS.find(([n]) => n === i.nps)![1] : null;
  const suggested = suggestThickness(i.temp, od);
  const t = i.thickness > 0 ? i.thickness : suggested;
  const layers = t > INS.maxLayer ? 2 : 1;
  const tm = t / 1000;
  let equivLength = 0, surface = 0, volume = 0, cladding = 0, sections = 0, bands = 0;
  let packUnit: InsResult["packUnit"] = "slabs";

  if (i.kind === "pipe") {
    const r = od! / 2000;
    equivLength = i.length + i.elbows * INS.fittingM.elbow + i.valves * INS.fittingM.valve + i.flanges * INS.fittingM.flange;
    surface = Math.PI * (od! / 1000) * equivLength;
    volume = Math.PI * ((r + tm) ** 2 - r ** 2) * equivLength * INS.waste;
    cladding = Math.PI * (od! / 1000 + 2 * tm + 0.01) * equivLength * INS.claddingOverlap;
    sections = Math.ceil((equivLength * INS.waste) / INS.section[i.material]) * layers;
    packUnit = "sections";
    bands = Math.ceil(equivLength * 2);
  } else {
    let area = 0, outer = 0;
    if (i.kind === "tank") {
      const D = i.diameter;
      const shell = Math.PI * D * i.height;
      const roof = i.roof ? Math.PI * (D / 2) ** 2 * 1.05 : 0;
      area = shell + roof;
      outer = Math.PI * (D + 2 * tm) * i.height + (i.roof ? Math.PI * (D / 2 + tm) ** 2 * 1.05 : 0);
      bands = Math.ceil(i.height / 0.45) * Math.ceil(Math.PI * D); // one band per sheet width per course, approx.
    } else if (i.kind === "duct") {
      const w = i.ductW / 1000, h = i.ductH / 1000;
      area = 2 * (w + h) * i.length;
      outer = 2 * (w + h + 4 * tm) * i.length;
      bands = Math.ceil(i.length / 0.5) * 4;
    } else {
      area = i.area;
      outer = i.area * 1.1;
      bands = Math.ceil(i.area * 1.5);
    }
    surface = area;
    volume = area * tm * INS.waste;
    cladding = outer * INS.claddingOverlap;
    sections = Math.ceil(((area * INS.waste) / INS.slab) * layers);
  }

  const f = INS.siteFactor[i.site];
  let crew: [number, number];
  if (i.kind === "pipe") {
    const band = od! <= 114.3 ? "small" : od! <= 323.9 ? "medium" : "large";
    const [lo, hi] = INS.pipeOut[band];
    crew = [equivLength / hi / f, equivLength / lo / f];
  } else crew = [surface / INS.flatOut[1] / f, surface / INS.flatOut[0] / f];
  if (layers > 1) crew = [crew[0] * 1.4, crew[1] * 1.4];
  crew = [Math.max(0.5, crew[0]), Math.max(0.5, crew[1])];

  const scaffold = i.elevation > INS.scaffoldOver || (i.kind === "tank" && i.height > INS.scaffoldOver);
  const checks: InsResult["checks"] = [];
  checks.push(cold ? "vapour" : "cui");
  if (i.kind === "pipe" || i.kind === "duct") checks.push("supports");
  if (i.site === "live") checks.push("permits");
  if (i.temp > 60) checks.push("hotwork");
  if (scaffold) checks.push("height");
  if (i.site === "offshore" || i.kind === "tank") checks.push("weather");
  checks.push("asbestos");

  return {
    input: i,
    cold,
    thickness: t,
    suggested,
    layers,
    od,
    equivLength,
    surface,
    volume,
    sections,
    packUnit,
    cladding,
    sheets: Math.ceil(cladding / INS.sheet),
    bands,
    mastic: cold ? cladding * INS.mastic : 0,
    crewDays: crew,
    materialOk: materialsFor(i.temp).includes(i.material),
    scaffold,
    checks: checks.filter((v, k, a) => a.indexOf(v) === k),
  };
}
