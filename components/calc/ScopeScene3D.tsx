"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { gsap } from "gsap";
import type { Prim, Scene } from "@/lib/calc/sceneModel";
import { holoGlow, holoSolid, holoStage, makeClip } from "@/lib/calc/holo";

/*
 * The whole request on one structure. Each part (structure, a service layer, one scaffold lift)
 * grows up from its base the first time it appears, so a scope filled by the agent builds itself
 * piece by piece. Parts seen before stay put. Loaded only when opened.
 */
export default function ScopeScene3D({ scene, hint, reset, failed, legend }: { scene: Scene; hint: string; reset: string; failed: string; legend: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ reset: () => void } | null>(null);
  const seen = useRef<Set<string>>(new Set());
  const [err, setErr] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setErr(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const s3 = new THREE.Scene();
    const clip = makeClip();
    const bin: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(o: T) => (bin.push(o), o);
    const tubeR = Math.max(0.035, scene.size * 0.0016);
    const tubeGeo = keep(new THREE.CylinderGeometry(tubeR, tubeR, 1, 6, 1, true));
    const tubeMat = holoGlow(0xfbbf24, clip, bin, 0.95);
    const up = new THREE.Vector3(0, 1, 0);

    const build = (p: Prim, g: THREE.Group) => {
      if (p.t === "box") {
        const m = holoSolid(new THREE.BoxGeometry(...p.s), p.color, clip, bin, { opacity: p.metal ? 0.3 : 0.55, edge: 0xcfe6ff });
        m.position.set(...p.c);
        g.add(m);
      } else if (p.t === "cyl") {
        const m = holoSolid(new THREE.CylinderGeometry(p.r, p.r, p.h, 48, 1, !!p.open), p.color, clip, bin, { opacity: p.metal ? 0.3 : 0.55, edge: 0xcfe6ff, edgeAngle: 1 });
        m.position.set(...p.c);
        if (p.axis === "x") m.rotation.z = Math.PI / 2;
        g.add(m);
      } else if (p.t === "cone") {
        const m = holoSolid(new THREE.ConeGeometry(p.r, p.h, 48), p.color, clip, bin, { opacity: 0.3, edge: 0xcfe6ff, edgeAngle: 1 });
        m.position.set(...p.c);
        g.add(m);
      }
    };

    const root = new THREE.Group();
    s3.add(root);
    const fresh: THREE.Group[] = [];
    for (const part of scene.parts) {
      const g = new THREE.Group();
      g.position.y = part.base;
      part.prims.forEach((p) => build(p, g));
      const tubes = part.prims.filter((p): p is Extract<Prim, { t: "tube" }> => p.t === "tube");
      if (tubes.length) {
        const inst = new THREE.InstancedMesh(tubeGeo, tubeMat, tubes.length);
        const m4 = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), mid = new THREE.Vector3(), sc = new THREE.Vector3();
        tubes.forEach((t, i) => {
          a.set(...t.a);
          b.set(...t.b);
          d.subVectors(b, a);
          const len = d.length() || 0.001;
          q.setFromUnitVectors(up, d.normalize());
          mid.addVectors(a, b).multiplyScalar(0.5);
          m4.compose(mid, q, sc.set(1, len, 1));
          inst.setMatrixAt(i, m4);
        });
        g.add(inst);
      }
      root.add(g);
      if (!seen.current.has(part.id)) fresh.push(g);
      seen.current.add(part.id);
    }

    const box = new THREE.Box3().setFromObject(root);
    const centre = box.getCenter(new THREE.Vector3());
    const size = Math.max(...box.getSize(new THREE.Vector3()).toArray(), 4) * (scene.kind === "rack" ? 0.6 : 1);
    holoStage(renderer, s3, size, Math.min(0, box.min.y), bin);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, size * 30);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.52;
    const home = () => {
      camera.position.set(centre.x + size * 1.05, centre.y + size * 0.62, centre.z + size * 1.15);
      controls.target.copy(centre);
      controls.update();
    };
    home();
    api.current = { reset: home };
    const fit = () => {
      const w = el.clientWidth;
      const h = Math.round(Math.min(480, Math.max(280, w * 0.62)));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    // the build-up: new parts rise from their base one after another
    let tl: gsap.core.Timeline | null = null;
    if (fresh.length && !reduce) {
      tl = gsap.timeline();
      fresh.forEach((g, i) => {
        g.scale.y = 0.001;
        tl!.to(g.scale, { y: 1, duration: i === 0 && fresh.length > 3 ? 0.7 : 0.32, ease: "power2.out" }, i === 0 ? 0 : `>-0.12`);
      });
    }

    let id = 0;
    const loop = () => {
      controls.update();
      renderer.render(s3, camera);
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      tl?.kill();
      cancelAnimationFrame(id);
      ro.disconnect();
      controls.dispose();
      bin.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [scene]);

  if (err) return <p className="p-6 text-sm text-galv">{failed}</p>;
  const keys = [...new Map(scene.parts.map((p) => [p.label, p.color])).entries()];
  return (
    <div>
      <div ref={host} data-scene3d className="w-full cursor-grab overflow-hidden rounded-md active:cursor-grabbing" />
      {legend && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-bone/85">
          {keys.map(([label, color]) => (
            <li key={label} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: `#${color.toString(16).padStart(6, "0")}` }} aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-galv">
        <span>{hint}</span>
        <button type="button" onClick={() => api.current?.reset()} className="min-h-9 rounded-full border border-steel-600 px-3 font-semibold text-bone hover:border-amber">
          {reset}
        </button>
      </div>
    </div>
  );
}
