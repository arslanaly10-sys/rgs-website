/**
 * Scaffold calculator engine.
 *
 * One model drives everything: `build()` lays out every tube and board of an indicative
 * scaffold, the drawings (isometric and 3D) render that layout, and the quantities are counted
 * from it, so the picture and the numbers always agree.
 *
 * Every figure here is a general planning assumption (EN 12811-style load classes, typical
 * system dimensions and output rates), not RGS's own rates. Until RGS supplies its figures,
 * results are labelled indicative and an RGS engineer confirms every scope.
 */

export type Structure = "facade" | "tank" | "rack" | "birdcage" | "tower" | "cantilever" | "stair" | "loading";
export type System = "ringlock" | "cuplock" | "tube";
export type Duty = "light" | "medium" | "heavy";
export type Site = "build" | "live" | "offshore";

export type ScaffoldInput = {
  structure: Structure;
  system: System;
  duty: Duty;
  length: number; // m: run, facade length, tank diameter, platform length
  width: number; // m: building depth (facade, 2+ sides), birdcage / loading bay width
  height: number; // m: working height (cantilever: depth of the scaffold)
  elevation: number; // m: cantilever start height above ground
  sides: number; // facade sides 1–4
  platforms: number; // boarded working platforms (0 = top lift only)
  netting: boolean;
  quantity: number; // mobile towers
  weeks: number; // time on hire
  site: Site;
};

export const ASSUME = {
  verified: false,
  lift: 2.0, // m
  width: 1.3, // m, standard-to-standard across the scaffold
  standardPiece: 3.0, // m, standard length used for piece counts
  tankOffset: 0.75, // m, inner standards off the tank shell
  /** Bay length by load class: light ~ class 2–3, medium ~ class 4, heavy ~ class 5–6. */
  bay: { light: 2.5, medium: 2.0, heavy: 1.8 } as Record<Duty, number>,
  load: { light: "1.5–2.0 kN/m²", medium: "3.0 kN/m²", heavy: "4.5–6.0 kN/m²" } as Record<Duty, string>,
  /** kg per metre of tube / per piece, galvanised steel. */
  kgPerM: { standard: 4.4, ledger: 4.0, transom: 4.4, brace: 4.4, tie: 4.4 },
  kgBoard: 7.5, // kg per metre of steel board (about 0.32 m wide)
  boardsAcross: 4, // boards across a 1.3 m bay
  kgBase: 3.5,
  kgCoupler: 1.2,
  /** m² of scaffold face one crew erects per day. */
  m2PerCrewDay: { ringlock: [45, 60], cuplock: [40, 55], tube: [25, 35] } as Record<System, [number, number]>,
  siteFactor: { build: 1, live: 0.8, offshore: 0.6 } as Record<Site, number>,
  dismantleShare: 0.6,
  crewSize: 6,
  workDaysPerWeek: 6,
  spread: 0.15, // ± around counted weights and outputs
  tieEvery: 16, // m² of face per tie
};

export const DEFAULT_INPUT: ScaffoldInput = {
  structure: "facade",
  system: "ringlock",
  duty: "medium",
  length: 30,
  width: 12,
  height: 16,
  elevation: 20,
  sides: 1,
  platforms: 2,
  netting: true,
  quantity: 2,
  weeks: 10,
  site: "build",
};

/** Sensible starting sizes when the client switches structure. */
export const PRESET: Record<Structure, Partial<ScaffoldInput>> = {
  facade: { length: 30, width: 12, height: 16, sides: 1 },
  tank: { length: 20, height: 14 },
  rack: { length: 40, height: 10 },
  birdcage: { length: 12, width: 8, height: 8 },
  tower: { length: 2.5, width: 1.3, height: 8, quantity: 2 },
  cantilever: { length: 15, height: 6, elevation: 20 },
  stair: { height: 16 },
  loading: { length: 4, width: 3, height: 12 },
};

/** Which inputs each structure asks for. */
export const FIELDS: Record<Structure, (keyof ScaffoldInput)[]> = {
  facade: ["length", "sides", "width", "height", "platforms"],
  tank: ["length", "height", "platforms"],
  rack: ["length", "height", "platforms"],
  birdcage: ["length", "width", "height"],
  tower: ["height", "quantity"],
  cantilever: ["length", "height", "elevation", "platforms"],
  stair: ["height"],
  loading: ["length", "width", "height"],
};

export const LIMITS: Partial<Record<keyof ScaffoldInput, [number, number]>> = {
  length: [1, 400],
  width: [1, 120],
  height: [2, 120],
  elevation: [2, 150],
  sides: [1, 4],
  platforms: [0, 30],
  quantity: [1, 20],
  weeks: [1, 260],
};

export type Kind = "standard" | "ledger" | "transom" | "brace" | "tie";
export type V3 = [number, number, number]; // x along the run, y up, z out from the structure
export type Tube = { a: V3; b: V3; k: Kind };
export type Board = { c: [V3, V3, V3, V3] }; // a boarded bay, corners in order
export type Context =
  | { type: "box"; min: V3; max: V3 } // building
  | { type: "cylinder"; centre: V3; r: number; h: number } // tank
  | { type: "rack"; length: number; height: number; z: number } // pipe rack beside the scaffold
  | { type: "slab"; y: number; min: V3; max: V3 }; // floor slab a cantilever hangs from

export type Model = { tubes: Tube[]; boards: Board[]; nets: [V3, V3, V3, V3][]; stairs: [V3, V3][]; context: Context[]; size: V3 };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export function clean(i: ScaffoldInput): ScaffoldInput {
  const o = { ...i };
  for (const [k, [lo, hi]] of Object.entries(LIMITS) as [keyof ScaffoldInput, [number, number]][]) (o as Record<string, unknown>)[k] = clamp(Number(o[k]), lo, hi);
  o.sides = Math.round(o.sides);
  o.platforms = Math.round(o.platforms);
  o.quantity = Math.round(o.quantity);
  if (o.structure === "tower") {
    o.length = 2.5;
    o.width = 1.3;
    o.height = Math.min(o.height, 12);
  }
  if (o.structure === "loading") o.duty = "heavy";
  return o;
}

/* ------------------------------------------------------------------ layout */

/** A straight scaffold run along a path of points (x,z) at ground level y0, `lifts` lifts high. */
function run(m: Model, path: [number, number][], closed: boolean, y0: number, lifts: number, boardedLifts: Set<number>, net: boolean) {
  const L = ASSUME.lift;
  const w = ASSUME.width;
  // inner line = path; outer line = path pushed outwards by the scaffold width (normal to each segment)
  const n = path.length;
  const outer: [number, number][] = path.map((p, idx) => {
    const prev = path[closed ? (idx - 1 + n) % n : Math.max(0, idx - 1)];
    const next = path[closed ? (idx + 1) % n : Math.min(n - 1, idx + 1)];
    let dx = next[0] - prev[0];
    let dz = next[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    return [p[0] - dz * w, p[1] + dx * w]; // paths run clockwise seen from above, so this normal points away from the structure
  });
  const top = y0 + lifts * L;
  const pts = closed ? n : n;
  for (let idx = 0; idx < pts; idx++) {
    const a = path[idx];
    const o = outer[idx];
    m.tubes.push({ a: [a[0], y0, a[1]], b: [a[0], top + 1, a[1]], k: "standard" });
    m.tubes.push({ a: [o[0], y0, o[1]], b: [o[0], top + 1, o[1]], k: "standard" });
    for (let l = 1; l <= lifts; l++) m.tubes.push({ a: [a[0], y0 + l * L, a[1]], b: [o[0], y0 + l * L, o[1]], k: "transom" });
  }
  const segs = closed ? n : n - 1;
  for (let s = 0; s < segs; s++) {
    const i1 = s;
    const i2 = (s + 1) % n;
    const a1 = path[i1], a2 = path[i2], o1 = outer[i1], o2 = outer[i2];
    for (let l = 1; l <= lifts; l++) {
      const y = y0 + l * L;
      m.tubes.push({ a: [a1[0], y, a1[1]], b: [a2[0], y, a2[1]], k: "ledger" });
      m.tubes.push({ a: [o1[0], y, o1[1]], b: [o2[0], y, o2[1]], k: "ledger" });
      // guardrail on the outer face of boarded lifts
      if (boardedLifts.has(l)) {
        m.tubes.push({ a: [o1[0], y + 1, o1[1]], b: [o2[0], y + 1, o2[1]], k: "ledger" });
        m.boards.push({ c: [[a1[0], y, a1[1]], [a2[0], y, a2[1]], [o2[0], y, o2[1]], [o1[0], y, o1[1]]] });
      }
      // façade bracing: every fourth bay and the first bay, zig-zag up the outer face
      if (s % 4 === 0) {
        const up = l % 2 === 0;
        m.tubes.push({ a: [up ? o1[0] : o2[0], y - L, up ? o1[1] : o2[1]], b: [up ? o2[0] : o1[0], y, up ? o2[1] : o1[1]], k: "brace" });
      }
    }
    if (net) m.nets.push([[o1[0], y0, o1[1]], [o2[0], y0, o2[1]], [o2[0], top + 1, o2[1]], [o1[0], top + 1, o1[1]]]);
  }
}

function boarded(lifts: number, platforms: number): Set<number> {
  // the top lift is always boarded; further platforms spread evenly below it
  const s = new Set<number>([lifts]);
  const extra = Math.min(Math.max(platforms - 1, 0), lifts - 1);
  for (let k = 1; k <= extra; k++) s.add(Math.max(1, Math.round(lifts - (k * lifts) / (extra + 1))));
  return s;
}

/** A grid of standards (birdcage, tower, loading bay, stair tower), boarded on the chosen lifts. */
function grid(m: Model, x0: number, z0: number, nx: number, nz: number, bx: number, bz: number, y0: number, lifts: number, boardedLifts: Set<number>, guard: boolean) {
  const L = ASSUME.lift;
  const top = y0 + lifts * L;
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= nz; j++) m.tubes.push({ a: [x0 + i * bx, y0, z0 + j * bz], b: [x0 + i * bx, top + (guard ? 1 : 0), z0 + j * bz], k: "standard" });
  for (let l = 1; l <= lifts; l++) {
    const y = y0 + l * L;
    for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) m.tubes.push({ a: [x0 + i * bx, y, z0 + j * bz], b: [x0 + (i + 1) * bx, y, z0 + j * bz], k: "ledger" });
    for (let i = 0; i <= nx; i++) for (let j = 0; j < nz; j++) m.tubes.push({ a: [x0 + i * bx, y, z0 + j * bz], b: [x0 + i * bx, y, z0 + (j + 1) * bz], k: "transom" });
    if (boardedLifts.has(l)) m.boards.push({ c: [[x0, y, z0], [x0 + nx * bx, y, z0], [x0 + nx * bx, y, z0 + nz * bz], [x0, y, z0 + nz * bz]] });
    // plan bracing on the perimeter faces, alternate lifts
    if (l % 2 === 1) {
      m.tubes.push({ a: [x0, y - L, z0], b: [x0 + bx, y, z0], k: "brace" });
      m.tubes.push({ a: [x0 + nx * bx, y - L, z0 + nz * bz], b: [x0 + (nx - 1) * bx, y, z0 + nz * bz], k: "brace" });
      m.tubes.push({ a: [x0, y - L, z0 + nz * bz], b: [x0, y, z0 + Math.max(nz - 1, 0) * bz], k: "brace" });
      m.tubes.push({ a: [x0 + nx * bx, y - L, z0], b: [x0 + nx * bx, y, z0 + Math.min(1, nz) * bz], k: "brace" });
    }
  }
  if (guard) {
    const y = top + 1;
    for (let i = 0; i < nx; i++) {
      m.tubes.push({ a: [x0 + i * bx, y, z0], b: [x0 + (i + 1) * bx, y, z0], k: "ledger" });
      m.tubes.push({ a: [x0 + i * bx, y, z0 + nz * bz], b: [x0 + (i + 1) * bx, y, z0 + nz * bz], k: "ledger" });
    }
    for (let j = 0; j < nz; j++) {
      m.tubes.push({ a: [x0, y, z0 + j * bz], b: [x0, y, z0 + (j + 1) * bz], k: "transom" });
      m.tubes.push({ a: [x0 + nx * bx, y, z0 + j * bz], b: [x0 + nx * bx, y, z0 + (j + 1) * bz], k: "transom" });
    }
  }
}

const bays = (len: number, bay: number) => Math.max(1, Math.ceil(len / bay));
const line = (len: number, bay: number): [number, number][] => {
  const n = bays(len, bay);
  const b = len / n;
  return Array.from({ length: n + 1 }, (_, k) => [k * b, 0] as [number, number]);
};

export function build(raw: ScaffoldInput): Model {
  const i = clean(raw);
  const m: Model = { tubes: [], boards: [], nets: [], stairs: [], context: [], size: [0, 0, 0] };
  const bay = ASSUME.bay[i.duty];
  const lifts = Math.max(1, Math.ceil(i.height / ASSUME.lift));
  const lv = boarded(lifts, i.platforms);

  switch (i.structure) {
    case "facade": {
      const L = i.length;
      const D = i.sides > 1 ? i.width : 10;
      // building occupies x 0..L, z -D..0; scaffold stands in front (z > 0) and wraps the chosen sides
      m.context.push({ type: "box", min: [0, 0, -D], max: [L, i.height + 1, 0] });
      const pts: [number, number][] = [];
      // the scaffold stands 0.3 m off the wall and walks clockwise round the chosen sides, front first
      const off = 0.3;
      const c: [number, number][] = [[-off, off], [L + off, off], [L + off, -D - off], [-off, -D - off], [-off, off]];
      for (let s = 0; s < i.sides; s++) {
        const [ax, az] = c[s];
        const [bx, bz] = c[s + 1];
        const n = bays(Math.hypot(bx - ax, bz - az), bay);
        for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
      }
      const closed = i.sides === 4;
      if (!closed) pts.push(c[i.sides]);
      run(m, pts, closed, 0, lifts, lv, i.netting);
      break;
    }
    case "tank": {
      const r = i.length / 2;
      const ri = r + ASSUME.tankOffset;
      const n = Math.max(8, Math.ceil((2 * Math.PI * ri) / bay));
      const path: [number, number][] = Array.from({ length: n }, (_, k) => [Math.cos((-2 * Math.PI * k) / n) * ri, Math.sin((-2 * Math.PI * k) / n) * ri]);
      m.context.push({ type: "cylinder", centre: [0, 0, 0], r, h: i.height });
      run(m, path, true, 0, lifts, lv, i.netting);
      break;
    }
    case "rack": {
      m.context.push({ type: "rack", length: i.length, height: i.height, z: -2.5 });
      run(m, line(i.length, bay).map(([x]) => [x, 0] as [number, number]), false, 0, lifts, lv, i.netting);
      break;
    }
    case "birdcage": {
      const b = 2.5; // birdcages use a square grid
      const nx = bays(i.length, b);
      const nz = bays(i.width, b);
      m.context.push({ type: "slab", y: i.height + 1.2, min: [-0.5, i.height + 1, -0.5], max: [nx * b + 0.5, i.height + 1.3, nz * b + 0.5] });
      grid(m, 0, 0, nx, nz, i.length / nx, i.width / nz, 0, lifts, new Set([lifts]), false);
      break;
    }
    case "tower": {
      const per = Math.min(i.quantity, 6); // draw up to six towers side by side
      for (let q = 0; q < per; q++) grid(m, q * 4, 0, 1, 1, 2.5, 1.3, 0.3, lifts, new Set([lifts]), true);
      // castors
      for (let q = 0; q < per; q++) for (const [x, z] of [[0, 0], [2.5, 0], [0, 1.3], [2.5, 1.3]] as [number, number][]) m.tubes.push({ a: [q * 4 + x, 0, z], b: [q * 4 + x, 0.3, z], k: "tie" });
      break;
    }
    case "cantilever": {
      const y0 = i.elevation;
      m.context.push({ type: "box", min: [0, 0, -10], max: [i.length, y0 + i.height + 4, 0] });
      m.context.push({ type: "slab", y: y0, min: [0, y0 - 0.3, -10], max: [i.length, y0, 0] });
      const path = line(i.length, bay).map(([x]) => [x, 0.3] as [number, number]);
      run(m, path, false, y0, lifts, lv, i.netting);
      // needles out of the slab and raking struts back to the wall below
      for (const [x] of path) {
        m.tubes.push({ a: [x, y0, -1.5], b: [x, y0, 0.3 + ASSUME.width + 0.3], k: "tie" });
        m.tubes.push({ a: [x, y0 - 3, 0], b: [x, y0, 0.3 + ASSUME.width], k: "brace" });
      }
      break;
    }
    case "stair": {
      // two bays long: one for the flights, one landing bay
      grid(m, 0, 0, 2, 1, 2.5, 1.3, 0, lifts, new Set([lifts]), true); // landings come with the stair units
      for (let l = 0; l < lifts; l++) {
        const y = l * ASSUME.lift;
        const even = l % 2 === 0;
        m.stairs.push(even ? [[0, y, 0.65], [2.5, y + ASSUME.lift, 0.65]] : [[2.5, y, 0.65], [0, y + ASSUME.lift, 0.65]]);
      }
      break;
    }
    case "loading": {
      const nx = bays(i.length, 1.8);
      const nz = bays(i.width, 1.8);
      m.context.push({ type: "box", min: [-2, 0, -8], max: [i.length + 2, i.height + 3, 0] });
      grid(m, 0, 0.3, nx, nz, i.length / nx, i.width / nz, 0, lifts, new Set([lifts]), true);
      break;
    }
  }

  // ties back to the structure, roughly one per 16 m² of face (not on free-standing structures)
  if (["facade", "rack", "cantilever"].includes(i.structure)) {
    const inner = m.tubes.filter((t) => t.k === "standard");
    const step = Math.max(1, Math.round(4 / ASSUME.bay[i.duty]));
    inner.forEach((t, k) => {
      if (k % 2 || (k / 2) % step) return; // inner standards only, every ~4 m
      for (let y = t.a[1] + 4; y < t.b[1] - 1; y += 4) {
        const z = t.a[2];
        m.tubes.push({ a: [t.a[0], y, z], b: [t.a[0], y, z - 0.3], k: "tie" });
      }
    });
  }

  const all = m.tubes.flatMap((t) => [t.a, t.b]);
  const max = (d: 0 | 1 | 2) => Math.max(...all.map((p) => p[d]));
  const min = (d: 0 | 1 | 2) => Math.min(...all.map((p) => p[d]));
  m.size = [max(0) - min(0), max(1) - min(1), max(2) - min(2)];
  return m;
}

/* -------------------------------------------------------------- quantities */

export type Quantities = {
  input: ScaffoldInput;
  face: number; // m² of scaffold face (or deck area for birdcage / loading bay)
  volume: number; // m³ (birdcage)
  bays: number;
  lifts: number;
  boardedArea: number; // m²
  netting: number; // m²
  components: { key: "standards" | "ledgers" | "transoms" | "braces" | "boards" | "baseplates" | "couplers" | "ties" | "stairs"; n: number }[];
  tonnes: [number, number];
  erectDays: [number, number]; // crew-days
  dismantleDays: [number, number];
  timeline: { erect: number; hire: number; dismantle: number }; // weeks, with the assumed crews
  crews: number;
  load: string;
  bay: number;
  approach: "system" | "tube" | "radial" | "birdcage" | "tower" | "cantilever" | "stair" | "loading" | "mast";
  checks: ("ties" | "ground" | "permits" | "offshore" | "public" | "wind" | "loading" | "edge" | "castors" | "needles")[];
};

export function quantities(raw: ScaffoldInput, model = build(raw)): Quantities {
  const i = clean(raw);
  const len = (t: Tube) => Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1], t.b[2] - t.a[2]);
  const by = (k: Kind) => model.tubes.filter((t) => t.k === k);
  const std = by("standard");
  const stdPieces = std.reduce((s, t) => s + Math.ceil(len(t) / ASSUME.standardPiece), 0);
  const multiplier = i.structure === "tower" && i.quantity > 6 ? i.quantity / 6 : 1; // drawn up to six towers
  const lifts = Math.max(1, Math.ceil(i.height / ASSUME.lift));
  const boardedArea = model.boards.reduce((s, b) => {
    const [p, q, , r] = b.c;
    return s + Math.hypot(q[0] - p[0], q[2] - p[2]) * Math.hypot(r[0] - p[0], r[2] - p[2]);
  }, 0);
  const boardPieces = model.boards.reduce((s, b) => {
    const [p, q, , r] = b.c;
    const along = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const across = Math.hypot(r[0] - p[0], r[2] - p[2]);
    return s + Math.ceil(across / 0.32) * Math.ceil(along / 2.5);
  }, 0);
  const ledgers = by("ledger").length;
  const transoms = by("transom").length;
  const braces = by("brace").length;
  const ties = by("tie").length;
  const couplers = i.system === "tube" ? (ledgers + transoms) * 2 + braces * 2 + ties * 2 : braces * 0 + ties * 2;
  const stairs = model.stairs.length;

  const kg =
    std.reduce((s, t) => s + len(t), 0) * ASSUME.kgPerM.standard +
    by("ledger").reduce((s, t) => s + len(t), 0) * ASSUME.kgPerM.ledger +
    by("transom").reduce((s, t) => s + len(t), 0) * ASSUME.kgPerM.transom +
    by("brace").reduce((s, t) => s + len(t), 0) * ASSUME.kgPerM.brace +
    by("tie").reduce((s, t) => s + len(t), 0) * ASSUME.kgPerM.tie +
    boardPieces * 2.5 * ASSUME.kgBoard +
    std.length * ASSUME.kgBase +
    couplers * ASSUME.kgCoupler +
    stairs * 45;
  const t = (kg * multiplier) / 1000;

  // scaffold face: length of the outer ledgers on one lift × height
  let face: number;
  let volume = 0;
  if (i.structure === "birdcage") {
    face = i.length * i.width;
    volume = face * i.height;
  } else if (i.structure === "loading") face = i.length * i.width;
  else if (i.structure === "tower" || i.structure === "stair") face = (i.structure === "tower" ? 2.5 * i.quantity : 5) * lifts * ASSUME.lift;
  else {
    const y = ASSUME.lift;
    const run = by("ledger").filter((l) => Math.abs(l.a[1] - y - (i.structure === "cantilever" ? i.elevation : 0)) < 0.01).reduce((s, l) => s + len(l), 0) / 2;
    face = run * lifts * ASSUME.lift;
  }

  // crew output: system scaffolds by face; birdcage by volume (about 2.5× face rate per m³); towers by unit
  const f = ASSUME.siteFactor[i.site];
  const [lo, hi] = ASSUME.m2PerCrewDay[i.system];
  let erect: [number, number];
  if (i.structure === "birdcage") erect = [volume / (hi * 2.5) / f, volume / (lo * 2.5) / f];
  else if (i.structure === "tower") erect = [(0.3 * i.quantity * lifts) / 4 / f, (0.5 * i.quantity * lifts) / 4 / f];
  else erect = [face / hi / f, face / lo / f];
  erect = [Math.max(0.5, erect[0]), Math.max(0.5, erect[1])];
  const dismantle: [number, number] = [erect[0] * ASSUME.dismantleShare, erect[1] * ASSUME.dismantleShare];
  const crews = Math.max(1, Math.min(6, Math.ceil(erect[1] / 12))); // aim to erect within about two weeks
  const weeks = (d: number) => Math.max(0.2, d / crews / ASSUME.workDaysPerWeek);

  const checks: Quantities["checks"] = [];
  checks.push(i.site === "live" ? "permits" : i.site === "offshore" ? "offshore" : "public");
  if (["facade", "rack", "cantilever"].includes(i.structure)) checks.push("ties");
  if (i.structure === "cantilever") checks.push("needles");
  else if (i.structure === "tower") checks.push("castors");
  else checks.push("ground");
  if (i.height > 20 || i.netting) checks.push("wind");
  if (i.duty === "heavy" || i.structure === "loading") checks.push("loading");
  if (i.structure === "tank" || i.structure === "birdcage") checks.push("edge");

  const approach: Quantities["approach"] =
    i.structure === "tank" ? "radial" : i.structure === "facade" && i.height > 45 ? "mast" : i.structure === "facade" || i.structure === "rack" ? (i.system === "tube" ? "tube" : "system") : i.structure;

  const comps: Quantities["components"] = [
    { key: "standards", n: Math.round(stdPieces * multiplier) },
    { key: "ledgers", n: Math.round(ledgers * multiplier) },
    { key: "transoms", n: Math.round(transoms * multiplier) },
    { key: "braces", n: Math.round(braces * multiplier) },
    { key: "boards", n: Math.round(boardPieces * multiplier) },
    { key: "baseplates", n: i.structure === "cantilever" ? 0 : Math.round(std.length * multiplier) },
    { key: "couplers", n: Math.round(couplers * multiplier) },
    { key: "ties", n: i.structure === "tower" ? 0 : ties },
    { key: "stairs", n: stairs },
  ];

  return {
    input: i,
    face,
    volume,
    bays: i.structure === "birdcage" || i.structure === "loading" ? Math.round(model.boards.length ? (by("ledger").length / (lifts * 2)) : 0) : Math.round(face / lifts / ASSUME.lift / ASSUME.bay[i.duty]),
    lifts,
    boardedArea: boardedArea * multiplier,
    netting: i.netting && !["birdcage", "tower", "loading", "stair"].includes(i.structure) ? face : 0,
    components: comps.filter((c) => c.n > 0),
    tonnes: [t * (1 - ASSUME.spread), t * (1 + ASSUME.spread)],
    erectDays: erect,
    dismantleDays: dismantle,
    timeline: { erect: weeks((erect[0] + erect[1]) / 2), hire: i.weeks, dismantle: weeks((dismantle[0] + dismantle[1]) / 2) },
    crews,
    load: ASSUME.load[i.duty],
    bay: ASSUME.bay[i.duty],
    approach,
    checks: checks.filter((v, k, a) => a.indexOf(v) === k),
  };
}

/* ------------------------------------------------------------ share links */

const KEYS: (keyof ScaffoldInput)[] = ["structure", "system", "duty", "length", "width", "height", "elevation", "sides", "platforms", "netting", "quantity", "weeks", "site"];

export function encode(items: ScaffoldInput[]): string {
  const json = JSON.stringify(items.map((i) => KEYS.map((k) => i[k])));
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decode(s: string): ScaffoldInput[] | null {
  try {
    const json = decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
    const rows = JSON.parse(json) as unknown[][];
    if (!Array.isArray(rows) || rows.length > 20) return null;
    const S: Structure[] = ["facade", "tank", "rack", "birdcage", "tower", "cantilever", "stair", "loading"];
    return rows.map((r) => {
      const o = Object.fromEntries(KEYS.map((k, n) => [k, r[n]])) as unknown as ScaffoldInput;
      return clean({
        ...DEFAULT_INPUT,
        ...o,
        structure: S.includes(o.structure) ? o.structure : "facade",
        system: (["ringlock", "cuplock", "tube"] as System[]).includes(o.system) ? o.system : "ringlock",
        duty: (["light", "medium", "heavy"] as Duty[]).includes(o.duty) ? o.duty : "medium",
        site: (["build", "live", "offshore"] as Site[]).includes(o.site) ? o.site : "build",
        netting: Boolean(o.netting),
      });
    });
  } catch {
    return null;
  }
}
