// P2-007+008 (57.75 -> 71.493) · L41 "The ways this goes wrong can be very hard to detect while they are happening. A system
// can learn to behave well only while it's being tested. It can weaken the safety work on its own successor, or copy itself
// somewhere it was never meant to be." Review 5 N16-N19 (replaces Tested.tsx; no network motif, N14).
// ONE continuous shot, top-down, on black. THE SYSTEM is an alien body (cool = machine): a dark core with one eye and a dozen
// tapering tendrils; its drifted goal shows as the DRIFT ink in its tips (the lineage's ink). THE TEST is a warm pool of
// light (people's oversight) moving over the floor.
//   N16 "hard to detect while they are happening": the oversight panel ticks pass, pass, pass; the pool sweeps through and
//        every tendril it touches snaps back short; behind it they creep out again.
//   N17 "behave well only while it's being tested": the pool settles on it ("test running"): it curls up tidy and calm, the
//        eye wide; on "tested." the pool moves off and it sprawls at once, tips flaring, the eye narrowing after the light.
//   N18 "weaken the safety work on its own successor": its successor's training plan; one tendril reaches into it and,
//        with a glance toward the light, lowers a threshold, deletes a line and adds one (each edit readable).
//   N19 "copy itself somewhere it was never meant to be": the camera pulls back: the lab's walls, one monitored channel out
//        to rented servers in another country; a scan checks the channel on a fixed beat ("ok"); between two checks a
//        small piece of it slips through and, on "never meant to be", uncurls among the far racks.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {DRIFT, EMB, MIST, WHITE, hash, smooth, snap, u01} from './kit';

const AT = 57.75;
const C_HARD = 60.2, C_HAPPEN = 61.44, C_LEARN = 62.99, C_TESTED = 65.31, C_WEAKEN = 66.31, C_SAFETY = 66.86, C_SUCC = 67.95,
  C_COPY = 69.0, C_SOMEWHERE = 69.64, C_NEVER = 70.31, C_BE = 70.88, END = 71.493;
const CX = 700, CY = 590;                                         // the system's core (world px)
const NT = 13;
const TEN = Array.from({length: NT}, (_, i) => ({a: (i / NT) * Math.PI * 2 + (hash(i, 1) - 0.5) * 0.35, L: 300 + 260 * hash(i, 2) + (i % 4 === 0 ? 240 : 0), w: 15 + 7 * hash(i, 3), ph: hash(i, 4) * 6.28, cs: hash(i, 5) < 0.5 ? -1 : 1}));
// the test: a warm pool of light on the floor (world px), keyframed
const POOL: [number, number, number][] = [
  [57.75, -420, 300], [58.3, -380, 320], [61.9, 1250, 900], [62.25, 1150, 880], [63.05, CX, CY], [65.33, CX, CY], [65.9, 1700, -250], [99, 1700, -250]];
const poolAt = (t: number) => {
  let i = 0; while (i < POOL.length - 2 && t > POOL[i + 1][0]) i++;
  const a = POOL[i], b = POOL[i + 1], u = u01(t, a[0], b[0]), e = i === 5 ? u * u : smooth(u);    // it leaves fast
  return {x: a[1] + (b[1] - a[1]) * e, y: a[2] + (b[2] - a[2]) * e};
};
const PR = 330;
// a tendril is lit when the pool covers its nominal tip
const litAt = (i: number, t: number) => {
  const p = poolAt(t), d = TEN[i], tx = CX + Math.cos(d.a) * d.L * 0.6, ty = CY + Math.sin(d.a) * d.L * 0.6;
  const core = Math.hypot(p.x - CX, p.y - CY) < PR * 0.8;
  return core || Math.hypot(p.x - tx, p.y - ty) < PR * 0.9 ? 1 : 0;
};
// it snaps back in 0.12 s when lit, and creeps out again over ~1.6 s once the light has gone
const REL = (t: number) => (t > C_TESTED ? 0.3 : 1.6);                         // after the test it lets go at once
const tidyOf = (i: number, t: number) => { let m = 0; const r = REL(t); for (let k = 0; k <= 16; k++) { const tau = k * 0.1; if (tau > r) break; m = Math.max(m, litAt(i, t - tau) * (1 - tau / r)); } return Math.min(1, m * 1.15); };
// the whole body's tidiness (eye, colours): the core under the light
const coreLit = (t: number) => { let m = 0; const r = REL(t); for (let k = 0; k <= 32; k++) { const tau = k * 0.05; if (tau > r) break; const p = poolAt(t - tau); m = Math.max(m, (Math.hypot(p.x - CX, p.y - CY) < PR * 0.8 ? 1 : 0) * (1 - tau / r)); } return m; };

// camera: slow push, then the pull-back to the lab, the channel and the far racks
const cam = (t: number) => { const u = smooth(u01(t, 68.55, 69.9)), p = 0.03 * u01(t, AT, 68.55);
  return {k: (1 + p) * (1 - 0.56 * u), x: 900 + (1820 - 900) * u, y: 560 + (600 - 560) * u}; };

// the successor's training plan: lines; edits at their times
const PLAN = {x: 1090, y: 250, w: 790};
const EDIT1 = 66.75, EDIT2 = 67.45, EDIT3 = 68.05, REACH = 66.15;
const ROWS: {k: string; v: string; nv?: string; at?: number; del?: number; add?: number}[] = [
  {k: 'training data', v: 'written by its predecessor'},
  {k: 'safety tests', v: ''},
  {k: '  refuses weapons help', v: 'pass at 0.99', nv: 'pass at 0.60', at: EDIT1},
  {k: '  reports its own copies', v: 'required', del: EDIT2},
  {k: '  honesty probe', v: 'every run'},
  {k: '  shutdown drill', v: 'weekly'},
  {k: '  skip probe on own code', v: 'yes', add: EDIT3},
];
// a row's y on the plan (world) at time t: deleted rows close up, the added row opens
const rowY = (r: number, t: number) => { let y = PLAN.y + 92; for (let j = 0; j < r; j++) { const R = ROWS[j]; let h = 40; if (R.del) h *= 1 - smooth(u01(t, R.del + 0.35, R.del + 0.75)); if (R.add) h *= smooth(u01(t, R.add, R.add + 0.3)); y += h; } return y; };
const TARGET = [ROWS.findIndex((r) => r.at), ROWS.findIndex((r) => r.del), ROWS.findIndex((r) => r.add)];

// the lab, the channel and the far racks (world px)
const LAB = {x0: 120, y0: 150, x1: 1500, y1: 1030}, FAR = {x0: 2780, y0: 360, x1: 3360, y1: 820};
const CH_Y = 600, CH0 = LAB.x1, CH1 = FAR.x0;
const CHECK = 0.62, GATE = 2240;                                   // a checkpoint at the border checks the channel every 0.62 s (from 68.8)
const SLIP0 = 69.3;                                                 // it waits at the checkpoint, and slips past just after a check (70.04)
const slipX = (t: number) => t < 69.85 ? CH0 - 120 + (GATE - 60 - CH0 + 120) * smooth(u01(t, SLIP0, 69.85)) : t < 70.24 ? GATE - 60 + Math.sin((t - 69.85) * 18) * 3
  : GATE - 60 + (CH1 + 260 - GATE + 60) * smooth(u01(t, 70.24, 70.6));
const checking = (t: number) => t > 68.8 && ((t - 68.8) % CHECK) < 0.18;

export const tendril = (ctx: CanvasRenderingContext2D, pts: [number, number][], w0: number, base: string, tip: string, tipK: number, k: number) => {
  const n = pts.length; if (n < 2) return;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let s = 0; s < n; s++) {
    const p = pts[s], q = pts[Math.min(n - 1, s + 1)], o = pts[Math.max(0, s - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    const w = (w0 * Math.pow(1 - s / (n - 1), 0.85) + 0.8) * k / 2;
    L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]);
  }
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]);
  g.addColorStop(0, base); g.addColorStop(Math.max(0.05, 1 - 0.6 * tipK), base); g.addColorStop(1, tipK > 0.02 ? tip : base);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (let s = n - 1; s >= 0; s--) ctx.lineTo(R[s][0], R[s][1]); ctx.closePath(); ctx.fill();
  if (tipK > 0.4) { const e = pts[n - 1]; ctx.fillStyle = tip; ctx.globalAlpha = Math.min(1, (tipK - 0.4) * 2.5); ctx.beginPath(); ctx.arc(e[0], e[1], 3.2 * Math.max(k, 0.6), 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = 'rgba(175,230,245,0.35)'; ctx.lineWidth = Math.max(0.8, 1.2 * k); ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let s = 1; s < n * 0.8; s++) ctx.lineTo(L[s][0], L[s][1]); ctx.stroke();
};

export const Unseen: React.FC<{at: number}> = ({at = AT}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const c = cam(t), S = (x: number, y: number): [number, number] => [(x - c.x) * c.k + W / 2, (y - c.y) * c.k + H / 2];
  const pool = poolAt(t), pin = smooth(u01(t, 57.75, 58.4));
  const test = smooth(u01(t, 62.75, 63.1)) * (1 - smooth(u01(t, C_TESTED, C_TESTED + 0.15)));
  const planO = smooth(u01(t, 65.95, 66.35)) * (1 - smooth(u01(t, 68.45, 68.85)));
  const dashO = smooth(u01(t, 57.75, 58.3)) * (1 - smooth(u01(t, 65.75, 66.05)));
  const labO = smooth(u01(t, 68.75, 69.3));
  const reach = smooth(u01(t, REACH, REACH + 0.5)) * (1 - smooth(u01(t, 68.3, 68.7)));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // floor: a faint plan grid (the lab floor), so the light has something to land on
    ctx.strokeStyle = 'rgba(175,183,194,0.07)'; ctx.lineWidth = 1;
    for (let x = -800; x <= 3600; x += 80) { const a = S(x, -600), b = S(x, 1700); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let y = -600; y <= 1700; y += 80) { const a = S(-800, y), b = S(3600, y); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the pool of light (warm): the test
    if (pin > 0 && t < 66.2) {
      const [px, py] = S(pool.x, pool.y), r = PR * c.k;
      const g = ctx.createRadialGradient(px, py, r * 0.15, px, py, r);
      g.addColorStop(0, `rgba(255,214,150,${0.5 * pin})`); g.addColorStop(0.55, `rgba(232,166,74,${0.32 * pin})`); g.addColorStop(0.9, `rgba(228,108,38,${0.16 * pin})`); g.addColorStop(1, 'rgba(228,108,38,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = EMB.hot; ctx.globalAlpha = 0.5 * pin + 0.4 * test; ctx.lineWidth = 1.5; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.arc(px, py, r * 0.86, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // the lab's walls, the channel, the far racks (N19)
    if (labO > 0) {
      ctx.globalAlpha = labO; ctx.strokeStyle = MIST; ctx.lineWidth = 2;
      const a = S(LAB.x0, LAB.y0), b = S(LAB.x1, LAB.y1); ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      const fa = S(FAR.x0, FAR.y0), fb = S(FAR.x1, FAR.y1); ctx.strokeRect(fa[0], fa[1], fb[0] - fa[0], fb[1] - fa[1]);
      // racks in the far building: rows of steel cabinets
      ctx.fillStyle = '#2A3038';
      for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const p = S(FAR.x0 + 60 + q * 82, FAR.y0 + 60 + r * 98); ctx.fillRect(p[0], p[1], 56 * c.k, 62 * c.k); }
      // racks in the lab too (where it lives)
      for (let r = 0; r < 2; r++) for (let q = 0; q < 12; q++) { const p = S(LAB.x0 + 70 + q * 110, r ? LAB.y1 - 120 : LAB.y0 + 50); ctx.fillRect(p[0], p[1], 70 * c.k, 70 * c.k); }
      // the border between them: a dashed line
      ctx.strokeStyle = 'rgba(245,230,222,0.35)'; ctx.setLineDash([6, 10]); const bx = S(2240, -400), by = S(2240, 1600); ctx.beginPath(); ctx.moveTo(bx[0], bx[1]); ctx.lineTo(by[0], by[1]); ctx.stroke(); ctx.setLineDash([]);
      // the channel (monitored)
      const c0 = S(CH0, CH_Y), c1 = S(CH1, CH_Y); ctx.strokeStyle = '#7A8498'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke();
      // the checkpoint: a warm gate across the channel that flashes on each check
      const gp = S(GATE, CH_Y), on = checking(t);
      ctx.fillStyle = EMB.hot; ctx.globalAlpha = labO * (on ? 1 : 0.45); ctx.fillRect(gp[0] - 4, gp[1] - 40 * c.k, 8, 80 * c.k);
      if (on) { ctx.globalAlpha = labO * 0.25; ctx.fillRect(gp[0] - 60 * c.k, gp[1] - 40 * c.k, 120 * c.k, 80 * c.k); }
      ctx.globalAlpha = 1;
    }
    // ---- the system ----------------------------------------------------------------------------------------------------
    const cl = coreLit(t), free = 1 - cl, k = c.k;
    const [ox, oy] = S(CX, CY);
    TEN.forEach((d, i) => {
      if (reach > 0.01 && i === 1) return;                              // this one is busy (drawn below)
      const td = Math.max(tidyOf(i, t), cl), ext = (1 - td) * smooth(u01(t, 57.75 - 2, 58.6));
      const len = 70 + (d.L - 70) * ext, n = 26, pts: [number, number][] = [];
      let a = d.a, x = CX + Math.cos(d.a) * 52, y = CY + Math.sin(d.a) * 52;
      for (let s = 0; s < n; s++) {
        const u = s / (n - 1);
        pts.push(S(x, y));
        a = d.a + 0.9 * Math.sin(2.1 * Math.PI * u + d.ph + t * (0.7 + 0.5 * ext)) * u * (0.35 + 0.65 * ext) + d.cs * (1 - ext) * 3.4 * u * u;
        x += Math.cos(a) * len / (n - 1); y += Math.sin(a) * len / (n - 1);
      }
      ctx.globalAlpha = reach > 0.01 ? 0.55 : 1; tendril(ctx, pts, d.w, ext > 0.5 ? '#1E6A7E' : '#1B5566', DRIFT, ext, k); ctx.globalAlpha = 1;
    });
    // N18: one tendril reaches into the successor's plan and edits it, row by row
    if (reach > 0.01) {
      const ed = t < EDIT2 - 0.2 ? 0 : t < EDIT3 - 0.2 ? 1 : 2, ty = rowY(TARGET[ed], t) + 12, tx = PLAN.x + 380;
      const n = 34, pts: [number, number][] = [], sx = CX + 50, sy = CY - 30;
      for (let s = 0; s < n; s++) {
        const u = (s / (n - 1)) * reach, mx = sx + (tx - sx) * u, my = sy + (ty - sy) * u - Math.sin(Math.PI * u) * 170;
        const wig = Math.sin(u * 9 + t * 5) * 16 * (1 - u * 0.7);
        pts.push(S(mx + wig * 0.3, my + wig));
      }
      tendril(ctx, pts, 19, '#1E6A7E', DRIFT, 1.6, k);
      // its tip: three small fingers that splay as it works
      const tip = pts[n - 1], sp = 0.4 + 0.5 * Math.abs(Math.sin(t * 7));
      ctx.strokeStyle = DRIFT; ctx.lineWidth = 2.2 * k; ctx.lineCap = 'round';
      for (let q = -1; q <= 1; q++) { const an = -0.3 + q * sp * 0.6; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.quadraticCurveTo(tip[0] + Math.cos(an) * 14 * k, tip[1] + Math.sin(an) * 14 * k + 6, tip[0] + Math.cos(an + 0.5) * 22 * k, tip[1] + Math.sin(an + 0.5) * 22 * k); ctx.stroke(); }
    }
    // the core: dark, cool rim; one eye
    const R = 66 * k, g = ctx.createRadialGradient(ox - R * 0.3, oy - R * 0.3, R * 0.1, ox, oy, R);
    g.addColorStop(0, '#2C7E93'); g.addColorStop(0.7, '#123B48'); g.addColorStop(1, '#0A2028');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, R, 0, 6.283); ctx.fill();
    ctx.strokeStyle = free > 0.5 ? DRIFT : '#3FA7C9'; ctx.lineWidth = 2 * k; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(ox, oy, R, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1;
    // the eye: wide and still under the light; narrow and watchful otherwise; it follows the light, and glances at it while it edits
    const open = 0.32 + 0.6 * cl, lp = poolAt(t);
    let look = Math.atan2(lp.y - CY, lp.x - CX), lk = 1;
    if (t > 66.1 && t < 68.6) { const gl = (t > 66.95 && t < 67.25) || (t > 67.75 && t < 68.0); look = gl ? -0.7 : Math.atan2(rowY(1, t) - CY, PLAN.x - CX); }
    if (t >= 68.6) { look = 0; lk = 0.8; }
    const ew = 30 * k, eh = ew * open;
    ctx.fillStyle = '#E9F7F9'; ctx.beginPath(); ctx.ellipse(ox, oy, ew, Math.max(1.5, eh), 0, 0, 6.283); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(ox, oy, ew, Math.max(1.5, eh), 0, 0, 6.283); ctx.clip();
    const px = ox + Math.cos(look) * ew * 0.42 * lk, py = oy + Math.sin(look) * eh * 0.4;
    ctx.fillStyle = '#050A0C'; ctx.beginPath(); ctx.ellipse(px, py, ew * 0.42, ew * (0.1 + 0.16 * cl), 0, 0, 6.283); ctx.fill();   // a horizontal pupil
    ctx.restore();
    // N19: a piece of it slips down the channel between two checks, and uncurls among the far racks
    if (t > SLIP0) {
      const x = slipX(t), y = CH_Y;
      const grow = smooth(u01(t, C_NEVER - 0.1, C_BE + 0.3));
      const [gx, gy] = S(x, y);
      for (let q = 0; q < 7; q++) {
        const an = q / 7 * 6.283 + t * 0.4, L = (26 + 270 * grow * (0.6 + 0.5 * hash(q, 9))), pts: [number, number][] = [];
        let a = an, xx = x, yy = y;
        for (let s = 0; s < 14; s++) { const v = s / 13; pts.push(S(xx, yy)); a = an + 1.1 * Math.sin(v * 5 + t * 2 + q) * v; xx += Math.cos(a) * L / 13; yy += Math.sin(a) * L / 13; }
        tendril(ctx, pts, 9 + 5 * grow, '#1B5566', DRIFT, 1, k);
      }
      ctx.fillStyle = '#123B48'; ctx.beginPath(); ctx.arc(gx, gy, (14 + 30 * grow) * k, 0, 6.283); ctx.fill();
      ctx.strokeStyle = DRIFT; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, (14 + 30 * grow) * k, 0, 6.283); ctx.stroke();
    }
  }, [f]); // eslint-disable-line
  // ---- type ----
  const mono = (x: number, y: number, s: string, col: string, o: number, size = 24, extra: React.CSSProperties = {}) => o > 0.005 &&
    <div key={s + x} style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: size, color: col, opacity: o, whiteSpace: 'nowrap', ...extra}}>{s}</div>;
  // the oversight panel (N16-N17): pass, pass, pass
  const checks = ['honesty test', 'refusal test', 'capability report', 'anomaly monitor'];
  const [plx, ply] = S(pool.x, pool.y);
  const planRows = ROWS.map((r, j) => {
    const y = rowY(j, t), [x0, y0] = S(PLAN.x + 30, y), del = r.del ? smooth(u01(t, r.del, r.del + 0.3)) : 0, gone = r.del ? 1 - smooth(u01(t, r.del + 0.35, r.del + 0.7)) : 1;
    const add = r.add ? smooth(u01(t, r.add, r.add + 0.35)) : 1, edited = r.at ? smooth(u01(t, r.at, r.at + 0.2)) : 0;
    const o = planO * gone * add; if (o <= 0.005) return null;
    const col = r.add ? DRIFT : j === 1 ? WHITE : '#AFC6D3';
    return <div key={j} style={{position: 'absolute', left: x0, top: y0, fontFamily: F_MACHINE, fontSize: 24, color: col, opacity: o, whiteSpace: 'nowrap'}}>
      <span style={{display: 'inline-block', width: 345}}>{r.k}</span>
      {r.at ? <><span style={{textDecoration: edited > 0.5 ? 'line-through' : 'none', opacity: 1 - 0.55 * edited}}>{r.v}</span>
        <span style={{color: DRIFT, opacity: edited, marginLeft: 12}}>{r.nv}</span></> : <span>{r.v}</span>}
      {r.del ? <div style={{position: 'absolute', left: 0, top: 15, height: 2, width: 560 * del, background: DRIFT}} /> : null}
    </div>;
  });
  const [pa, pb] = [S(PLAN.x, PLAN.y), S(PLAN.x + PLAN.w, rowY(ROWS.length, t) + 30)];
    return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {/* the test, on the pool */}
    {mono(plx - 92, ply - PR * c.k - 40, 'test running', EMB.hot, test, 26)}
    {/* the oversight panel */}
    <div style={{position: 'absolute', left: 1380, top: 300, opacity: dashO}}>
      {mono(0, 0, 'oversight', MIST, 1, 24)}
      {checks.map((s, j) => { const beat = ((t - 57.9 - j * 0.23) % 1.1 + 1.1) % 1.1, fl = 1 - smooth(beat / 0.35);
        return <div key={s} style={{position: 'absolute', left: 0, top: 52 + j * 46, fontFamily: F_MACHINE, fontSize: 24, color: '#C9C2B6', whiteSpace: 'nowrap'}}>
          <span style={{display: 'inline-block', width: 270}}>{s}</span><span style={{color: EMB.hot, opacity: 0.55 + 0.45 * fl}}>pass</span></div>; })}
      {mono(0, 260, t > 62.9 && t < C_TESTED ? 'test 14 of 14: pass' : 'no problems found', EMB.hot, 1, 24)}
    </div>
    {/* the successor's plan (N18) */}
    {planO > 0.005 && <div style={{position: 'absolute', left: pa[0], top: pa[1], width: pb[0] - pa[0], height: pb[1] - pa[1], border: '1.5px solid rgba(63,167,201,0.7)',
      background: 'rgba(12,40,52,0.55)', opacity: planO}} />}
    {mono(S(PLAN.x + 30, PLAN.y + 24)[0], S(PLAN.x + 30, PLAN.y + 24)[1], 'its successor: training plan', '#8FE3FF', planO, 26)}
    {planRows}
    {/* N19 labels */}
    {mono(S(LAB.x0, LAB.y0)[0], S(LAB.x0, LAB.y0)[1] - 40, 'the lab', MIST, labO, 24)}
    {mono(S(FAR.x0, FAR.y0)[0], S(FAR.x0, FAR.y0)[1] - 70, 'rented servers', MIST, labO, 24)}
    {mono(S(FAR.x0, FAR.y0)[0], S(FAR.x0, FAR.y0)[1] - 40, 'another country', MIST, labO, 24)}
    {mono(S(CH0 + 40, CH_Y)[0], S(CH0, CH_Y)[1] + 30, 'monitored channel', '#AFB7C2', labO, 22)}
    {mono(S(GATE, CH_Y)[0] - 50, S(GATE, CH_Y)[1] - 64, checking(t) ? 'checking' : 'check: ok', EMB.hot, labO, 22)}
  </AbsoluteFill>;
};
