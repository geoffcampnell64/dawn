// B6-B7 (L23, take A since 10 Dec: vo/P1v2/L23.mp3 = L23_takeA, "Ah-moh-DAY"; the previous take is L23_v1): "The hall", one continuous
// shot, L23 -> L25. Variants, chosen by the `variant` prop:
//  'D' (default since 10 Dec, hall v3: docs/hall_v3.md; code in HallV3.tsx) "Rings + metro internet": a data centre with a link to the
//      outside world. The field of halls tiles AWAY from us (hall 0 nearest, wide left and right), minds alive in every hall; all work
//      converges on the next model, which grows a generation at a time (earlier sizes left as rings); "That changes": a gate opens,
//      one cable to a simplified internet, queries in (warm) and work out (inks); one person's job ends as B8's first cube.
//  'E' (v3 alternative, HallV3.tsx) "Stack + organic internet".
//  'C' (C2, superseded 10 Dec) "Two scales, to Earth": v09's opening; on "works inside the labs" the camera
//      pushes in close on hall 0 (court, large model); on "That changes" a high pull-back, then a slow drift out to the cut. On the
//      pull-back more halls of the same grid keep snapping in ring by ring, outward over a large field that fades with depth (no
//      horizon line; illustrative, not counted, and the caption says so). Earth sits to the side (upper right) in the film's own
//      true-colour Earth (earth/Earth.tsx): mostly night, Europe's warm city lights, a cool day crescent. The cable runs from the
//      model out of the hall, through the job square (centred on B8's first-frame cube, 1536,549) and lands on Europe's lights.
//      Only hall 0 lacks the photo's corner pods and has the cleared court; every tiled hall is the full 8 x 8 grid.
//  'A' "Quiet field, bright core": the same opening; from "inside the labs" the field calms; relays converge on the model in a
//      cleared court; on "That changes" ONE fibre cable leaves hall 0's near-right wall, passes through the job square, runs off-frame.
// (A and C:) // Minds live INSIDE each pod's wireframe (a 6 x 6 x 2 lattice per pod; 1 mark = 25,000 engineer-equivalents; simulation v5, Pact
// typical good run 4316, `eng`, end of quarter: 322 M (Mar 2027) -> 1,161 M (Dec 2027)). Every mind is alive (MINDS style).
// Word times: vo/P1v2/L23.words.json (seconds into L23), robust cues (spoken.ts).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {Earth} from '../earth/Earth';
import {K, Svg, Tag} from '../charts/ChartKit';
import {Caption, INKS, hash, rng, smooth, snap, useCanvas} from './kit';
import {cueIn, Word} from './spoken';
import hall from './hall.json';
import l23 from '../../../vo/P1/L23.words.json';   // 11 Dec r7 take (ends "Many people call that point AGI, artificial general intelligence.")
import {HallV3} from './HallV3';

// ---- word cues, seconds into L23 (new take) ----
const WD = l23 as unknown as Word[];
const w = (word: string, n = 1) => cueIn(WD, 'L23', word, n);
const U = {country: w('country'), data: w('data'), first: w('first'), works: w('works'), inside: w('inside'), building: w('building'), next: w('next'),
  that: w('that changes'), once: w('once'), start: w('start'), finish: w('finish')};
export type HallVariant = 'A' | 'C' | 'D' | 'E';   // D/E: v3 (docs/hall_v3.md), in HallV3.tsx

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

// the solved still camera, and the risen camera (all four walls in frame; the hall sits right of B8's speck)
const CAM0 = hall.camera, F0 = CAM0.f, C0 = CAM0.C as V, R0 = CAM0.R as V[];
const T0 = add(C0, mul(R0[2], 40));
const ROLL0 = (() => { const L = lookAt(C0, T0, 0); return Math.atan2(dot(R0[0], L[1]), dot(R0[0], L[0])); })();
const C1: V = [-75, 105, 80], T1: V = [30, 0, -50];
const ZOOM = 0.012;                                   // the push on the still: +1.2% a second, a pure zoom
const RISE0 = U.first - 0.45, RISE1 = RISE0 + 2.95;                   // the rise starts just before "first year or two"
// variant C: in close on hall 0 for "works inside the labs ... the next model", then a high pull-back on "That changes"
const C_IN: V = [-48, 59, 56], T_IN: V = [26, 0, -30], C_OUT: V = [-162, 234, 206], T_OUT: V = [60, 0, -90];
const IN0 = U.works - 0.5, IN1 = U.building + 0.2, OUT0 = U.that, OUT1 = U.that + 2.4;
const camAt = (u: number, vr: HallVariant = 'C'): Cam => {
  const zs = 1 + ZOOM * Math.min(u, RISE0), k = smooth((u - RISE0) / (RISE1 - RISE0));
  let T = lerp(T0, T1, k);
  let C = lerp(C0, C1, k);
  if (vr === 'C') {
    const ki = smooth((u - IN0) / (IN1 - IN0)), ko = smooth((u - OUT0) / (OUT1 - OUT0));
    C = lerp(lerp(C, C_IN, ki), C_OUT, ko); T = lerp(lerp(T, T_IN, ki), T_OUT, ko);
    C = add(T, mul(sub(C, T), 1 + 0.06 * smooth((u - OUT1 + 0.6) / 3.2)));          // keeps drifting out to the cut (scale keeps growing)
    const az = 0.0035 * Math.max(0, u - RISE0) * k, d = sub(C, T), ca = Math.cos(az), sa = Math.sin(az);
    C = add(T, [d[0] * ca - d[2] * sa, d[1], d[0] * sa + d[2] * ca]);
    return {C, R: lookAt(C, T, ROLL0 * (1 - k)), f: F0 * zs + (F0 - F0 * zs) * k};
  }
  const az = 0.0035 * Math.max(0, u - RISE0) * k;                                     // a slow orbit keeps the camera alive
  const d = sub(C, T), ca = Math.cos(az), sa = Math.sin(az);
  C = add(T, mul([d[0] * ca - d[2] * sa, d[1], d[0] * sa + d[2] * ca], 1 + 0.08 * smooth((u - U.that) / 1.7)));   // eases back 8% on "That changes"
  return {C, R: lookAt(C, T, ROLL0 * (1 - k)), f: F0 * zs + (F0 - F0 * zs) * k};
};


// ---- the campus: the photo's hall (0) and 12 more like it, 84 m apart, nearest first ----
const HL = hall.hall, PH = hall.pod.h, STEEL = '#AFB7C2', GLASS = '#8FE3FF', EMBER_T = '#F06A2A';
const POD0 = hall.pods as [number, number, number, number][], NPOD0 = POD0.length;
// every tiled hall is the full 8 x 8 grid; only hall 0 (the photo's hall, the one we pull out of) lacks the photo's corner chunk
const POD_FULL: [number, number, number, number][] = (() => {
  const a = [...POD0], xs = [...new Set(POD0.map((p) => p[0]))].sort((p, q) => p - q), zs = [...new Set(POD0.map((p) => p[1]))].sort((p, q) => p - q);
  for (const x of xs) for (const z of zs) if (!POD0.some((p) => Math.abs(p[0] - x) < 0.05 && Math.abs(p[1] - z) < 0.05)) a.push([x, z, x + hall.pod.size, z + hall.pod.size]);
  return a;
})();
const NPOD = POD_FULL.length;
const SPACE = 84;
const HALLS: [number, number][] = (() => {
  const a: [number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (![[0, 2], [0, 3], [1, 3]].some(([p, q]) => p === i && q === j)) a.push([i * SPACE, -j * SPACE]);
  return a.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
})();
const NH = HALLS.length;
const hallT = (h: number) => RISE0 + 0.09 * (h - 1);                       // halls 1.. draw in snaps as the camera rises
// variant C, the pull-back: the field beyond the campus. More halls of the same grid keep snapping in, ring by ring outward from
// hall 0, through to the cut, fading with depth into black (no horizon line). Steel wire and a sparse speck texture only: these
// are not counted (the caption says so once they appear).
const FIELD: {dx: number; dz: number; t: number}[] = (() => {
  const a: {dx: number; dz: number; t: number}[] = [];
  for (let i = -16; i <= 24; i++) for (let j = -16; j <= 26; j++) {
    const dx = i * SPACE, dz = -j * SPACE; if (HALLS.some(([x, z]) => x === dx && z === dz)) continue;
    const ring = Math.hypot(i - 1.5, j - 1.5);
    a.push({dx, dz, t: U.that + 0.25 + 0.17 * ring + 0.06 * hash(i * 97 + j, 5)});
  }
  return a.sort((p, q) => p.t - q.t);
})();
const PODS: [number, number, number, number][] = HALLS.flatMap(([dx, dz]) => POD_FULL.map((p) => [p[0] + dx, p[1] + dz, p[2] + dx, p[3] + dz] as [number, number, number, number]));
const podC = (p: number): V => [(PODS[p][0] + PODS[p][2]) / 2, PH, (PODS[p][1] + PODS[p][3]) / 2];
const CI = (() => { let best = 0, bd = 1e9; POD0.forEach((p, i) => { const d = Math.hypot((p[0] + p[2]) / 2 - (HL.x0 + HL.x1) / 2, (p[1] + p[3]) / 2 - (HL.z0 + HL.z1) / 2); if (d < bd) { bd = d; best = i; } }); return best; })();
const CENTRE = podC(CI);
// relay graph: each pod's next hop, an adjacent pod (<= 9 m) closer to its hall's centre pod
const NEXT = POD_FULL.map((p, i) => {
  const c = podC(i), dc = Math.hypot(c[0] - CENTRE[0], c[2] - CENTRE[2]), opts: number[] = [];
  POD_FULL.forEach((_, j) => { const d = podC(j); if (Math.hypot(d[0] - c[0], d[2] - c[2]) < 9 && Math.hypot(d[0] - CENTRE[0], d[2] - CENTRE[2]) < dc - 2) opts.push(j); });
  return opts.length ? opts[Math.floor(hash(i, 77) * opts.length)] : -1;
});
// the cleared court at hall 0's centre (both variants): pods within COURT m of the centre pod's centre hold no minds and no wire
const COURT = 10;
const IN_COURT = POD_FULL.map((_, i) => { const c = podC(i); return Math.hypot(c[0] - CENTRE[0], c[2] - CENTRE[2]) < COURT; });
const PDC = POD_FULL.map((_, i) => { const c = podC(i); return Math.hypot(c[0] - CENTRE[0], c[2] - CENTRE[2]); });
// walls of hall 0: 0 left (x = x0, opens), 1 far-left (z = z0), 2 far-right (x = x1), 3 near (z = z1); 12 segments each
const WALLS: {A: V; B: V; n: V}[] = [
  {A: [HL.x0, 0, HL.z1], B: [HL.x0, 0, HL.z0], n: [-1, 0, 0]}, {A: [HL.x0, 0, HL.z0], B: [HL.x1, 0, HL.z0], n: [0, 0, -1]},
  {A: [HL.x1, 0, HL.z0], B: [HL.x1, 0, HL.z1], n: [1, 0, 0]}, {A: [HL.x1, 0, HL.z1], B: [HL.x0, 0, HL.z1], n: [0, 0, 1]}];
const NSEG = 12;
// hall 0's wire is drawn block by block, nearest to the still's camera first: one block a snap (3 frames) for the first ten, then four
type Item = {kind: 'pod' | 'tray' | 'wall'; i: number; d: number};
const ITEMS: Item[] = [
  ...POD0.map((p, i) => ({kind: 'pod' as const, i, d: IN_COURT[i] ? 1e9 : Math.hypot((p[0] + p[2]) / 2 - C0[0], (p[1] + p[3]) / 2 - C0[2])})),
  ...hall.trays.map((t, i) => ({kind: 'tray' as const, i, d: Math.hypot((t[0][0] + t[1][0]) / 2 - C0[0], (t[0][2] + t[1][2]) / 2 - C0[2]) * 0.6})),
  ...WALLS.map((wl, i) => ({kind: 'wall' as const, i, d: 1000 + Math.hypot((wl.A[0] + wl.B[0]) / 2 - C0[0], (wl.A[2] + wl.B[2]) / 2 - C0[2])})),
].sort((a, b) => a.d - b.d);
const itemT = (k: number) => U.country + (3 / FPS) * (k < 10 ? k : 10 + Math.floor((k - 10) / 4));

// ---- the count (simulation v5, Pact typical good run 4316, `eng`, end of quarter; data/wargame/v5 timeseries_Pact_2) ----
// 1 mark = 25,000 engineer-equivalents. Rolls quarter by quarter during "For the first year or two".
const PER = 25000;
const STEPS: [number, number, string, string][] = [            // [time, millions, readout, date]
  [0, 322, 'about 320 million', 'end of March 2027'], [U.first + 0.2, 495, 'about 500 million', 'end of June 2027'],
  [U.first + 0.85, 762, 'about 760 million', 'end of September 2027'], [U.first + 1.5, 1161, 'about 1.2 billion', 'end of 2027']];
const MK = STEPS.map((s) => Math.round((s[1] * 1e6) / PER));   // 12,880 ... 46,440 marks

// ---- the minds: a jittered 6 x 6 x 2 lattice inside every pod; each pod fills evenly as the count grows ----
const LX = 6, LY = 2, SLOT = LX * LX * LY, NS = PODS.length * SLOT, PITCH = 6.4 / LX;
const SITES = (() => {
  const r = rng(2027), x = new Float32Array(NS), y = new Float32Array(NS), z = new Float32Array(NS), born = new Float32Array(NS).fill(1e9);
  const ink = new Uint8Array(NS), off = new Float32Array(NS), nb = new Int32Array(NS * 3).fill(-1), key = new Float32Array(NS);
  for (let p = 0; p < PODS.length; p++) {
    const [x0, z0] = PODS[p], perm = Array.from({length: SLOT}, (_, i) => i);
    for (let i = SLOT - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let s = 0; s < SLOT; s++) {
      const i = p * SLOT + s, ix = s % LX, iz = Math.floor(s / LX) % LX, iy = Math.floor(s / (LX * LX));
      x[i] = x0 + (ix + 0.5) * PITCH + (r() - 0.5) * 0.4; z[i] = z0 + (iz + 0.5) * PITCH + (r() - 0.5) * 0.4; y[i] = 0.5 + iy + (r() - 0.5) * 0.3;
      ink[i] = r() < 0.12 ? 0 : 1 + Math.floor(r() * (INKS.length - 1)); off[i] = r() * 5;
      if (ix < LX - 1) nb[i * 3] = i + 1; if (iz < LX - 1) nb[i * 3 + 1] = i + LX; if (iy < LY - 1) nb[i * 3 + 2] = i + LX * LX;
      key[i] = (perm[s] + r()) / SLOT;
      if (p < NPOD && (IN_COURT[p] || p >= NPOD0)) key[i] = 9;     // hall 0's court and its missing corner: ranked last, never filled
    }
  }
  const ord = Array.from({length: NS}, (_, i) => i).sort((a, b) => key[a] - key[b]);
  ord.forEach((i, rk) => {
    const k = MK.findIndex((m) => rk < m); if (k < 0) return;
    const h = Math.floor(i / SLOT / NPOD);
    born[i] = k > 0 ? STEPS[k][0] + hash(i, 3) * 0.3 : h === 0 ? U.data + hash(i, 1) * 0.95 : 0;
    if (h > 0) born[i] = Math.max(born[i], hallT(h) + 0.1 + hash(i, 1) * 0.5);
  });
  return {x, y, z, born, ink, off, nb};
})();
const NS0 = NPOD * SLOT;                                         // hall 0's sites come first

// the next model's radius (m): a step each 1.2 s epoch from "building", each step snapping in 4 frames
const modelRm = (u: number) => { const t = u - U.building; if (t < 1.2) return 4.4; const st = Math.min(4, Math.floor(t / 1.2)); return 4.4 + 0.7 * (st - 1 + (st < 4 ? snap((t - st * 1.2) / 0.17) : 1)); };   // fills the 10 m court

// the fibre cable: a bundle of steel strands along one smooth curve (Catmull-Rom through screen points) on a black keyline; it
// reaches out from the wall in ~1 s; pulses few and slow at first, then accelerating (Geoff: "a curve, a fibre-optic cable")
const cable = (ctx: CanvasRenderingContext2D, pts: [number, number][], u: number, nStr = 18, width = 14, reachS = 1.0) => {
  const cr = (p0: number[], p1: number[], p2: number[], p3: number[], t: number) => [0, 1].map((i) => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t * t * t));
  const S: number[][] = [], ext = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < ext.length - 2; i++) for (let k = 0; k < 24; k++) S.push(cr(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], k / 24));
  S.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const L = cum[cum.length - 1];
  const nrm = S.map((_, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const reach = smooth((u - U.that - 0.1) / reachS);
  const strand = (o: number, s0: number, s1: number) => { ctx.beginPath(); let st = false;
    for (let i = 0; i < S.length; i++) { const s = cum[i] / L; if (s < s0 || s > s1) continue; const fan = 1 - Math.min(1, s / 0.12), off = o * (width / 2) * (0.35 + 0.65 * fan * 2.2);
      const x = S[i][0] + nrm[i][0] * off, y = S[i][1] + nrm[i][1] * off; if (st) ctx.lineTo(x, y); else ctx.moveTo(x, y); st = true; } ctx.stroke(); };
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#000'; ctx.lineWidth = width + 8; ctx.globalAlpha = 0.9; strand(0, 0, reach);
  ctx.strokeStyle = STEEL; ctx.lineWidth = 1;
  for (let f = 0; f < nStr; f++) { ctx.globalAlpha = 0.5; strand((f / (nStr - 1)) * 2 - 1, 0, reach); }
  const t = u - U.that - 0.5;
  if (t > 0) { ctx.lineWidth = 2.2; ctx.globalAlpha = 1;
    for (let f = 0; f < nStr; f += 2) for (let j = 0; j < 40; j++) { const te = 1.6 * Math.log(1 + (j + hash(f, 7)) / 1.4); if (te > t) break;
      const v = 0.18 * Math.exp((t - te) / 1.6), s = 0.18 * 1.6 * (Math.exp((t - te) / 1.6) - 1); if (s > 1.1) continue; const len = Math.min(0.12, 0.02 + 0.03 * v);
      ctx.strokeStyle = INKS[1 + Math.floor(hash(f * 61 + j, 8) * (INKS.length - 1))]; strand((f / (nStr - 1)) * 2 - 1, Math.max(0, s - len), Math.min(reach, s)); } }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt';
};
// variant C: Earth to the side (upper right), true colour from the film's Earth (earth/Earth.tsx, as in the Wells opening): the
// near half in night with warm city lights (people = warm), a thin cool day crescent and limb on the far side. The cable lands on it.
const EC = {x: 1770, y: 262, r: 228};
const EARTH_ALT = Math.sqrt(1 + ((H / 2) / Math.tan((25 * Math.PI) / 180) / EC.r) ** 2) - 1;   // disc radius EC.r at fov 50
const LAND: [number, number] = [EC.x - 0.44 * EC.r, EC.y + 0.22 * EC.r];       // where the cable lands (night side, city lights)
const SQ = {x: 1536, y: 549, s: 84};             // B8's first frame (match-cut): the machine cube's centre, measured 10 Dec (was the speck, 1540,591)
// the job square ("a skilled professional's job, start to finish"): appears on "start"; its network lands on "finish"
const jobSquare = (ctx: CanvasRenderingContext2D, u: number, speck: ReturnType<typeof buildMind>) => {
  if (u < U.start) return; const sq = snap((u - U.start) / 0.25);
  ctx.globalAlpha = sq; ctx.strokeStyle = GLASS; ctx.lineWidth = 1.5; ctx.fillStyle = '#000';
  ctx.fillRect(SQ.x - SQ.s / 2, SQ.y - SQ.s / 2, SQ.s, SQ.s); ctx.strokeRect(SQ.x - SQ.s / 2, SQ.y - SQ.s / 2, SQ.s, SQ.s); ctx.globalAlpha = 1;
  const land = snap((u - U.finish) / 0.3); if (land > 0) drawMind(ctx, speck, 3 + u, SQ.x, SQ.y, 30 * land);
};

export const Hall: React.FC<{t0: number; variant?: HallVariant}> = ({variant = 'D', t0}) =>
  variant === 'D' || variant === 'E' ? <HallV3 variant={variant} /> : <HallAC t0={t0} variant={variant} />;
const HallAC: React.FC<{t0: number; variant?: HallVariant}> = ({variant = 'C'}) => {
  const frame = useCurrentFrame(), u = frame / FPS, VR = variant;
  const cam = camAt(u, VR);
  const tpl = useMemo(() => Array.from({length: 48}, (_, i) => buildMind(9000 + i * 7919, 12, 16, 40, true)), []);
  const model = useMemo(() => buildMind(20261223, 900, 1800, 40, true), []);
  const speck = useMemo(() => buildMind(2027, 60, 150, 120, true), []);           // B8's speck network (CubesB8 mindA)
  const buf = useMemo(() => ({X: new Float32Array(NS), Y: new Float32Array(NS), Z: new Float32Array(NS)}), []);
  const photo = 1 - smooth((u - U.data) / 1.2);
  const zs = 1 + ZOOM * Math.min(u, RISE0);
  const stepK = STEPS.reduce((k, s, j) => (u >= s[0] ? j : k), 0), rd = snap((u - (U.first - 0.85)) / 0.4) * (VR === 'C' ? 1 - smooth((u - U.that) / 0.6) : 1);

  const canvas = useCanvas((ctx) => {
    // LEDs on the still: most steady (the photo shows them), some blink in whole frames, a few flicker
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
    const {X, Y, Z} = buf, {x: sx, y: sy, z: sz, born, ink, off, nb} = SITES;
    const [r0, r1, r2] = cam.R, [cx, cy, cz] = cam.C;
    for (let i = 0; i < NS; i++) {
      if (u < born[i] - 0.3) { Z[i] = -1; continue; }
      const dx = sx[i] - cx, dy = sy[i] - cy, dz = sz[i] - cz, q = r2[0] * dx + r2[1] * dy + r2[2] * dz;
      if (q <= NEAR) { Z[i] = -1; continue; }
      X[i] = W / 2 + (cam.f * (r0[0] * dx + r0[1] * dy + r0[2] * dz)) / q; Y[i] = H / 2 + (cam.f * (r1[0] * dx + r1[1] * dy + r1[2] * dz)) / q; Z[i] = q;
      if (X[i] < -80 || X[i] > W + 80 || Y[i] < -80 || Y[i] > H + 80) Z[i] = -1;
    }
    const bloomOf = (i: number) => snap((u - born[i]) / 0.35);
    const fade = (q: number) => Math.max(0.35, Math.min(1, 1.35 - q / 400));          // distance falls toward black
    // the wall bow: local density (hall 0's minds within 9 m of a joint), <= 3% of the wall's length at the densest joint
    const dens = (p: V) => { let c = 0; for (let i = 0; i < NS0; i++) if (u >= born[i] && (sx[i] - p[0]) ** 2 + (sz[i] - p[2]) ** 2 < 81) c++; return c; };
    const DMAX = 110;
    const joints = WALLS.map((wl) => {
      const L = Math.hypot(...sub(wl.B, wl.A));
      return Array.from({length: NSEG + 1}, (_, j) => {
        const base = lerp(wl.A, wl.B, j / NSEG), b = 0.03 * L * Math.min(1, dens(base) / DMAX) * Math.sin((Math.PI * j) / NSEG);
        return add(base, mul(wl.n, b));
      });
    });
    const podBox = (p: [number, number, number, number]) => {
      const [x0, z0, x1, z1] = p, c: [number, number][] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      for (let q = 0; q < 4; q++) {
        const [ax, az] = c[q], [bx, bz] = c[(q + 1) % 4];
        seg(ctx, cam, [ax, 0, az], [bx, 0, bz]); seg(ctx, cam, [ax, PH, az], [bx, PH, bz]); seg(ctx, cam, [ax, 0, az], [ax, PH, az]);
      }
    };
    // ---- the steel wire: hall 0 block by block; the other halls each in one snap, fading with distance ----
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1.1;
    for (let h = 1; h < NH; h++) {
      const a = snap((u - hallT(h)) / (3 / FPS)); if (a <= 0) continue;
      const [dx, dz] = HALLS[h], q = toCam(cam, [(HL.x0 + HL.x1) / 2 + dx, 0, (HL.z0 + HL.z1) / 2 + dz])[2];
      ctx.globalAlpha = a * 0.42 * fade(q); ctx.beginPath();
      for (let p = 0; p < NPOD; p++) podBox(PODS[h * NPOD + p]);
      const c: V[] = [[HL.x0 + dx, 0, HL.z0 + dz], [HL.x1 + dx, 0, HL.z0 + dz], [HL.x1 + dx, 0, HL.z1 + dz], [HL.x0 + dx, 0, HL.z1 + dz]];
      for (let k = 0; k < 4; k++) { const A = c[k], B = c[(k + 1) % 4]; seg(ctx, cam, A, B); seg(ctx, cam, add(A, [0, HL.h, 0]), add(B, [0, HL.h, 0])); seg(ctx, cam, A, add(A, [0, HL.h, 0])); }
      ctx.stroke();
    }
    // the field beyond the campus (C, from "That changes"): pod tops + hall outline in steel, a few ink specks per pod
    if (VR === 'C' && u >= FIELD[0].t) {
      const fF = (q: number) => Math.max(0, Math.min(1, 1.2 - q / 1100)) ** 1.8;
      const cxH = (HL.x0 + HL.x1) / 2, czH = (HL.z0 + HL.z1) / 2;
      const vis: {dx: number; dz: number; a: number; s: number}[] = [];
      for (const fh of FIELD) {
        if (u < fh.t) break;
        const P = proj(cam, [cxH + fh.dx, 0, czH + fh.dz]); if (!P) continue;
        const s = (cam.f * 80) / P[2]; if (P[0] < -s || P[0] > W + s || P[1] < -s || P[1] > H + s) continue;
        const a = snap((u - fh.t) / (3 / FPS)) * fF(P[2]); if (a < 0.02) continue;
        vis.push({dx: fh.dx, dz: fh.dz, a, s});
      }
      ctx.strokeStyle = STEEL; ctx.lineWidth = 1;
      for (const v of vis) {
        ctx.globalAlpha = 0.48 * v.a; ctx.beginPath();
        if (v.s > 60) for (const p of POD_FULL) { const [x0, z0, x1, z1] = p, c: V[] = [[x0 + v.dx, PH, z0 + v.dz], [x1 + v.dx, PH, z0 + v.dz], [x1 + v.dx, PH, z1 + v.dz], [x0 + v.dx, PH, z1 + v.dz]];
          for (let k = 0; k < 4; k++) seg(ctx, cam, c[k], c[(k + 1) % 4]); }
        const c: V[] = [[HL.x0 + v.dx, 0, HL.z0 + v.dz], [HL.x1 + v.dx, 0, HL.z0 + v.dz], [HL.x1 + v.dx, 0, HL.z1 + v.dz], [HL.x0 + v.dx, 0, HL.z1 + v.dz]];
        for (let k = 0; k < 4; k++) seg(ctx, cam, c[k], c[(k + 1) % 4]);
        ctx.stroke();
      }
      for (const v of vis) {
        const ws = Math.max(1.4, Math.min(3, v.s / 70)), paths = INKS.map(() => new Path2D()), seed = v.dx * 3 + v.dz * 7;
        POD_FULL.forEach((p, pi) => { for (let k = 0; k < 4; k++) {
          const id = pi * 4 + k, hs = hash(id + seed, 11); if (hash(id + seed, Math.floor(u * 5 + hs * 9)) > 0.85) continue;
          const P = proj(cam, [p[0] + v.dx + 1.6 + (k % 2) * 3.2, 1, p[1] + v.dz + 1.6 + Math.floor(k / 2) * 3.2]);
          if (P) paths[1 + Math.floor(hs * (INKS.length - 1))].rect(P[0] - ws / 2, P[1] - ws / 2, ws, ws); } });
        ctx.globalAlpha = 0.55 * v.a; for (let pc = 1; pc < INKS.length; pc++) { ctx.fillStyle = INKS[pc]; ctx.fill(paths[pc]); }
      }
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = 0.9 - 0.35 * (1 - photo); ctx.beginPath();
    ITEMS.forEach((it, k) => {
      if (u < itemT(k)) return;
      if (it.kind === 'pod') podBox(POD0[it.i]);
      else if (it.kind === 'tray') { const t = hall.trays[it.i] as V[]; seg(ctx, cam, t[0], t[1]); }
      else {
        const J = joints[it.i];
        for (let s = 0; s < NSEG; s++) {
          const a = J[s], b = J[s + 1];
          const top: V = [0, HL.h, 0];
          seg(ctx, cam, a, b); seg(ctx, cam, add(a, top), add(b, top)); seg(ctx, cam, b, add(b, top));
          if (s === 0) seg(ctx, cam, a, add(a, top));
        }
      }
    });
    ctx.stroke(); ctx.globalAlpha = 1;

    // ---- the minds ----
    const sp = (i: number) => (cam.f * PITCH) / Z[i];                                 // lattice spacing on screen (px)
    // hairlines between lattice neighbours, forming and breaking on each mind's own epoch
    ctx.lineWidth = 0.8;
    for (let pc = 0; pc < INKS.length; pc++) {
      ctx.strokeStyle = INKS[pc]; ctx.globalAlpha = pc === 0 ? 0.18 : 0.34; ctx.beginPath();
      for (let i = 0; i < NS; i++) {
        if (ink[i] !== pc || Z[i] < 0 || u < born[i] + 0.35) continue;
        const s = sp(i); if (s < 4.5) continue;
        const ep = Math.floor((u + off[i]) / 0.7), te = (u + off[i]) - ep * 0.7;
        for (let q = 0; q < 3; q++) {
          const j = nb[i * 3 + q]; if (j < 0 || Z[j] < 0 || u < born[j] + 0.35) continue;
          const now = hash(i * 3 + q, ep) < 0.45, was = hash(i * 3 + q, ep - 1) < 0.45;
          const f = now && was ? 1 : now ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0; if (f <= 0) continue;
          ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] + (X[j] - X[i]) * f, Y[i] + (Y[j] - Y[i]) * f);
        }
      }
      ctx.stroke();
    }
    // far minds: flickering squares of their ink; mid: a small mind (a node and three satellites that snap about); near: full minds
    const near: number[] = [];
    for (let i = 0; i < NS; i++) if (Z[i] > 0 && u > born[i] && sp(i) >= 28) near.push(i);
    for (let pc = 0; pc < INKS.length; pc++) {
      ctx.fillStyle = INKS[pc]; ctx.strokeStyle = INKS[pc];
      for (const band of [0, 1, 2]) {
        ctx.globalAlpha = [0.45, 0.7, 1][band]; ctx.beginPath();
        for (let i = 0; i < NS; i++) {
          if (ink[i] !== pc || Z[i] < 0) continue;
          const s = sp(i), a = fade(Z[i]) * (hash(i, Math.floor((u + off[i]) * 5)) < 0.85 ? 1 : 0.45), bd = a < 0.5 ? 0 : a < 0.85 ? 1 : 2;
          if (bd !== band) continue;
          const b = bloomOf(i);
          if (b <= 0) { if (u >= born[i] - 0.3) ctx.rect(X[i] - 1, Y[i] - 1, 2, 2); continue; }          // the LED point before it blooms
          if (s >= 28) continue;
          const w = Math.min(4.5, Math.max(2.2, s * 0.26)) * (0.4 + 0.6 * b);
          ctx.rect(X[i] - w / 2, Y[i] - w / 2, w, w);
          if (s >= 9) {                                                                // the satellites
            const ep = Math.floor((u + off[i]) / 0.7), te = (u + off[i]) - ep * 0.7, k = snap(te / (4 / FPS));
            for (let q = 0; q < 3; q++) {
              const mv = hash(i * 7 + q, ep) < 0.4, A = (q / 3) * 6.283 + hash(i, q) * 2, ja = mv ? hash(i * 7 + q, ep - 1) : hash(i * 7 + q, ep);
              const th = A + (ja + (hash(i * 7 + q, ep) - ja) * k) * 1.4, rr = s * (0.24 + 0.14 * hash(i, q + 5)) * b, ww = w * 0.62;
              ctx.rect(X[i] + Math.cos(th) * rr - ww / 2, Y[i] + Math.sin(th) * rr * 0.75 - ww / 2, ww, ww);
            }
          }
        }
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const i of near) drawMind(ctx, tpl[i % tpl.length], 5 + u + off[i], X[i], Y[i], Math.min(80, sp(i) * 0.75) * (0.15 + 0.85 * bloomOf(i)));
    // "works inside the labs": the field calms to a low-contrast texture, so the relays, the model and the cable read on top
    const calm = smooth((u - U.works) / 1.2);
    if (calm > 0) { ctx.globalAlpha = 0.62 * calm; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }

    // ---- relays pod to pod toward each hall's centre pod (from "works"); in hall 0 from "building" they end at the next model ----
    if (u >= U.works) {
      const siteIn = (p: number, salt: number) => { for (let t = 0; t < 12; t++) { const i = p * SLOT + Math.floor(hash(p * 13 + t, salt) * SLOT); if (u >= born[i] + 0.35 && Z[i] > 0) return i; } return -1; };
      const PC = proj(cam, CENTRE);
      for (let h = 0; h < NH; h++) {
        const per = h === 0 ? 6 : 2, cyc = 0.6 + h * 0.03, rep = Math.floor((u - U.works) / cyc + hash(h, 9)), rte = (u - U.works) + hash(h, 9) * cyc - rep * cyc;
        if (h > 0 && u < hallT(h) + 0.5) continue;
        const hc = toCam(cam, add(CENTRE, [HALLS[h][0], 0, HALLS[h][1]])); if (hc[2] <= NEAR) continue;
        for (let q = 0; q < per; q++) {
          let p0 = -1; for (let t = 0; t < 20 && p0 < 0; t++) { const c = Math.floor(hash(q * 31 + t + h * 101, rep) * NPOD); if (PDC[c] > 16 && NEXT[c] >= 0) p0 = c; }
          if (p0 < 0) continue;
          const path: [number, number][] = [];
          for (let k = 0, p = p0; k < 7 && p >= 0; k++, p = NEXT[p]) { const i = siteIn(h * NPOD + p, rep * 7 + q); if (i >= 0) path.push([X[i], Y[i]]); if (PDC[p] < 6) break; }
          if (h === 0 && u >= U.building && PC) path.push([PC[0], PC[1]]);
          if (path.length < 2) continue;
          const shown = Math.min(path.length - 1, rte / 0.07);
          ctx.globalAlpha = h === 0 ? 1 : 0.8 * fade(hc[2]);
          ctx.strokeStyle = INKS[1 + ((rep + q * 2 + h) % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = h === 0 ? 2.4 : 1.6;
          ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
          const fh = Math.floor(shown), fr = snap(shown - fh);
          for (let k = 1; k <= fh; k++) ctx.lineTo(path[k][0], path[k][1]);
          if (fh < path.length - 1) ctx.lineTo(path[fh][0] + (path[fh + 1][0] - path[fh][0]) * fr, path[fh][1] + (path[fh + 1][1] - path[fh][1]) * fr);
          ctx.stroke();
          const ws = h === 0 ? 7 : 4; for (let k = 0; k <= fh; k++) ctx.fillRect(path[k][0] - ws / 2, path[k][1] - ws / 2, ws, ws);
        }
      }
      ctx.globalAlpha = 1;
    }
    // ---- the next model, in the court: grows a step each 1.2 s epoch from "building", on a black keyline disc ----
    const MP = proj(cam, add(CENTRE, [0, 3, 0]));
    if (u >= U.building - 0.4 && MP) {
      const bloom = snap((u - U.building + 0.4) / 0.5), R = ((1.4 * modelRm(u) * cam.f) / MP[2]) * (0.15 + 0.85 * bloom);
      ctx.fillStyle = '#000'; ctx.globalAlpha = 0.92; ctx.beginPath(); ctx.ellipse(MP[0], MP[1], R * 1.18, R * 0.86, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      drawMind(ctx, model, 6 + u, MP[0], MP[1], R);
    }
    // ---- "That changes": ONE fibre cable out of hall 0's near-right wall, through the job square, then on (A: off-frame right;
    //      C: up and over the horizon to Earth's limb) ----
    const kOut = VR === 'C' ? smooth((u - OUT0 - 0.2) / (OUT1 - OUT0)) : 0;
    if (kOut > 0) {                                                // the field never crosses Earth: cut its disc out of the canvas
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; const g = ctx.createRadialGradient(EC.x, EC.y, EC.r * 0.98, EC.x, EC.y, EC.r * 1.3);
      g.addColorStop(0, `rgba(0,0,0,${kOut})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(EC.x - EC.r * 1.4, EC.y - EC.r * 1.4, EC.r * 2.8, EC.r * 2.8);
      ctx.restore();
    }
    if (u >= U.that) {
      const zc = (HL.z0 + HL.z1) / 2 + 6, gate = proj(cam, [HL.x1, 1.2, zc]), src = VR === 'C' && MP ? [MP[0], MP[1]] : proj(cam, [HL.x1 - 14, 1, zc]);
      if (gate && src) {
        const pts: [number, number][] = VR === 'C'
          ? [[src[0], src[1]], [gate[0], gate[1]], [gate[0] + 150, gate[1] + 50], [SQ.x - 70, SQ.y + 50], [SQ.x, SQ.y], [SQ.x + 26, SQ.y - 96], [LAND[0] - 30, LAND[1] + 52], LAND]
          : [[src[0], src[1]], [gate[0], gate[1]], [gate[0] + 110, gate[1] + 160], [1330, 790], [SQ.x - 40, SQ.y + 120], [SQ.x, SQ.y], [SQ.x + 120, SQ.y - 150], [W + 80, 260]];
        cable(ctx, pts, u, 18, 14, VR === 'C' ? 1.9 : 1.0);
        const land = VR === 'C' ? snap((u - U.that - 1.9) / 0.3) : 0;     // a small cool node where it lands
        if (land > 0) { ctx.globalAlpha = land; ctx.strokeStyle = GLASS; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(LAND[0], LAND[1], 9, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      }
      jobSquare(ctx, u, speck);
    }
    // a soft black field behind the readout, so the far halls never cross the numbers
    if (rd > 0) {
      ctx.save(); ctx.translate(330, 140); ctx.scale(1, 0.36); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 520);
      g.addColorStop(0, `rgba(0,0,0,${0.92 * rd})`); g.addColorStop(0.62, `rgba(0,0,0,${0.85 * rd})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-520, -520, 1040, 1040); ctx.restore();
    }
  }, [frame]);

  // ---- labels (black-keyed so they read over the field) ----
  const KT: React.FC<React.ComponentProps<typeof Tag> & {o?: number}> = ({o = 1, ...p}) =>
    <g opacity={o} stroke="#000" strokeWidth={7} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
  const [, , val, date] = STEPS[stepK];
  const labsP = proj(cam, [HL.x0, HL.h * 0.35, HL.z1]), modelP = proj(cam, add(CENTRE, [0, 3, 0]));
  const modelR = modelP ? (1.4 * modelRm(u) * cam.f) / modelP[2] : 0;
  const capA = 1 - snap((u - (U.first - 1.2)) / 0.3), capB = snap((u - (U.first - 0.8)) / 0.4);
  const tagJob = snap((u - U.start) / 0.3);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {photo > 0 && <AbsoluteFill style={{transform: `scale(${zs})`, transformOrigin: '50% 50%', opacity: photo}}>
      <Img src={staticFile('sectionB/b07_hall.jpg')} style={{width: W, height: H}} />
    </AbsoluteFill>}
    {VR === 'C' && u >= OUT0 && <AbsoluteFill style={{opacity: smooth((u - OUT0 - 0.2) / (OUT1 - OUT0))}}>
      <Earth lat={62} lon={42} alt={EARTH_ALT} pitch={0} heading={0} fov={50} decl={-15} sunLon={172} dLon={1.2} grade={0.25} lights={1.6}
        exposure={1.05} shiftX={EC.x - W / 2} shiftY={EC.y - H / 2} />
    </AbsoluteFill>}
    {canvas}
    <Svg>
      <g opacity={rd}>
        <Tag x={64} y={104} t={val} size={54} mono />
        <Tag x={66} y={146} t={`engineer-equivalents · ${date}`} size={24} c={K.mist} mono />
        <Tag x={66} y={196} t="United States: 340 million people" size={24} c={EMBER_T} mono />
      </g>
      {labsP && u >= U.inside && <KT x={Math.max(240, Math.min(1860, labsP[0] - 10))} y={Math.min(1030, labsP[1] + 40)} t="the labs" size={28} anchor="end" o={snap((u - U.inside) / 0.3) * (VR === 'C' ? 1 - smooth((u - OUT0) / 0.8) : 1)} />}
      {modelP && u >= U.next && <KT x={modelP[0] - modelR * 1.2 - 18} y={modelP[1] - modelR * 0.6} t="the next model" size={28} anchor="end" o={snap((u - U.next) / 0.3)} />}
      {tagJob > 0 && <><KT x={1880} y={SQ.y + 100} t="a skilled professional's job," size={26} anchor="end" o={tagJob} /><KT x={1880} y={SQ.y + 134} t="start to finish" size={26} anchor="end" o={tagJob} /></>}
    </Svg>
    <Caption t="“a country of geniuses in a datacenter” · Dario Amodei, Machines of Loving Grace, 2024" o={capA} under />
    <Caption under t={`simulation (v5), typical run that goes well · 1 mark = ${PER.toLocaleString('en-US')} engineer-equivalents (work, not copies) · campus layout illustrative`} o={capB * (VR === 'C' ? 1 - snap((u - U.that - 0.9) / 0.3) : 1)} since={u - U.first + 0.8} />
    {VR === 'C' && <Caption under t="campus: simulation (v5), 1 mark = 25,000 engineer-equivalents · the field beyond it is illustrative, not counted" o={snap((u - U.that - 1.0) / 0.3)} since={u - U.that - 1.0} />}
  </AbsoluteFill>;
};
