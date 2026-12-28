"use client";

import { memo, type ReactNode } from "react";
import type { WpInput, WpSystem } from "@/lib/calc/waterproof";
import type { FireInput } from "@/lib/calc/fire";

/* Cutaway drawings for waterproofing and fireproofing: illustrations (not to scale) that
   follow the inputs. Shared look with LayerDrawing.tsx. */

type V = [number, number, number];
type Label = { x: number; y: number; tx: number; ty: number; text: string };

function Labels({ list }: { list: Label[] }) {
  return (
    <g fontSize="13" fill="#e8edf2">
      {list.map((raw, k) => {
        // keep each label inside the drawing: estimate its width and slide it in from the edge
        const w = raw.text.length * 7;
        const right = raw.tx >= raw.x;
        const tx = right ? Math.min(raw.tx, 752 - w) : Math.max(raw.tx, w + 10);
        const l = { ...raw, tx: right && tx < raw.x ? raw.x + 8 : tx };
        return (
        <g key={k}>
          <path d={`M${l.x} ${l.y}L${l.tx} ${l.ty}`} stroke="#94a3b8" strokeWidth="1" fill="none" />
          <circle cx={l.x} cy={l.y} r="2.5" fill="#f59e0b" />
          <text x={l.tx + (l.tx >= l.x ? 6 : -6)} y={l.ty + 4} textAnchor={l.tx >= l.x ? "start" : "end"}>
            {l.text}
          </text>
        </g>
        );
      })}
    </g>
  );
}

const iso = (ox: number, oy: number) => (x: number, y: number, z: number): [number, number] => [ox + (x - z) * 0.866, oy + (x + z) * 0.5 - y];
const ptsOf = (P: (x: number, y: number, z: number) => [number, number], a: V[]) => a.map((p) => P(...p).join(",")).join(" ");

/** An axis-aligned box: top, front (+z) and right (+x) faces. */
function Box({ P, a, b, top, front, right, pattern }: { P: (x: number, y: number, z: number) => [number, number]; a: V; b: V; top: string; front: string; right: string; pattern?: string }) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b;
  const t: V[] = [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
  return (
    <g>
      <polygon points={ptsOf(P, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])} fill={front} />
      <polygon points={ptsOf(P, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]])} fill={right} />
      <polygon points={ptsOf(P, t)} fill={top} />
      {pattern && <polygon points={ptsOf(P, t)} fill={`url(#${pattern})`} />}
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <pattern id="w-tiles" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 0H22M0 0V22" stroke="#00000040" strokeWidth="1.5" />
      </pattern>
      <pattern id="w-gravel" width="9" height="9" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.6" fill="#57534e" />
        <circle cx="7" cy="7" r="1.2" fill="#d6d3d1" />
      </pattern>
      <pattern id="w-soil" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 7H14" stroke="#8b6b45" strokeWidth="2" />
      </pattern>
      <pattern id="w-rough" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.9" fill="#00000030" />
        <circle cx="5" cy="4.5" r="0.7" fill="#ffffff50" />
      </pattern>
    </defs>
  );
}

const MEMBRANE: Record<WpSystem, string> = {
  bitumen: "#1f2937",
  pu: "#9ca3af",
  pvc: "#e5e7eb",
  crystalline: "#a1a1aa",
  hdpe: "#e7e5e4",
  cementitious: "#93c5fd",
  liquid: "#60a5fa",
  epoxy: "#7dd3fc",
};
const CONCRETE = ["#9ca3af", "#6b7280", "#7c8591"];

/* ------------------------------------------------------------ waterproofing */

export const WaterDrawing = memo(function WaterDrawing({ w, layers, title }: { w: WpInput; layers: string[]; title: string }) {
  const m = MEMBRANE[w.system];
  const asp = Math.min(2.5, Math.max(0.4, w.length / Math.max(0.5, w.width)));

  if (w.area === "roof") {
    // exploded stack, layers given top-down
    const W = 190 * Math.sqrt(asp), D = 190 / Math.sqrt(asp);
    const P = iso(300, 160);
    const bottomUp = [...layers].reverse();
    const look = (name: string, k: number): { th: number; c: string; pat?: string } => {
      if (k === 0) return { th: 24, c: CONCRETE[0] };
      if (/primer/i.test(name) || /برايمر/.test(name)) return { th: 2, c: "#78350f" };
      if (/geotextile|جيوتكستايل/i.test(name)) return { th: 2, c: "#d1d5db" };
      if (/screed|tiles|top coat|لياسة|بلاط/i.test(name)) return { th: 7, c: "#a8a29e", pat: "w-gravel" };
      return { th: 4, c: m };
    };
    let y = -40;
    const drawn: ReactNode[] = [];
    const ly: number[] = [];
    bottomUp.forEach((n, k) => {
      const s = look(n, k);
      drawn.push(<Box key={k} P={P} a={[-W / 2, y, -D / 2]} b={[W / 2, y + s.th, D / 2]} top={s.c} front={k === 0 ? CONCRETE[1] : s.c} right={k === 0 ? CONCRETE[2] : s.c} pattern={s.pat} />);
      ly.push(y + s.th / 2);
      y += s.th + 15;
    });
    return (
      <svg viewBox="0 0 760 320" role="img" aria-label={title} className="block h-auto w-full">
        <Defs />
        {drawn}
        <Labels list={ly.map((yy, k) => ({ x: P(W / 2, yy, D / 2 - 8)[0], y: P(W / 2, yy, D / 2 - 8)[1], tx: 530, ty: 300 - k * (230 / Math.max(1, ly.length - 1)) - 10, text: bottomUp[k] }))} />
      </svg>
    );
  }

  if (w.area === "basement") {
    // section through the basement wall and slab
    const gl = 60, depth = Math.min(200, Math.max(110, w.depth * 40)), wallX = 300, wt = 34, slabT = 30;
    const bot = gl + depth;
    const hdpe = w.system === "hdpe", cryst = w.system === "crystalline";
    return (
      <svg viewBox="0 0 760 320" role="img" aria-label={title} className="block h-auto w-full">
        <Defs />
        <rect x="20" y={gl} width={wallX - 20} height={bot + slabT + 20 - gl} fill="#5b4632" />
        <rect x="20" y={gl} width={wallX - 20} height={bot + slabT + 20 - gl} fill="url(#w-soil)" />
        <rect x="20" y={bot + slabT} width="720" height="20" fill="#5b4632" />
        <rect x="20" y={bot + slabT} width="720" height="20" fill="url(#w-soil)" />
        <path d={`M20 ${gl}H${wallX}`} stroke="#a3e635" strokeWidth="3" />
        <path d={`M20 ${gl + depth * 0.55}H${wallX - 10}`} stroke="#38bdf8" strokeWidth="2" strokeDasharray="8 5" />
        <rect x={wallX + wt} y={gl - 20} width={400} height={bot - gl + 20} fill="#1f2933" />
        <rect x={wallX} y={gl - 20} width={wt} height={bot - gl + slabT + 20} fill={CONCRETE[0]} />
        <rect x={wallX} y={bot} width={420} height={slabT} fill={CONCRETE[0]} />
        {/* membrane on the soil side and under the slab */}
        {!cryst && <path d={`M${wallX - 3} ${gl - 4}V${bot + slabT + 3}H740`} stroke={m} strokeWidth="5" fill="none" />}
        {cryst && <path d={`M${wallX + 1} ${gl - 20}V${bot + slabT - 1}H740`} stroke={m} strokeWidth="4" fill="none" strokeDasharray="3 3" />}
        {!cryst && !hdpe && <rect x={wallX - 14} y={gl} width="8" height={bot - gl + slabT} fill="#d4a373" />}
        {hdpe && <rect x={wallX - 8} y={gl} width="3" height={bot - gl + slabT + 6} fill="#9ca3af" />}
        <Labels
          list={[
            { x: 120, y: gl - 2, tx: 60, ty: 26, text: layers[0] },
            ...layers.slice(1).map((n, k) => {
              const ax = [wallX - 10, wallX - 3, wallX + 2, wallX + 18][Math.min(3, k)];
              return { x: ax, y: gl + 40 + k * 28, tx: 470, ty: 40 + k * 46, text: n };
            }),
            { x: 150, y: gl + depth * 0.55, tx: 80, ty: bot + slabT + 12 - 30, text: "≈ GWT" },
          ]}
        />
      </svg>
    );
  }

  if (w.area === "wet") {
    // room corner: floor and two walls, membrane up the walls, tiles cut back
    const P = iso(330, 175);
    const W = 160 * Math.sqrt(asp), D = 160 / Math.sqrt(asp), H = 130, up = Math.min(H, Math.max(18, w.depth * 60));
    return (
      <svg viewBox="0 0 760 320" role="img" aria-label={title} className="block h-auto w-full">
        <Defs />
        {/* walls */}
        <polygon points={ptsOf(P, [[-W / 2, 0, -D / 2], [W / 2, 0, -D / 2], [W / 2, H, -D / 2], [-W / 2, H, -D / 2]])} fill="#cbd5e1" />
        <polygon points={ptsOf(P, [[-W / 2, 0, -D / 2], [-W / 2, 0, D / 2], [-W / 2, H, D / 2], [-W / 2, H, -D / 2]])} fill="#94a3b8" />
        <polygon points={ptsOf(P, [[-W / 2, 0, -D / 2], [W / 2, 0, -D / 2], [W / 2, up, -D / 2], [-W / 2, up, -D / 2]])} fill={m} opacity="0.9" />
        <polygon points={ptsOf(P, [[-W / 2, 0, -D / 2], [-W / 2, 0, D / 2], [-W / 2, up, D / 2], [-W / 2, up, -D / 2]])} fill={m} />
        {/* slab, membrane, tiles on part of the floor */}
        <Box P={P} a={[-W / 2, -16, -D / 2]} b={[W / 2, 0, D / 2]} top={m} front={CONCRETE[1]} right={CONCRETE[2]} />
        <polygon points={ptsOf(P, [[-W / 2, 0.5, -D / 2], [0, 0.5, -D / 2], [0, 0.5, D / 2], [-W / 2, 0.5, D / 2]])} fill="#e2e8f0" />
        <polygon points={ptsOf(P, [[-W / 2, 0.5, -D / 2], [0, 0.5, -D / 2], [0, 0.5, D / 2], [-W / 2, 0.5, D / 2]])} fill="url(#w-tiles)" />
        <ellipse cx={P(W / 4, 0, D / 6)[0]} cy={P(W / 4, 0, D / 6)[1]} rx="9" ry="5" fill="#111827" stroke="#f59e0b" strokeWidth="2" />
        <Labels
          list={[
            { x: P(-W / 4, 0.5, 0)[0], y: P(-W / 4, 0.5, 0)[1], tx: 120, ty: 290, text: layers[0] },
            { x: P(W / 3, 0, -D / 4)[0], y: P(W / 3, 0, -D / 4)[1], tx: 560, ty: 120, text: layers[2] ?? "" },
            { x: P(-W / 2, up / 2, 0)[0], y: P(-W / 2, up / 2, 0)[1], tx: 110, ty: 120, text: `${layers[2] ?? ""} ↑` },
            { x: P(W / 4, 0, D / 6)[0], y: P(W / 4, 0, D / 6)[1], tx: 560, ty: 230, text: layers[3] ?? "" },
            { x: P(W / 2, -10, D / 2)[0], y: P(W / 2, -10, D / 2)[1], tx: 560, ty: 280, text: layers[layers.length - 1] },
          ]}
        />
      </svg>
    );
  }

  // water tank: open concrete box, front and right walls cut low to show the lining
  const P = iso(330, 190);
  const W = 170 * Math.sqrt(asp), D = 170 / Math.sqrt(asp), H = Math.min(150, Math.max(70, w.depth * 35)), t = 12, cut = H * 0.35;
  return (
    <svg viewBox="0 0 760 320" role="img" aria-label={title} className="block h-auto w-full">
      <Defs />
      <Box P={P} a={[-W / 2 - t, -t, -D / 2 - t]} b={[W / 2 + t, 0, D / 2 + t]} top={CONCRETE[0]} front={CONCRETE[1]} right={CONCRETE[2]} />
      {/* back walls with lining on the inside */}
      <Box P={P} a={[-W / 2 - t, 0, -D / 2 - t]} b={[W / 2 + t, H, -D / 2]} top={CONCRETE[0]} front={m} right={CONCRETE[2]} />
      <Box P={P} a={[-W / 2 - t, 0, -D / 2]} b={[-W / 2, H, D / 2 + t]} top={CONCRETE[0]} front={CONCRETE[1]} right={m} />
      <polygon points={ptsOf(P, [[-W / 2, 0, -D / 2], [W / 2, 0, -D / 2], [W / 2, 0, D / 2], [-W / 2, 0, D / 2]])} fill={m} />
      <polygon points={ptsOf(P, [[-W / 2, H * 0.45, -D / 2], [W / 2, H * 0.45, -D / 2], [W / 2, H * 0.45, D / 2], [-W / 2, H * 0.45, D / 2]])} fill="#38bdf8" opacity="0.35" />
      {/* cut-down near walls */}
      <Box P={P} a={[-W / 2, 0, D / 2]} b={[W / 2 + t, cut, D / 2 + t]} top={CONCRETE[0]} front={CONCRETE[1]} right={CONCRETE[2]} />
      <Box P={P} a={[W / 2, 0, -D / 2]} b={[W / 2 + t, cut, D / 2]} top={CONCRETE[0]} front={CONCRETE[1]} right={CONCRETE[2]} />
      <Labels
        list={[
          { x: P(0, H * 0.45, 0)[0], y: P(0, H * 0.45, 0)[1], tx: 600, ty: 40, text: layers[0] },
          { x: P(0, H * 0.75, -D / 2)[0], y: P(0, H * 0.75, -D / 2)[1], tx: 150, ty: 40, text: layers[1] },
          { x: P(-W / 2, H * 0.3, -D / 2)[0], y: P(-W / 2, H * 0.3, -D / 2)[1], tx: 120, ty: 150, text: layers[2] ?? "" },
          { x: P(W / 2 + t, cut / 2, D / 4)[0], y: P(W / 2 + t, cut / 2, D / 4)[1], tx: 600, ty: 280, text: layers[layers.length - 1] },
        ]}
      />
    </svg>
  );
});

/* ------------------------------------------------------------ fireproofing */

export const FireDrawing = memo(function FireDrawing({ f, thickness, thick, layers, title }: { f: FireInput; thickness: number; thick: string; layers: string[]; title: string }) {
  const P = iso(380, 210);
  const Hh = 90, B = 60, tf = 10, tw = 7;
  const c = f.system === "cementitious" ? Math.min(14, Math.max(6, thickness * 0.4)) : Math.min(6, Math.max(2.5, thickness * 2));
  const coat = f.system === "cementitious" ? ["#d6d0c2", "#b5ad9b", "#c6bfae"] : f.exposure === "external" ? ["#e5e7eb", "#b6bcc5", "#cfd4da"] : ["#f3f4f6", "#c4c9d0", "#dde1e6"];
  const steel = ["#8a96a3", "#5d6a78", "#717e8c"];
  const primer = ["#b45309", "#7c2d12", "#9a3412"];
  // I-section along x, from x0 to x1, inflated by e on every face
  const ibeam = (x0: number, x1: number, e: number, col: string[], pat?: string, key?: string) => {
    const h = Hh + 2 * e, b = B + 2 * e, f1 = tf + 2 * e, w1 = tw + 2 * e;
    const y0 = -e;
    const I: [number, number][] = [
      [-b / 2, y0], [b / 2, y0], [b / 2, y0 + f1], [w1 / 2, y0 + f1], [w1 / 2, y0 + h - f1], [b / 2, y0 + h - f1], [b / 2, y0 + h], [-b / 2, y0 + h], [-b / 2, y0 + h - f1], [-w1 / 2, y0 + h - f1], [-w1 / 2, y0 + f1], [-b / 2, y0 + f1],
    ];
    const q = (a: V[]) => ptsOf(P, a);
    return (
      <g key={key}>
        {/* web front */}
        <polygon points={q([[x0, y0 + f1, w1 / 2], [x1, y0 + f1, w1 / 2], [x1, y0 + h - f1, w1 / 2], [x0, y0 + h - f1, w1 / 2]])} fill={col[1]} />
        {/* bottom flange top (front half) and front */}
        <polygon points={q([[x0, y0 + f1, w1 / 2], [x1, y0 + f1, w1 / 2], [x1, y0 + f1, b / 2], [x0, y0 + f1, b / 2]])} fill={col[0]} />
        <polygon points={q([[x0, y0, b / 2], [x1, y0, b / 2], [x1, y0 + f1, b / 2], [x0, y0 + f1, b / 2]])} fill={col[1]} />
        {/* top flange front and top */}
        <polygon points={q([[x0, y0 + h - f1, b / 2], [x1, y0 + h - f1, b / 2], [x1, y0 + h, b / 2], [x0, y0 + h, b / 2]])} fill={col[1]} />
        <polygon points={q([[x0, y0 + h, -b / 2], [x1, y0 + h, -b / 2], [x1, y0 + h, b / 2], [x0, y0 + h, b / 2]])} fill={col[0]} />
        {pat && <polygon points={q([[x0, y0 + h, -b / 2], [x1, y0 + h, -b / 2], [x1, y0 + h, b / 2], [x0, y0 + h, b / 2]])} fill={`url(#${pat})`} />}
        {/* end face */}
        <polygon points={I.map(([z, y]) => P(x1, y, z).join(",")).join(" ")} fill={col[2]} stroke="#00000030" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 760 320" role="img" aria-label={title} className="block h-auto w-full">
      <Defs />
      {ibeam(-260, -40, c, coat, f.system === "cementitious" ? "w-rough" : undefined, "c")}
      {ibeam(-40, 40, 0.8, primer, undefined, "p")}
      {ibeam(40, 150, 0, steel, undefined, "s")}
      <Labels
        list={[
          { x: P(-150, Hh + c, 0)[0], y: P(-150, Hh + c, 0)[1], tx: 150, ty: 40, text: layers[1] },
          { x: P(-40, Hh / 2, tw / 2 + c)[0], y: P(-40, Hh / 2, tw / 2 + c)[1], tx: 160, ty: 290, text: thick },
          { x: P(0, Hh, 0)[0], y: P(0, Hh, 0)[1], tx: 470, ty: 40, text: layers[layers.length - 2] },
          { x: P(100, Hh, 0)[0], y: P(100, Hh, 0)[1], tx: 620, ty: 90, text: layers[layers.length - 1] },
        ]}
      />
    </svg>
  );
});
