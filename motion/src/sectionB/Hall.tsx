// B6-B7 (L23, new take vo/P1v2/L23.mp3): "The hall fills" (docs/design_dc.md, revision 2). One continuous shot, L23 -> L25.
// The approved hall still (P1-A16_dc_hall_v3) with a solved camera (tools/edit/sectionB_hall.py -> hall.json): a slow push that is
// a pure zoom about the principal point, so the steel wire model stays locked while it draws block by block in stepper snaps.
// The photo dims to black, the camera rises until all four walls are in frame, and the LEDs bloom into marks (1 mark = 1 million
// engineer-equivalents, simulation medoid: 319 M at the start of 2027 -> 974 M at the start of 2028, quarterly). The walls bow by
// local density (<= 3%). Relays converge on the centre block, where the next model grows. On "That changes" the left wall's joints
// snap and its segments swing out; minds flow into the black. On "start to finish" one bold relay runs through the gap to a small
// square that sits exactly where B8's glass speck is (match-cut). Word times: vo/P1v2/L23.words.json (seconds into L23).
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
const C1: V = [-60, 95, 75], T1: V = [15, 0, -36];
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

// ---- the hall model ----
const HL = hall.hall, PH = hall.pod.h, STEEL = '#AFB7C2', GLASS = '#8FE3FF', EMBER_T = '#F06A2A';
const PODS = hall.pods as [number, number, number, number][];
const CENTRE: V = (() => { let best = PODS[0], bd = 1e9; for (const p of PODS) { const d = Math.hypot((p[0] + p[2]) / 2 - (HL.x0 + HL.x1) / 2, (p[1] + p[3]) / 2 - (HL.z0 + HL.z1) / 2); if (d < bd) { bd = d; best = p; } } return [(best[0] + best[2]) / 2, PH, (best[1] + best[3]) / 2]; })();
// walls: 0 left (x = x0, opens), 1 far-left (z = z0), 2 far-right (x = x1), 3 near (z = z1); 12 segments each
const WALLS: {A: V; B: V; n: V}[] = [
  {A: [HL.x0, 0, HL.z1], B: [HL.x0, 0, HL.z0], n: [-1, 0, 0]}, {A: [HL.x0, 0, HL.z0], B: [HL.x1, 0, HL.z0], n: [0, 0, -1]},
  {A: [HL.x1, 0, HL.z0], B: [HL.x1, 0, HL.z1], n: [1, 0, 0]}, {A: [HL.x1, 0, HL.z1], B: [HL.x0, 0, HL.z1], n: [0, 0, 1]}];
const NSEG = 12, OPEN = [5, 10];                       // wall 0 segments 5..10 swing out; joints 6..11 snap
const jointT = (j: number) => U.that + 0.06 * (j - 6);
// the wire is drawn block by block, nearest to the still's camera first: one block a snap (3 frames) for the first ten, then four
type Item = {kind: 'pod' | 'tray' | 'wall'; i: number; d: number};
const ITEMS: Item[] = [
  ...PODS.map((p, i) => ({kind: 'pod' as const, i, d: Math.hypot((p[0] + p[2]) / 2 - C0[0], (p[1] + p[3]) / 2 - C0[2])})),
  ...hall.trays.map((t, i) => ({kind: 'tray' as const, i, d: Math.hypot((t[0][0] + t[1][0]) / 2 - C0[0], (t[0][2] + t[1][2]) / 2 - C0[2]) * 0.6})),
  ...WALLS.map((wl, i) => ({kind: 'wall' as const, i, d: 1000 + Math.hypot((wl.A[0] + wl.B[0]) / 2 - C0[0], (wl.A[2] + wl.B[2]) / 2 - C0[2])})),
].sort((a, b) => a.d - b.d);
const itemT = (k: number) => U.country + (3 / FPS) * (k < 10 ? k : 10 + Math.floor((k - 10) / 4));

// ---- the count (simulation medoid, `eng`, wargame_round4_all_series.js; quarterly) ----
const STEPS: [number, number, string, string][] = [            // [time, marks, readout, date]
  [0, 319, '≈ 320 million', 'start of 2027'], [7.6, 426, '≈ 430 million', 'April 2027'], [8.15, 570, '≈ 570 million', 'July 2027'],
  [8.7, 755, '≈ 760 million', 'October 2027'], [9.25, 974, '≈ 970 million', 'start of 2028']];
const NMARK = 974, NBIG = 24, NOUT = 230;

type Mark = {p: V; R: number; seed: number; off: number; born: number; dC: number; nb: [number, number]; hop: number};
// the next model's radius (m): a step each 1.2 s epoch from "building", each step snapping in 4 frames
const modelRm = (u: number) => { const t = u - U.building; if (t < 1.2) return 3.6; const st = Math.floor(t / 1.2); return 3.6 + 1.15 * (st - 1 + snap((t - st * 1.2) / 0.17)); };
const inPod = (x: number, z: number, m: number) => PODS.some((p) => x > p[0] - m && x < p[2] + m && z > p[1] - m && z < p[3] + m);

export const Hall: React.FC<{t0: number}> = () => {
  const frame = useCurrentFrame(), u = frame / FPS;
  const cam = camAt(u);

  // marks: Poisson disc in the aisles; the first 319 hug the racks (where the LEDs are), later ones pack the aisle middles
  const marks = useMemo(() => {
    const r = rng(2027), pts: {x: number; z: number; s: number}[] = [];
    for (let t = 0; t < 40000 && pts.length < NMARK + NBIG; t++) {
      const x = HL.x0 + 0.9 + r() * (HL.x1 - HL.x0 - 1.8), z = HL.z0 + 0.9 + r() * (HL.z1 - HL.z0 - 1.8);
      if (inPod(x, z, 0.35) || pts.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 1.05 * 1.05)) continue;
      let dp = 1e9; for (const p of PODS) dp = Math.min(dp, Math.hypot(Math.max(p[0] - x, 0, x - p[2]), Math.max(p[1] - z, 0, z - p[3])));
      pts.push({x, z, s: dp + r() * 1.2});
    }
    // the 24 nearest the risen camera's corner are full minds; the rest are marks in fill order
    const byNear = [...pts].sort((a, b) => Math.hypot(a.x - HL.x0, a.z - HL.z1) - Math.hypot(b.x - HL.x0, b.z - HL.z1));
    const big = new Set(byNear.slice(0, NBIG));
    const small = pts.filter((q) => !big.has(q)).sort((a, b) => a.s - b.s).slice(0, NMARK);
    const all = [...small, ...byNear.slice(0, NBIG)];
    const out: Mark[] = all.map((q, i) => {
      const big1 = i >= small.length, k = big1 ? 0 : STEPS.findIndex((s, j) => j + 1 === STEPS.length || i < STEPS[j][1]);
      const born = big1 ? U.data + hash(i, 2) * 0.9 : k === 0 ? U.data + hash(i, 1) * 0.95 : STEPS[k][0] + hash(i, 3) * 0.3;
      return {p: [q.x, 0.9 + r() * 0.9, q.z], R: big1 ? 1.25 : 0.5 + r() * 0.16, seed: 9000 + i * 7919, off: r() * 3, born,
        dC: Math.hypot(q.x - CENTRE[0], q.z - CENTRE[2]), nb: [-1, -1], hop: -1};
    });
    for (let i = 0; i < out.length; i++) {
      const c: [number, number][] = [];
      for (let j = 0; j < out.length; j++) if (j !== i && (out[i].p[0] - out[j].p[0]) ** 2 + (out[i].p[2] - out[j].p[2]) ** 2 < 100) c.push([(out[i].p[0] - out[j].p[0]) ** 2 + (out[i].p[2] - out[j].p[2]) ** 2, j]);
      c.sort((a, b) => a[0] - b[0]); out[i].nb = [c[0] ? c[0][1] : -1, c[1] ? c[1][1] : -1];
      let best = -1, bs = 1e9;                                   // the next relay hop: a neighbour within 7 m that is closer to the centre
      for (let q = 0; q < Math.min(40, c.length) && c[q][0] < 49; q++) { const j = c[q][1], s = out[j].dC + hash(i, j) * 2.5; if (out[j].dC < out[i].dC - 1.5 && s < bs) { bs = s; best = j; } }
      out[i].hop = best;
    }
    return out;
  }, []);
  const minds = useMemo(() => marks.map((m, i) => (i >= NMARK ? buildMind(m.seed, 110, 160, 40, true) : buildMind(m.seed, 12, 16, 40, true))), [marks]);
  const outMinds = useMemo(() => Array.from({length: NOUT}, (_, i) => buildMind(77000 + i * 131, 12, 16, 40, true)), []);
  const model = useMemo(() => buildMind(20261223, 900, 1800, 40, true), []);
  const speck = useMemo(() => buildMind(2027, 60, 150, 120, true), []);           // B8's speck network (CubesB8 mindA)

  const photo = 1 - smooth((u - U.data) / 1.2);
  const zs = 1 + ZOOM * Math.min(u, RISE0);
  const stepK = STEPS.reduce((k, s, j) => (u >= s[0] ? j : k), 0);
  const SQ = {x: 620, y: 692, s: 84};                                               // B8's glass speck at its first frame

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
    // shown marks and the wall bow: local density (marks within 9 m of a joint), <= 3% of the wall's length at the densest joint
    const shown = (i: number) => u >= marks[i].born;
    const bloomOf = (i: number) => snap((u - marks[i].born) / 0.35);
    const dens = (p: V) => { let c = 0; for (let i = 0; i < marks.length; i++) if (shown(i) && (marks[i].p[0] - p[0]) ** 2 + (marks[i].p[2] - p[2]) ** 2 < 81) c++; return c; };
    const DMAX = 26;
    const joints = WALLS.map((wl) => {
      const L = Math.hypot(...sub(wl.B, wl.A));
      return Array.from({length: NSEG + 1}, (_, j) => {
        const base = lerp(wl.A, wl.B, j / NSEG), b = 0.03 * L * Math.min(1, dens(base) / DMAX) * Math.sin((Math.PI * j) / NSEG);
        return add(base, mul(wl.n, b));
      });
    });
    // ---- the steel wire, block by block ----
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.9 - 0.25 * (1 - photo); ctx.beginPath();
    ITEMS.forEach((it, k) => {
      if (u < itemT(k)) return;
      if (it.kind === 'pod') {
        const [x0, z0, x1, z1] = PODS[it.i], c: [number, number][] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
        for (let q = 0; q < 4; q++) {
          const [ax, az] = c[q], [bx, bz] = c[(q + 1) % 4];
          seg(ctx, cam, [ax, 0, az], [bx, 0, bz]); seg(ctx, cam, [ax, PH, az], [bx, PH, bz]); seg(ctx, cam, [ax, 0, az], [ax, PH, az]);
        }
      } else if (it.kind === 'tray') { const t = hall.trays[it.i] as V[]; seg(ctx, cam, t[0], t[1]); }
      else {
        const J = joints[it.i], wl = WALLS[it.i], d = unit(sub(wl.B, wl.A)), Ls = Math.hypot(...sub(wl.B, wl.A)) / NSEG;
        for (let s = 0; s < NSEG; s++) {
          let a = J[s], b = J[s + 1];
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
    // joints snapping: a lime square for 4 frames each
    for (let j = OPEN[0] + 1; j <= OPEN[1] + 1; j++) {
      const t = u - jointT(j); if (t < 0 || t > 4 / FPS) continue;
      const P = proj(cam, add(joints[0][j], [0, HL.h / 2, 0])); if (!P) continue;
      ctx.fillStyle = INKS[1]; ctx.fillRect(P[0] - 6, P[1] - 6, 12, 12);
    }

    // ---- projected marks ----
    const S = marks.map((m) => proj(cam, m.p));
    // hairlines between neighbouring minds, forming and breaking each epoch
    const ep = Math.floor(u / 0.7), te = u - ep * 0.7;
    ctx.lineWidth = 0.8;
    for (let pc = 0; pc < INKS.length; pc++) {
      ctx.strokeStyle = INKS[pc]; ctx.globalAlpha = pc === 0 ? 0.16 : 0.32; ctx.beginPath();
      for (let i = 0; i < marks.length; i++) {
        if (i % INKS.length !== pc || !S[i] || bloomOf(i) < 1) continue;
        for (let q = 0; q < 2; q++) {
          const j = marks[i].nb[q]; if (!S[j] || bloomOf(j) < 1) continue;
          const now = hash(i * 5 + q, ep) < 0.55, was = hash(i * 5 + q, ep - 1) < 0.55;
          const f = now && was ? 1 : now ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0; if (f <= 0) continue;
          ctx.moveTo(S[i]![0], S[i]![1]); ctx.lineTo(S[i]![0] + (S[j]![0] - S[i]![0]) * f, S[i]![1] + (S[j]![1] - S[i]![1]) * f);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the minds (LED points first, then bloom)
    marks.forEach((m, i) => {
      const P = S[i]; if (!P || u < m.born - 0.3) return;
      const b = bloomOf(i), Rpx = Math.min(i >= NMARK ? 60 : 30, (m.R * cam.f) / P[2]);
      if (b < 1) { ctx.globalAlpha = 1 - b; ctx.fillStyle = '#EAF4FF'; ctx.fillRect(P[0] - 1.5, P[1] - 1.5, 3, 3); ctx.globalAlpha = 1; }
      if (b > 0) drawMind(ctx, minds[i], 5 + u + m.off, P[0], P[1], Rpx * (0.15 + 0.85 * b));
    });

    // ---- relays toward the centre block (from "works"); from "building" all of them end there ----
    const PC = proj(cam, CENTRE);
    if (u >= U.works && PC) {
      const rep = Math.floor((u - U.works) / 0.6), rte = (u - U.works) - rep * 0.6;
      for (let q = 0; q < 6; q++) {
        let cur = -1;
        for (let t = 0; t < 30 && cur < 0; t++) { const c = Math.floor(hash(q * 31 + t, rep) * NMARK); if (marks[c].dC > 16 && marks[c].hop >= 0) cur = c; }
        if (cur < 0) continue;
        const path: [number, number][] = [];
        for (let h = 0; h < 7 && cur >= 0 && S[cur]; h++) { path.push([S[cur]![0], S[cur]![1]]); cur = marks[cur].hop; if (cur >= 0 && marks[cur].dC < 6) break; }
        if (u >= U.building) path.push([PC[0], PC[1]]); else path.splice(4);
        const shown = Math.min(path.length - 1, rte / 0.07);
        ctx.strokeStyle = INKS[1 + ((rep + q * 2) % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
        const fh = Math.floor(shown), fr = snap(shown - fh);
        for (let h = 1; h <= fh; h++) ctx.lineTo(path[h][0], path[h][1]);
        if (fh < path.length - 1) ctx.lineTo(path[fh][0] + (path[fh + 1][0] - path[fh][0]) * fr, path[fh][1] + (path[fh + 1][1] - path[fh][1]) * fr);
        ctx.stroke();
        for (let h = 0; h <= fh; h++) ctx.fillRect(path[h][0] - 3.5, path[h][1] - 3.5, 7, 7);
      }
    }
    // ---- the next model: grows a step each 1.2 s epoch from "building", held through the pause ----
    if (u >= U.building - 0.4) {
      const P = proj(cam, add(CENTRE, [0, 3, 0]));
      if (P) {
        const bloom = snap((u - U.building + 0.4) / 0.5);
        drawMind(ctx, model, 6 + u, P[0], P[1], ((modelRm(u) * cam.f) / P[2]) * (0.15 + 0.85 * bloom));
      }
    }

    // ---- the opening: outflow through the gap, hairlines to the frame edges ----
    const zA = joints[0][OPEN[0]][2], zB = joints[0][OPEN[1] + 1][2];
    if (u >= U.that) {
      for (let i = 0; i < NOUT; i++) {
        const ts = U.that + 0.3 + (i / NOUT) * 4.4 + hash(i, 1) * 0.2, t = u - ts; if (t < 0) continue;
        const th = (0.55 + hash(i, 2) * 0.95), sp = 30 + hash(i, 3) * 90;
        const z = zA + (zB - zA) * (0.1 + 0.8 * hash(i, 4)), D = sp * (1 - Math.exp(-t / 2.2));
        const p: V = [HL.x0 + 1.2 - D * Math.cos(th), 0.9 + hash(i, 5) * 0.9, z - D * Math.sin(th)];
        const P = proj(cam, p); if (!P) continue;
        if (Math.hypot(P[0] - SQ.x, P[1] - SQ.y) < 150) continue;                    // the job square stays in clear black
        drawMind(ctx, outMinds[i], 5 + u + hash(i, 6) * 3, P[0], P[1], Math.min(30, (0.55 * cam.f) / P[2]) * (0.15 + 0.85 * snap(t / 0.3)));
      }
      const gate = proj(cam, [HL.x0, 1.3, (zA + zB) / 2]);
      const reach = smooth((u - U.that - 0.3) / 2.2), hep = Math.floor(u / 0.7);
      if (gate && reach > 0) {
        ctx.lineWidth = 1;
        for (let q = 0; q < 22; q++) {
          if (hash(q, hep) > 0.75) continue;
          let src = -1; for (let t = 0; t < 40 && src < 0; t++) { const c = Math.floor(hash(q * 13 + t, 5) * NMARK); if (marks[c].p[0] < HL.x0 + 14 && marks[c].p[2] < zA && marks[c].p[2] > zB - 6 && S[c]) src = c; }
          if (src < 0) continue;
          const A = S[src]!, e = hash(q, 9), E: [number, number] = e < 0.55 ? [-20, 40 + e / 0.55 * 480] : [((e - 0.55) / 0.45) * 900, -20];
          const k = Math.min(1, reach * (0.6 + hash(q, 3) * 0.8)), p1 = Math.min(1, k * 2), p2 = Math.max(0, k * 2 - 1);
          ctx.strokeStyle = INKS[Math.floor(hash(q, 11) * INKS.length)]; ctx.globalAlpha = 0.5;
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + (gate[0] - A[0]) * p1, A[1] + (gate[1] - A[1]) * p1);
          if (p2 > 0) ctx.lineTo(gate[0] + (E[0] - gate[0]) * p2, gate[1] + (E[1] - gate[1]) * p2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      // ---- "start to finish": one bold lime relay from a mind inside, through the gap, to the job square ----
      if (gate && u >= U.start) {
        const near = (x: number) => { let src = 0, bd = 1e9; for (let i = 0; i < NMARK; i++) { const d = Math.hypot(marks[i].p[0] - x, marks[i].p[2] - (zA + zB) / 2); if (d < bd) { bd = d; src = i; } } return S[src]; };
        const A = near(HL.x0 + 18), A2 = near(HL.x0 + 8); if (A && A2) {
          const pts: [number, number][] = [[A[0], A[1]], [A2[0], A2[1]], [gate[0], gate[1]], [SQ.x + SQ.s / 2, SQ.y]];
          const L = Math.min(3, ((u - U.start) / (U.finish - U.start)) * 3);
          ctx.strokeStyle = INKS[1]; ctx.fillStyle = INKS[1]; ctx.lineWidth = 5; ctx.lineJoin = 'miter';
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (let h = 1; h <= 3; h++) { const f = snap(Math.min(1, Math.max(0, L - (h - 1)))); if (f <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * f, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * f); }
          ctx.stroke(); for (let h = 0; h < 3; h++) if (L >= h) ctx.fillRect(pts[h][0] - 7, pts[h][1] - 7, 14, 14);
        }
        // the square (B8's glass speck), and its network once the relay lands
        const sq = snap((u - U.start) / 0.25);
        ctx.globalAlpha = sq; ctx.strokeStyle = GLASS; ctx.lineWidth = 1.5; ctx.strokeRect(SQ.x - SQ.s / 2, SQ.y - SQ.s / 2, SQ.s, SQ.s); ctx.globalAlpha = 1;
        const land = snap((u - U.finish) / 0.3);
        if (land > 0) drawMind(ctx, speck, 3 + u, SQ.x, SQ.y, 30 * land);
      }
    }
  }, [frame]);

  // ---- labels ----
  const rd = snap((u - 6.55) / 0.4), [, , val, date] = STEPS[stepK];
  const tagAt = (p: V) => proj(cam, p);
  const labsP = tagAt([HL.x0, HL.h, HL.z0]), modelP = tagAt(add(CENTRE, [0, 3, 0]));
  const modelR = modelP ? (modelRm(u) * cam.f) / modelP[2] : 0;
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
      {tagJob > 0 && <g opacity={tagJob}><Tag x={SQ.x - 40} y={SQ.y + 104} t="a skilled professional's job, start to finish" size={26} /></g>}
    </Svg>
    <Caption t="“a country of geniuses in a datacenter” · Dario Amodei, Machines of Loving Grace, 2024" o={capA} />
    <Caption t="simulation, typical run · 1 mark = 1 million engineer-equivalents (work, not copies) · layout illustrative" o={capB} />
  </AbsoluteFill>;
};
