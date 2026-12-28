/* Simple solids for the insulation and heat-proofing 3D views: stepped rings and boxes
   that show each layer. Illustrative proportions, in metres-like display units. */
import type { InsInput } from "./insulation";
import type { RoofInput } from "./roof";
import type { WpInput } from "./waterproof";
import type { FireInput } from "./fire";

export type Solid =
  | { t: "ring"; r0: number; r1: number; len: number; at: [number, number, number]; axis: "x" | "y"; color: number; open?: number; metal?: boolean }
  | { t: "box"; c: [number, number, number]; s: [number, number, number]; color: number; metal?: boolean; dots?: boolean };

const MATC = { rockwool: 0xd9b65f, calsil: 0xece6da, pir: 0xe8d58f, cellglass: 0x4b5563 };
const CLADC = { aluminium: 0xe5e9ee, stainless: 0xd3d8de, galvanised: 0xc3cad1 };
const STEEL = 0x7b8794;
const VB = 0x1e3a5f;

export function insSolids(i: InsInput, thickness: number, cold: boolean): Solid[] {
  const m = MATC[i.material], c = CLADC[i.cladding];
  const out: Solid[] = [];
  if (i.kind === "pipe" || i.kind === "equipment") {
    const rp = i.kind === "pipe" ? 0.35 : 0.9;
    const ri = rp + Math.min(0.5, Math.max(0.12, thickness / (i.kind === "pipe" ? 200 : 260)));
    const L = i.kind === "pipe" ? 7 : 6;
    out.push({ t: "ring", r0: rp * 0.82, r1: rp, len: L, at: [-L / 2, 1.5, 0], axis: "x", color: STEEL, metal: true });
    out.push({ t: "ring", r0: rp, r1: ri, len: L * 0.72, at: [-L / 2, 1.5, 0], axis: "x", color: m });
    if (cold) out.push({ t: "ring", r0: ri, r1: ri + 0.012, len: L * 0.55, at: [-L / 2, 1.5, 0], axis: "x", color: VB });
    out.push({ t: "ring", r0: ri + 0.012, r1: ri + 0.03, len: L * 0.5, at: [-L / 2, 1.5, 0], axis: "x", color: c, metal: true });
    return out;
  }
  if (i.kind === "tank") {
    const R = 2.2;
    const H = Math.min(6, Math.max(1.5, (R * 2 * i.height) / Math.max(1, i.diameter)));
    const t = Math.min(0.4, Math.max(0.1, thickness / 250));
    out.push({ t: "ring", r0: R - 0.06, r1: R, len: H, at: [0, 0, 0], axis: "y", color: STEEL, metal: true });
    out.push({ t: "ring", r0: R, r1: R + t, len: H, at: [0, 0, 0], axis: "y", color: m, open: 0.9 });
    out.push({ t: "ring", r0: R + t, r1: R + t + 0.03, len: H, at: [0, 0, 0], axis: "y", color: c, open: 1.5, metal: true });
    out.push({ t: "ring", r0: 0, r1: i.roof ? R + t + 0.03 : R, len: i.roof ? 0.08 + t : 0.06, at: [0, H, 0], axis: "y", color: i.roof ? c : STEEL, metal: true });
    return out;
  }
  // duct
  const asp = Math.min(2.4, Math.max(0.4, i.ductW / Math.max(100, i.ductH)));
  const w = 1.2 * Math.sqrt(asp), h = 1.2 / Math.sqrt(asp), t = Math.min(0.35, Math.max(0.08, thickness / 250)), L = 6;
  out.push({ t: "box", c: [0, 1.5, 0], s: [L, h, w], color: STEEL, metal: true });
  out.push({ t: "box", c: [-L * 0.14, 1.5, 0], s: [L * 0.72, h + 2 * t, w + 2 * t], color: m });
  out.push({ t: "box", c: [-L * 0.25, 1.5, 0], s: [L * 0.5, h + 2 * t + 0.06, w + 2 * t + 0.06], color: c, metal: true });
  return out;
}

export function roofSolids(r: RoofInput): Solid[] {
  const asp = Math.min(2.5, Math.max(0.4, r.length / Math.max(1, r.width)));
  const W = 6 * Math.sqrt(asp), D = 6 / Math.sqrt(asp);
  const board = { xps: 0x5b8fd1, eps: 0xeef1f4, pir: 0xe2cf86 }[r.board];
  const thick = Math.min(0.6, Math.max(0.15, r.thickness / 150));
  const spec: [number, number, boolean?][] =
    r.system === "boards"
      ? [[0.5, 0x9ca3af], [0.06, 0x111827], [thick, board], [0.03, 0xd1d5db], [0.15, 0xa8a29e, true]]
      : r.system === "foam"
        ? [[0.5, 0x9ca3af], [0.03, 0x92400e], [thick, 0xe9d8a6], [0.05, 0xf8fafc]]
        : [[0.5, 0x9ca3af], [0.03, 0x92400e], [0.04 + r.coats * 0.01, 0xffffff]];
  const out: Solid[] = [];
  let y = 0;
  spec.forEach(([th, color, dots], k) => {
    const shrink = k * 0.35; // each layer stepped back so all show
    out.push({ t: "box", c: [shrink / 2, y + th / 2, shrink / 2], s: [W - shrink, th, D - shrink], color, dots });
    y += th + 0.25;
  });
  if (r.parapet) {
    const ph = 0.6, pt = 0.15;
    out.push({ t: "box", c: [0, 0.5 + ph / 2, -D / 2 + pt / 2], s: [W, ph, pt], color: 0x6b7280 });
    out.push({ t: "box", c: [-W / 2 + pt / 2, 0.5 + ph / 2, 0], s: [pt, ph, D], color: 0x6b7280 });
  }
  return out;
}

/* ------------------------------------------------------- waterproofing / fire */

const WPC: Record<WpInput["system"], number> = { bitumen: 0x1f2937, pu: 0x9ca3af, pvc: 0xe5e7eb, crystalline: 0xa1a1aa, hdpe: 0xe7e5e4, cementitious: 0x93c5fd, liquid: 0x60a5fa, epoxy: 0x7dd3fc };
const CONC = 0x9ca3af;

export function wpSolids(w: WpInput): Solid[] {
  const m = WPC[w.system];
  const asp = Math.min(2.5, Math.max(0.4, w.length / Math.max(0.5, w.width)));
  const W = 6 * Math.sqrt(asp), D = 6 / Math.sqrt(asp);
  const out: Solid[] = [];
  if (w.area === "roof") {
    out.push({ t: "box", c: [0, 0.25, 0], s: [W, 0.5, D], color: CONC });
    out.push({ t: "box", c: [0.2, 0.75, 0.2], s: [W - 0.4, 0.08, D - 0.4], color: m });
    if (w.system !== "pvc") out.push({ t: "box", c: [0.5, 1.1, 0.5], s: [W - 1, 0.15, D - 1], color: 0xa8a29e, dots: true });
    if (w.parapet) {
      out.push({ t: "box", c: [0, 0.8, -D / 2 + 0.08], s: [W, 0.6, 0.16], color: 0x6b7280 });
      out.push({ t: "box", c: [-W / 2 + 0.08, 0.8, 0], s: [0.16, 0.6, D], color: 0x6b7280 });
    }
    return out;
  }
  if (w.area === "basement") {
    // walls on the near sides, so the membrane on their outer (soil) face faces the viewer
    const H = Math.min(5, Math.max(2, w.depth));
    out.push({ t: "box", c: [0, 0.2, 0], s: [W, 0.4, D], color: CONC });
    out.push({ t: "box", c: [0, 0.4 + H / 2, D / 2 - 0.15], s: [W, H, 0.3], color: CONC });
    out.push({ t: "box", c: [W / 2 - 0.15, 0.4 + H / 2, 0], s: [0.3, H, D], color: CONC });
    const o = w.system === "crystalline" ? 0.01 : 0.03;
    const mh = H * 0.82; // stepped down so the concrete shows above the membrane
    out.push({ t: "box", c: [0, 0.4 + mh / 2, D / 2 + o], s: [W + 0.12, mh, o * 2], color: m });
    out.push({ t: "box", c: [W / 2 + o, 0.4 + mh / 2, 0], s: [o * 2, mh, D], color: m });
    if (w.system !== "crystalline") out.push({ t: "box", c: [0, -0.03, 0], s: [W, 0.06, D], color: m });
    if (w.system === "bitumen") {
      out.push({ t: "box", c: [0, 0.4 + H * 0.3, D / 2 + 0.1], s: [W, H * 0.6, 0.06], color: 0xd4a373 });
    }
    return out;
  }
  if (w.area === "wet") {
    const H = 2.6, up = Math.min(H, Math.max(0.2, w.depth));
    out.push({ t: "box", c: [0, -0.1, 0], s: [W, 0.2, D], color: CONC });
    out.push({ t: "box", c: [0, 0.01, 0], s: [W, 0.02, D], color: m });
    out.push({ t: "box", c: [-W / 4, 0.04, 0], s: [W / 2, 0.04, D], color: 0xe2e8f0 });
    out.push({ t: "box", c: [0, H / 2, -D / 2 - 0.1], s: [W, H, 0.2], color: 0xcbd5e1 });
    out.push({ t: "box", c: [-W / 2 - 0.1, H / 2, 0], s: [0.2, H, D], color: 0x94a3b8 });
    out.push({ t: "box", c: [0, up / 2, -D / 2 + 0.01], s: [W, up, 0.02], color: m });
    out.push({ t: "box", c: [-W / 2 + 0.01, up / 2, 0], s: [0.02, up, D], color: m });
    return out;
  }
  const H = Math.min(4, Math.max(1.5, w.depth)), t = 0.25;
  out.push({ t: "box", c: [0, -t / 2, 0], s: [W + 2 * t, t, D + 2 * t], color: CONC });
  out.push({ t: "box", c: [0, H / 2, -D / 2 - t / 2], s: [W + 2 * t, H, t], color: CONC });
  out.push({ t: "box", c: [-W / 2 - t / 2, H / 2, 0], s: [t, H, D], color: CONC });
  out.push({ t: "box", c: [0, H * 0.175, D / 2 + t / 2], s: [W + 2 * t, H * 0.35, t], color: CONC });
  out.push({ t: "box", c: [W / 2 + t / 2, H * 0.175, 0], s: [t, H * 0.35, D], color: CONC });
  out.push({ t: "box", c: [0, 0.01, 0], s: [W, 0.02, D], color: m });
  out.push({ t: "box", c: [0, H / 2, -D / 2 + 0.01], s: [W, H, 0.02], color: m });
  out.push({ t: "box", c: [-W / 2 + 0.01, H / 2, 0], s: [0.02, H, D], color: m });
  return out;
}

export function fireSolids(f: FireInput, thickness: number): Solid[] {
  const coat = f.system === "cementitious" ? 0xd6d0c2 : 0xf3f4f6;
  const e = f.system === "cementitious" ? Math.min(0.12, Math.max(0.05, thickness / 300)) : 0.025;
  const ib = (x0: number, x1: number, d: number, color: number, metal = false): Solid[] => {
    const L = x1 - x0, cx = (x0 + x1) / 2, H = 0.9 + 2 * d, B = 0.6 + 2 * d, tf = 0.1 + 2 * d, tw = 0.07 + 2 * d, y = 1.5;
    return [
      { t: "box", c: [cx, y + H / 2 - tf / 2, 0], s: [L, tf, B], color, metal },
      { t: "box", c: [cx, y - H / 2 + tf / 2, 0], s: [L, tf, B], color, metal },
      { t: "box", c: [cx, y, 0], s: [L, H - 2 * tf, tw], color, metal },
    ];
  };
  return [...ib(-3.5, -0.5, e, coat), ...ib(-0.5, 0.8, 0.008, 0xb45309), ...ib(0.8, 2.5, 0, 0x8a96a3, true)];
}
