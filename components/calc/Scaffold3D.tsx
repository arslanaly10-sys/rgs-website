"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Kind, Model } from "@/lib/calc/scaffold";

/* Rotatable 3D model of the scaffold. Loaded only when the visitor opens it, so three.js
   never weighs on the page start-up. One instanced mesh per tube kind keeps it fast. */

const COLOR: Record<Kind, number> = { standard: 0xdfe4e9, ledger: 0xaab4be, transom: 0x8994a0, brace: 0xf59e0b, tie: 0x6b7785 };
const RADIUS: Record<Kind, number> = { standard: 0.05, ledger: 0.04, transom: 0.035, brace: 0.035, tie: 0.03 };

export default function Scaffold3D({ model, hint, reset, failed }: { model: Model; hint: string; reset: string; failed: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ reset: () => void } | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setErr(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x151b22);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(30, 60, 40);
    scene.add(sun);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

    // centre the model on the origin
    const box = new THREE.Box3();
    model.tubes.forEach((t) => (box.expandByPoint(new THREE.Vector3(...t.a)), box.expandByPoint(new THREE.Vector3(...t.b))));
    const centre = box.getCenter(new THREE.Vector3());
    const root = new THREE.Group();
    root.position.set(-centre.x, 0, -centre.z);
    scene.add(root);

    // tubes, instanced per kind
    const up = new THREE.Vector3(0, 1, 0);
    (Object.keys(COLOR) as Kind[]).forEach((k) => {
      const list = model.tubes.filter((t) => t.k === k);
      if (!list.length) return;
      const geo = track(new THREE.CylinderGeometry(RADIUS[k], RADIUS[k], 1, 6));
      const mat = track(new THREE.MeshStandardMaterial({ color: COLOR[k], metalness: 0.6, roughness: 0.4 }));
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      list.forEach((t, n) => {
        const a = new THREE.Vector3(...t.a);
        const b = new THREE.Vector3(...t.b);
        const dir = b.clone().sub(a);
        const len = dir.length() || 0.001;
        q.setFromUnitVectors(up, dir.normalize());
        m.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, len, 1));
        mesh.setMatrixAt(n, m);
      });
      root.add(mesh);
    });

    // boards and netting as quads
    const quads = (list: [number, number, number][][], color: number, opacity: number) => {
      if (!list.length) return;
      const pos: number[] = [];
      list.forEach(([a, b, c, d]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d));
      const g = track(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const mat = track(new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, transparent: opacity < 1, opacity, roughness: 0.8, depthWrite: opacity >= 1 }));
      root.add(new THREE.Mesh(g, mat));
    };
    quads(model.boards.map((b) => b.c.map((p) => [p[0], p[1] + 0.03, p[2]] as [number, number, number])), 0xd97706, 1);
    quads(model.nets, 0x2d8a5f, 0.18);

    // stair flights
    model.stairs.forEach(([a, b]) => {
      const geo = track(new THREE.BoxGeometry(1, 0.06, 0.9));
      const mat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 }));
      const s = new THREE.Mesh(geo, mat);
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      s.position.copy(A.clone().add(B).multiplyScalar(0.5));
      s.scale.x = A.distanceTo(B);
      s.rotation.z = Math.atan2(B.y - A.y, B.x - A.x);
      root.add(s);
    });

    // what the scaffold is for
    const solid = track(new THREE.MeshStandardMaterial({ color: 0x4a5664, roughness: 0.9 }));
    const steel = track(new THREE.MeshStandardMaterial({ color: 0x6b7785, metalness: 0.5, roughness: 0.5 }));
    model.context.forEach((c) => {
      if (c.type === "box" || c.type === "slab") {
        const g = track(new THREE.BoxGeometry(c.max[0] - c.min[0], c.max[1] - c.min[1], c.max[2] - c.min[2]));
        const mesh = new THREE.Mesh(g, c.type === "box" ? solid : steel);
        mesh.position.set((c.min[0] + c.max[0]) / 2, (c.min[1] + c.max[1]) / 2, (c.min[2] + c.max[2]) / 2);
        root.add(mesh);
      } else if (c.type === "cylinder") {
        const g = track(new THREE.CylinderGeometry(c.r, c.r, c.h, 48));
        const mesh = new THREE.Mesh(g, steel);
        mesh.position.set(c.centre[0], c.h / 2, c.centre[2]);
        root.add(mesh);
      } else {
        const colGeo = track(new THREE.BoxGeometry(0.3, c.height * 0.8, 0.3));
        for (let x = 0; x <= c.length + 0.01; x += 6)
          for (const z of [c.z - 1.5, c.z + 1.5]) {
            const col = new THREE.Mesh(colGeo, steel);
            col.position.set(x, c.height * 0.4, z);
            root.add(col);
          }
        const pipeGeo = track(new THREE.CylinderGeometry(0.25, 0.25, c.length, 16));
        [-0.9, 0, 0.9].forEach((dz) => {
          const p = new THREE.Mesh(pipeGeo, steel);
          p.rotation.z = Math.PI / 2;
          p.position.set(c.length / 2, c.height * 0.8 + 0.3, c.z + dz);
          root.add(p);
        });
      }
    });

    // ground
    const size = Math.max(box.max.x - box.min.x, box.max.z - box.min.z, box.max.y, 10);
    const ground = new THREE.GridHelper(size * 2, 20, 0x334155, 0x243040);
    scene.add(ground);
    disposables.push({ dispose: () => (ground.geometry.dispose(), (ground.material as THREE.Material).dispose()) });

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, size * 20);
    const home = () => {
      camera.position.set(size * 1.1, size * 0.8, size * 1.3);
      controls.target.set(0, (box.max.y + box.min.y) / 3, 0);
      controls.update();
    };
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    home();
    api.current = { reset: home };

    const fit = () => {
      const w = el.clientWidth;
      const h = Math.round(Math.min(480, Math.max(280, w * 0.7)));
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
      cancelAnimationFrame(id);
      ro.disconnect();
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model]);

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
