/* Plain English headline figures for one calculator item, for the AI agent, the estimator copilot and WhatsApp. */
import { build, quantities } from "@/lib/calc/scaffold";
import { insulate } from "@/lib/calc/insulation";
import { roof } from "@/lib/calc/roof";
import { waterproof } from "@/lib/calc/waterproof";
import { fireproof } from "@/lib/calc/fire";
import type { Item } from "@/lib/calc/items";

const r = (n: number, d = 0) => Number(n.toFixed(d)).toLocaleString("en-GB");
const rr = (p: [number, number], d = 0) => `${r(p[0], d)}–${r(p[1], d)}`;

export const SERVICE_NAME: Record<Item["s"], string> = { scaffold: "Scaffolding", insulate: "Insulation", waterproof: "Waterproofing", heat: "Heat-proofing", fire: "Fireproofing" };

export function headline(it: Item): string {
  if (it.s === "scaffold") {
    const v = it.v;
    const q = quantities(v, build(v));
    return `Scaffolding: ${v.structure} ${v.system}, ${r(v.length)} m × ${r(v.height)} m high → about ${r(q.face)} m² face, ${rr(q.tonnes, 1)} t, erect ${rr(q.erectDays)} days`;
  }
  if (it.s === "insulate") {
    const q = insulate(it.v);
    const v = q.input;
    const what = v.kind === "tank" ? `tank Ø${r(v.diameter, 1)} m × ${r(v.height, 1)} m` : v.kind === "pipe" ? `${r(v.nps, 1)}" pipe, ${r(v.length)} m` : v.kind === "duct" ? `duct ${v.ductW}×${v.ductH} mm, ${r(v.length)} m` : `equipment ${r(v.area)} m²`;
    return `Insulation: ${what} at ${r(v.temp)} °C, ${v.material} ${q.thickness} mm with ${v.cladding} → ${r(q.surface)} m² surface, ${rr(q.crewDays)} crew-days${q.materialOk ? "" : " (material not suitable for this temperature)"}`;
  }
  if (it.s === "heat") {
    const q = roof(it.v);
    const v = q.input;
    return `Roof heat-proofing: ${v.system}${v.system === "boards" ? ` (${v.board} ${v.thickness} mm)` : ""}, roof ${r(v.length)} × ${r(v.width)} m → ${r(q.area)} m², ${rr(q.crewDays)} crew-days`;
  }
  if (it.s === "waterproof") {
    const q = waterproof(it.v);
    const v = q.input;
    return `Waterproofing: ${v.area} with ${v.system}, ${r(v.length)} × ${r(v.width)} m${v.area === "roof" ? "" : `, ${r(v.depth, 1)} m deep`}${v.area === "wet" ? `, ${v.rooms} rooms` : ""} → ${r(q.area)} m², ${rr(q.crewDays)} crew-days`;
  }
  const q = fireproof(it.v);
  const v = q.input;
  return `Fireproofing: ${v.system} ${v.rating} min, ${v.measure === "tonnes" ? `${r(v.tonnes)} t steel (${v.sections})` : `${r(v.area)} m² steel`}, up to ${r(v.height)} m → ${r(q.surface)} m² surface, ${rr(q.thickness, v.system === "cementitious" ? 0 : 1)} mm, ${rr(q.crewDays)} crew-days`;
}

/** Field guide for the agent: what each service's values mean. Units are metres unless stated. */
export const SCOPE_FIELDS = `Calculator services and their values (use only these keys; leave out anything the client has not said, and the calculator keeps its default):
- scaffold: structure facade|tank|rack|birdcage|tower|cantilever|stair|loading; system ringlock|cuplock|tube; duty light|medium|heavy; length (facade length, tank DIAMETER, rack run, birdcage length); width (building depth, birdcage width); height (working height); sides 1-4 (facade sides); platforms (boarded lifts); netting true|false; quantity (mobile towers); weeks (hire time); site build|live|offshore.
- insulate (industrial hot/cold insulation): kind pipe|tank|duct|equipment; temp (operating °C); material rockwool|calsil|pir|cellglass (below 15 °C only pir or cellglass); cladding aluminium|stainless|galvanised; thickness mm (0 = suggested); nps (pipe size, inches); length (pipe or duct run); elbows; valves; flanges; diameter + height (tank or vessel); roof true|false (tank roof); ductW, ductH (mm); area (equipment m²); elevation (working height); site.
- waterproof: area roof|basement|wet|tank; system for roof bitumen|pu|pvc, basement bitumen|crystalline|hdpe, wet cementitious|liquid, tank cementitious|epoxy; length; width; depth (basement wall depth, tank depth, wet-area upturn); rooms (wet areas of this size); penetrations (drains and pipes); parapet true|false; upturn; height (roof height above ground); site.
- heat (roof heat-proofing): system boards|foam|coating; board xps|eps|pir; length; width; parapet; upturn; thickness mm; coats; height (roof height); site.
- fire (structural steel): system cementitious|intumescent (cementitious needs 60 min or more); rating 30|60|90|120; measure tonnes|area; tonnes; area (steel m²); sections heavy|medium|light; exposure internal|external; members beams|columns|mixed; height (highest member); site.`;
