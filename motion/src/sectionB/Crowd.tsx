// B10-B11 (L27): one continuous MINDS shot. Pull back from one mind to a crowd of ~60 equal small minds, one ink (white),
// all busy ("a very large crowd of ordinary professionals"). A target square at right: the problem. On "think better" one
// mind leaves the crowd, grows 5x, takes all seven inks and runs faster epochs. On "worth far more" the crowd's relays stall
// short while the big mind's relay reaches the target in one epoch, bold, held: it outshines by scale, density and the
// solved path, not glow. On "skip the decades" an ember bar ("decades of training") draws slowly while a copy snaps into
// being in 4 frames. On "Every new copy" identical copies (same seed) snap out and show the parent's paths at once
// (inherit). On "millions" the camera pulls back: thousands of copies become flickering specks and every relay converges on
// the target, arriving together on "one problem"; held to the cut.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {K, Svg, Tag} from '../charts/ChartKit';
import {Caption, INKS, cue, drawEmber, hash, lin, rng, smooth, snap, useCanvas, useT} from './kit';

const COLS = 10, ROWS = 6, GX0 = 150, GY0 = 215, GP = 96;
const STAR = 4 * COLS + 9;                                    // the mind that will grow: right column, row 4
const gpos = (i: number) => [GX0 + (i % COLS) * GP + (Math.floor(i / COLS) % 2) * GP * 0.5, GY0 + Math.floor(i / COLS) * GP * 1.12];
const TGT = {x: 1720, y: 540, s: 64};
const BIG = {x: 1330, y: 520};
const COPIES = [[1330, 205], [1330, 860], [1060, 230], [1060, 830], [1560, 260], [1560, 800]];

export const Crowd: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), u = T - t0;
  const cCrowd = cue('L27', 'crowd'), cOnce = cue('L27', 'Once'), cThink = cue('L27', 'think'), cWorth = cue('L27', 'worth');
  const cSkip = cue('L27', 'skip'), cDec = cue('L27', 'decades'), cEvery = cue('L27', 'Every'), cMil = cue('L27', 'millions'), cOne = cue('L27', 'one', 2), cOneEnd = cue('L27', 'problem', 1, true);
  const white = useMemo(() => Array.from({length: COLS * ROWS}, (_, i) => { const m = buildMind(7000 + i * 13, i === STAR ? 520 : 110, i === STAR ? 900 : 150, 40, true); m.col.fill(0); return m; }), []);
  const big = useMemo(() => buildMind(20261227, 1100, 2000, 40, true), []);
  const specks = useMemo(() => { const r = rng(88), a: number[][] = []; for (let i = 0; i < 4200; i++) { const ang = r() * 6.283, d = 520 + Math.pow(r(), 0.6) * 3600; a.push([TGT.x + Math.cos(ang) * d * 1.25, TGT.y + Math.sin(ang) * d * 0.8, Math.floor(r() * INKS.length), r()]); } return a; }, []);
  const grow = snap((T - cThink) / 0.35);                       // the one mind steps out and grows
  const worth = T >= cWorth;
  const copy1 = lin(T, cDec, cDec + 4 / 24);                  // a copy snaps into being in 4 frames
  const copies = lin(T, cEvery, cEvery + 4 / 24);
  const pull = smooth(lin(T, cMil - 0.1, cOne));                // pull back to the speck field
  const zoomIn = smooth(lin(T, t0, cCrowd));                   // opening: from inside one mind out to the crowd
  const layer = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  const layer2 = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  const canvas = useCanvas((ctx) => {
    // camera: k (scale) about a focus point
    const [sx, sy] = gpos(STAR);
    let k = 1, fx = W / 2, fy = H / 2;
    if (T < cCrowd) { k = 6 - 5 * zoomIn; fx = sx + (W / 2 - sx) * zoomIn; fy = sy + (H / 2 - sy) * zoomIn; }
    if (pull > 0) { k = 1 - 0.8 * pull; fx = W / 2 + (TGT.x - W / 2) * pull * 0.6; fy = H / 2; }
    ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-fx, -fy);
    const dm = (c2: CanvasRenderingContext2D, m: ReturnType<typeof buildMind>, s: number, x: number, y: number, R: number) => { c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0); drawMind(c2, m, s, W / 2 + (x - fx) * k, H / 2 + (y - fy) * k, R * k); c2.restore(); };
    const crowdA = T < cEvery ? 1 : 1 - 0.7 * smooth(lin(T, cEvery, cEvery + 1));
    // ---- the speck field (thousands of copies), revealed by the pull-back ----
    if (pull > 0) {
      const ep = Math.floor(T * 6);
      for (let pc = 0; pc < INKS.length; pc++) {
        ctx.fillStyle = INKS[pc];
        for (let i = 0; i < specks.length; i++) { const [x, y, c, ph] = specks[i]; if (c !== pc) continue; const on = hash(i, ep) < 0.8; ctx.globalAlpha = pull * (on ? 0.95 : 0.25); const w = 5 + ph * 4; ctx.fillRect(x - w / 2, y - w / 2, w, w); }
      }
      // every relay converges on the target, arrivals synchronised on "one problem"
      const arrive = cOneEnd - 0.15, V = 2600;
      for (let i = 0; i < specks.length; i += 30) {
        const [x, y, c] = specks[i], Ld = Math.hypot(TGT.x - x, TGT.y - y), st = arrive - Ld / V; if (T < st) continue;
        const f = Math.min(1, (T - st) * V / Ld);
        ctx.globalAlpha = 0.6; ctx.strokeStyle = INKS[c]; ctx.lineWidth = 1.6 / Math.max(0.3, k);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (TGT.x - x) * f, y + (TGT.y - y) * f); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // ---- crowd relays: hop among the crowd; after "worth far more" they head for the target but stall short ----
    const ep = Math.floor(u / 0.8), te = u - ep * 0.8;
    for (let q = 0; q < 4; q++) {
      let cur = Math.floor(hash(q * 7 + 1, ep) * COLS * ROWS); if (cur === STAR) cur = 0;
      const path = [gpos(cur)];
      for (let h = 0; h < 3; h++) { const nx = Math.min(COLS * ROWS - 1, Math.max(0, cur + (hash(q + h, ep * 3) < 0.6 ? 1 : COLS) * (hash(h, ep + q) < 0.8 ? 1 : -1))); if (nx === STAR && grow > 0) break; cur = nx; path.push(gpos(cur)); }
      if (worth) { const [lx, ly] = path[path.length - 1]; path.push([lx + 140 + hash(q, ep) * 60, ly + (TGT.y - ly) * 0.25]); }
      const shown = Math.min(path.length - 1, te / 0.09);
      ctx.globalAlpha = crowdA * (worth ? 0.75 : 1); ctx.strokeStyle = '#F4F4F0'; ctx.fillStyle = '#F4F4F0'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
      for (let h = 1; h <= Math.floor(shown); h++) ctx.lineTo(path[h][0], path[h][1]);
      ctx.stroke(); for (let h = 0; h <= Math.floor(shown); h++) ctx.fillRect(path[h][0] - 4, path[h][1] - 4, 8, 8);
      if (worth && shown >= path.length - 1) { const [ex, ey] = path[path.length - 1]; ctx.globalAlpha = crowdA * 0.4; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + 60, ey); ctx.stroke(); ctx.setLineDash([]); }
    }
    ctx.globalAlpha = 1;
    // ---- the crowd (one ink) ----
    const lc = layer.getContext('2d')!; lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H);
    for (let i = 0; i < COLS * ROWS; i++) {
      if (i === STAR && grow > 0) continue;
      const [x, y] = gpos(i); dm(lc, white[i], 3.5 + u + hash(i, 3) * 0.6, x, y, 36);
    }
    lc.globalCompositeOperation = 'source-in'; lc.fillStyle = '#F4F4F0'; lc.fillRect(0, 0, W, H);     // one ink: white
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = crowdA; ctx.drawImage(layer, 0, 0); ctx.restore();
    ctx.globalAlpha = 1;
    // ---- the one mind: white and small in the crowd, then out, 5x, all inks, faster ----
    const sBig = grow > 0 ? 3.5 + (cThink - t0) + (T - cThink) * 1.7 : 3.5 + u;
    if (grow <= 0) { const [x, y] = gpos(STAR); const l2 = layer2.getContext('2d')!; l2.globalCompositeOperation = 'source-over'; l2.clearRect(0, 0, W, H); dm(l2, white[STAR], 3.5 + u, x, y, 36); l2.globalCompositeOperation = 'source-in'; l2.fillStyle = '#F4F4F0'; l2.fillRect(0, 0, W, H); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer2, 0, 0); ctx.restore(); }
    else {
      const [x0, y0] = gpos(STAR), x = x0 + (BIG.x - x0) * grow, y = y0 + (BIG.y - y0) * grow;
      dm(ctx, big, sBig, x, y, 36 + (180 - 36) * grow);
      // the solved path: one epoch, bold, held
      if (worth) {
        const f = snap((T - cWorth) / 0.5); ctx.strokeStyle = INKS[2]; ctx.fillStyle = INKS[2]; ctx.lineWidth = 6;
        const pts = [[BIG.x - 40, BIG.y + 20], [BIG.x + 60, BIG.y - 30], [BIG.x + 150, BIG.y + 10], [TGT.x - TGT.s / 2, TGT.y]];
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); const Lp = f * 3;
        for (let h = 1; h < 4; h++) { const g = Math.min(1, Math.max(0, Lp - (h - 1))); if (g <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * g, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * g); }
        ctx.stroke(); pts.forEach(([a, b], h) => { if (Lp >= h) ctx.fillRect(a - 7, b - 7, 14, 14); });
      }
      // copies: the same seed and the same clock, so they find the parent's paths in the same epoch (inherit)
      const nC = copies > 0 ? COPIES.length : copy1 > 0 ? 1 : 0;
      for (let c = 0; c < nC; c++) { const a = c === 0 ? copy1 : copies; dm(ctx, big, sBig, COPIES[c][0], COPIES[c][1], 105 * a); }
    }
    // ---- the target ----
    if (T >= cOnce) { const a = snap((T - cOnce) / 0.3); ctx.globalAlpha = a; ctx.strokeStyle = '#F5E6DE'; ctx.lineWidth = 2 / Math.max(0.3, k); ctx.strokeRect(TGT.x - TGT.s / 2, TGT.y - TGT.s / 2, TGT.s, TGT.s);
      if (T > cOneEnd - 0.15) { ctx.fillStyle = '#F5E6DE'; ctx.globalAlpha = 0.9; ctx.fillRect(TGT.x - TGT.s / 2 + 8, TGT.y - TGT.s / 2 + 8, TGT.s - 16, TGT.s - 16); }
      ctx.globalAlpha = 1; }
    // ---- human training: an ember bar that draws slowly (decades), in world space at the bottom ----
    if (T >= cSkip) { const w = 760 * smooth(lin(T, cDec, cDec + 7)); drawEmber(ctx, GX0, 900, w, 26, 1 - pull); }
  }, [T]);
  const labA = (t: number, d = 0.35) => snap((T - t) / d);
  const hide = 1 - snap(pull / 0.12);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {T > cCrowd && <g opacity={labA(cCrowd) * hide * (T < cEvery ? 1 : 0.4)}><Tag x={GX0} y={GY0 - 70} t="a crowd of ordinary professionals" size={26} /></g>}
      {T > cOnce && <g opacity={labA(cOnce) * hide}><Tag x={TGT.x} y={TGT.y - TGT.s / 2 - 22} t="the problem" size={24} anchor="middle" /></g>}
      {T > cThink && <g opacity={labA(cThink + 0.3) * hide}><Tag x={BIG.x} y={BIG.y + 230} t="one mind that thinks better" size={26} anchor="middle" /></g>}
      {T > cSkip && <g opacity={labA(cSkip) * hide}><Tag x={GX0} y={888} t="a person: decades of training" size={22} c={K.mist} mono /></g>}
      {T > cDec && T < cEvery + 0.8 && <g opacity={labA(cDec, 0.15) * hide}><Tag x={COPIES[0][0] + 130} y={COPIES[0][1] + 8} t="a copy: no training" size={22} c={K.mist} mono /></g>}
      {T > cMil && <g opacity={labA(cOneEnd - 0.2, 0.4)}><Tag x={W / 2} y={H - 110} t="thousands shown; the line says millions" size={20} c={K.mist} mono anchor="middle" /></g>}
    </Svg>
    <Caption t="illustrative" />
  </AbsoluteFill>;
};
