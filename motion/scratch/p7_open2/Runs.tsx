// P7 opening v2 MOTION TESTS (docs/design_p7_open_v2.md). Scratch only: motion/src is read, never edited.
// L135 "The runs that went badly in the simulation mostly failed during the takeoff, when racing labs handed control to systems
// nobody could check. The slower failures build up over years." (L135 at Part 3.5 s, vo/P7/words.json).
// The film's learned run language (Part One premise, P2-011 Threads): one thread = one simulated future, leaving one "today"
// knot and running right on a linear calendar axis. Here: only the 4,948 Pact runs that went badly by 2040 (wargame v5,
// option B). A constant clock (1.7 simulated years a second) carries every thread forward; each thread ends at its own
// first-failure quarter. Inside that run's own takeoff window (SI -1 y .. SI +3 y) it SNAPS (a flash, a hard end); outside
// it FRAYS (its end thins out over a second, no flash). The broken end is cool if the run lost control, warm if people's
// decisions broke it (great-power war, nuclear use, power seizure, misuse). Each thread is brighter during its own takeoff,
// so the takeoff band rises out of the threads themselves.
//   T1 'pile':  rows in random order, so the bundle thins; each broken end drops into its calendar year's column below
//               (cool settles under warm), so the count by year builds as a silhouette: a spike in the takeoff, a low tail.
//   T2 'cliff': rows sorted by failure date, earliest at the bottom (P2-011's grammar: the void left behind IS the count),
//               the broken ends stay as coloured stubs along the void's edge. No second chart.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Caption, EMB, F_MACHINE, F_NARRATOR, FPS, H, MIST, STEEL, W, WHITE, cue, fade, hash, smooth, u01} from '../../src/p7/kit';
import D from './runs.json';

export type Variant = 'pile' | 'cliff';
export const AT = Math.round((5.7 - 0.73) * FPS) / FPS;              // P7-002 starts under the card's dissolve (p7/Card NEXT_IN)
export const END = 13.9;                                              // "Natural": the next shot
const C = {during: cue('L135', 'during'), takeoff: cue('L135', 'takeoff'), control: cue('L135', 'control'), check: cue('L135', 'check'),
  slower: cue('L135', 'slower'), years: cue('L135', 'years')};
const COOL = '#8FE3FF', COOL_HI = '#E8FBFF';                          // P2-011's "lost control" ink
const WARM = EMB.hot, WARM_HI = '#FFC49A';                            // ember: people's decisions
const TODAY = 2026 + 11.5 / 12, YEND = 2041.0;
const SPEED = 1.8, T27 = 5.5;                                        // simulated years per second; the clock passes 2027.0 at T27
const clock = (t: number) => Math.max(TODAY, Math.min(YEND, 2027 + SPEED * (t - T27)));
const tAt = (y: number) => T27 + (y - 2027) / SPEED;                  // Part time at which the clock reaches year y

const N = (D.q as number[]).length;
const RUN = (() => {
  const q = D.q as number[], k = D.k as number[], w = D.w as number[], s = D.s as number[];
  const e = new Float32Array(N), si = new Float32Array(N);
  for (let i = 0; i < N; i++) { e[i] = 2027 + q[i] / 4 + 0.03 + 0.19 * hash(i, 5); si[i] = s[i] / 100; }
  return {e, si, k, w, q};
})();
// takeoff occupancy: share of these runs inside their own takeoff window at year y (drawn as the band)
const occ = (y: number) => { let n = 0; for (let i = 0; i < N; i++) if (y >= RUN.si[i] - 1 && y <= RUN.si[i] + 3) n++; return n / N; };

type Geo = {PL: number; PR: number; PT: number; PB: number; BASE: number};
const GEO: Record<Variant, Geo> = {
  pile: {PL: 270, PR: 1690, PT: 280, PB: 560, BASE: 900},
  cliff: {PL: 270, PR: 1690, PT: 280, PB: 870, BASE: 882},
};
const PILE_S = 0.38;                                                  // px per run in the pile (711 runs in 2029 -> 284 px)

// row of each run: pile = random order (the bundle thins evenly), cliff = earliest failure at the bottom, loss of control
// first inside each quarter (so the void's edge is cool where control was lost)
const rows = (v: Variant) => {
  const idx = Array.from({length: N}, (_, i) => i);
  if (v === 'pile') idx.sort((a, b) => hash(a, 17) - hash(b, 17));
  else idx.sort((a, b) => RUN.q[a] - RUN.q[b] || (RUN.k[a] === 0 ? 0 : 1) - (RUN.k[b] === 0 ? 0 : 1) || RUN.e[a] - RUN.e[b]);
  const row = new Int32Array(N); idx.forEach((i, r) => { row[i] = r; });
  return row;
};
const ROW = {pile: rows('pile'), cliff: rows('cliff')};

const lerpHex = (stops: [number, string][]) => {
  const rgb = (h: string) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16));
  const L = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) { const x = v / 255; let k = 0; while (k < stops.length - 2 && x > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = Math.max(0, Math.min(1, (x - a) / (b - a))), A = rgb(ca), B = rgb(cb);
    for (let c = 0; c < 3; c++) L[v * 3 + c] = A[c] + (B[c] - A[c]) * u; }
  return L;
};
const LUT = lerpHex([[0, '#000000'], [0.2, '#15171C'], [0.45, '#545C6B'], [0.7, '#AFB7C2'], [0.88, '#E6E3DC'], [1, '#FFFFFF']]);   // steel -> paper: neutral threads
let BUF: Float32Array | null = null, IMG: ImageData | null = null;

const SNAP_FLASH = 0.45, FRAY = 0.9, FRAY_LEN = 0.55;                // s; s; years of thread that thin out in a fray

export const Runs: React.FC<{v: Variant}> = ({v}) => {
  const f = useCurrentFrame(), t = AT + f / FPS, G = GEO[v], row = ROW[v];
  const xp = (y: number) => G.PL + (y - TODAY) / (YEND - TODAY) * (G.PR - G.PL);
  const YC = (G.PT + G.PB) / 2, rowY = (r: number) => G.PB - (r + 0.5) / N * (G.PB - G.PT);
  const X0 = Math.ceil(xp(TODAY)), NX = Math.floor(xp(YEND)) - X0 + 1;
  const COL = useMemo(() => {
    const yr = new Float32Array(NX), fan = new Float32Array(NX), band = new Float32Array(NX);
    for (let j = 0; j < NX; j++) { const y = TODAY + (X0 + j - G.PL) / (G.PR - G.PL) * (YEND - TODAY); yr[j] = y; fan[j] = smooth(u01(y, TODAY, 2027.35)); }
    for (let j = 0; j < NX; j += 4) { const o = occ(yr[j]); for (let m = j; m < Math.min(NX, j + 4); m++) band[m] = o; }
    return {yr, fan, band};
  }, [v]); // eslint-disable-line
  // T1: when each broken end lands, and its place in its year's column
  const LAND = useMemo(() => {
    const tl = new Float32Array(N), rank = new Int32Array(N), col = new Int32Array(N);
    for (let i = 0; i < N; i++) { const tc = tAt(RUN.e[i]); tl[i] = RUN.w[i] ? tc + 0.5 : tc + 0.65; col[i] = Math.floor(RUN.e[i]) - 2027; }
    const by: number[][] = Array.from({length: 14}, () => []);
    for (let i = 0; i < N; i++) by[col[i]].push(i);
    for (const L of by) { L.sort((a, b) => tl[a] - tl[b]); L.forEach((i, r) => { rank[i] = r; }); }
    return {tl, rank, col};
  }, []);
  const ref = useRef<HTMLCanvasElement>(null);
  const off = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  const pen = clock(t);
  const cool = 1, warmDim = 1 - 0.6 * fade(t, C.control, C.control + 0.4) + 0.6 * fade(t, C.slower, C.slower + 0.5);   // "handed control": warm steps back

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // the takeoff band: the share of these runs inside their own takeoff window, year by year (soft, from the data)
    const bo = fade(t, C.during - 0.2, C.takeoff);
    if (bo > 0) for (let j = 0; j < NX; j += 2) { const a = 0.22 * bo * Math.pow(COL.band[j] / 0.91, 1.6); if (a < 0.004) continue;
      ctx.fillStyle = `rgba(175,183,194,${a})`; ctx.fillRect(X0 + j, G.PT - 40, 2, G.BASE - G.PT + 40); }
    // threads: density buffer, tone-mapped (P2-011's trail renderer, neutral ink)
    if (!BUF) BUF = new Float32Array(W * H); BUF.fill(0);
    const jPen = Math.min(NX - 1, Math.floor(xp(pen) - X0)), tw = 0.35 * t;
    for (let i = 0; i < N; i++) {
      const e = RUN.e[i], jE = xp(e) - X0, snapR = RUN.w[i] === 1, tc = tAt(e);
      // a fray thins its last FRAY_LEN years once the clock has passed it
      const fr = snapR ? 0 : u01(t, tc, tc + FRAY), jF = jE - FRAY_LEN * (G.PR - G.PL) / (YEND - TODAY);
      const jEnd = Math.min(jPen, Math.floor(jE));
      const y0 = rowY(row[i]), yk = YC + (hash(i, 6) - 0.5) * 14, g = 0.25 + 2.6 * Math.pow(hash(i, 11), 7);
      const amp = 1.2 + 4 * hash(i, 2), ph = 6.28 * hash(i, 3) + tw, frq = 0.9 + 1.4 * hash(i, 4), s0 = RUN.si[i] - 1, s1 = RUN.si[i] + 3;
      for (let j = 0; j <= jEnd; j++) {
        const y = COL.yr[j];
        const inW = smooth(u01(y, s0 - 0.25, s0 + 0.25)) * (1 - smooth(u01(y, s1 - 0.25, s1 + 0.25)));
        const head = 1 + 1.8 * Math.exp(-(jPen - j) / 16) * (pen < YEND - 0.01 ? 1 : 0);
        const taper = fr > 0 && j > jF ? 1 - fr * (j - jF) / (jE - jF) : 1;
        const wgt = g * (0.32 + 0.9 * inW) * head * taper;
        const yy = yk + (y0 - yk) * COL.fan[j] + amp * Math.sin(ph + frq * y) * COL.fan[j];
        const iy = yy | 0, fy = yy - iy, p = iy * W + X0 + j;
        BUF[p] += wgt * (1 - fy); BUF[p + W] += wgt * fy;
      }
    }
    if (!IMG) IMG = new ImageData(W, H);
    const d = IMG.data;
    for (let p = 0; p < W * H; p++) { const val = BUF[p]; if (val <= 0) { d[p * 4 + 3] = 0; continue; }
      const a = Math.min(255, Math.round(255 * (1 - Math.exp(-val * 0.07)))), q = a * 3;
      d[p * 4] = LUT[q]; d[p * 4 + 1] = LUT[q + 1]; d[p * 4 + 2] = LUT[q + 2]; d[p * 4 + 3] = 255; }
    off.getContext('2d')!.putImageData(IMG, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.55; ctx.drawImage(off, 0, 0);
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(off, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // the broken ends
    const cnt = new Float32Array(28);                                 // T1 pile: landed per year, [loc, other]
    for (let i = 0; i < N; i++) {
      const e = RUN.e[i], tc = tAt(e); if (t < tc) continue;
      const loc = RUN.k[i] === 0, snapR = RUN.w[i] === 1, dim = loc ? cool : warmDim;
      const x = xp(e), fan = smooth(u01(e, TODAY, 2027.35)), yk = YC + (hash(i, 6) - 0.5) * 14, y = yk + (rowY(row[i]) - yk) * fan;
      const fl = snapR ? Math.max(0, 1 - (t - tc) / SNAP_FLASH) : 0;
      if (v === 'cliff') {
        // the stub stays where the run broke: a flash for a snap, a slow tint for a fray
        const a = snapR ? 0.55 + 0.45 * fl : 0.55 * u01(t, tc, tc + FRAY);
        ctx.globalAlpha = a * dim; ctx.fillStyle = fl > 0.3 ? (loc ? COOL_HI : WARM_HI) : loc ? COOL : WARM;
        const s = 2 + 3.5 * fl, x0 = Math.max(xp(TODAY) + 2, x - 22); ctx.fillRect(x0, y - s / 2, x - x0 + s / 2, s);
        continue;
      }
      // pile: flash, then the end drops (snap: straight, gravity) or sinks (fray: slow), to the top of its year's column
      const c = LAND.col[i], tl = LAND.tl[i], cx0 = xp(2027 + c) + 6, cx1 = xp(2028 + c) - 6;
      const xx = Math.max(cx0 + 5, Math.min(cx1 - 5, x));
      if (t >= tl) { cnt[c * 2 + (loc ? 0 : 1)]++; continue; }
      const yTop = G.BASE - PILE_S * (LAND.rank[i] + 1);
      let yy: number, a: number;
      if (snapR) { const u = u01(t, tc + 0.12, tl); yy = y + (yTop - y) * u * u; a = 0.95; }
      else { const u = u01(t, tc + 0.2, tl); yy = y + (yTop - y) * smooth(u); a = 0.55 * u01(t, tc, tc + 0.3); }
      ctx.globalAlpha = a * dim; ctx.fillStyle = fl > 0.3 ? (loc ? COOL_HI : WARM_HI) : loc ? COOL : WARM;
      const s = (snapR ? 2.2 : 1.6) + 3 * fl, hw = snapR ? 6 : 4; ctx.fillRect(xx - hw, yy - s / 2, 2 * hw, s);
    }
    ctx.globalAlpha = 1;
    if (v === 'pile') {
      // the year columns: lost control settles under people's failures
      for (let c = 0; c < 14; c++) {
        const a = cnt[c * 2], b = cnt[c * 2 + 1]; if (a + b === 0) continue;
        const x0 = xp(2027 + c) + 6, w = xp(2028 + c) - 6 - x0;
        ctx.globalAlpha = 0.92 * cool; ctx.fillStyle = COOL; ctx.fillRect(x0, G.BASE - a * PILE_S, w, a * PILE_S);
        ctx.globalAlpha = 0.92 * warmDim; ctx.fillStyle = WARM; ctx.fillRect(x0, G.BASE - (a + b) * PILE_S, w, b * PILE_S);
      }
      ctx.globalAlpha = 1;
    }
    // the clock's front: a fine line
    if (pen > 2027 && pen < YEND - 0.01) { ctx.strokeStyle = 'rgba(245,230,222,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xp(pen), G.PT - 30); ctx.lineTo(xp(pen), G.BASE); ctx.stroke(); }
  }, [f, v]); // eslint-disable-line

  // ---- type ----
  const ax = fade(t, AT, AT + 0.6), k = 1 + 0.025 * u01(t, AT, END);
  const peak = xp(2030.2), mono = (x: number, y: number, s: string, c: string, o = 1, size = 20, anchor: 'start' | 'middle' | 'end' = 'start') =>
    <text x={x} y={y} fill={c} fontFamily={F_MACHINE} fontSize={size} opacity={o} textAnchor={anchor}>{s}</text>;
  const axisY = v === 'pile' ? G.BASE : G.PB + 12;
  const nLoc = 2826;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '40% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g opacity={ax}>
          <line x1={xp(TODAY)} x2={G.PR} y1={axisY} y2={axisY} stroke={MIST} strokeWidth={1} opacity={0.7} />
          {Array.from({length: 15}, (_, i) => 2027 + i).map((y) => <g key={y}>
            <line x1={xp(y)} x2={xp(y)} y1={axisY} y2={axisY + 9} stroke={MIST} />
            {[2027, 2030, 2035, 2040].includes(y) && mono(xp(y), axisY + 34, String(y), MIST, 1, 20, 'middle')}</g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={G.PT - 50} y2={axisY + 9} stroke={WHITE} strokeDasharray="3 5" opacity={0.45} />
          {mono(xp(TODAY) - 4, G.PT - 60, 'today · Dec 2026', MIST, 1, 20)}
          {mono(G.PR, G.PT - 60, 'simulated →', MIST, 0.8, 20, 'end')}
        </g>
        {/* the takeoff (spoken), over the band's peak */}
        <text x={peak} y={G.PT - 16} fill={STEEL} fontFamily={F_NARRATOR} fontWeight={300} fontSize={40} style={{fontStretch: '125%'}} textAnchor="middle"
          opacity={fade(t, C.takeoff - 0.1, C.takeoff + 0.35)}>the takeoff</text>
        {v === 'pile' && <g opacity={fade(t, C.control, C.control + 0.4)}>
          <line x1={G.PL - 14} x2={G.PL - 14} y1={G.BASE} y2={G.BASE - 293 * PILE_S} stroke={COOL} strokeWidth={2} />
          {mono(G.PL - 26, G.BASE - 293 * PILE_S / 2 + 2, 'lost', COOL, 1, 24, 'end')}
          {mono(G.PL - 26, G.BASE - 293 * PILE_S / 2 + 28, 'control', COOL, 1, 24, 'end')}
        </g>}
        {v === 'pile' && <g opacity={fade(t, C.slower, C.slower + 0.4)}>
          {mono(G.PL - 26, G.BASE - (516 - 223 / 2) * PILE_S + 6, 'war · seizure', WARM, 1, 18, 'end')}
        </g>}
        {v === 'cliff' && <g opacity={fade(t, C.control, C.control + 0.4)}>
          <text x={xp(2030.9)} y={G.PB - 70} fill={COOL} fontFamily={F_NARRATOR} fontWeight={300} fontSize={36} style={{fontStretch: '125%'}}>lost control</text>
          {mono(xp(2030.9), G.PB - 38, `first, in ${nLoc.toLocaleString('en-US')} of the ${N.toLocaleString('en-US')}`, COOL, 0.85, 20)}
        </g>}
        {/* the slower failures (spoken), along the tail */}
        <text x={xp(2034.6)} y={v === 'pile' ? G.BASE - 150 : G.PB - 330} fill={WHITE} fontFamily={F_NARRATOR} fontWeight={300} fontSize={36}
          style={{fontStretch: '125%'}} opacity={fade(t, C.slower, C.slower + 0.4)}>the slower failures</text>
        <text x={xp(2034.6)} y={(v === 'pile' ? G.BASE - 150 : G.PB - 330) + 44} fill={MIST} fontFamily={F_NARRATOR} fontWeight={300} fontSize={30}
          style={{fontStretch: '125%'}} opacity={fade(t, C.years - 0.1, C.years + 0.3)}>over years</text>
      </svg>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 40, opacity: fade(t, AT + 0.3, AT + 1.0)}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 56, color: WHITE}}>The runs that went badly</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>{`${N.toLocaleString('en-US')} of 10,000 simulated futures · each thread ends where that run first went badly`}</div>
    </div>
    <Caption o={fade(t, AT + 0.3, AT + 1.0)} t={`Simulation (wargame v5), Pact arm, judged to 2040: the ${N.toLocaleString('en-US')} runs that went badly, each to its first failure (cool: loss of control, ${nLoc.toLocaleString('en-US')}; warm: war, nuclear use, power seizure, misuse) · takeoff: 1 year before to 3 after each run's own superintelligence; 2,901 (59%) failed inside it · not a forecast`} />
  </AbsoluteFill>;
};
