// B10-B11 (L27), "Papers and relays": one continuous shot (docs/design_people.md §3-4, Rev 2). People are FIGURES (People.tsx:
// ember, curves, ease, papers handed on); machines are MINDS (Neural.tsx: inks, squares, snap). Continues from B9's block:
// push into the glass until its face network fills frame; on "because" it snaps into a row of minds, a steel "1 h" tick
// under each; on "crowd" figures ease up onto the desk, one under each mind ("=", 1-for-1); on "Once" the problem (12x12
// hairline cells) draws top-centre; on "think better" every mind snaps up (1.3x size, 2.5x neurons, 1.6x faster epochs);
// an hour arc sweeps, each person finishes a page (one ember cell), each mind's relay fills 3-6 cells on "worth"; on "skip"
// a new pair opens at right: a figure learning (head filling, decades bar, time-lapse) beside a copy that snaps in 4 frames;
// on "copy" the first mind's new path shows in every mind on one frame while the person's paper goes hand to hand; copies
// double above the row; on "millions" the camera scales about the ground row to 1/6: 4,200 flickering square specks fill
// the sky; relays hop speck to speck and land together on "one problem". The figures keep working to the cut.
// Times are word cues from vo/P1/words.json (cue()). One Canvas 2D camera: scale k about (W/2, ground y), never backwards.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {buildPerson, drawPaper, drawPerson, drawSpeech, HOP_ARRIVE, HOP_LEN, idleTurn, idleWrite, paperHop, Person, PersonOpts} from '../abstract/People';
import {B8_FRAMES} from '../sectionA/CubesB8';
import {K, Svg, Tag} from '../charts/ChartKit';
import {EMBER, INKS, cue, drawEmber, hash, lin, lineStart, rng, smooth, snap, useCanvas, useT} from './kit';

const STEEL = '#AFB7C2';
const GY = 800, PH = 190, SP = 240, MY = 400, R0 = 120, R1 = 156;          // ground line, figure height, pair spacing, mind row
const N = 24, TR = 3, FIRST = 2;                                          // slots -N..N; the trainee's slot; the first mind (its neighbour)
const SX = (i: number) => 960 + i * SP;
const PROB = {x0: 882, y0: 50, cs: 13, n: 12};                            // the problem: screen-fixed, top-centre
const PCX = PROB.x0 + PROB.cs * 6, PCY = PROB.y0 + PROB.cs * 6;
const cellC = (c: number): [number, number] => [PROB.x0 + (c % 12 + 0.5) * PROB.cs, PROB.y0 + (Math.floor(c / 12) + 0.5) * PROB.cs];
const FACE = {x: 900, y: 450, R: 430};                                    // B9's last frame: the network across the glass block
const HULL = [[560, 196], [1160, 176], [1260, 212], [1244, 630], [1100, 816], [580, 730]];
const ROLES = ['teacher', 'nurse', 'office worker', 'manager'];
const VIS = [-4, -3, -2, -1, 0, 1, 2, 4];                                 // the pairs in frame before the zoom (slot 3 is the empty desk)
const FP = [[-0.5, 0.3], [-0.3, 0.02], [-0.06, 0.14], [0.14, -0.16], [0.36, -0.04], [0.55, -0.3]]; // the first mind's new path (unit coords)
const L0 = lineStart('L27');
const q = (w: string, n = 1, end = false) => cue('L27', w, n, end) - L0;   // seconds from the L27 start

type Track = {from: number; tIn: number; tOut: number; hops: [number, number][]; wr?: [number, number]};

export const Crowd: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), u = T - L0;
  const c = useMemo(() => ({
    because: q('because'), sup: q('super'), crowd: q('crowd'), ord: q('ordinary'), prof: q('professionals', 1, true), once: q('Once'),
    think: q('think'), hour: q('hour', 2), worth: q('worth'), hourEnd: q('hour', 3, true), skip: q('skip'), dec: q('decades'),
    every: q('every'), copy: q('copy'), learned: q('learned', 1, true), mil: q('millions'), one: q('one', 2), probEnd: q('problem', 1, true),
    without: q('without'), end: lineStart('L29') - L0,
  }), []);
  const S4 = 4 / FPS, TA = c.probEnd - 0.04;                               // a 4-frame snap; synchronised arrival on "one problem"
  // ---- builds ----
  const seed = (i: number) => 3100 + (i + N) * 17;
  const lo = useMemo(() => new Map(Array.from({length: 37}, (_, k) => k - 18).map((i) => [i, buildMind(seed(i), 300, 500, 40, true)])), []);
  const hi = useMemo(() => new Map(Array.from({length: 15}, (_, k) => k - 7).map((i) => [i, buildMind(seed(i), 750, 1200, 40, true)])), []);
  const face = useMemo(() => buildMind(2040, 900, 2400, 60, true), []);   // B9's mindB, same seed and clock
  const cp = useMemo(() => buildMind(seed(FIRST), 80, 140, 40, true), []);
  const ink = useMemo(() => { const m = new Map<number, number>(); for (const [i, b] of lo) { const h = new Array(INKS.length).fill(0); for (let p = 0; p < 300; p++) if (b.col[p]) h[b.col[p]]++; m.set(i, h.indexOf(Math.max(...h))); } return m; }, [lo]);
  const inkOf = (i: number) => ink.get(i) ?? 1 + (Math.abs(i) % (INKS.length - 1));
  const people = useMemo(() => new Map(Array.from({length: 2 * N + 1}, (_, k) => k - N).map((i) => [i, buildPerson(i + 500)])), []);
  const sky = useMemo(() => {                                              // 64 copies above the row
    const r = rng(64), pts: number[][] = [];
    for (let t = 0; t < 20000 && pts.length < 64; t++) {
      const x = 40 + r() * 1840, y = 52 + r() * 196;
      if (x > 830 && x < 1230 && y < 245) continue;                        // the problem and its label
      if (x < 360 && y > 200) continue;                                    // "shared at once"
      if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < (t < 15000 ? 64 : 48))) continue;
      pts.push([x, y]);
    }
    return pts;
  }, []);
  const specks = useMemo(() => {                                           // world positions, outside the k = 1 frame
    const r = rng(88), a: number[][] = [];
    while (a.length < 4200) {
      const x = 960 + (r() * 2 - 1) * 5900, y = GY - 330 - r() * 4520, ph = r(), ci = Math.floor(r() * INKS.length);
      if (x > -70 && x < W + 70 && y > -70) continue;
      const fx = 960 + (x - 960) / 6, fy = GY + (y - GY) / 6;
      if (fx > PROB.x0 - 16 && fx < PROB.x0 + 172 && fy > PROB.y0 - 16 && fy < PROB.y0 + 172) continue;
      if (fx > 1060 && fx < 1290 && fy > 104 && fy < 150) continue;      // "the problem" label
      a.push([x, y, ci, ph]);
    }
    return a;
  }, []);
  // cells: one per person (ember), 3-6 per mind (its ink), the rest on "one problem"
  const cells = useMemo(() => {
    const r = rng(144), ord = Array.from({length: 144}, (_, i) => i);
    for (let i = 143; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    let k = 0; const pers = new Map<number, {cell: number; t: number}>(), minds = new Map<number, number[]>();
    for (const i of VIS) pers.set(i, {cell: ord[k++], t: 11.4 + hash(i + 40, 11) * 1.9});
    for (const i of VIS) { const n = 3 + Math.floor(hash(i + 40, 12) * 4); minds.set(i, ord.slice(k, k + n)); k += n; }
    return {pers, minds, rest: ord.slice(k)};
  }, []);
  const chains = useMemo(() => {                                           // speck relays toward the problem: short hops, no spokes
    const fs = specks.map(([x, y]) => [960 + (x - 960) / 6, GY + (y - GY) / 6]);
    const r = rng(2029), out: {nodes: number[]; ci: number; cell: number}[] = [];
    let tries = 0;
    while (out.length < 72 && tries++ < 4000) {
      let cur = Math.floor(r() * specks.length);
      const d0 = Math.hypot(fs[cur][0] - PCX, fs[cur][1] - PCY); if (d0 < 280 || d0 > 1000) continue;
      const nodes = [cur];
      for (let h = 0; h < 9; h++) {
        const [cx, cy] = fs[cur], dc = Math.hypot(cx - PCX, cy - PCY); if (dc < 150) break;
        let best = -1, bs = -1e9;
        for (let j = 0; j < fs.length; j++) {
          const dx = fs[j][0] - cx, dy = fs[j][1] - cy, dd = Math.hypot(dx, dy); if (dd < 60 || dd > 150) continue;
          const gain = dc - Math.hypot(fs[j][0] - PCX, fs[j][1] - PCY); if (gain < 45) continue;
          const sc = gain / dd + r() * 0.35; if (sc > bs) { bs = sc; best = j; }
        }
        if (best < 0) break; nodes.push(best); cur = best;
      }
      const [lx, ly] = fs[cur]; if (Math.hypot(lx - PCX, ly - PCY) > 190) continue;
      out.push({nodes, ci: specks[nodes[0]][2], cell: cells.rest[out.length % cells.rest.length]});
    }
    return out;
  }, [specks, cells]);
  const tracks = useMemo<Track[]>(() => [
    {from: 1, tIn: 6.5, tOut: 10.2, hops: [[2, 7.3]]},
    {from: -2, tIn: 6.8, tOut: 10.2, hops: [[-1, 8.0]]},
    {from: -4, tIn: 7.0, tOut: 10.2, hops: [[-3, 8.8]]},
    ...VIS.map((i) => ({from: i, tIn: 10.3, tOut: 14.4, hops: [] as [number, number][], wr: [c.hour, cells.pers.get(i)!.t] as [number, number]})),
    {from: -3, tIn: c.every - 0.3, tOut: 99, hops: [[-2, c.every + 0.4], [-1, c.every + 0.4 + HOP_LEN], [0, c.without + 1.2]], wr: [c.every, c.every + 0.4]},
  ], [c, cells]);

  // ---- camera ----
  const zoom = smooth(lin(u, c.mil, c.mil + 1.4));
  const k = Math.exp(Math.log(1 / 6) * zoom);
  const wx = (x: number) => 960 + (x - 960) * k, wy = (y: number) => GY + (y - GY) * k;
  const near = 1 - lin(u, c.mil, c.mil + 0.35);                            // k = 1 furniture (labels, ticks) fades as the zoom starts
  const clk = (x: number) => (x < c.think ? x : c.think + 1.6 * (x - c.think));
  const sOf = (i: number) => 6 + hash(i + 30, 5) * 4 + clk(u);
  const grown = snap((u - c.think) / S4);
  const Rm = R0 + (R1 - R0) * grown;
  const rowA = snap((u - c.because) / S4);
  const copyA = snap((u - c.dec) / S4);
  const rise = (i: number) => (i === TR ? smooth(lin(u, c.skip, c.skip + 0.7)) : smooth(lin(u, c.crowd + ((i + N) * 0.37 % 1) * 0.5, c.crowd + ((i + N) * 0.37 % 1) * 0.5 + 0.9)));

  // paper state for a track at time u
  const trackAt = (tr: Track) => {
    if (u < tr.tIn || u > tr.tOut + 0.4) return null;
    let holder = tr.from, x = SX(tr.from); const arms: {slot: number; ext: number; dir: number}[] = []; let read: {slot: number; v: number} | null = null;
    for (let h = 0; h < tr.hops.length; h++) {
      const [to, t] = tr.hops[h]; if (u < t) break;
      const st = paperHop(u - t, SX(holder), SX(to));
      if (u - t < HOP_ARRIVE) { x = st.x; arms.length = 0; arms.push({slot: holder, ext: st.give, dir: 1}, {slot: to, ext: st.take, dir: -1}); }
      else { x = SX(to); arms.length = 0; if (st.take > 0) arms.push({slot: to, ext: st.take, dir: -1}); }
      if (st.read > 0) read = {slot: to, v: st.read};
      if (u - t >= HOP_ARRIVE) holder = to;
    }
    const vis = smooth(lin(u, tr.tIn, tr.tIn + 0.35)) * (1 - smooth(lin(u, tr.tOut, tr.tOut + 0.35)));
    const written = tr.wr ? lin(u, tr.wr[0], tr.wr[1]) : 1, writing = tr.wr && u >= tr.wr[0] - 0.25 && u < tr.wr[1] + 0.25 ? tr.from : null;
    const wExt = tr.wr ? smooth(lin(u, tr.wr[0] - 0.25, tr.wr[0])) * (1 - smooth(lin(u, tr.wr[1], tr.wr[1] + 0.25))) : 0;
    return {x, holder, arms, read, vis, written, writing, wExt};
  };

  const trackStates = tracks.map(trackAt);
  const canvas = useCanvas((ctx) => {
    const dm = (m: ReturnType<typeof buildMind>, s: number, x: number, y: number, R: number) => { if (R > 0.5) drawMind(ctx, m, s, x, y, R); };
    const ts = trackStates;
    // ---- 0. B9's face network: push into the glass until it fills frame; on "because" it snaps into the row ----
    if (u < c.because + S4 + 0.05) {
      const e = smooth(lin(u, 0, c.because)), z = Math.exp(Math.log(3.4) * e);
      const cx = FACE.x + (W / 2 - FACE.x) * e, cy = FACE.y + (H / 2 - FACE.y) * e;
      const f = snap((u - c.because) / S4);
      const P = (p: number[]) => [cx + (p[0] - FACE.x) * z, cy + (p[1] - FACE.y) * z];
      const hl = HULL.map(P);
      const s0 = B8_FRAMES / FPS + 4 + u;
      ctx.save();
      if (f <= 0) { ctx.beginPath(); hl.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip(); }
      dm(face, s0, cx + (SX(0) - cx) * f, cy + (MY - cy) * f, FACE.R * z + (R0 - FACE.R * z) * f);
      ctx.restore();
      if (f <= 0) {                                                        // the glass: hairlines growing past the frame
        ctx.globalAlpha = 0.45 * (1 - e * 0.6); ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2 + e;
        ctx.beginPath(); hl.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
        const [a1, a2] = [P([1100, 206]), P([1100, 816])]; ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    // ---- 1. the sky: 4,200 copies as flickering square specks, revealed by the zoom ----
    if (zoom > 0) {
      const ep = Math.floor(u * 6);
      for (let pc = 0; pc < INKS.length; pc++) {
        ctx.fillStyle = INKS[pc];
        for (let i = 0; i < specks.length; i++) {
          const [x, y, ci, ph] = specks[i]; if (ci !== pc) continue;
          const sx = wx(x), sy = wy(y); if (sx < -12 || sx > W + 12 || sy < -12 || sy > H) continue;
          const w = 8 + ph * 4; ctx.globalAlpha = hash(i, ep) < 0.8 ? 0.95 : 0.3; ctx.fillRect(sx - w / 2, sy - w / 2, w, w);
        }
      }
      ctx.globalAlpha = 1;
    }
    // ---- 2. copies above the row: double each 0.6 s epoch from "copy", each born at its parent and snapped out ----
    const sF = sOf(FIRST);
    const copyPos = (j: number): [number, number] => {
      const gen = j < 2 ? 0 : Math.floor(Math.log2(j)), tb = c.copy + 0.6 * gen, a = snap((u - tb) / S4);
      const par: [number, number] = j < 2 ? [SX(TR), MY] : copyPos(j - 2 ** gen);
      return [par[0] + (sky[j][0] - par[0]) * a, par[1] + (sky[j][1] - par[1]) * a];
    };
    const nCopies = u < c.copy ? 0 : Math.min(sky.length, 2 ** (1 + Math.floor((u - c.copy) / 0.6)));
    const finding = (x: number, y: number, R: number, upto = FP.length) => {   // the new path, in the first mind's ink
      ctx.strokeStyle = INKS[inkOf(FIRST)]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = Math.max(1.6, R / 48); ctx.globalAlpha = 1;
      ctx.beginPath(); for (let h = 0; h < upto; h++) { const px = x + FP[h][0] * R, py = y + FP[h][1] * R; if (h) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
      const w = Math.max(3, R / 22); for (let h = 0; h < upto; h++) { const ww = h === 0 || h === FP.length - 1 ? w * 1.8 : w; ctx.fillRect(x + FP[h][0] * R - ww / 2, y + FP[h][1] * R - ww / 2, ww, ww); }
    };
    const showFind = u >= c.copy;
    for (let j = 0; j < nCopies; j++) {
      const gen = j < 2 ? 0 : Math.floor(Math.log2(j)), a = snap((u - (c.copy + 0.6 * gen)) / S4);
      const [x, y] = copyPos(j), sx = wx(x), sy = wy(y), R = 30 * k * Math.max(0.15, a);
      if (R < 13) { const w = Math.max(7, R * 0.7); ctx.fillStyle = INKS[inkOf(FIRST)]; ctx.fillRect(sx - w / 2, sy - w / 2, w, w); continue; }
      dm(cp, sF, sx, sy, R); if (showFind) finding(sx, sy, R);
    }
    // ---- 3. the row of minds (and the copy over the new desk) ----
    if (rowA > 0) {
      for (let i = -N; i <= N; i++) {
        const isCopy = i === TR; if (isCopy && copyA <= 0) continue;
        const sx = wx(SX(i)), sy = wy(MY), R = Rm * k * (isCopy ? copyA : rowA); if (sx + R < -20 || sx - R > W + 20) continue;
        const src = isCopy ? FIRST : i, s = sOf(src);
        if (R >= 70 && Math.abs(src) <= 7) dm(u >= c.think ? hi.get(src)! : lo.get(src)!, s, sx, sy, R);
        else if (R >= 26 && Math.abs(src) <= 18) dm(lo.get(src)!, s, sx, sy, R);
        else { const w = Math.max(6, R * 0.5); ctx.fillStyle = INKS[inkOf(src)]; ctx.fillRect(sx - w / 2, sy - w / 2, w, w); continue; }
        if (u >= c.every && (i === FIRST || showFind)) finding(sx, sy, R, i === FIRST && !showFind ? Math.min(FP.length, 1 + Math.floor((u - c.every) / 0.04)) : FP.length);
      }
    }
    // ---- 4. ground line, "1 h" ticks, "=" per pair (steel) ----
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2;
    const gl = smooth(lin(u, c.crowd - 0.3, c.crowd + 0.3)); if (gl > 0) { ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(W / 2 - W / 2 * gl, GY); ctx.lineTo(W / 2 + W / 2 * gl, GY); ctx.stroke(); }
    if (near > 0) {
      for (const i of [...VIS, TR]) {
        const x = wx(SX(i));
        const tk = i === TR ? copyA : snap((u - c.because - 0.15) / S4); if (tk > 0) { ctx.globalAlpha = 0.7 * near * tk; ctx.beginPath(); ctx.moveTo(x, wy(535)); ctx.lineTo(x, wy(555)); ctx.stroke(); }
        const eq = i === TR ? 0 : smooth(lin(u, c.crowd + 0.5, c.crowd + 0.9)); if (eq > 0) { ctx.globalAlpha = 0.8 * near * eq; ctx.beginPath(); ctx.moveTo(x - 13 * k, wy(580)); ctx.lineTo(x + 13 * k, wy(580)); ctx.moveTo(x - 13 * k, wy(591)); ctx.lineTo(x + 13 * k, wy(591)); ctx.stroke(); }
      }
    }
    ctx.globalAlpha = 1;
    // ---- 5. the people: seated at the desk (clipped at the desk line), papers handed on ----
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, GY); ctx.clip();
    for (let i = -N; i <= N; i++) {
      const rs = rise(i); if (rs <= 0) continue;
      const x = wx(SX(i)); if (x < -60 || x > W + 60) continue;
      const p = people.get(i)! as Person, h = PH * k * (i === TR ? 0.78 : 1), y = GY + (1 - rs) * h * 1.15;
      const o: PersonOpts = {turn: idleTurn(p, u, i) * rs, write: u > c.prof ? idleWrite(p, u + i) : 0};
      for (const st of ts) {
        if (!st) continue;
        const px = wx(st.x), py = GY - 14 * k;
        for (const a of st.arms) if (a.slot === i && a.ext > 0) { o.arm = {x: px, y: py, ext: a.ext}; o.turn = Math.sign(px - x) * a.ext * 0.8; }
        if (st.read && st.read.slot === i) o.write = Math.max(o.write ?? 0, st.read.v * 0.8);
        if (st.writing === i && st.holder === i && !o.arm) { o.arm = {x: px + 5 * k * Math.sin(u * 13), y: py + 2 * k, ext: st.wExt}; o.write = Math.max(o.write ?? 0, st.wExt); }
      }
      if (i === TR) { o.headFill = 0.6 * lin(u, c.skip, c.end); o.write = 0.45; o.turn = -0.3; }
      drawPerson(ctx, p, u + i * 0.37, x, y, h, o);
    }
    for (const st of ts) { if (!st || st.vis <= 0) continue; const x = wx(st.x); if (x < -30 || x > W + 30) continue; drawPaper(ctx, x, GY - 2 + (1 - st.vis) * 34 * k, k, st.written); }
    // speech between neighbours: three dots arcing head to head
    for (const [a, t] of [[0, 8.6], [-4, 15.9], [1, c.without + 0.4]] as [number, number][]) {
      const hy = wy(GY - PH * 0.9); drawSpeech(ctx, wx(SX(a)) + 20 * k, hy, wx(SX(a + 1)) - 20 * k, hy, u - t, k);
    }
    ctx.restore();
    // ---- 6. learning: the person's decades of training, time-lapse (an ember bar under the desk, filling with the head) ----
    if (u >= c.skip) {
      const x = wx(SX(TR)), a = smooth(lin(u, c.skip, c.skip + 0.5)) * near, bw = 330 * k, y = wy(GY + 52);
      ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.strokeRect(x - bw / 2, y, bw, 16 * k);
      drawEmber(ctx, x - bw / 2, y, bw * (0.6 * lin(u, c.skip, c.end)) / 0.6 * 0.6, 16 * k, a);
    }
    // ---- 7. the problem (screen-fixed, top-centre) and the hour arc ----
    if (u >= c.once) {
      const d = lin(u, c.once, c.once + 0.5), cs = PROB.cs, S = cs * 12;
      ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(PROB.x0 - 6, PROB.y0 - 6, S + 12, S + 12);
      const fill = (cell: number, col: string) => { const [x, y] = cellC(cell); ctx.fillStyle = col; ctx.fillRect(x - cs / 2 + 1.5, y - cs / 2 + 1.5, cs - 3, cs - 3); };
      for (const i of VIS) { const pc = cells.pers.get(i)!; if (u >= pc.t) fill(pc.cell, EMBER[3]); }
      for (const i of VIS) if (u >= c.worth + 4 * 0.08) cells.minds.get(i)!.forEach((cl) => fill(cl, INKS[inkOf(i)]));
      if (u >= TA) cells.rest.forEach((cl, j) => fill(cl, INKS[chains.length ? chains[j % chains.length].ci : 1]));
      ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.globalAlpha = 0.35;
      ctx.beginPath(); for (let g = 1; g < 12; g++) { const f = Math.min(1, d * 1.6 - g * 0.04); if (f <= 0) continue; ctx.moveTo(PROB.x0 + g * cs, PROB.y0); ctx.lineTo(PROB.x0 + g * cs, PROB.y0 + S * f); ctx.moveTo(PROB.x0, PROB.y0 + g * cs); ctx.lineTo(PROB.x0 + S * f, PROB.y0 + g * cs); } ctx.stroke();
      ctx.globalAlpha = 0.9; ctx.lineWidth = 1.6; ctx.strokeRect(PROB.x0, PROB.y0, S * Math.min(1, d * 2), S * Math.min(1, d * 2));
      const arc = lin(u, c.hour, c.hourEnd), arcA = 1 - lin(u, 14.2, 14.6);
      if (arc > 0 && arcA > 0) { ctx.globalAlpha = 0.75 * arcA; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(PCX, PCY, 112, -Math.PI / 2, -Math.PI / 2 + 6.283 * arc); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // ---- 8. "worth": each mind's bold relay snaps to the problem (0.08 s a hop) ----
    const rlA = 1 - lin(u, 14.5, 14.8);
    if (u >= c.worth && rlA > 0) {
      for (const i of VIS) {
        const cl = cells.minds.get(i)!, [tx, ty] = cellC(cl[0]), x0 = SX(i) + (hash(i, 3) - 0.5) * 30, y0 = MY - 45;
        const pts = [[x0, y0]]; for (const f of [0.3, 0.55, 0.8]) { const nx = -(ty - y0), ny = tx - x0, L = Math.hypot(nx, ny); const j = (hash(i, f * 10) - 0.5) * 90; pts.push([x0 + (tx - x0) * f + nx / L * j, y0 + (ty - y0) * f + ny / L * j]); }
        pts.push([tx, ty]);
        const shown = Math.min(4, (u - c.worth) / 0.08);
        ctx.globalAlpha = rlA; ctx.strokeStyle = INKS[inkOf(i)]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let h = 1; h <= 4; h++) { const g = Math.min(1, shown - (h - 1)); if (g <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * g, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * g); }
        ctx.stroke(); for (let h = 0; h <= Math.floor(shown); h++) ctx.fillRect(pts[h][0] - 4.5, pts[h][1] - 4.5, 9, 9);
      }
      ctx.globalAlpha = 1;
    }
    // ---- 9. "one problem": relays hop speck to speck and land together ----
    const chA = 1 - lin(u, TA + 0.7, TA + 1.3);
    if (zoom > 0 && chA > 0) {
      for (const ch of chains) {
        const n = ch.nodes.length, st = TA - n * 0.075; if (u < st) continue;
        const shown = Math.min(n, (u - st) / 0.075), pts = ch.nodes.map((s) => [wx(specks[s][0]), wy(specks[s][1])]); pts.push(cellC(ch.cell));
        ctx.globalAlpha = chA; ctx.strokeStyle = INKS[ch.ci]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let h = 1; h <= n; h++) { const g = Math.min(1, shown - (h - 1)); if (g <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * g, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * g); }
        ctx.stroke(); for (let h = 0; h <= Math.floor(shown) && h < n; h++) ctx.fillRect(pts[h][0] - 4, pts[h][1] - 4, 8, 8);
      }
      ctx.globalAlpha = 1;
    }
  }, [T]);

  // ---- labels (screen space, >= 28 px) ----
  const fin = trackStates[trackStates.length - 1];
  const fa = (a: number, b: number, d = 0.3) => smooth(lin(u, a, a + d)) * (1 - smooth(lin(u, b, b + d)));
  const roleA = smooth(lin(u, c.ord, c.ord + 0.4)) * near;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={fa(c.sup, c.once)}><Tag x={64} y={120} t="a superintelligence, counted in hours" size={32} /></g>
      {u > c.because && near > 0 && VIS.concat(u > c.dec ? [TR] : []).map((i) => <g key={'h' + i} opacity={near * (i === TR ? copyA : snap((u - c.because - 0.15) / S4))}><Tag x={SX(i) + 10} y={557} t="1 h" size={28} c={STEEL} mono /></g>)}
      {roleA > 0 && VIS.map((i, j) => <g key={'r' + i} opacity={smooth(lin(u, c.ord + j * 0.05, c.ord + j * 0.05 + 0.4)) * near}><Tag x={SX(i)} y={GY + 40} t={ROLES[((i % 4) + 4) % 4]} size={28} c={K.mist} mono anchor="middle" /></g>)}
      <g opacity={fa(c.crowd, c.once + 0.4)}><Tag x={W / 2} y={1000} t="1 figure = 1 professional · 1 mind = 1 AI copy · an hour each" size={28} c={K.mist} mono anchor="middle" /></g>
      {u > c.once && <g opacity={smooth(lin(u, c.once, c.once + 0.4))}><Tag x={1090} y={138} t="the problem" size={28} c={K.white} mono /></g>}
      <g opacity={fa(c.worth, 14.5)}><Tag x={W / 2} y={1000} t="worth per hour: not measured" size={28} c={K.mist} mono anchor="middle" /></g>
      <g opacity={fa(c.skip, c.mil) * near}><Tag x={1890} y={GY + 104} t="decades of training (time-lapse)" size={28} c={K.mist} mono anchor="end" /></g>
      <g opacity={fa(c.dec, c.copy - 0.3)}><Tag x={SX(TR)} y={MY - R1 - 14} t="a copy: no training" size={28} c={K.mist} mono anchor="middle" /></g>
      <g opacity={fa(c.copy, c.mil)}><Tag x={64} y={250} t="shared at once" size={28} c={K.white} mono /></g>
      {fin && <g opacity={fa(c.every + 0.3, c.mil) + fa(c.without + 0.3, 99)}><Tag x={960 + (fin.x - 960) * k} y={GY + (u < c.mil ? 104 : 56)} t="hand to hand" size={28} c={K.white} mono anchor="middle" /></g>}
      <g opacity={fa(c.mil + 0.6, 99)}><Tag x={W / 2} y={1000} t="thousands shown; the line says millions" size={28} c={K.mist} mono anchor="middle" /></g>
      <Tag x={64} y={1050} t="illustrative" size={28} c={K.mist} mono />
    </Svg>
  </AbsoluteFill>;
};
