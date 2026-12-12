// B10-B11 (L27) v12, "Two teams" (Review 6, Geoff 11 Dec): one continuous shot. Supersedes CrowdV11.tsx (five figures, five minds).
//  - The push from B8 carries on unbroken (b9push.ts); on "because" the carpet's network no longer snaps: over 1.2 s it eases down
//    into one slot of the machines' cohort while the other 23 networks grow in around it (Geoff: smooth, not an abrupt jump).
//  - Two cohorts, much bigger: 24 people (3 desk rows of 8, left) and 24 networks (6 x 4, right). On "crowd" the people ease up onto
//    their desks and start working hard: heads down writing, and a constant flurry of papers passing between neighbours and rows.
//  - On "Once" each team gets the SAME problem (a 12 x 12 board above it). People work on it too: pages carried up from the front
//    row land as ember cells, one at a time, all through the shot. The networks work together: hairline links between neighbours
//    form and break, and bold relays hop network to network and land on their board; on "worth" a burst of relays fills a third of it.
//  - "skip ... decades of training": a trainee sits at the end of the people's back row, head filling, decades bar time-lapsed;
//    a 25th network snaps in, "a copy: no training".
//  - "Every new copy starts with everything the last one learned" (Geoff: rethink the dots above the networks): the first network
//    finds a new path (lime) on "Every"; on "copy" it shows in every network at once, and the cohort itself doubles, 25 -> 50 -> 100
//    -> 200 -> 400: each newborn splits off a parent and arrives already carrying the path. A counter says how many.
//  - "millions": the camera pulls back to 1/6 and the mass around them is NETWORKS (Geoff: not random dots): thousands of small live
//    networks (sprites of real minds, re-drawn every frame); relays hop network to network and land together on "one problem",
//    filling the networks' board. The people keep working, and their board is still mostly empty.
// Illustrative: no SIMULATION tag. Times are word cues from vo/P1/words.json; camera = one scale k about the people's pivot.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {buildPerson, drawPerson, drawSpeech, idleTurn, idleWrite, Person, PersonOpts} from '../abstract/People';
import {B8_FRAMES, B9_END} from '../sectionA/CubesB8';
import {pushE, pushMap} from './b9push';
import {K, Svg, Tag} from '../charts/ChartKit';
import {EMBER, INKS, IVORY, cue, drawEmber, hash, lin, lineStart, rng, smooth, snap, useCanvas, useT} from './kit';

const STEEL = '#AFB7C2', LIME = INKS[1];
const ROWS = [575, 720, 865], COLS = 8, PHt = 104;                         // people: desk lines, columns, figure height
const PX = (c: number) => 120 + c * 105;
const TRX = 975, TRY = ROWS[2];                                          // the trainee (back row's end)
const PIV = [500, 865];                                                  // the zoom's pivot: the people's front desk
const REG = {x0: 1030, x1: 1880, y0: 360, y1: 880};                      // the networks' region (k = 1)
const NB = 24, FIRST = 8;                                                // the cohort; the network that finds the new path
const BOARD = {cs: 13, n: 12};                                           // each team's problem: 12 x 12 cells, screen-fixed
const BP = {x: 480 - 78, y: 70}, BM = {x: 1455 - 78, y: 70};
const FACE = {x: B9_END.cx, y: B9_END.cy, R: B9_END.R};
const HULL = B9_END.hull;
const FP = [[-0.5, 0.3], [-0.3, 0.02], [-0.06, 0.14], [0.14, -0.16], [0.36, -0.04], [0.55, -0.3]];   // the new path (unit coords)
const L0 = lineStart('L27');
const q = (w: string, n = 1, end = false) => cue('L27', w, n, end) - L0;
const cellXY = (b: {x: number; y: number}, c: number): [number, number] => [b.x + (c % 12 + 0.5) * BOARD.cs, b.y + (Math.floor(c / 12) + 0.5) * BOARD.cs];

// the networks' grid for n networks (row-major, centred in REG); radius from the pitch
const grid = (n: number) => {
  const w = REG.x1 - REG.x0, h = REG.y1 - REG.y0, cols = Math.max(1, Math.round(Math.sqrt((n * w) / h))), rows = Math.ceil(n / cols), p = Math.min(w / cols, h / rows);
  return {p, R: p * 0.36, at: (i: number): [number, number] => [REG.x0 + (w - p * cols) / 2 + ((i % cols) + 0.5) * p, REG.y0 + (h - p * rows) / 2 + (Math.floor(i / cols) + 0.5) * p]};
};

export const Crowd: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), u = T - L0;
  const c = useMemo(() => ({
    because: q('because'), crowd: q('crowd'), ord: q('ordinary'), once: q('Once'), think: q('think'), hour: q('hour', 2), worth: q('worth'),
    hourEnd: q('hour', 3, true), skip: q('skip'), dec: q('decades'), every: q('every'), copy: q('copy'), mil: q('millions'),
    probEnd: q('problem', 1, true), without: q('without'), end: lineStart('L29') - L0,
  }), []);
  const S4 = 4 / FPS, TA = c.probEnd - 0.04;
  // ---- the machines' cohort: how many, where (doublings from "copy", 0.7 s apart; each newborn splits off its parent) ----
  const STEPS = useMemo(() => [[c.dec, NB + 1], ...[0, 1, 2, 3].map((j) => [c.copy + 0.7 * j, (NB + 1) * 2 ** (j + 1)])] as [number, number][], [c]);
  const countAt = (t: number) => { let n = t < c.because ? 0 : NB; for (const [ts, m] of STEPS) if (t >= ts) n = m; return n; };
  const nNow = countAt(u), nPrev = (() => { let j = -1; STEPS.forEach(([ts], i) => { if (u >= ts) j = i; }); return j < 0 ? {p: NB, ts0: -1} : {p: j === 0 ? NB : STEPS[j - 1][1], ts0: STEPS[j][0]}; })();
  const g0 = grid(nPrev.p), g1 = grid(nNow), mv = nPrev.ts0 < 0 ? 1 : smooth(lin(u, nPrev.ts0, nPrev.ts0 + 0.35));
  const mindXY = (i: number): [number, number, number] => {                              // [x, y, R] at k = 1
    const [bx, by] = g1.at(i), R = g0.R + (g1.R - g0.R) * mv;
    if (i < nPrev.p || nPrev.ts0 < 0) { const [ax, ay] = g0.at(Math.min(i, nPrev.p - 1)); return [ax + (bx - ax) * mv, ay + (by - ay) * mv, R]; }
    const [px, py] = g0.at(i % nPrev.p); return [px + (bx - px) * mv, py + (by - py) * mv, R * (0.4 + 0.6 * mv)];   // newborn: out of its parent
  };
  const grownIn = (i: number) => (i === FIRST ? 1 : smooth(lin(u, c.because + 0.35 + hash(i, 4) * 0.8, c.because + 0.85 + hash(i, 4) * 0.8)));
  // ---- builds ----
  const minds = useMemo(() => Array.from({length: NB + 1}, (_, i) => buildMind(3100 + i * 17, 260, 380, 60, true)), []);
  const face = useMemo(() => buildMind(2040, 900, 2400, 60, true), []);   // B9's network, same seed and clock
  const people = useMemo(() => Array.from({length: COLS * 3 + 1}, (_, i) => buildPerson(i + 500)), []);
  const sprites = useMemo(() => Array.from({length: 6}, () => { const cv = document.createElement('canvas'); cv.width = 72; cv.height = 72; return cv; }), []);
  const mass = useMemo(() => {                                            // world positions of the mass, outside the k = 1 frame
    const r = rng(88), a: number[][] = [];
    let tries = 0;
    const pts: number[][] = []; for (let gy = 26; gy < 1080; gy += 50) for (let gx = 860 + ((gy / 50) % 2) * 26; gx < 1940; gx += 54) pts.push([gx + (r() - 0.5) * 14, gy + (r() - 0.5) * 12]);
    while (a.length < 900 && tries < pts.length) {
      const [fx, fy] = pts[tries++], v = Math.floor(r() * 6), ph = r();   // where it sits after the zoom
      if (r() > (fx - 860) / 220 + 0.1) continue;                          // a ragged left edge
      const x = PIV[0] + (fx - PIV[0]) * 6, y = PIV[1] + (fy - PIV[1]) * 6;
      if (x > -60 && x < W + 60 && y > -60 && y < H + 60) continue;        // the k = 1 frame stays clear
      if (fx > 1220 && fx < 1700 && fy < 312) continue;                      // the networks' board and its label
      if (fx > 1600 && fy < 110) continue;                                 // "illustrative"
      a.push([x, y, v, ph]);
    }
    return a;
  }, []);
  const chains = useMemo(() => {                                           // relays through the mass toward the board, short hops
    const fs = mass.map(([x, y]) => [PIV[0] + (x - PIV[0]) / 6, PIV[1] + (y - PIV[1]) / 6]), tx = BM.x + 78, ty = BM.y + 78;
    const r = rng(2029), out: number[][] = [];
    for (let tries = 0; out.length < 40 && tries < 5000; tries++) {
      let cur = Math.floor(r() * mass.length); const d0 = Math.hypot(fs[cur][0] - tx, fs[cur][1] - ty); if (d0 < 260 || d0 > 900) continue;
      const nodes = [cur];
      for (let h = 0; h < 12; h++) {
        const [cx, cy] = fs[cur], dc = Math.hypot(cx - tx, cy - ty); if (dc < 170) break;
        let best = -1, bs = -1e9;
        for (let j = 0; j < fs.length; j++) { const dd = Math.hypot(fs[j][0] - cx, fs[j][1] - cy); if (dd < 40 || dd > 80) continue;
          const gain = dc - Math.hypot(fs[j][0] - tx, fs[j][1] - ty); if (gain < 30) continue; const sc = gain / dd + r() * 0.35; if (sc > bs) { bs = sc; best = j; } }
        if (best < 0) break; nodes.push(best); cur = best;
      }
      if (Math.hypot(fs[cur][0] - tx, fs[cur][1] - ty) < 190) out.push(nodes);
    }
    return out;
  }, [mass]);
  // the people's pages: a constant flurry between neighbours (same row, or the row in front / behind), from "crowd" to the end
  const flurry = useMemo(() => {
    const r = rng(311), ev: {t: number; a: number; b: number; d: number}[] = [];
    for (let t = c.crowd + 1.0; t < c.end; t += 0.022 + r() * 0.03) {
      const a = Math.floor(r() * COLS * 3), row = Math.floor(a / COLS), col = a % COLS, dr = r() < 0.35 ? (r() < 0.5 ? -1 : 1) : 0;
      const nr = Math.min(2, Math.max(0, row + dr)), nc = Math.min(COLS - 1, Math.max(0, col + (dr === 0 || r() < 0.5 ? (r() < 0.5 ? -1 : 1) : 0)));
      const b = nr * COLS + nc; if (b !== a) ev.push({t, a, b, d: 0.45 + r() * 0.25});
    }
    return ev;
  }, [c]);
  // the boards: the people deliver a page now and then (front row -> their board); the networks fill theirs by relays
  const order = useMemo(() => { const r = rng(144), o = Array.from({length: 144}, (_, i) => i); for (let i = 143; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }, []);
  const deliveries = useMemo(() => { const r = rng(57), d: {t: number; from: number}[] = []; for (let t = c.once + 1.2; t < c.end; t += 1.15 + r() * 0.6) d.push({t, from: Math.floor(r() * COLS)}); return d; }, [c]);
  const relays = useMemo(() => {                                           // network-to-network relays landing on the board
    const r = rng(902), ev: {t: number; path: number[]; cell: number}[] = []; let k = 0;
    const push = (t: number) => { const a = 6 + Math.floor(r() * (NB - 6)), path = [a]; let cur = a;      // start below the top row
      while (cur >= 6) { const col = cur % 6, nc = Math.min(5, Math.max(0, col + (r() < 0.35 ? -1 : r() < 0.55 ? 0 : 1))); cur = (Math.floor(cur / 6) - 1) * 6 + nc; path.push(cur); }
      ev.push({t, path, cell: order[143 - (k++ % 100)]}); };                                                   // up, network to network, then onto the board
    for (let t = c.think + 0.2; t < c.worth; t += 0.5 + r() * 0.3) push(t);           // working together before the hour is out
    for (let i = 0; i < 26; i++) push(c.worth + i * 0.035);                             // "worth far more": a burst
    for (let t = c.worth + 1.2; t < c.mil; t += 0.22 + r() * 0.12) push(t);
    return ev;
  }, [c, order]);

  // ---- camera ----
  const zoom = smooth(lin(u, c.mil, c.mil + 1.4)), k = Math.exp(Math.log(1 / 6) * zoom);
  const wx = (x: number) => PIV[0] + (x - PIV[0]) * k, wy = (y: number) => PIV[1] + (y - PIV[1]) * k;
  const near = 1 - lin(u, c.mil, c.mil + 0.35);
  const grown = snap((u - c.think) / S4), boost = 1 + 0.22 * grown;
  const sOf = (i: number) => 6 + hash(i + 30, 5) * 4 + (u < c.think ? u : c.think + 1.6 * (u - c.think));
  const riseOf = (i: number) => smooth(lin(u, c.crowd + hash(i, 9) * 1.0, c.crowd + hash(i, 9) * 1.0 + 0.8));
  const pXY = (i: number): [number, number] => (i === COLS * 3 ? [TRX, TRY] : [PX(i % COLS), ROWS[Math.floor(i / COLS)]]);
  const tIn = c.because, tSet = c.because + 1.2;                              // the carpet's network settles into slot FIRST

  const canvas = useCanvas((ctx) => {
    // ---- 0. B9's network: the push carries on (b9push.ts); from "because" it eases into its slot in the cohort ----
    if (u < tSet + 0.05) {
      const e = pushE(u), {z, cx, cy, P} = pushMap(e, FACE.x, FACE.y, W, H), f = smooth(lin(u, tIn, tSet));
      const [sx, sy, sR] = mindXY(FIRST), hl = HULL.map(P), s0 = B8_FRAMES / FPS + 4 + u;
      const clipA = 1 - smooth(lin(u, tIn, tIn + 0.5));
      ctx.save();
      if (clipA > 0.01) { ctx.beginPath(); hl.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (clipA > 0.99) ctx.clip(); }
      const R = Math.exp(Math.log(FACE.R * z) + (Math.log(sR) - Math.log(FACE.R * z)) * f);
      drawMind(ctx, face, s0, cx + (sx - cx) * f, cy + (sy - cy) * f, R);
      ctx.restore();
      if (clipA > 0.01) { ctx.globalAlpha = 0.45 * clipA * (1 - e * 0.6); ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2 + e;
        ctx.beginPath(); hl.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // the small networks' sprites, redrawn each frame (live): used for the far mass and for small cohort members
    if (zoom > 0 || nNow > 60) sprites.forEach((cv, i) => {                  // a small live network: 9 nodes, links that form and break
      const sc = cv.getContext('2d')!, ep = Math.floor(u * 2.5 + i * 0.37), te = u * 2.5 + i * 0.37 - ep, kk = snap(te / 0.2), N9 = 9;
      sc.clearRect(0, 0, 72, 72);
      const P9 = Array.from({length: N9}, (_, n) => { const a0 = hash(n, i * 13 + ep), a1 = hash(n, i * 13 + ep - 1), b0 = hash(n + 50, i * 13 + ep), b1 = hash(n + 50, i * 13 + ep - 1);
        const ang = (n / N9) * 6.283 + (a1 + (a0 - a1) * kk) * 0.9, rr = 8 + (b1 + (b0 - b1) * kk) * 22; return [36 + Math.cos(ang) * rr, 36 + Math.sin(ang) * rr]; });
      sc.lineWidth = 2; sc.globalAlpha = 0.75;
      for (let a = 0; a < N9; a++) for (let b = a + 1; b < N9; b++) { if (hash(a * 9 + b, i * 7 + ep) > 0.3) continue; sc.strokeStyle = INKS[1 + ((a + b + i) % 6)]; sc.beginPath(); sc.moveTo(P9[a][0], P9[a][1]); sc.lineTo(P9[b][0], P9[b][1]); sc.stroke(); }
      sc.globalAlpha = 1; P9.forEach(([x, y], n) => { sc.fillStyle = INKS[1 + ((n + i) % 6)]; sc.fillRect(x - 3.5, y - 3.5, 7, 7); });
    });
    const pathIn = (x: number, y: number, R: number, upto = FP.length) => {
      ctx.strokeStyle = LIME; ctx.fillStyle = LIME; ctx.lineWidth = Math.max(1.4, R / 40); ctx.globalAlpha = 1; ctx.beginPath();
      for (let h = 0; h < upto; h++) { const px = x + FP[h][0] * R, py = y + FP[h][1] * R; if (h) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
      const w = Math.max(2.5, R / 20); for (let h = 0; h < upto; h++) ctx.fillRect(x + FP[h][0] * R - w / 2, y + FP[h][1] * R - w / 2, w, w);
    };
    // ---- 1. the far mass: thousands of small live networks, revealed by the zoom ----
    if (zoom > 0) {
      for (let i = 0; i < mass.length; i++) {
        const [x, y, v, ph] = mass[i], sx = wx(x), sy = wy(y); if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
        const d = 40 + ph * 10; ctx.globalAlpha = 0.95; ctx.drawImage(sprites[(v + Math.floor(ph * 6)) % 6], sx - d / 2, sy - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    }
    // ---- 2. the machines' cohort: links between neighbours (they work together), then the networks themselves ----
    if (u >= tIn) {
      const n = nNow, ep = Math.floor(sOf(0) / 0.6), te = sOf(0) - ep * 0.6, kk = snap(te / 0.17), pos = Array.from({length: n}, (_, i) => mindXY(i));
      const cols = Math.max(1, Math.round(Math.sqrt((n * (REG.x1 - REG.x0)) / (REG.y1 - REG.y0))));
      ctx.lineWidth = 1;
      for (let i = 0; i < n; i++) for (const j of [i + 1, i + cols]) {
        if (j >= n || (j === i + 1 && (i + 1) % cols === 0) || hash(i * 7 + j, ep) > 0.55) continue;
        const a = Math.min(grownIn(i), grownIn(j)); if (a <= 0) continue;
        const [ax, ay] = pos[i], [bx, by] = pos[j]; ctx.strokeStyle = INKS[1 + ((i + j + ep) % 6)]; ctx.globalAlpha = 0.28 * a;
        ctx.beginPath(); ctx.moveTo(wx(ax), wy(ay)); ctx.lineTo(wx(ax + (bx - ax) * kk), wy(ay + (by - ay) * kk)); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < n; i++) {
        if (i === FIRST && u < tSet) continue;                              // still the carpet's network, on its way in
        const a = grownIn(i); if (a <= 0) continue;
        const [x, y, R0] = pos[i], R = R0 * k * a * (i < NB + 1 ? boost : 1), sx = wx(x), sy = wy(y);
        if (R >= 16) drawMind(ctx, minds[i % (NB + 1)], sOf(i), sx, sy, R);
        else if (R >= 3) { const d = R * 2.4; ctx.drawImage(sprites[i % 6], sx - d / 2, sy - d / 2, d, d); }
        else { ctx.fillStyle = INKS[1 + (i % 6)]; ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3); }
        const has = (i === FIRST && u >= c.every) || u >= c.copy;
        if (has && R >= 6) pathIn(sx, sy, R, i === FIRST && u < c.copy ? Math.min(FP.length, 1 + Math.floor((u - c.every) / 0.04)) : FP.length);
        else if (has) { ctx.fillStyle = LIME; ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3); }
      }
      // relays: network to network, then onto the board (0.07 s a hop), each lands one cell
      for (const ev of relays) {
        const dt = u - ev.t, nh = ev.path.length; if (dt < 0 || dt > nh * 0.07 + 0.5) continue;
        const pts = ev.path.map((i) => { const [x, y] = mindXY(i); return [wx(x), wy(y)]; }); pts.push(cellXY(BM, ev.cell));
        const shown = Math.min(nh, dt / 0.07), fade = 1 - lin(dt, nh * 0.07 + 0.1, nh * 0.07 + 0.5), ink = INKS[1 + (ev.path[0] % 6)];
        ctx.globalAlpha = 0.9 * fade * near; ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let h = 1; h <= nh; h++) { const g = Math.min(1, shown - (h - 1)); if (g <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * g, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * g); }
        ctx.stroke(); for (let h = 0; h <= Math.floor(shown) && h < nh; h++) ctx.fillRect(pts[h][0] - 4, pts[h][1] - 4, 8, 8);
      }
      ctx.globalAlpha = 1;
    }
    // ---- 3. the people: three desk rows, heads down, a flurry of pages between them ----
    const gl = smooth(lin(u, c.crowd - 0.3, c.crowd + 0.4));
    if (gl > 0) {
      ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2;
      for (const gy of ROWS) { ctx.globalAlpha = 0.5 * gl; ctx.beginPath(); ctx.moveTo(wx(PX(0) - 70), wy(gy)); ctx.lineTo(wx(PX(0) - 70 + (PX(COLS - 1) - PX(0) + 140) * gl), wy(gy)); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    const incoming = new Map<number, number>();                                // who is reaching for a page right now (turn toward it)
    for (const ev of flurry) { const dt = u - ev.t; if (dt > -0.15 && dt < ev.d + 0.1) { const [ax] = pXY(ev.a), [bx] = pXY(ev.b); incoming.set(ev.b, Math.sign(ax - bx)); incoming.set(ev.a, Math.sign(bx - ax)); } }
    for (let r = 0; r < 3; r++) {
      const gy = ROWS[r]; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, wy(gy)); ctx.clip();
      for (let col = 0; col < COLS; col++) {
        const i = r * COLS + col, rs = riseOf(i); if (rs <= 0) continue;
        const x = wx(PX(col)), h = PHt * k, y = wy(gy) + (1 - rs) * h * 1.15;
        const o: PersonOpts = {turn: (incoming.get(i) ?? idleTurn(people[i], u, i)) * rs * 0.8, write: u > c.ord ? 0.35 + idleWrite(people[i], u * 1.7 + i) : 0};
        if (u > c.ord && !incoming.has(i)) o.arm = {x: x + (hash(i, 3) - 0.5) * 20 * k + 4 * k * Math.sin(u * 14 + i), y: wy(gy) - 12 * k, ext: 0.7};
        drawPerson(ctx, people[i], u + i * 0.37, x, y, h, o);
      }
      ctx.restore();
      // each desk: a stack of pages beside the person, growing as they work (the people are busy, not idle)
      for (let col = 0; col < COLS; col++) {
        const i = r * COLS + col, rs = riseOf(i); if (rs < 1 || k < 0.4) continue;
        const n = 2 + Math.floor(hash(i, 21) * 3) + Math.floor(Math.max(0, u - c.once) * (0.25 + hash(i, 22) * 0.2)), x = wx(PX(col) + 34), y = wy(gy);
        for (let j = 0; j < Math.min(n, 9); j++) { ctx.fillStyle = j % 2 ? '#E9DCD2' : IVORY; ctx.fillRect(x - 9 * k + (hash(i, j) - 0.5) * 3 * k, y - (j + 1) * 3.2 * k, 18 * k, 2.6 * k); }
      }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, wy(gy)); ctx.clip();
      if (r === 2 && u >= c.skip) {                                             // the trainee: decades of training, time-lapse
        const rs = smooth(lin(u, c.skip, c.skip + 0.7)), x = wx(TRX), h = PHt * 0.8 * k, y = wy(gy) + (1 - rs) * h * 1.15;
        drawPerson(ctx, people[COLS * 3], u, x, y, h, {headFill: 0.7 * lin(u, c.skip, c.end), write: 0.45, turn: -0.3});
      }
      ctx.restore();
    }
    // pages in the air: small sheets on low arcs, turning as they fly
    for (const ev of flurry) {
      const dt = u - ev.t; if (dt < 0 || dt > ev.d) continue;
      if (riseOf(ev.a) < 1 || riseOf(ev.b) < 1) continue;
      const f = smooth(dt / ev.d), [ax, ay] = pXY(ev.a), [bx, by] = pXY(ev.b), x0 = ax, y0 = ay - PHt * 0.55, x1 = bx, y1 = by - PHt * 0.55;
      const x = wx(x0 + (x1 - x0) * f), y = wy(y0 + (y1 - y0) * f - Math.sin(Math.PI * f) * 34), w = Math.max(2, 13 * k), hh = Math.max(2.6, 17 * k);
      ctx.save(); ctx.translate(x, y); ctx.rotate((f - 0.5) * 1.6 * (bx >= ax ? 1 : -1)); ctx.fillStyle = IVORY; ctx.globalAlpha = 0.95; ctx.fillRect(-w / 2, -hh / 2, w, hh);
      if (w > 5) { ctx.strokeStyle = EMBER[3]; ctx.lineWidth = 1.2; for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(-w * 0.3, -hh * 0.25 + l * hh * 0.22); ctx.lineTo(w * 0.3, -hh * 0.25 + l * hh * 0.22); ctx.stroke(); } }
      ctx.restore();
    }
    for (const [a, t] of [[2, c.crowd + 2.0], [12, c.once + 0.5], [5, c.worth + 0.6], [17, c.every], [9, c.without + 0.3]] as [number, number][]) {
      const [ax, ay] = pXY(a), [bx] = pXY(a + 1), hy = wy(ay - PHt * 0.92); drawSpeech(ctx, wx(ax) + 18 * k, hy, wx(bx) - 18 * k, hy, u - t, k);
    }
    if (u >= c.skip) {                                                          // the trainee's decades bar
      const x = wx(TRX), a = smooth(lin(u, c.skip, c.skip + 0.5)) * near, bw = 150 * k, y = wy(TRY + 10);   // QA 12 Dec: was TRY + 22
      ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.strokeRect(x - bw / 2, y, bw, 14 * k);
      drawEmber(ctx, x - bw / 2, y, bw * lin(u, c.skip, c.end), 14 * k, a); ctx.globalAlpha = 1;
    }
    // ---- 4. the boards: the same problem for both teams (screen-fixed), with an hour clock around each ----
    if (u >= c.once) {
      const d = lin(u, c.once, c.once + 0.5), cs = BOARD.cs, S = cs * 12;
      const fill = (b: {x: number; y: number}, cell: number, col: string) => { const [x, y] = cellXY(b, cell); ctx.fillStyle = col; ctx.fillRect(x - cs / 2 + 1.5, y - cs / 2 + 1.5, cs - 3, cs - 3); };
      for (const b of [BP, BM]) {
        ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(b.x - 6, b.y - 6, S + 12, S + 12);
        ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.globalAlpha = 0.3; ctx.beginPath();
        for (let g = 1; g < 12; g++) { const f = Math.min(1, d * 1.6 - g * 0.04); if (f <= 0) continue; ctx.moveTo(b.x + g * cs, b.y); ctx.lineTo(b.x + g * cs, b.y + S * f); ctx.moveTo(b.x, b.y + g * cs); ctx.lineTo(b.x + S * f, b.y + g * cs); }
        ctx.stroke(); ctx.globalAlpha = 0.9; ctx.lineWidth = 1.6; ctx.strokeRect(b.x, b.y, S * Math.min(1, d * 2), S * Math.min(1, d * 2));
        const arc = lin(u, c.hour, c.hourEnd), arcA = 1 - lin(u, c.hourEnd + 0.6, c.hourEnd + 1.0);
        if (arc > 0 && arcA > 0) { ctx.globalAlpha = 0.75 * arcA; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x + S / 2, b.y + S / 2, 116, -Math.PI / 2, -Math.PI / 2 + 6.283 * arc); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      deliveries.forEach((dv, j) => {                                           // a page carried up from the front row
        const dt = u - dv.t; if (dt < 0) return;
        const [cx, cy] = cellXY(BP, order[j]);
        if (dt < 0.7) { const f = smooth(dt / 0.7), x0 = wx(PX(dv.from)), y0 = wy(ROWS[0] - PHt * 0.6), x = x0 + (cx - x0) * f, y = y0 + (cy - y0) * f - Math.sin(Math.PI * f) * 40;
          ctx.fillStyle = IVORY; ctx.fillRect(x - 6, y - 8, 12, 16); return; }
        fill(BP, order[j], EMBER[3]);
      });
      for (const ev of relays) if (u >= ev.t + ev.path.length * 0.07) fill(BM, ev.cell, INKS[1 + (ev.path[0] % 6)]);
      if (u >= TA) for (let cl = 0; cl < 144; cl++) fill(BM, cl, INKS[1 + (cl % 6)]);
    }
    // ---- 5. "one problem": relays hop network to network through the mass and land together on the networks' board ----
    const chA = 1 - lin(u, TA + 0.7, TA + 1.3);
    if (zoom > 0 && chA > 0) {
      chains.forEach((nodes, ci) => {
        const n = nodes.length, st = TA - n * 0.075; if (u < st) return;
        const shown = Math.min(n, (u - st) / 0.075), pts = nodes.map((s) => [wx(mass[s][0]), wy(mass[s][1])]); pts.push(cellXY(BM, (ci * 37) % 144));
        const ink = INKS[1 + (ci % 6)]; ctx.globalAlpha = 0.9 * chA; ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let h = 1; h <= n; h++) { const g = Math.min(1, shown - (h - 1)); if (g <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * g, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * g); }
        ctx.stroke(); for (let h = 0; h <= Math.floor(shown) && h < n; h++) ctx.fillRect(pts[h][0] - 4, pts[h][1] - 4, 8, 8);
      });
      ctx.globalAlpha = 1;
    }
  }, [T]);

  // ---- labels (screen space, >= 28 px, constant size and place; none in the subtitle band) ----
  const fa = (a: number, b: number, d = 0.3) => smooth(lin(u, a, a + d)) * (1 - smooth(lin(u, b, b + d)));
  const boardA = smooth(lin(u, c.once, c.once + 0.4));
  const nShown = u < c.copy ? 0 : nNow;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={smooth(lin(u, c.crowd + 0.3, c.crowd + 0.8)) * near}><Tag x={BP.x + 78} y={290} t="24 people" size={30} c={EMBER[4]} mono anchor="middle" /></g>
      <g opacity={smooth(lin(u, c.because + 0.8, c.because + 1.3)) * near}><Tag x={BM.x + 78} y={290} t={nShown ? `${nShown.toLocaleString('en-US')} AI copies` : '24 AI copies'} size={30} c={K.white} mono anchor="middle" /></g>
      <g opacity={boardA * fa(c.once, c.hour - 0.2)}><Tag x={962} y={168} t="the same problem" size={28} c={K.mist} mono anchor="middle" /></g>
      <g opacity={fa(c.hour, c.hourEnd + 0.6)}><Tag x={962} y={168} t="one hour" size={28} c={K.white} mono anchor="middle" /></g>
      {/* QA 12 Dec: the trainee's line lifted out of the subtitle band (was y 937), and the copy's line moved beside its network (it sat on
          the decades bar and on this line) */}
      <g opacity={fa(c.skip, c.mil) * near}><Tag x={TRX - 40} y={TRY + 52} t="decades of training (time-lapse)" size={28} c={K.mist} mono anchor="middle" /></g>
      <g opacity={fa(c.dec, c.copy - 0.2)}><Tag x={mindXY(NB)[0] + mindXY(NB)[2] + 24} y={mindXY(NB)[1] + 10} t="a copy: no training" size={28} c={K.mist} mono /></g>
      <g opacity={fa(c.copy, c.mil + 1.6)}><Tag x={962} y={330} t="each new copy starts with everything learned" size={28} c={LIME} mono anchor="middle" /></g>
      <g opacity={fa(c.mil + 0.8, 99)}><Tag x={BP.x + 78} y={290} t="24 people" size={30} c={EMBER[4]} mono anchor="middle" />
        <Tag x={BM.x + 78} y={290} t="copies working together" size={30} c={K.white} mono anchor="middle" />
        <Tag x={64} y={360} t="hundreds shown; the line says millions" size={28} c={K.mist} mono /></g>
      <Tag x={1856} y={64} t="illustrative" size={24} c={K.mist} mono anchor="end" />
    </Svg>
  </AbsoluteFill>;
};
