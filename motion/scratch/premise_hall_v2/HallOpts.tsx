// SCRATCH MOCKS (docs/design_premise_hall_v2.md): alternatives for B6-B7 "The hall". Not the final shot.
// Time u = seconds into L23 (vo/P1v2/L23.words.json). Geometry from sectionB/hall.json (hall 0 = the photo's hall; 12 more on 84 m).
//  HA "Quiet field, bright core": v09's risen camera; the field of minds drops to a low-contrast texture, a cleared court at the hall's
//     centre holds the next model, relays are the only bright marks; on "That changes" the near-right wall opens and ONE fibre cable
//     curves out and round to the job square, then on off-frame.
//  HB "Plan": the campus as a map, top down; the cable leaves the campus edge in an S-curve and plugs into a warm field, the world
//     outside the labs (warm = human).
//  HC "Two scales": close on hall 0 only for "inside the labs, building the next model" (pods solid black, minds a dim texture);
//     on "That changes" a high pull-back; the cable arcs from the hall over the horizon to Earth's warm limb.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../../src/lib/theme';
import {buildMind, drawMind} from '../../src/abstract/Neural';
import {K, Svg, Tag} from '../../src/charts/ChartKit';
import {Caption, INKS, hash, smooth, snap, useCanvas} from '../../src/sectionB/kit';
import hall from '../../src/sectionB/hall.json';
import l23 from '../../../vo/P1v2/L23.words.json';

const WD = l23 as unknown as [string, number, number][];
const nm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w = (word: string, n = 1) => { let k = 0; for (const [t, a] of WD) if (nm(t).startsWith(nm(word)) && ++k === n) return a; throw new Error(word); };
const U = {data: w('data'), works: w('works'), inside: w('inside'), building: w('building'), next: w('next'), that: w('that', 2), start: w('start'), finish: w('finish')};

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
type Cam = (p: V) => [number, number, number] | null;
const persp = (C: V, Tg: V, f: number): Cam => { const F = unit(sub(Tg, C)), R = unit(cross(F, [0, 1, 0])), D = cross(F, R);
  return (p) => { const d = sub(p, C), z = dot(d, F); return z > 0.5 ? [W / 2 + (f * dot(d, R)) / z, H / 2 + (f * dot(d, D)) / z, z] : null; }; };
const plan = (ox: number, oy: number, s: number): Cam => (p) => [ox + p[0] * s, oy + p[2] * s, 1];

const HL = hall.hall, PH = hall.pod.h, POD0 = hall.pods as [number, number, number, number][];
const SPACE = 84;
const HALLS: [number, number][] = (() => { const a: [number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (![[0, 2], [0, 3], [1, 3]].some(([p, q]) => p === i && q === j)) a.push([i * SPACE, -j * SPACE]);
  return a.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1])); })();
const podC = (p: [number, number, number, number]): [number, number] => [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2];
const HC_: [number, number] = [(HL.x0 + HL.x1) / 2, (HL.z0 + HL.z1) / 2];
const CI = POD0.reduce((b, p, i) => Math.hypot(podC(p)[0] - HC_[0], podC(p)[1] - HC_[1]) < Math.hypot(podC(POD0[b])[0] - HC_[0], podC(POD0[b])[1] - HC_[1]) ? i : b, 0);
const CEN = podC(POD0[CI]);
const COURT = 10;                                     // the cleared court: pods within 10 m of the centre pod's centre are removed
const inCourt = (p: [number, number, number, number]) => Math.hypot(podC(p)[0] - CEN[0], podC(p)[1] - CEN[1]) < COURT;
const SQ = {x: 1540, y: 591, s: 84};                  // B8's glass speck (match-cut)

type Style = {court: boolean; fieldA0: number; fieldA: number; solid: boolean; farMinds: boolean};
const drawCampus = (ctx: CanvasRenderingContext2D, P: Cam, u: number, st: Style, nH = HALLS.length) => {
  const box = (x0: number, z0: number, x1: number, z1: number, h: number, fill: boolean) => {
    const c: V[] = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], t = c.map((q) => [q[0], h, q[2]] as V);
    const pc = c.map(P), pt = t.map(P); if (pc.some((q) => !q) || pt.some((q) => !q)) return;
    if (fill) { ctx.fillStyle = '#000'; ctx.beginPath(); pt.forEach((q, i) => i ? ctx.lineTo(q![0], q![1]) : ctx.moveTo(q![0], q![1])); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 4; k++) { const a = pc[k]!, b = pc[(k + 1) % 4]!, d = pt[(k + 1) % 4]!, e = pt[k]!; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.fill(); } }
    ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = pc[k]!, b = pc[(k + 1) % 4]!, d = pt[k]!, e = pt[(k + 1) % 4]!; ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(d[0], d[1]); ctx.lineTo(e[0], e[1]); ctx.moveTo(a[0], a[1]); ctx.lineTo(d[0], d[1]); } ctx.stroke();
  };
  const order = HALLS.slice(0, nH).map((h, i) => ({h, i, z: P([HC_[0] + h[0], 0, HC_[1] + h[1]])?.[2] ?? 0})).sort((a, b) => b.z - a.z);
  for (const {h: [dx, dz], i} of order) {
    const pods = POD0.filter((p) => !(st.court && i === 0 && inCourt(p)));
    // the minds: a jittered 6x6x2 lattice per pod, ink squares; hall 0 brighter than the rest (value hierarchy)
    const fa = i === 0 ? st.fieldA0 : st.fieldA;
    const minds = () => { if (fa > 0 && (i === 0 || st.farMinds)) for (let c = 0; c < INKS.length; c++) {
      ctx.fillStyle = INKS[c]; ctx.globalAlpha = fa * (c === 0 ? 0.6 : 1); ctx.beginPath();
      pods.forEach((p, pi) => { for (let s = 0; s < 72; s++) { const k = (pi * 72 + s + i * 997); if (Math.floor(hash(k, 5) * INKS.length) !== c) continue;
        const x = p[0] + ((s % 6) + 0.5) * 6.4 / 6 + (hash(k, 1) - 0.5) * 0.4, z = p[1] + ((Math.floor(s / 6) % 6) + 0.5) * 6.4 / 6 + (hash(k, 2) - 0.5) * 0.4, y = st.solid ? PH + 0.05 : s < 36 ? 0.5 : 1.5;
        const q = P([x + dx, y, z + dz]); if (!q) continue; const r = Math.max(1.8, Math.min(4, 420 / q[2])) * (hash(k, Math.floor(u * 4)) < 0.85 ? 1 : 0.5); ctx.rect(q[0] - r / 2, q[1] - r / 2, r, r); } });
      ctx.fill();
    } ctx.globalAlpha = 1; };
    if (!st.solid) minds();
    ctx.globalAlpha = i === 0 ? 0.75 : 0.3; ctx.strokeStyle = '#AFB7C2'; ctx.lineWidth = 1;
    for (const p of pods) box(p[0] + dx, p[1] + dz, p[2] + dx, p[3] + dz, PH, st.solid);
    if (st.solid) minds();
    ctx.globalAlpha = i === 0 ? 0.6 : 0.25; box(HL.x0 + dx, HL.z0 + dz, HL.x1 + dx, HL.z1 + dz, HL.h * 0.35, false);
    ctx.globalAlpha = 1;
  }
};
// relays: bright paths from pods of hall 0 to the centre (to the model from "building")
const drawRelays = (ctx: CanvasRenderingContext2D, P: Cam, u: number, n: number, lw: number) => {
  const pods = POD0.filter((p) => !inCourt(p)), ep = Math.floor(u / 0.6), te = u - ep * 0.6;
  const tgt = P([CEN[0], 2.5, CEN[1]]); if (!tgt) return;
  for (let q = 0; q < n; q++) {
    const e = ep - (q % 3), age = u - e * 0.6; if (age < 0) continue;
    let p = pods[Math.floor(hash(q, e) * pods.length)]; const path: [number, number][] = [];
    for (let k = 0; k < 6; k++) { const [cx, cz] = podC(p), A = P([cx, 1.2, cz]); if (A) path.push([A[0], A[1]]);
      const dC = Math.hypot(cx - CEN[0], cz - CEN[1]); if (dC < 18) break;
      const nx = pods.filter((o) => { const c = podC(o); return Math.hypot(c[0] - cx, c[1] - cz) < 13 && Math.hypot(c[0] - CEN[0], c[1] - CEN[1]) < dC - 3; });
      if (!nx.length) break; p = nx[Math.floor(hash(q * 7 + k, e) * nx.length)]; }
    path.push([tgt[0], tgt[1]]);
    const shown = Math.min(path.length - 1, age / 0.08); void te;
    ctx.strokeStyle = INKS[1 + ((q + e) % 6)]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = lw; ctx.globalAlpha = age > 1.6 ? Math.max(0, 1 - (age - 1.6) / 0.3) : 1;
    ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]); const fh = Math.floor(shown);
    for (let k = 1; k <= fh; k++) ctx.lineTo(path[k][0], path[k][1]);
    if (fh < path.length - 1) { const f = shown - fh; ctx.lineTo(path[fh][0] + (path[fh + 1][0] - path[fh][0]) * f, path[fh][1] + (path[fh + 1][1] - path[fh][1]) * f); }
    ctx.stroke(); for (let k = 0; k <= fh; k++) ctx.fillRect(path[k][0] - lw * 1.4, path[k][1] - lw * 1.4, lw * 2.8, lw * 2.8);
  }
  ctx.globalAlpha = 1;
};
// the fibre cable: a bundle of strands along one smooth curve (Catmull-Rom through screen points), pulses accelerating
const cable = (ctx: CanvasRenderingContext2D, pts: [number, number][], u: number, nStr = 18, width = 14) => {
  const cr = (p0: number[], p1: number[], p2: number[], p3: number[], t: number) => [0, 1].map((i) => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t * t * t));
  const S: number[][] = []; const ext = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < ext.length - 2; i++) for (let k = 0; k < 24; k++) S.push(cr(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], k / 24));
  S.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const L = cum[cum.length - 1];
  const nrm = S.map((_, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const reach = smooth((u - U.that - 0.1) / 1.0);
  const strand = (o: number, s0: number, s1: number) => { ctx.beginPath(); let st = false;
    for (let i = 0; i < S.length; i++) { const s = cum[i] / L; if (s < s0 || s > s1) continue; const fan = 1 - Math.min(1, s / 0.12); const off = o * (width / 2) * (0.35 + 0.65 * fan * 2.2);
      const x = S[i][0] + nrm[i][0] * off, y = S[i][1] + nrm[i][1] * off; st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; } ctx.stroke(); };
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#000'; ctx.lineWidth = width + 8; ctx.globalAlpha = 0.9; strand(0, 0, reach);
  ctx.strokeStyle = '#AFB7C2'; ctx.lineWidth = 1;
  for (let f = 0; f < nStr; f++) { ctx.globalAlpha = 0.45; strand((f / (nStr - 1)) * 2 - 1, 0, reach); }
  const t = u - U.that - 0.5; if (t > 0) { ctx.lineWidth = 2.2; ctx.globalAlpha = 1;
    for (let f = 0; f < nStr; f += 2) for (let j = 0; j < 40; j++) { const te = 1.6 * Math.log(1 + (j + hash(f, 7)) / 1.4); if (te > t) break;
      const v = 0.18 * Math.exp((t - te) / 1.6), s = 0.18 * 1.6 * (Math.exp((t - te) / 1.6) - 1); if (s > 1.1) continue; const len = Math.min(0.12, 0.02 + 0.03 * v);
      ctx.strokeStyle = INKS[1 + Math.floor(hash(f * 61 + j, 8) * 6)]; strand((f / (nStr - 1)) * 2 - 1, Math.max(0, s - len), Math.min(reach, s)); } }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  return (s: number) => { const d = s * L; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; return S[i]; };
};
const Readout: React.FC<{o?: number}> = ({o = 1}) => <g opacity={o}>
  <g stroke="#000" strokeWidth={8} style={{paintOrder: 'stroke'}}><Tag x={64} y={104} t="≈ 970 million" size={54} mono /></g>
  <Tag x={66} y={146} t="engineer-equivalents · start of 2028" size={24} c={K.mist} mono />
  <Tag x={66} y={196} t="United States: 340 million people" size={24} c="#F06A2A" mono />
</g>;
const KT: React.FC<React.ComponentProps<typeof Tag> & {o?: number}> = ({o = 1, ...p}) =>
  <g opacity={o} stroke="#000" strokeWidth={7} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
const useModel = () => useMemo(() => buildMind(20261223, 900, 1800, 40, true), []);
const useSpeck = () => useMemo(() => buildMind(2027, 60, 150, 120, true), []);
const modelR = (u: number) => 1 + 0.5 * Math.min(4, Math.floor(Math.max(0, u - U.building) / 1.2)) / 4;   // steps a size each 1.2 s
const jobSquare = (ctx: CanvasRenderingContext2D, u: number, speck: ReturnType<typeof buildMind>) => {
  if (u < U.start) return; const sq = snap((u - U.start) / 0.25); ctx.globalAlpha = sq; ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 1.5; ctx.fillStyle = '#000';
  ctx.fillRect(SQ.x - SQ.s / 2, SQ.y - SQ.s / 2, SQ.s, SQ.s); ctx.strokeRect(SQ.x - SQ.s / 2, SQ.y - SQ.s / 2, SQ.s, SQ.s); ctx.globalAlpha = 1;
  const land = snap((u - U.finish) / 0.3); if (land > 0) drawMind(ctx, speck, 3 + u, SQ.x, SQ.y, 30 * land);
};

// ============================================================================ HA
export const HallA: React.FC = () => {
  const u = useCurrentFrame() / FPS, model = useModel(), speck = useSpeck();
  const P = persp([-75, 105, 80], [30, 0, -50], 1602);
  const calm = smooth((u - U.inside) / 1.2);                 // the field calms as the work turns inward
  const canvas = useCanvas((ctx) => {
    drawCampus(ctx, P, u, {court: true, fieldA0: 0.85 - 0.35 * calm, fieldA: 0.6 - 0.3 * calm, solid: false, farMinds: true});
    if (u >= U.works) drawRelays(ctx, P, u, 10, 2.6);
    const M = P([CEN[0], 3, CEN[1]]);
    if (M && u >= U.building - 0.4) { const R = 70 * modelR(u) * snap((u - U.building + 0.4) / 0.5);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(M[0], M[1], R * 1.15, R * 0.8, 0, 0, 7); ctx.fill(); drawMind(ctx, model, 6 + u, M[0], M[1], R); }
    // the opening: near-right wall (x = x1), mid-span; the cable leaves it and curves round to the job square, then on, off-frame right
    if (u >= U.that) {
      const g = P([HL.x1, 1.2, (HL.z0 + HL.z1) / 2 + 6])!, src = P([HL.x1 - 14, 1, (HL.z0 + HL.z1) / 2 + 6])!;
      const at = cable(ctx, [[src[0], src[1]], [g[0], g[1]], [g[0] + 110, g[1] + 170], [1330, 790], [SQ.x - 40, SQ.y + 120], [SQ.x, SQ.y], [SQ.x + 120, SQ.y - 150], [W + 80, 260]], u);
      void at;
      jobSquare(ctx, u, speck);
    }
  }, [u]);
  const M = P([CEN[0], 3, CEN[1]]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    <Readout />
    {M && u >= U.next && <KT x={M[0] + 110} y={M[1] - 50} t="the next model" size={30} o={snap((u - U.next) / 0.3)} />}
    {u >= U.inside && (() => { const p = P([HL.x0, HL.h * 0.35, HL.z1])!; return <KT x={p[0] - 10} y={p[1] + 40} t="the labs" size={28} anchor="end" o={snap((u - U.inside) / 0.3)} />; })()}
    {u >= U.start && <><KT x={1880} y={SQ.y + 100} t="a skilled professional's job," size={26} anchor="end" /><KT x={1880} y={SQ.y + 134} t="start to finish" size={26} anchor="end" /></>}
  </Svg><Caption t="MOCK HA · simulation, typical run · 1 mark = 20,000 engineer-equivalents (work, not copies) · campus layout illustrative" /></AbsoluteFill>;
};

// ============================================================================ HB
export const HallB: React.FC = () => {
  const u = useCurrentFrame() / FPS, model = useModel(), speck = useSpeck();
  const s = 2.45, P = plan(200, 960 - HL.z1 * s, s);
  const calm = smooth((u - U.inside) / 1.2);
  const world = useMemo(() => { const r: [number, number, number][] = []; for (let i = 0; i < 2600; i++) { const a = hash(i, 1), b = hash(i, 2); const x = 1330 + 640 * Math.pow(a, 0.7), y = 80 + 940 * b; if (x < 1340 + 260 * Math.sin(b * 3.1) * 0.4) continue; r.push([x, y, hash(i, 3)]); } return r; }, []);
  const canvas = useCanvas((ctx) => {
    // the world outside the labs: a warm field of people's work (ember), quiet; brightens as the cable lands
    const lit = smooth((u - U.finish) / 0.6);
    for (const [x, y, k] of world) { ctx.fillStyle = ['#6d241c', '#ae2e1f', '#de531e', '#e46c26'][Math.floor(k * 4)]; ctx.globalAlpha = 0.45 + 0.35 * lit * k + 0.15 * Math.sin(u * 2 + k * 9); ctx.fillRect(x, y, 3.4, 3.4); }
    ctx.globalAlpha = 1;
    drawCampus(ctx, P, u, {court: true, fieldA0: 0.45 - 0.2 * calm, fieldA: 0.3 - 0.15 * calm, solid: false, farMinds: true});
    if (u >= U.works) drawRelays(ctx, P, u, 10, 2.6);
    const M = P([CEN[0], 0, CEN[1]])!;
    if (u >= U.building - 0.4) { const R = 42 * modelR(u) * snap((u - U.building + 0.4) / 0.5); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(M[0], M[1], R * 1.1, 0, 7); ctx.fill(); drawMind(ctx, model, 6 + u, M[0], M[1], R); }
    if (u >= U.that) {
      const g = P([HL.x1 + 3 * SPACE, 0, -1.5 * SPACE + HC_[1]])!;
      cable(ctx, [[g[0] - 40, g[1]], [g[0] + 30, g[1]], [g[0] + 150, g[1] - 60], [SQ.x - 140, SQ.y + 120], [SQ.x - SQ.s / 2 - 4, SQ.y]], u, 18, 16);
      jobSquare(ctx, u, speck);
    }
  }, [u]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    <Readout />
    {u >= U.next && (() => { const M = P([CEN[0], 0, CEN[1]])!; return <KT x={M[0] + 60} y={M[1] + 8} t="the next model" size={28} o={snap((u - U.next) / 0.3)} />; })()}
    {u >= U.inside && <KT x={200 + 3 * SPACE * 2.45} y={150} t="inside the labs" size={28} o={snap((u - U.inside) / 0.3)} />}
    <KT x={1900} y={60} t="outside the labs" size={26} c="#E8A64A" anchor="end" o={0.9} />
    {u >= U.start && <><KT x={SQ.x} y={SQ.y + 80} t="a skilled professional's job," size={26} anchor="middle" /><KT x={SQ.x} y={SQ.y + 114} t="start to finish" size={26} anchor="middle" /></>}
  </Svg><Caption t="MOCK HB · plan view · simulation, typical run · campus layout illustrative" /></AbsoluteFill>;
};

// ============================================================================ HC
export const HallC: React.FC = () => {
  const u = useCurrentFrame() / FPS, model = useModel(), speck = useSpeck();
  const k = smooth((u - U.that) / 2.2);                      // close -> high pull-back on "That changes"
  const lerp = (a: V, b: V): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const P = persp(lerp([-34, 48, 40], [-120, 190, 150]), lerp([26, 0, -30], [60, 0, -90]), 1300);
  const canvas = useCanvas((ctx) => {
    // Earth's warm limb on the horizon (heat = planet): appears with the pull-back
    if (k > 0) { const R = 2600, cx = 1300, cy = -R + 240 * k; const g = ctx.createRadialGradient(cx, cy, R - 90, cx, cy, R + 4);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, `rgba(174,46,31,${0.5 * k})`); g.addColorStop(0.97, `rgba(232,166,74,${0.95 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 7); ctx.fill(); }
    drawCampus(ctx, P, u, {court: true, fieldA0: 0.55, fieldA: 0.4, solid: true, farMinds: true}, k > 0.05 ? HALLS.length : 1);
    if (u >= U.works) drawRelays(ctx, P, u, 12, 3);
    const M = P([CEN[0], 3, CEN[1]]);
    if (M && u >= U.building - 0.4) { const R = (110 - 60 * k) * modelR(u) * snap((u - U.building + 0.4) / 0.5); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(M[0], M[1], R * 1.15, R * 0.85, 0, 0, 7); ctx.fill(); drawMind(ctx, model, 6 + u, M[0], M[1], R); }
    if (u >= U.that + 0.3) {
      const g = P([HL.x1, 1.2, (HL.z0 + HL.z1) / 2 + 6]), src = P([HL.x1 - 14, 1, (HL.z0 + HL.z1) / 2 + 6]);
      if (g && src) { cable(ctx, [[src[0], src[1]], [g[0], g[1]], [g[0] + 160, g[1] + 40], [SQ.x - 60, SQ.y + 40], [SQ.x, SQ.y], [SQ.x + 120, SQ.y - 200], [1600, 250 * k - 20]], u, 18, 14); }
      jobSquare(ctx, u, speck);
    }
  }, [u]);
  const M = P([CEN[0], 3, CEN[1]]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    <Readout />
    {M && u >= U.next && <KT x={M[0]} y={M[1] + 150 - 80 * k} t="the next model" size={32} anchor="middle" o={snap((u - U.next) / 0.3)} />}
    {u >= U.inside && k < 0.5 && <KT x={1860} y={1000} t="inside the labs" size={28} anchor="end" o={snap((u - U.inside) / 0.3) * (1 - 2 * k)} />}
    {u >= U.start && <><KT x={1880} y={SQ.y + 100} t="a skilled professional's job," size={26} anchor="end" /><KT x={1880} y={SQ.y + 134} t="start to finish" size={26} anchor="end" /></>}
  </Svg><Caption t="MOCK HC · simulation, typical run · campus layout illustrative" /></AbsoluteFill>;
};
export const HALL_FRAMES = Math.ceil(17.64 * FPS);
