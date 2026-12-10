// B8-cubes (Section B, B8-B9): the cube world resumes exactly as A03-cubezone leaves it (docs/cubes_zone_final.md §4,
// docs/plan_sectionB.md B8-B9). Frame 0 = the start of L25 ("In the simulation, …"), the Sequence SectionB gives it.
// The human cubes stay as A leaves them (1.91 ivory / 5.83 ember, ILO 2026). Only the glass grows: one glass cube passes
// the ivory column's volume on "late 2028", divides into trillion-hour cubes, 123 by 2030 (the data value; the
// readout says "≈ 123" while the narration rounds to 120), 108,000 (instanced, exact) by
// 2040. The camera keeps A's rule (yaw 25, pitch 10, horizon at y 304) and rise rate, then eases into a faster rise
// (always rising, never reversing; on the 2030 -> 2040 jump fast enough to keep the whole block in frame) and stops on "By then" for the held payoff. Machine hours are human-equivalent
// hours from this film's simulation (data/wargame_labour_by_year.csv).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import lines from '../../../vo/P1/lines.json';
import P1W from '../../../vo/P1/words.json';
import {
  boxCorners, blockExtent, DIR, FOV, buildGlassBlock, buildWorld, cellOrigin, COL, dRule, glassCentre, glassCorners, GLASS_ANCHOR, GLASS_CELLS, hull,
  HUMANS_END, IVORY_X, lin, machine, machineYear, pathOf, perimeter, PITCH_CELL, project, setCamera, setGlass, setGlassBlock, setHumans, smooth,
  TARGET0, tokenEase, World,
} from './cubeWorld';
import {Caption, KEY_TEXT, Odo, RigHost, Sky, Type} from './cubeKit';
import {CUT as A_CUT, KEYS as A_KEYS} from './CubeZone';

// ---- clock: frame 0 = L25's start on the Part One timeline (same frame SectionB's B8-B9 Sequence starts on) ----
const START: Record<string, number> = Object.fromEntries((lines as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const B_START = START.L19;
const fr = (t: number) => Math.round((t - B_START) * FPS);
export const B8_FRAMES = fr(START.L27) - fr(START.L25);
const words = (P1W as unknown as Record<string, [string, number, number][]>).L25;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w25 = (w: string, n = 1) => { let k = 0; for (const [t, a] of words) if (norm(t) === w && ++k === n) return a; throw new Error('no L25 word ' + w); };
export const KB = {
  machines: w25('machines'), late: w25('late'), y2028: w25('2028'), by: w25('by'), y2030: w25('2030'), n120: w25('120'), by2: w25('by', 2), y2040: w25('2040'),
  n108: w25('108'), nearly: w25('nearly'), n12: w25('12'), all: w25('all'), n48: w25('48'), full: w25('full'), more: w25('more'), n5: w25('5'),
  alive: w25('alive'), by3: w25('by', 3),
};
const K = KB;

// ---- pure functions of T ----
const V_PASS = HUMANS_END.ivory[0] + HUMANS_END.ivory[1];          // 1.911: the ivory column's volume
const Y_PASS = machineYear(V_PASS);                                 // 2028.79, "late 2028" in the simulation
const T_PASS = K.y2028 - 0.08;                                      // the glass equals the ivory on "late 2028"
const T_RUN1 = K.by + 0.1, T_120 = K.n120, T_RUN2 = K.by2, T_108 = K.n108;
export const yearAt = (T: number) => {
  if (T < T_PASS) return 2028 + (Y_PASS - 2028) * smooth(lin(T, 0.3, T_PASS));   // starts at 2028.0: B7 (the hall) ends on 2028
  if (T < T_RUN1) return Y_PASS;
  if (T < T_120) return Y_PASS + (2030 - Y_PASS) * smooth(lin(T, T_RUN1, T_120));
  if (T < T_RUN2) return 2030;
  return 2030 + 10 * smooth(lin(T, T_RUN2, T_108));
};
export const glassV = (T: number) => Math.min(108000, machine(yearAt(T)));
const SPLIT_A = T_RUN1 - 0.05, SPLIT_B = T_RUN1 + 0.35;              // the one glass cube divides into trillion-hour cubes

// camera: d keeps A's rule (k = 0.0075) and eases into a faster rise; the target follows what there is to frame. On the
// 2030 -> 2040 jump the rule alone falls far behind the block (it would overflow the frame for seconds), so d is also held
// above the distance that keeps the whole glass block and the human cubes inside the frame (FIT_M px clear of every edge):
// the pull-back starts early, at a bounded speed, and once the block is complete it drifts on to the planned rest on
// "By then". Always rising, never reversing (checked frame by frame).
const R1 = 0.2, R2 = 0.12, T_STOP = K.by3;
const rate = (T: number) => 0.0075 + (R1 - 0.0075) * smooth(lin(T, 3.9, 6.2)) + (R2 - R1) * smooth(lin(T, T_RUN2, T_RUN2 + 1.7)) - R2 * smooth(lin(T, T_STOP - 4.4, T_STOP));
const sideOf = (v: number) => (v < 1 ? Math.cbrt(v) : blockExtent(Math.ceil(v)).map((c) => c * PITCH_CELL - 0.05));
// frame centre: the middle of humans + glass, aimed a little low so the block sits high and the human speck clears the captions
const ctr = (sx: number, sy: number, sz: number) => new THREE.Vector3((Math.min(-2.325, GLASS_ANCHOR.x - sx) + 1.05) / 2, Math.max(2.1, sy) * 0.33, (Math.min(-1.05, GLASS_ANCHOR.z - sz) + 1.05) / 2);
const C0 = (() => { const e = machine(2027) ** (1 / 3); return ctr(e, e, e); })();
const targetFor = (v: number, d: number) => {
  const s = sideOf(v), cap = 0.4 * d;
  const [sx, sy, sz] = typeof s === 'number' ? [s, s, s] : s;
  return TARGET0.clone().add(ctr(Math.min(sx, cap), Math.min(sy, cap), Math.min(sz, cap)).sub(C0));
};
// what must stay in frame at volume v: the glass block's outer box (or the single cube) and the human block
const FIT_M = 48, S_MAX = 2.4;                                                    // margin (px); top pull-back speed (ln d per s)
const FIT_CAM = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 4000);
const keepIn = (v: number) => {
  const hum = boxCorners(-2.325, 1.05, 0, 2.05, -1.05, 1.05);
  if (v < 1) { const e = Math.cbrt(Math.max(v, 1e-6)); return hum.concat(boxCorners(GLASS_ANCHOR.x - e, GLASS_ANCHOR.x, 0, e, GLASS_ANCHOR.z - e, GLASS_ANCHOR.z)); }
  const [ni, nj, nk] = blockExtent(Math.ceil(v)), x1 = GLASS_ANCHOR.x, z1 = GLASS_ANCHOR.z;
  return hum.concat(boxCorners(x1 - ni * PITCH_CELL + 0.05, x1, 0, nj * PITCH_CELL - 0.05, z1 - nk * PITCH_CELL + 0.05, z1));
};
export const framed = (v: number, d: number, m: number, pts = keepIn(v)) => {
  const t = targetFor(v, d); FIT_CAM.position.copy(t).addScaledVector(DIR, d); FIT_CAM.lookAt(t); FIT_CAM.updateMatrixWorld();
  return pts.every((p) => { const [x, y] = project(FIT_CAM, p); return x >= m && x <= W - m && y >= m && y <= H - m; });
};
const lnNeed = (v: number) => {                                                   // the nearest d (as ln d) that frames v
  const pts = keepIn(v); let lo = Math.log(2), hi = Math.log(2000);
  if (framed(v, Math.exp(lo), FIT_M, pts)) return lo;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (framed(v, Math.exp(m), FIT_M, pts)) hi = m; else lo = m; }
  return hi;
};
const LND = (() => {
  const n = B8_FRAMES + 2, base = [Math.log(dRule(A_CUT))];
  for (let f = 1; f < n; f++) base.push(base[f - 1] + rate((f - 0.5) / FPS) / FPS);
  const need = Array.from({length: n}, (_, f) => lnNeed(glassV(f / FPS)));
  for (let f = n - 2; f >= 0; f--) need[f] = Math.max(need[f], need[f + 1] - S_MAX / FPS);   // start pulling back in time
  const env = base.map((b, f) => Math.max(b, need[f]));
  const fJ = Math.min(n - 1, Math.ceil(T_108 * FPS)), fS = Math.min(n - 1, Math.round(T_STOP * FPS)), lEnd = Math.max(base[n - 1], env[fJ]);
  for (let f = fJ; f < n; f++) { const u = Math.min(1, (f - fJ) / Math.max(1, fS - fJ)); env[f] = Math.max(env[f], env[fJ] + (lEnd - env[fJ]) * (1 - (1 - u) * (1 - u))); }
  let D = env.map((e, f) => e - base[f]);                                         // smooth only the extra (frame 0 stays A's cut):
  D = D.map((_, f) => Math.max(...D.slice(Math.max(0, f - 12), f + 13)));         // widen first, so the two 13-frame means stay >= it
  for (let pass = 0; pass < 2; pass++) D = D.map((_, f) => { let s = 0, c = 0; for (let k = -6; k <= 6; k++) { const j = f + k; if (j >= 0 && j < n) { s += D[j]; c++; } } return s / c; });
  const out = base.map((b, f) => b + D[f]);
  for (let f = 1; f < n; f++) out[f] = Math.max(out[f], out[f - 1]);              // never reversing
  return out;
})();
export const dAt = (T: number) => { const f = T * FPS, a = Math.max(0, Math.min(LND.length - 2, Math.floor(f))); return Math.exp(LND[a] + (LND[a + 1] - LND[a]) * (f - a)); };
export const targetAt = (T: number) => targetFor(glassV(T), dAt(T));

const fade = (T: number, a: number, b = 1e9, d = 0.35) => Math.min(lin(T, a, a + d), 1 - lin(T, b, b + d));
const wipe = (T: number, a: number, d = 0.35) => lin(T, a - 0.05, a - 0.05 + d);
const fmt = (v: number) => (v < 0.1 ? v.toFixed(4) : v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US'));
const NEAR = (() => { const out: number[] = []; for (let q = 0; q < 125; q++) if (GLASS_CELLS[q * 3] === 0 || GLASS_CELLS[q * 3 + 2] === 0) out.push(q); return out; })();

export const CubesB8: React.FC = () => {
  const frame = useCurrentFrame(), T = frame / FPS;
  const world = useMemo<World>(buildWorld, []);
  const gb = useMemo(() => buildGlassBlock(world), [world]);
  const outline = useMemo(() => {                                                // the block's own outline, once single cells blur together
    const o = new THREE.LineSegments(new THREE.EdgesGeometry(world.unitBox), new THREE.LineBasicMaterial({color: COL.glassEdge, transparent: true, opacity: 0, depthWrite: false}));
    o.renderOrder = 7; o.frustumCulled = false; world.scene.add(o); return o;
  }, [world]);
  const mindA = useMemo(() => buildMind(2027, 60, 150, 120, true), []);          // the speck's network, continued from A
  const mindB = useMemo(() => buildMind(2040, 900, 2400, 60, true), []);         // one network moving across the whole block
  const off = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  const ink = useRef<HTMLCanvasElement>(null);
  const sA = A_CUT - A_KEYS.machines + 3 + T;                                     // the A network's own clock, unbroken across the cut

  const v = glassV(T), year = yearAt(T), d = dAt(T), target = targetAt(T);
  setCamera(world, d, target);
  const cam = world.camera;
  const P = (x: number, y: number, z: number) => project(cam, new THREE.Vector3(x, y, z));
  const split = smooth(lin(T, SPLIT_A, SPLIT_B));                                  // 0: one glass cube, 1: trillion-hour cells
  const n = Math.floor(v);
  const faceOp = 0.12 / Math.pow(1 + v / 400, 0.7), edgeOp = Math.max(0.012, 0.9 / Math.pow(1 + v / 150, 0.62));
  const humanHull = [boxCorners(IVORY_X - 0.5, IVORY_X + 0.5, 0, 1.911, 0.025, 1.025), boxCorners(-1.025, 1.025, 0, 2.05, -1.025, 1.025)]
    .map((b) => hull(b.map((p) => project(cam, p))));

  useLayoutEffect(() => {
    setHumans(world, HUMANS_END);
    const gMat = world.glass.material as THREE.MeshBasicMaterial, eMat = world.glassEdges.material as THREE.LineBasicMaterial;
    if (split < 1) {                                                              // the single glass cube (edge = cube root of its volume)
      if (split > 0) setGlassBlock(world, gb, Math.floor(v), faceOp * split, edgeOp * split);   // cross-dissolving into the cells
      else gb.faces.visible = gb.edges.visible = false;
      setGlass(world, Math.cbrt(v)); gMat.opacity = 0.12 * (1 - split); eMat.opacity = 0.9 * (1 - split);
    } else setGlassBlock(world, gb, v, faceOp, edgeOp);
    {
      const [ni, nj, nk] = blockExtent(Math.max(1, Math.floor(v)));
      const x1 = GLASS_ANCHOR.x, z1 = GLASS_ANCHOR.z, x0 = x1 - ni * PITCH_CELL + 0.05, z0 = z1 - nk * PITCH_CELL + 0.05;
      outline.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); outline.scale.set(x1 - x0, nj * PITCH_CELL - 0.05, z1 - z0);
      (outline.material as THREE.LineBasicMaterial).opacity = 0.8 * lin(v, 150, 1500); outline.visible = v > 150;
    }
    world.renderer.render(world.scene, world.camera);
    // ---- the ink: the speck's network in the single cube / near cells, one network across the whole block ----
    const ctx = ink.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const clipTo = (c: CanvasRenderingContext2D, pts: [number, number][]) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip(); };
    if (split < 1) {
      const e = Math.cbrt(v), hl = hull(glassCorners(e).map((p) => project(cam, p))), c = project(cam, glassCentre(e));
      const R = Math.max(...hl.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      ctx.save(); ctx.globalAlpha = 1 - split; clipTo(ctx, hl); drawMind(ctx, mindA, sA, c[0], c[1], R * 1.1); ctx.restore();
    }
    if (split > 0) {
      for (let qi = 0; qi < NEAR.length; qi++) {                                  // near cells show their own ink while they are big enough to read
        const q = NEAR[qi]; if (q >= Math.min(n, 125)) continue;
        const [x, y, z] = cellOrigin(GLASS_CELLS[q * 3], GLASS_CELLS[q * 3 + 1], GLASS_CELLS[q * 3 + 2]);
        const hl = hull(boxCorners(x - 0.5, x + 0.5, y, y + 1, z - 0.5, z + 0.5).map((p) => project(cam, p))), c = project(cam, new THREE.Vector3(x, y + 0.5, z));
        const R = Math.max(...hl.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        const a = split * lin(R, 16, 34) * (1 - lin(v, 400, 3000));
        if (a <= 0) continue;
        ctx.save(); clipTo(ctx, hl); ctx.globalAlpha = a; drawMind(ctx, mindA, sA + qi * 2.37, c[0], c[1], R * 1.05); ctx.restore();
      }
      const bigA = split * lin(v, 8, 60);
      if (bigA > 0) {
        const [ni, nj, nk] = blockExtent(Math.max(1, n));
        const x1 = GLASS_ANCHOR.x, z1 = GLASS_ANCHOR.z, x0 = x1 - ni * PITCH_CELL + 0.05, z0 = z1 - nk * PITCH_CELL + 0.05, y1 = nj * PITCH_CELL - 0.05;
        const hl = hull(boxCorners(x0, x1, 0, y1, z0, z1).map((p) => project(cam, p))), c = project(cam, new THREE.Vector3((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2));
        const R = Math.max(...hl.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        const o = off.getContext('2d')!; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H);
        const cx = Math.min(1560, Math.max(360, c[0])), cy = Math.min(820, Math.max(260, c[1]));      // one readable network, never bigger than the frame
        o.save(); clipTo(o, hl); drawMind(o, mindB, T + 4, cx, cy, Math.min(R * 0.95, 430)); o.restore();
        ctx.save(); ctx.globalAlpha = bigA; ctx.drawImage(off, 0, 0); ctx.restore();
      }
    }
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';                  // the human cubes stand in front of the glass
    for (const h of humanHull) { ctx.beginPath(); h.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }, [frame, world, gb, outline, mindA, mindB, off]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- overlay geometry ----
  const e1 = Math.cbrt(v), gc = project(cam, glassCentre(Math.max(e1, 0.02)));
  const ringOp = 1 - lin(T, 1.2, 2.0);
  const passOp = fade(T, T_PASS - 0.25, T_RUN1 + 0.2);                             // the comparison: glass hull vs the ivory column
  const ivHull = hull(boxCorners(IVORY_X - 0.5, IVORY_X + 0.5, 0, 2.011, 0.025, 1.025).map((p) => project(cam, p)));
  const glHull = hull(glassCorners(e1).map((p) => project(cam, p)));
  const humanFoot = P(0.525, 0, 1.025);
  const skyRef = (1 - 0.6 * lin(T, 0, 0.8)) * (1 - lin(T, T_RUN1, T_RUN1 + 1.0));  // A's sky at 40% as the reference, then gone
  const colOp = fade(T, 0.5, 1e9, 0.5);
  const big = T < T_RUN1 ? fmt(v) : T < T_RUN2 + 0.2 && Math.abs(v - machine(2030)) < 0.6 ? '≈ 123' : fmt(T >= T_108 ? 108000 : v);
  const unitTxt = T < T_RUN1 ? 'trillion h a year' : 'cubes = trillion h a year';
  const scrim = lin(T, T_RUN2, T_RUN2 + 0.8);
  const RX = 1800;
  const yearShown = Math.floor(year) + smooth(lin(year - Math.floor(year), 0.8, 1));   // digits roll in the last tenth of each year
  const passX = (P(IVORY_X, 0, 1.025)[0] + project(cam, new THREE.Vector3(GLASS_ANCHOR.x - e1 / 2, 0, GLASS_ANCHOR.z))[0]) / 2;
  const passY = Math.max(P(IVORY_X + 0.5, 0, 1.025)[1], P(GLASS_ANCHOR.x, 0, GLASS_ANCHOR.z)[1]) + 64;
  const captions: [number, number, string[]][] = [
    [-1, T_PASS - 0.3, ['Machine work in human-equivalent hours · this film\'s simulation']],
    [T_PASS - 0.3, T_RUN1 + 0.6, ['Glass: machine thinking work, simulation (log-interpolated between years).',
      'Ivory: human thinking work, ILO 2026 (1.9 trillion h a year).']],
    [T_RUN1 + 0.6, K.n12 - 0.3, ['Machine work in human-equivalent hours · this film\'s simulation, typical run']],
    [K.n12 - 0.3, K.n48 - 0.3, ['11,800 = 108,200 ÷ 9.19 trillion h: all human work in 2040 in the simulation']],
    [K.n48 - 0.3, 99, ['48 trillion = 108,000 trillion h ÷ 2,250 h a year (full-time).',
      '5,000+ each: 2040 population 9.2 billion (UN WPP 2024, medium) · simulation']],
  ];

  return <AbsoluteFill style={{background: COL.ink}}>
    <Sky />
    <RigHost world={world} />
    <canvas ref={ink} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {ringOp > 0 && <>
        <circle cx={gc[0]} cy={gc[1]} r={26} fill="none" stroke={COL.glassEdge} strokeWidth={1.5} opacity={0.7 * ringOp} />
        <path d={`M${gc[0]},${gc[1] + 26} L${gc[0]},${gc[1] + 72}`} stroke={COL.glassEdge} strokeWidth={1.5} opacity={0.7 * ringOp} />
      </>}
      {passOp > 0 && <>
        <path d={pathOf(ivHull)} fill="none" stroke={COL.ivory} strokeWidth={1.5} opacity={0.85 * passOp}
          strokeDasharray={`${perimeter(ivHull) * lin(T, T_PASS - 0.25, T_PASS + 0.35)} 9999`} />
        <path d={pathOf(glHull)} fill="none" stroke={COL.glassEdge} strokeWidth={1.5} opacity={0.9 * passOp}
          strokeDasharray={`${perimeter(glHull) * lin(T, T_PASS - 0.25, T_PASS + 0.35)} 9999`} />
      </>}
      {/* the human cubes, a speck at the block's foot: a leader to their label */}
      {fade(T, K.all - 0.2) > 0 && <path d={`M${humanFoot[0] - 30},${humanFoot[1] + 8} L${humanFoot[0] - 60},${humanFoot[1] + 34}`} stroke={COL.ember} strokeWidth={1.5}
        opacity={0.85 * fade(T, K.all - 0.2)} />}
    </svg>
    {/* a soft dark field behind the right-hand readout once the glass block fills the frame */}
    <div style={{position: 'absolute', right: 0, top: 0, width: 760, height: H, opacity: scrim,
      background: 'linear-gradient(90deg, rgba(11,13,18,0) 0%, rgba(11,13,18,0.62) 30%, rgba(11,13,18,0.78) 100%)'}} />

    {/* ---- A's sky, held as the reference, then cleared ---- */}
    {skyRef > 0 && <>
      <Type x={120} base={56} size={28} op={0.55 * skyRef}>year</Type>
      <Type x={246} base={56} size={28} op={0.55 * skyRef}>people</Type>
      <Type x={408} base={56} size={28} op={0.55 * skyRef}>trillion h</Type>
      {[['1800', '1.0 bn', '≈ 1.3*'], ['1900', '1.6 bn', '≈ 2.1*'], ['2026', '8.3 bn', '7.7']].map((r, i) => <React.Fragment key={i}>
        <Type x={120} base={96 + 40 * i} size={30} color={COL.paper} op={(i < 2 ? 0.45 : 1) * skyRef}>{r[0]}</Type>
        <Type x={246} base={96 + 40 * i} size={30} color={COL.paper} op={skyRef}>{r[1]}</Type>
        <Type x={408} base={96 + 40 * i} size={30} color={i === 2 ? COL.ember : COL.paper} op={(i < 2 ? 0.45 : 1) * skyRef}>{r[2]}</Type>
      </React.Fragment>)}
      <Type x={560} base={118} size={40} color={COL.steel} op={0.4 * skyRef * (1 - lin(T, 0, 0.5))}>{'3.6 billion workers  ×  41 hours a week  ×  52 weeks'}</Type>
      <Type x={560} base={196} size={56} color={COL.paper} op={skyRef}>≈ 7.7 trillion hours of work a year</Type>
      <Type x={560} base={262} size={36} color={COL.steel} op={skyRef}>
        {'= '}<span style={{color: COL.ivory}}>1.9 thinking</span>{' + '}<span style={{color: COL.ember}}>5.8 physical</span>
      </Type>
    </>}
    {/* A's speck label, carried over the cut, then handed to the readout */}
    <Type x={gc[0] - 40} base={gc[1] + 104} size={30} color={COL.glassEdge} op={1 - lin(T, 0.6, 1.2)}>machine thinking work · 2028 · simulation</Type>

    {/* ---- the readout, top right in the sky (A's first sum line has cleared from there) ---- */}
    <Type x={RX} base={64} size={44} color={COL.paper} op={colOp} align="right"><Odo v={yearShown} mask="####" /></Type>
    <Type x={RX - 4 * 0.6 * 44 - 28} base={64} size={28} color={COL.glassEdge} op={0.85 * colOp} align="right">machine thinking work · simulation</Type>
    <Type x={RX} base={130} size={60} color={COL.glassEdge} op={colOp} align="right">{big}</Type>
    <Type x={RX - big.length * 36 - 24} base={130} size={28} color={COL.steel} op={colOp} align="right">{unitTxt}</Type>
    {/* the pass, labelled under the glass and the ivory column */}
    <Type x={passX} base={passY} size={30} color={COL.paper} op={fade(T, T_PASS - 0.1, T_RUN1 + 0.3)} p={wipe(T, T_PASS - 0.05, 0.5)} align="center">passes human thinking work</Type>
    <Type x={passX} base={passY + 38} size={28} color={COL.steel} op={fade(T, T_PASS - 0.1, T_RUN1 + 0.3)} p={wipe(T, T_PASS + 0.15, 0.5)} align="center">late 2028 · simulation</Type>
    <Type x={RX} base={650} size={34} color={COL.paper} op={fade(T, K.n12)} p={wipe(T, K.n12, 0.5)} align="right">≈ 11,800 × all human work</Type>
    <Type x={RX} base={740} size={30} color={COL.paper} op={fade(T, K.n48)} p={wipe(T, K.n48, 0.5)} align="right">people needed:</Type>
    <Type x={RX} base={782} size={34} color={COL.ember} op={fade(T, K.n48)} p={wipe(T, K.n48 + 0.25, 0.5)} align="right">48 trillion full-time</Type>
    <Type x={RX} base={822} size={28} color={COL.steel} op={fade(T, K.full)} p={wipe(T, K.full, 0.5)} align="right">full-time = 2,250 h a year</Type>
    <Type x={RX} base={884} size={30} color={COL.paper} op={fade(T, K.n5)} p={wipe(T, K.n5, 0.5)} align="right">{'> 5,000 per person alive'}</Type>
    <Type x={RX} base={918} size={28} color={COL.steel} op={fade(T, K.n5)} p={wipe(T, K.n5 + 0.2, 0.5)} align="right">2040 · simulation</Type>
    {/* the human block, labelled once it is a speck */}
    <Type x={humanFoot[0] - 68} base={humanFoot[1] + 46} size={28} color={COL.ember} align="right" op={0.95 * fade(T, K.all - 0.2)} p={wipe(T, K.all - 0.1, 0.5)}>all human work · 7.7</Type>

    {/* ---- the key and the captions (bottom) ---- */}
    <Type x={W - 120 - KEY_TEXT.length * 16.8} base={1046} size={28} color={COL.steel} op={0.85}>{KEY_TEXT}</Type>
    {captions.map(([a, b, l], i) => { const op = a < 0 ? 1 - lin(T, b, b + 0.35) : fade(T, a, b); return op > 0 ? <Caption key={i} lines={l} op={op} /> : null; })}
  </AbsoluteFill>;
};
