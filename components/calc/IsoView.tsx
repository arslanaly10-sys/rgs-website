"use client";

import { memo, useMemo } from "react";
import type { Context, Kind, Model, V3 } from "@/lib/calc/scaffold";

/* Isometric drawing of a scaffold model. Everything is drawn back to front, so tubes behind a
   building or tank are hidden by it and tubes in front sit over it. */

const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;
const proj = ([x, y, z]: V3): [number, number] => [(x - z) * C30, (x + z) * S30 - y];
const depth = ([x, , z]: V3) => x + z;

export const TUBE: Record<Kind, string> = { standard: "#e3f0ff", ledger: "#9cc4f5", transom: "#6f9ad6", brace: "#fbbf24", tie: "#7fa3d1" };
const WIDTH: Record<Kind, number> = { standard: 1.6, ledger: 1.2, transom: 1, brace: 1.2, tie: 1 };

type Item = { d: number; layer?: number; m?: V3; el: (key: number, s: number) => React.ReactNode };

function contextItems(c: Context): Item[] {
  const poly = (pts: V3[], fill: string, stroke = "#7fb6ff") => (k: number, s: number) => (
    <polygon key={k} points={pts.map((p) => proj(p).map((v) => v * s).join(",")).join(" ")} fill={fill} stroke={stroke} strokeWidth={0.8} />
  );
  if (c.type === "box" || c.type === "slab") {
    const [x0, y0, z0] = c.min;
    const [x1, y1, z1] = c.max;
    const solid = c.type === "box" ? "#12305a" : "#1a3d6e";
    const op = c.type === "slab" ? 0.45 : 1;
    return [
      { d: 0, el: poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c.type === "box" ? "#17396a" : "#22497f") },
      { d: depth([(x0 + x1) / 2, 0, (z0 + z1) / 2]), el: poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], solid) },
      { d: depth([x1, 0, (z0 + z1) / 2]), el: poly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], "#0e2649") },
    ].map((it, n) => ({ ...it, layer: 1, d: n, el: (k: number, sc: number) => <g key={k} opacity={op}>{it.el(k, sc)}</g> }));
  }
  if (c.type === "cylinder") {
    const { r, h } = c;
    const [cx, , cz] = c.centre;
    return [
      {
        d: depth([cx, 0, cz]),
        layer: 1,
        el: (k, s) => {
          const [ux, vy] = proj([cx, 0, cz]);
          const rx = r * Math.SQRT2 * C30 * s;
          const ry = r * Math.SQRT2 * S30 * s;
          const top = (vy - h) * s;
          const bottom = vy * s;
          const x = ux * s;
          return (
            <g key={k}>
              <path d={`M${x - rx},${top} L${x - rx},${bottom} A${rx},${ry} 0 0 0 ${x + rx},${bottom} L${x + rx},${top} Z`} fill="#12305a" stroke="#7fb6ff" strokeWidth={0.8} fillOpacity={0.85} />
              <ellipse cx={x} cy={top} rx={rx} ry={ry} fill="#17396a" stroke="#9cc4f5" strokeWidth={0.8} />
              {Array.from({ length: 4 }, (_, n) => (
                <path key={n} d={`M${x - rx},${top + ((n + 1) * (bottom - top)) / 5} A${rx},${ry} 0 0 0 ${x + rx},${top + ((n + 1) * (bottom - top)) / 5}`} fill="none" stroke="#4f86cc" strokeWidth={0.6} />
              ))}
            </g>
          );
        },
      },
    ];
  }
  // pipe rack: portal frames every 6 m with three pipe runs
  const items: Item[] = [];
  const z = c.z;
  for (let x = 0; x <= c.length + 0.01; x += 6) {
    for (const zz of [z - 1.5, z + 1.5]) items.push({ d: depth([x, 0, zz]), layer: 1, el: (k, s) => <line key={k} {...pl([x, 0, zz], [x, c.height * 0.8, zz], s)} stroke="#7fb6ff" strokeWidth={3} /> });
    items.push({ d: depth([x, 0, z]), layer: 1, el: (k, s) => <line key={k} {...pl([x, c.height * 0.8, z - 1.5], [x, c.height * 0.8, z + 1.5], s)} stroke="#7fb6ff" strokeWidth={3} /> });
  }
  for (const [dz, col] of [[-0.9, "#38bdf8"], [0, "#7fb6ff"], [0.9, "#a5b4fc"]] as [number, string][])
    items.push({ d: depth([c.length / 2, 0, z + dz]) - 3, layer: 1, el: (k, s) => <line key={k} {...pl([0, c.height * 0.8 + 0.35, z + dz], [c.length, c.height * 0.8 + 0.35, z + dz], s)} stroke={col} strokeWidth={5} strokeLinecap="round" /> });
  return items;
}

const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const pl = (a: V3, b: V3, s: number) => {
  const [x1, y1] = proj(a);
  const [x2, y2] = proj(b);
  return { x1: x1 * s, y1: y1 * s, x2: x2 * s, y2: y2 * s };
};

function IsoViewInner({ model, label }: { model: Model; label: string }) {
  const svg = useMemo(() => {
    const pts: [number, number][] = [];
    const add = (p: V3) => pts.push(proj(p));
    model.tubes.forEach((t) => (add(t.a), add(t.b)));
    model.context.forEach((c) => {
      if (c.type === "box" || c.type === "slab") {
        const [x0, y0, z0] = c.min;
        const [x1, y1, z1] = c.max;
        [[x0, y0, z0], [x1, y1, z1], [x0, y1, z1], [x1, y0, z0], [x1, y1, z0], [x0, y0, z1]].forEach((p) => add(p as V3));
      } else if (c.type === "cylinder") {
        add([c.centre[0] - c.r, c.h, c.centre[2] + c.r]);
        add([c.centre[0] + c.r, 0, c.centre[2] - c.r]);
      } else add([c.length, c.height, c.z - 1.5]);
    });
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    // scale so the longest side is about 1000 units; line widths stay constant on screen
    const s = 1000 / Math.max(maxX - minX, maxY - minY, 1);
    const pad = 24;
    const vb = `${minX * s - pad} ${minY * s - pad} ${(maxX - minX) * s + pad * 2} ${(maxY - minY) * s + pad * 2}`;

    const items: Item[] = [];
    model.context.forEach((c) => items.push(...contextItems(c)));
    model.nets.forEach((q) =>
      items.push({ d: depth([(q[0][0] + q[1][0]) / 2, 0, (q[0][2] + q[1][2]) / 2]) + 0.4, m: [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[2][1]) / 2, (q[0][2] + q[1][2]) / 2], el: (k, sc) => <polygon key={k} points={q.map((p) => proj(p).map((v) => v * sc).join(",")).join(" ")} fill="#34d399" fillOpacity={0.1} stroke="none" /> }),
    );
    model.boards.forEach((b) =>
      items.push({ d: (depth(b.c[0]) + depth(b.c[2])) / 2, m: mid(b.c[0], b.c[2]), el: (k, sc) => <polygon key={k} points={b.c.map((p) => proj(p).map((v) => v * sc).join(",")).join(" ")} fill="#f59e0b" fillOpacity={0.55} stroke="#fbbf24" strokeWidth={0.6} /> }),
    );
    model.stairs.forEach(([a, b]) => items.push({ d: (depth(a) + depth(b)) / 2 + 0.05, m: mid(a, b), el: (k, sc) => <line key={k} {...pl(a, b, sc)} stroke="#f59e0b" strokeWidth={3} /> }));
    model.tubes.forEach((t) => items.push({ d: (depth(t.a) + depth(t.b)) / 2 + (t.k === "standard" ? 0.02 : 0), m: mid(t.a, t.b), el: (k, sc) => <line key={k} {...pl(t.a, t.b, sc)} stroke={TUBE[t.k]} strokeWidth={WIDTH[t.k]} strokeLinecap="round" pathLength={1} className="bpd" style={{ animationDelay: `${Math.min(900, (t.a[1] + t.b[1]) * 22)}ms` }} /> }));
    // Scaffold parts in front of the main structure (on its visible +x / +z sides, or above it) are drawn
    // after it; parts behind it are drawn first and so are hidden by it.
    const main = model.context[0];
    const front = (m: V3): boolean => {
      if (!main) return true;
      if (main.type === "box") return m[2] > main.max[2] - 0.05 || m[0] > main.max[0] - 0.05 || m[1] > main.max[1] + 0.05;
      if (main.type === "cylinder") return depth(m) > depth(main.centre) || m[1] > main.h + 0.05;
      if (main.type === "rack") return m[2] > main.z;
      return true; // slab: see-through, drawn under the scaffold
    };
    items.forEach((it) => {
      if (it.layer === undefined) it.layer = it.m && !front(it.m) ? 0 : 2;
    });
    if (main?.type === "slab") items.forEach((it) => it.layer === 1 && (it.layer = 3));
    items.sort((a, b) => a.layer! - b.layer! || a.d - b.d);
    return { vb, els: items.map((it, k) => it.el(k, s)), s };
  }, [model]);

  return (
    <svg key={svg.vb} viewBox={svg.vb} className="bp-draw h-auto max-h-[420px] w-full" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      {svg.els}
    </svg>
  );
}

export const IsoView = memo(IsoViewInner);
