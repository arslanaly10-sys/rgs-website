"use client";
/*
 * The calculator's holographic blueprint look for three.js: a navy stage with a blue grid,
 * see-through solids with glowing edges, and a build-up where a scan line rises from the
 * ground and the model appears beneath it. Shared by every calculator 3D view.
 */
import * as THREE from "three";
import { gsap } from "gsap";

export const HOLO = {
  bg: 0x061327,
  line: 0x8cc8ff,
  lineSoft: 0x4f86cc,
  amber: 0xfbbf24,
  gridA: 0x2d5288,
  gridB: 0x14305a,
};

type Bin = { dispose: () => void }[];

/** Navy stage: background, fog, soft lights and a two-tone grid. */
export function holoStage(renderer: THREE.WebGLRenderer, scene: THREE.Scene, size: number, floorY: number, bin: Bin) {
  renderer.setClearColor(HOLO.bg);
  renderer.localClippingEnabled = true;
  scene.fog = new THREE.Fog(HOLO.bg, size * 2.2, size * 6);
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x0b1d38, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(size, size * 1.6, size * 0.8);
  scene.add(key);
  const grid = new THREE.GridHelper(size * 3, 30, HOLO.gridA, HOLO.gridB);
  grid.position.y = floorY - 0.01;
  scene.add(grid);
  bin.push({ dispose: () => (grid.geometry.dispose(), (grid.material as THREE.Material).dispose()) });
  return grid;
}

/** The clipping plane that the build-up raises. Every holo material clips against it. */
export function makeClip() {
  return new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6);
}

/** A see-through solid in its own colour, with bright edges on top. */
export function holoSolid(geo: THREE.BufferGeometry, color: number, clip: THREE.Plane, bin: Bin, opts: { opacity?: number; edge?: number; edgeAngle?: number } = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: opts.opacity ?? 0.32,
    roughness: 0.6,
    metalness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
    clippingPlanes: [clip],
  });
  const mesh = new THREE.Mesh(geo, mat);
  const edges = new THREE.EdgesGeometry(geo, opts.edgeAngle ?? 28);
  const lmat = new THREE.LineBasicMaterial({ color: opts.edge ?? HOLO.line, transparent: true, opacity: 0.9, clippingPlanes: [clip] });
  mesh.add(new THREE.LineSegments(edges, lmat));
  bin.push(geo, mat, edges, lmat);
  return mesh;
}

/** A glowing, unlit material for thin parts (tubes, ledgers). */
export function holoGlow(color: number, clip: THREE.Plane, bin: Bin, opacity = 0.95) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, clippingPlanes: [clip] });
  bin.push(m);
  return m;
}

/**
 * Raises the clip plane from y0 to y1 with a glowing scan sheet at the cut, so the model
 * builds up from the ground. Returns a stop function. Reduced motion shows it at once.
 */
export function buildUp(scene: THREE.Scene, clip: THREE.Plane, y0: number, y1: number, span: number, bin: Bin, seconds = 1.8) {
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    clip.constant = 1e6;
    return () => {};
  }
  const geo = new THREE.PlaneGeometry(span, span);
  const mat = new THREE.MeshBasicMaterial({ color: HOLO.line, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const sheet = new THREE.Mesh(geo, mat);
  sheet.rotation.x = -Math.PI / 2;
  const ring = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: HOLO.line, transparent: true, opacity: 0.8 }));
  sheet.add(ring);
  scene.add(sheet);
  bin.push(geo, mat, ring.geometry, ring.material as THREE.Material);
  const st = { y: y0 };
  clip.constant = y0;
  sheet.position.y = y0;
  const tw = gsap.to(st, {
    y: y1,
    duration: seconds,
    ease: "power2.inOut",
    onUpdate: () => {
      clip.constant = st.y;
      sheet.position.y = st.y;
    },
    onComplete: () => {
      clip.constant = 1e6;
      gsap.to(mat, { opacity: 0, duration: 0.4 });
      gsap.to(ring.material, { opacity: 0, duration: 0.4, onComplete: () => void scene.remove(sheet) });
    },
  });
  return () => tw.kill();
}
