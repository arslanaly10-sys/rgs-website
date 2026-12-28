"use client";

import { memo, type ReactNode } from "react";
import type { InsInput, InsMaterial } from "@/lib/calc/insulation";
import type { BoardType, RoofInput } from "@/lib/calc/roof";

/* Cutaway drawings for insulation and heat-proofing. They are illustrations (not to scale)
   that follow the inputs: the item, its proportions, the material, thickness and layers. */

export const MAT: Record<InsMaterial, [string, string]> = {
  rockwool: ["#d9b65f", "#b8923c"],
  calsil: ["#ece6da", "#c9c0ae"],
  pir: ["#e8d58f", "#c7b263"],
  cellglass: ["#4b5563", "#343c47"],
};
export const CLAD: Record<InsInput["cladding"], [string, string]> = {
  aluminium: ["#e5e9ee", "#9aa5b1"],
  stainless: ["#d3d8de", "#858f9b"],
  galvanised: ["#c3cad1", "#7d8792"],
};
const STEEL: [string, string] = ["#7b8794", "#4b5563"];
const VB = "#1e3a5f";

type Label = { x: number; y: number; tx: number; ty: number; text: string };

function Grad({ id, c }: { id: string; c: [string, string] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={c[0]} />
      <stop offset="0.55" stopColor={c[0]} />
      <stop offset="1" stopColor={c[1]} />
    </linearGradient>
  );
}

function Labels({ list }: { list: Label[] }) {
  return (
    <g fontSize="13" fontFamily="inherit" fill="#e8edf2">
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

function Frame({ label, children, h = 300 }: { label: string; children: ReactNode; h?: number }) {
  return (
    <svg viewBox={`0 0 760 ${h}`} role="img" aria-label={label} className="block h-auto w-full">
      {children}
    </svg>
  );
}

/* A horizontal cylinder from x0 to x1 (axis at cy, radius r), seen from the right. */
function cyl(id: string, x0: number, x1: number, cy: number, r: number, k = 0.32) {
  const rx = r * k;
  return (
    <g>
      <path d={`M${x0} ${cy - r}H${x1}A${rx} ${r} 0 0 1 ${x1} ${cy + r}H${x0}Z`} fill={`url(#${id})`} />
    </g>
  );
}
const face = (x: number, cy: number, r: number, fill: string, k = 0.32, stroke?: string) => <ellipse cx={x} cy={cy} rx={r * k} ry={r} fill={fill} stroke={stroke} strokeWidth={stroke ? 1 : 0} />;

export type InsLabels = { base: string; ins: string; vb: string; clad: string; thick: (mm: number) => string; title: string };

export const InsDrawing = memo(function InsDrawing({ i, thickness, layers, cold, L }: { i: InsInput; thickness: number; layers: number; cold: boolean; L: InsLabels }) {
  const m = MAT[i.material];
  const c = CLAD[i.cladding];
  const defs = (
    <defs>
      <Grad id="g-steel" c={STEEL} />
      <Grad id="g-ins" c={m} />
      <Grad id="g-clad" c={c} />
      <pattern id="p-fibre" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path d="M0 4H8" stroke={m[1]} strokeWidth="1" opacity="0.6" />
      </pattern>
    </defs>
  );

  if (i.kind === "pipe" || i.kind === "equipment") {
    const vessel = i.kind === "equipment";
    const cy = 150;
    const rp = vessel ? 62 : 34;
    const ri = rp + Math.min(vessel ? 42 : 46, Math.max(12, thickness * (vessel ? 0.32 : 0.45)));
    const rc = ri + 4;
    const [x0, xc, xi, xp] = vessel ? [70, 320, 420, 520] : [40, 300, 400, 520];
    const bands = [];
    for (let x = x0 + 50; x < xc - 10; x += 60) bands.push(<path key={x} d={`M${x} ${cy - rc}A${rc * 0.32} ${rc} 0 0 1 ${x} ${cy + rc}`} stroke={c[1]} strokeWidth="2.5" fill="none" />);
    const labels: Label[] = [
      { x: xc - 60, y: cy - rc + 6, tx: xc - 110, ty: 30, text: L.clad },
      { x: (xc + xi) / 2, y: cy - (ri + rp) / 2, tx: (xc + xi) / 2 + 20, ty: 30, text: `${L.ins} · ${L.thick(thickness)}` },
      { x: (xi + xp) / 2 + 20, y: cy - rp + 8, tx: (xi + xp) / 2 + 40, ty: 270, text: L.base },
    ];
    if (cold) labels.push({ x: xc + 4, y: cy + ri - 6, tx: xc - 40, ty: 272, text: L.vb });
    return (
      <Frame label={L.title}>
        {defs}
        {vessel && <ellipse cx={x0} cy={cy} rx={rc * 0.55} ry={rc} fill={c[1]} />}
        {cyl("g-clad", x0, xc, cy, rc)}
        {bands}
        {face(xc, cy, rc, c[1])}
        {cyl("g-ins", xc, xi, cy, ri)}
        <rect x={xc} y={cy - ri} width={xi - xc} height={ri * 2} fill="url(#p-fibre)" opacity={i.material === "rockwool" ? 0.8 : 0.25} />
        {cold && face(xc + 1, cy, ri + 1.5, "none", 0.32, VB)}
        {face(xi, cy, ri, m[0], 0.32, m[1])}
        {layers > 1 && face(xi, cy, (ri + rp) / 2, "none", 0.32, m[1])}
        {cyl("g-steel", xi, xp, cy, rp)}
        {face(xi, cy, rp, STEEL[1])}
        {vessel ? <ellipse cx={xp} cy={cy} rx={rp * 0.55} ry={rp} fill={STEEL[0]} stroke={STEEL[1]} /> : <>{face(xp, cy, rp, STEEL[1])}{face(xp, cy, rp * 0.82, "#1f2933")}</>}
        <Labels list={labels} />
      </Frame>
    );
  }

  if (i.kind === "tank") {
    const ratio = Math.min(1.5, Math.max(0.4, i.height / Math.max(1, i.diameter)));
    const cx = 250, rx = 150, ry = 40, top = 70, H = Math.round(150 * ratio + 40), bot = top + H;
    const win = { x0: cx - 10, x1: cx + 80, y0: top + H * 0.3, y1: top + H * 0.75 };
    const t = Math.min(26, Math.max(10, thickness * 0.22));
    const seams = [];
    for (let a = -0.85; a <= 0.86; a += 0.34) seams.push(<path key={a} d={`M${cx + rx * a} ${top + ry * Math.sqrt(1 - a * a)}V${bot + ry * Math.sqrt(1 - a * a)}`} stroke={c[1]} strokeWidth="1" opacity="0.7" />);
    const courses = [];
    for (let y = top + 45; y < bot; y += 45) courses.push(<path key={y} d={`M${cx - rx} ${y}A${rx} ${ry} 0 0 0 ${cx + rx} ${y}`} stroke={c[1]} strokeWidth="2.5" fill="none" />);
    return (
      <Frame label={L.title} h={Math.max(300, bot + ry + 30)}>
        {defs}
        <linearGradient id="g-tank" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={c[1]} />
          <stop offset="0.45" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </linearGradient>
        <path d={`M${cx - rx} ${top}V${bot}A${rx} ${ry} 0 0 0 ${cx + rx} ${bot}V${top}Z`} fill="url(#g-tank)" />
        {seams}
        {courses}
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={i.roof ? c[0] : STEEL[0]} stroke={c[1]} />
        {!i.roof && <ellipse cx={cx} cy={top} rx={rx - 8} ry={ry - 3} fill="none" stroke={STEEL[1]} />}
        {/* cutaway window: cladding, insulation, steel shell */}
        <rect x={win.x0} y={win.y0} width={win.x1 - win.x0} height={win.y1 - win.y0} fill={STEEL[0]} />
        <rect x={win.x0} y={win.y0} width={(win.x1 - win.x0) * 0.62} height={win.y1 - win.y0} fill={m[0]} />
        <rect x={win.x0} y={win.y0} width={(win.x1 - win.x0) * 0.62} height={win.y1 - win.y0} fill="url(#p-fibre)" opacity="0.6" />
        <path d={`M${win.x0} ${win.y0}h${t}v${win.y1 - win.y0}h${-t}`} fill={m[1]} opacity="0.5" />
        {cold && <path d={`M${win.x0 + (win.x1 - win.x0) * 0.62} ${win.y0}V${win.y1}`} stroke={VB} strokeWidth="3" />}
        <rect x={win.x0} y={win.y0} width={win.x1 - win.x0} height={win.y1 - win.y0} fill="none" stroke={c[1]} strokeWidth="2" />
        <Labels
          list={[
            { x: cx - 90, y: top + 90, tx: 440, ty: 40, text: L.clad },
            { x: win.x0 + 20, y: (win.y0 + win.y1) / 2, tx: 440, ty: (win.y0 + win.y1) / 2 - 20, text: `${L.ins} · ${L.thick(thickness)}` },
            { x: win.x1 - 12, y: win.y1 - 15, tx: 440, ty: win.y1 + 20, text: L.base },
            ...(cold ? [{ x: win.x0 + (win.x1 - win.x0) * 0.62, y: win.y0 + 12, tx: 440, ty: win.y0 - 10, text: L.vb }] : []),
          ]}
        />
      </Frame>
    );
  }

  // duct: isometric box with stepped layers at the near end
  const P = (x: number, y: number, z: number): [number, number] => [250 + (x - z) * 0.866, 205 + (x + z) * 0.5 - y];
  const poly = (pts: [number, number, number][], fill: string, stroke?: string) => <polygon points={pts.map((p) => P(...p).join(",")).join(" ")} fill={fill} stroke={stroke} strokeWidth={stroke ? 1 : 0} />;
  const asp = Math.min(2.4, Math.max(0.4, i.ductW / Math.max(100, i.ductH)));
  const h = 90 / Math.sqrt(asp), w = 90 * Math.sqrt(asp);
  const t = Math.min(26, Math.max(8, thickness * 0.3));
  const box = (x0: number, x1: number, W: number, Hh: number, top: string, side: string, end: string) => (
    <g>
      {poly([[x0, Hh, -W / 2], [x1, Hh, -W / 2], [x1, Hh, W / 2], [x0, Hh, W / 2]], top)}
      {poly([[x0, 0, W / 2], [x1, 0, W / 2], [x1, Hh, W / 2], [x0, Hh, W / 2]], side)}
      {poly([[x1, 0, -W / 2], [x1, 0, W / 2], [x1, Hh, W / 2], [x1, Hh, -W / 2]], end)}
    </g>
  );
  const o = (n: number) => -n; // grow outwards
  return (
    <Frame label={L.title}>
      {defs}
      <g>
        {box(-120, 40, w + 2 * t + 4, h + 2 * t + 4, c[0], c[1], c[1])}
        {[-90, -50, -10, 30].map((x) => (
          <polyline key={x} points={[P(x, 0, (w + 2 * t + 4) / 2), P(x, h + 2 * t + 4, (w + 2 * t + 4) / 2), P(x, h + 2 * t + 4, -(w + 2 * t + 4) / 2)].map((p) => p.join(",")).join(" ")} stroke={c[1]} strokeWidth="2" fill="none" opacity="0.8" />
        ))}
        <g transform={`translate(0 ${o(0)})`}>{box(40, 110, w + 2 * t, h + 2 * t, m[0], m[1], m[0])}</g>
        {cold && poly([[41, 0, (w + 2 * t) / 2], [41, h + 2 * t, (w + 2 * t) / 2], [41, h + 2 * t, -(w + 2 * t) / 2]], "none", VB)}
        {box(110, 180, w, h, STEEL[0], STEEL[1], "#1f2933")}
      </g>
      <Labels
        list={[
          { x: P(-60, h + 2 * t + 4, 0)[0], y: P(-60, h + 2 * t + 4, 0)[1], tx: 90, ty: 30, text: L.clad },
          { x: P(75, h + 2 * t, 0)[0], y: P(75, h + 2 * t, 0)[1], tx: 470, ty: 40, text: `${L.ins} · ${L.thick(thickness)}` },
          { x: P(145, h, w / 2 - 10)[0], y: P(145, h / 2, w / 2)[1], tx: 520, ty: 270, text: L.base },
          ...(cold ? [{ x: P(41, h / 2, (w + 2 * t) / 2)[0], y: P(41, h / 2, (w + 2 * t) / 2)[1], tx: 150, ty: 285, text: L.vb }] : []),
        ]}
      />
    </Frame>
  );
});

/* ---------------------------------------------------------------- roof */

const BOARD: Record<BoardType, string> = { xps: "#5b8fd1", eps: "#eef1f4", pir: "#e2cf86" };

export const RoofDrawing = memo(function RoofDrawing({ r, layers, title }: { r: RoofInput; layers: string[]; title: string }) {
  const asp = Math.min(2.5, Math.max(0.4, r.length / Math.max(1, r.width)));
  const W = 190 * Math.sqrt(asp), D = 190 / Math.sqrt(asp);
  const P = (x: number, y: number, z: number): [number, number] => [300 + (x - z) * 0.866, 160 + (x + z) * 0.5 - y];
  const pts = (a: [number, number, number][]) => a.map((p) => P(...p).join(",")).join(" ");
  const slab = (y: number, th: number, top: string, side: string, key: number, pattern?: string) => (
    <g key={key}>
      <polygon points={pts([[-W / 2, y, D / 2], [W / 2, y, D / 2], [W / 2, y + th, D / 2], [-W / 2, y + th, D / 2]])} fill={side} />
      <polygon points={pts([[W / 2, y, -D / 2], [W / 2, y, D / 2], [W / 2, y + th, D / 2], [W / 2, y + th, -D / 2]])} fill={side} opacity="0.8" />
      <polygon points={pts([[-W / 2, y + th, -D / 2], [W / 2, y + th, -D / 2], [W / 2, y + th, D / 2], [-W / 2, y + th, D / 2]])} fill={top} />
      {pattern && <polygon points={pts([[-W / 2, y + th, -D / 2], [W / 2, y + th, -D / 2], [W / 2, y + th, D / 2], [-W / 2, y + th, D / 2]])} fill={`url(#${pattern})`} />}
    </g>
  );
  // bottom-up layer specs
  type L = { th: number; top: string; side: string; pattern?: string };
  const spec: L[] =
    r.system === "boards"
      ? [
          { th: 26, top: "#9ca3af", side: "#6b7280" },
          { th: 4, top: "#111827", side: "#111827" },
          { th: Math.min(30, Math.max(8, r.thickness * 0.3)), top: BOARD[r.board], side: BOARD[r.board], pattern: "p-joints" },
          { th: 2, top: "#d1d5db", side: "#9ca3af" },
          { th: 8, top: "#a8a29e", side: "#78716c", pattern: "p-gravel" },
        ]
      : r.system === "foam"
        ? [
            { th: 26, top: "#9ca3af", side: "#6b7280" },
            { th: 2, top: "#92400e", side: "#78350f" },
            { th: Math.min(30, Math.max(8, r.thickness * 0.3)), top: "#e9d8a6", side: "#d4bf84" },
            { th: 3, top: "#f8fafc", side: "#cbd5e1" },
          ]
        : [
            { th: 26, top: "#9ca3af", side: "#6b7280" },
            { th: 2, top: "#92400e", side: "#78350f" },
            { th: 2 + r.coats, top: "#ffffff", side: "#e2e8f0" },
          ];
  const gap = 16;
  let y = -40;
  const drawn: ReactNode[] = [];
  const labelY: number[] = [];
  spec.forEach((s, k) => {
    drawn.push(slab(y, s.th, s.top, s.side, k, s.pattern));
    if (k === 0 && r.parapet) {
      const y0 = y + s.th, ph = 16;
      drawn.push(
        <g key="parapet">
          <polygon points={pts([[-W / 2, y0, -D / 2], [W / 2, y0, -D / 2], [W / 2, y0 + ph, -D / 2], [-W / 2, y0 + ph, -D / 2]])} fill="#6b7280" />
          <polygon points={pts([[-W / 2, y0, -D / 2], [-W / 2, y0, D / 2], [-W / 2, y0 + ph, D / 2], [-W / 2, y0 + ph, -D / 2]])} fill="#4b5563" />
          <polyline points={pts([[-W / 2, y0 + ph, D / 2], [-W / 2, y0 + ph, -D / 2], [W / 2, y0 + ph, -D / 2]])} fill="none" stroke="#f59e0b" strokeWidth="2" />
        </g>,
      );
    }
    labelY.push(y + s.th / 2);
    y += s.th + gap;
  });
  const names = [...layers].reverse(); // layers come top-down
  return (
    <svg viewBox="0 0 760 320" role="img" aria-label={title} className="block h-auto w-full">
      <defs>
        <pattern id="p-joints" width="40" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 0H40M0 0V24" stroke="#00000033" strokeWidth="1" />
        </pattern>
        <pattern id="p-gravel" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill="#57534e" />
          <circle cx="7" cy="7" r="1.2" fill="#d6d3d1" />
        </pattern>
      </defs>
      {drawn}

      <Labels list={labelY.map((ly, k) => ({ x: P(W / 2, ly, D / 2 - 8)[0], y: P(W / 2, ly, D / 2 - 8)[1], tx: 520, ty: 300 - k * 46 - 20, text: names[k] ?? "" }))} />
    </svg>
  );
});
