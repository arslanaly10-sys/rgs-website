// Shared geometry of the RGS marks.

/* ---------- Wordmark (current logo) ----------
   Heavy geometric R G S on an 80-unit cap height (y 24 to 104), 18-unit stroke.
   - The amber top rail is a scaffold guardrail running over the whole name.
   - Three triangles punched out of the R's spine are the brace pattern of a scaffold bay.
   - Every terminal is cut at the same ~24° slant as the rail end, for a sense of forward motion. */
export const WORD_VIEWBOX = "8 6 280 100";
export const WORD_STROKE = 18;
export const WORD_LETTERS: { id: "R" | "G" | "S"; d: string[] }[] = [
  { id: "R", d: ["M19 20V104", "M10 33H62A16.5 16.5 0 0 1 62 66H19", "M50 66L96 112"] },
  { id: "G", d: ["M190 33H142C122 33 109 46 109 64C109 82 122 95 142 95H173V68H150"] },
  {
    id: "S",
    d: ["M284 33H224C211 33 203 40 203 48.5C203 57 211 64 224 64H248C261 64 267 71 267 79.5C267 88 261 95 248 95H194"],
  },
];
/* Cut-outs (drawn black in the mask): brace triangles, then the slanted terminals */
export const WORD_BRACES = "M13 45l11 7-11 7zM13 63l11 7-11 7zM13 81l11 7-11 7z";
export const WORD_SLANTS = "M183.8 20H192V46H173.1Z M277.8 20H292V46H267.1Z M204.7 80H186V108H192.2Z";
export const WORD_RAIL = "M10 8H284L280.4 16H10Z";

/* ---------- Grid monogram (earlier concept) ---------- */
export type Tube = [number, number, number, number];

export const TUBES: Tube[] = [
  // R
  [0, 0, 0, 60],
  [0, 0, 30, 0],
  [30, 0, 30, 30],
  [0, 30, 30, 30],
  [12, 30, 30, 60],
  // G
  [46, 0, 76, 0],
  [46, 0, 46, 60],
  [46, 60, 76, 60],
  [76, 32, 76, 60],
  [62, 32, 76, 32],
  // S
  [92, 0, 122, 0],
  [92, 0, 92, 30],
  [92, 30, 122, 30],
  [122, 30, 122, 60],
  [92, 60, 122, 60],
];

export const COUPLERS: [number, number][] = [
  [0, 0],
  [30, 0],
  [0, 30],
  [30, 30],
  [46, 0],
  [46, 60],
  [76, 32],
  [92, 0],
  [92, 30],
  [122, 30],
  [122, 60],
];
