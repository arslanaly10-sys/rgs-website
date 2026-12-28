/*
 * Demo-mode scope reader: turns a typed job description (English or Arabic) into calculator
 * items without AI. It only uses numbers the client wrote; anything missing stays at the
 * calculator's default and is listed as a question, so nothing is invented.
 */
import { makeItem, type Item } from "@/lib/calc/items";
import { PRESET } from "@/lib/calc/scaffold";
import { WP_PRESET, type WpArea } from "@/lib/calc/waterproof";

export type Ask = "height" | "diameter" | "length" | "width" | "depth" | "temp" | "nps" | "tonnes" | "rating" | "area" | "rooms";
export type Parsed = { items: Item[]; asks: Ask[]; services: Item["s"][]; autoScaffold: boolean };

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export function normalise(t: string) {
  return t
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[،؛]/g, ",")
    .replace(/ـ/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة(?=\s|$)/g, "ه")
    .toLowerCase();
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

/** Words in both languages. Arabic is matched after normalise(), so alef forms and taa marbuta are folded. */
const W = {
  scaffold: ["scaffold", "access tower", "birdcage", "سقاله", "سقالات", "السقالات", "السقاله"],
  waterproof: ["waterproof", "water proof", "membrane", "leak", "damp", "عزل مائي", "العزل المائي", "تسرب", "تسريب", "رطوبه", "ميمبرين", "عزل مائى"],
  heat: ["heat proof", "heat-proof", "heatproof", "roof insulation", "insulate the roof", "roof heat", "reflective", "cool roof", "عزل حراري", "العزل الحراري", "عزل السطح", "عزل الاسطح", "طلاء عاكس", "عاكس"],
  fire: ["fireproof", "fire proof", "fire-proof", "fire protection", "fire rating", "intumescent", "passive fire", "cementitious spray", "حمايه من الحريق", "الحمايه من الحريق", "مقاوم للحريق", "مقاومه الحريق", "انتفاخي", "منتفخ", "ضد الحريق"],
  insulate: ["insulat", "lagging", "cladding", "hot pipe", "cold pipe", "chilled", "steam", "عزل", "العزل", "تبريد", "بخار"],
  tank: ["tank", "vessel", "silo", "خزان", "الخزان", "خزانات"],
  pipe: ["pipe", "pipeline", "piping", "line", "انبوب", "انابيب", "الانابيب", "خط", "مواسير"],
  rack: ["pipe rack", "piperack", "rack", "راك", "حامل الانابيب"],
  duct: ["duct", "دكت", "مجاري الهواء", "مجرى هواء"],
  equipment: ["equipment", "exchanger", "heat exchanger", "boiler", "معدات", "مبادل", "غلايه"],
  building: ["building", "facade", "façade", "elevation", "wall", "tower block", "مبني", "مبنى", "واجهه", "الواجهه", "جدار", "عماره"],
  roof: ["roof", "terrace", "سطح", "السطح", "اسطح", "الاسطح", "تراس"],
  basement: ["basement", "foundation", "below ground", "retaining wall", "قبو", "بدروم", "اساسات", "الاساسات", "سرداب"],
  wet: ["bathroom", "toilet", "wet area", "shower", "kitchen", "حمام", "حمامات", "دورات المياه", "مطبخ", "مناطق رطبه"],
  steel: ["steel", "beam", "column", "structure", "فولاذ", "حديد", "جسور", "اعمده", "الهيكل"],
  cold: ["chilled", "cold", "cryogenic", "lng", "refrigerat", "مبرد", "بارد", "تبريد"],
  foam: ["spray foam", "pu foam", "foam", "polyurethane foam", "رغوه", "فوم", "بولي يوريثان رش"],
  coating: ["coating", "reflective", "paint", "طلاء", "دهان"],
  cem: ["cementitious", "spray", "اسمنتي", "رش"],
  intu: ["intumescent", "paint", "انتفاخي", "منتفخ", "دهان"],
  external: ["external", "outside", "outdoor", "خارجي", "خارج"],
  live: ["live plant", "running plant", "operating plant", "shutdown", "live", "مصنع قيد التشغيل", "قيد التشغيل", "اغلاق"],
  offshore: ["offshore", "platform", "marine", "بحري", "منصه"],
  potable: ["drinking", "potable", "شرب"],
};

type Num = { v: number; unit: string; at: number; end: number };

/** Every number with its unit and position. mm and cm are converted to metres; m² and t keep their unit. */
function numbers(t: string): Num[] {
  const out: Num[] = [];
  const re = /(\d+(?:\.\d+)?)\s*(mm|ملم|مم|cm|سم|m2|m²|sqm|sq\.? ?m|square met(?:er|re)s?|متر مربع|م2|م²|meters?|metres?|mtrs?|m\b|م\b|متر|امتار|tonnes?|tons?|t\b|طن|اطنان|min(?:ute)?s?|دقيقه|دقائق|hrs?|hours?|ساعه|ساعات|°c|deg(?:rees?)?|درجه|c\b|inch(?:es)?|in\b|"|بوصه|انش|rooms?|غرف|غرفه|حمامات)?/g;
  for (const m of t.matchAll(re)) {
    let v = Number(m[1]);
    const u = (m[2] ?? "").trim();
    let unit = "";
    if (/^(mm|ملم|مم)$/.test(u)) (v /= 1000), (unit = "m");
    else if (/^(cm|سم)$/.test(u)) (v /= 100), (unit = "m");
    else if (/m2|m²|sqm|sq|square|مربع|م2|م²/.test(u)) unit = "m2";
    else if (/^(meters?|metres?|mtrs?|m|م|متر|امتار)$/.test(u)) unit = "m";
    else if (/^(tonnes?|tons?|t|طن|اطنان)$/.test(u)) unit = "t";
    else if (/^(min|minutes?|mins|دقيقه|دقائق)$/.test(u)) unit = "min";
    else if (/^(hrs?|hours?|ساعه|ساعات)$/.test(u)) (v *= 60), (unit = "min");
    else if (/°c|deg|درجه|^c$/.test(u)) unit = "c";
    else if (/inch|^in$|"|بوصه|انش/.test(u)) unit = "in";
    else if (/rooms?|غرف|غرفه|حمامات/.test(u)) unit = "rooms";
    out.push({ v, unit, at: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  return out;
}

/** The number closest after (or just before) one of the keywords, if it has a compatible unit. */
function near(t: string, nums: Num[], words: string[], units: string[], used: Set<Num>): number | null {
  let best: { n: Num; d: number } | null = null;
  for (const w of words) {
    let i = t.indexOf(w);
    while (i >= 0) {
      const after = i + w.length;
      for (const n of nums) {
        if (used.has(n) || !units.includes(n.unit)) continue;
        const d = n.at >= after ? n.at - after : i - n.end;
        if (d < 0 || d > 22) continue;
        // a number after the word counts a little more than one before it
        const score = n.at >= after ? d : d + 6;
        if (!best || score < best.d) best = { n, d: score };
      }
      i = t.indexOf(w, i + 1);
    }
  }
  if (!best) return null;
  used.add(best.n);
  return best.n.v;
}

const K = {
  height: ["height", "high", "tall", "elevation", "up to", "حتى", "ارتفاع", "بارتفاع", "الارتفاع", "علو", "h="],
  diameter: ["diameter", "dia", "ø", "قطر", "بقطر", "القطر", "d="],
  length: ["length", "long", "run of", "run", "طول", "بطول", "الطول", "l="],
  width: ["width", "wide", "عرض", "بعرض", "العرض", "w="],
  depth: ["depth", "deep", "below ground", "عمق", "بعمق", "العمق"],
  temp: ["temperature", "temp", "operating", "at", "حراره", "درجه"],
};

export function parseJob(raw: string): Parsed {
  const t = normalise(raw);
  const nums = numbers(t);
  const used = new Set<Num>();
  const asks = new Set<Ask>();

  // A × B (30x20, 30 by 20, ٣٠ في ٢٠)
  let ab: [number, number] | null = null;
  const x = t.match(/(\d+(?:\.\d+)?)\s*(?:m|م)?\s*(?:x|×|\*|by|في)\s*(\d+(?:\.\d+)?)/);
  if (x) {
    ab = [Number(x[1]), Number(x[2])];
    for (const n of nums) if (n.at >= (x.index ?? 0) && n.at < (x.index ?? 0) + x[0].length) used.add(n);
  }

  let height = near(t, nums, K.height, ["m", ""], used);
  const diameter = near(t, nums, K.diameter, ["m", ""], used);
  const depth = near(t, nums, K.depth, ["m", ""], used);
  const length = ab?.[0] ?? near(t, nums, K.length, ["m", ""], used);
  const width = ab?.[1] ?? near(t, nums, K.width, ["m", ""], used);
  const area = nums.find((n) => n.unit === "m2" && !used.has(n))?.v ?? null;
  const tonnes = nums.find((n) => n.unit === "t")?.v ?? null;
  const minutes = nums.find((n) => n.unit === "min")?.v ?? null;
  const temp = nums.find((n) => n.unit === "c")?.v ?? near(t, nums, K.temp, ["c", ""], used);
  const nps = nums.find((n) => n.unit === "in")?.v ?? null;
  const rooms = nums.find((n) => n.unit === "rooms")?.v ?? null;
  // one bare metre value with no keyword: treat as height only when height words are absent and nothing else claimed it
  const looseM = nums.filter((n) => n.unit === "m" && !used.has(n));
  if (height === null && looseM.length === 1 && (length !== null || diameter !== null || tonnes !== null || area !== null)) height = looseM[0].v;

  const site = has(t, W.offshore) ? "offshore" : has(t, W.live) ? "live" : "build";

  const isTank = has(t, W.tank);
  const isRack = has(t, W.rack);
  const isPipe = !isRack && has(t, W.pipe);
  const isDuct = has(t, W.duct);
  const isEquip = has(t, W.equipment);
  const isBuilding = has(t, W.building);
  const isRoof = has(t, W.roof);
  const isBasement = has(t, W.basement);
  const isWet = has(t, W.wet);
  const isSteel = has(t, W.steel);

  const want = {
    scaffold: has(t, W.scaffold),
    waterproof: has(t, W.waterproof),
    // Arabic "عزل حراري" is thermal insulation in general: on a tank, pipe or equipment it is industrial insulation
    heat: (has(t, W.heat) && (isRoof || !has(t, ["عزل حراري", "العزل الحراري"]) || !(isTank || isPipe || isRack || isDuct || isEquip))) || (isRoof && has(t, ["insulat", "عزل حراري", "عزل"]) && !has(t, W.waterproof)),
    fire: has(t, W.fire),
    insulate: false,
  };
  // "insulation" on its own means industrial insulation, unless it was roof heat-proofing or waterproofing
  const insWord = has(t, W.insulate);
  want.insulate = insWord && !want.heat && !(want.waterproof && !has(t, ["insulat", "lagging", "تبريد", "بخار"])) && (isTank || isPipe || isRack || isDuct || isEquip || has(t, W.cold) || !isRoof);
  if (want.waterproof && has(t, W.waterproof) && insWord && !has(t, ["insulat", "lagging"]) && !isTank && !isPipe) want.insulate = false;

  const items: Item[] = [];
  let workHeight = height ?? 0;

  if (want.insulate) {
    const cold = has(t, W.cold);
    const kind = isTank ? "tank" : isDuct ? "duct" : isEquip && !isPipe ? "equipment" : "pipe";
    const v: Record<string, unknown> = { kind, site };
    if (temp !== null) v.temp = temp;
    else if (cold) v.temp = 5;
    else asks.add("temp");
    if (cold) v.material = "pir";
    if (kind === "tank") {
      if (diameter !== null) v.diameter = diameter;
      else asks.add("diameter");
      if (height !== null) v.height = height;
      else asks.add("height");
      v.elevation = height ?? 0;
    } else if (kind === "pipe") {
      if (length !== null) v.length = length;
      else asks.add("length");
      if (nps !== null) v.nps = nps;
      else asks.add("nps");
      if (height !== null) v.elevation = height;
    } else if (kind === "duct") {
      if (length !== null) v.length = length;
      else asks.add("length");
      if (height !== null) v.elevation = height;
    } else {
      if (area !== null) v.area = area;
      else asks.add("area");
      if (height !== null) v.elevation = height;
    }
    items.push(makeItem("insulate", v));
  }

  if (want.waterproof) {
    const area: WpArea = isBasement ? "basement" : isWet ? "wet" : isTank && !want.insulate ? "tank" : "roof";
    const v: Record<string, unknown> = { ...WP_PRESET[area], area, site };
    if (has(t, ["polyurethane", "liquid", "pu ", "بولي يوريثان", "سائل"])) v.system = area === "wet" ? "liquid" : area === "roof" ? "pu" : v.system;
    if (has(t, ["pvc", "tpo"]) && area === "roof") v.system = "pvc";
    if (has(t, ["crystalline", "كريستال"]) && area === "basement") v.system = "crystalline";
    if (has(t, ["hdpe"]) && area === "basement") v.system = "hdpe";
    if (has(t, ["epoxy", "ايبوكسي", "إيبوكسي"]) && area === "tank") v.system = "epoxy";
    if (area === "tank" && diameter !== null && length === null) (v.length = diameter), (v.width = diameter);
    if (length !== null) v.length = length;
    else if (area !== "tank" || diameter === null) asks.add("length");
    if (width !== null) v.width = width;
    else if (area !== "tank" || diameter === null) asks.add("width");
    if (area !== "roof") {
      const d = depth ?? (area === "tank" ? height : null);
      if (d !== null) v.depth = d;
      else asks.add("depth");
    }
    if (area === "wet") {
      if (rooms !== null) v.rooms = rooms;
      else asks.add("rooms");
    }
    if (area === "roof") {
      if (height !== null) v.height = height;
      else asks.add("height");
    }
    items.push(makeItem("waterproof", v));
  }

  if (want.heat) {
    const v: Record<string, unknown> = { site };
    v.system = has(t, W.foam) ? "foam" : has(t, ["coating", "reflective", "طلاء", "عاكس"]) ? "coating" : "boards";
    if (length !== null) v.length = length;
    else asks.add("length");
    if (width !== null) v.width = width;
    else asks.add("width");
    if (height !== null) v.height = height;
    else asks.add("height");
    items.push(makeItem("heat", v));
  }

  if (want.fire) {
    const v: Record<string, unknown> = { site };
    const cem = has(t, W.cem) && !has(t, ["intumescent", "انتفاخي", "منتفخ"]);
    v.system = cem ? "cementitious" : "intumescent";
    if (tonnes !== null) (v.measure = "tonnes"), (v.tonnes = tonnes);
    else if (area !== null) (v.measure = "area"), (v.area = area);
    else asks.add("tonnes");
    if (minutes !== null) v.rating = [30, 60, 90, 120].reduce((a, b) => (Math.abs(b - minutes) < Math.abs(a - minutes) ? b : a));
    else asks.add("rating");
    if (has(t, W.external)) v.exposure = "external";
    if (has(t, ["column", "اعمده", "عمود"]) && !has(t, ["beam", "جسور", "كمرات"])) v.members = "columns";
    else if (has(t, ["beam", "جسور", "كمرات"]) && !has(t, ["column", "اعمده"])) v.members = "beams";
    if (height !== null) v.height = height;
    else asks.add("height");
    items.push(makeItem("fire", v));
  }

  // Scaffold: when asked for, or suggested when other work is above 2.5 m
  if (!workHeight && looseM.length === 1 && !items.length && want.scaffold) workHeight = looseM[0].v;
  // only a height the client actually wrote can trigger the scaffold suggestion
  const fromOthers = items.length > 0 && height !== null && height > 2.5 && !(items.length === 1 && items[0].s === "waterproof" && items[0].v.area !== "roof");
  const autoScaffold = !want.scaffold && fromOthers;
  if (want.scaffold || autoScaffold) {
    const h = workHeight || null;
    let v: Record<string, unknown>;
    if (isTank) v = { ...PRESET.tank, structure: "tank", ...(diameter !== null ? { length: diameter } : {}), ...(h !== null ? { height: h + (want.insulate ? 1 : 0) } : {}) };
    else if (isRack || isPipe) v = { ...PRESET.rack, structure: "rack", ...(length !== null ? { length: Math.min(200, length) } : {}), ...(h !== null ? { height: h + 2 } : {}) };
    else if (isSteel && want.fire) v = h !== null && h > 10 ? { ...PRESET.birdcage, structure: "birdcage", height: h } : { ...PRESET.tower, structure: "tower", ...(h !== null ? { height: h } : {}) };
    else if (isRoof && !isBuilding) v = { ...PRESET.stair, structure: "stair", ...(h !== null ? { height: h } : {}) };
    else if (has(t, ["birdcage", "ceiling", "سقف", "قفص"])) v = { ...PRESET.birdcage, structure: "birdcage", ...(length !== null ? { length } : {}), ...(width !== null ? { width } : {}), ...(h !== null ? { height: h } : {}) };
    else if (has(t, ["mobile tower", "tower", "برج"])) v = { ...PRESET.tower, structure: "tower", ...(h !== null ? { height: h } : {}) };
    else v = { ...PRESET.facade, structure: "facade", ...(length !== null ? { length } : {}), ...(h !== null ? { height: h } : {}) };
    v.site = site;
    if (h === null && want.scaffold) asks.add("height");
    if (v.structure === "tank" && diameter === null && want.scaffold && !want.insulate) asks.add("diameter");
    if (v.structure === "facade" && length === null && want.scaffold) asks.add("length");
    items.push(makeItem("scaffold", v));
  }

  return { items, asks: [...asks], services: items.map((i) => i.s), autoScaffold };
}
