// B6-B7 "The hall" v3 (docs/hall_v3.md; Geoff's notes on C2, 10 Dec). One image: a data centre with a link to the outside world.
// People send queries; it does the work. One continuous shot, L23 (take A) -> L25. Variants (Hall.tsx `variant`):
//  'D' (pick) rings + metro internet: the next model is one living mind above hall 0; each generation replaces it with a bigger,
//      denser, brighter one and leaves its size behind as a hairline ring; the internet is a clean metro-map node graph.
//  'E' stack + organic internet: each generation is a plate of mind stacked above hall 0, every plate wider than the one below;
//      the internet is organic city clusters with forming/breaking links.
// Shared: the approved photo -> wire + minds in hall 0 -> rise and pull BACK: halls snap in AWAY from us, a wedge with hall 0 at its
// apex (nearest), wide to left and right, fading with depth; living minds in every hall (LOD by screen size). From "works inside the
// labs" all work converges hall to hall on the model. "That changes": a gate opens, one cable runs right to the internet; queries
// (warm) in, work (machine inks) out. "a skilled professional's job": one person's query; "start to finish": B8's first cube (the
// measured machine cube: position, shape, face colours, 10 x 10 x 10 voxels) builds voxel layer by layer beside them, then the cut.
// The count is simulation v5 (Pact typical good run 4316, `eng`, end of quarter). Halls and model generations are illustrative.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {K, Svg, Tag} from '../charts/ChartKit';
import {Caption, INKS, hash, rng, smooth, snap, useCanvas} from './kit';
import {SimTag} from '../lib/SimTag';
import {cueIn, Word} from './spoken';
import hall from './hall.json';
import {DEFS} from './Premise';
import {F_NARRATOR} from '../lib/theme';
import l23 from '../../../vo/P1/L23.words.json';   // 11 Dec r7 take (ends "Many people call that point AGI, artificial general intelligence.")

export type V3 = 'D' | 'E';
const WD = l23 as unknown as Word[];
const w = (word: string, n = 1) => cueIn(WD, 'L23', word, n);
const U = {country: w('country'), data: w('data'), first: w('first'), works: w('works'), inside: w('inside'), building: w('building'), next: w('next'),
  that: w('that changes'), once: w('once'), skilled: w('skilled'), job: w('job'), start: w('start'), finish: w('finish'),
  agi: w('AGI'), artificial: w('artificial')};

// ---- 3D ----
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V) => mul(a, 1 / Math.hypot(...a));
const lerp = (a: V, b: V, k: number) => add(a, mul(sub(b, a), k));
type Cam = {C: V; R: V[]; f: number};
const lookAt = (C: V, T: V, roll: number): V[] => {
  const F = unit(sub(T, C)), Rt = unit(cross(F, [0, 1, 0])), D = cross(F, Rt), c = Math.cos(roll), s = Math.sin(roll);
  return [add(mul(Rt, c), mul(D, s)), sub(mul(D, c), mul(Rt, s)), F];
};
const toCam = (cam: Cam, p: V): V => { const d = sub(p, cam.C); return [dot(cam.R[0], d), dot(cam.R[1], d), dot(cam.R[2], d)]; };
const NEAR = 0.4;
const scr = (cam: Cam, q: V): [number, number] => [W / 2 + (cam.f * q[0]) / q[2], H / 2 + (cam.f * q[1]) / q[2]];
const proj = (cam: Cam, p: V) => { const q = toCam(cam, p); return q[2] > NEAR ? [...scr(cam, q), q[2]] as [number, number, number] : null; };
const seg = (ctx: CanvasRenderingContext2D, cam: Cam, a: V, b: V) => {
  let qa = toCam(cam, a), qb = toCam(cam, b);
  if (qa[2] <= NEAR && qb[2] <= NEAR) return;
  if (qa[2] <= NEAR) qa = lerp(qa, qb, (NEAR - qa[2]) / (qb[2] - qa[2]));
  else if (qb[2] <= NEAR) qb = lerp(qb, qa, (NEAR - qb[2]) / (qa[2] - qb[2]));
  const A = scr(cam, qa), B = scr(cam, qb); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
};

// ---- the hall (solved from the approved photo) and the field ----
const HL = hall.hall, PH = hall.pod.h, STEEL = '#AFB7C2', GLASS = '#8FE3FF', EMBER = '#F06A2A', GOLD = '#E8A64A';
const H0C: V = [(HL.x0 + HL.x1) / 2, 0, (HL.z0 + HL.z1) / 2];
const FWD: V = unit([0.682, 0, -0.732]), LAT: V = [0.732, 0, 0.682], UP: V = [0, 1, 0];   // "away" and screen-right, on the ground
const POD0 = hall.pods as [number, number, number, number][];
const POD_FULL: [number, number, number, number][] = (() => {
  const a = [...POD0], xs = [...new Set(POD0.map((p) => p[0]))].sort((p, q) => p - q), zs = [...new Set(POD0.map((p) => p[1]))].sort((p, q) => p - q);
  for (const x of xs) for (const z of zs) if (!POD0.some((p) => Math.abs(p[0] - x) < 0.05 && Math.abs(p[1] - z) < 0.05)) a.push([x, z, x + hall.pod.size, z + hall.pod.size]);
  return a;
})();
const NPOD = POD_FULL.length, NPOD0 = POD0.length;
const SPACE = 84;
const RISE0 = U.first - 0.45, RISE1 = RISE0 + 4.0;
// the wedge: hall 0 alone at the apex, every other hall at least 0.6 spacings further AWAY, spreading wide to left and right
const HALLS: {dx: number; dz: number; fw: number; lt: number; t: number}[] = (() => {
  const a: {dx: number; dz: number; fw: number; lt: number; t: number}[] = [{dx: 0, dz: 0, fw: 0, lt: 0, t: 0}];
  for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) {
    if (!i && !j) continue;
    const fw = 0.682 * i + 0.732 * j, lt = 0.732 * i - 0.682 * j;
    if (fw < 0.6 || fw > 13.5 || Math.abs(lt) > 1.4 + 1.55 * fw) continue;
    a.push({dx: i * SPACE, dz: -j * SPACE, fw, lt, t: RISE0 + 0.2 + 0.2 * fw + 0.1 * hash(i * 97 + j, 5)});
  }
  return a.sort((p, q) => p.t - q.t);
})();
const NH = HALLS.length;
const hallC = (h: number): V => [H0C[0] + HALLS[h].dx, PH, H0C[2] + HALLS[h].dz];
// each pod's next hop toward its hall's centre pod (relays)
const podC = (p: number): V => [(POD_FULL[p][0] + POD_FULL[p][2]) / 2, PH, (POD_FULL[p][1] + POD_FULL[p][3]) / 2];
const CI = (() => { let best = 0, bd = 1e9; POD_FULL.forEach((_, i) => { const c = podC(i), d = Math.hypot(c[0] - H0C[0], c[2] - H0C[2]); if (d < bd) { bd = d; best = i; } }); return best; })();
const CENTRE = podC(CI);
const PDC = POD_FULL.map((_, i) => { const c = podC(i); return Math.hypot(c[0] - CENTRE[0], c[2] - CENTRE[2]); });
const NEXT = POD_FULL.map((_, i) => {
  const c = podC(i), opts: number[] = [];
  POD_FULL.forEach((_, j) => { const d = podC(j); if (Math.hypot(d[0] - c[0], d[2] - c[2]) < 9 && PDC[j] < PDC[i] - 2) opts.push(j); });
  return opts.length ? opts[Math.floor(hash(i, 77) * opts.length)] : -1;
});
// hall 0's wire is drawn block by block over the photo, nearest to the photo's camera first
const CAM0 = hall.camera, F0 = CAM0.f, C0 = CAM0.C as V, R0 = CAM0.R as V[];
const WALLS: [V, V][] = [[[HL.x0, 0, HL.z1], [HL.x0, 0, HL.z0]], [[HL.x0, 0, HL.z0], [HL.x1, 0, HL.z0]], [[HL.x1, 0, HL.z0], [HL.x1, 0, HL.z1]], [[HL.x1, 0, HL.z1], [HL.x0, 0, HL.z1]]];
type Item = {kind: 'pod' | 'tray' | 'wall'; i: number; d: number};
const ITEMS: Item[] = [
  ...POD0.map((p, i) => ({kind: 'pod' as const, i, d: Math.hypot((p[0] + p[2]) / 2 - C0[0], (p[1] + p[3]) / 2 - C0[2])})),
  ...hall.trays.map((t, i) => ({kind: 'tray' as const, i, d: Math.hypot((t[0][0] + t[1][0]) / 2 - C0[0], (t[0][2] + t[1][2]) / 2 - C0[2]) * 0.6})),
  ...WALLS.map((wl, i) => ({kind: 'wall' as const, i, d: 1000 + Math.hypot((wl[0][0] + wl[1][0]) / 2 - C0[0], (wl[0][2] + wl[1][2]) / 2 - C0[2])})),
].sort((a, b) => a.d - b.d);
const itemT = (k: number) => U.country + (3 / FPS) * (k < 10 ? k : 10 + Math.floor((k - 10) / 4));
const GATE: V = [HL.x1 - 9, 1.5, HL.z1];                 // the gate in hall 0's near wall (opens on "That changes")

// ---- camera: the photo's camera (+1.2%/s push) -> rise and pull back -> slow drift -> truck right on "That changes" ----
const T0 = add(C0, mul(R0[2], 40));
const ROLL0 = (() => { const L = lookAt(C0, T0, 0); return Math.atan2(dot(R0[0], L[1]), dot(R0[0], L[0])); })();
const ZOOM = 0.012;
const C1 = add(add(H0C, mul(FWD, -230)), add(mul(UP, 250), mul(LAT, 10))), T1 = add(H0C, add(mul(FWD, 110), mul(LAT, 10)));
const TR0 = U.that, TR1 = U.that + 2.4;
const camAt = (u: number): Cam => {
  const zs = 1 + ZOOM * Math.min(u, RISE0), k = smooth((u - RISE0) / (RISE1 - RISE0));
  let C = lerp(C0, C1, k), T = lerp(T0, T1, k);
  const back = 0.05 * smooth((u - RISE1 + 1.2) / (TR0 - RISE1 + 1.2)) + 0.08 * smooth((u - TR0) / (TR1 - TR0)) + 0.015 * smooth((u - TR1) / 3);
  C = add(T, mul(sub(C, T), 1 + back));
  const tr = smooth((u - TR0) / (TR1 - TR0)) + 0.04 * smooth((u - TR1) / 3);
  C = add(C, mul(LAT, 95 * tr)); T = add(T, mul(LAT, 95 * tr));
  return {C, R: lookAt(C, T, ROLL0 * (1 - k)), f: F0 * zs + (F0 * 0.92 - F0 * zs) * k};
};

// ---- the count (simulation v5, Pact typical good run 4316, `eng`, end of quarter) and the model generations ----
const GEN = [U.works + 0.1, U.works + 0.9, U.building + 0.45, U.building + 1.25];       // illustrative; steps land with the count
const STEPS: [number, number, string, string][] = [[0, 322, '≈ 320 million', 'end of March 2027'], [GEN[1], 495, '≈ 500 million', 'end of June 2027'],
  [GEN[2], 762, '≈ 760 million', 'end of September 2027'], [GEN[3], 1161, '≈ 1.2 billion', 'end of 2027']];
const GR = [8, 14, 24, 40];                               // radius (m) of generation g: ~x1.7 a step

// ---- the minds: a jittered lattice in every pod (hall 0: 6 x 6 x 2; the field: 3 x 3), filled in rank order as the count grows ----
const SITES = (() => {
  const r = rng(2027);
  const xs: number[] = [], ys: number[] = [], zs: number[] = [], hs: number[] = [], rk: number[] = [], nbs: number[] = [];
  const add1 = (h: number, p: number, LX: number, LY: number) => {
    const [x0, z0] = POD_FULL[p], pitch = 6.4 / LX, base = xs.length, n = LX * LX * LY, perm = Array.from({length: n}, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let s = 0; s < n; s++) {
      const ix = s % LX, iz = Math.floor(s / LX) % LX, iy = Math.floor(s / (LX * LX));
      xs.push(HALLS[h].dx + x0 + (ix + 0.5) * pitch + (r() - 0.5) * pitch * 0.3); zs.push(HALLS[h].dz + z0 + (iz + 0.5) * pitch + (r() - 0.5) * pitch * 0.3);
      ys.push(0.5 + iy + (r() - 0.5) * 0.3); hs.push(h); rk.push((perm[s] + r()) / n);
      nbs.push(ix < LX - 1 ? base + s + 1 : -1, iz < LX - 1 ? base + s + LX : -1, iy < LY - 1 ? base + s + LX * LX : -1);
    }
  };
  for (let p = 0; p < NPOD0; p++) add1(0, p, 6, 2);
  const n0 = xs.length;
  for (let h = 1; h < NH; h++) for (let p = 0; p < NPOD; p++) add1(h, p, 3, 1);
  const NS = xs.length, born = new Float32Array(NS), ink = new Uint8Array(NS), off = new Float32Array(NS), lod = new Float32Array(NS);
  const frac0 = STEPS[0][1] / STEPS[3][1];
  for (let i = 0; i < NS; i++) {
    ink[i] = r() < 0.12 ? 0 : 1 + Math.floor(r() * (INKS.length - 1)); off[i] = r() * 5; lod[i] = r();
    const fr = rk[i] * 0.97, k = STEPS.findIndex((s) => fr < s[1] / STEPS[3][1]);
    const h = hs[i];
    born[i] = k > 0 ? STEPS[k][0] + hash(i, 3) * 0.35 : h === 0 ? U.country + (fr / frac0) * 1.9 : HALLS[h].t + 0.08 + hash(i, 1) * 0.45;
    if (h > 0) born[i] = Math.max(born[i], HALLS[h].t + 0.08);
  }
  return {x: Float32Array.from(xs), y: Float32Array.from(ys), z: Float32Array.from(zs), h: Int32Array.from(hs), nb: Int32Array.from(nbs), born, ink, off, lod, NS, n0};
})();

// ---- the internet (screen space; it slides in with the truck): hubs, metro backbones, warm endpoints (people) ----
const SQ = {A: [1547, 489], u: [-70, 11], v: [53, 30], h: [-7, 75]};   // B8's first-frame machine cube, measured (render of CubesB8 f0)
const CUBE_C = [1536, 549];
const PSTAR: [number, number] = [1530, 676];             // the person whose job it is (below the cube)
// an open mesh that runs on past the right and bottom edges (the internet is far bigger than the frame)
const HUBS: [number, number][] = [[1232, 640], [1400, 384], [1702, 304], [1866, 476], [1772, 872], [1418, 904], [1640, 724], [2010, 706], [1600, 1130], [2010, 250]];
const LINKS: [number, number][] = [[0, 1], [0, 6], [0, 5], [1, 2], [2, 9], [2, 3], [3, 7], [6, 3], [6, 4], [4, 7], [4, 8], [5, 8]];
const GW = 0;                                             // the gateway hub: where the cable lands
// metro routing: diagonal first, then straight
const metro = (a: [number, number], b: [number, number]): [number, number][] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.min(Math.abs(dx), Math.abs(dy));
  return [a, [a[0] + Math.sign(dx) * m, a[1] + Math.sign(dy) * m], b];
};
const curve = (a: [number, number], b: [number, number], s: number): [number, number][] => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]), ny = b[0] - a[0], c: [number, number] = [mx + nx * 0.18 * s, my + ny * 0.18 * s];
  return Array.from({length: 13}, (_, i) => { const t = i / 12; return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]] as [number, number]; });
};
const inCube = (x: number, y: number) => x > 1440 && x < 1630 && y > 460 && y < 640;
const LEAVES = (() => {
  const r = rng(77), a: {x: number; y: number; hub: number}[] = [];
  HUBS.forEach((hb, k) => {
    const n = k === GW ? 12 : 20 + Math.floor(r() * 10);
    for (let q = 0; q < n * 3 && a.filter((l) => l.hub === k).length < n; q++) {
      const th = r() * 6.283, rad = 30 + r() * 62, x = hb[0] + Math.cos(th) * rad, y = hb[1] + Math.sin(th) * rad * 0.9;
      if (inCube(x, y) || x > W - 12 || y < 250 || y > H - 12 || Math.hypot(x - PSTAR[0], y - PSTAR[1]) < 24) continue;
      a.push({x, y, hub: k});
    }
  });
  a.push({x: PSTAR[0], y: PSTAR[1], hub: 6});
  return a;
})();
const NL = LEAVES.length, LSTAR = NL - 1;
// each hub's route to the gateway (BFS over LINKS)
const HUBPATH = (() => {
  const par = HUBS.map(() => -1), seen = HUBS.map((_, i) => i === GW), q = [GW];
  while (q.length) { const c = q.shift()!; for (const [a, b] of LINKS) { const o = a === c ? b : b === c ? a : -1; if (o >= 0 && !seen[o]) { seen[o] = true; par[o] = c; q.push(o); } } }
  return HUBS.map((_, i) => { const p = [i]; while (p[p.length - 1] !== GW) p.push(par[p[p.length - 1]]); return p; });
})();

const fadeZ = (q: number) => Math.max(0, Math.min(1, 1.35 - q / 1300)) ** 1.15;

// a polyline sampler: points + cumulative length
type PL = {P: [number, number][]; c: number[]; L: number};
const pl = (P: [number, number][]): PL => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return {P, c, L: c[c.length - 1]}; };
const at = (p: PL, s: number): [number, number] => {
  const d = Math.max(0, Math.min(p.L, s)); let i = 1; while (i < p.c.length - 1 && p.c[i] < d) i++;
  const k = (d - p.c[i - 1]) / Math.max(1e-6, p.c[i] - p.c[i - 1]); return [p.P[i - 1][0] + (p.P[i][0] - p.P[i - 1][0]) * k, p.P[i - 1][1] + (p.P[i][1] - p.P[i - 1][1]) * k];
};
const strokePart = (ctx: CanvasRenderingContext2D, p: PL, s0: number, s1: number) => {
  if (s1 <= s0) return; const a = at(p, s0); ctx.moveTo(a[0], a[1]);
  for (let i = 1; i < p.P.length; i++) if (p.c[i] > s0 && p.c[i] < s1) ctx.lineTo(p.P[i][0], p.P[i][1]);
  const b = at(p, s1); ctx.lineTo(b[0], b[1]);
};
const catmull = (pts: [number, number][], n = 16): [number, number][] => {
  const e = [pts[0], ...pts, pts[pts.length - 1]], S: [number, number][] = [];
  for (let i = 1; i < e.length - 2; i++) for (let k = 0; k < n; k++) { const t = k / n, [p0, p1, p2, p3] = [e[i - 1], e[i], e[i + 1], e[i + 2]];
    S.push([0, 1].map((j) => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t)) as [number, number]); }
  S.push(pts[pts.length - 1]); return S;
};
const B8G = {top: [23, 215, 152], left: [14, 159, 112], right: [16, 170, 119]};

export const HallV3: React.FC<{variant: V3}> = ({variant}) => {
  const frame = useCurrentFrame(), u = frame / FPS, VR = variant;
  const cam = camAt(u);
  const tpl = useMemo(() => Array.from({length: 48}, (_, i) => buildMind(9000 + i * 7919, 12, 16, 40, true)), []);
  const gens = useMemo(() => [[110, 160], [260, 420], [620, 1000], [1300, 2300]].map(([a, b], g) => buildMind(20261223 + g * 101, a, b, 40, true)), []);
  const buf = useMemo(() => ({X: new Float32Array(SITES.NS), Y: new Float32Array(SITES.NS), Z: new Float32Array(SITES.NS)}), []);
  const photo = 1 - smooth((u - U.data) / 1.2);
  const zs = 1 + ZOOM * Math.min(u, RISE0);
  const stepK = STEPS.reduce((k, s, j) => (u >= s[0] ? j : k), 0);
  const rd = snap((u - (U.first - 0.1)) / 0.4) * (1 - smooth((u - U.that) / 0.6));
  const truck = smooth((u - TR0) / (TR1 - TR0));
  const netX = (1 - truck) * 460;                                                  // the internet slides in with the truck
  const netA = snap((u - U.that - 0.35) / 0.5);
  // the model: generation g and the growth within its step
  const gNow = GEN.reduce((k, t, j) => (u >= t ? j : k), -1);
  const gK = gNow < 0 ? 0 : snap((u - GEN[gNow]) / 0.3);
  const MC: V = VR === 'D' ? add(H0C, [0, 80, 0]) : add(H0C, [0, 12, 0]);
  const modelDim = 1 - 0.4 * smooth((u - U.that - 0.4) / 1.0);
  // the cable, gate -> the internet's gateway hub (screen space)
  const GP0 = proj(cam, GATE), GWp: [number, number] = [HUBS[GW][0] + netX, HUBS[GW][1]];
  const CAB = GP0 ? pl(catmull([[GP0[0], GP0[1]], [GP0[0] + 40, GP0[1] + 30], [GP0[0] + 0.5 * (GWp[0] - GP0[0]), Math.max(GP0[1], GWp[1]) + 60], [GWp[0] - 60, GWp[1] + 16], GWp], 14)) : null;
  const tagAt = CAB ? at(CAB, CAB.L * 0.5) : [0, 0];

  const canvas = useCanvas((ctx) => {
    // LEDs on the still
    if (photo > 0) {
      (hall.leds as number[][]).forEach(([x, y, r0], i) => {
        const kind = hash(i, 1); if (kind < 0.5) return;
        const rate = kind < 0.85 ? 1.3 + hash(i, 2) * 2 : 7 + hash(i, 3) * 6, on = hash(i, Math.floor(u * rate + hash(i, 4) * 10)) < 0.5;
        const X = W / 2 + (x - W / 2) * zs, Y = H / 2 + (y - H / 2) * zs, s = Math.max(1.6, r0 * 0.8);
        ctx.globalAlpha = photo; ctx.fillStyle = on ? 'rgba(235,244,255,0.95)' : 'rgba(0,0,0,0.85)'; ctx.fillRect(X - s / 2, Y - s / 2, s, s);
      });
      ctx.globalAlpha = 1;
    }
    // ---- project every site once ----
    const {X, Y, Z} = buf, {x: sx, y: sy, z: sz, born, ink, off, nb, lod, h: sh, NS} = SITES;
    const [r0, r1, r2] = cam.R, [cx, cy, cz] = cam.C;
    const hallVis = HALLS.map((hl, h) => (h === 0 ? 1 : snap((u - hl.t) / (3 / FPS))));
    for (let i = 0; i < NS; i++) {
      if (u < born[i] - 0.3 || hallVis[sh[i]] <= 0) { Z[i] = -1; continue; }
      const dx = sx[i] - cx, dy = sy[i] - cy, dz = sz[i] - cz, q = r2[0] * dx + r2[1] * dy + r2[2] * dz;
      if (q <= NEAR) { Z[i] = -1; continue; }
      X[i] = W / 2 + (cam.f * (r0[0] * dx + r0[1] * dy + r0[2] * dz)) / q; Y[i] = H / 2 + (cam.f * (r1[0] * dx + r1[1] * dy + r1[2] * dz)) / q; Z[i] = q;
      if (X[i] < -40 || X[i] > W + 40 || Y[i] < -40 || Y[i] > H + 40) Z[i] = -1;
    }
    const pitchOf = (i: number) => (cam.f * (sh[i] === 0 ? 6.4 / 6 : 6.4 / 3)) / Z[i];
    const bloomOf = (i: number) => snap((u - born[i]) / 0.35);
    const podBox = (p: [number, number, number, number], dx: number, dz: number, top: boolean) => {
      const [x0, z0, x1, z1] = p, c: [number, number][] = [[x0 + dx, z0 + dz], [x1 + dx, z0 + dz], [x1 + dx, z1 + dz], [x0 + dx, z1 + dz]];
      for (let q = 0; q < 4; q++) {
        const [ax, az] = c[q], [bx, bz] = c[(q + 1) % 4];
        seg(ctx, cam, [ax, PH, az], [bx, PH, bz]); if (!top) { seg(ctx, cam, [ax, 0, az], [bx, 0, bz]); seg(ctx, cam, [ax, 0, az], [ax, PH, az]); }
      }
    };
    // ---- the steel wire: hall 0 block by block over the photo; the field halls each in one snap, fading with depth ----
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1;
    for (let h = 1; h < NH; h++) {
      const a = hallVis[h]; if (a <= 0) continue;
      const c = hallC(h), P = proj(cam, c); if (!P) continue;
      const s = (cam.f * 71) / P[2]; if (P[0] < -s || P[0] > W + s || P[1] < -s || P[1] > H + s) continue;
      const fz = fadeZ(P[2]); if (fz < 0.02) continue;
      ctx.globalAlpha = a * 0.4 * fz; ctx.beginPath();
      if (s > 70) for (const p of POD_FULL) podBox(p, HALLS[h].dx, HALLS[h].dz, s < 260);
      const {dx, dz} = HALLS[h], cr: V[] = [[HL.x0 + dx, 0, HL.z0 + dz], [HL.x1 + dx, 0, HL.z0 + dz], [HL.x1 + dx, 0, HL.z1 + dz], [HL.x0 + dx, 0, HL.z1 + dz]];
      for (let k = 0; k < 4; k++) { const A = cr[k], B = cr[(k + 1) % 4]; seg(ctx, cam, A, B); if (s > 110) { seg(ctx, cam, add(A, [0, HL.h, 0]), add(B, [0, HL.h, 0])); seg(ctx, cam, A, add(A, [0, HL.h, 0])); } }
      ctx.stroke();
    }
    const gateOpen = snap((u - U.that) / 0.4);
    ctx.globalAlpha = 0.9 - 0.35 * (1 - photo); ctx.beginPath();
    ITEMS.forEach((it, k) => {
      if (u < itemT(k)) return;
      if (it.kind === 'pod') podBox(POD0[it.i], 0, 0, false);
      else if (it.kind === 'tray') { const t = hall.trays[it.i] as V[]; seg(ctx, cam, t[0], t[1]); }
      else {
        const [A, B] = WALLS[it.i], top: V = [0, HL.h, 0];
        if (it.i === 3 && gateOpen > 0) {            // the near wall, with the gate opening in it
          const g0 = (HL.x1 - GATE[0] - 4 * gateOpen) / (HL.x1 - HL.x0), g1 = (HL.x1 - GATE[0] + 4 * gateOpen) / (HL.x1 - HL.x0);
          seg(ctx, cam, A, lerp(A, B, g0)); seg(ctx, cam, lerp(A, B, g1), B);
        } else seg(ctx, cam, A, B);
        seg(ctx, cam, add(A, top), add(B, top)); seg(ctx, cam, A, add(A, top));
      }
    });
    ctx.stroke(); ctx.globalAlpha = 1;

    // ---- the minds (all halls): hairlines between lattice neighbours, then nodes; near ones are whole minds ----
    ctx.lineWidth = 0.8;
    const linkP = INKS.map(() => new Path2D());
    for (let i = 0; i < NS; i++) {
      if (Z[i] < 0 || u < born[i] + 0.35) continue;
      const s = pitchOf(i); if (s < 4) continue;
      const ep = Math.floor((u + off[i]) / 0.7), te = (u + off[i]) - ep * 0.7, P = linkP[ink[i]];
      for (let q = 0; q < 3; q++) {
        const j = nb[i * 3 + q]; if (j < 0 || Z[j] < 0 || u < born[j] + 0.35) continue;
        const now = hash(i * 3 + q, ep) < 0.45, was = hash(i * 3 + q, ep - 1) < 0.45;
        const f = now && was ? 1 : now ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0; if (f <= 0) continue;
        P.moveTo(X[i], Y[i]); P.lineTo(X[i] + (X[j] - X[i]) * f, Y[i] + (Y[j] - Y[i]) * f);
      }
    }
    INKS.forEach((c, pc) => { ctx.strokeStyle = c; ctx.globalAlpha = pc === 0 ? 0.16 : 0.3; ctx.stroke(linkP[pc]); });
    const bands = INKS.map(() => [new Path2D(), new Path2D(), new Path2D()]);
    const near: number[] = [];
    for (let i = 0; i < NS; i++) {
      if (Z[i] < 0) continue;
      const s = pitchOf(i); if (s < 2.4 && lod[i] > 0.25 + 0.75 * (s / 2.4)) continue;      // thin out far pods (no glitter)
      const fz = fadeZ(Z[i]) * hallVis[sh[i]], a = fz * (hash(i, Math.floor((u + off[i]) * 5)) < 0.85 ? 1 : 0.45); if (a < 0.04) continue;
      const bd = a < 0.4 ? 0 : a < 0.8 ? 1 : 2, P = bands[ink[i]][bd], b = bloomOf(i);
      if (b <= 0) { if (u >= born[i] - 0.3) P.rect(X[i] - 1, Y[i] - 1, 2, 2); continue; }
      if (s >= 28) { near.push(i); continue; }
      const wd = Math.min(4.5, Math.max(1.8, s * 0.3)) * (0.4 + 0.6 * b);
      P.rect(X[i] - wd / 2, Y[i] - wd / 2, wd, wd);
      if (s >= 9) {
        const ep = Math.floor((u + off[i]) / 0.7), te = (u + off[i]) - ep * 0.7, k = snap(te / (4 / FPS));
        for (let q = 0; q < 3; q++) {
          const mv = hash(i * 7 + q, ep) < 0.4, A = (q / 3) * 6.283 + hash(i, q) * 2, ja = mv ? hash(i * 7 + q, ep - 1) : hash(i * 7 + q, ep);
          const th = A + (ja + (hash(i * 7 + q, ep) - ja) * k) * 1.4, rr = s * (0.24 + 0.14 * hash(i, q + 5)) * b, ww = wd * 0.62;
          P.rect(X[i] + Math.cos(th) * rr - ww / 2, Y[i] + Math.sin(th) * rr * 0.75 - ww / 2, ww, ww);
        }
      }
    }
    INKS.forEach((c, pc) => { ctx.fillStyle = c; [0.42, 0.68, 0.95].forEach((al, bd) => { ctx.globalAlpha = al; ctx.fill(bands[pc][bd]); }); });
    ctx.globalAlpha = 1;
    for (const i of near) drawMind(ctx, tpl[i % tpl.length], 5 + u + off[i], X[i], Y[i], Math.min(80, pitchOf(i) * 0.75) * (0.15 + 0.85 * bloomOf(i)));
    // from "works inside the labs" the field calms (still alive), so the streams and the model lead
    const calm = smooth((u - U.works + 0.3) / 1.0);
    if (calm > 0) { ctx.globalAlpha = 0.3 * calm; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }

    // ---- relays inside each hall, pod to pod toward its centre (always alive) ----
    const siteIn = (h: number, p: number, salt: number) => {
      const base = h === 0 ? p * 72 : SITES.n0 + ((h - 1) * NPOD + p) * 9, n = h === 0 ? 72 : 9;
      if (h === 0 && p >= NPOD0) return -1;
      for (let t = 0; t < 10; t++) { const i = base + Math.floor(hash(p * 13 + t, salt) * n); if (u >= born[i] + 0.35 && Z[i] > 0) return i; } return -1;
    };
    if (u >= U.data) for (let h = 0; h < NH; h++) {
      if (hallVis[h] < 1) continue;
      const hc = proj(cam, hallC(h)); if (!hc) continue;
      const hs = (cam.f * 71) / hc[2]; if (hs < 120 || hc[0] < -hs / 2 || hc[0] > W + hs / 2 || hc[1] < -hs / 2 || hc[1] > H + hs / 2) continue;
      const per = h === 0 ? 5 : hs > 300 ? 2 : 1, cyc = 0.6 + (h % 7) * 0.04, rep = Math.floor((u - U.data) / cyc + hash(h, 9)), rte = (u - U.data) + hash(h, 9) * cyc - rep * cyc;
      for (let q = 0; q < per; q++) {
        let p0 = -1; for (let t = 0; t < 20 && p0 < 0; t++) { const c = Math.floor(hash(q * 31 + t + h * 101, rep) * NPOD); if (PDC[c] > 16 && NEXT[c] >= 0) p0 = c; }
        if (p0 < 0) continue;
        const path: [number, number][] = [];
        for (let k = 0, p = p0; k < 7 && p >= 0; k++, p = NEXT[p]) { const i = siteIn(h, p, rep * 7 + q); if (i >= 0) path.push([X[i], Y[i]]); if (PDC[p] < 6) break; }
        if (path.length < 2) continue;
        const shown = Math.min(path.length - 1, rte / 0.07), fh = Math.floor(shown), fr = snap(shown - fh);
        ctx.globalAlpha = (h === 0 ? 1 : 0.85) * fadeZ(hc[2]);
        ctx.strokeStyle = INKS[1 + ((rep + q * 2 + h) % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = h === 0 ? 2.2 : 1.5;
        ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
        for (let k = 1; k <= fh; k++) ctx.lineTo(path[k][0], path[k][1]);
        if (fh < path.length - 1) ctx.lineTo(path[fh][0] + (path[fh + 1][0] - path[fh][0]) * fr, path[fh][1] + (path[fh + 1][1] - path[fh][1]) * fr);
        ctx.stroke();
        const ws = h === 0 ? 6 : 4; for (let k = 0; k <= fh; k++) ctx.fillRect(path[k][0] - ws / 2, path[k][1] - ws / 2, ws, ws);
      }
    }
    ctx.globalAlpha = 1;

    // ---- "works inside the labs": every hall's work streams hall to hall to hall 0, then up into the model; after "That changes"
    //      it streams to the gate instead ----
    const MP = proj(cam, MC), GP = proj(cam, GATE);
    if (u >= U.works - 0.2) {
      // each stream: an arc from a hall's centre pod up into the model (3D quadratic, apex above the midpoint); a bright head runs
      // along it over a faint trail. After "That changes" the arcs thin out and land on the gate instead.
      const NSTR = 44;
      for (let q = 0; q < NSTR; q++) {
        const cyc = 1.1 + 0.4 * hash(q, 5), ph = hash(q, 41) * cyc, rep = Math.floor((u - U.works + ph) / cyc), te = (u - U.works + ph) - rep * cyc;
        const start = u - te, toGate = start >= U.that; if (start < U.works - 0.05 || (toGate && q % 4)) continue;
        const cand = 1 + Math.floor(hash(q * 17 + 3, rep) * (NH - 1)), hl = HALLS[cand]; if (start < hl.t + 0.3) continue;
        const A = hallC(cand), B = toGate ? GATE : MC, M = add(lerp(A, B, 0.5), [0, (toGate ? 30 : 60) + 0.12 * Math.hypot(A[0] - B[0], A[2] - B[2]), 0]);
        const S: [number, number][] = []; let ok = true;
        for (let k = 0; k <= 20; k++) { const t = k / 20, p = add(add(mul(A, (1 - t) ** 2), mul(M, 2 * (1 - t) * t)), mul(B, t * t)), P = proj(cam, p); if (!P) { ok = false; break; } S.push([P[0], P[1]]); }
        if (!ok) continue;
        const path = pl(S), dur = 0.75, hd = smooth(te / dur) * path.L, life = 1 - smooth((te - dur) / 0.25); if (life <= 0) continue;
        const fz = fadeZ(proj(cam, A)![2]), col = INKS[1 + ((q + rep) % (INKS.length - 1))];
        ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.globalAlpha = 0.22 * life * Math.max(0.35, fz); ctx.beginPath(); strokePart(ctx, path, 0, hd); ctx.stroke();
        ctx.lineWidth = 2.4; ctx.globalAlpha = life * Math.max(0.5, fz); ctx.beginPath(); strokePart(ctx, path, Math.max(0, hd - 0.12 * path.L), hd); ctx.stroke();
        const h0 = at(path, 0); ctx.fillStyle = col; ctx.fillRect(h0[0] - 2.5, h0[1] - 2.5, 5, 5);
      }
      ctx.globalAlpha = 1;
    }

    // ---- the next model: generations ----
    if (gNow >= 0 && MP) {
      const pxm = cam.f / MP[2], appear = snap((u - GEN[0]) / 0.4);
      if (VR === 'D') {
        const R = (GR[Math.max(0, gNow - 1)] + (GR[gNow] - GR[Math.max(0, gNow - 1)]) * (gNow ? gK : 1)) * pxm * (0.2 + 0.8 * appear);
        ctx.globalAlpha = 0.9 - 0.35 * (1 - modelDim) / 0.4; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(MP[0], MP[1], R * 1.04, 0, 6.3); ctx.fill();
        ctx.globalAlpha = (0.55 + 0.15 * gNow) * modelDim;
        drawMind(ctx, gens[gNow], 6 + u, MP[0], MP[1], R * 0.95);
        // the rings: every earlier generation's size stays as a hairline (tree rings), the current edge in steel
        for (let g = 0; g < gNow; g++) {
          ctx.globalAlpha = 0.7 * modelDim; ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(MP[0], MP[1], GR[g] * pxm * 1.08, 0, 6.3); ctx.stroke();
        }
        ctx.globalAlpha = modelDim; ctx.strokeStyle = STEEL; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(MP[0], MP[1], R * 1.08, 0, 6.3); ctx.stroke();
        if (gNow > 0 && gK < 1) { ctx.globalAlpha = (1 - gK) * 0.9; ctx.strokeStyle = GLASS; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(MP[0], MP[1], R * (1.08 + 0.2 * gK), 0, 6.3); ctx.stroke(); }
        ctx.globalAlpha = 1;
      } else {
        // the stack: plate g sits on plate g-1, each wider; older plates dim but alive
        let y = 0;
        for (let g = 0; g <= gNow; g++) {
          const R = GR[g] * (g === gNow ? 0.3 + 0.7 * (g ? gK : appear) : 1), Y0 = 12 + y; y += 8;
          const poly = Array.from({length: 40}, (_, k) => proj(cam, add([H0C[0], Y0, H0C[2]], [Math.cos((k / 40) * 6.283) * R, 0, Math.sin((k / 40) * 6.283) * R])));
          if (poly.some((p) => !p)) continue;
          const cxp = poly.reduce((s, p) => s + p![0], 0) / 40, cyp = poly.reduce((s, p) => s + p![1], 0) / 40;
          const rx = Math.max(...poly.map((p) => Math.abs(p![0] - cxp))), ry = Math.max(...poly.map((p) => Math.abs(p![1] - cyp)));
          ctx.save(); ctx.beginPath(); poly.forEach((p, k) => (k ? ctx.lineTo(p![0], p![1]) : ctx.moveTo(p![0], p![1]))); ctx.closePath();
          ctx.globalAlpha = 0.92; ctx.fillStyle = '#000'; ctx.fill(); ctx.globalAlpha = (g === gNow ? 1 : 0.6) * modelDim; ctx.strokeStyle = g === gNow ? GLASS : STEEL; ctx.lineWidth = 1.3; ctx.stroke();
          ctx.clip(); ctx.translate(cxp, cyp); ctx.scale(1, ry / rx);
          ctx.globalAlpha = (g === gNow ? 0.95 : 0.5) * modelDim; drawMind(ctx, gens[g], 6 + u + g, 0, 0, rx * 1.05);
          ctx.restore();
        }
      }
    }

    // ---- "That changes": the cable from the gate to the internet's gateway; queries in (warm), work out (inks) ----
    const hubXY = (k: number): [number, number] => [HUBS[k][0] + netX, HUBS[k][1]];
    const leafXY = (l: number): [number, number] => [LEAVES[l].x + netX, LEAVES[l].y];
    const cableP = u >= U.that ? CAB : null;
    if (cableP && GP) {
      const reach = smooth((u - U.that - 0.05) / 0.9) * cableP.L;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.globalAlpha = 0.9; ctx.beginPath(); strokePart(ctx, cableP, 0, reach); ctx.stroke();
      ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.globalAlpha = 0.55;
      for (const o of [-4.5, -1.5, 1.5, 4.5]) { ctx.save(); ctx.translate(0, o); ctx.beginPath(); strokePart(ctx, cableP, 0, reach); ctx.stroke(); ctx.restore(); }
      ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
      // the gate: a small cool mark where the link leaves the hall
      ctx.strokeStyle = GLASS; ctx.lineWidth = 1.6; ctx.globalAlpha = gateOpen; ctx.strokeRect(GP[0] - 6, GP[1] - 6, 12, 12); ctx.globalAlpha = 1;
    }
    // the internet, on a soft black ground so the field never runs through it
    if (netA > 0) {
      ctx.save(); ctx.translate(1560 + netX, 610); ctx.scale(1, 0.85); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 470);
      g.addColorStop(0, `rgba(0,0,0,${0.9 * netA})`); g.addColorStop(0.7, `rgba(0,0,0,${0.82 * netA})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-470, -470, 940, 940); ctx.restore();
      const hubIn = (k: number) => snap((u - U.that - 0.35 - 0.06 * k) / 0.3) * netA;
      // backbones
      ctx.strokeStyle = STEEL; ctx.lineCap = 'round';
      LINKS.forEach(([a, b], e) => {
        const A = hubXY(a), B = hubXY(b), al = Math.min(hubIn(a), hubIn(b)); if (al <= 0) return;
        const P = VR === 'D' ? metro(A, B) : curve(A, B, hash(e, 3) < 0.5 ? 1 : -1);
        ctx.globalAlpha = 0.9 * al; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
        ctx.globalAlpha = 0.75 * al; ctx.strokeStyle = STEEL; ctx.lineWidth = VR === 'D' ? 2.2 : 1.3; ctx.stroke();
      });
      // leaves: people (warm), alive; spokes (D) or a forming/breaking local web (E)
      const ep = Math.floor(u / 0.6);
      ctx.lineWidth = 0.8;
      for (let l = 0; l < NL; l++) {
        const L = LEAVES[l], al = hubIn(L.hub) * snap((u - U.that - 0.45 - 0.06 * L.hub - hash(l, 2) * 0.3) / 0.25); if (al <= 0) continue;
        const p = leafXY(l), hb = hubXY(L.hub), jx = Math.sin(u * 0.9 + l) * 1.5, jy = Math.cos(u * 0.7 + l * 1.3) * 1.5;
        ctx.globalAlpha = 0.35 * al; ctx.strokeStyle = EMBER; ctx.beginPath();
        if (VR === 'D') { ctx.moveTo(hb[0], hb[1]); ctx.lineTo(p[0] + jx, p[1] + jy); }
        else for (let m = 0; m < NL; m++) { if (m === l || LEAVES[m].hub !== L.hub || hash(l * 131 + m, ep) > 0.12) continue; const q = leafXY(m); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 70) continue; ctx.moveTo(p[0] + jx, p[1] + jy); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
        const act = hash(l, Math.floor(u * 2.5 + hash(l, 9) * 7)) < 0.2;
        ctx.globalAlpha = al * (act ? 1 : 0.7); ctx.fillStyle = hash(l, 5) < 0.6 ? EMBER : GOLD; const s = l === LSTAR ? 7 : 4.5;
        ctx.fillRect(p[0] + jx - s / 2, p[1] + jy - s / 2, s, s);
      }
      // hubs
      HUBS.forEach((_, k) => {
        const al = hubIn(k); if (al <= 0) return; const p = hubXY(k);
        ctx.globalAlpha = al; ctx.fillStyle = '#000'; ctx.strokeStyle = VR === 'D' ? STEEL : GOLD; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p[0], p[1], VR === 'D' ? (k === GW ? 11 : 8) : 5, 0, 6.3); ctx.fill(); ctx.stroke();
      });
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    // traffic: a query leaves a person, runs hub to gateway, along the cable to the gate; the work comes back the same way
    const routeOf = (l: number): [number, number][] => {
      const L = LEAVES[l], hp = HUBPATH[L.hub], P: [number, number][] = [leafXY(l)];
      for (let k = 0; k < hp.length; k++) {
        if (k > 0 && VR === 'D') { const seg2 = metro(hubXY(hp[k - 1]), hubXY(hp[k])); P.push(seg2[1]); }
        else if (k > 0) { const c = curve(hubXY(hp[k - 1]), hubXY(hp[k]), 1); P.push(...c.slice(1, -1)); }
        P.push(hubXY(hp[k]));
      }
      return P;
    };
    if (cableP && u >= U.that + 0.6) {
      const cabRev = [...cableP.P].reverse();
      const T0q = U.that + 0.6, SPD = 1100;
      for (let e = 0; e < 170; e++) {
        const te = T0q + (-6 + Math.sqrt(36 + 24 * e)) / 12; if (te > u) break;          // 12 in the first second, then faster and faster
        const l = Math.floor(hash(e, 71) * (NL - 1)), route = pl([...routeOf(l), ...cabRev]);
        const sq = (u - te) * SPD;
        if (sq < route.L) {                                    // the query, warm, inbound
          const p = at(route, sq); ctx.globalAlpha = 1; ctx.fillStyle = hash(e, 5) < 0.5 ? EMBER : GOLD; ctx.fillRect(p[0] - 3, p[1] - 3, 6, 6);
          const p2 = at(route, Math.max(0, sq - 22)); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p2[0], p2[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        }
        const tw = te + route.L / SPD + 0.3, sw = (u - tw) * SPD;
        if (sw > 0 && sw < route.L) {                         // the work, machine inks, outbound
          const p = at(route, route.L - sw), p2 = at(route, route.L - Math.max(0, sw - 26)); ctx.globalAlpha = 1; ctx.strokeStyle = INKS[1 + (e % (INKS.length - 1))]; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(p2[0], p2[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        }
        if (sw >= route.L && sw < route.L + 200) { const p = leafXY(l); ctx.globalAlpha = 1 - (sw - route.L) / 200; ctx.strokeStyle = GLASS; ctx.lineWidth = 1.2; ctx.strokeRect(p[0] - 6, p[1] - 6, 12, 12); }
      }
      ctx.globalAlpha = 1;
    }
    // ---- one job: the person's query (a larger warm pulse) runs in; the work streams back and B8's cube builds beside them ----
    if (cableP && u >= U.skilled - 0.1) {
      const ps = leafXY(LSTAR), ring = snap((u - U.skilled + 0.1) / 0.3);
      ctx.globalAlpha = ring; ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(ps[0], ps[1], 17 + 3 * Math.sin(u * 6), 0, 6.3); ctx.stroke();
      const route = pl([...routeOf(LSTAR), ...[...cableP.P].reverse()]), SPDQ = 1500, tq = U.skilled + 0.1;
      const sq = (u - tq) * SPDQ;
      if (sq > 0 && sq < route.L) { const p = at(route, sq); ctx.globalAlpha = 1; ctx.fillStyle = GOLD; ctx.fillRect(p[0] - 6, p[1] - 6, 12, 12); }
      const arrive = tq + route.L / SPDQ;
      if (u > arrive && GP) { const fl = 1 - smooth((u - arrive) / 0.6); ctx.globalAlpha = fl; ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.strokeRect(GP[0] - 12 - 10 * (1 - fl), GP[1] - 12 - 10 * (1 - fl), 24 + 20 * (1 - fl), 24 + 20 * (1 - fl)); }
      // the work back: a dense stream of B8-green pulses, gate -> cable -> hubs -> the cube
      const outR = pl([...cableP.P, ...[...routeOf(LSTAR)].reverse().slice(0, -1), [CUBE_C[0] - 10, 612]]), t0w = Math.min(arrive + 0.2, U.start - 0.35);
      for (let e = 0; e < 40; e++) {
        const te = t0w + e * 0.035; if (te > u || te > U.finish + 0.1) break; const s = (u - te) * 2300; if (s > outR.L) continue;
        const p = at(outR, s), p2 = at(outR, Math.max(0, s - 30)); ctx.globalAlpha = 1; ctx.strokeStyle = '#19E3A1'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(p2[0], p2[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // the cube: its outline appears on "job" (empty), voxels build bottom-up from "start", complete on "finish"
    const cubeO = snap((u - U.job) / 0.3);
    if (cubeO > 0) {
      const {A, u: cu, v: cv, h: ch} = SQ, P = (a: number, b: number, c: number) => [A[0] + cu[0] * a + cv[0] * b + ch[0] * c, A[1] + cu[1] * a + cv[1] * b + ch[1] * c];
      const prog = smooth((u - U.start) / (U.finish + 0.2 - U.start)), nv = Math.round(1000 * prog);
      // outline (the empty job)
      ctx.globalAlpha = cubeO * (1 - 0.7 * prog); ctx.strokeStyle = '#19E3A1'; ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]); ctx.beginPath();
      const E: [number[], number[]][] = [[[0, 0, 0], [1, 0, 0]], [[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], [[0, 1, 0], [1, 1, 0]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 1]], [[0, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1]]];
      for (const [a, b] of E) { const p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke(); ctx.setLineDash([]);
      // voxels: layer by layer from the bottom (c = 9 .. 0), each layer row by row; painter's order back to front
      if (nv > 0) {
        const vox: [number, number, number][] = [];
        for (let k = 0; k < nv; k++) { const layer = 9 - Math.floor(k / 100), r = k % 100; vox.push([Math.floor(r / 10), r % 10, layer]); }
        vox.sort((p, q) => (q[2] - p[2]) || (p[0] + p[1] - q[0] - q[1]));
        const col = (c: number[], j: number) => { const m = 0.86 + 0.24 * j; return `rgb(${Math.round(c[0] * m)},${Math.round(c[1] * m)},${Math.round(c[2] * m)})`; };
        ctx.globalAlpha = 1; ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(0,40,28,0.3)';
        for (const [a, b, c] of vox) {
          const j = hash(a * 100 + b * 10 + c, 3), a0 = a / 10, b0 = b / 10, c0 = c / 10, d = 0.1;
          const face = (pts: number[][], fill: string) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke(); };
          face([P(a0, b0, c0), P(a0 + d, b0, c0), P(a0 + d, b0 + d, c0), P(a0, b0 + d, c0)], col(B8G.top, j));
          face([P(a0 + d, b0, c0), P(a0 + d, b0 + d, c0), P(a0 + d, b0 + d, c0 + d), P(a0 + d, b0, c0 + d)], col(B8G.left, j));
          face([P(a0, b0 + d, c0), P(a0 + d, b0 + d, c0), P(a0 + d, b0 + d, c0 + d), P(a0, b0 + d, c0 + d)], col(B8G.right, j));
        }
      }
      // B8's first frame also shows the next cube's first voxels landing beside it (a 3-voxel sliver, bottom right): the next job
      const sl = snap((u - U.finish - 0.45) / 0.15);
      if (sl > 0) {
        const A2 = [1612, 513], Q = (a: number, b: number, c: number) => [A2[0] + cu[0] * a + cv[0] * b + ch[0] * c, A2[1] + cu[1] * a + cv[1] * b + ch[1] * c];
        ctx.globalAlpha = sl;
        for (let b = 0; b < 3; b++) {
          const b0 = b / 10, d = 0.1, fill = (pts: number[][], c: number[]) => { ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); };
          fill([Q(0, b0, 0.9), Q(d, b0, 0.9), Q(d, b0 + d, 0.9), Q(0, b0 + d, 0.9)], B8G.top);
          fill([Q(d, b0, 0.9), Q(d, b0 + d, 0.9), Q(d, b0 + d, 1), Q(d, b0, 1)], B8G.left);
          fill([Q(0, b0 + d, 0.9), Q(d, b0 + d, 0.9), Q(d, b0 + d, 1), Q(0, b0 + d, 1)], B8G.right);
        }
      }
      ctx.globalAlpha = 1;
    }
    // a soft black field behind the readout
    if (rd > 0) {
      ctx.save(); ctx.translate(330, 140); ctx.scale(1, 0.36); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 520);
      g.addColorStop(0, `rgba(0,0,0,${0.92 * rd})`); g.addColorStop(0.62, `rgba(0,0,0,${0.85 * rd})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-520, -520, 1040, 1040); ctx.restore();
    }
  }, [frame]);

  // ---- labels (black-keyed) ----
  const KT: React.FC<React.ComponentProps<typeof Tag> & {o?: number}> = ({o = 1, ...p}) =>
    <g opacity={o} stroke="#000" strokeWidth={7} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
  const [, , val, date] = STEPS[stepK];
  const MPl = proj(cam, MC);
  const mR = MPl ? (VR === 'D' ? GR[Math.max(0, gNow)] * 1.1 : GR[Math.max(0, gNow)]) * cam.f / MPl[2] : 0;
  const tagModel = snap((u - U.next) / 0.3) * (1 - smooth((u - U.that - 0.3) / 0.6));
  const tagNet = snap((u - U.that - 1.0) / 0.4), tagQW = snap((u - U.once) / 0.3) * (1 - smooth((u - U.skilled - 0.3) / 0.5));
  const capA = 1 - snap((u - (U.first - 1.2)) / 0.3), capB = snap((u - (U.first - 0.8)) / 0.4) * (1 - snap((u - U.that - 0.6) / 0.3)), capC = snap((u - U.that - 0.9) / 0.3);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {photo > 0 && <AbsoluteFill style={{transform: `scale(${zs})`, transformOrigin: '50% 50%', opacity: photo}}>
      <Img src={staticFile('sectionB/b07_hall.jpg')} style={{width: W, height: H}} />
    </AbsoluteFill>}
    {canvas}
    <Svg>
      <g opacity={rd}>
        <Tag x={64} y={104} t={val} size={54} mono />
        <Tag x={66} y={146} t={`engineer-equivalents · ${date}`} size={24} c={K.mist} mono />
        <Tag x={66} y={196} t="United States: 340 million people" size={24} c={EMBER} mono />
      </g>
      {MPl && tagModel > 0 && (VR === 'D'
        ? <KT x={MPl[0] - mR - 22} y={MPl[1] + 9} t="the next model" size={30} anchor="end" o={tagModel} />
        : <KT x={MPl[0] - mR * 1.1 - 22} y={MPl[1] - 10} t="the next model" size={30} anchor="end" o={tagModel} />)}
      {tagNet > 0 && <KT x={HUBS[1][0] + netX - 34} y={HUBS[1][1] - 6} t="the internet" size={30} anchor="end" o={tagNet} />}
      {tagQW > 0 && <><KT x={tagAt[0]} y={tagAt[1] - 26} t="queries in" size={24} c={GOLD} mono anchor="middle" o={tagQW} /><KT x={tagAt[0]} y={tagAt[1] + 44} t="work out" size={24} c={GLASS} mono anchor="middle" o={tagQW} /></>}
    </Svg>
    {/* G9/G10 (Review 6): captions top-right under the SIMULATION tag, which holds while the simulated count is on screen */}
    <Caption under t="“a country of geniuses in a datacenter” · Dario Amodei, Machines of Loving Grace, 2024" o={capA} />
    <Caption under t="simulation (v5), typical run that goes well · halls and model generations illustrative" o={capB} />
    <Caption under t="illustrative · the internet, simplified" o={capC} />
    {rd > 0 && <div style={{opacity: rd}}><SimTag at={0} /></div>}
    {/* L23 r7 take: "Many people call that point AGI, artificial general intelligence." The ladder's AGI definition (Premise.tsx DEFS)
        lands on "AGI", top-left where the count stood (it left on "That changes"), on a soft black field */}
    {u >= U.agi - 0.05 && <div style={{position: 'absolute', left: 0, top: 0, width: 980, height: 330, opacity: snap((u - U.agi + 0.05) / 0.35),
      background: 'radial-gradient(ellipse 70% 62% at 34% 40%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 100%)'}}>
      <div style={{position: 'absolute', left: 64, top: 70, display: 'flex', alignItems: 'baseline', gap: 22}}>
        <span style={{fontFamily: F_NARRATOR, fontWeight: 500, fontSize: 56, fontStretch: '115%', color: '#F2F2EE'}}>{DEFS[1].term}</span>
        <span style={{fontFamily: F_NARRATOR, fontWeight: 300, fontSize: 30, fontStretch: '115%', color: '#F2F2EE', opacity: snap((u - U.artificial + 0.05) / 0.35)}}>{DEFS[1].long}</span>
      </div>
      <div style={{position: 'absolute', left: 66, top: 150, fontFamily: F_NARRATOR, fontWeight: 300, fontSize: 30, lineHeight: 1.3, color: '#D9D5CC',
        opacity: snap((u - U.artificial - 0.5) / 0.4)}}>{DEFS[1].def}</div>
    </div>}
  </AbsoluteFill>;
};
