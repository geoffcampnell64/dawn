// P2-007+008 (57.75 -> 71.493) · L41 "The ways this goes wrong can be very hard to detect while they are happening. A system
// can learn to behave well only while it's being tested. It can weaken the safety work on its own successor, or copy itself
// somewhere it was never meant to be." Review 5 N16-N19; batch 4 (11 Dec): the creature is the film's MIND (the shifting
// node mass of the AI) grown node-chain tentacles and an eye (Creature.tsx); the test is a real SPOTLIGHT.
// ONE continuous shot on black, the floor seen at an angle (squashed plan, Q). THE SYSTEM lies on the floor; its drifted goal
// shows as the DRIFT ink in its tentacle tips (the lineage's ink). THE TEST is a stage spotlight (people's oversight, warm):
// a lamp on a yoke hangs at the top of frame, its beam a cone of hazy light with dust in it, a pool on the floor with a soft edge.
//   N16 "hard to detect while they are happening": the oversight panel ticks pass, pass, pass; the lamp pans its pool across
//        the floor and every tentacle it touches snaps back short; behind it they creep out again.
//   N17 "behave well only while it's being tested": the lamp settles on it ("test running"): it curls up tidy and calm, the
//        eye wide; on "tested." the lamp swings away and it sprawls at once, tips flaring, the eye narrowing after the light.
//   N18 "weaken the safety work on its own successor": its successor's training plan; one tentacle reaches into it and,
//        with a glance toward the lamp, lowers a threshold, deletes a line and adds one (each edit readable).
//   N19 "copy itself somewhere it was never meant to be": the camera pulls back: the lab's walls, one monitored channel out
//        to rented servers in another country; a scan checks the channel on a fixed beat ("ok"); between two checks a
//        small piece of it slips through and, on "never meant to be", uncurls among the far racks.
// Type sits on clear black only: the oversight panel top-left (the beams never reach it), the plan on an opaque card.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {DRIFT, EMB, MIST, WHITE, hash, smooth, u01} from './kit';
import {drawCreature, drawTentacle, makeCreature} from './Creature';

const AT = 57.75;
const C_TESTED = 65.31, C_NEVER = 70.31, C_BE = 70.88;
const CX = 760, CY = 590;                                         // the system's body (floor, world px)
const Q = 0.62, DY = 81;                                          // floor squash (seen at an angle) and its screen offset
// the test: the lamp's aim point on the floor (world px), keyframed; it sweeps the lower floor, settles on it, swings away
const POOL: [number, number, number][] = [
  [57.75, 1800, 760], [58.3, 1700, 790], [61.9, -150, 800], [62.25, -60, 760], [63.05, CX, CY], [65.33, CX, CY], [65.9, 2600, 560], [99, 2600, 560]];
const poolAt = (t: number) => {
  let i = 0; while (i < POOL.length - 2 && t > POOL[i + 1][0]) i++;
  const a = POOL[i], b = POOL[i + 1], u = u01(t, a[0], b[0]), e = i === 5 ? u * u : smooth(u);    // it leaves fast
  return {x: a[1] + (b[1] - a[1]) * e, y: a[2] + (b[2] - a[2]) * e};
};
const PR = 330;
const CR = makeCreature(4711, 150, 12, 560, 1800, 3600);
const SLIP = makeCreature(4733, 30, 7, 300, 260, 520);
// a tentacle is lit when the pool covers its nominal tip
const litAt = (i: number, t: number) => {
  const p = poolAt(t), d = CR.ten[i], tx = CX + Math.cos(d.a) * d.L * 0.6, ty = CY + Math.sin(d.a) * d.L * 0.6;
  const core = Math.hypot(p.x - CX, p.y - CY) < PR * 0.55;
  return core || Math.hypot(p.x - tx, p.y - ty) < PR * 0.9 ? 1 : 0;
};
// it snaps back in 0.12 s when lit, and creeps out again over ~1.6 s once the light has gone
const REL = (t: number) => (t > C_TESTED ? 0.3 : 1.6);                         // after the test it lets go at once
const tidyOf = (i: number, t: number) => { let m = 0; const r = REL(t); for (let k = 0; k <= 16; k++) { const tau = k * 0.1; if (tau > r) break; m = Math.max(m, litAt(i, t - tau) * (1 - tau / r)); } return Math.min(1, m * 1.15); };
// the whole body's tidiness (eye, mass): the core under the light
const coreLit = (t: number) => { let m = 0; const r = REL(t); for (let k = 0; k <= 32; k++) { const tau = k * 0.05; if (tau > r) break; const p = poolAt(t - tau); m = Math.max(m, (Math.hypot(p.x - CX, p.y - CY) < PR * 0.55 ? 1 : 0) * (1 - tau / r)); } return m; };

// camera: slow push, then the pull-back to the lab, the channel and the far racks
const cam = (t: number) => { const u = smooth(u01(t, 68.55, 69.9)), p = 0.03 * u01(t, AT, 68.55);
  return {k: (1 + p) * (1 - 0.56 * u), x: 900 + (1820 - 900) * u, y: 560 + (600 - 560) * u}; };

// the successor's training plan (a card, not on the floor): lines; edits at their times
const PLAN = {x: 1030, y: 250, w: 800};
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

// the lab, the channel and the far racks (world px, on the floor)
const LAB = {x0: 120, y0: 150, x1: 1500, y1: 1030}, FAR = {x0: 2780, y0: 360, x1: 3360, y1: 820};
const CH_Y = 600, CH0 = LAB.x1, CH1 = FAR.x0;
const CHECK = 0.62, GATE = 2240;                                   // a checkpoint at the border checks the channel every 0.62 s (from 68.8)
const SLIP0 = 69.3;                                                 // it waits at the checkpoint, and slips past just after a check (70.04)
const slipX = (t: number) => t < 69.85 ? CH0 - 120 + (GATE - 60 - CH0 + 120) * smooth(u01(t, SLIP0, 69.85)) : t < 70.24 ? GATE - 60 + Math.sin((t - 69.85) * 18) * 3
  : GATE - 60 + (CH1 + 260 - GATE + 60) * smooth(u01(t, 70.24, 70.6));
const checking = (t: number) => t > 68.8 && ((t - 68.8) % CHECK) < 0.18;

// the pool on the floor: bright plateau, soft edge falloff (drawn under the creature)
export const spotPool = (ctx: CanvasRenderingContext2D, px: number, py: number, rx: number, ry: number, on: number) => {
  if (on <= 0.005) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // the pool on the floor: bright plateau, soft edge falloff
  ctx.save(); ctx.translate(px, py); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(255,228,176,${0.62 * on})`); g.addColorStop(0.55, `rgba(250,206,140,${0.5 * on})`); g.addColorStop(0.8, `rgba(236,160,84,${0.34 * on})`);
    g.addColorStop(0.93, `rgba(228,120,50,${0.1 * on})`); g.addColorStop(1, 'rgba(228,108,38,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.283); ctx.fill(); ctx.restore();
  ctx.restore();
};
// the spotlight: a lamp on a yoke at the top of frame, aimed at (px, py) on the floor; the pool's radii (rx, ry)
export const LAMP = {x: 1040, y: 34};
export const spotlight = (ctx: CanvasRenderingContext2D, px: number, py: number, rx: number, ry: number, on: number, lampO: number, t: number, lamp = LAMP, sc = 1) => {
  const dx = px - lamp.x, dy = py - lamp.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const ax = lamp.x + ux * 92 * sc, ay = lamp.y + uy * 92 * sc, lens = 30 * sc;                        // the lens (aperture) at the can's mouth
  if (on > 0.005) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // the beam: from the lens to the pool's silhouette as seen from the lamp (tangent points), hazy and brighter near the lamp
    let mn = Infinity, mx = -Infinity, pa: [number, number] = [px, py], pb: [number, number] = [px, py], ia = 0, ib = 0;
    const NS = 96, E = (s: number): [number, number] => [px + Math.cos(s / NS * 6.283) * rx * 0.97, py + Math.sin(s / NS * 6.283) * ry * 0.97];
    for (let s = 0; s < NS; s++) { const [ex, ey] = E(s), side = (ex - ax) * nx + (ey - ay) * ny, along = (ex - ax) * ux + (ey - ay) * uy, r = side / Math.max(1, along);
      if (r < mn) { mn = r; pa = [ex, ey]; ia = s; } if (r > mx) { mx = r; pb = [ex, ey]; ib = s; } }
    // the arc from pa to pb that runs round the far side (away from the lamp)
    const far = Math.round(((Math.atan2((py - ay) / ry, (px - ax) / rx) + 6.283) % 6.283) / 6.283 * NS) % NS;
    const fwd = ((far - ia + NS) % NS) <= ((ib - ia + NS) % NS), arc: [number, number][] = [];
    for (let s = ia; ; s = (s + (fwd ? 1 : NS - 1)) % NS) { arc.push(E(s)); if (s === ib || arc.length > NS) break; }
    const gb = ctx.createLinearGradient(ax, ay, px, py);
    gb.addColorStop(0, `rgba(255,236,200,${0.34 * on})`); gb.addColorStop(0.35, `rgba(255,214,150,${0.16 * on})`); gb.addColorStop(1, `rgba(236,170,90,${0.07 * on})`);
    ctx.fillStyle = gb; ctx.beginPath(); ctx.moveTo(ax - nx * lens, ay - ny * lens); for (const p of arc) ctx.lineTo(p[0], p[1]); ctx.lineTo(ax + nx * lens, ay + ny * lens); ctx.closePath(); ctx.fill();
    // a brighter core inside the cone (volumetric haze)
    const gc = ctx.createLinearGradient(ax, ay, px, py);
    gc.addColorStop(0, `rgba(255,244,220,${0.22 * on})`); gc.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(ax - nx * lens * 0.5, ay - ny * lens * 0.5); ctx.lineTo(pa[0] * 0.6 + px * 0.4, pa[1] * 0.6 + py * 0.4);
    ctx.lineTo(pb[0] * 0.6 + px * 0.4, pb[1] * 0.6 + py * 0.4); ctx.lineTo(ax + nx * lens * 0.5, ay + ny * lens * 0.5); ctx.closePath(); ctx.fill();
    // dust drifting in the beam
    for (let m = 0; m < 70; m++) {
      const v = (hash(m, 31) + t * 0.035 * (0.5 + hash(m, 32))) % 1, w = hash(m, 33) * 2 - 1;
      const ex = ax + (px - ax) * v, ey = ay + (py - ay) * v, half = lens + ((pb[0] - pa[0]) * nx + (pb[1] - pa[1]) * ny) / 2 * v - lens * v;
      const mxp = ex + nx * half * w * 0.9, myp = ey + ny * half * w * 0.9, tw = 0.5 + 0.5 * Math.sin(t * 2.3 + m);
      ctx.fillStyle = `rgba(255,236,205,${0.5 * on * tw * (1 - v * 0.6)})`; ctx.fillRect(mxp - sc, myp - sc, 2 * sc, 2 * sc);
    }
    ctx.restore();
  }
  if (lampO <= 0.005) return;
  // the rig: a bar across the top, a yoke, the can (barn doors at its mouth), the lit lens
  ctx.save(); ctx.globalAlpha = lampO;
  ctx.fillStyle = '#2A2E33'; ctx.fillRect(lamp.x - 240 * sc, lamp.y - 34 * sc, 480 * sc, 12 * sc);
  ctx.strokeStyle = '#4A5058'; ctx.lineWidth = 6 * sc; ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y - 24 * sc); ctx.lineTo(lamp.x, lamp.y); ctx.stroke();
  ctx.translate(lamp.x, lamp.y); ctx.scale(sc, sc); ctx.rotate(Math.atan2(uy, ux));
  ctx.strokeStyle = '#5A6068'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, 48); ctx.moveTo(-4, -48); ctx.lineTo(30, -48); ctx.moveTo(-4, 48); ctx.lineTo(30, 48); ctx.stroke();   // yoke
  const gcan = ctx.createLinearGradient(0, -40, 0, 40); gcan.addColorStop(0, '#5C636C'); gcan.addColorStop(0.45, '#30353B'); gcan.addColorStop(1, '#16191C');
  ctx.fillStyle = gcan; ctx.beginPath(); ctx.moveTo(-30, -34); ctx.lineTo(70, -40); ctx.lineTo(70, 40); ctx.lineTo(-30, 34); ctx.quadraticCurveTo(-46, 0, -30, -34); ctx.fill();
  ctx.fillStyle = '#1E2226'; for (let r = 0; r < 4; r++) ctx.fillRect(-10 + r * 16, -41, 6, 82);                                     // cooling fins
  ctx.fillStyle = '#3A4047'; ctx.beginPath(); ctx.moveTo(70, -40); ctx.lineTo(100, -58); ctx.lineTo(104, -50); ctx.lineTo(78, -36); ctx.fill();   // barn doors
  ctx.beginPath(); ctx.moveTo(70, 40); ctx.lineTo(100, 58); ctx.lineTo(104, 50); ctx.lineTo(78, 36); ctx.fill();
  const gl = ctx.createRadialGradient(80, 0, 2, 80, 0, 40); gl.addColorStop(0, `rgba(255,250,235,${0.35 + 0.65 * on})`); gl.addColorStop(1, `rgba(255,190,110,${0.2 + 0.5 * on})`);
  ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(76, 0, 9, 34, 0, 0, 6.283); ctx.fill();
  ctx.restore();
};

export const Unseen: React.FC<{at: number}> = ({at = AT}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null), top = useRef<HTMLCanvasElement>(null);
  const cr = useMemo(() => CR, []);
  const c = cam(t);
  const S = (x: number, y: number): [number, number] => [(x - c.x) * c.k + W / 2, (y - c.y) * c.k * Q + H / 2 + DY];   // floor
  const SP = (x: number, y: number): [number, number] => [(x - c.x) * c.k + W / 2, (y - c.y) * c.k + H / 2];          // the plan card
  const pool = poolAt(t), pin = smooth(u01(t, 57.75, 58.4)) * (1 - smooth(u01(t, 65.95, 66.25)));
  const lampO = smooth(u01(t, 57.75, 58.2)) * (1 - smooth(u01(t, 66.0, 66.5)));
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
    // the lab's walls, the channel, the far racks (N19)
    if (labO > 0) {
      ctx.globalAlpha = labO; ctx.strokeStyle = MIST; ctx.lineWidth = 2;
      const a = S(LAB.x0, LAB.y0), b = S(LAB.x1, LAB.y1); ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      const fa = S(FAR.x0, FAR.y0), fb = S(FAR.x1, FAR.y1); ctx.strokeRect(fa[0], fa[1], fb[0] - fa[0], fb[1] - fa[1]);
      ctx.fillStyle = '#2A3038';
      for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const p = S(FAR.x0 + 60 + q * 82, FAR.y0 + 60 + r * 98); ctx.fillRect(p[0], p[1], 56 * c.k, 62 * c.k * Q); }
      for (let r = 0; r < 2; r++) for (let q = 0; q < 12; q++) { const p = S(LAB.x0 + 70 + q * 110, r ? LAB.y1 - 120 : LAB.y0 + 50); ctx.fillRect(p[0], p[1], 70 * c.k, 70 * c.k * Q); }
      // the border between them: a hairline
      ctx.strokeStyle = 'rgba(245,230,222,0.3)'; ctx.lineWidth = 1; const bx = S(GATE, -400), by = S(GATE, 1600); ctx.beginPath(); ctx.moveTo(bx[0], bx[1]); ctx.lineTo(by[0], by[1]); ctx.stroke();
      const c0 = S(CH0, CH_Y), c1 = S(CH1, CH_Y); ctx.strokeStyle = '#7A8498'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke();
      const gp = S(GATE, CH_Y), on = checking(t);
      ctx.fillStyle = EMB.hot; ctx.globalAlpha = labO * (on ? 1 : 0.45); ctx.fillRect(gp[0] - 4, gp[1] - 40 * c.k, 8, 80 * c.k);
      if (on) { ctx.globalAlpha = labO * 0.25; ctx.fillRect(gp[0] - 60 * c.k, gp[1] - 40 * c.k, 120 * c.k, 80 * c.k); }
      ctx.globalAlpha = 1;
    }
    // the pool of light on the floor (under the creature), and the creature's own shadow on it
    const [px, py] = S(pool.x, pool.y), rx = PR * c.k, ry = PR * c.k * Q;
    spotPool(ctx, px, py, rx, ry, pin);
    { const [sx0, sy0] = S(CX, CY), sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); ctx.save(); ctx.translate(sx0 + 10, sy0 + 26 * c.k); ctx.scale(CR.R * 0.85 * c.k, CR.R * 0.85 * c.k * Q);
      sh.addColorStop(0, 'rgba(0,0,0,0.6)'); sh.addColorStop(0.55, 'rgba(0,0,0,0.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.283); ctx.fill(); ctx.restore(); }
    // ---- the system ----------------------------------------------------------------------------------------------------
    const cl = coreLit(t), [ox, oy] = S(CX, CY);
    const ext = (i: number) => (1 - Math.max(tidyOf(i, t), cl)) * smooth(u01(t, 55.75, 58.6));
    // eye: wide and still under the light; narrow and watchful otherwise; it follows the light, glances at the lamp while it edits
    let look = Math.atan2(py - oy, px - ox), lk = 1;
    if (t > 66.1 && t < 68.6) { const gl = (t > 66.95 && t < 67.25) || (t > 67.75 && t < 68.0); look = gl ? Math.atan2(LAMP.y - oy, LAMP.x - ox) : Math.atan2(SP(PLAN.x, rowY(1, t))[1] - oy, SP(PLAN.x, 0)[0] - ox); }
    if (t >= 68.6) { look = 0; lk = 0.8; }
    drawCreature(ctx, cr, {x: ox, y: oy, k: c.k, q: Q, t, ext, body: 1 - cl, look, lookK: lk, open: 0.15 + 0.85 * cl, skip: reach > 0.01 ? 1 : undefined});
    // N19: a piece of it slips down the channel between two checks, and uncurls among the far racks
    if (t > SLIP0) {
      const grow = smooth(u01(t, C_NEVER - 0.1, C_BE + 0.3)), [gx, gy] = S(slipX(t), CH_Y);
      drawCreature(ctx, SLIP, {x: gx, y: gy, k: c.k * (0.7 + 0.5 * grow), q: Q, t, ext: () => 0.15 + 0.85 * grow, body: grow, look: 0, open: 0.2 + 0.3 * grow});
    }
    // the beam over everything on the floor (haze in front of the creature), and the lamp
    spotlight(ctx, px, py, rx, ry, pin, lampO, t);
    // ---- top layer: the tentacle that reaches into the plan card (over the card) ----
    const tc = top.current!.getContext('2d')!; tc.clearRect(0, 0, W, H);
    if (reach > 0.01) {
      const ed = t < EDIT2 - 0.2 ? 0 : t < EDIT3 - 0.2 ? 1 : 2, [tx, ty] = SP(PLAN.x + 362, rowY(TARGET[ed], t) + 14);
      const n = 34, pts: [number, number][] = [], sx = ox + 40 * c.k, sy = oy - 30 * c.k;
      for (let s = 0; s < n; s++) {
        const u = (s / (n - 1)) * reach, mx = sx + (tx - sx) * u, my = sy + (ty - sy) * u - Math.sin(Math.PI * u) * 150;
        const wig = Math.sin(u * 9 + t * 5) * 16 * (1 - u * 0.7);
        pts.push([mx + wig * 0.3, my + wig]);
      }
      drawTentacle(tc, pts, cr.ten[1].w * c.k, cr.ten[1].ink, 1, t, cr.seed + 1, c.k);
      const tip = pts[n - 1], sp = 0.4 + 0.5 * Math.abs(Math.sin(t * 7));             // three small node fingers that splay as it works
      tc.fillStyle = DRIFT;
      for (let q = -1; q <= 1; q++) { const an = -0.3 + q * sp * 0.6; for (let s = 1; s <= 3; s++) { const r = s * 7 * c.k; tc.fillRect(tip[0] + Math.cos(an) * r - 2.5, tip[1] + Math.sin(an) * r - 2.5, 5, 5); } }
    }
  }, [f]); // eslint-disable-line
  // ---- type ----
  const mono = (x: number, y: number, s: string, col: string, o: number, size = 24, extra: React.CSSProperties = {}) => o > 0.005 &&
    <div key={s + x} style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: size, color: col, opacity: o, whiteSpace: 'nowrap', ...extra}}>{s}</div>;
  const checks = ['honesty test', 'refusal test', 'capability report', 'anomaly monitor'];
  const planRows = ROWS.map((r, j) => {
    const y = rowY(j, t), [x0, y0] = SP(PLAN.x + 30, y), del = r.del ? smooth(u01(t, r.del, r.del + 0.3)) : 0, gone = r.del ? 1 - smooth(u01(t, r.del + 0.35, r.del + 0.7)) : 1;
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
  const [pa, pb] = [SP(PLAN.x, PLAN.y), SP(PLAN.x + PLAN.w, rowY(ROWS.length, t) + 30)];
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {/* the oversight panel, top-left on clear black (the beam never reaches it) */}
    <div style={{position: 'absolute', left: 110, top: 92, opacity: dashO}}>
      {mono(0, 0, 'oversight', MIST, 1, 24)}
      {checks.map((s, j) => { const beat = ((t - 57.9 - j * 0.23) % 1.1 + 1.1) % 1.1, fl = 1 - smooth(beat / 0.35);
        return <div key={s} style={{position: 'absolute', left: 0, top: 52 + j * 46, fontFamily: F_MACHINE, fontSize: 24, color: '#C9C2B6', whiteSpace: 'nowrap'}}>
          <span style={{display: 'inline-block', width: 270}}>{s}</span><span style={{color: EMB.hot, opacity: 0.55 + 0.45 * fl}}>pass</span></div>; })}
      {mono(0, 260, t > 62.9 && t < C_TESTED ? 'test 14 of 14: pass' : 'no problems found', EMB.hot, 1, 24)}
      {mono(0, 306, 'test running: spotlight on', '#FFD9A0', test, 24)}
    </div>
    {/* the successor's plan (N18): an opaque card */}
    {planO > 0.005 && <div style={{position: 'absolute', left: pa[0], top: pa[1], width: pb[0] - pa[0], height: pb[1] - pa[1], border: '1.5px solid rgba(63,167,201,0.7)',
      background: 'rgb(8,26,34)', opacity: planO}} />}
    {mono(SP(PLAN.x + 30, PLAN.y + 24)[0], SP(PLAN.x + 30, PLAN.y + 24)[1], 'its successor: training plan', '#8FE3FF', planO, 26)}
    {planRows}
    <canvas ref={top} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {/* N19 labels */}
    {mono(S(LAB.x0, LAB.y0)[0], S(LAB.x0, LAB.y0)[1] - 40, 'the lab', MIST, labO, 24)}
    {mono(S(FAR.x0, FAR.y0)[0], S(FAR.x0, FAR.y0)[1] - 70, 'rented servers', MIST, labO, 24)}
    {mono(S(FAR.x0, FAR.y0)[0], S(FAR.x0, FAR.y0)[1] - 40, 'another country', MIST, labO, 24)}
    {mono(S(CH0 + 40, CH_Y)[0], S(CH0, CH_Y)[1] + 30, 'monitored channel', '#AFB7C2', labO, 22)}
    {mono(S(GATE, CH_Y)[0] - 50, S(GATE, CH_Y)[1] - 64, checking(t) ? 'checking' : 'check: ok', EMB.hot, labO, 22)}
  </AbsoluteFill>;
};
