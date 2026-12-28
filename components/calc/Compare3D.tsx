"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Model, System } from "@/lib/calc/scaffold";
import { HOLO, holoGlow, holoStage, makeClip } from "@/lib/calc/holo";

/*
 * Three scaffold systems on the same job, side by side in one WebGL canvas (three scissor
 * viewports, one context). The frame is the same model; what differs is the joint at every
 * node: a ringlock rosette, a cuplock cup, or a tube-and-coupler fitting. They turn together.
 */
const ORDER: System[] = ["ringlock", "cuplock", "tube"];
const NODE_COLOR: Record<System, number> = { ringlock: 0xfbbf24, cuplock: 0x34d399, tube: 0xf472b6 };

function nodeGeo(s: System) {
  if (s === "ringlock") return new THREE.TorusGeometry(0.24, 0.07, 6, 14).rotateX(Math.PI / 2);
  if (s === "cuplock") return new THREE.CylinderGeometry(0.2, 0.13, 0.26, 10, 1, true);
  return new THREE.BoxGeometry(0.3, 0.3, 0.3);
}

export default function Compare3D({ model, failed }: { model: Model; failed: string }) {
  const host = useRef<HTMLDivElement>(null);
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
    renderer.setScissorTest(true);
    el.appendChild(renderer.domElement);
    const bin: { dispose: () => void }[] = [];
    const clip = makeClip();

    const box = new THREE.Box3();
    model.tubes.forEach((t) => (box.expandByPoint(new THREE.Vector3(...t.a)), box.expandByPoint(new THREE.Vector3(...t.b))));
    const centre = box.getCenter(new THREE.Vector3());
    const size = Math.max(box.max.x - box.min.x, box.max.z - box.min.z, box.max.y, 6);

    // nodes: the ends of every ledger, once each (capped so big jobs stay light)
    const seen = new Set<string>();
    const nodes: THREE.Vector3[] = [];
    for (const t of model.tubes) {
      if (t.k !== "ledger") continue;
      for (const p of [t.a, t.b]) {
        const k = p.map((v) => v.toFixed(1)).join(",");
        if (!seen.has(k)) (seen.add(k), nodes.push(new THREE.Vector3(...p)));
      }
      if (nodes.length > 2400) break;
    }

    const up = new THREE.Vector3(0, 1, 0);
    const frame = (root: THREE.Group, s: System) => {
      const kinds = ["standard", "ledger", "transom", "brace"] as const;
      const col = { standard: 0xe3f0ff, ledger: 0x9cc4f5, transom: 0x6f9ad6, brace: s === "tube" ? 0xf472b6 : 0x8cc8ff };
      kinds.forEach((k) => {
        const list = model.tubes.filter((t) => t.k === k);
        if (!list.length) return;
        const g = new THREE.CylinderGeometry(0.04, 0.04, 1, 5);
        bin.push(g);
        const mesh = new THREE.InstancedMesh(g, holoGlow(col[k], clip, bin, 0.9), list.length);
        const m = new THREE.Matrix4(), q = new THREE.Quaternion();
        list.forEach((t, n) => {
          const a = new THREE.Vector3(...t.a), b = new THREE.Vector3(...t.b);
          const d = b.clone().sub(a);
          q.setFromUnitVectors(up, d.clone().normalize());
          m.compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, d.length() || 0.001, 1));
          mesh.setMatrixAt(n, m);
        });
        root.add(mesh);
      });
      const g = nodeGeo(s);
      bin.push(g);
      const joints = new THREE.InstancedMesh(g, holoGlow(NODE_COLOR[s], clip, bin), nodes.length);
      const m = new THREE.Matrix4();
      nodes.forEach((p, n) => (m.makeTranslation(p.x, p.y, p.z), joints.setMatrixAt(n, m)));
      root.add(joints);
    };

    const views = ORDER.map((s) => {
      const scene = new THREE.Scene();
      holoStage(renderer, scene, size, 0, bin);
      const root = new THREE.Group();
      root.position.set(-centre.x, 0, -centre.z);
      frame(root, s);
      const spin = new THREE.Group();
      spin.add(root);
      scene.add(spin);
      const cam = new THREE.PerspectiveCamera(38, 1, 0.1, size * 20);
      return { scene, spin, cam };
    });

    let narrow = false;
    const fit = () => {
      const w = el.clientWidth;
      narrow = w < 640;
      const h = narrow ? Math.round(w * 0.62) * 3 : Math.round(Math.min(360, w / 3 / 0.85));
      renderer.setSize(w, h);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id = 0;
    let a = 0.7;
    const loop = () => {
      const W = el.clientWidth;
      const H = renderer.domElement.clientHeight;
      if (!reduce) a += 0.004;
      views.forEach((v, i) => {
        const [x, y, w, h] = narrow ? [0, H - (i + 1) * (H / 3), W, H / 3] : [(i * W) / 3, 0, W / 3, H];
        renderer.setViewport(x, y, w - (narrow ? 0 : 2), h - (narrow ? 2 : 0));
        renderer.setScissor(x, y, w - (narrow ? 0 : 2), h - (narrow ? 2 : 0));
        v.cam.aspect = w / h;
        const r = size * (narrow ? 1.0 : 1.15);
        v.cam.position.set(Math.cos(a) * r, size * 0.75, Math.sin(a) * r);
        v.cam.lookAt(0, box.max.y * 0.4, 0);
        v.cam.updateProjectionMatrix();
        renderer.render(v.scene, v.cam);
      });
      id = requestAnimationFrame(loop);
    };
    renderer.setClearColor(HOLO.bg);
    loop();

    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      bin.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model]);

  if (err) return <p className="p-6 text-sm text-galv">{failed}</p>;
  return <div ref={host} className="w-full overflow-hidden rounded-md" aria-hidden />;
}
