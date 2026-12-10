// SCRATCH (docs/novelty_audit.md §3 #2): P2-011 racing beat as RUN THREADS on a linear time axis. Not the film's shot.
// L41 "In the simulation, runs where labs and governments simply raced lost control nearly half the time." (92.51 -> 98.93 Part s)
// Every one of the 10,000 real v5 'no action' runs is a hairline from today (Dec 2026) to the end of 2040. A pen sweeps left to
// right; a run that loses control of AI stops at its real loss quarter with a cool tick (machine = cool). Rows are ordered so the
// lost runs sit at the bottom, earliest first: the void the cut threads leave IS the count lost by each date (a survival shape,
// linear axes). Data: noact_loc.json from data/wargame/v5/data/outcomes.csv.gz (loss_of_control_q, loc_any_2040 = 1): 4,548.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, W, H} from '../../src/lib/theme';
import {Caption, hash, smooth, snap, u01} from '../../src/p2a/kit';
import D from './noact_loc.json';

const AT = 92.51;
const C_SIM = 93.0, C_RUNS = 93.8, C_LOST = 96.12, C_NEARLY = 96.91, C_HALF = 97.23;
const TODAY = 2026 + 11.5 / 12, END = 2041.0;
const PL = 190, PR = 1560, PT = 300, PB = 860;
const xp = (y: number) => PL + (y - TODAY) / (END - TODAY) * (PR - PL);
const N = 10000;
const COOL = '#8FE3FF', COOL_D = '#3FA7C9', THREAD = '244,244,240', STEEL = '#AFB7C2', MIST = '#A8895C', WHITE = '#F5E6DE';

// rows: bottom = lost runs, earliest loss first; above them the runs that kept control, in run order
const ROWS = (() => {
  const q = D.q as number[], lost: [number, number][] = [], kept: number[] = [];
  q.forEach((v, i) => (v >= 0 ? lost.push([v + hash(i, 5) * 0.999, i]) : kept.push(i)));
  lost.sort((a, b) => a[0] - b[0]);
  // end year of each row (bottom row first): mid-quarter of the loss; kept runs run to the end of 2040
  const end = new Float32Array(N), run = new Int32Array(N);
  lost.forEach(([v, i], r) => { end[r] = 2027 + Math.floor(v) / 4 + 0.03 + 0.19 * (v % 1); run[r] = i; });
  kept.forEach((i, k) => { end[lost.length + k] = END; run[lost.length + k] = i; });
  return {end, run, NL: lost.length};
})();
const rowY = (r: number) => PB - (r + 0.5) / N * (PB - PT);
const lostBy = (y: number) => { let n = 0; for (let r = 0; r < ROWS.NL; r++) if (ROWS.end[r] <= y) n++; return n; };

export const Threads: React.FC = () => {
  const t = AT + useCurrentFrame() / FPS;
  const pen = TODAY + (END - TODAY) * smooth(u01(t, C_RUNS, C_HALF + 0.2));   // the pen reaches 2040 as "half" lands
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#050405'; ctx.fillRect(0, 0, W, H);
    // threads: one hairline per run, a slow living wobble so they read as fibres; very faint each (they crowd ~16 to a pixel row)
    const grow = snap(u01(t, C_SIM, C_RUNS));
    for (let r = 0; r < N; r++) {
      const y0 = rowY(r), e = Math.min(ROWS.end[r], pen), i = ROWS.run[r];
      if (e <= TODAY) continue;
      const bright = hash(i, 11) < 0.04;
      ctx.strokeStyle = `rgba(${THREAD},${(bright ? 0.2 : 0.016) * grow})`; ctx.lineWidth = bright ? 0.8 : 1;
      const amp = 3 + 6 * hash(i, 2), ph = 6.28 * hash(i, 3), fr = 0.9 + 1.4 * hash(i, 4);
      ctx.beginPath();
      for (let x = TODAY; x <= e + 1e-6; x = Math.min(e, x + 0.5)) {
        const X = xp(x), Y = y0 + amp * Math.sin(ph + fr * x + 0.35 * t) * (x - TODAY) / (END - TODAY);
        x === TODAY ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
        if (x >= e) break;
      }
      ctx.stroke();
    }
    // the cut: each lost run ends in a small cool tick at its loss quarter, bright for a moment when the pen passes, then settled
    for (let r = 0; r < ROWS.NL; r++) {
      const e = ROWS.end[r]; if (e > pen) break;
      const age = (pen - e) / 1.2, flash = Math.max(0, 1 - age);
      ctx.fillStyle = flash > 0.02 ? COOL : COOL_D; ctx.globalAlpha = 0.55 + 0.45 * flash;
      ctx.fillRect(xp(e) - 0.5, rowY(r) - 1.5, 1.6 + 2 * flash, 3);
    }
    ctx.globalAlpha = 1;
    // pen
    if (pen < END - 0.01 && t > C_RUNS) { ctx.strokeStyle = 'rgba(245,230,222,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xp(pen), PT - 14); ctx.lineTo(xp(pen), PB + 6); ctx.stroke(); }
  }, [t]); // eslint-disable-line

  const ax = snap(u01(t, AT, AT + 0.5)), lab = smooth(u01(t, C_LOST, C_LOST + 0.5)), pct = snap(u01(t, C_HALF, C_HALF + 0.3));
  const n30 = lostBy(2031.0), nPen = lostBy(pen);
  const yLost = PB - ROWS.NL / N * (PB - PT);
  const years = Array.from({length: 14}, (_, k) => 2027 + k);
  return <AbsoluteFill style={{background: '#050405'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * u01(t, AT, 98.93)})`, transformOrigin: '45% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g opacity={ax}>
          <line x1={PL} x2={PR} y1={PB + 8} y2={PB + 8} stroke={MIST} strokeWidth={1} opacity={0.7} />
          {years.map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={PB + 8} y2={PB + 18} stroke={MIST} />
            {[2027, 2030, 2035, 2040].includes(y) && <text x={xp(y)} y={PB + 44} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{y}</text>}</g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT - 30} y2={PB + 18} stroke={WHITE} strokeDasharray="3 5" opacity={0.55} />
          <text x={xp(TODAY) - 6} y={PT - 40} fill={MIST} fontFamily={F_MACHINE} fontSize={20}>today · Dec 2026</text>
        </g>
        {/* the void = runs lost by each date: one direct label on its steep part */}
        <g opacity={lab * snap(u01(pen, 2031.0, 2031.3))}>
          <line x1={xp(2031.0)} x2={xp(2031.0)} y1={PB - n30 / N * (PB - PT)} y2={PB} stroke={COOL} strokeWidth={1} strokeDasharray="2 4" opacity={0.8} />
          <text x={xp(2031.0) + 12} y={PB - 24} fill={COOL} fontFamily={F_MACHINE} fontSize={22}>{n30.toLocaleString('en-US')} lost by the end of 2030</text>
        </g>
        {/* right bracket at 2040: lost (cool) and kept (steel) */}
        <g opacity={lab}>
          <line x1={PR + 18} x2={PR + 18} y1={yLost} y2={PB} stroke={COOL} strokeWidth={2} />
          <line x1={PR + 12} x2={PR + 18} y1={yLost} y2={yLost} stroke={COOL} strokeWidth={2} /><line x1={PR + 12} x2={PR + 18} y1={PB} y2={PB} stroke={COOL} strokeWidth={2} />
          <line x1={PR + 18} x2={PR + 18} y1={PT} y2={yLost - 8} stroke={STEEL} strokeWidth={1} opacity={0.6} />
          <text x={PR + 36} y={PT + 30} fill={STEEL} fontFamily={F_MACHINE} fontSize={22}>{(N - ROWS.NL).toLocaleString('en-US')} kept control</text>
          <text x={PR + 36} y={PT + 58} fill={STEEL} fontFamily={F_MACHINE} fontSize={22} opacity={0.8}>to the end of 2040</text>
          <text x={PR + 36} y={yLost + 36} fill={COOL} fontFamily={F_MACHINE} fontSize={22}>{Math.min(nPen, ROWS.NL).toLocaleString('en-US')} lost control</text>
          <text x={PR + 36} y={yLost + 64} fill={COOL} fontFamily={F_MACHINE} fontSize={22}>of AI by 2040</text>
          <text x={PR + 32} y={yLost + 150} fill={COOL} fontFamily={F_NARRATOR} fontWeight={300} fontSize={84} style={{fontStretch: '125%'}} opacity={pct}>45%</text>
          <text x={PR + 36} y={yLost + 186} fill={COOL} fontFamily={F_MACHINE} fontSize={20} opacity={pct * 0.85}>nearly half</text>
        </g>
      </svg>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>In the simulation: labs and governments race</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>one hairline = one simulated future, from today to 2040 · a tick where it lost control of AI</div>
    </div>
    <Caption t="Simulation (wargame v5), 'no action' arm: all 10,000 runs · loss of control of AI by the end of 2040 (any route): 4,548 runs, 45.5% · lost runs ordered by date, at the bottom · not a forecast" />
  </AbsoluteFill>;
};
