/*
 * Budget range, built in and switched off. RGS has not given its rates, so every rate is null
 * and budget() returns null, which hides the budget everywhere. When RGS confirms rates, fill
 * them in (SAR, excluding VAT), set verified to true, and the calculator shows a range.
 * Never fill these with guesses: the figures would reach clients.
 */
import type { Item } from "./items";

type Rate = { low: number; high: number } | null;
export const RATES: { verified: boolean; scaffoldPerM3Month: Rate; insulatePerM2: Rate; waterproofPerM2: Rate; heatPerM2: Rate; firePerTonne: Rate; firePerM2: Rate } = {
  verified: false,
  scaffoldPerM3Month: null,
  insulatePerM2: null,
  waterproofPerM2: null,
  heatPerM2: null,
  firePerTonne: null,
  firePerM2: null,
};

/** A SAR range for one item, or null while rates are not confirmed. `qty` is the item's main quantity. */
export function budget(it: Item, qty: number): { low: number; high: number } | null {
  if (!RATES.verified || !(qty > 0)) return null;
  const r =
    it.s === "scaffold" ? RATES.scaffoldPerM3Month : it.s === "insulate" ? RATES.insulatePerM2 : it.s === "waterproof" ? RATES.waterproofPerM2 : it.s === "heat" ? RATES.heatPerM2 : it.v.measure === "tonnes" ? RATES.firePerTonne : RATES.firePerM2;
  if (!r) return null;
  const round = (x: number) => Math.round(x / 500) * 500;
  return { low: round(r.low * qty), high: round(r.high * qty) };
}
