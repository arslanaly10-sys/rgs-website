"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Solid } from "@/lib/calc/solids";
import { buildUp, holoSolid, holoStage, makeClip } from "@/lib/calc/holo";

/* Rotatable 3D cutaway for insulation and heat-proofing. Loaded only when opened. */
export default function Layers3D({ solids, hint, reset, failed }: { solids: Solid[]; hint: string; reset: string; failed: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ reset: () => void } | null>(null);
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const clip = makeClip();
    const bin: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(o: T) => (bin.push(o), o);
    const root = new THREE.Group();
    scene.add(root);

    solids.forEach((s) => {
      // each layer keeps its material colour, drawn as a lit hologram with bright edges
      const solid = (g: THREE.BufferGeometry) => holoSolid(g, s.color, clip, bin, { opacity: s.metal ? 0.5 : 0.72, edge: 0xcfe6ff, edgeAngle: 20 });
      if (s.t === "box") {
        const mesh = solid(new THREE.BoxGeometry(...s.s));
        mesh.position.set(...s.c);
        root.add(mesh);
        return;
      }
      // ring: an annulus (with an optional open wedge) extruded along its axis
      const open = s.open ?? 0;
      const a0 = open / 2 - Math.PI / 4, a1 = Math.PI * 2 - open / 2 - Math.PI / 4;
      const shape = new THREE.Shape();
      if (s.r0 <= 0) shape.absarc(0, 0, s.r1, 0, Math.PI * 2, false);
      else if (open) {
        shape.absarc(0, 0, s.r1, a0, a1, false);
        shape.absarc(0, 0, s.r0, a1, a0, true);
      } else {
        shape.absarc(0, 0, s.r1, 0, Math.PI * 2, false);
        const hole = new THREE.Path();
        hole.absarc(0, 0, s.r0, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
      const geo = keep(new THREE.ExtrudeGeometry(shape, { depth: s.len, bevelEnabled: false, curveSegments: 48 }));
      const mesh = solid(geo);
      if (s.axis === "x") mesh.rotation.y = Math.PI / 2;
      else mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(...s.at);
      root.add(mesh);
    });

    const box = new THREE.Box3().setFromObject(root);
    const centre = box.getCenter(new THREE.Vector3());
    const size = Math.max(...box.getSize(new THREE.Vector3()).toArray(), 3);
    holoStage(renderer, scene, size, Math.min(0, box.min.y), bin);
    const stopBuild = buildUp(scene, clip, box.min.y - 0.05, box.max.y + 0.2, size * 1.8, bin, 1.4);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.05, size * 30);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    const home = () => {
      camera.position.set(centre.x + size * 1.15, centre.y + size * 0.7, centre.z + size * 1.25);
      controls.target.copy(centre);
      controls.update();
    };
    home();
    api.current = { reset: home };
    const fit = () => {
      const w = el.clientWidth;
      const h = Math.round(Math.min(440, Math.max(260, w * 0.6)));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    let id = 0;
    const loop = () => {
      controls.update();
      renderer.render(scene, camera);
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      stopBuild();
      cancelAnimationFrame(id);
      ro.disconnect();
      controls.dispose();
      bin.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [solids]);

  if (err) return <p className="p-6 text-sm text-galv">{failed}</p>;
  return (
    <div>
      <div ref={host} className="w-full cursor-grab overflow-hidden rounded-md active:cursor-grabbing" />
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-galv">
        <span>{hint}</span>
        <button type="button" onClick={() => api.current?.reset()} className="min-h-9 rounded-full border border-steel-600 px-3 font-semibold text-bone hover:border-amber">
          {reset}
        </button>
      </div>
    </div>
  );
}
