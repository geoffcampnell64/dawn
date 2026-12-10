// P4-003+004 (L91 "Today the world's data centres draw ... About a quarter of it goes to AI."). One continuous unit chart,
// 1 dot = 1 GW (about one large power station). The data centres' sliver (IEA: 415 TWh in 2024 ~ 47 GW) -> the world's
// electricity fills in behind it (Ember: ~30,900 TWh generated in 2024 ~ 3.5 TW) -> a terawatt is one block of 1,000 dots
// (held) -> the simulation adds dots quarter by quarter to end-2040 (17.4 TW) with the AI band on top (4.35 TW, 25%).
// Numbers: p4/sim.json = wargame v5, Pact typical run that went well (run 4316). On screen only what is said; exact values in the source line.
// Filled dots = measured; open rings = simulation (the dot grammar of "solid vs dashed"). Steel = neutral quantity (TW);
// the AI band is in the minds' inks and stays alive (it twinkles in held-then-snapped epochs). Linear throughout; the only
// camera move is one continuous zoom-out.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import sim from './sim.json';
import {FPS, H, STEEL, W, fade, hash, lerp, smooth, snap, useT} from './kit';

const S = sim as [number, number, number, number][];           // [year, world TW, AI TW, compute x]
const DC = 47, TODAY_N = 3520;                                  // data centres 2024 (GW); world generation 2024 (GW)
const P = 6.4, BC = 40, BR = 25, G = 24, NB = 18, PER = 6;      // pitch, block cols/rows, gap, blocks, blocks per row
const BW = BC * P, BH = BR * P, X0 = (W - (PER * BW + (PER - 1) * G)) / 2, Y0 = 318;
const slot = (i: number): [number, number] => {
  const b = Math.floor(i / 1000), j = i % 1000;
  return [X0 + (b % PER) * (BW + G) + (j % BC) * P + P / 2, Y0 + Math.floor(b / PER) * (BH + G) + Math.floor(j / BC) * P + P / 2];
};
const blockXY = (b: number): [number, number] => [X0 + (b % PER) * (BW + G), Y0 + Math.floor(b / PER) * (BH + G)];
const simAt = (y: number, k: 1 | 2) => {
  if (y <= S[0][0]) return S[0][k];
  for (let i = 0; i < S.length - 1; i++) if (y <= S[i + 1][0]) return lerp(S[i][k], S[i + 1][k], (y - S[i][0]) / (S[i + 1][0] - S[i][0]));
  return S[S.length - 1][k];
};
const END = S[S.length - 1];                                    // 2040.75: the last quarter of 2040

// camera keyframes: [time, scale, centre x, centre y] in chart space
const CAM: [number, number, number, number][] = [
  [12.96, 3.3, X0 + BW / 2, Y0 + BH / 2],
  [17.91, 3.3, X0 + BW / 2, Y0 + BH / 2],
  [20.65, 1.62, X0 + (4 * BW + 3 * G) / 2, Y0 + BH / 2 + 20],
  [26.09, 1.62, X0 + (4 * BW + 3 * G) / 2, Y0 + BH / 2 + 20],
  [30.05, 1.0, W / 2, H / 2],
];
const cam = (s: number) => {
  let i = 0; while (i < CAM.length - 1 && s > CAM[i + 1][0]) i++;
  if (i === CAM.length - 1) return CAM[i].slice(1) as [number, number, number];
  const [t0, k0, x0, y0] = CAM[i], [t1, k1, x1, y1] = CAM[i + 1], u = smooth((s - t0) / (t1 - t0));
  // zoom in log space so the move reads as one steady pull-back
  return [Math.exp(lerp(Math.log(k0), Math.log(k1), u)), lerp(x0, x1, u), lerp(y0, y1, u)] as [number, number, number];
};

export const Units: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [k, cx, cy] = cam(s);
  const toS = (x: number, y: number): [number, number] => [(x - cx) * k + W / 2, (y - cy) * k + H / 2];
  // the year the simulation has reached, and the counts it implies
  const yr = lerp(2027, END[0], smooth((s - 26.19) / 3.6));
  const simOn = s >= 26.19;
  const total = simOn ? Math.max(TODAY_N, Math.round(simAt(yr, 1) * 1000)) : TODAY_N;
  const ai = simOn ? Math.max(DC, Math.round(simAt(yr, 2) * 1000)) : DC;
  const world = fade(s, 17.65, 17.91);                                     // the world's electricity starts filling
  const fillN = s < 17.65 ? 0 : Math.round(lerp(DC, TODAY_N, smooth((s - 17.65) / 2.3)));
  const slide = smooth((s - 18.72) / 1.4);                                // the data-centre sliver slides to the top of the stack
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const r = P * 0.36, lw = 1.1 / k + 0.25;
    // block frames: faint once the world arrives; the first one brightens on "a terawatt"
    const tw = fade(s, 21.7, 22.2) * (1 - 0.55 * fade(s, 25.74, 26.76));
    for (let b = 0; b < NB; b++) {
      const [bx, by] = blockXY(b), lit = b === 0 ? tw : 0;
      const shown = b * 1000 < (simOn ? total : Math.max(fillN, 1)) || (b < 16 && simOn);
      if (!shown && !(b === 0)) continue;
      ctx.strokeStyle = lit > 0 ? `rgba(245,230,222,${0.25 + 0.75 * lit})` : 'rgba(175,183,194,0.22)';
      ctx.lineWidth = (lit > 0 ? 2.2 : 1) / k; ctx.setLineDash(b * 1000 >= TODAY_N ? [6 / k, 5 / k] : []);
      ctx.strokeRect(bx - P * 0.3, by - P * 0.3, BW + P * 0.6 - P * 0.4, BH + P * 0.6 - P * 0.4);
    }
    ctx.setLineDash([]);
    // steel: the world's electricity (measured to TODAY_N, simulated beyond)
    const nSteel = simOn ? total - ai : Math.max(0, fillN - DC);
    for (let i = 0; i < nSteel; i++) {
      const [x, y] = slot(i), sim = i >= TODAY_N - (simOn ? 0 : DC);
      if (!sim) { ctx.fillStyle = STEEL; ctx.globalAlpha = 0.78; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
      else { ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.85; ctx.lineWidth = lw; ctx.strokeRect(x - r + lw / 2, y - r + lw / 2, 2 * r - lw, 2 * r - lw); }
    }
    // ink: data centres, later AI's share, always on top of the stack; alive in held-then-snapped epochs
    const ep = Math.floor(s / 0.7);
    const base = simOn ? total - ai : (fillN === 0 ? 0 : Math.round(lerp(0, fillN - DC, slide)));
    const nInk = simOn ? ai : DC;
    for (let q = 0; q < nInk; q++) {
      const i = base + q, [x, y] = slot(i);
      let px = x, py = y;
      if (!simOn && fillN > 0 && slide < 1) { const [ox, oy] = slot(q); px = lerp(ox, x, slide); py = lerp(oy, y, slide); }
      const cl = Math.floor(q / 60), stray = hash(q, 77) > 0.86;
      const c = INKS[1 + Math.floor(hash(stray ? q * 13 : cl, stray ? Math.floor(ep / 2) : 5) * (INKS.length - 1))];
      const tw2 = 0.75 + 0.25 * snap(((s % 0.7) / 0.7 - hash(q, ep) * 0.6) / 0.2) * (hash(q * 3, ep) > 0.85 ? 1 : 0);
      const sim = simOn && i >= TODAY_N;
      ctx.globalAlpha = tw2;
      if (!sim) { ctx.fillStyle = c; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); }
      else { ctx.strokeStyle = c; ctx.lineWidth = lw * 1.2; ctx.strokeRect(px - r + lw / 2, py - r + lw / 2, 2 * r - lw, 2 * r - lw); }
    }
    ctx.globalAlpha = 1;
    // "a tenth of a terawatt": the first 100 slots outlined (only while the sliver is alone)
    const tenth = fade(s, 15.46, 15.96) * (1 - fade(s, 17.57, 18.02));
    if (tenth > 0) {
      const [ax, ay] = slot(0), [bx2, by2] = slot(99), x0 = ax - P / 2, y0 = ay - P / 2;
      ctx.strokeStyle = `rgba(245,230,222,${tenth})`; ctx.lineWidth = 1.5 / k; ctx.setLineDash([5 / k, 4 / k]);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + BW, y0); ctx.lineTo(x0 + BW, y0 + 2 * P); ctx.lineTo(bx2 + P / 2, y0 + 2 * P);
      ctx.lineTo(bx2 + P / 2, by2 + P / 2); ctx.lineTo(x0, by2 + P / 2); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }, [f]); // eslint-disable-line

  // labels, placed in screen space from chart space
  const [dx, dy] = toS(X0 + 10 * P, Y0 + 2 * P);
  const lDC = fade(s, 13.67, 14.34) * (1 - fade(s, 17.57, 17.91));
  const [tx, ty] = toS(X0 + BW, Y0 + 2.5 * P);
  const [b1x, b1y] = toS(X0 + BW / 2, Y0 + BH);
  const lW = fade(s, 19.42, 19.82) * (1 - fade(s, 25.48, 26.19));
  const [wx, wy] = toS(X0 + 3.52 * (BW + G) - G, Y0 + BH);
  const lTW = fade(s, 21.84, 22.3) * (1 - fade(s, 25.48, 26.19));
  const l15 = fade(s, 29.6, 30.35), l4 = fade(s, 32.25, 33.15), lAI = fade(s, 35.21, 35.79);
    const [qx, qy] = toS(X0, Y0);
  const [q2x] = toS(X0 + 3.52 * (BW + G) - G, 0);
  const bA = Math.floor((END[1] - END[2]) * 1000 / 1000), bZ = Math.floor((END[1] * 1000 - 1) / 1000);       // blocks holding AI's dots at the end
  const [a0x] = toS(blockXY(bA)[0], 0), [a1x] = toS(blockXY(bZ)[0] + BW, 0), [, rowB] = toS(0, Y0 + 3 * (BH + G) - G);
  const yearShown = simOn ? (yr >= END[0] - 0.01 ? 'end of 2040' : String(Math.floor(yr))) : '2024';
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={lDC}>
        <Tag x={dx} y={dy + 120} t="the world's data centres" size={40} />
        <Tag x={dx} y={dy + 160} t="about 47 GW · 47 dots" size={24} c={K.mist} mono />
      </g>
      <g opacity={tenth(s)}><Tag x={tx + 18} y={ty + 8} t="a tenth of a terawatt" size={26} mono c={K.white} /></g>
      <g opacity={lW}>
        <Tag x={wx} y={wy - BH * k - 56} t="all the world's electricity" size={34} anchor="end" />
        <Tag x={wx} y={wy - BH * k - 24} t="about 3.5 TW · data centres 1–2% of it" size={22} c={K.mist} mono anchor="end" />
      </g>
      <g opacity={lTW}>
        <Tag x={b1x} y={b1y + 52} t="1 terawatt = 1,000 dots" size={30} anchor="middle" />
        <Tag x={b1x} y={b1y + 84} t="about a thousand large power stations" size={21} anchor="middle" c={K.mist} mono />
      </g>
      {/* the year counter; once the count is done it gives way to the total (the grid is full, so the total sits here) */}
      {simOn && <g opacity={fade(s, 26.02, 26.48)}>
        <g opacity={1 - l15}><Tag x={W - 110} y={196} t={yearShown} size={44} anchor="end" mono />
          <Tag x={W - 110} y={226} t="simulation" size={20} anchor="end" c={K.mist} mono /></g>
        <g opacity={l15}><Tag x={W - 110} y={196} t="about 17 TW" size={44} anchor="end" />
          <Tag x={W - 110} y={226} t="end of 2040 · simulation" size={20} anchor="end" c={K.mist} mono /></g>
      </g>}
      <g opacity={l4}>
        <path d={`M${qx},${qy - 14} V${qy - 26} H${q2x} V${qy - 14}`} fill="none" stroke={K.white} strokeWidth={1.5} />
        <Tag x={(qx + q2x) / 2} y={qy - 40} t="today: about 3.5 TW" size={22} anchor="middle" c={K.mist} mono />
        <Tag x={W - 110} y={qy - 40} t="more than four times as much by the end of 2040" size={26} anchor="end" />
      </g>
      <g opacity={lAI}>
        <path d={`M${a0x - 2},${rowB + 14} V${rowB + 26} H${a1x} V${rowB + 14}`} fill="none" stroke={K.white} strokeWidth={1.5} />
        <Tag x={a0x} y={rowB + 66} t="AI: about a quarter" size={32} />
      </g>
      <Tag x={110} y={H - 40} t={s < 26.02 ? 'IEA, Energy and AI (2025): data centres 415 TWh in 2024 · Ember: world generation ~30,900 TWh in 2024 · 1 dot = 1 GW, yearly average · filled = measured'
        : `Simulation (Pact) · typical run that went well · not a forecast · open squares = simulated · end of 2040: ${END[1].toFixed(2)} TW, AI ${END[2].toFixed(2)} TW (${Math.round(END[2] / END[1] * 100)}%)`} size={18} c={K.mist} mono />
    </Svg>
    <Title t="Electricity" sub="one dot = one gigawatt, the output of a large power station" />
  </AbsoluteFill>;
};
const tenth = (s: number) => fade(s, 15.46, 15.96) * (1 - fade(s, 17.57, 18.02));
