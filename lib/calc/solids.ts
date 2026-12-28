/* Simple solids for the insulation and heat-proofing 3D views: stepped rings and boxes
   that show each layer. Illustrative proportions, in metres-like display units. */
import type { InsInput } from "./insulation";
import type { RoofInput } from "./roof";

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
