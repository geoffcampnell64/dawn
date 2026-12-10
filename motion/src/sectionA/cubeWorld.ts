// The cube world (docs/cubes_zone_final.md, with the review's must-fixes): one three.js rig shared by Section A's cube zone
// (A03-cubezone) and Section B's continuation (B8-cubes). Pure functions of time drive everything; the 3D render and the
// 2D overlays (sky type, labels, ink) read the same camera, so labels never drift from the geometry.
// Units: 1 cube edge = 1 (one trillion hours of work a year); cubes sit on a 1.05 pitch (0.05 gaps).
import * as THREE from 'three';
import {rng} from '../abstract/Network';
import {H, W} from '../lib/theme';

export const COL = {
  ink: '#0B0D12', horizon: '#11151D', ground: '#070A11', ember: '#F06A2A', ivory: '#ECE4D2', glass: '#3FA7C9', glassEdge: '#8FE3FF',
  steel: '#AFB7C2', paper: '#F2F2EE',
};
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lin = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const smooth = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
// the token ease, cubic-bezier(0.22, 1, 0.36, 1), solved numerically
export const tokenEase = (x: number) => {
  x = clamp01(x); if (x === 0 || x === 1) return x;
  let lo = 0, hi = 1;
  const bx = (u: number) => 3 * u * (1 - u) * (1 - u) * 0.22 + 3 * u * u * (1 - u) * 0.36 + u * u * u;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bx(m) < x) lo = m; else hi = m; }
  const u = (lo + hi) / 2; return 3 * u * (1 - u) * (1 - u) * 1 + 3 * u * u * (1 - u) * 1 + u * u * u;
};

// ---- camera: one rule. yaw 25 deg (from front-right), pitch 10 deg down, no roll; horizon stays at y 304 px ----
const YAW = (25 * Math.PI) / 180, PITCH = (10 * Math.PI) / 180;
export const DIR = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));
export const TARGET0 = new THREE.Vector3(-0.6, 1.25, 0.3);
export const K_RISE = 0.0075, D0 = 5.6;
export const dRule = (T: number) => D0 * Math.exp(K_RISE * T);
export const FOV = 44;

// ---- the human block (2026, ILO): eight slots in fill order P0..P7 ----
// [x, z, y0]: FL-bottom, FR-bottom, BR-bottom, BL-bottom, FL-top, FR-top, BL-top, BR-top
export const SLOTS: [number, number, number][] = [
  [-0.525, 0.525, 0], [0.525, 0.525, 0], [0.525, -0.525, 0], [-0.525, -0.525, 0],
  [-0.525, 0.525, 1.05], [0.525, 0.525, 1.05], [-0.525, -0.525, 1.05], [0.525, -0.525, 1.05],
];
export const IVORY_X = -1.825;                       // the thinking column after the split
export const GLASS_ANCHOR = new THREE.Vector3(-2.675, 0, 1.025);   // the glass grows toward -x, -z, +y from here
export const PITCH_CELL = 1.05;

// What the frame shows of the human cubes. h: heights in fill order. ivory: ivory heights of P0 and P4 (from their base).
// colX: x of the FL column (P0 + P4). cap: the ember sliver lifted off P4 on its way into P7's notch (null when not moving).
export type Humans = {h: number[]; ivory: [number, number]; colX: number; cap: null | {x: number; y: number; z: number; h: number}};
// the state Section A leaves (and Section B opens on): 1 + 0.911 ivory, five full ember + P7 at 0.834
export const HUMANS_END: Humans = {h: [1, 1, 1, 1, 0.911, 1, 1, 0.834], ivory: [1, 0.911], colX: IVORY_X, cap: null};

// ---- seeded textures ----
const dataTex = (n: number, fill: (d: Uint8Array) => void, srgb: boolean) => {
  const d = new Uint8Array(n * n * 4); fill(d);
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
};
const speckle = () => dataTex(512, (d) => {        // ember ceramic: fine speckle 0.92-1.0 plus a few darker flecks
  const r = rng(6106);
  for (let i = 0; i < 512 * 512; i++) { let v = 0.92 + 0.08 * r(); if (r() < 0.012) v -= 0.1; const b = Math.round(255 * v); d.set([b, b, b, 255], i * 4); }
}, true);
const fibre = () => {                               // ivory paper: soft mottling plus short fibres in random directions
  const n = 512, f = new Float32Array(n * n).fill(0.95), r = rng(4404);
  for (let k = 0; k < 9000; k++) {
    let x = r() * n, y = r() * n; const a = r() * Math.PI, L = 6 + r() * 26, dv = (r() - 0.55) * 0.09;
    for (let s = 0; s < L; s++) { const xi = ((Math.floor(x) % n) + n) % n, yi = ((Math.floor(y) % n) + n) % n; f[yi * n + xi] += dv; x += Math.cos(a); y += Math.sin(a); }
  }
  for (let k = 0; k < 400; k++) { const cx = r() * n, cy = r() * n, rad = 8 + r() * 30, dv = (r() - 0.5) * 0.04;
    for (let y = -rad; y < rad; y++) for (let x = -rad; x < rad; x++) { if (x * x + y * y > rad * rad) continue;
      const xi = ((Math.floor(cx + x) % n) + n) % n, yi = ((Math.floor(cy + y) % n) + n) % n; f[yi * n + xi] += dv; } }
  const tex = (lo: number, hi: number, srgb: boolean) => dataTex(n, (d) => { for (let i = 0; i < n * n; i++) { const b = Math.round(255 * Math.max(0, Math.min(1, lo + (f[i] - 0.8) / 0.25 * (hi - lo)))); d.set([b, b, b, 255], i * 4); } }, srgb);
  return {map: tex(0.86, 1.0, true), bump: tex(0, 1, false)};
};

export type World = {
  renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; key: THREE.DirectionalLight; fill: THREE.DirectionalLight;
  gridFine: THREE.GridHelper; gridCoarse: THREE.GridHelper; fog: THREE.Fog;
  ember: THREE.Mesh[]; emberEdges: THREE.LineSegments[]; ghosts: THREE.LineSegments[];
  ivory: THREE.Mesh[]; ivoryEdges: THREE.LineSegments[]; cap: THREE.Mesh; capEdges: THREE.LineSegments;
  glass: THREE.Mesh; glassEdges: THREE.LineSegments; unitBox: THREE.BoxGeometry;
};

export const buildWorld = (): World => {
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const fog = new THREE.Fog(COL.horizon, 18, 60); scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 4000);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({color: COL.ground, roughness: 1, metalness: 0}));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const grid = (size: number, div: number, op: number) => {
    const g = new THREE.GridHelper(size, div, COL.steel, COL.steel); const m = g.material as THREE.LineBasicMaterial;
    m.transparent = true; m.opacity = op; m.depthWrite = false; g.position.y = 0.003; scene.add(g); return g;
  };
  const gridFine = grid(420, 400, 0.07), gridCoarse = grid(4200, 400, 0);
  const key = new THREE.DirectionalLight('#fff6ee', 3.0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.01;
  scene.add(key); scene.add(key.target);
  scene.add(new THREE.HemisphereLight('#8090a8', '#0a0c10', 0.45));
  // a weak cool fill from the right (no shadows): the faces turned away from the key read as dark material, not holes
  const fill = new THREE.DirectionalLight('#a9bdd6', 0.55); scene.add(fill); scene.add(fill.target);

  const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);      // scale.y = h grows a cube from its base
  const unitEdges = new THREE.EdgesGeometry(unitBox);
  const seamMat = new THREE.LineBasicMaterial({color: COL.steel, transparent: true, opacity: 0.35});
  const ghostMat = new THREE.LineBasicMaterial({color: COL.steel, transparent: true, opacity: 0.5});
  const sp = speckle(), fb = fibre();
  const emberMat = new THREE.MeshStandardMaterial({color: COL.ember, roughness: 0.8, metalness: 0, map: sp});
  const ivoryMat = new THREE.MeshStandardMaterial({color: COL.ivory, roughness: 1, metalness: 0, map: fb.map, bumpMap: fb.bump, bumpScale: 1.2});
  const mesh = (mat: THREE.Material) => { const m = new THREE.Mesh(unitBox, mat); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const edges = (mat: THREE.LineBasicMaterial) => { const e = new THREE.LineSegments(unitEdges, mat); scene.add(e); return e; };
  const ember = SLOTS.map(() => mesh(emberMat)), emberEdges = SLOTS.map(() => edges(seamMat)), ghosts = SLOTS.map(() => edges(ghostMat));
  const ivory = [mesh(ivoryMat), mesh(ivoryMat)], ivoryEdges = [edges(seamMat), edges(seamMat)];
  const cap = mesh(emberMat), capEdges = edges(seamMat);
  const glass = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({color: COL.glass, transparent: true, opacity: 0.12, depthWrite: false}));
  glass.renderOrder = 5; scene.add(glass);
  const glassEdges = new THREE.LineSegments(unitEdges, new THREE.LineBasicMaterial({color: COL.glassEdge, transparent: true, opacity: 0.9}));
  glassEdges.renderOrder = 6; scene.add(glassEdges);
  return {renderer, scene, camera, key, fill, gridFine, gridCoarse, fog, ember, emberEdges, ghosts, ivory, ivoryEdges, cap, capEdges, glass, glassEdges, unitBox};
};

const place = (o: THREE.Object3D, x: number, y0: number, z: number, h: number, w = 1) => {
  o.visible = h > 0.002; o.position.set(x, y0, z); o.scale.set(w, Math.max(h, 0.002), w);
};

// camera pose from a distance and a target; scale grows the fog and the shadow frustum with the view (Section B)
export const setCamera = (w: World, d: number, target: THREE.Vector3 = TARGET0) => {
  w.camera.position.copy(target).addScaledVector(DIR, d); w.camera.lookAt(target); w.camera.updateMatrixWorld(); w.camera.updateProjectionMatrix();
  const s = Math.max(1, d / 7.85);
  w.fog.near = 18 * s; w.fog.far = 60 * s; w.camera.far = Math.max(400, 80 * s);
  w.camera.updateProjectionMatrix();
  w.key.position.set(target.x - 6 * s, target.y + 9 * s, target.z + 7 * s); w.key.target.position.copy(target); w.key.target.updateMatrixWorld();
  w.fill.position.set(target.x + 9 * s, target.y + 3 * s, target.z - 2 * s); w.fill.target.position.copy(target); w.fill.target.updateMatrixWorld();
  const e = 6 * s; Object.assign(w.key.shadow.camera, {left: -e, right: e, top: e, bottom: -e, near: 0.5, far: 40 * s}); w.key.shadow.camera.updateProjectionMatrix();
  // fine grid (1.05) fades as the view widens, a 10x grid takes over
  (w.gridFine.material as THREE.LineBasicMaterial).opacity = 0.07 * (1 - lin(d, 14, 40));
  (w.gridCoarse.material as THREE.LineBasicMaterial).opacity = 0.07 * lin(d, 14, 40);
};

export const setHumans = (w: World, s: Humans) => {
  SLOTS.forEach(([x0, z, y0], k) => {
    const isCol = k === 0 || k === 4, x = isCol ? s.colX : x0, h = s.h[k];
    const iv = k === 0 ? s.ivory[0] : k === 4 ? s.ivory[1] : 0;
    const emberH = k === 4 && s.cap ? 0 : h - iv;                // P4's ember remainder travels as the cap
    place(w.ember[k], x, y0 + iv, z, emberH); place(w.emberEdges[k], x, y0 + iv, z, emberH);
    w.ghosts[k].position.set(x, y0, z); w.ghosts[k].visible = h > 0.02 && h < 0.98;
    if (isCol) { const j = k === 0 ? 0 : 1; place(w.ivory[j], x, y0, z, iv); place(w.ivoryEdges[j], x, y0, z, iv); }
  });
  if (s.cap) { place(w.cap, s.cap.x, s.cap.y, s.cap.z, s.cap.h); place(w.capEdges, s.cap.x, s.cap.y, s.cap.z, s.cap.h); }
  else { w.cap.visible = false; w.capEdges.visible = false; }
};

// the single glass cube (edge e, front-right-bottom corner on the anchor)
export const setGlass = (w: World, e: number) => {
  const c = glassCentre(e);
  for (const o of [w.glass, w.glassEdges]) { o.visible = e > 0.001; o.position.set(c.x, 0, c.z); o.scale.set(e, Math.max(e, 0.001), e); }
};
export const glassCentre = (e: number) => new THREE.Vector3(GLASS_ANCHOR.x - e / 2, e / 2, GLASS_ANCHOR.z - e / 2);
export const glassCorners = (e: number) => {
  const out: THREE.Vector3[] = [];
  for (const dx of [0, -e]) for (const dy of [0, e]) for (const dz of [0, -e]) out.push(new THREE.Vector3(GLASS_ANCHOR.x + dx, dy, GLASS_ANCHOR.z + dz));
  return out;
};

// ---- projection helpers (1920 x 1080 px) ----
export const project = (cam: THREE.Camera, p: THREE.Vector3): [number, number] => {
  const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
};
export const boxCorners = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const out: THREE.Vector3[] = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push(new THREE.Vector3(x, y, z));
  return out;
};
export const hull = (pts: [number, number][]) => {            // convex hull (monotone chain), clockwise in screen space
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
export const pathOf = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + 'Z';
export const perimeter = (pts: [number, number][]) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);

// ---- world population (OWID, bn) and the rough history estimate ----
const POP: [number, number][] = [[1800, 0.983], [1900, 1.627], [1920, 1.895], [1940, 2.292], [1950, 2.493], [1960, 3.015], [1970, 3.695],
  [1980, 4.448], [1990, 5.328], [2000, 6.172], [2010, 7.022], [2020, 7.887], [2026, 8.301]];
export const pop = (y: number) => {
  if (y <= POP[0][0]) return POP[0][1];
  for (let i = 1; i < POP.length; i++) if (y <= POP[i][0]) { const [a, pa] = POP[i - 1], [b, pb] = POP[i]; return pa + (pb - pa) * (y - a) / (b - a); }
  return POP[POP.length - 1][1];
};
// population x 43.84% at work x hours per worker (3,000 in 1900 falling linearly to 2,128 in 2026), trillion hours
export const histN = (y: number) => pop(y) * 0.4384 * (3000 + (2128 - 3000) * (y - 1900) / 126) / 1000;

// ---- the simulation's machine thinking work (data/wargame_labour_by_year.csv), trillion human-equivalent hours ----
const MACH: [number, number][] = [[2027, 0.0006721], [2028, 0.05713], [2029, 4.984], [2030, 123.0], [2031, 866.9], [2032, 2121], [2033, 3890],
  [2034, 7114], [2035, 11560], [2036, 16990], [2037, 26100], [2038, 42090], [2039, 67330], [2040, 108200]];
export const machine = (y: number) => {                    // log-interpolated between year points
  if (y <= MACH[0][0]) return MACH[0][1];
  for (let i = 1; i < MACH.length; i++) if (y <= MACH[i][0]) {
    const [a, va] = MACH[i - 1], [b, vb] = MACH[i]; return va * Math.pow(vb / va, (y - a) / (b - a));
  }
  return MACH[MACH.length - 1][1];
};
// inverse: the year machine() reaches v
export const machineYear = (v: number) => {
  for (let i = 1; i < MACH.length; i++) if (v <= MACH[i][1]) {
    const [a, va] = MACH[i - 1], [b, vb] = MACH[i]; return a + (b - a) * Math.log(v / va) / Math.log(vb / va);
  }
  return 2040;
};

// a seeded star field for the sky band (y < 304)
export const STARS = (() => { const r = rng(1800); return Array.from({length: 400}, () => [r() * W, r() * 296, 0.3 + 0.3 * r()] as [number, number, number]); })();
export const HORIZON_Y = 304;

// ---- Section B: the machine's glass cubes, one per trillion human-equivalent hours, instanced (up to 108,000) ----
// Cells (i, j, k) on the 1.05 pitch grow from the glass anchor toward -x (i), +y (j) and -z (k). Fill order is by shell
// s = max(i, j, k): the two far walls rise layer by layer, then the lid, so any count reads as a cube growing away from
// the human block. 108,000 = a full 47-cube plus 4,177 cells of the 48th shell.
export const MAXG = 108000, GSIDE = 48;
export const GLASS_CELLS = (() => {
  const c = new Int16Array(MAXG * 3); let n = 0;
  const push = (i: number, j: number, k: number) => { if (n < MAXG) { c[n * 3] = i; c[n * 3 + 1] = j; c[n * 3 + 2] = k; n++; } };
  for (let s = 0; s < GSIDE && n < MAXG; s++) {
    for (let j = 0; j < s; j++) { for (let k = 0; k <= s; k++) push(s, j, k); for (let i = 0; i < s; i++) push(i, j, s); }
    for (let k = 0; k <= s; k++) for (let i = 0; i <= s; i++) push(i, s, k);
  }
  return c;
})();
export const cellOrigin = (i: number, j: number, k: number) => [GLASS_ANCHOR.x - i * PITCH_CELL - 0.5, j * PITCH_CELL, GLASS_ANCHOR.z - k * PITCH_CELL - 0.5];
// the outer extent of the first n cells (n >= 1): number of cells along each axis
export const blockExtent = (n: number) => {
  let mi = 0, mj = 0, mk = 0;
  const s = Math.floor(Math.cbrt(Math.max(1, n)) + 1e-9);
  const lim = Math.min(n, MAXG);
  mi = mj = mk = s;                                       // the complete s-cube
  for (let q = s * s * s; q < lim; q++) { mi = Math.max(mi, GLASS_CELLS[q * 3] + 1); mj = Math.max(mj, GLASS_CELLS[q * 3 + 1] + 1); mk = Math.max(mk, GLASS_CELLS[q * 3 + 2] + 1); }
  return [mi, mj, mk];
};

export type GlassBlock = {faces: THREE.InstancedMesh; faceMat: THREE.MeshBasicMaterial; edges: THREE.LineSegments; edgeMat: THREE.LineBasicMaterial};
export const buildGlassBlock = (w: World): GlassBlock => {
  const faceMat = new THREE.MeshBasicMaterial({color: COL.glass, transparent: true, opacity: 0.12, depthWrite: false});
  const faces = new THREE.InstancedMesh(w.unitBox, faceMat, MAXG); faces.frustumCulled = false; faces.renderOrder = 5;
  const m = new THREE.Matrix4();
  for (let q = 0; q < MAXG; q++) { const [x, y, z] = cellOrigin(GLASS_CELLS[q * 3], GLASS_CELLS[q * 3 + 1], GLASS_CELLS[q * 3 + 2]); m.makeTranslation(x, y, z); faces.setMatrixAt(q, m); }
  faces.instanceMatrix.needsUpdate = true; faces.count = 0; w.scene.add(faces);
  const unit = new THREE.EdgesGeometry(w.unitBox).getAttribute('position').array as Float32Array;   // 24 vertices
  const pos = new Float32Array(MAXG * unit.length);
  for (let q = 0; q < MAXG; q++) {
    const [x, y, z] = cellOrigin(GLASS_CELLS[q * 3], GLASS_CELLS[q * 3 + 1], GLASS_CELLS[q * 3 + 2]), o = q * unit.length;
    for (let v = 0; v < unit.length; v += 3) { pos[o + v] = unit[v] + x; pos[o + v + 1] = unit[v + 1] + y; pos[o + v + 2] = unit[v + 2] + z; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
  const edgeMat = new THREE.LineBasicMaterial({color: COL.glassEdge, transparent: true, opacity: 0.9, depthWrite: false});
  const edges = new THREE.LineSegments(g, edgeMat); edges.frustumCulled = false; edges.renderOrder = 6; w.scene.add(edges);
  return {faces, faceMat, edges, edgeMat};
};
// v trillion hours as cells: floor(v) full cells plus the next one filled to the fraction (drawn with the single glass mesh)
export const setGlassBlock = (w: World, gb: GlassBlock, v: number, faceOp: number, edgeOp: number) => {
  const n = Math.min(MAXG, Math.floor(v + 1e-9)), fr = n >= MAXG ? 0 : v - n;
  gb.faces.count = n; gb.edges.geometry.setDrawRange(0, n * 24);
  gb.faceMat.opacity = faceOp; gb.edgeMat.opacity = edgeOp;
  gb.faces.visible = gb.edges.visible = n > 0;
  const on = fr > 0.002;
  for (const o of [w.glass, w.glassEdges]) {
    o.visible = on;
    if (on) { const [x, y, z] = cellOrigin(GLASS_CELLS[n * 3], GLASS_CELLS[n * 3 + 1], GLASS_CELLS[n * 3 + 2]); o.position.set(x, y, z); o.scale.set(1, fr, 1); }
  }
  ((w.glass.material) as THREE.MeshBasicMaterial).opacity = faceOp; ((w.glassEdges.material) as THREE.LineBasicMaterial).opacity = edgeOp;
};
export const hideGlassBlock = (gb: GlassBlock) => { gb.faces.visible = gb.edges.visible = false; };
