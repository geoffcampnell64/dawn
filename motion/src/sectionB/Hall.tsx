// B6-B7 (L23, new take vo/P1v2/L23.mp3): "The hall fills" (docs/design_dc.md, revision 3, Geoff's 10 Dec notes). One continuous shot, L23 -> L25.
// The approved hall still (P1-A16_dc_hall_v3) with a solved camera (tools/edit/sectionB_hall.py -> hall.json): a slow push that is a
// pure zoom, so the steel wire model stays locked while it draws block by block in stepper snaps. The photo dims to black and the
// camera rises over the campus: the photo's hall plus 12 more like it, receding. The minds live INSIDE each pod's wireframe (the black
// cubes): a 6 x 6 x 2 lattice per pod, minds blooming into it and packing it (1 mark = 20,000 engineer-equivalents, simulation medoid:
// 319 M at the start of 2027 -> 974 M at the start of 2028, quarterly = 15,950 -> 48,700 marks of 55,224 slots). Every mind is alive
// (MINDS style: inks, hairlines forming and breaking, relays). Relays run pod to pod toward each hall's centre; in the photo's hall they
// end at the next model. On "That changes" the left wall's joints snap and a fibre bundle runs out of the gap: work leaving the hall,
// pulses few and slow at first, then accelerating. On "start to finish" one bold relay runs through the gap to a small square exactly
// where B8's glass speck is (match-cut). Word times: vo/P1v2/L23.words.json (seconds into L23).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {K, Svg, Tag} from '../charts/ChartKit';
import {Caption, INKS, hash, rng, smooth, snap, useCanvas} from './kit';
import hall from './hall.json';
import l23 from '../../../vo/P1v2/L23.words.json';

// ---- word cues, seconds into L23 (new take) ----
const WD = l23 as unknown as [string, number, number][];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w = (word: string, n = 1) => { let k = 0; for (const [t, a] of WD) if (norm(t).startsWith(norm(word)) && ++k === n) return a; throw new Error(`L23 v2 cue: ${word} ${n}`); };
const U = {country: w('country'), data: w('data'), works: w('works'), inside: w('inside'), building: w('building'), next: w('next'),
  that: w('that', 2), once: w('once'), start: w('start'), finish: w('finish')};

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
const RISE0 = 6.95, RISE1 = 9.9;
const camAt = (u: number): Cam => {
  const zs = 1 + ZOOM * Math.min(u, RISE0), k = smooth((u - RISE0) / (RISE1 - RISE0));
  const T = lerp(T0, T1, k);
  let C = lerp(C0, C1, k);
  const az = 0.0035 * Math.max(0, u - RISE0) * k;                                     // a slow orbit keeps the camera alive
  const d = sub(C, T), ca = Math.cos(az), sa = Math.sin(az);
  C = add(T, mul([d[0] * ca - d[2] * sa, d[1], d[0] * sa + d[2] * ca], 1 + 0.08 * smooth((u - U.that) / 1.7)));   // eases back 8%
  return {C, R: lookAt(C, T, ROLL0 * (1 - k)), f: F0 * zs + (F0 - F0 * zs) * k};
};


// ---- the campus: the photo's hall (0) and 12 more like it, 84 m apart, nearest first ----
const HL = hall.hall, PH = hall.pod.h, STEEL = '#AFB7C2', GLASS = '#8FE3FF', EMBER_T = '#F06A2A';
const POD0 = hall.pods as [number, number, number, number][], NPOD = POD0.length;
const SPACE = 84;
const HALLS: [number, number][] = (() => {
  const a: [number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (![[0, 2], [0, 3], [1, 3]].some(([p, q]) => p === i && q === j)) a.push([i * SPACE, -j * SPACE]);
  return a.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
})();
const NH = HALLS.length;
const hallT = (h: number) => RISE0 + 0.09 * (h - 1);                       // halls 1.. draw in snaps as the camera rises
const PODS: [number, number, number, number][] = HALLS.flatMap(([dx, dz]) => POD0.map((p) => [p[0] + dx, p[1] + dz, p[2] + dx, p[3] + dz] as [number, number, number, number]));
const podC = (p: number): V => [(PODS[p][0] + PODS[p][2]) / 2, PH, (PODS[p][1] + PODS[p][3]) / 2];
const CI = (() => { let best = 0, bd = 1e9; POD0.forEach((p, i) => { const d = Math.hypot((p[0] + p[2]) / 2 - (HL.x0 + HL.x1) / 2, (p[1] + p[3]) / 2 - (HL.z0 + HL.z1) / 2); if (d < bd) { bd = d; best = i; } }); return best; })();
const CENTRE = podC(CI);
// relay graph: each pod's next hop, an adjacent pod (<= 9 m) closer to its hall's centre pod
const NEXT = POD0.map((p, i) => {
  const c = podC(i), dc = Math.hypot(c[0] - CENTRE[0], c[2] - CENTRE[2]), opts: number[] = [];
  POD0.forEach((_, j) => { const d = podC(j); if (Math.hypot(d[0] - c[0], d[2] - c[2]) < 9 && Math.hypot(d[0] - CENTRE[0], d[2] - CENTRE[2]) < dc - 2) opts.push(j); });
  return opts.length ? opts[Math.floor(hash(i, 77) * opts.length)] : -1;
});
const PDC = POD0.map((_, i) => { const c = podC(i); return Math.hypot(c[0] - CENTRE[0], c[2] - CENTRE[2]); });
// walls of hall 0: 0 left (x = x0, opens), 1 far-left (z = z0), 2 far-right (x = x1), 3 near (z = z1); 12 segments each
const WALLS: {A: V; B: V; n: V}[] = [
  {A: [HL.x0, 0, HL.z1], B: [HL.x0, 0, HL.z0], n: [-1, 0, 0]}, {A: [HL.x0, 0, HL.z0], B: [HL.x1, 0, HL.z0], n: [0, 0, -1]},
  {A: [HL.x1, 0, HL.z0], B: [HL.x1, 0, HL.z1], n: [1, 0, 0]}, {A: [HL.x1, 0, HL.z1], B: [HL.x0, 0, HL.z1], n: [0, 0, 1]}];
const NSEG = 12, OPEN = [5, 10];                       // wall 0 segments 5..10 swing out; joints 6..11 snap
const jointT = (j: number) => U.that + 0.06 * (j - 6);
// hall 0's wire is drawn block by block, nearest to the still's camera first: one block a snap (3 frames) for the first ten, then four
type Item = {kind: 'pod' | 'tray' | 'wall'; i: number; d: number};
const ITEMS: Item[] = [
  ...POD0.map((p, i) => ({kind: 'pod' as const, i, d: Math.hypot((p[0] + p[2]) / 2 - C0[0], (p[1] + p[3]) / 2 - C0[2])})),
  ...hall.trays.map((t, i) => ({kind: 'tray' as const, i, d: Math.hypot((t[0][0] + t[1][0]) / 2 - C0[0], (t[0][2] + t[1][2]) / 2 - C0[2]) * 0.6})),
  ...WALLS.map((wl, i) => ({kind: 'wall' as const, i, d: 1000 + Math.hypot((wl.A[0] + wl.B[0]) / 2 - C0[0], (wl.A[2] + wl.B[2]) / 2 - C0[2])})),
].sort((a, b) => a.d - b.d);
const itemT = (k: number) => U.country + (3 / FPS) * (k < 10 ? k : 10 + Math.floor((k - 10) / 4));

// ---- the count (simulation medoid, `eng`, wargame_round4_all_series.js; quarterly); 1 mark = 20,000 engineer-equivalents ----
const PER = 20000;
const STEPS: [number, number, string, string][] = [            // [time, millions, readout, date]
  [0, 319, '≈ 320 million', 'start of 2027'], [7.6, 426, '≈ 430 million', 'April 2027'], [8.15, 570, '≈ 570 million', 'July 2027'],
  [8.7, 755, '≈ 760 million', 'October 2027'], [9.25, 974, '≈ 970 million', 'start of 2028']];
const MK = STEPS.map((s) => Math.round((s[1] * 1e6) / PER));   // 15,950 ... 48,700 marks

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
const modelRm = (u: number) => { const t = u - U.building; if (t < 1.2) return 3.6; const st = Math.floor(t / 1.2); return 3.6 + 1.15 * (st - 1 + snap((t - st * 1.2) / 0.17)); };
const NFIB = 36;

export const Hall: React.FC<{t0: number}> = () => {
  const frame = useCurrentFrame(), u = frame / FPS;
  const cam = camAt(u);
  const tpl = useMemo(() => Array.from({length: 48}, (_, i) => buildMind(9000 + i * 7919, 12, 16, 40, true)), []);
  const model = useMemo(() => buildMind(20261223, 900, 1800, 40, true), []);
  const speck = useMemo(() => buildMind(2027, 60, 150, 120, true), []);           // B8's speck network (CubesB8 mindA)
  const buf = useMemo(() => ({X: new Float32Array(NS), Y: new Float32Array(NS), Z: new Float32Array(NS)}), []);
  // the fibres start at minds in the pods along the opening
  const zA0 = HL.z1 + (HL.z0 - HL.z1) * (OPEN[0] / NSEG), zB0 = HL.z1 + (HL.z0 - HL.z1) * ((OPEN[1] + 1) / NSEG);
  const fibSrc = useMemo(() => {
    const c: number[] = [];
    for (let i = 0; i < NS0; i++) if (SITES.born[i] < U.that && SITES.x[i] < HL.x0 + 12 && SITES.z[i] < zA0 - 1 && SITES.z[i] > zB0 + 1) c.push(i);
    return Array.from({length: NFIB}, (_, f) => c[Math.floor(hash(f, 41) * c.length)]);
  }, []);

  const photo = 1 - smooth((u - U.data) / 1.2);
  const zs = 1 + ZOOM * Math.min(u, RISE0);
  const stepK = STEPS.reduce((k, s, j) => (u >= s[0] ? j : k), 0), rd = snap((u - 6.55) / 0.4);
  const SQ = {x: 1540, y: 591, s: 84};                                              // B8's glass speck at its first frame (Voxel rebuild, ~(1540,591))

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
    ctx.globalAlpha = 0.9 - 0.35 * (1 - photo); ctx.beginPath();
    ITEMS.forEach((it, k) => {
      if (u < itemT(k)) return;
      if (it.kind === 'pod') podBox(POD0[it.i]);
      else if (it.kind === 'tray') { const t = hall.trays[it.i] as V[]; seg(ctx, cam, t[0], t[1]); }
      else {
        const J = joints[it.i], wl = WALLS[it.i], d = unit(sub(wl.B, wl.A)), Ls = Math.hypot(...sub(wl.B, wl.A)) / NSEG;
        for (let s = 0; s < NSEG; s++) {
          const a = J[s]; let b = J[s + 1];
          if (it.i === 0 && s >= OPEN[0] && s <= OPEN[1]) {                         // a leaf: hinged at its near joint, swings out
            const th = (Math.PI * 0.44) * snap((u - jointT(s + 1) - 4 / FPS) / 0.6);
            if (th > 0) b = add(a, add(mul(d, Ls * Math.cos(th)), mul(wl.n, Ls * Math.sin(th))));
          }
          const top: V = [0, HL.h, 0];
          seg(ctx, cam, a, b); seg(ctx, cam, add(a, top), add(b, top)); seg(ctx, cam, b, add(b, top));
          if (s === 0) seg(ctx, cam, a, add(a, top));
        }
      }
    });
    ctx.stroke(); ctx.globalAlpha = 1;
    for (let j = OPEN[0] + 1; j <= OPEN[1] + 1; j++) {                               // joints snapping: a lime square for 4 frames each
      const t = u - jointT(j); if (t < 0 || t > 4 / FPS) continue;
      const P = proj(cam, add(joints[0][j], [0, HL.h / 2, 0])); if (!P) continue;
      ctx.fillStyle = INKS[1]; ctx.fillRect(P[0] - 6, P[1] - 6, 12, 12);
    }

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
    // ---- the next model: grows a step each 1.2 s epoch from "building", held through the pause ----
    if (u >= U.building - 0.4) {
      const P = proj(cam, add(CENTRE, [0, 3, 0]));
      if (P) {
        const bloom = snap((u - U.building + 0.4) / 0.5);
        drawMind(ctx, model, 6 + u, P[0], P[1], ((1.4 * modelRm(u) * cam.f) / P[2]) * (0.15 + 0.85 * bloom));
      }
    }

    // ---- the opening: a fibre bundle runs out of the gap; pulses few and slow at first, then accelerating ----
    const zA = joints[0][OPEN[0]][2], zB = joints[0][OPEN[1] + 1][2];
    const gate = proj(cam, [HL.x0, 1.3, (zA + zB) / 2]);
    if (u >= U.that && gate) {
      const E: [number, number] = [-80, gate[1] - 330], dE = [E[0] - gate[0], E[1] - gate[1]], LE = Math.hypot(dE[0], dE[1]);
      const nx = -dE[1] / LE, ny = dE[0] / LE;
      const reach = smooth((u - U.that - 0.15) / 0.9);
      const t = u - U.that - 0.6, TV = 1.5, V0 = 0.2;                                // speed (fibre lengths a second) grows e-fold each 1.5 s
      const phi = (x: number) => V0 * TV * (Math.exp(x / TV) - 1), vel = V0 * Math.exp(Math.max(0, t) / TV);
      const traffic = Math.min(1, Math.max(0, t) / 4);
      for (let f = 0; f < NFIB; f++) {
        const i = fibSrc[f]; if (i === undefined || Z[i] < 0) continue;
        const o = (f - (NFIB - 1) / 2) / ((NFIB - 1) / 2);
        const zo = zA + (zB - zA) * (0.15 + 0.7 * hash(f, 2)), P1 = proj(cam, [HL.x0, 0.5 + hash(f, 3) * 1.3, zo]); if (!P1) continue;
        const N2: [number, number] = [gate[0] + dE[0] * 0.25 + nx * o * 9, gate[1] + dE[1] * 0.25 + ny * o * 9];
        const P3: [number, number] = [E[0] + nx * o * 26, E[1] + ny * o * 26];
        const pts: [number, number][] = [[X[i], Y[i]], [P1[0], P1[1]]];
        for (let k = 1; k <= 24; k++) { const s = k / 24, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; pts.push([a * P1[0] + b * N2[0] + c * P3[0], a * P1[1] + b * N2[1] + c * P3[1]]); }
        const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
        const L = cum[cum.length - 1];
        const at = (s: number): [number, number] => { const d = Math.max(0, Math.min(1, s)) * L; let k = 1; while (k < cum.length - 1 && cum[k] < d) k++; const g = (d - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]); return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * g, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * g]; };
        const span = (s0: number, s1: number) => { const A = at(s0); ctx.moveTo(A[0], A[1]); for (let k = 1; k < pts.length; k++) { const s = cum[k] / L; if (s <= s0) continue; if (s >= s1) break; ctx.lineTo(pts[k][0], pts[k][1]); } const B = at(s1); ctx.lineTo(B[0], B[1]); };
        ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.28 + 0.3 * traffic; ctx.lineWidth = 1; ctx.beginPath(); span(0, reach); ctx.stroke();
        if (t <= 0) continue;
        ctx.globalAlpha = 1; ctx.lineWidth = 2.4;
        const len = Math.min(0.3, 0.025 + 0.022 * vel);
        for (let j = 0; j < 60; j++) {                                                  // pulse j leaves at te (ever more often)
          const te = 1.1 * Math.log(1 + (j + hash(f, 7)) / 0.45); if (te > t) break;
          const s = phi(t) - phi(te); if (s - len > 1) continue;
          ctx.strokeStyle = INKS[1 + Math.floor(hash(f * 61 + j, 8) * (INKS.length - 1))]; ctx.beginPath(); span(Math.max(0, s - len), Math.min(reach, s)); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      // ---- "start to finish": one bold lime relay from a mind inside, through the gap, to the job square ----
      if (u >= U.start) {
        const nearS = (x: number) => { let src = 0, bd = 1e9; for (let i = 0; i < NS0; i++) { if (Z[i] < 0 || born[i] > U.start) continue; const d = Math.hypot(sx[i] - x, sz[i] - (zA + zB) / 2); if (d < bd) { bd = d; src = i; } } return [X[src], Y[src]]; };
        const A = nearS(HL.x0 + 18), A2 = nearS(HL.x0 + 6);
        const pts: [number, number][] = [[A[0], A[1]], [A2[0], A2[1]], [gate[0], gate[1]], [SQ.x + SQ.s / 2, SQ.y]];
        const Lr = Math.min(3, ((u - U.start) / (U.finish - U.start)) * 3);
        ctx.strokeStyle = INKS[1]; ctx.fillStyle = INKS[1]; ctx.lineWidth = 5; ctx.lineJoin = 'miter';
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let h = 1; h <= 3; h++) { const f = snap(Math.min(1, Math.max(0, Lr - (h - 1)))); if (f <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * f, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * f); }
        ctx.stroke(); for (let h = 0; h < 3; h++) if (Lr >= h) ctx.fillRect(pts[h][0] - 7, pts[h][1] - 7, 14, 14);
        // the square (B8's glass speck), and its network once the relay lands
        const sq = snap((u - U.start) / 0.25);
        ctx.globalAlpha = sq; ctx.strokeStyle = GLASS; ctx.lineWidth = 1.5; ctx.strokeRect(SQ.x - SQ.s / 2, SQ.y - SQ.s / 2, SQ.s, SQ.s); ctx.globalAlpha = 1;
        const land = snap((u - U.finish) / 0.3);
        if (land > 0) drawMind(ctx, speck, 3 + u, SQ.x, SQ.y, 30 * land);
      }
    }
    // a soft black field behind the readout, so the far halls never cross the numbers
    if (rd > 0) {
      ctx.save(); ctx.translate(330, 140); ctx.scale(1, 0.36); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 520);
      g.addColorStop(0, `rgba(0,0,0,${0.92 * rd})`); g.addColorStop(0.62, `rgba(0,0,0,${0.85 * rd})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-520, -520, 1040, 1040); ctx.restore();
    }
  }, [frame]);

  // ---- labels ----
  const [, , val, date] = STEPS[stepK];
  const labsP = proj(cam, [HL.x0, HL.h, HL.z0]), modelP = proj(cam, add(CENTRE, [0, 3, 0]));
  const modelR = modelP ? (1.4 * modelRm(u) * cam.f) / modelP[2] : 0;
  const capA = 1 - snap((u - 6.2) / 0.3), capB = snap((u - 6.6) / 0.4);
  const tagJob = snap((u - U.start) / 0.3);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {photo > 0 && <AbsoluteFill style={{transform: `scale(${zs})`, transformOrigin: '50% 50%', opacity: photo}}>
      <Img src={staticFile('sectionB/b07_hall.jpg')} style={{width: W, height: H}} />
    </AbsoluteFill>}
    {canvas}
    <Svg>
      <g opacity={rd}>
        <Tag x={64} y={104} t={val} size={54} mono />
        <Tag x={66} y={146} t={`engineer-equivalents · ${date}`} size={24} c={K.mist} mono />
        <Tag x={66} y={196} t="United States: 340 million people" size={24} c={EMBER_T} mono />
      </g>
      {labsP && u >= U.inside && <g opacity={snap((u - U.inside) / 0.3)}><Tag x={labsP[0] - 14} y={labsP[1] - 18} t="the labs" size={28} anchor="end" /></g>}
      {modelP && u >= U.next && <g opacity={snap((u - U.next) / 0.3)}><Tag x={modelP[0]} y={modelP[1] + modelR + 34} t="the next model" size={26} anchor="middle" /></g>}
      {tagJob > 0 && <g opacity={tagJob}><Tag x={1880} y={SQ.y + 96} t="a skilled professional's job," size={26} anchor="end" /><Tag x={1880} y={SQ.y + 130} t="start to finish" size={26} anchor="end" /></g>}
    </Svg>
    <Caption t="“a country of geniuses in a datacenter” · Dario Amodei, Machines of Loving Grace, 2024" o={capA} />
    <Caption t={`simulation, typical run · 1 mark = ${PER.toLocaleString('en-US')} engineer-equivalents (work, not copies) · campus layout illustrative`} o={capB} />
  </AbsoluteFill>;
};
