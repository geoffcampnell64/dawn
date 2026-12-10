// B7 (L23 "For the first year or two, almost all of that country works inside the labs, building the next model. That
// changes once these systems can do a skilled professional's job from start to finish."). MINDS style.
// Match-cut from the corridor LEDs: ~40 small minds inside a hairline rectangle ("the labs"); every relay ends at a central
// mind ("the next model") that grows a step each epoch. On "That changes" the wall opens and hairlines reach out; on
// "start to finish" one bold relay runs out through the opening to the frame edge and is held.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {K, Svg, Tag} from '../charts/ChartKit';
import {Caption, INKS, cue, hash, lineStart, rng, snap, smooth, useCanvas, useT} from './kit';

const BOX = {x0: 230, y0: 170, x1: 1560, y1: 900};
const CEN = {x: 1010, y: 535};
const EP = 0.9;                                    // relay epoch (s)

export const Labs: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), u = T - t0;
  const cChange = cue('L23', 'That', 2), cStart = cue('L23', 'start'), tEnd = lineStart('L25');
  const slots = useMemo(() => {
    const r = rng(404), out: {x: number; y: number; R: number; seed: number; off: number}[] = [];
    let tries = 0;
    while (out.length < 40 && tries++ < 6000) {
      const x = BOX.x0 + 60 + r() * (BOX.x1 - BOX.x0 - 120), y = BOX.y0 + 60 + r() * (BOX.y1 - BOX.y0 - 120);
      if (Math.hypot(x - CEN.x, y - CEN.y) < 230) continue;
      if (out.every((o) => Math.hypot(o.x - x, o.y - y) > 112)) out.push({x, y, R: 44 + r() * 14, seed: 5000 + Math.floor(r() * 1e6), off: r() * 0.4});
    }
    return out;
  }, []);
  const minds = useMemo(() => slots.map((o) => buildMind(o.seed, 110, 160, 40, true)), [slots]);
  const big = useMemo(() => buildMind(20261223, 900, 1800, 40, true), []);
  const open = snap((T - cChange) / 0.5);                       // the right wall opens from its middle
  const gap = 260 * open;
  const reach = smooth((T - cChange - 0.2) / 1.6);
  const out = snap((T - cStart) / 0.45);
  const canvas = useCanvas((ctx) => {
    const push = 1.06 + 0.06 * u / 11;
    ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
    const ep = Math.floor(u / EP), te = u - ep * EP;
    // LEDs -> minds (match-cut): the first half second shows the minds as single lit points that bloom
    const bloom = smooth(u / 0.7);
    // relays: each epoch, 3 paths of 2-3 hops end at the central mind
    for (let q = 0; q < 3; q++) {
      let cur = Math.floor(hash(q * 17 + 3, ep) * slots.length); const path = [cur];
      for (let h = 0; h < 2; h++) {
        let best = -1, bd = 1e9;
        for (let j = 0; j < slots.length; j++) { if (path.includes(j)) continue; const dC = Math.hypot(slots[j].x - CEN.x, slots[j].y - CEN.y), dS = Math.hypot(slots[j].x - slots[cur].x, slots[j].y - slots[cur].y); const sc = dS + dC * 0.9 + hash(j, ep * 5 + q) * 120; if (dC < Math.hypot(slots[cur].x - CEN.x, slots[cur].y - CEN.y) && sc < bd) { bd = sc; best = j; } }
        if (best < 0) break; path.push(best); cur = best;
      }
      const pts = path.map((i) => [slots[i].x, slots[i].y]).concat([[CEN.x, CEN.y]]);
      const shown = Math.min(pts.length - 1, te / 0.1);
      ctx.strokeStyle = INKS[1 + ((ep + q * 2) % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3; ctx.globalAlpha = bloom;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let h = 1; h <= Math.floor(shown); h++) ctx.lineTo(pts[h][0], pts[h][1]);
      const fh = Math.floor(shown), fr = shown - fh;
      if (fh < pts.length - 1) ctx.lineTo(pts[fh][0] + (pts[fh + 1][0] - pts[fh][0]) * snap(fr), pts[fh][1] + (pts[fh + 1][1] - pts[fh][1]) * snap(fr));
      ctx.stroke();
      for (let h = 0; h <= fh; h++) ctx.fillRect(pts[h][0] - 5, pts[h][1] - 5, 10, 10);
    }
    // hairlines between neighbouring minds, forming and breaking each epoch
    ctx.lineWidth = 1; ctx.globalAlpha = 0.45 * bloom;
    for (let a = 0; a < slots.length; a++) for (let b = a + 1; b < slots.length; b++) {
      const d = Math.hypot(slots[a].x - slots[b].x, slots[a].y - slots[b].y); if (d > 260 || hash(a * 97 + b, ep) > 0.35) continue;
      const k = snap(te / 0.17); ctx.strokeStyle = INKS[Math.floor(hash(a + b, ep) * INKS.length)];
      ctx.beginPath(); ctx.moveTo(slots[a].x, slots[a].y); ctx.lineTo(slots[a].x + (slots[b].x - slots[a].x) * k, slots[a].y + (slots[b].y - slots[a].y) * k); ctx.stroke();
    }
    // once the wall opens: hairlines reach out of the labs, through the opening, toward the frame edges
    if (reach > 0) {
      ctx.lineWidth = 1;
      for (let q = 0; q < 26; q++) {
        const i = Math.floor(hash(q, 77) * slots.length), A = slots[i];
        const ty = BOX.y0 + (BOX.y1 - BOX.y0) / 2 + (hash(q, 5) - 0.5) * gap * 0.9, tx = W + 60, ey = ty + (hash(q, 9) - 0.5) * 900;
        const k = Math.min(1, reach * (0.6 + hash(q, 3) * 0.8));
        const on = hash(q, ep) < 0.75;
        if (!on) continue;
        ctx.strokeStyle = INKS[Math.floor(hash(q, 11) * INKS.length)]; ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.moveTo(A.x, A.y);
        const mx = BOX.x1, my = ty;
        const p1 = Math.min(1, k * 2), p2 = Math.max(0, k * 2 - 1);
        ctx.lineTo(A.x + (mx - A.x) * p1, A.y + (my - A.y) * p1);
        if (p2 > 0) ctx.lineTo(mx + (tx - mx) * p2, my + (ey - my) * p2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // the bold relay out to the edge, held
    if (out > 0) {
      const pts = [[slots[0].x, slots[0].y], [CEN.x, CEN.y], [BOX.x1, CEN.y + 30], [W + 80, CEN.y - 120]];
      const L = out * 3; ctx.strokeStyle = INKS[1]; ctx.fillStyle = INKS[1]; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let h = 1; h <= 3; h++) { const f = Math.min(1, Math.max(0, L - (h - 1))); if (f <= 0) break; ctx.lineTo(pts[h - 1][0] + (pts[h][0] - pts[h - 1][0]) * f, pts[h - 1][1] + (pts[h][1] - pts[h - 1][1]) * f); }
      ctx.stroke(); for (let h = 0; h < 3; h++) if (L >= h) ctx.fillRect(pts[h][0] - 7, pts[h][1] - 7, 14, 14);
    }
    // the minds
    slots.forEach((o, i) => {
      if (bloom < 1) { ctx.globalAlpha = 1 - bloom; ctx.fillStyle = '#EAF4FF'; ctx.fillRect(o.x - 2, o.y - 2, 4, 4); ctx.globalAlpha = 1; }
      drawMind(ctx, minds[i], 3.5 + u + o.off * 3, o.x, o.y, o.R * 1.7 * (0.15 + 0.85 * bloom));
    });
    // the next model: grows a step each epoch
    const steps = Math.floor(u / 1.2), gk = snap((u - steps * 1.2) / 0.17);
    const R = 120 + 14 * (steps + gk);
    drawMind(ctx, big, 3.5 + u, CEN.x, CEN.y, R * (0.15 + 0.85 * bloom));
  }, [T]);
  const push = 1.06 + 0.06 * u / 11, P = (x: number, y: number) => [W / 2 + (x - W / 2) * push, H / 2 + (y - H / 2) * push];
  const [bx0, by0] = P(BOX.x0, BOX.y0), [bx1, by1] = P(BOX.x1, BOX.y1), [cx, cy] = P(CEN.x, CEN.y);
  const midY = (by0 + by1) / 2, g = gap * push / 2;
  const lab = snap((u - 0.8) / 0.4);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={lab}>
        <polyline points={`${bx1},${midY - g} ${bx1},${by0} ${bx0},${by0} ${bx0},${by1} ${bx1},${by1} ${bx1},${midY + g}`} fill="none" stroke={K.white} strokeWidth={1.2} opacity={0.75} />
        <Tag x={bx0} y={by0 - 16} t="the labs" size={26} />
        <Tag x={cx} y={cy + 200 * push} t="the next model" size={24} anchor="middle" />
      </g>
      {out > 0.9 && <Tag x={W - 70} y={cy - 170 * push} t="a skilled professional's job, start to finish" size={24} anchor="end" />}
    </Svg>
    <Caption t="illustrative" />
  </AbsoluteFill>;
};
