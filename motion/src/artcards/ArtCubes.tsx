// ART-CUBE-1..6: six art-direction cards for the cube sequence (Geoff, 10 Dec: "on black, bold, stronger colours"; no
// wireframe overlays, nothing hidden behind anything, obvious dates, scale as Powers of Ten). One still each, same moment:
// today's 7.7 cubes (1.9 thinking + 5.8 physical), the first machine glass at true scale (2027, 0.00067 cubes, simulation),
// and an inset of 2040 (machines ≈ 108,000 cubes = a 60 x 60 x 30 block; people ≈ 9.2). Numbers: data/wargame_labour_by_year.csv.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {F_MACHINE, F_NARRATOR, H, W} from '../lib/theme';

type Kind = 'think' | 'phys' | 'mach';
type Item = {k: Kind; x: number; z: number; s: number; h: number}; // s = edge, h = height fraction (partial cubes)
const SS = 2; // supersample

// today: thinking 1.9 = 1 + 0.9, physical 5.8 = 5 + 0.8, then the glass at true scale (2027: 0.000672 -> edge 0.0876)
const P = 1.3;
const TODAY: Item[] = [
  {k: 'think', x: 0, z: 0, s: 1, h: 1}, {k: 'think', x: P, z: 0, s: 1, h: 0.9},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({k: 'phys' as Kind, x: 2.95 + i * P, z: 0, s: 1, h: i === 5 ? 0.8 : 1})),
];
const GLASS: Item = {k: 'mach', x: 2.95 + 5 * P + 1 + 0.9, z: 0, s: 0.0876, h: 1};
// 2040: people 9.19 (9 cubes + 0.19) in front of the machines' 60 x 30 x 60 block (108,000 cubes)
const PEOPLE40: Item[] = Array.from({length: 10}, (_, i) => ({k: (i < 2 ? 'think' : 'phys') as Kind, x: -44 + i * 1.15, z: 42, s: 1, h: i === 9 ? 0.19 : 1}));
const BLOCK = {w: 60, h: 30, d: 60};

type Pal = {think: string; phys: string; mach: string};
type Style = {
  n: number; name: string; line: string; pal: Pal; bg: string; ink: string; glow: number; glowR: number;
  azim: number; elev: number; ortho: boolean; fov?: number; insetAzim?: number; insetElev?: number; pixelInset?: boolean;
  build: (scene: THREE.Scene, items: Item[], inset: boolean) => void;
  block: (scene: THREE.Scene) => void;
  tone?: boolean;
};

// ---------- helpers ----------
const col = (c: string) => new THREE.Color(c);
const shade = (c: string, k: number) => { const o = col(c); const hsl = {h: 0, s: 0, l: 0}; o.getHSL(hsl); o.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l * k))); return o; };
const box = (it: Item) => { const g = new THREE.BoxGeometry(it.s, it.s * it.h, it.s); g.translate(it.x + it.s / 2, it.s * it.h / 2, it.z + it.s / 2); return g; };
const faceMats = (c: string, top = 1.25, a = 0.95, b = 0.62) => {
  const t = new THREE.MeshBasicMaterial({color: shade(c, top)}), m1 = new THREE.MeshBasicMaterial({color: shade(c, a)}), m2 = new THREE.MeshBasicMaterial({color: shade(c, b)});
  return [m2, m2, t, t, m1, m1]; // px nx py ny pz nz
};
const gridTex = (bgc: string, line: string, px = 32, lw = 3) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d')!;
  g.fillStyle = bgc; g.fillRect(0, 0, px, px); g.fillStyle = line; g.fillRect(0, 0, px, lw); g.fillRect(0, 0, lw, px);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
// a 60x30x60 block whose faces are ruled into unit cubes
const gridBlock = (scene: THREE.Scene, mk: (tex: THREE.Texture, face: number) => THREE.Material, bgc: string[], line: string) => {
  const g = new THREE.BoxGeometry(BLOCK.w, BLOCK.h, BLOCK.d); g.translate(-BLOCK.w / 2 + 6, BLOCK.h / 2, -BLOCK.d / 2 + 30);
  const rep: [number, number][] = [[BLOCK.d, BLOCK.h], [BLOCK.d, BLOCK.h], [BLOCK.w, BLOCK.d], [BLOCK.w, BLOCK.d], [BLOCK.w, BLOCK.h], [BLOCK.w, BLOCK.h]];
  const mats = rep.map(([u, v], f) => { const t = gridTex(bgc[f], line); t.repeat.set(u, v); return mk(t, f); });
  scene.add(new THREE.Mesh(g, mats));
};
const shadowPoly = (it: Item, dir: THREE.Vector3, color: string) => { // flat graphic shadow: hull of base + projected top
  const hgt = it.s * it.h, k = hgt / dir.y; const pts: [number, number][] = [];
  for (const [dx, dz] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = it.x + dx * it.s, z = it.z + dz * it.s; pts.push([x, z], [x + dir.x * k, z + dir.z * k]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: number[][] = [], up: number[][] = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  const sh = new THREE.Shape(hull.map(([x, z]) => new THREE.Vector2(x, -z)));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({color}));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.001; return m;
};
const lines = (geo: THREE.BufferGeometry, color: string, width: number, opacity = 1) => {
  const e = new THREE.EdgesGeometry(geo); const lg = new LineSegmentsGeometry().fromEdgesGeometry(e);
  const m = new LineMaterial({color: col(color).getHex(), linewidth: width * SS, transparent: opacity < 1, opacity});
  m.resolution.set(W * SS, H * SS); return new LineSegments2(lg, m);
};
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const sprite = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
};
const cubePoints = (it: Item, n: number, c: string, size: number, spr: THREE.Texture) => {
  const pos: number[] = [], cs: number[] = []; const base = col(c); const hi = col('#FFFFFF');
  const hh = it.s * it.h;
  for (let i = 0; i < n; i++) {
    const r = rnd(); let u = rnd(), v = rnd(), w = rnd();
    if (r < 0.5) { // edges
      const e = Math.floor(rnd() * 12), t = rnd(); const ax = e >> 2, a = e & 1, b = (e >> 1) & 1;
      [u, v, w] = ax === 0 ? [t, a, b] : ax === 1 ? [a, t, b] : [a, b, t];
      u += (rnd() - 0.5) * 0.02; v += (rnd() - 0.5) * 0.02; w += (rnd() - 0.5) * 0.02;
    } else if (r < 0.85) { const f = Math.floor(rnd() * 6); const ax = f >> 1, s = f & 1; if (ax === 0) u = s; else if (ax === 1) v = s; else w = s; }
    pos.push(it.x + u * it.s, v * hh, it.z + w * it.s);
    const m = base.clone().lerp(hi, r < 0.5 ? 0.35 * rnd() : 0); const k = r < 0.5 ? 1 : r < 0.85 ? 0.55 : 0.3; cs.push(m.r * k, m.g * k, m.b * k);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({size, map: spr, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true}));
};
const machStar = (scene: THREE.Scene, it: Item, c: string, spr: THREE.Texture, size: number) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([it.x + it.s / 2, it.s / 2, it.z + it.s / 2], 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({size, map: spr, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})));
};

// ---------- the six directions ----------
const S1: Style = {
  n: 1, name: 'POSTER', line: 'graphic flat isometric · three flat tones a colour · flat cast shadows', glow: 0, glowR: 0,
  pal: {think: '#FFC53D', phys: '#FF4D12', mach: '#8A5CFF'}, bg: '#000', ink: '#FFFFFF', azim: -18, elev: 30, ortho: true,
  build(scene, items) {
    const d = new THREE.Vector3(0.35, 1, 0.9).normalize();
    for (const it of items) {
      const c = this.pal[it.k];
      scene.add(new THREE.Mesh(box(it), faceMats(c, 1.3, 1, 0.62)));
      if (it.s > 0.5) scene.add(shadowPoly(it, d, it.k === 'think' ? '#2A1D05' : it.k === 'phys' ? '#2C0D02' : '#170C33'));
    }
  },
  block(scene) {
    const c = this.pal.mach; gridBlock(scene, (t) => new THREE.MeshBasicMaterial({map: t}), [0.62, 0.62, 1.3, 1.3, 1, 1].map((k) => '#' + shade(c, k).getHexString()), '#00000066');
  },
};
const S2: Style = {
  n: 2, name: 'NEON INK', line: 'black solids drawn by their own lit edges · hidden edges stay hidden · floor reflection', glow: 0.9, glowR: 9,
  pal: {think: '#FFE14D', phys: '#FF4A1C', mach: '#2EE6FF'}, bg: '#000', ink: '#FFFFFF', azim: -22, elev: 17, ortho: false, fov: 30, insetElev: 26,
  build(scene, items, inset) {
    const grp = new THREE.Group();
    for (const it of items) {
      const g = box(it), c = this.pal[it.k];
      const m = new THREE.MeshBasicMaterial({color: shade(c, 0.07), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1});
      grp.add(new THREE.Mesh(g, m)); grp.add(lines(g, c, it.s < 0.5 ? 1.6 : inset ? 1.6 : 3.2));
    }
    scene.add(grp);
    const ref = grp.clone(true); ref.scale.y = -1; ref.traverse((o) => { const mo = o as THREE.Mesh; if (mo.material) { const mm = (mo.material as THREE.Material).clone(); mm.transparent = true; mm.opacity = (mm as THREE.MeshBasicMaterial).color ? 0.0 : 0.22; if (mm instanceof LineMaterial) { mm.opacity = 0.18; mm.transparent = true; } mo.material = mm; } });
    scene.add(ref);
  },
  block(scene) { const g = new THREE.BoxGeometry(BLOCK.w, BLOCK.h, BLOCK.d); g.translate(-BLOCK.w / 2 + 6, BLOCK.h / 2, -BLOCK.d / 2 + 30);
    gridBlock(scene, (t) => new THREE.MeshBasicMaterial({map: t, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1}), Array(6).fill('#03141A'), '#2EE6FF88');
    scene.add(lines(g, this.pal.mach, 2.2)); },
};
const S3: Style = {
  n: 3, name: 'HARD LIGHT', line: 'solid saturated blocks · one hard spot · long black shadows', glow: 0.15, glowR: 20,
  pal: {think: '#FFC23A', phys: '#FF3D0A', mach: '#22C8FF'}, bg: '#000', ink: '#FFFFFF', azim: -24, elev: 26, ortho: false, fov: 28, insetElev: 30,
  build(scene, items, inset) {
    const cx = inset ? -24 : 6;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({color: '#3A3D44', roughness: 0.95}));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const sp = new THREE.SpotLight('#FFF4E6', inset ? 9 : 7.5, 0, inset ? 0.9 : 0.62, 0.35, 0);
    if (inset) sp.position.set(cx - 50, 120, -40); else sp.position.set(cx - 9, 16, -7);
    sp.target.position.set(inset ? -10 : cx + 1, 0, inset ? 10 : 1.5); scene.add(sp, sp.target);
    sp.castShadow = true; sp.shadow.mapSize.set(4096, 4096); sp.shadow.bias = -0.0004; sp.shadow.radius = 1;
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.12));
    for (const it of items) {
      const c = this.pal[it.k];
      const m = it.k === 'mach' ? new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 1.4, roughness: 0.2}) : new THREE.MeshStandardMaterial({color: c, roughness: 0.55});
      const me = new THREE.Mesh(box(it), m); me.castShadow = me.receiveShadow = true; scene.add(me);
    }
  },
  block(scene) {
    const c = this.pal.mach;
    gridBlock(scene, (t) => { const m = new THREE.MeshStandardMaterial({map: t, roughness: 0.45, metalness: 0.1}); return m; }, Array(6).fill(c), '#0A3C5A');
    scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'BoxGeometry') { o.castShadow = o.receiveShadow = true; } });
  },
};
const S4: Style = {
  n: 4, name: 'VOXEL', line: 'every cube is 10 x 10 x 10 voxels · 1 voxel = 1 billion hours · machines 2027 < 1 voxel', glow: 0.1, glowR: 14,
  pal: {think: '#FFD166', phys: '#FF5A1F', mach: '#19E3A1'}, bg: '#000', ink: '#FFFFFF', azim: -30, elev: 30, ortho: true, pixelInset: true,
  build(scene, items, inset) {
    scene.add(new THREE.AmbientLight('#FFFFFF', 1.1)); const dl = new THREE.DirectionalLight('#FFFFFF', 2.4); dl.position.set(-3, 8, 5); scene.add(dl);
    for (const it of items) {
      const c = this.pal[it.k];
      if (inset || it.k === 'mach') { // speck / tiny: a single voxel
        scene.add(new THREE.Mesh(box(it), new THREE.MeshLambertMaterial({color: c, emissive: it.k === 'mach' ? c : '#000', emissiveIntensity: 0.6}))); continue;
      }
      const layers = Math.round(it.h * 10), n = 100 * layers, v = 0.1 * it.s, gap = 0.012;
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(v - gap, v - gap, v - gap), new THREE.MeshLambertMaterial({color: '#FFFFFF'}), n);
      const mtx = new THREE.Matrix4(), cc = new THREE.Color(); let k = 0;
      for (let y = 0; y < layers; y++) for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
        mtx.makeTranslation(it.x + (a + 0.5) * v, (y + 0.5) * v, it.z + (b + 0.5) * v); im.setMatrixAt(k, mtx);
        const j = 0.86 + rnd() * 0.24; cc.set(c).multiplyScalar(j); im.setColorAt(k, cc); k++;
      }
      scene.add(im);
    }
  },
  block(scene) {
    const c = this.pal.mach; gridBlock(scene, (t) => new THREE.MeshLambertMaterial({map: t}), Array(6).fill(c), '#04301F');
  },
};
const S5: Style = {
  n: 5, name: 'CONSTELLATION', line: 'luminous data sculpture · cubes made of light-points · in 2040 one point = one cube', glow: 0.75, glowR: 14,
  pal: {think: '#FFD27A', phys: '#FF5E1A', mach: '#7FE4FF'}, bg: 'radial-gradient(ellipse at 50% 55%, #07090F 0%, #000 70%)', ink: '#FFFFFF', azim: -26, elev: 20, ortho: false, fov: 30, insetElev: 24,
  build(scene, items, inset) {
    const spr = sprite(); seed = 11;
    for (const it of items) {
      const c = this.pal[it.k];
      if (it.k === 'mach') { machStar(scene, it, c, spr, 0.55); continue; }
      if (inset) { scene.add(cubePoints(it, 400, c, 0.9, spr)); continue; }
      scene.add(cubePoints(it, Math.round(9000 * it.h), c, 0.05, spr));
      const ref = cubePoints(it, Math.round(2500 * it.h), c, 0.05, spr); ref.scale.y = -1; (ref.material as THREE.PointsMaterial).opacity = 0.18; scene.add(ref);
    }
  },
  block(scene) { // exactly 108,000 points: one per trillion-hour cube
    const spr = sprite(); const pos: number[] = []; seed = 5;
    for (let y = 0; y < 30; y++) for (let a = 0; a < 60; a++) for (let b = 0; b < 60; b++) pos.push(-BLOCK.w + 6 + a + 0.5 + (rnd() - 0.5) * 0.5, y + 0.5 + (rnd() - 0.5) * 0.5, -BLOCK.d + 30 + b + 0.5 + (rnd() - 0.5) * 0.5);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({size: 0.9, map: spr, color: '#2F9CC8', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending})));
  },
};
const S6: Style = {
  n: 6, name: 'WHITE MODEL', line: 'architectural model · white plaster blocks, painted tops · one raking light', glow: 0.08, glowR: 16,
  pal: {think: '#FFB21E', phys: '#FF3F0F', mach: '#1FC2FF'}, bg: '#000', ink: '#FFFFFF', azim: -34, elev: 15, ortho: false, fov: 26, insetElev: 22, tone: true,
  build(scene, items, inset) {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({color: '#202124', roughness: 1}));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const sp = new THREE.SpotLight('#FFFFFF', inset ? 7 : 6, 0, inset ? 0.7 : 0.5, 0.6, 0);
    if (inset) sp.position.set(90, 45, 60); else sp.position.set(22, 6.5, 8);
    sp.target.position.set(inset ? -20 : 5.5, 0, inset ? 0 : 0.5); scene.add(sp, sp.target);
    sp.castShadow = true; sp.shadow.mapSize.set(4096, 4096); sp.shadow.bias = -0.0003;
    scene.add(new THREE.HemisphereLight('#DDE6F0', '#000000', 0.35));
    const white = new THREE.MeshStandardMaterial({color: '#F2F2EE', roughness: 0.85});
    for (const it of items) {
      const c = this.pal[it.k];
      if (it.k === 'mach') { const m = new THREE.Mesh(box(it), new THREE.MeshPhysicalMaterial({color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.1, transparent: true, opacity: 0.9})); scene.add(m); continue; }
      const body = new THREE.Mesh(box(it), white); body.castShadow = body.receiveShadow = true; scene.add(body);
      const capT = it.s * 0.05, cap = new THREE.BoxGeometry(it.s, capT, it.s); cap.translate(it.x + it.s / 2, it.s * it.h + capT / 2, it.z + it.s / 2);
      const cm = new THREE.Mesh(cap, new THREE.MeshStandardMaterial({color: c, roughness: 0.6})); cm.castShadow = true; scene.add(cm);
    }
  },
  block(scene) {
    const c = this.pal.mach;
    gridBlock(scene, (t) => new THREE.MeshPhysicalMaterial({map: t, roughness: 0.15, transparent: true, opacity: 0.92, clearcoat: 1}), Array(6).fill(c), '#0B5C84');
    scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'BoxGeometry') { o.castShadow = true; o.receiveShadow = true; } });
  },
};
export const STYLES = [S1, S2, S3, S4, S5, S6];

// ---------- camera fitting ----------
type Rect = [number, number, number, number]; // x, y, w, h in px
const corners = (items: Item[], extra: THREE.Vector3[] = []) => {
  const out: THREE.Vector3[] = [...extra];
  for (const it of items) for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) out.push(new THREE.Vector3(it.x + a * it.s, b * it.s * it.h, it.z + c * it.s));
  return out;
};
const toPx = (cam: THREE.Camera, p: THREE.Vector3, w: number, h: number) => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
const makeCam = (st: Style, pts: THREE.Vector3[], rect: Rect, cw: number, ch: number, azim: number, elev: number) => {
  const ctr = new THREE.Vector3(); pts.forEach((p) => ctr.add(p)); ctr.multiplyScalar(1 / pts.length);
  const a = THREE.MathUtils.degToRad(azim), e = THREE.MathUtils.degToRad(elev);
  const dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const bbox = (cam: THREE.Camera) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { const [x, y] = toPx(cam, p, cw, ch); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };
  if (st.ortho) {
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 2000); cam.position.copy(ctr).addScaledVector(dir, 500); cam.lookAt(ctr); cam.updateMatrixWorld();
    const inv = cam.matrixWorldInverse; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { const v = p.clone().applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const s = Math.max((x1 - x0) / rect[2], (y1 - y0) / rect[3]); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    cam.left = mx - (rect[0] + rect[2] / 2) * s; cam.right = cam.left + cw * s; cam.top = my + (rect[1] + rect[3] / 2) * s; cam.bottom = cam.top - ch * s; cam.updateProjectionMatrix();
    return cam;
  }
  const cam = new THREE.PerspectiveCamera(st.fov, cw / ch, 0.05, 5000); let d = 30;
  for (let i = 0; i < 8; i++) {
    cam.position.copy(ctr).addScaledVector(dir, d); cam.lookAt(ctr); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const [x0, y0, x1, y1] = bbox(cam); d *= Math.max((x1 - x0) / rect[2], (y1 - y0) / rect[3]);
  }
  cam.position.copy(ctr).addScaledVector(dir, d); cam.lookAt(ctr); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const [x0, y0, x1, y1] = bbox(cam);
  cam.setViewOffset(cw, ch, (x0 + x1) / 2 - (rect[0] + rect[2] / 2), (y0 + y1) / 2 - (rect[1] + rect[3] / 2), cw, ch); cam.updateProjectionMatrix();
  return cam;
};

// ---------- layout ----------
const MAIN: Rect = [110, 400, 1620, 320];
const INS = {x: 1268, y: 712, w: 592, h: 333};
type Labels = {think: number[]; phys: number[]; glass: number[]; people: number[]};

export const ArtCube: React.FC<{v: number}> = ({v}) => {
  const st = STYLES[v - 1];
  const cv = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender('artcube'));
  const [lab, setLab] = useState<Labels | null>(null);
  useLayoutEffect(() => {
    const out = cv.current!.getContext('2d')!;
    const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
    r.setPixelRatio(1); r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    if (st.tone) { r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; }
    seed = 7;
    // main
    const cw = W * SS, ch = H * SS;
    r.setSize(cw, ch, false);
    const scene = new THREE.Scene(); st.build(scene, [...TODAY, GLASS], false);
    const cam = makeCam(st, corners([...TODAY, GLASS]), MAIN.map((x) => x * SS) as Rect, cw, ch, st.azim, st.elev);
    r.setClearColor(0x000000, 0); r.render(scene, cam);
    const draw = (src: CanvasImageSource, x: number, y: number, w: number, h: number) => {
      out.drawImage(src, x, y, w, h);
      if (st.glow > 0) { out.save(); out.globalCompositeOperation = 'lighter'; out.globalAlpha = st.glow; out.filter = `blur(${st.glowR}px)`; out.drawImage(src, x, y, w, h); out.globalAlpha = st.glow * 0.5; out.filter = `blur(${st.glowR * 4}px)`; out.drawImage(src, x, y, w, h); out.restore(); }
    };
    draw(r.domElement, 0, 0, W, H);
    const P2 = (p: THREE.Vector3) => toPx(cam, p, W, H);
    const think = P2(new THREE.Vector3(1.15, 1.08, 0.5)), phys = P2(new THREE.Vector3(2.95 + 2.5 * P + 0.5, 1.08, 0.5));
    const glass = P2(new THREE.Vector3(GLASS.x + GLASS.s / 2, GLASS.s / 2, GLASS.s / 2));
    // inset: 2040
    const iw = INS.w * SS, ih = INS.h * SS; const pix = st.pixelInset ? 0.25 : 1;
    r.setSize(Math.round(iw * pix), Math.round(ih * pix), false);
    const sc2 = new THREE.Scene(); st.build(sc2, PEOPLE40, true); st.block(sc2);
    const bpts = [new THREE.Vector3(-54, 0, -30), new THREE.Vector3(6, 0, -30), new THREE.Vector3(-54, 0, 30), new THREE.Vector3(6, 0, 30), new THREE.Vector3(-54, 30, -30), new THREE.Vector3(6, 30, -30), new THREE.Vector3(-54, 30, 30), new THREE.Vector3(6, 30, 30)];
    const icam = makeCam(st, corners(PEOPLE40, bpts), [60 * pix * SS, 74 * pix * SS, (INS.w - 120) * pix * SS, (INS.h - 112) * pix * SS], Math.round(iw * pix), Math.round(ih * pix), st.insetAzim ?? st.azim, st.insetElev ?? st.elev);
    if (st.n === 2 || st.n === 3 || st.n === 6) { /* lines need the inset resolution */ sc2.traverse((o) => { const m = (o as THREE.Mesh).material; if (m instanceof LineMaterial) m.resolution.set(iw * pix, ih * pix); }); }
    r.render(sc2, icam);
    out.save(); out.beginPath(); out.rect(INS.x, INS.y, INS.w, INS.h); out.clip(); out.fillStyle = '#000'; out.fillRect(INS.x, INS.y, INS.w, INS.h);
    out.imageSmoothingEnabled = !st.pixelInset; draw(r.domElement, INS.x, INS.y, INS.w, INS.h); out.restore(); out.imageSmoothingEnabled = true;
    const pp = toPx(icam, new THREE.Vector3(-44 + 5.5, 0.5, 42.5), INS.w, INS.h);
    r.dispose();
    setLab({think, phys, glass, people: [INS.x + pp[0], INS.y + pp[1]]});
  }, [st]);
  useLayoutEffect(() => { if (lab) continueRender(handle); }, [lab, handle]);

  const ink = st.ink, steel = '#AFB7C2';
  const T: React.FC<{x: number; y: number; s: number; c?: string; w?: number; f?: string; a?: 'left' | 'center' | 'right'; children: React.ReactNode; ls?: number}> = ({x, y, s, c = ink, w = 400, f = F_MACHINE, a = 'left', children, ls = 0}) =>
    <div style={{position: 'absolute', left: x, top: y, fontFamily: f, fontSize: s, fontWeight: w, color: c, whiteSpace: 'pre', lineHeight: 1, letterSpacing: ls, transform: a === 'center' ? 'translateX(-50%)' : a === 'right' ? 'translateX(-100%)' : undefined, fontVariantNumeric: 'tabular-nums'}}>{children}</div>;
  return <div style={{position: 'absolute', inset: 0, background: st.bg, overflow: 'hidden'}}>
    <canvas ref={cv} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    {/* card label */}
    <T x={72} y={58} s={22} c={steel} ls={2}>{`ART-CUBE-${st.n}  ·  DIRECTION ${st.n} OF 6`}</T>
    <T x={70} y={94} s={64} w={600} f={F_NARRATOR} ls={1}>{st.name}</T>
    <T x={72} y={172} s={24} c={steel}>{st.line}</T>
    {/* the date */}
    <T x={1850} y={50} s={150} w={500} a="right" ls={-4}>2026</T>
    <T x={1850} y={214} s={30} c={steel} a="right">today · 7.7 trillion hours of work a year</T>
    {lab && <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={`M${lab.think[0]},${lab.think[1] - 18} L${lab.think[0]},${lab.think[1] - 62}`} stroke={st.pal.think} strokeWidth={2} />
        <path d={`M${lab.phys[0]},${lab.phys[1] - 18} L${lab.phys[0]},${lab.phys[1] - 62}`} stroke={st.pal.phys} strokeWidth={2} />
        <circle cx={lab.glass[0]} cy={lab.glass[1]} r={30} fill="none" stroke={st.pal.mach} strokeWidth={2.5} />
        <path d={`M${lab.glass[0]},${lab.glass[1] - 30} L${lab.glass[0]},${lab.glass[1] - 112}`} stroke={st.pal.mach} strokeWidth={2} />
        <rect x={INS.x} y={INS.y} width={INS.w} height={INS.h} fill="none" stroke="#FFFFFF33" strokeWidth={1.5} />
        <circle cx={lab.people[0]} cy={lab.people[1]} r={16} fill="none" stroke={st.pal.phys} strokeWidth={2} />
        <path d={`M${lab.people[0] - 16},${lab.people[1] + 4} L${INS.x + 24},${INS.y + INS.h - 52}`} stroke={st.pal.phys} strokeWidth={1.5} />
      </svg>
      <T x={lab.think[0]} y={lab.think[1] - 104} s={30} c={st.pal.think} a="center">thinking 1.9</T>
      <T x={lab.phys[0]} y={lab.phys[1] - 104} s={30} c={st.pal.phys} a="center">physical 5.8</T>
      <T x={Math.min(lab.glass[0] + 34, 1850)} y={lab.glass[1] - 186} s={30} c={st.pal.mach} a="right">machines arrive</T>
      <T x={Math.min(lab.glass[0] + 34, 1850)} y={lab.glass[1] - 150} s={30} c={st.pal.mach} a="right">2027 · simulation</T>
      <T x={INS.x + 24} y={INS.y + 20} s={40} w={500}>2040</T>
      <T x={INS.x + 128} y={INS.y + 30} s={24} c={st.pal.mach}>machines ≈ 108,000 cubes</T>
      <T x={INS.x + 24} y={INS.y + INS.h - 40} s={24} c={st.pal.phys}>people ≈ 9  ·  simulation</T>
    </>}
    <T x={72} y={990} s={28} c={steel}>1 cube = 1 trillion hours of work a year</T>
    <T x={72} y={1030} s={20} c="#6E7686">history: rough estimates · 2027 on: simulation (data/wargame_labour_by_year.csv)</T>
  </div>;
};
