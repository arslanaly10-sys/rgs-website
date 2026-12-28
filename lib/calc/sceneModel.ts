/*
 * One combined 3D scene for the whole request: the client's structure with every service on it
 * (insulation jacket, membrane, roof boards, fire coating) and the access scaffold, lift by lift.
 * Proportions follow the client's sizes; layer thicknesses are exaggerated so they can be seen.
 * Illustrative only: the engineering drawing comes from RGS.
 */
import type { Item } from "./items";

export type V3 = [number, number, number];
export type Prim =
  | { t: "box"; c: V3; s: V3; color: number; metal?: boolean }
  | { t: "cyl"; c: V3; r: number; h: number; color: number; metal?: boolean; open?: boolean; inside?: boolean; axis?: "x" | "y" }
  | { t: "cone"; c: V3; r: number; h: number; color: number; metal?: boolean }
  | { t: "tube"; a: V3; b: V3 };
/** A part grows up from `base` when it is added. Scaffold comes as one part per lift. */
export type Part = { id: string; svc: Item["s"] | "structure"; label: string; color: number; base: number; prims: Prim[] };
export type Scene = { kind: "tank" | "rack" | "building" | "steel" | "free"; parts: Part[]; size: number };

const C = {
  steel: 0x8a96a3,
  concrete: 0xcbd5e1,
  glass: 0x475569,
  alu: 0xd9dee5,
  stainless: 0xeef2f6,
  galv: 0xb8c0c8,
  scaffold: 0xf59e0b,
  board: 0x92400e,
  bitumen: 0x1f2937,
  pu: 0x9ca3af,
  pvc: 0xf1f5f9,
  water: 0x60a5fa,
  xps: 0x93c5fd,
  eps: 0xf8fafc,
  pir: 0xfde68a,
  foam: 0xfcd34d,
  coat: 0xffffff,
  cem: 0xd6d0c2,
  intu: 0xf3f4f6,
  soil: 0x8b6b4a,
};

type Names = { structure: Record<Scene["kind"], string>; svc: Record<Item["s"], string>; lift: string };

const first = <S extends Item["s"]>(items: Item[], s: S) => items.find((i) => i.s === s) as Extract<Item, { s: S }> | undefined;

export function sceneModel(items: Item[], N: Names): Scene | null {
  if (!items.length) return null;
  const sc = first(items, "scaffold");
  const ins = first(items, "insulate");
  const wp = first(items, "waterproof");
  const heat = first(items, "heat");
  const fire = first(items, "fire");

  // which structure carries the request
  let kind: Scene["kind"];
  if (ins?.v.kind === "tank" || sc?.v.structure === "tank" || wp?.v.area === "tank") kind = "tank";
  else if (ins?.v.kind === "pipe" || ins?.v.kind === "duct" || sc?.v.structure === "rack") kind = "rack";
  else if (fire || sc?.v.structure === "birdcage") kind = "steel";
  else if (heat || wp || sc) kind = "building";
  else kind = "free";

  const parts: Part[] = [];
  const add = (p: Omit<Part, "base"> & { base?: number }) => parts.push({ base: 0, ...p });

  if (kind === "tank") {
    const D = ins?.v.kind === "tank" ? ins.v.diameter : sc?.v.structure === "tank" ? sc.v.length : wp ? Math.max(wp.v.length, wp.v.width) : 12;
    const H = ins?.v.kind === "tank" ? ins.v.height : sc?.v.structure === "tank" ? Math.max(2, sc.v.height - 1) : wp ? wp.v.depth : 10;
    const R = D / 2;
    const roofH = Math.max(0.4, D * 0.08);
    add({ id: `tank-${D}-${H}`, svc: "structure", label: N.structure.tank, color: C.steel, prims: [{ t: "cyl", c: [0, H / 2, 0], r: R, h: H, color: C.steel, metal: true }, { t: "cone", c: [0, H + roofH / 2, 0], r: R, h: roofH, color: C.steel, metal: true }] });
    if (wp?.v.area === "tank") add({ id: "wp", svc: "waterproof", label: N.svc.waterproof, color: C.water, prims: [{ t: "cyl", c: [0, H * 0.45, 0], r: R * 0.985, h: H * 0.9, color: C.water, open: true, inside: true }] });
    if (ins?.v.kind === "tank") {
      const t = Math.max(0.12, D * 0.012);
      const clad = ins.v.cladding === "stainless" ? C.stainless : ins.v.cladding === "galvanised" ? C.galv : C.alu;
      const bands: Prim[] = [];
      for (let y = 1.2; y < H; y += 1.2) bands.push({ t: "cyl", c: [0, y, 0], r: R + t + 0.015, h: 0.05, color: 0x9aa3ad, metal: true });
      add({ id: `ins-${ins.v.material}-${ins.v.cladding}`, svc: "insulate", label: N.svc.insulate, color: clad, prims: [{ t: "cyl", c: [0, H / 2, 0], r: R + t, h: H, color: clad, metal: true }, ...bands, ...(ins.v.roof ? [{ t: "cone", c: [0, H + roofH / 2 + t / 2, 0], r: R + t, h: roofH, color: clad, metal: true } as Prim] : [])] });
    }
    if (sc) scaffoldRing(parts, R + (ins ? Math.max(0.12, D * 0.012) : 0) + 0.35, sc.v.structure === "tank" ? sc.v.height : H + 1, N);
  } else if (kind === "rack") {
    const L = Math.min(60, ins && ins.v.kind !== "tank" && ins.v.kind !== "equipment" ? ins.v.length : sc?.v.structure === "rack" ? sc.v.length : 30);
    const E = ins ? Math.max(1.5, ins.v.elevation) : sc ? Math.max(2, sc.v.height - 2) : 5;
    const prims: Prim[] = [];
    for (let x = -L / 2; x <= L / 2 + 0.01; x += 6) {
      prims.push({ t: "box", c: [x, E / 2, -1.2], s: [0.3, E, 0.3], color: C.steel, metal: true }, { t: "box", c: [x, E / 2, 1.2], s: [0.3, E, 0.3], color: C.steel, metal: true }, { t: "box", c: [x, E, 0], s: [0.3, 0.35, 2.7], color: C.steel, metal: true });
    }
    const pr = ins ? Math.max(0.08, (ins.v.nps * 0.0254) / 2) : 0.15;
    const zs = [-0.7, 0, 0.7];
    zs.forEach((z) => prims.push({ t: "cyl", c: [0, E + 0.2 + pr, z], r: pr, h: L, color: 0x6b7280, metal: true, axis: "x" }));
    add({ id: `rack-${L}-${E}`, svc: "structure", label: N.structure.rack, color: C.steel, prims });
    if (ins) {
      const clad = ins.v.cladding === "stainless" ? C.stainless : ins.v.cladding === "galvanised" ? C.galv : C.alu;
      add({ id: `ins-${ins.v.nps}`, svc: "insulate", label: N.svc.insulate, color: clad, base: E, prims: zs.map((z) => ({ t: "cyl", c: [0, 0.2 + pr, z], r: pr + 0.07, h: L * 0.995, color: clad, metal: true, axis: "x" }) as Prim) });
    }
    if (sc) scaffoldRun(parts, L, E + 2, 1.9, N);
  } else if (kind === "steel") {
    const H = fire?.v.height ?? sc?.v.height ?? 8;
    const bays = fire ? Math.min(4, Math.max(2, Math.round(Math.sqrt((fire.v.measure === "tonnes" ? fire.v.tonnes : fire.v.area / 20) / 15)))) : 3;
    const sx = 6, sz = 6;
    const W = bays * sx, Dp = 2 * sz;
    const ibeam = (c: V3, len: number, axis: "x" | "y" | "z", pad: number, color: number, metal: boolean): Prim[] => {
      const d = 0.45 + 2 * pad, w = 0.3 + 2 * pad, tf = 0.06 + 2 * pad, tw = 0.04 + 2 * pad;
      const S = (a: number, b: number, c2: number): V3 => (axis === "x" ? [len, a, b] : axis === "z" ? [b, a, len] : [b, len, a].map((v, i) => (i === 0 ? a : i === 1 ? len : b)) as V3);
      if (axis === "y") return [{ t: "box", c: [c[0], c[1], c[2] - d / 2 + tf / 2], s: [w, len, tf], color, metal }, { t: "box", c: [c[0], c[1], c[2] + d / 2 - tf / 2], s: [w, len, tf], color, metal }, { t: "box", c, s: [tw, len, d], color, metal }];
      return [{ t: "box", c: [c[0], c[1] + d / 2 - tf / 2, c[2]], s: S(tf, w, 0), color, metal }, { t: "box", c: [c[0], c[1] - d / 2 + tf / 2, c[2]], s: S(tf, w, 0), color, metal }, { t: "box", c, s: S(d, tw, 0), color, metal }];
    };
    const frame = (pad: number, color: number, metal: boolean) => {
      const out: Prim[] = [];
      for (let i = 0; i <= bays; i++)
        for (let j = 0; j <= 2; j++) {
          const x = -W / 2 + i * sx, z = -Dp / 2 + j * sz;
          out.push(...ibeam([x, H / 2, z], H, "y", pad, color, metal));
          if (i < bays) out.push(...ibeam([x + sx / 2, H - 0.25, z], sx, "x", pad, color, metal));
          if (j < 2) out.push(...ibeam([x, H - 0.25, z + sz / 2], sz, "z", pad, color, metal));
        }
      return out;
    };
    add({ id: `steel-${bays}-${H}`, svc: "structure", label: N.structure.steel, color: C.steel, prims: frame(0, C.steel, true) });
    if (fire) {
      const pad = fire.v.system === "cementitious" ? 0.035 : 0.012;
      add({ id: `fire-${fire.v.system}-${fire.v.rating}`, svc: "fire", label: N.svc.fire, color: fire.v.system === "cementitious" ? C.cem : C.intu, prims: frame(pad, fire.v.system === "cementitious" ? C.cem : C.intu, false) });
    }
    if (sc) {
      if (sc.v.structure === "tower" || (!fire && sc.v.structure !== "birdcage")) scaffoldTower(parts, [-W / 2 + sx / 2, 0, -Dp / 2 + sz / 2], sc.v.height, N);
      else scaffoldGrid(parts, W - 1.5, Dp - 1.5, Math.max(2, H - 1.2), N);
    }
  } else if (kind === "building") {
    const L = Math.min(80, heat?.v.length ?? (wp && wp.v.area !== "wet" ? wp.v.length : undefined) ?? (sc?.v.structure === "facade" ? sc.v.length : 30));
    const W = Math.min(60, heat?.v.width ?? (wp && wp.v.area !== "wet" ? wp.v.width : undefined) ?? (sc ? sc.v.width : 15));
    const H = heat?.v.height ?? (wp?.v.area === "roof" ? wp.v.height : undefined) ?? (sc && sc.v.structure !== "stair" ? sc.v.height : sc?.v.height) ?? 12;
    const prims: Prim[] = [{ t: "box", c: [0, H / 2, 0], s: [L, H, W], color: C.concrete }];
    for (let y = 2; y < H - 0.5; y += 3.2) prims.push({ t: "box", c: [0, y, W / 2 + 0.01], s: [L * 0.92, 1.1, 0.02], color: C.glass }, { t: "box", c: [L / 2 + 0.01, y, 0], s: [0.02, 1.1, W * 0.9], color: C.glass });
    add({ id: `bld-${L}-${W}-${H}`, svc: "structure", label: N.structure.building, color: C.concrete, prims });
    if (wp?.v.area === "basement") {
      const d = wp.v.depth;
      add({ id: "base", svc: "structure", label: N.structure.building, color: C.concrete, base: -d, prims: [{ t: "box", c: [0, d / 2, 0], s: [L, d, W], color: C.concrete }] });
      const m = wp.v.system === "crystalline" ? 0xa1a1aa : wp.v.system === "hdpe" ? 0xe7e5e4 : C.bitumen;
      add({ id: `wp-b-${wp.v.system}`, svc: "waterproof", label: N.svc.waterproof, color: m, base: -d, prims: [{ t: "box", c: [0, d / 2, W / 2 + 0.06], s: [L + 0.24, d, 0.12], color: m }, { t: "box", c: [L / 2 + 0.06, d / 2, 0], s: [0.12, d, W], color: m }, { t: "box", c: [0, -0.06, 0], s: [L + 0.24, 0.12, W + 0.24], color: m }] });
    }
    const roofParts: Prim[] = [];
    if (wp?.v.area === "roof") {
      const m = wp.v.system === "pu" ? C.pu : wp.v.system === "pvc" ? C.pvc : C.bitumen;
      roofParts.push({ t: "box", c: [0, 0.06, 0], s: [L, 0.12, W], color: m });
      if (wp.v.parapet) roofParts.push({ t: "box", c: [0, 0.45, W / 2 - 0.1], s: [L, 0.9, 0.2], color: m }, { t: "box", c: [0, 0.45, -W / 2 + 0.1], s: [L, 0.9, 0.2], color: m }, { t: "box", c: [L / 2 - 0.1, 0.45, 0], s: [0.2, 0.9, W], color: m }, { t: "box", c: [-L / 2 + 0.1, 0.45, 0], s: [0.2, 0.9, W], color: m });
      add({ id: `wp-r-${wp.v.system}`, svc: "waterproof", label: N.svc.waterproof, color: m, base: H, prims: roofParts.splice(0) });
    }
    if (heat) {
      const y0 = wp?.v.area === "roof" ? 0.12 : 0;
      const prims2: Prim[] = [];
      if (heat.v.system === "boards") {
        const col = heat.v.board === "eps" ? C.eps : heat.v.board === "pir" ? C.pir : C.xps;
        const nx = Math.min(16, Math.max(4, Math.round(L / 3))), nz = Math.min(12, Math.max(3, Math.round(W / 3)));
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) prims2.push({ t: "box", c: [-L / 2 + ((i + 0.5) * L) / nx, y0 + 0.12, -W / 2 + ((j + 0.5) * W) / nz], s: [(L / nx) * 0.96, 0.24, (W / nz) * 0.96], color: col });
      } else prims2.push({ t: "box", c: [0, y0 + 0.08, 0], s: [L * 0.99, 0.16, W * 0.99], color: heat.v.system === "foam" ? C.foam : C.coat });
      add({ id: `heat-${heat.v.system}-${heat.v.board}`, svc: "heat", label: N.svc.heat, color: (prims2[0] as { color: number }).color, base: H, prims: prims2 });
    }
    if (wp?.v.area === "wet") {
      const m = wp.v.system === "liquid" ? 0x60a5fa : 0x93c5fd;
      add({ id: "wet", svc: "waterproof", label: N.svc.waterproof, color: m, base: 0, prims: [{ t: "box", c: [-L / 4, 0.1, W / 2 + 1.5], s: [L / 2, 0.2, 2.5], color: m }] });
    }
    if (sc) {
      if (sc.v.structure === "stair" || (!["facade", "cantilever"].includes(sc.v.structure))) scaffoldTower(parts, [L / 2 + 1.6, 0, W / 2 - 1.5], H + 1, N, true);
      else scaffoldFacade(parts, L, W, sc.v.height, sc.v.sides, N);
    }
  } else {
    return null;
  }
  const size = Math.max(...parts.flatMap((p) => p.prims.map((q) => (q.t === "box" ? Math.max(...q.s.map(Math.abs)) + Math.abs(q.c[0]) : q.t === "tube" ? Math.abs(q.a[0]) + Math.abs(q.a[1]) : q.r * 2 + q.h * (q.t === "cyl" && q.axis === "x" ? 1 : 0.5)))), 6);
  return { kind, parts, size };
}

/* ------------------------------------------------------------------ scaffolds */

const LIFT = 2;

function lifts(parts: Part[], height: number, N: Names, make: (y: number, top: boolean) => Prim[]) {
  const n = Math.max(1, Math.min(30, Math.ceil(height / LIFT)));
  for (let k = 0; k < n; k++) {
    const top = k === n - 1;
    parts.push({ id: `lift-${k}-${height}`, svc: "scaffold", label: N.svc.scaffold, color: C.scaffold, base: k * LIFT, prims: make(LIFT, top) });
  }
}

/** Around a tank: two rings of standards, ledgers every lift, a boarded deck on the top lift. */
function scaffoldRing(parts: Part[], r0: number, height: number, N: Names) {
  const r1 = r0 + 1.0;
  const n = Math.max(8, Math.min(64, Math.round((2 * Math.PI * r1) / 2.5)));
  const pt = (r: number, i: number, y: number): V3 => [r * Math.cos((i / n) * 2 * Math.PI), y, r * Math.sin((i / n) * 2 * Math.PI)];
  lifts(parts, height, N, (h, top) => {
    const p: Prim[] = [];
    for (let i = 0; i < n; i++) {
      for (const r of [r0, r1]) p.push({ t: "tube", a: pt(r, i, 0), b: pt(r, i, h) }, { t: "tube", a: pt(r, i, h), b: pt(r, i + 1, h) });
      p.push({ t: "tube", a: pt(r0, i, h), b: pt(r1, i, h) });
      if (i % 3 === 0) p.push({ t: "tube", a: pt(r1, i, 0), b: pt(r1, i + 1, h) });
    }
    if (top) p.push({ t: "cyl", c: [0, h - 0.02, 0], r: r1, h: 0.05, color: C.board, open: false }, { t: "cyl", c: [0, h - 0.01, 0], r: r0 - 0.02, h: 0.07, color: 0x151b22 });
    return p;
  });
}

/** Along one side of a pipe rack. */
function scaffoldRun(parts: Part[], L: number, height: number, z0: number, N: Names) {
  const bays = Math.max(1, Math.min(40, Math.round(L / 2.5)));
  const bay = L / bays;
  lifts(parts, height, N, (h, top) => {
    const p: Prim[] = [];
    for (let i = 0; i <= bays; i++) {
      const x = -L / 2 + i * bay;
      for (const z of [z0, z0 + 1.0]) {
        p.push({ t: "tube", a: [x, 0, z], b: [x, h, z] });
        if (i < bays) p.push({ t: "tube", a: [x, h, z], b: [x + bay, h, z] });
      }
      p.push({ t: "tube", a: [x, h, z0], b: [x, h, z0 + 1] });
      if (i < bays && i % 2 === 0) p.push({ t: "tube", a: [x, 0, z0 + 1], b: [x + bay, h, z0 + 1] });
    }
    if (top) p.push({ t: "box", c: [0, h, z0 + 0.5], s: [L, 0.05, 0.95], color: C.board });
    return p;
  });
}

/** In front of a facade, on 1 to 4 sides. */
function scaffoldFacade(parts: Part[], L: number, W: number, height: number, sides: number, N: Names) {
  const all: { o: V3; dir: V3; len: number; out: V3 }[] = [
    { o: [-L / 2, 0, W / 2 + 0.3], dir: [1, 0, 0], len: L, out: [0, 0, 1] },
    { o: [L / 2 + 0.3, 0, W / 2], dir: [0, 0, -1], len: W, out: [1, 0, 0] },
    { o: [L / 2, 0, -W / 2 - 0.3], dir: [-1, 0, 0], len: L, out: [0, 0, -1] },
    { o: [-L / 2 - 0.3, 0, -W / 2], dir: [0, 0, 1], len: W, out: [-1, 0, 0] },
  ];
  const runs = all.slice(0, Math.max(1, Math.min(4, sides)));
  lifts(parts, height, N, (h, top) => {
    const p: Prim[] = [];
    for (const r of runs) {
      const bays = Math.max(1, Math.min(32, Math.round(r.len / 2.5)));
      const bay = r.len / bays;
      const at = (i: number, y: number, w: number): V3 => [r.o[0] + r.dir[0] * i * bay + r.out[0] * w, y, r.o[2] + r.dir[2] * i * bay + r.out[2] * w];
      for (let i = 0; i <= bays; i++) {
        for (const w of [0, 1]) {
          p.push({ t: "tube", a: at(i, 0, w), b: at(i, h, w) });
          if (i < bays) p.push({ t: "tube", a: at(i, h, w), b: at(i + 1, h, w) });
        }
        p.push({ t: "tube", a: at(i, h, 0), b: at(i, h, 1) });
        if (i < bays && i % 3 === 0) p.push({ t: "tube", a: at(i, 0, 1), b: at(i + 1, h, 1) });
      }
      if (top || bays < 40) {
        const a = at(0, h, 0.5), b = at(bays, h, 0.5);
        if (top) p.push({ t: "box", c: [(a[0] + b[0]) / 2, h, (a[2] + b[2]) / 2], s: [Math.abs(b[0] - a[0]) || 0.95, 0.05, Math.abs(b[2] - a[2]) || 0.95], color: C.board });
      }
    }
    return p;
  });
}

/** A stair or access tower: 2.5 × 2.5 m with a zigzag stair, or a plain tower. */
function scaffoldTower(parts: Part[], at: V3, height: number, N: Names, stair = false) {
  const s = 2.5;
  lifts(parts, height, N, (h, top) => {
    const p: Prim[] = [];
    const cs: V3[] = [[at[0] - s / 2, 0, at[2] - s / 2], [at[0] + s / 2, 0, at[2] - s / 2], [at[0] + s / 2, 0, at[2] + s / 2], [at[0] - s / 2, 0, at[2] + s / 2]];
    cs.forEach((c, i) => {
      const n = cs[(i + 1) % 4];
      p.push({ t: "tube", a: c, b: [c[0], h, c[2]] }, { t: "tube", a: [c[0], h, c[2]], b: [n[0], h, n[2]] });
    });
    p.push({ t: "tube", a: cs[0], b: [cs[1][0], h, cs[1][2]] });
    if (stair) p.push({ t: "box", c: [at[0], h / 2, at[2]], s: [s * 0.95, 0.06, 0.8], color: C.board });
    if (top || stair) p.push({ t: "box", c: [at[0], h, at[2]], s: [s, 0.05, s], color: C.board });
    return p;
  });
}

/** A birdcage: standards on a grid under the deck. */
function scaffoldGrid(parts: Part[], W: number, D: number, height: number, N: Names) {
  const nx = Math.max(2, Math.min(14, Math.round(W / 2.5)));
  const nz = Math.max(2, Math.min(10, Math.round(D / 2.5)));
  lifts(parts, height, N, (h, top) => {
    const p: Prim[] = [];
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= nz; j++) {
        const x = -W / 2 + (i * W) / nx, z = -D / 2 + (j * D) / nz;
        p.push({ t: "tube", a: [x, 0, z], b: [x, h, z] });
        if (i < nx) p.push({ t: "tube", a: [x, h, z], b: [x + W / nx, h, z] });
        if (j < nz) p.push({ t: "tube", a: [x, h, z], b: [x, h, z + D / nz] });
      }
    if (top) p.push({ t: "box", c: [0, h, 0], s: [W, 0.05, D], color: C.board });
    return p;
  });
}
