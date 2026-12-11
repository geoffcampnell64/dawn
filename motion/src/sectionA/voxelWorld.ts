// The VOXEL cube world (art card 4, Geoff's pick, 10 Dec): one world for A03-cubezone (L5 + L7's first sentence) and
// B8-cubes (L25). On black. Every trillion-hour cube is 10 x 10 x 10 one-billion-hour voxels; partial cubes are literal
// layers. Ember = human (physical ember, thinking gold), ink = machine. Nothing is ever behind anything: the human row is one
// cube deep, the machine cubes are one layer high (a carpet growing away from the humans' corner, shell by shell).
// The camera is a closed-form function of time (zoom rate integrated analytically), never keyframed.
import * as THREE from 'three';
import {H, W} from '../lib/theme';
import {clamp01, lin, smooth} from './cubeWorld';
import {CN} from './cubeNumbers';
export {clamp01, lin, smooth, histN, machine, machineYear, pop} from './cubeWorld';

export const VC = {
  bg: '#000000', ember: '#FF5A1F', gold: '#FFD166', ink: '#19E3A1', steel: '#AFB7C2', paper: '#F2F2EE', dim: '#6E7686',
};

// ---- layout (world units: 1 = one cube edge; x right along the row, z toward the camera, y up) ----
export const VOX = 0.1, VGAP = 0.009;
export const PH = 1.2;                        // slot pitch of the human row
export const GROUP_GAP = 0.6;                 // physical | thinking
export const MX0 = 14.0, PM = 1.2;            // the machine carpet: first cell's left edge, pitch
export const ZF = 1;                          // the front face of the row and of the carpet's front line
// Review 5 N4 (11 Dec): physical work sits LEFT (from x = 0), thinking work RIGHT, next to where the machines' thinking work
// appears (the carpet from MX0), so the two thinking groups compare side by side. Thinking group's left edge: after 6 physical
// slots in A; after 7 once physical grows to 2040's 7 cubes (B, 2030 -> 2040).
export const thinkX0 = (physSlots: number) => physSlots * PH + GROUP_GAP;

// voxel k inside a cube (0..999): layer by layer, each layer front row first, left to right
export const voxIn = (k: number): [number, number, number] => {
  const layer = Math.floor(k / 100), r = k % 100, b = Math.floor(r / 10), a = r % 10;
  return [(a + 0.5) * VOX, (layer + 0.5) * VOX, -(b + 0.5) * VOX];
};
// the machine carpet's cell order: square shells away from the humans' corner (front row first)
export const cellOf = (idx: number): [number, number] => {
  const s = Math.floor(Math.sqrt(idx)), r = idx - s * s;
  return r <= s ? [s, r] : [2 * s - r, s];
};
export const cellX = (i: number) => MX0 + i * PM;
export const cellZ = (k: number) => ZF - k * PM;            // the cell's front face
export const carpetSide = (n: number) => Math.ceil(Math.sqrt(Math.max(1, n)));

// ---- closed-form zoom: ln d(t) = ln d0 + integral of a rate that changes by smoothstep blends ----
const Iss = (u: number) => (u <= 0 ? 0 : u >= 1 ? u - 0.5 : u * u * u - (u * u * u * u) / 2);   // integral of smoothstep
export type RateSched = {t0: number; lnd0: number; r0: number; steps: [number, number, number][]};   // [start, width, delta rate]
export const lnDist = (s: RateSched, t: number) =>
  s.lnd0 + s.r0 * (t - s.t0) + s.steps.reduce((acc, [a, w, dr]) => acc + dr * w * (Iss((t - a) / w) - Iss((s.t0 - a) / w)), 0);
export const rateAt = (s: RateSched, t: number) => s.r0 + s.steps.reduce((acc, [a, w, dr]) => acc + dr * smooth((t - a) / w), 0);

// ---- camera pose: orientation (az, el), a world anchor P held at screen point (sx, sy) at distance d along its ray ----
export const FOVV = 30;
export type Pose = {az: number; el: number; d: number; P: THREE.Vector3; sx: number; sy: number};
export const applyPose = (cam: THREE.PerspectiveCamera, p: Pose) => {
  const a = THREE.MathUtils.degToRad(p.az), e = THREE.MathUtils.degToRad(p.el);
  const back = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));   // target -> camera
  cam.fov = FOVV; cam.aspect = W / H;
  cam.position.set(0, 0, 0); cam.up.set(0, 1, 0); cam.lookAt(back.clone().negate()); cam.updateMatrixWorld();
  const th = Math.tan(THREE.MathUtils.degToRad(FOVV / 2));
  const ndcX = (p.sx / W) * 2 - 1, ndcY = 1 - (p.sy / H) * 2;
  const ray = new THREE.Vector3(ndcX * th * (W / H), ndcY * th, -1).normalize().applyQuaternion(cam.quaternion);
  cam.position.copy(p.P).addScaledVector(ray, -p.d);
  cam.near = Math.max(0.005, p.d * 0.02); cam.far = p.d * 60 + 50;
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
};
export const project = (cam: THREE.Camera, p: THREE.Vector3): [number, number] => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
export const boxCorners = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const out: THREE.Vector3[] = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push(new THREE.Vector3(x, y, z)); return out;
};
export const hull = (pts: [number, number][]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};

// ---- the shared clock of the camera's slow orbit (A and B continue the same drift) ----
export const AZ0 = -14, AZ_RATE = -0.16, EL_A = 24;          // degrees, degrees per second

// ---- deterministic hash ----
export const hash01 = (i: number, s = 1) => { let h = (i * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

// ---- today's split, in WHOLE cubes as spoken (cubeNumbers.ts): "nearly eight", "about a quarter" -> 8 = 2 thinking + 6 physical ----
export const N_TODAY = CN.today.cubes * 1000, N_THINK = CN.today.think * 1000, N_PHYS = N_TODAY - N_THINK;
export const THINK = (() => {        // which of today's voxels are thinking work (a spread quarter), and each voxel's index in its group
  const ord = Array.from({length: N_TODAY}, (_, i) => i).sort((a, b) => hash01(a, 3) - hash01(b, 3));
  const isT = new Uint8Array(N_TODAY); for (let q = 0; q < N_THINK; q++) isT[ord[q]] = 1;
  const dest = new Int32Array(N_TODAY); let jt = 0, jp = 0;
  for (let i = 0; i < N_TODAY; i++) dest[i] = isT[i] ? jt++ : jp++;
  return {isT, dest};
})();

// ---- the three.js world ----
const voxelFaceTex = () => {       // a cube face ruled into 10 x 10 voxels with per-voxel value jitter (for whole machine cubes)
  const px = 160, cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, px, px);
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
    const j = Math.round(255 * (0.72 + 0.28 * hash01(a * 10 + b, 9))); g.fillStyle = `rgb(${j},${j},${j})`;
    g.fillRect(a * 16 + 1.5, b * 16 + 1.5, 13, 13);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
};

export type VWorld = {
  renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera;
  hum: THREE.InstancedMesh; mvox: THREE.InstancedMesh; mcube: THREE.InstancedMesh; cores: THREE.InstancedMesh;
};
export const HUM_CAP = (CN.people2040.think + CN.people2040.phys) * 1000 + 400;
export const MVOX_CAP = CN.y2030.cubes * 1000 + 1000, MCUBE_CAP = CN.y2040.cubes;
export const buildVWorld = (withMachines: boolean): VWorld => {
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOVV, W / H, 0.01, 1000);
  scene.add(new THREE.AmbientLight('#FFFFFF', 0.85));
  const dl = new THREE.DirectionalLight('#FFFFFF', 2.7); dl.position.set(-2.5, 9, 4); scene.add(dl);
  const vgeo = new THREE.BoxGeometry(VOX - VGAP, VOX - VGAP, VOX - VGAP);
  const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, cap: number) => {
    const m = new THREE.InstancedMesh(geo, mat, cap); m.count = 0; m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, new THREE.Color('#fff')); scene.add(m); return m;
  };
  const hum = mk(vgeo, new THREE.MeshLambertMaterial({color: '#FFFFFF'}), HUM_CAP);
  const mvox = mk(vgeo, new THREE.MeshLambertMaterial({color: '#FFFFFF'}), withMachines ? MVOX_CAP : 8);
  const cores = mk(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: '#FFFFFF'}), 64);
  const mcube = mk(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: '#FFFFFF', map: voxelFaceTex()}), withMachines ? MCUBE_CAP : 1);
  // per-instance colours that never change: machine voxels and cubes (ink with value jitter)
  if (withMachines) {
    const c = new THREE.Color(), ink = new THREE.Color(VC.ink);
    for (let i = 0; i < MVOX_CAP; i++) { c.copy(ink).multiplyScalar(0.72 + 0.42 * hash01(i, 5)); mvox.setColorAt(i, c); }
    for (let i = 0; i < MCUBE_CAP; i++) { c.copy(ink).multiplyScalar(0.6 + 0.6 * hash01(i, 6)); mcube.setColorAt(i, c); }
    mvox.instanceColor!.needsUpdate = true; mcube.instanceColor!.needsUpdate = true;
  }
  return {renderer, scene, camera, hum, mvox, mcube, cores};
};
// write a translation + uniform scale instance matrix straight into the buffer
export const setInst = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, s: number, sy = s) => {
  const a = m.instanceMatrix.array as Float32Array, o = i * 16;
  a[o] = s; a[o + 1] = 0; a[o + 2] = 0; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 7] = 0;
  a[o + 8] = 0; a[o + 9] = 0; a[o + 10] = s; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
};
// the arrival of item i when the count is n: 0 (not yet) .. 1 (placed). ramp in items, scaled with n for exponential counts
// Landing is TIME-based (fix, review 3: "elements don't land all the way; they pause midway"). The old rule tied an item's
// progress to how far the running count had moved past it (arrive: n - i over a ramp of up to 140 items; arriveLog: items up
// to 1.35 n in flight), so whenever a count stopped on a beat its last items froze mid-drop and stayed there. Now item i
// LAUNCHES when the count first passes i and always lands LAND_D seconds later, whatever the count does next.
export const LAND_D = 0.45;
export type Launches = {t0: number; dt: number; n: Float64Array};
// sample a count n(t) on [t0, t1] (made monotone) so launch times can be inverted per item
export const launchTable = (count: (t: number) => number, t0: number, t1: number, dt = 1 / 240): Launches => {
  const N = Math.ceil((t1 - t0) / dt) + 1, n = new Float64Array(N); let mx = -Infinity;
  for (let k = 0; k < N; k++) { mx = Math.max(mx, count(t0 + k * dt)); n[k] = mx; }
  return {t0, dt, n};
};
export const countAt = (L: Launches, t: number) => {
  const f = (t - L.t0) / L.dt; if (f <= 0) return L.n[0]; if (f >= L.n.length - 1) return L.n[L.n.length - 1];
  const k = Math.floor(f); return L.n[k] + (L.n[k + 1] - L.n[k]) * (f - k);
};
// the time the count first exceeds i (item i launches)
export const launchAt = (L: Launches, i: number) => {
  const n = L.n; if (n[0] > i) return L.t0 - 1e3; if (n[n.length - 1] <= i) return Infinity;
  let lo = 0, hi = n.length - 1;                         // n[lo] <= i < n[hi]
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (n[m] > i) hi = m; else lo = m; }
  return L.t0 + L.dt * (lo + (i - n[lo]) / Math.max(1e-12, n[hi] - n[lo]));
};
// landing progress 0..1 of item i at time t; `landed` = items certainly down (pass countAt(L, t - LAND_D)) to skip the search
export const landP = (L: Launches, t: number, i: number, landed: number) => (i < Math.floor(landed) ? 1 : clamp01((t - launchAt(L, i)) / LAND_D));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

// a dark core inside a cube's completed layers, so the gaps between voxels read as depth, not as holes to the black
// (x0, zf: the cube's left edge and front face; placed: voxels of this cube already in place)
export const CORE_K = 0.34;
export const setCore = (m: THREE.InstancedMesh, k: number, x0: number, zf: number, placed: number, col: THREE.Color) => {
  const h = Math.floor(Math.max(0, Math.min(1000, placed)) / 100) * VOX; if (h <= 0) return k;
  const e = 0.012, w = 1 - 2 * e, hh = h - e;
  const a = m.instanceMatrix.array as Float32Array, o = k * 16;
  a.fill(0, o, o + 16); a[o] = w; a[o + 5] = hh; a[o + 10] = w; a[o + 12] = x0 + 0.5; a[o + 13] = hh / 2; a[o + 14] = zf - 0.5; a[o + 15] = 1;
  m.setColorAt(k, col); return k + 1;
};
