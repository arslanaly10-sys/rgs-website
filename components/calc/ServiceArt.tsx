import type { Service } from "@/content/calc";

/*
 * Blueprint line art for each service card: isometric drawings on navy grid paper. Lines draw
 * themselves in (the .bp-draw animation) and the key part lights amber when the card is hovered.
 * Plain SVG, no script, so it costs nothing at start-up.
 */
const BLUE = "#8cc8ff";
const SOFT = "#4f86cc";

// isometric projection of a point (x along, y up, z out) into the 200 × 120 tile
const P = (x: number, y: number, z: number): [number, number] => [100 + (x - z) * 0.866, 92 + (x + z) * 0.5 - y];
const pts = (...p: [number, number, number][]) => p.map((q) => P(...q).map((v) => v.toFixed(1)).join(",")).join(" ");
const ln = (a: [number, number, number], b: [number, number, number]) => {
  const [x1, y1] = P(...a), [x2, y2] = P(...b);
  return { x1, y1, x2, y2 };
};

type L = { a: [number, number, number]; b: [number, number, number]; hot?: boolean; w?: number };

function Lines({ list, delay = 0 }: { list: L[]; delay?: number }) {
  return (
    <>
      {list.map((l, i) => (
        <line
          key={i}
          {...ln(l.a, l.b)}
          pathLength={1}
          className={`bpd ${l.hot ? "svc-hot" : ""}`}
          stroke={l.hot ? "#fbbf24" : BLUE}
          strokeWidth={l.w ?? 1.2}
          strokeLinecap="round"
          style={{ animationDelay: `${delay + i * 35}ms` }}
        />
      ))}
    </>
  );
}

function Scaffold() {
  const L: L[] = [];
  // a 3-bay, 3-lift run in front of a wall
  for (let x = -45; x <= 45; x += 30) L.push({ a: [x, 0, 10], b: [x, 66, 10] }, { a: [x, 0, 24], b: [x, 66, 24] });
  for (let y = 22; y <= 66; y += 22) for (const z of [10, 24]) L.push({ a: [-45, y, z], b: [45, y, z], w: 1 });
  for (let x = -45; x <= 45; x += 30) for (let y = 22; y <= 66; y += 22) L.push({ a: [x, y, 10], b: [x, y, 24], w: 0.9 });
  [[-45, 0, -15, 22], [-15, 22, 15, 44], [15, 44, 45, 66]].forEach(([x0, y0, x1, y1]) => L.push({ a: [x0, y0, 24], b: [x1, y1, 24], hot: true, w: 1.4 }));
  return (
    <>
      <polygon points={pts([-55, 0, 0], [55, 0, 0], [55, 80, 0], [-55, 80, 0])} fill="#12305a" fillOpacity={0.5} stroke={SOFT} strokeWidth={0.8} />
      {[22, 44, 66].map((y) => (
        <polygon key={y} className="svc-hot-fill" points={pts([-45, y, 10], [45, y, 10], [45, y, 24], [-45, y, 24])} fill="#fbbf24" fillOpacity={0.18} />
      ))}
      <Lines list={L} />
    </>
  );
}

function Pipe() {
  // a pipe along x, stepped back to show steel, insulation and cladding
  const ring = (x: number, r: number, cls: string, color: string, d: number) => {
    const [cx, cy] = P(x, 40, 0);
    return <ellipse key={`${x}${r}`} cx={cx} cy={cy} rx={r * 0.55} ry={r} transform={`rotate(-30 ${cx} ${cy})`} fill="none" stroke={color} strokeWidth={1.2} pathLength={1} className={`bpd ${cls}`} style={{ animationDelay: `${d}ms` }} />;
  };
  const side = (x0: number, x1: number, r: number, color: string, d: number, cls = "") =>
    [-1, 1].map((s) => <line key={`${x0}${r}${s}`} {...ln([x0, 40 + s * r * 0.87, s * r * 0.5], [x1, 40 + s * r * 0.87, s * r * 0.5])} stroke={color} strokeWidth={1.2} pathLength={1} className={`bpd ${cls}`} style={{ animationDelay: `${d}ms` }} />);
  return (
    <>
      {side(-70, -10, 26, BLUE, 0)}
      {ring(-10, 26, "", BLUE, 120)}
      {side(-10, 25, 19, "#fbbf24", 220, "svc-hot")}
      {ring(25, 19, "svc-hot", "#fbbf24", 320)}
      {[-2, 6, 14].map((x, i) => (
        <line key={x} {...ln([x, 22, -10], [x + 8, 58, 10])} stroke="#fbbf24" strokeOpacity={0.6} strokeWidth={0.8} pathLength={1} className="bpd svc-hot" style={{ animationDelay: `${380 + i * 60}ms` }} />
      ))}
      {side(25, 62, 11, SOFT, 420)}
      {ring(62, 11, "", SOFT, 520)}
      {[-60, -45, -30].map((x, i) => ring(x, 26, "", SOFT, 560 + i * 60))}
    </>
  );
}

function Roof() {
  const strips = [-40, -20, 0, 20];
  return (
    <>
      <polygon points={pts([-55, 20, -30], [55, 20, -30], [55, 20, 30], [-55, 20, 30])} fill="#12305a" fillOpacity={0.55} stroke={BLUE} strokeWidth={1.2} />
      <polygon points={pts([-55, 0, 30], [55, 0, 30], [55, 20, 30], [-55, 20, 30])} fill="#0e2649" stroke={SOFT} strokeWidth={0.8} />
      <polygon points={pts([55, 0, -30], [55, 0, 30], [55, 20, 30], [55, 20, -30])} fill="#0b1d38" stroke={SOFT} strokeWidth={0.8} />
      {strips.map((x, i) => (
        <polygon key={x} className="bpd svc-hot" pathLength={1} points={pts([x, 20.5, -30], [x + 22, 20.5, -30], [x + 22, 20.5, 30], [x, 20.5, 30])} fill="#fbbf24" fillOpacity={0.12 + i * 0.05} stroke="#fbbf24" strokeWidth={1} style={{ animationDelay: `${200 + i * 140}ms` }} />
      ))}
      {[[-30, 62], [5, 74], [38, 58]].map(([x, y], i) => {
        const [cx, cy] = P(x, y, -10);
        return <path key={i} d={`M${cx} ${cy - 9}C${cx + 5} ${cy - 2} ${cx + 5} ${cy + 4} ${cx} ${cy + 4}S${cx - 5} ${cy - 2} ${cx} ${cy - 9}Z`} fill="none" stroke={BLUE} strokeWidth={1.2} pathLength={1} className="bpd" style={{ animationDelay: `${700 + i * 90}ms` }} />;
      })}
    </>
  );
}

function Heat() {
  const [sx, sy] = [150, 26];
  return (
    <>
      <polygon points={pts([-50, 20, -28], [50, 20, -28], [50, 20, 28], [-50, 20, 28])} fill="#12305a" fillOpacity={0.55} stroke={BLUE} strokeWidth={1.2} />
      <polygon points={pts([-50, 0, 28], [50, 0, 28], [50, 20, 28], [-50, 20, 28])} fill="#0e2649" stroke={SOFT} strokeWidth={0.8} />
      <polygon points={pts([50, 0, -28], [50, 0, 28], [50, 20, 28], [50, 20, -28])} fill="#0b1d38" stroke={SOFT} strokeWidth={0.8} />
      <polygon className="svc-hot" points={pts([-50, 26, -28], [50, 26, -28], [50, 26, 28], [-50, 26, 28])} fill="#fbbf24" fillOpacity={0.14} stroke="#fbbf24" strokeWidth={1} strokeDasharray="3 3" />
      <circle cx={sx} cy={sy} r={9} fill="none" stroke="#fbbf24" strokeWidth={1.4} pathLength={1} className="bpd svc-hot" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={sx + Math.cos(a) * 13} y1={sy + Math.sin(a) * 13} x2={sx + Math.cos(a) * 18} y2={sy + Math.sin(a) * 18} stroke="#fbbf24" strokeWidth={1.2} strokeLinecap="round" pathLength={1} className="bpd svc-hot" style={{ animationDelay: `${i * 40}ms` }} />;
      })}
      {[0, 1, 2].map((i) => {
        const [x, y] = P(-20 + i * 22, 26, 0);
        return <path key={i} d={`M${sx - 14 - i * 6} ${sy + 10 + i * 4}L${x} ${y}L${x - 18} ${y - 30}`} fill="none" stroke={BLUE} strokeWidth={1} strokeDasharray="2 3" markerEnd="url(#svc-arrow)" pathLength={1} className="bpd" style={{ animationDelay: `${300 + i * 120}ms` }} />;
      })}
    </>
  );
}

function Fire() {
  // an I-beam along x with its coating outline
  const I = (o: number): [number, number][] => [[-14 - o, 0 - o], [14 + o, 0 - o], [14 + o, 5], [3 + o, 5], [3 + o, 37], [14 + o, 37], [14 + o, 42 + o], [-14 - o, 42 + o], [-14 - o, 37], [-3 - o, 37], [-3 - o, 5], [-14 - o, 5]];
  const face = (x: number, o: number) => I(o).map(([z, y]) => P(x, y + 14, z));
  const f0 = face(-50, 0), f1 = face(45, 0), c0 = face(-50, 3.5);
  const poly = (f: [number, number][]) => f.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
  return (
    <>
      {f0.map((p, i) => (i % 3 === 0 ? <line key={i} x1={p[0]} y1={p[1]} x2={f1[i][0]} y2={f1[i][1]} stroke={SOFT} strokeWidth={1} pathLength={1} className="bpd" style={{ animationDelay: `${i * 40}ms` }} /> : null))}
      <polygon points={poly(f1)} fill="#12305a" fillOpacity={0.5} stroke={SOFT} strokeWidth={1} />
      <polygon points={poly(f0)} fill="#17396a" stroke={BLUE} strokeWidth={1.2} pathLength={1} className="bpd" style={{ animationDelay: "200ms" }} />
      <polygon points={poly(c0)} fill="none" stroke="#fbbf24" strokeWidth={1.4} pathLength={1} className="bpd svc-hot" style={{ animationDelay: "420ms" }} />
      {(() => {
        const [x, y] = P(30, 78, -10);
        return <path d={`M${x} ${y + 16}C${x - 12} ${y + 14} ${x - 12} ${y} ${x - 4} ${y - 8}C${x - 4} ${y - 2} ${x} ${y} ${x + 2} ${y - 2}C${x + 2} ${y - 10} ${x + 6} ${y - 14} ${x + 8} ${y - 16}C${x + 8} ${y - 8} ${x + 14} ${y - 2} ${x + 12} ${y + 6}C${x + 11} ${y + 12} ${x + 6} ${y + 16} ${x} ${y + 16}Z`} fill="none" stroke="#fbbf24" strokeWidth={1.4} pathLength={1} className="bpd svc-hot" style={{ animationDelay: "600ms" }} />;
      })()}
    </>
  );
}

// each drawing framed to its own measured extent, centred in the tile
const VIEW: Record<Service, string> = { scaffold: "30 -25 127 162", insulate: "13 -18 162 123", waterproof: "16 -9 167 154", heat: "23 -2 156 143", fire: "32 -11 130 129" };

const ART: Record<Service, () => React.ReactElement> = { scaffold: Scaffold, insulate: Pipe, waterproof: Roof, heat: Heat, fire: Fire };

export function ServiceArt({ s }: { s: Service }) {
  const A = ART[s];
  return (
    <svg viewBox={VIEW[s]} preserveAspectRatio="xMidYMid meet" className="bp-draw svc-art absolute inset-0 h-full w-full p-3" aria-hidden>
      <defs>
        <marker id="svc-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0L6 3L0 6Z" fill={BLUE} />
        </marker>
      </defs>
      <A />
    </svg>
  );
}
