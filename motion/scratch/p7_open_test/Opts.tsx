// MOTION TESTS (copy of scratch/p7_open/Opts.tsx, retimed to the +2.5 s hold before L135: L135 now starts at Part 3.5 s).
// Changes from the mocks: END follows the line ('years' + 0.4 s); C's paper is anchored on the words (SI -1 y passes the pen 0.44 s after
// 'racing', as in the mock) and runs at 1.5 simulated years a second, so the cool quake spans 'handed control to systems nobody could check'.
// SCRATCH MOCKS (docs/design_p7_open.md): three options for P7-002, the opening of Part Seven under L135
// "The runs that went badly in the simulation mostly failed during the takeoff, when racing labs handed control to systems
// nobody could check. The slower failures build up over years." Not the film's shot; motion/src is only read.
// Frame 0 = Part time AT (P7-002's start under the card's dissolve); every time below is a Part second (cue() on vo/P7).
//  A "Where they fail": the real failure profile (wargame v5, Pact, 4,948 bad runs to 2040), years from each run's SI, stacked
//    lost control (cool) under wars / nuclear use / seizures (warm). Terra-style chart, pen draws left to right, never back.
//  B "Out of the loop": the mechanism. A lab's decision loop drawn as a control diagram; the machine's own loop speeds up,
//    the approval is handed from people to a system, the people's report line thins to a formality. Illustrative.
//  C "The seismogram": the same real profile as a two-pen chart recorder; paper at constant speed, one stroke per quarter,
//    stroke height = runs that first failed that quarter. The cool pen's quake lands on "handed control ... nobody could".
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {INKS} from '../../src/abstract/Neural';
import {Caption, EMB, FPS, Lab, LINE, MIST, STEEL, WHITE, cue, fade, hash, lerp, smooth, snap, u01, useCanvas} from '../../src/p7/kit';
import prof from '../p7_open/fail_profile.json';

export const AT = Math.round((5.7 - 0.73) * FPS) / FPS;            // NEXT_IN (p7/Card, cardout/CardExit)
export const END = 13.9;
export const FRAMES = Math.round((END - AT) * FPS);
const useP = () => AT + useCurrentFrame() / FPS;
const COOL = '#00D4FF';                                             // DRIFT (p2a/kit, p7/Code): the ink of lost control in this film
const WARM = EMB.ember;
const C = {takeoff: cue('L135', 'takeoff'), racing: cue('L135', 'racing'), handed: cue('L135', 'handed'), control: cue('L135', 'control'),
  systems: cue('L135', 'systems'), nobody: cue('L135', 'nobody'), check: cue('L135', 'check'), slower: cue('L135', 'slower'), years: cue('L135', 'years')};

type Bin = {d: number; loc: number; war: number; nuc: number; sei: number; mis: number};
const P = prof as {bad: number; in_takeoff: number; loc_first: number; before_lo: number; before_loc: number; lo: number; hi: number; bins: Bin[]};
const other = (b: Bin) => b.war + b.nuc + b.sei + b.mis;
const pct = (n: number) => `${Math.round(100 * n / P.bad)}%`;
const fmt = (n: number) => n.toLocaleString('en-GB');
const SRC = `Simulation (wargame v5, Pact arm, 10,000 runs, judged to 2040): the first failure of each of the ${fmt(P.bad)} runs that went badly, by quarter, in years from that run's superintelligence`;

// ============================================ A · Where they fail ============================================
export const OptA: React.FC = () => {
  const t = useP();
  const X0 = 230, X1 = 1700, BASE = 840, TOP = 360, YMAX = 250;
  const xs = (d: number) => X0 + (d - P.lo) / (P.hi - P.lo) * (X1 - X0), ys = (v: number) => BASE - v / YMAX * (BASE - TOP);
  // the pen: to the end of the takeoff by "handed", held through "check", then on through the tail on "slower failures"
  const pen = t < C.handed ? lerp(P.lo, 3, smooth(u01(t, AT + 0.1, C.handed))) : t < C.slower ? 3 : lerp(3, P.hi, smooth(u01(t, C.slower, C.years + 0.4)));
  const k = lerp(1, 1.04, u01(t, AT, END));                           // slow push, never back
  const cv = useCanvas((ctx) => {
    ctx.translate(960, 600); ctx.scale(k, k); ctx.translate(-960, -600);
    // takeoff band
    const bo = fade(t, AT + 0.3, AT + 0.9);
    ctx.fillStyle = `rgba(175,183,194,${0.07 * bo})`; ctx.fillRect(xs(-1), TOP - 30, xs(3) - xs(-1), BASE - TOP + 30);
    // grid + axis
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
    for (const v of [100, 200]) { ctx.beginPath(); ctx.moveTo(X0, ys(v)); ctx.lineTo(X1, ys(v)); ctx.stroke(); }
    ctx.strokeStyle = LINE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, BASE); ctx.lineTo(X1, BASE); ctx.stroke();
    for (let d = -3; d <= 13; d++) { ctx.beginPath(); ctx.moveTo(xs(d), BASE); ctx.lineTo(xs(d), BASE + (d === 0 ? 18 : 8)); ctx.stroke(); }
    // the stacked steps, up to the pen
    const bw = xs(P.lo + 0.25) - xs(P.lo);
    for (const b of P.bins) {
      if (b.d >= pen) break;
      const u = Math.min(1, (pen - b.d) / 0.25), x = xs(b.d), w = bw * u;
      ctx.fillStyle = COOL; ctx.globalAlpha = 0.9; ctx.fillRect(x, ys(b.loc), w, BASE - ys(b.loc));
      ctx.fillStyle = WARM; ctx.fillRect(x, ys(b.loc + other(b)), w, ys(b.loc) - ys(b.loc + other(b)));
      ctx.globalAlpha = 1;
    }
    // dashed outline (simulation)
    ctx.setLineDash([7, 6]); ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.beginPath();
    let first = true;
    for (const b of P.bins) { if (b.d >= pen) break; const x = xs(b.d), x2 = xs(Math.min(pen, b.d + 0.25)), y = ys(b.loc + other(b));
      if (first) { ctx.moveTo(x, BASE); first = false; } ctx.lineTo(x, y); ctx.lineTo(x2, y); }
    ctx.stroke(); ctx.setLineDash([]);
    // pen head
    if (pen < P.hi) { ctx.fillStyle = WHITE; ctx.fillRect(xs(pen) - 1, TOP - 10, 2, BASE - TOP + 10); }
  }, [t]);
  const o59 = fade(t, C.racing, C.racing + 0.5), oLoc = fade(t, C.control, C.control + 0.5), oTail = fade(t, C.slower + 0.3, C.slower + 0.9);
  const sx = (x: number) => (x - 960) * k + 960, sy = (y: number) => (y - 600) * k + 600;
  const tailN = P.bad - P.in_takeoff;
  return <AbsoluteFill style={{background: '#000'}}>
    {cv}
    <Lab x={110} y={70} t="The runs that went badly" size={46} o={fade(t, AT, AT + 0.6)} />
    <Lab x={110} y={132} t={`${fmt(P.bad)} of 10,000 simulated futures · when each one first failed`} size={22} mono c={MIST} o={fade(t, AT + 0.2, AT + 0.8)} />
    <Lab x={sx(410)} y={sy(250)} t="the takeoff" size={30} c={STEEL} o={fade(t, AT + 0.3, AT + 0.9)} />
    <Lab x={sx(410)} y={sy(286)} t={`${pct(P.in_takeoff)} failed here`} size={44} o={o59} />
    <Lab x={sx(xs(3) + 30)} y={sy(ys(150))} t={`lost control: ${pct(P.loc_first)}`} size={34} c={COOL} o={oLoc} />
    <Lab x={sx(xs(3) + 30)} y={sy(ys(150) + 44)} t="handed to systems nobody could check" size={22} mono c={COOL} o={oLoc} />
    <Lab x={sx(xs(3) + 30)} y={sy(ys(85))} t={`wars, nuclear use, power seizures`} size={22} mono c={WARM} o={fade(t, C.nobody, C.nobody + 0.5)} />
    <Lab x={sx(xs(5.2))} y={sy(ys(115))} t={`the slower failures: ${pct(tailN)}, over years`} size={34} o={oTail} />
    <Lab x={sx(xs(0))} y={sy(BASE + 26)} center t="superintelligence" size={20} mono c={MIST} o={fade(t, AT + 0.2, AT + 0.8)} />
    {[-2, 4, 6, 8, 10, 12].map((d) => <Lab key={d} x={sx(xs(d)) - 8} y={sy(BASE + 26)} t={d > 0 ? `+${d}` : `${d}`} size={20} mono c={MIST} o={fade(t, AT + 0.2, AT + 0.8)} />)}
    <Lab x={sx(X1)} y={sy(BASE + 58)} t="years after superintelligence (each run's own)" size={20} mono c={MIST} right o={fade(t, AT + 0.2, AT + 0.8)} />
    <Lab x={sx(X0) - 12} y={sy(ys(200)) - 12} t="200 runs a quarter" size={18} mono c={MIST} right o={fade(t, AT + 0.2, AT + 0.8)} />
    <Caption t={`${SRC} · ${P.before_lo} earlier failures off the left edge`} o={fade(t, AT + 0.3, AT + 0.8)} />
  </AbsoluteFill>;
};

// ============================================ B · Out of the loop ============================================
// Nodes: PEOPLE (the lab's staff, ember squares), SYSTEMS (the AI systems, ink squares that multiply), WORLD (what they act on).
// Outer loop (people's): people -> approve -> systems -> act -> world -> report -> people. Inner loop (the systems' own):
// systems -> act -> world -> measure -> systems, whose pulses speed up until they are a solid stream.
type Pt = [number, number];
const along = (pts: Pt[], u: number): Pt => {
  const L: number[] = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let s = ((u % 1) + 1) % 1 * tot;
  for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const f = s / L[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } s -= L[i]; }
  return pts[pts.length - 1];
};
const poly = (ctx: CanvasRenderingContext2D, pts: Pt[]) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.stroke(); };
export const OptB: React.FC = () => {
  const t = useP();
  const PE: Pt = [400, 330], SY: Pt = [960, 700], WO: Pt = [1520, 330], MON: Pt = [800, 560];
  // the handover: the approval's source moves from people to a monitoring system on "handed control"
  const hand = snap(u01(t, C.handed, C.control + 0.4));
  const src: Pt = [lerp(PE[0], MON[0], hand), lerp(PE[1] + 40, MON[1], hand)];
  const approve: Pt[] = [src, [src[0], SY[1]], [SY[0] - 90, SY[1]]];
  const act: Pt[] = [[SY[0] + 90, SY[1]], [WO[0], SY[1]], [WO[0], WO[1] + 40]];
  const report: Pt[] = [[WO[0] - 40, WO[1]], [PE[0] + 40, PE[1]]];
  const measure: Pt[] = [[WO[0] - 40, WO[1] + 60], [WO[0] - 40, SY[1] - 80], [SY[0] + 40, SY[1] - 80], [SY[0] + 40, SY[1] - 30]];
  // machine pace: actions per human check, 1 -> ~1,000,000 (illustrative), exponential from "racing" to "check"
  const lg = 6 * smooth(u01(t, C.racing - 0.4, C.check));
  const ratio = Math.pow(10, lg);
  const weak = fade(t, C.nobody, C.check + 0.3);
  const k = lerp(1, 0.93, smooth(u01(t, C.slower, END)));
  const nSys = Math.round(6 + 140 * u01(lg, 0, 6));
  const cv = useCanvas((ctx) => {
    ctx.translate(960, 540); ctx.scale(k, k); ctx.translate(-960, -540);
    ctx.lineWidth = 2; ctx.lineJoin = 'miter';
    // people's loop: approve (ember until handed over, then cool), act (steel), report (ember, thinning to a dashed formality)
    ctx.strokeStyle = hand > 0.5 ? COOL : WARM; poly(ctx, approve);
    ctx.strokeStyle = STEEL; poly(ctx, act);
    ctx.globalAlpha = 1 - 0.7 * weak; ctx.strokeStyle = WARM; if (weak > 0.2) ctx.setLineDash([6, 14]); poly(ctx, report); ctx.setLineDash([]); ctx.globalAlpha = 1;
    // where the people's approval used to come from: a dashed steel ghost after the handover
    if (hand > 0.5) { ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.35; ctx.setLineDash([4, 10]); poly(ctx, [[PE[0], PE[1] + 40], [PE[0], SY[1]], [MON[0] - 14, SY[1]]]); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    // the systems' own loop
    ctx.strokeStyle = COOL; ctx.globalAlpha = 0.55; poly(ctx, measure); ctx.globalAlpha = 1;
    // pulses. People's pace: one lap of the outer loop every 3.2 s (slower still once only summaries arrive)
    const outer: Pt[] = [[PE[0], PE[1] + 40], ...approve, ...act, ...report];
    const up = ((t - AT) / 3.2) % 1; const p = along(outer, up);
    ctx.fillStyle = WARM; ctx.fillRect(p[0] - 7, p[1] - 7, 14, 14);
    // machine pace: pulses on the inner loop (act + measure); dense enough becomes a stream
    const inner: Pt[] = [...act, [WO[0] - 40, WO[1] + 60], ...measure.slice(1)];
    const n = Math.min(160, Math.round(1 + ratio / 40));
    const v = 0.3 + 0.9 * lg;                                           // laps per second
    ctx.fillStyle = COOL;
    for (let i = 0; i < n; i++) { const q = along(inner, (t - AT) * v + i / n); ctx.fillRect(q[0] - 4, q[1] - 4, 8, 8); }
    // nodes: people (5 ember squares), the monitoring system (after the handover), the systems (ink squares that multiply), the world
    for (let i = 0; i < 5; i++) { ctx.fillStyle = WARM; ctx.fillRect(PE[0] - 60 + i * 26, PE[1] - 10 + (i % 2) * 18, 16, 16); }
    if (hand > 0) { ctx.globalAlpha = hand; ctx.strokeStyle = COOL; ctx.lineWidth = 2; ctx.strokeRect(MON[0] - 12, MON[1] - 12, 24, 24); ctx.globalAlpha = 1; }
    for (let i = 0; i < nSys; i++) {
      const a = hash(i, 3) * Math.PI * 2, r = 14 + Math.sqrt(hash(i, 7)) * (26 + nSys * 0.55);
      const x = SY[0] + Math.cos(a) * r * 1.5 + Math.sin(t * 1.3 + i) * 2, y = SY[1] + 70 + Math.sin(a) * r * 0.55;
      ctx.fillStyle = INKS[i % INKS.length]; ctx.fillRect(x - 4, y - 4, 8, 8);
    }
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1.5; ctx.strokeRect(WO[0] - 20, WO[1] - 20, 40, 40);
  }, [t]);
  const sx = (x: number) => (x - 960) * k + 960, sy = (y: number) => (y - 540) * k + 540;
  const yr = Math.floor(lerp(2030, 2040, u01(t, C.slower + 0.2, END)));
  const m10 = Math.pow(10, Math.floor(lg)), rTxt = fmt(Math.round(ratio / m10) * m10);
  return <AbsoluteFill style={{background: '#000'}}>
    {cv}
    <Lab x={sx(PE[0] - 60)} y={sy(PE[1] - 70)} t="the lab's people" size={30} c={WARM} />
    <Lab x={sx(PE[0] - 60)} y={sy(PE[1] + 40)} t="nominally in charge" size={20} mono c={WARM} o={fade(t, C.control, C.control + 0.5)} />
    <Lab x={sx(SY[0])} y={sy(SY[1] + 150 + nSys * 0.2)} t="its AI systems" size={30} c={STEEL} center />
    <Lab x={sx(WO[0] - 20)} y={sy(WO[1] - 70)} t="chips · code · money · labs" size={22} mono c={STEEL} />
    <Lab x={sx(src[0] + 14)} y={sy(470)} t={hand > 0.5 ? 'approved by a system' : 'approve'} size={22} mono c={hand > 0.5 ? COOL : WARM} />
    <Lab x={sx(960)} y={sy(290)} t={weak > 0.5 ? 'reports: summaries, a formality' : 'report'} size={22} mono c={WARM} center o={1 - 0.3 * weak} />
    <Lab x={sx(1240)} y={sy(500)} t="the systems' own loop" size={22} mono c={COOL} o={fade(t, C.racing, C.racing + 0.5)} center />
    <Lab x={110} y={70} t="Handed control" size={46} o={fade(t, AT, AT + 0.6)} />
    <Lab x={110} y={132} t={`actions per human check: ${rTxt}`} size={26} mono c={COOL} o={fade(t, C.racing, C.racing + 0.4)} />
    <Lab x={1810} y={70} t={String(yr)} size={30} mono c={MIST} right o={fade(t, C.slower, C.slower + 0.5)} />
    <Caption t="Illustrative: how loss of control happens in the simulation's failure runs (racing labs). Not data." o={fade(t, AT + 0.3, AT + 0.8)} />
  </AbsoluteFill>;
};

// ============================================ C · The seismogram ============================================
export const OptC: React.FC = () => {
  const t = useP();
  const XP = 1560, PXY = 93, SPEED = 1.5;                             // pen x; px per simulated year; years per second (constant)
  const tau = -1 + (t - (C.racing + 0.44)) * SPEED;                   // the year under the pen (SI -1 y just after 'racing')
  const xd = (d: number) => XP - (tau - d) * PXY;                     // paper x of year d
  const Y1 = 410, Y2 = 760, A = 0.8;                                  // channel baselines; px per run
  const cv = useCanvas((ctx) => {
    // chart paper: ruling fixed in y, year lines moving with the paper
    ctx.fillStyle = '#0B0A09'; ctx.fillRect(0, 210, 1920, 750);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let y = 230; y <= 940; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); }
    for (let d = Math.ceil(tau - 20); d <= tau; d++) { const x = xd(d); ctx.strokeStyle = d === 0 ? 'rgba(245,230,222,0.45)' : 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x, 210); ctx.lineTo(x, 960); ctx.stroke(); }
    // the takeoff, on the paper
    const a0 = Math.max(xd(-1), -10), a1 = Math.min(xd(3), XP);
    if (a1 > a0) { ctx.fillStyle = 'rgba(175,183,194,0.08)'; ctx.fillRect(a0, 210, a1 - a0, 750); }
    // baselines
    ctx.strokeStyle = LINE; ctx.lineWidth = 1;
    for (const y of [Y1, Y2]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(XP, y); ctx.stroke(); }
    // traces: one stroke per quarter, alternating up/down, height = runs that first failed that quarter
    const trace = (val: (b: Bin) => number, y0: number, ink: string): number => {
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.lineJoin = 'miter'; ctx.beginPath();
      let x = xd(P.lo), y = y0, started = false, tip = y0;
      ctx.moveTo(Math.max(x, -20), y0);
      P.bins.forEach((b, i) => {
        const dm = b.d + 0.125; if (dm > tau) return;
        x = xd(dm); y = y0 - (i % 2 ? 1 : -1) * A * val(b);
        if (x > -40) { ctx.lineTo(x, y); started = true; }
        tip = y;
      });
      // to the pen tip, partway into the current quarter
      const i = Math.floor((tau - P.lo) / 0.25);
      const b = P.bins[Math.max(0, Math.min(P.bins.length - 1, i))];
      const f = ((tau - P.lo) / 0.25) % 1, yn = y0 - (i % 2 ? 1 : -1) * A * val(b);
      const yt = lerp(tip, yn, f > 0.5 ? 1 : f * 2);
      ctx.lineTo(XP, yt); if (started || true) ctx.stroke();
      return yt;
    };
    const t1 = trace((b) => b.loc, Y1, COOL), t2 = trace(other, Y2, WARM);
    // the pens: steel arms from a carriage on the right
    ctx.strokeStyle = STEEL; ctx.lineWidth = 2;
    for (const [y0, yt] of [[Y1, t1], [Y2, t2]]) { ctx.beginPath(); ctx.moveTo(1700, y0); ctx.lineTo(XP + 6, yt); ctx.stroke(); ctx.fillStyle = STEEL; ctx.fillRect(XP - 3, yt - 3, 6, 6); }
    ctx.fillStyle = '#1A1714'; ctx.fillRect(1700, 220, 24, 730);
    // amplitude scale: 100 runs
    ctx.strokeStyle = MIST; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1760, Y1 - 50 * A); ctx.lineTo(1760, Y1 + 50 * A); ctx.stroke();
  }, [t]);
  // cumulative shares so far (of all bad runs)
  let cl = P.before_loc, co = P.before_lo - P.before_loc; for (const b of P.bins) { if (b.d + 0.125 > tau) break; cl += b.loc; co += other(b); }
  const tk = xd(1), o59 = fade(t, C.nobody, C.nobody + 0.5);
  const yrLab = (d: number) => (d === 0 ? 'superintelligence' : d > 0 ? `+${d} yr` : `${d} yr`);
  return <AbsoluteFill style={{background: '#000'}}>
    {cv}
    <Lab x={110} y={70} t="The runs that went badly" size={46} o={fade(t, AT, AT + 0.6)} />
    <Lab x={110} y={132} t={`${fmt(P.bad)} of 10,000 simulated futures · the first failure of each, as it happened`} size={22} mono c={MIST} o={fade(t, AT + 0.2, AT + 0.8)} />
    {[-2, 0, 3, 6, 9, 12].filter((d) => d <= tau && xd(d) > 40).map((d) => <Lab key={d} x={xd(d) + 6} y={922} t={yrLab(d)} size={18} mono c={d === 0 ? WHITE : MIST} />)}
    {tau > -1 && <Lab x={Math.max(xd(-1), 20) + 8} y={222} t="the takeoff" size={28} c={STEEL} />}
    <Lab x={Math.max(xd(-1), 20) + 190} y={214} t={`${pct(P.in_takeoff)} of failures`} size={38} o={o59 * (tau > 3 ? 1 : 0)} />
    <Lab x={36} y={Y1 - 200} t="lost control" size={34} c={COOL} o={fade(t, AT + 0.3, AT + 0.8)} />
    <Lab x={36} y={Y1 - 158} t="to systems nobody could check" size={22} mono c={COOL} o={fade(t, C.systems, C.systems + 0.5)} />
    <Lab x={36} y={Y2 - 150} t="wars, nuclear use, power seizures" size={30} c={WARM} o={fade(t, AT + 0.3, AT + 0.8)} />
    <Lab x={1890} y={Y1 + 60} t={pct(cl)} size={40} c={COOL} right />
    <Lab x={1890} y={Y2 + 70} t={pct(co)} size={40} c={WARM} right />
    <Lab x={1890} y={Y2 + 118} t="of the bad runs, so far" size={18} mono c={MIST} right />
    <Lab x={1772} y={Y1 - 12} t="100 runs" size={16} mono c={MIST} right />
    <Lab x={xd(6.5)} y={Y2 - 130} t="the slower failures, over years" size={34} o={fade(t, C.slower + 0.2, C.slower + 0.8)} />
    <Caption t={`${SRC} · one stroke per quarter, height = runs · ${P.before_lo} earlier failures counted, not drawn`} o={fade(t, AT + 0.3, AT + 0.8)} />
  </AbsoluteFill>;
};
