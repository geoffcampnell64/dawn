// KUKA KR 10 R1420 kinematics and a per-robot work planner for the arm line (ArmLine.tsx). Geoff (11 Dec, on robots_A2): "I want all
// the robots to be moving ... independently, rather than all in some synchronized movement or in some slightly offset pattern."
// Every arm gets its own station and its own task stream from a seed (its index): pick-and-place from the belt to a side fixture,
// machine tending (reach into a machine, take the part, set it on the belt), inspection (hold over a part while the wrist scans),
// process passes (a slow straight tool path, e.g. sealing) and idle waits at home. Point-to-point moves interpolate the joints with a
// minimum-jerk profile timed by the joint that has furthest to go (as a real controller does); approach, retract and process moves
// are straight-line tool paths solved by IK each frame; picks and places dwell while the gripper closes or opens. Cycle lengths,
// speeds, dwells, waits and the starting point in the stream all differ per robot, so no two arms share a rhythm. Deterministic:
// the plan is a pure function of the robot's index, and a pose a pure function of (index, time).
// Kinematics (tools/gen/c4_models/kr10r1420.xml, from ros-industrial kuka_experimental): link_1 at z 0.450 (A1 about -z), link_2 at
// x 0.150 (A2 about y), link_3 at x 0.610 (A3 about y), link_4 at z 0.020 (A4 about -x), link_5 at x 0.660 (A5 about y), link_6 at
// x 0.080 (A6 about -x). A gripper (not a KUKA part; drawn in ArmLine) adds 0.13 m beyond the flange.

export type V3 = [number, number, number];
export type Q = number[];                  // a1..a6 (rad)
export type Frame = {R: number[]; t: V3};  // row-major 3x3 + translation, base-local or world

const mul = (A: number[], B: number[]) => [
  A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
  A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
  A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8]];
const ap = (R: number[], p: V3): V3 => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
const rz = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const ry = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rx = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const child = (F: Frame, p: V3, R: number[]): Frame => { const d = ap(F.R, p); return {R: mul(F.R, R), t: [F.t[0] + d[0], F.t[1] + d[1], F.t[2] + d[2]]}; };

export const TOOL = 0.13;                   // flange -> fingertip
const L1 = 0.61, L2 = 0.66, SH: [number, number] = [0.15, 0.45], WR = 0.08 + TOOL;

/** frames of base_link, link_1..link_6 for joints q, base at (bx, by, 0) facing +x; plus the fingertip */
export const fk = (q: Q, bx: number, by: number): {links: Frame[]; tip: V3} => {
  const B: Frame = {R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [bx, by, 0]};
  const f1 = child(B, [0, 0, 0.45], rz(-q[0])), f2 = child(f1, [0.15, 0, 0], ry(q[1])), f3 = child(f2, [0.61, 0, 0], ry(q[2]));
  const f4 = child(f3, [0, 0, 0.02], rx(-q[3])), f5 = child(f4, [0.66, 0, 0], ry(q[4])), f6 = child(f5, [0.08, 0, 0], rx(-q[5]));
  const d = ap(f6.R, [TOOL, 0, 0]);
  return {links: [B, f1, f2, f3, f4, f5, f6], tip: [f6.t[0] + d[0], f6.t[1] + d[1], f6.t[2] + d[2]]};
};

/** tool pose in base-local metres: fingertip p, tool pitch below horizontal (pi/2 = straight down), roll about the tool axis */
export type Pose = {p: V3; pitch: number; roll: number};
export const ik = ({p, pitch, roll}: Pose): Q => {
  const th = Math.atan2(p[1], p[0]), r = Math.hypot(p[0], p[1]);
  const wr = r - WR * Math.cos(pitch), wz = p[2] + WR * Math.sin(pitch);
  const dr = wr - SH[0], dz = wz - SH[1];
  const D = Math.min(L1 + L2 - 1e-3, Math.max(0.2, Math.hypot(dr, dz)));
  const p1 = Math.atan2(dz, dr) + Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
  const er = SH[0] + L1 * Math.cos(p1), ez = SH[1] + L1 * Math.sin(p1);
  const p2 = Math.atan2(wz - ez, wr - er);
  return [-th, -p1, p1 - p2, 0, pitch + p2, roll];
};

// ---------------------------------------------------------------- planner ----------------------------------------------------------
const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mj = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (10 + u * (-15 + 6 * u)));   // minimum-jerk position profile
const lerp = (a: number, b: number, s: number) => a + (b - a) * s;

type Scan = {a4: number; a6: number; w4: number; w6: number; ph: number};
type Seg = {t0: number; t1: number; kind: 'ptp' | 'lin' | 'hold'; qa: Q; qb: Q; pa?: Pose; pb?: Pose; g0: number; g1: number; scan?: Scan};
export type Station = 'pick' | 'tend' | 'inspect' | 'process';
export type Plan = {segs: Seg[]; station: Station};

const VMAX = [2.0, 1.8, 2.0, 3.5, 3.5, 4.5];            // rad/s, a calm share of the KR 10's axis speeds
const BELT = {x0: 0.98, x1: 1.2, z: 0.78};               // the belt beside every arm (ArmLine draws its rails at x 0.9 / 1.4)

/** the plan of robot k over shot time [-30, horizon] s */
export const makePlan = (k: number, horizon = 40, force?: Station): Plan => {
  const R = mulberry(0x9e3779b1 ^ Math.imul(k + 1, 0x85ebca6b));
  const rr = (a: number, b: number) => a + (b - a) * R();
  const pick = <T,>(xs: T[], w: number[]) => { let u = R() * w.reduce((s, x) => s + x, 0); for (let i = 0; i < xs.length; i++) { u -= w[i]; if (u <= 0) return xs[i]; } return xs[xs.length - 1]; };
  const station: Station = force ?? pick<Station>(['pick', 'tend', 'inspect', 'process'], [0.42, 0.2, 0.2, 0.18]);
  const sp = rr(0.7, 1.3), dwellK = rr(0.7, 1.5), side = R() < 0.5 ? -1 : 1, linV = rr(0.3, 0.55);
  const fixture: V3 = [rr(0.3, 0.55), side * rr(0.85, 1.0), rr(0.62, 0.8)];
  const machine: V3 = [rr(-0.05, 0.25), -side * rr(0.8, 0.9), rr(0.9, 1.05)];
  const home: Pose = {p: [rr(0.8, 0.95), rr(-0.15, 0.15), rr(0.95, 1.08)], pitch: rr(0.8, 1.2), roll: 0};
  const segs: Seg[] = [];
  let t = -rr(6, 30), cur = ik(home), curP: Pose = home, g = 0;
  const add = (s: Seg) => { segs.push(s); t = s.t1; cur = s.qb; if (s.pb) curP = s.pb; g = s.g1; };
  const ptp = (to: Pose) => {
    const qb = ik(to); let d = 0; for (let j = 0; j < 6; j++) d = Math.max(d, Math.abs(qb[j] - cur[j]) / VMAX[j]);
    add({t0: t, t1: t + (1.5 * d + 0.3) / sp, kind: 'ptp', qa: cur, qb, pb: to, g0: g, g1: g});
  };
  const lin = (to: Pose, v = linV) => {
    const dist = Math.hypot(to.p[0] - curP.p[0], to.p[1] - curP.p[1], to.p[2] - curP.p[2]);
    add({t0: t, t1: t + (1.5 * dist) / v + 0.12, kind: 'lin', qa: cur, qb: ik(to), pa: curP, pb: to, g0: g, g1: g});
  };
  const hold = (d: number, g1 = g, scan?: Scan) => add({t0: t, t1: t + d, kind: 'hold', qa: cur, qb: cur, g0: g, g1, scan});
  const up = (P: Pose, h: number): Pose => ({...P, p: [P.p[0], P.p[1], P.p[2] + h]});
  const beltPt = (): Pose => ({p: [rr(BELT.x0, BELT.x1), rr(-0.4, 0.4), BELT.z], pitch: Math.PI / 2, roll: rr(-1.2, 1.2)});
  const fixPt = (): Pose => ({p: [fixture[0] + rr(-0.08, 0.08), fixture[1] + rr(-0.06, 0.06), fixture[2]], pitch: Math.PI / 2, roll: rr(-0.8, 0.8)});
  const tasks: Record<Station | 'idle', () => void> = {
    pick: () => {                                      // belt -> fixture
      const a = beltPt(), b = fixPt(), h = rr(0.1, 0.18);
      ptp(up(a, h)); lin(a); hold(rr(0.25, 0.5) * dwellK, 1); lin(up(a, h));
      ptp(up(b, h)); lin(b); hold(rr(0.2, 0.45) * dwellK, 0); lin(up(b, h));
    },
    tend: () => {                                      // reach into the machine, take the part, set it on the belt
      const door: Pose = {p: [machine[0], machine[1], machine[2]], pitch: rr(0.1, 0.3), roll: 0};
      const inside: Pose = {...door, p: [machine[0] * 1.25, machine[1] * 1.38, machine[2] - 0.04]};
      ptp(door); lin(inside, linV * 0.8); hold(rr(0.5, 1.0) * dwellK, 1); lin(door, linV * 0.8);
      const b = beltPt(), h = rr(0.12, 0.2); ptp(up(b, h)); lin(b); hold(rr(0.2, 0.4) * dwellK, 0); lin(up(b, h));
    },
    inspect: () => {                                   // hold over a part while the wrist scans it
      const n = 1 + Math.floor(rr(1, 3.99));
      for (let i = 0; i < n; i++) {
        const base = R() < 0.6 ? beltPt() : fixPt();
        const P: Pose = {p: [base.p[0] - 0.12, base.p[1], base.p[2] + rr(0.2, 0.35)], pitch: rr(0.75, 1.25), roll: rr(-0.6, 0.6)};
        ptp(P); hold(rr(0.9, 2.4) * dwellK, g, {a4: rr(0.12, 0.3), a6: rr(0.25, 0.6), w4: rr(2.2, 4.2), w6: rr(1.6, 3.6), ph: rr(0, 6.28)});
      }
    },
    process: () => {                                   // a slow straight tool path along the part (sealing, deburring)
      const onBelt = R() < 0.5, ln = rr(0.25, 0.5), dir = R() < 0.5 ? 1 : -1, z0 = (onBelt ? BELT.z : fixture[2]) + 0.02;
      const x0 = onBelt ? rr(BELT.x0, BELT.x1 - 0.05) : fixture[0], y0 = onBelt ? rr(-0.3, 0.3) - (dir * ln) / 2 : fixture[1] - (dir * ln) / 2;
      const pitch = rr(1.0, 1.35), a: Pose = {p: [x0, y0, z0], pitch, roll: 0}, b: Pose = {p: [x0 + rr(-0.06, 0.06), y0 + dir * ln, z0], pitch, roll: 0};
      ptp(up(a, 0.12)); lin(a, linV * 0.7); lin(b, rr(0.08, 0.16)); lin(up(b, 0.12), linV * 0.7);
    },
    idle: () => { ptp({...home, roll: rr(-0.3, 0.3)}); hold(rr(0.4, 1.3)); },   // waiting for the next part / the machine's cycle
  };
  const other: Station[] = ['pick', 'tend', 'inspect', 'process'];
  while (t < horizon) {
    tasks[R() < 0.78 ? station : other[Math.floor(R() * 4)]]();
    if (R() < 0.18) tasks.idle(); else if (R() < 0.35) hold(rr(0.1, 0.6));
  }
  return {segs, station};
};

const plans = new Map<number, Plan>();
export const planOf = (k: number) => { let p = plans.get(k); if (!p) { p = makePlan(k, 40, k === 0 ? 'pick' : undefined); plans.set(k, p); } return p; };

/** joints and gripper closure (0 open .. 1 closed) of robot k at shot time t (s) */
export const poseAt = (k: number, t: number): {q: Q; g: number} => {
  const {segs} = planOf(k);
  let lo = 0, hi = segs.length - 1;
  if (t <= segs[0].t0) return {q: segs[0].qa, g: segs[0].g0};
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (segs[m].t0 <= t) lo = m; else hi = m - 1; }
  const s = segs[lo], u = Math.min(1, (t - s.t0) / (s.t1 - s.t0));
  if (s.kind === 'ptp') { const e = mj(u); return {q: s.qa.map((a, j) => lerp(a, s.qb[j], e)), g: s.g1}; }
  if (s.kind === 'lin') {
    const e = mj(u), pa = s.pa!, pb = s.pb!;
    return {q: ik({p: [lerp(pa.p[0], pb.p[0], e), lerp(pa.p[1], pb.p[1], e), lerp(pa.p[2], pb.p[2], e)], pitch: lerp(pa.pitch, pb.pitch, e), roll: lerp(pa.roll, pb.roll, e)}), g: s.g1};
  }
  const gg = lerp(s.g0, s.g1, mj(Math.min(1, ((t - s.t0) / Math.min(0.3, s.t1 - s.t0)))));
  if (!s.scan) return {q: s.qa, g: gg};
  const env = Math.sin(Math.PI * u) ** 2, tt = t - s.t0, sc = s.scan;
  const q = s.qa.slice(); q[3] += env * sc.a4 * Math.sin(sc.w4 * tt + sc.ph); q[5] += env * sc.a6 * Math.sin(sc.w6 * tt + 1.3 * sc.ph);
  q[4] += env * 0.5 * sc.a4 * Math.sin(0.7 * sc.w4 * tt + 2 * sc.ph);
  return {q, g: gg};
};
