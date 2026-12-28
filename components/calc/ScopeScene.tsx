"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { getAgent } from "@/content/agent";
import type { Item } from "@/lib/calc/items";
import { sceneModel } from "@/lib/calc/sceneModel";
import { stat, track } from "@/lib/track";

const ScopeScene3D = dynamic(() => import("./ScopeScene3D"), { ssr: false, loading: () => <div className="grid h-[320px] place-items-center text-sm text-galv">…</div> });

/** "Your site in 3D": the whole request list on one structure. Opens by itself when the agent fills the scope. */
export function ScopeScene({ list, locale, auto = 0 }: { list: Item[]; locale: "en" | "ar"; auto?: number }) {
  const A = getAgent(locale);
  const [open, setOpen] = useState(false);
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const scene = useMemo(
    () => sceneModel(list, { structure: A.structure, svc: { scaffold: cap(A.svc.scaffold), insulate: cap(A.svc.insulate), waterproof: cap(A.svc.waterproof), heat: cap(A.svc.heat), fire: cap(A.svc.fire) }, lift: A.lift }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list, locale],
  );

  // the agent filled the scope: open by itself (not on phones, where it would push the list away)
  useEffect(() => {
    if (auto && window.innerWidth >= 640) setOpen(true);
  }, [auto]);

  if (!scene) return null;
  return (
    <section aria-labelledby="sx-title" className="mt-6 rounded-xl border border-steel-700 bg-steel-900 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="sx-title" className="font-display text-xl font-bold text-bone">{A.scene}</h2>
          <p className="mt-1 text-sm text-galv">{A.sceneLead}</p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen((o) => !o);
            if (!open) (track("scope_scene_open", { locale, parts: scene.parts.length }), stat("scene_open", { kind: scene.kind }));
          }}
          className="inline-flex min-h-11 items-center rounded-full border border-amber px-5 text-sm font-semibold text-amber hover:bg-amber hover:text-black"
        >
          {open ? A.sceneHide : A.sceneOpen}
        </button>
      </div>
      {open && (
        <div className="mt-4">
          <ScopeScene3D scene={scene} hint={A.sceneHint} reset={A.sceneReset} failed={A.sceneFailed} legend />
          <p className="mt-2 text-[0.7rem] text-steel-400">{A.sceneNote}</p>
        </div>
      )}
    </section>
  );
}
