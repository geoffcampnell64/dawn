// ======================= P7-002 · L135 "The runs that went badly in the simulation mostly failed during the takeoff, when racing
// labs handed control to systems nobody could check. The slower failures build up over years." (Geoff picked T1, 11 Dec;
// docs/design_p7_open_v2.md). The film's run language (Part One premise, P2-011 Threads): one thread = one simulated future,
// leaving the "today" knot on a linear calendar axis. Here only the 4,948 Pact runs that went badly by 2040 (wargame v5, option B;
// data/wg5_pact_bad.json via tools/data/export_wg5_pact_bad.py). A constant clock carries every thread forward; each ends at its
// own first-failure quarter. Inside that run's own takeoff window (SI -1 y .. SI +3 y) it SNAPS (a flash, a hard end); outside it
// FRAYS (its end thins out, no flash). Either way its whole trail then dims out, so the field thins as runs end. The broken end
// (cool = lost control, P2-011's ink; ember = war, nuclear use, power seizure, misuse) drops into its calendar year's column
// below, loss of control settling under the rest: the count by year builds as a silhouette, a spike in the takeoff, a low tail.
// Each thread is brighter during its own takeoff, and the band behind is the share of runs inside their window at each date.
// Beats (Part s): card dissolving 4.96-5.97 · threads leave the knot 5.45 · "mostly failed during the takeoff" 5.58-7.42 the
// burst (2027 -> 2031.6 by 8.0) · "takeoff" 6.70 label · "control" 8.62 people's failures step back, "lost control" · "slower"
// 11.34 they return, "the slower failures" · "years" 12.86 "over years" · the clock reaches 2041 at 13.07; last ends land ~13.7.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Caption, EMB, F_MACHINE, F_NARRATOR, FPS, H, MIST, STEEL, W, W7, WHITE, cue, fade, hash, smooth, u01} from './kit';
import D from './wg5_pact_bad.json';
import {SimTag} from '../lib/SimTag';
import W7pts from '../../../vo/P7/warp.json';
import {makeWarp} from '../lib/warp';

const COOL = '#8FE3FF', COOL_HI = '#E8FBFF';                          // P2-011's "lost control" ink
const WARM = EMB.hot, WARM_HI = '#FFC49A';                            // ember: people's decisions
const TODAY = 2026 + 11.5 / 12, YEND = 2041.0;
const SPEED = 1.85, T27 = 5.5;                                        // simulated years per second (constant); 2027.0 at T27 (old Part seconds)
// paced narration (12 Dec): the clock was timed on the old Part timeline; it now runs through the warp (W7, and its inverse W7i)
const W7i = makeWarp((W7pts as number[][]).map(([o, n]) => [n, o]));
const clock = (t: number) => Math.max(TODAY, Math.min(YEND, 2027 + SPEED * (W7i(t) - T27)));
const tAt = (y: number) => W7(T27 + (y - 2027) / SPEED);              // Part time at which the clock reaches year y
const PL = 270, PR = 1690, PT = 280, PB = 560, BASE = 840, PILE_S = 0.38;   // G9 (11 Dec (2)): BASE 900 -> 840, axis years end above y 880;   // threads above, the year columns below (711 runs -> 270 px)
const xp = (y: number) => PL + (y - TODAY) / (YEND - TODAY) * (PR - PL);
const YC = (PT + PB) / 2;
const SNAP_FLASH = 0.45, FRAY = 0.9, FRAY_LEN = 0.55, DEAD = 0.1;    // s; s; years that thin out in a fray; what is left of an ended trail

const N = (D.q as number[]).length;
const RUN = (() => {
  const q = D.q as number[], k = D.k as number[], w = D.w as number[], s = D.s as number[];
  const e = new Float32Array(N), si = new Float32Array(N), row = new Int32Array(N);
  for (let i = 0; i < N; i++) { e[i] = 2027 + q[i] / 4 + 0.03 + 0.19 * hash(i, 5); si[i] = s[i] / 100; }
  const idx = Array.from({length: N}, (_, i) => i).sort((a, b) => hash(a, 17) - hash(b, 17));   // random rows: the field thins evenly
  idx.forEach((i, r) => { row[i] = r; });
  return {e, si, k, w, row};
})();
const NLOC = RUN.k.filter((k) => k === 0).length, NIN = RUN.w.filter((w) => w === 1).length;
const C27 = (() => { let a = 0, b = 0; for (let i = 0; i < N; i++) if (RUN.e[i] < 2028) { if (RUN.k[i] === 0) a++; else b++; } return [a, b]; })();
const rowY = (r: number) => PB - (r + 0.5) / N * (PB - PT);
// when each broken end lands, and its place in its year's column
const LAND = (() => {
  const tl = new Float32Array(N), rank = new Int32Array(N), col = new Int32Array(N);
  for (let i = 0; i < N; i++) { const tc = tAt(RUN.e[i]); tl[i] = RUN.w[i] ? tc + 0.5 : tc + 0.6; col[i] = Math.floor(RUN.e[i]) - 2027; }
  const by: number[][] = Array.from({length: 14}, () => []);
  for (let i = 0; i < N; i++) by[col[i]].push(i);
  for (const L of by) { L.sort((a, b) => tl[a] - tl[b]); L.forEach((i, r) => { rank[i] = r; }); }
  return {tl, rank, col};
})();
const X0 = Math.ceil(xp(TODAY)), NX = Math.floor(xp(YEND)) - X0 + 1;
const COL = (() => {
  const yr = new Float32Array(NX), fan = new Float32Array(NX), band = new Float32Array(NX);
  for (let j = 0; j < NX; j++) { const y = TODAY + (X0 + j - PL) / (PR - PL) * (YEND - TODAY); yr[j] = y; fan[j] = smooth(u01(y, TODAY, 2027.35)); }
  for (let j = 0; j < NX; j += 4) { let n = 0; const y = yr[j]; for (let i = 0; i < N; i++) if (y >= RUN.si[i] - 1 && y <= RUN.si[i] + 3) n++;
    for (let m = j; m < Math.min(NX, j + 4); m++) band[m] = n / N; }
  return {yr, fan, band};
})();
const lerpHex = (stops: [number, string][]) => {
  const rgb = (h: string) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16));
  const L = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) { const x = v / 255; let k = 0; while (k < stops.length - 2 && x > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = Math.max(0, Math.min(1, (x - a) / (b - a))), A = rgb(ca), B = rgb(cb);
    for (let c = 0; c < 3; c++) L[v * 3 + c] = A[c] + (B[c] - A[c]) * u; }
  return L;
};
const LUT = lerpHex([[0, '#000000'], [0.2, '#15171C'], [0.45, '#545C6B'], [0.7, '#AFB7C2'], [0.88, '#E6E3DC'], [1, '#FFFFFF']]);   // neutral threads
let BUF: Float32Array | null = null, IMG: ImageData | null = null;

export const Failures: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const C = useMemo(() => ({during: cue('L135', 'during'), takeoff: cue('L135', 'takeoff'), control: cue('L135', 'control'),
    slower: cue('L135', 'slower'), years: cue('L135', 'years')}), []);
  const ref = useRef<HTMLCanvasElement>(null);
  const off = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  const pen = clock(t);
  const warmDim = 1 - 0.6 * fade(t, C.control, C.control + 0.4) + 0.6 * fade(t, C.slower, C.slower + 0.5);   // "handed control": warm steps back

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // the takeoff band: the share of these runs inside their own takeoff window, year by year
    const bo = fade(t, C.during - 0.2, C.takeoff);
    if (bo > 0) for (let j = 0; j < NX; j += 2) { const a = 0.22 * bo * Math.pow(COL.band[j] / 0.91, 1.6); if (a < 0.004) continue;
      ctx.fillStyle = `rgba(175,183,194,${a})`; ctx.fillRect(X0 + j, PT - 40, 2, BASE - PT + 40); }
    // threads: density buffer, tone-mapped (P2-011's trail renderer, neutral ink). An ended thread's whole trail dims to DEAD.
    if (!BUF) BUF = new Float32Array(W * H); BUF.fill(0);
    const jPen = Math.min(NX - 1, Math.floor(xp(pen) - X0)), tw = 0.35 * t, run = pen < YEND - 0.01 ? 1 : 0;
    for (let i = 0; i < N; i++) {
      const e = RUN.e[i], jE = xp(e) - X0, snapR = RUN.w[i] === 1, tc = tAt(e);
      const fr = snapR ? 0 : u01(t, tc, tc + FRAY), jF = jE - FRAY_LEN * (PR - PL) / (YEND - TODAY);
      const life = 1 - (1 - DEAD) * smooth(u01(t, tc + (snapR ? 0.1 : 0.4), tc + (snapR ? 0.8 : 1.4)));
      const jEnd = Math.min(jPen, Math.floor(jE));
      const y0 = rowY(RUN.row[i]), yk = YC + (hash(i, 6) - 0.5) * 14, g = life * (0.25 + 2.6 * Math.pow(hash(i, 11), 7));
      const amp = 1.2 + 4 * hash(i, 2), ph = 6.28 * hash(i, 3) + tw, frq = 0.9 + 1.4 * hash(i, 4), s0 = RUN.si[i] - 1, s1 = RUN.si[i] + 3;
      for (let j = 0; j <= jEnd; j++) {
        const y = COL.yr[j];
        const inW = smooth(u01(y, s0 - 0.25, s0 + 0.25)) * (1 - smooth(u01(y, s1 - 0.25, s1 + 0.25)));
        const head = 1 + 1.8 * Math.exp(-(jPen - j) / 16) * run;
        const taper = fr > 0 && j > jF ? 1 - fr * (j - jF) / (jE - jF) : 1;
        const wgt = g * (0.5 + 0.7 * inW) * head * taper;
        const yy = yk + (y0 - yk) * COL.fan[j] + amp * Math.sin(ph + frq * y) * COL.fan[j];
        const iy = yy | 0, fy = yy - iy, p = iy * W + X0 + j;
        BUF[p] += wgt * (1 - fy); BUF[p + W] += wgt * fy;
      }
    }
    if (!IMG) IMG = new ImageData(W, H);
    const d = IMG.data;
    for (let p = 0; p < W * H; p++) { const val = BUF[p]; if (val <= 0) { d[p * 4 + 3] = 0; continue; }
      const a = Math.min(255, Math.round(255 * (1 - Math.exp(-val * 0.09)))), q = a * 3;
      d[p * 4] = LUT[q]; d[p * 4 + 1] = LUT[q + 1]; d[p * 4 + 2] = LUT[q + 2]; d[p * 4 + 3] = 255; }
    off.getContext('2d')!.putImageData(IMG, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.55; ctx.drawImage(off, 0, 0);
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(off, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // the broken ends: flash, then drop (snap: straight, gravity) or sink (fray: slow) to the top of their year's column
    const cnt = new Float32Array(28);
    for (let i = 0; i < N; i++) {
      const e = RUN.e[i], tc = tAt(e); if (t < tc) continue;
      const loc = RUN.k[i] === 0, snapR = RUN.w[i] === 1, dim = loc ? 1 : warmDim, c = LAND.col[i], tl = LAND.tl[i];
      if (t >= tl) { cnt[c * 2 + (loc ? 0 : 1)]++; continue; }
      const x = xp(e), fan = smooth(u01(e, TODAY, 2027.35)), yk = YC + (hash(i, 6) - 0.5) * 14, y = yk + (rowY(RUN.row[i]) - yk) * fan;
      const fl = snapR ? Math.max(0, 1 - (t - tc) / SNAP_FLASH) : 0;
      const cx0 = xp(2027 + c) + 6, cx1 = xp(2028 + c) - 6, xx = Math.max(cx0 + 5, Math.min(cx1 - 5, x));
      const yTop = BASE - PILE_S * (LAND.rank[i] + 1);
      let yy: number, a: number;
      if (snapR) { const u = u01(t, tc + 0.12, tl); yy = y + (yTop - y) * u * u; a = 0.95; }
      else { const u = u01(t, tc + 0.2, tl); yy = y + (yTop - y) * smooth(u); a = 0.55 * u01(t, tc, tc + 0.3); }
      ctx.globalAlpha = a * dim; ctx.fillStyle = fl > 0.3 ? (loc ? COOL_HI : WARM_HI) : loc ? COOL : WARM;
      const s = (snapR ? 2.2 : 1.6) + 3 * fl, hw = snapR ? 6 : 4; ctx.fillRect(xx - hw, yy - s / 2, 2 * hw, s);
    }
    // the year columns: lost control settles under people's failures
    for (let c = 0; c < 14; c++) {
      const a = cnt[c * 2], b = cnt[c * 2 + 1]; if (a + b === 0) continue;
      const x0 = xp(2027 + c) + 6, w = xp(2028 + c) - 6 - x0;
      // lift (#109): the piles carry the threads' light: a soft glow behind each and a lit top edge, cool loss of control under warm
      ctx.save(); ctx.filter = 'blur(10px)'; ctx.globalAlpha = 0.45; ctx.fillStyle = COOL; ctx.fillRect(x0, BASE - a * PILE_S, w, a * PILE_S);
      ctx.globalAlpha = 0.45 * warmDim; ctx.fillStyle = WARM; ctx.fillRect(x0, BASE - (a + b) * PILE_S, w, b * PILE_S); ctx.restore();
      const gC = ctx.createLinearGradient(0, BASE - a * PILE_S, 0, BASE); gC.addColorStop(0, COOL); gC.addColorStop(1, 'rgba(20,60,80,0.9)');
      ctx.globalAlpha = 0.92; ctx.fillStyle = gC; ctx.fillRect(x0, BASE - a * PILE_S, w, a * PILE_S);
      ctx.globalAlpha = 0.92 * warmDim; ctx.fillStyle = WARM; ctx.fillRect(x0, BASE - (a + b) * PILE_S, w, b * PILE_S);
      ctx.globalAlpha = 0.7 * warmDim; ctx.fillStyle = '#FFE2C4'; ctx.fillRect(x0, BASE - (a + b) * PILE_S, w, 2);
    }
    ctx.globalAlpha = 1;
    // the clock's front: a fine line
    if (pen > 2027 && pen < YEND - 0.01) { ctx.strokeStyle = 'rgba(245,230,222,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xp(pen), PT - 30); ctx.lineTo(xp(pen), BASE); ctx.stroke(); }
  }, [f]); // eslint-disable-line

  // ---- type ----
  const ax = fade(t, at, at + 0.6), k = 1 + 0.025 * u01(t, at, C.years + 1);
  const mono = (x: number, y: number, s: string, c: string, o = 1, size = 20, anchor: 'start' | 'middle' | 'end' = 'start') =>
    <text x={x} y={y} fill={c} fontFamily={F_MACHINE} fontSize={size} opacity={o} textAnchor={anchor}>{s}</text>;
  const n = (v: number) => v.toLocaleString('en-US');
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '40% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g opacity={ax}>
          <line x1={xp(TODAY)} x2={PR} y1={BASE} y2={BASE} stroke={MIST} strokeWidth={1} opacity={0.7} />
          {Array.from({length: 15}, (_, i) => 2027 + i).map((y) => <g key={y}>
            <line x1={xp(y)} x2={xp(y)} y1={BASE} y2={BASE + 9} stroke={MIST} />
            {[2027, 2030, 2035, 2040].includes(y) && mono(xp(y), BASE + 34, String(y), MIST, 1, 20, 'middle')}</g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT - 50} y2={BASE + 9} stroke={WHITE} strokeDasharray="3 5" opacity={0.45} />
          {mono(xp(TODAY) - 4, PT - 60, 'Dec 2026 · today', MIST, 1, 20)}
          {mono(PR, PT - 60, 'simulated →', MIST, 0.8, 20, 'end')}
        </g>
        <text x={xp(2030.2)} y={PT - 16} fill={STEEL} fontFamily={F_NARRATOR} fontWeight={300} fontSize={40} style={{fontStretch: '125%'}} textAnchor="middle"
          opacity={fade(t, C.takeoff - 0.1, C.takeoff + 0.35)}>the takeoff</text>
        <g opacity={fade(t, C.control, C.control + 0.4)}>
          <line x1={PL - 14} x2={PL - 14} y1={BASE} y2={BASE - C27[0] * PILE_S} stroke={COOL} strokeWidth={2} />
          {mono(PL - 26, BASE - C27[0] * PILE_S / 2 - 4, 'lost', COOL, 1, 24, 'end')}
          {mono(PL - 26, BASE - C27[0] * PILE_S / 2 + 22, 'control', COOL, 1, 24, 'end')}
        </g>
        {mono(PL - 26, BASE - (C27[0] + C27[1] / 2) * PILE_S + 6, 'war · seizure', WARM, fade(t, C.slower, C.slower + 0.4), 18, 'end')}
        <text x={xp(2034.6)} y={BASE - 150} fill={WHITE} fontFamily={F_NARRATOR} fontWeight={300} fontSize={36}
          style={{fontStretch: '125%'}} opacity={fade(t, C.slower, C.slower + 0.4)}>the slower failures</text>
        <text x={xp(2034.6)} y={BASE - 106} fill={MIST} fontFamily={F_NARRATOR} fontWeight={300} fontSize={30}
          style={{fontStretch: '125%'}} opacity={fade(t, C.years - 0.1, C.years + 0.3)}>over years</text>
      </svg>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 40, opacity: fade(t, at + 0.3, at + 1.0)}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 56, color: WHITE}}>The runs that went badly</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>{`${n(N)} of 10,000 simulated futures · each thread ends where that run first went badly`}</div>
    </div>
    <Caption top={146} o={fade(t, at + 0.3, at + 1.0)} since={t - at - 0.3} t={`Simulation, the Pact's policies, judged to 2040: ${n(N)} runs went badly (cool: loss of control, ${n(NLOC)}; warm: war, nuclear use, power seizure, misuse) · takeoff: 1 year before to 3 after each run's superintelligence; ${n(NIN)} (${Math.round(100 * NIN / N)}%) failed inside it · not a forecast`} />
    <SimTag at={1.0} />
  </AbsoluteFill>;
};
