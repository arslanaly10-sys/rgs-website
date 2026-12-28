/*
 * A small DXF reader (ASCII DXF, any AutoCAD version). It pulls out the text, dimension values
 * and the drawing's geometry, so a CAD file can be drawn to an image for the AI and its text
 * read by the demo parser. DWG is a closed binary format and is not read here.
 */

export type Seg = [number, number, number, number];
export type Dxf = { texts: string[]; dims: number[]; segs: Seg[]; circles: [number, number, number][]; units: "mm" | "m" | "in" | "ft" | "cm" | "unknown"; bounds: [number, number, number, number] | null };

const UNITS: Record<string, Dxf["units"]> = { "1": "in", "2": "ft", "4": "mm", "5": "cm", "6": "m" };

function clean(t: string) {
  return t
    .replace(/\\P/g, " ")
    .replace(/\\[A-Za-z][^;\\]*;/g, "")
    .replace(/[{}]/g, "")
    .replace(/%%[cC]/g, "Ø")
    .replace(/%%[dD]/g, "°")
    .replace(/%%[pP]/g, "±")
    .replace(/\\U\+([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .trim();
}

export function parseDxf(src: string): Dxf {
  const lines = src.split(/\r?\n/);
  const pairs: [number, string][] = [];
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = Number(lines[i].trim());
    if (Number.isFinite(code)) pairs.push([code, lines[i + 1]]);
  }
  const out: Dxf = { texts: [], dims: [], segs: [], circles: [], units: "unknown", bounds: null };
  let cur: { type: string; v: Record<number, string[]> } | null = null;
  const flush = () => {
    if (!cur) return;
    const g = (c: number, k = 0) => Number(cur!.v[c]?.[k]);
    const s = (c: number) => (cur!.v[c] ?? []).join("");
    switch (cur.type) {
      case "TEXT":
      case "MTEXT":
      case "ATTRIB": {
        const t = clean(cur.type === "MTEXT" ? (cur.v[3] ?? []).join("") + s(1) : s(1));
        if (t) out.texts.push(t);
        break;
      }
      case "DIMENSION": {
        const m = g(42);
        const t = clean(s(1));
        if (Number.isFinite(m) && m > 0) out.dims.push(m);
        if (t && t !== "<>") out.texts.push(t.replace("<>", Number.isFinite(m) ? String(Math.round(m * 100) / 100) : ""));
        break;
      }
      case "LINE":
        if ([10, 20, 11, 21].every((c) => Number.isFinite(g(c)))) out.segs.push([g(10), g(20), g(11), g(21)]);
        break;
      case "LWPOLYLINE": {
        const xs = cur.v[10] ?? [];
        const ys = cur.v[20] ?? [];
        for (let k = 0; k + 1 < xs.length; k++) out.segs.push([+xs[k], +ys[k], +xs[k + 1], +ys[k + 1]]);
        if ((g(70) & 1) === 1 && xs.length > 2) out.segs.push([+xs[xs.length - 1], +ys[ys.length - 1], +xs[0], +ys[0]]);
        break;
      }
      case "CIRCLE":
        if (Number.isFinite(g(40))) out.circles.push([g(10), g(20), g(40)]);
        break;
      case "ARC": {
        const [cx, cy, r, a0, a1] = [g(10), g(20), g(40), (g(50) * Math.PI) / 180, (g(51) * Math.PI) / 180];
        if ([cx, cy, r, a0, a1].every(Number.isFinite)) {
          const end = a1 < a0 ? a1 + 2 * Math.PI : a1;
          const n = Math.max(4, Math.ceil(((end - a0) / Math.PI) * 12));
          for (let k = 0; k < n; k++) {
            const t0 = a0 + ((end - a0) * k) / n;
            const t1 = a0 + ((end - a0) * (k + 1)) / n;
            out.segs.push([cx + r * Math.cos(t0), cy + r * Math.sin(t0), cx + r * Math.cos(t1), cy + r * Math.sin(t1)]);
          }
        }
        break;
      }
    }
    cur = null;
  };
  let inEntities = false;
  for (let i = 0; i < pairs.length; i++) {
    const [c, raw] = pairs[i];
    const v = raw.trim();
    if (c === 9 && v === "$INSUNITS") {
      const u = pairs[i + 1]?.[1].trim();
      out.units = UNITS[u ?? ""] ?? "unknown";
    }
    if (c === 2 && (v === "ENTITIES" || v === "BLOCKS")) inEntities = true;
    if (c === 0) {
      flush();
      if (v === "ENDSEC") inEntities = false;
      else if (inEntities) cur = { type: v, v: {} };
      continue;
    }
    if (cur) (cur.v[c] ??= []).push(c === 1 || c === 3 ? raw : v);
  }
  flush();
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [a, b, c2, d] of out.segs) xs.push(a, c2), ys.push(b, d);
  for (const [x, y, r] of out.circles) xs.push(x - r, x + r), ys.push(y - r, y + r);
  if (xs.length) out.bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  out.texts = [...new Set(out.texts)].slice(0, 400);
  return out;
}

/** Text the demo parser and the AI can read: notes, labels and dimensions with their units. */
export function dxfText(d: Dxf) {
  const unit = d.units === "unknown" ? "mm" : d.units;
  const dims = d.dims.slice(0, 80).map((n) => `${Math.round(n * 100) / 100} ${unit}`);
  return [`Drawing units: ${d.units === "unknown" ? "not set (assume mm)" : d.units}`, d.texts.join(" | "), dims.length ? `Dimensions: ${dims.join(", ")}` : ""].filter(Boolean).join("\n").slice(0, 12000);
}

/** Draws the geometry on a canvas (white background, dark lines) and returns a PNG, max 1600 px. */
export async function dxfToPng(d: Dxf): Promise<Blob | null> {
  if (!d.bounds) return null;
  const [x0, y0, x1, y1] = d.bounds;
  const w = x1 - x0 || 1;
  const h = y1 - y0 || 1;
  const scale = 1500 / Math.max(w, h);
  const cw = Math.max(200, Math.round(w * scale) + 100);
  const ch = Math.max(200, Math.round(h * scale) + 100);
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = "#111";
  g.lineWidth = 1.2;
  const X = (x: number) => 50 + (x - x0) * scale;
  const Y = (y: number) => ch - 50 - (y - y0) * scale;
  g.beginPath();
  for (const [a, b, c2, e] of d.segs.slice(0, 60000)) {
    g.moveTo(X(a), Y(b));
    g.lineTo(X(c2), Y(e));
  }
  for (const [x, y, r] of d.circles.slice(0, 5000)) {
    g.moveTo(X(x) + r * scale, Y(y));
    g.arc(X(x), Y(y), r * scale, 0, Math.PI * 2);
  }
  g.stroke();
  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}
