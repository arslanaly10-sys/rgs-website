"use client";
/*
 * The request list lives in the browser (localStorage). The calculator, the "Describe your job"
 * bar and the site assistant all read and write it here, and a window event tells the others.
 */
import { decodeItems, encodeItems, type Item } from "@/lib/calc/items";

export const LIST_KEY = "rgs-calc-list";
export const SCOPE_EVENT = "rgs-scope";
export type ScopeEventDetail = { source: "calc" | "agent"; focus?: number };

export function readList(): Item[] {
  try {
    return decodeItems(localStorage.getItem(LIST_KEY) ?? "") ?? [];
  } catch {
    return [];
  }
}

export function writeList(items: Item[], detail: ScopeEventDetail) {
  try {
    const next = items.length ? encodeItems(items) : "";
    if ((localStorage.getItem(LIST_KEY) ?? "") === next) return;
    if (next) localStorage.setItem(LIST_KEY, next);
    else localStorage.removeItem(LIST_KEY);
  } catch {}
  window.dispatchEvent(new CustomEvent<ScopeEventDetail>(SCOPE_EVENT, { detail }));
}

const key = (it: Item) => JSON.stringify(it);

/**
 * The agent owns the items it set; a new scope from the agent replaces only those, so items the
 * client added by hand stay. Returns the new list and the agent's new keys.
 */
export function applyAgentScope(owned: string[], items: Item[]): { list: Item[]; owned: string[]; focus: number } {
  const kept = readList().filter((x) => !owned.includes(key(x)));
  const list = [...kept, ...items].slice(0, 20);
  writeList(list, { source: "agent", focus: kept.length });
  return { list, owned: items.map(key), focus: kept.length };
}

let aiFlag: Promise<boolean> | null = null;
/** Whether the real AI agent is switched on (an API key is set). Asked once per page. */
export function aiEnabled(): Promise<boolean> {
  aiFlag ??= fetch("/api/assistant", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { ai?: boolean }) => !!d.ai)
    .catch(() => false);
  return aiFlag;
}
