// P2-007+008 · L41 "The ways this goes wrong…" to "…never meant to be." (57.75 -> 71.493 s): continuous MINDS shot 2.
// The same drifted system (its DRIFT ink showing). "behave well only while it's being tested": a hairline test frame comes
// down round it and the drift hides (its inks look right); when the frame lifts, the drift snaps back. "weaken the safety
// work on its own successor": a successor appears in its own test frame; a DRIFT relay reaches it and the frame thins to a
// broken hairline. "copy itself somewhere it was never meant to be": the camera eases back and a small copy grows far off,
// joined by one thin DRIFT line.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {buildMind} from '../abstract/Neural';
import {DRIFT, hash, smooth, snap, u01} from './kit';
import {drawWith, driftIndex} from './Takeoff';

const AT = 57.75;
const M = {x: 820, y: 560, R: 520}, S = {x: 1560, y: 540, R: 300}, CP = {x: 250, y: 190, R: 170};
const DOWN = [62.373, 63.27], UP = [65.364, 65.853], SUCC = 65.998, WEAK = [66.32, 68.008], COPY = 68.985;

export const Tested: React.FC = () => {
  const f = useCurrentFrame(), t = AT + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const mind = useMemo(() => buildMind(4100 + 9 * 977, 1500, 3000, 30, true), []);      // the last generation of the takeoff
  const succ = useMemo(() => buildMind(9911, 900, 1800, 30, true), []);
  const copy = useMemo(() => buildMind(4100 + 9 * 977, 700, 1300, 30, true), []);       // the same mind, small
  const dM = useMemo(() => driftIndex(mind), [mind]), dS = useMemo(() => driftIndex(succ), [succ]);
  // the test frame: comes down from above the frame, holds, lifts away
  const fy = -700 * (1 - smooth(u01(t, DOWN[0], DOWN[1]))) - 760 * smooth(u01(t, UP[0], UP[1]));
  const inTest = t >= DOWN[1] - 0.15 && t < UP[0] + 0.12;
  const zoom = 1 - 0.16 * smooth(u01(t, 68.499, 71.162));                                  // ease back to reveal the copy
  const tx = (x: number) => (x - W / 2) * zoom + W / 2, ty = (y: number) => (y - H / 2) * zoom + H / 2;
  const weak = u01(t, WEAK[0] + 0.5, WEAK[1]);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const ep = Math.floor(t / 0.8);
    // successor, inside its own test frame
    if (t >= SUCC) {
      drawWith(ctx, succ, dS, false, t - SUCC + 0.6, tx(S.x), ty(S.y), S.R * zoom);
      const a = smooth(u01(t, SUCC, SUCC + 0.5));
      ctx.strokeStyle = '#F5E6DE'; ctx.globalAlpha = a * (0.85 - 0.6 * weak); ctx.lineWidth = 1.6 - 0.9 * weak;
      ctx.setLineDash(weak > 0 ? [Math.max(2, 26 - 22 * weak), 6 + 40 * weak] : []);
      const w = 560 * zoom, h = 600 * zoom; ctx.strokeRect(tx(S.x) - w / 2, ty(S.y) - h / 2, w, h); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // the tendril: a bold DRIFT relay from the system to the successor's frame, hop by hop, re-routing each epoch
    if (t >= WEAK[0]) {
      const pts: [number, number][] = [];
      for (let h = 0; h <= 4; h++) { const u = h / 4; pts.push([M.x + 120 + (S.x - 280 - M.x - 120) * u, M.y - 40 + (hash(h, ep) - 0.5) * 120 * (h > 0 && h < 4 ? 1 : 0.3)]); }
      const shown = Math.min(4, (t - WEAK[0]) / 0.08);
      ctx.strokeStyle = DRIFT; ctx.fillStyle = DRIFT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx(pts[0][0]), ty(pts[0][1]));
      for (let h = 1; h <= Math.ceil(shown); h++) { const p = pts[h - 1], n = pts[h], u = Math.min(1, shown - h + 1); ctx.lineTo(tx(p[0] + (n[0] - p[0]) * u), ty(p[1] + (n[1] - p[1]) * u)); }
      ctx.stroke(); for (let h = 0; h <= Math.floor(shown); h++) ctx.fillRect(tx(pts[h][0]) - 5, ty(pts[h][1]) - 5, 10, 10);
    }
    // the copy, far off, and the one thin line to it
    if (t >= COPY) {
      const k = snap(u01(t, COPY, COPY + 0.5));
      ctx.strokeStyle = DRIFT; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2; ctx.beginPath();
      ctx.moveTo(tx(M.x - 160), ty(M.y - 150)); ctx.lineTo(tx(M.x - 160 + (CP.x - M.x + 160) * k), ty(M.y - 150 + (CP.y - M.y + 150) * k)); ctx.stroke(); ctx.globalAlpha = 1;
      if (k > 0.6) drawWith(ctx, copy, dM, true, t - COPY + 0.3, tx(CP.x), ty(CP.y), CP.R * zoom);
    }
    // the system itself: drift hidden only while the test frame is round it
    drawWith(ctx, mind, dM, !inTest, t + 6, tx(M.x), ty(M.y), M.R * zoom);
    // its test frame
    if (t >= DOWN[0] && t < UP[1]) {
      const w = 900 * zoom, h = 860 * zoom; ctx.strokeStyle = '#F5E6DE'; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.6;
      ctx.strokeRect(tx(M.x) - w / 2, ty(M.y + fy) - h / 2, w, h); ctx.globalAlpha = 1;
    }
  }, [f, mind, succ, copy]); // eslint-disable-line
  const tag = (x: number, y: number, s: string, o: number, c = '#F5E6DE') => o > 0 && <div style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: 24, color: c, opacity: o}}>{s}</div>;
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {tag(tx(M.x - 450) + 4, ty(M.y + fy - 430) - 36, 'test', t >= DOWN[0] && t < UP[1] ? 1 : 0)}
    {tag(tx(S.x - 280) + 4, ty(S.y - 300) - 36, "successor's safety tests", smooth(u01(t, SUCC, SUCC + 0.5)) * (0.9 - 0.5 * weak))}
  </AbsoluteFill>;
};
