// The L41 creature (batch 4): the film's MIND (abstract/Neural: the shifting, re-forming mass of nodes that is the AI in
// P1/P2 Takeoff) grown tentacles and an eye: the same AI, now with intention. Tentacles are node chains in the mind's own
// inks (three braided strands, hairlines + square nodes, snapping each epoch like the mind); their tips carry the lineage's
// DRIFT ink (the drifted goal) when they reach out. The eye sits in the middle of the mass in a cleared socket, ringed by
// nodes. `ext(i)` 0 = curled tight round the body (seen), 1 = sprawled (unseen); `open` 0..1 = the eye.
// Used by Unseen (P2-007/008) and Dec26 Leaked (P2-007b), so the creature is one design wherever it appears.
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {DRIFT, hash, snap} from './kit';

type Mind = ReturnType<typeof buildMind>;
type Ten = {a: number; L: number; w: number; ph: number; cs: number; ink: string};
export type Creature = {mind: Mind; ten: Ten[]; R: number; seed: number};

/** R = body radius (world px), nT tentacles of up to Lmax (world px) */
export const makeCreature = (seed: number, R: number, nT: number, Lmax: number, nN = 1300, nD = 2600): Creature => ({
  mind: buildMind(seed, nN, nD, 40, true), R, seed,
  ten: Array.from({length: nT}, (_, i) => ({a: (i / nT) * Math.PI * 2 + (hash(i + seed, 1) - 0.5) * 0.35, L: Lmax * (0.55 + 0.33 * hash(i + seed, 2) + (i % 4 === 0 ? 0.12 : 0)),
    w: 0.2 * R * (0.8 + 0.4 * hash(i + seed, 3)), ph: hash(i + seed, 4) * 6.28, cs: hash(i + seed, 5) < 0.5 ? -1 : 1, ink: INKS[1 + ((i * 3 + seed) % 6)]})),
});

/** a tentacle's centre line in floor offsets (world px from the body centre); ext 0 curled .. 1 reaching */
export const tentaclePath = (d: Ten, R: number, ext: number, t: number, n = 24): [number, number][] => {
  const len = R * 0.55 + (d.L - R * 0.55) * ext, pts: [number, number][] = [];
  let a = d.a, x = Math.cos(d.a) * R * 0.3, y = Math.sin(d.a) * R * 0.3;
  for (let s = 0; s < n; s++) {
    const u = s / (n - 1); pts.push([x, y]);
    a = d.a + 0.9 * Math.sin(2.1 * Math.PI * u + d.ph + t * (0.7 + 0.5 * ext)) * u * (0.35 + 0.65 * ext) + d.cs * (1 - ext) * 3.6 * u * u;
    x += Math.cos(a) * len / (n - 1); y += Math.sin(a) * len / (n - 1);
  }
  return pts;
};

/** a node-chain tentacle through screen points `pts`; w0 = base width (screen px), tipK 0..1 = how much DRIFT ink at the tip */
export const drawTentacle = (ctx: CanvasRenderingContext2D, pts: [number, number][], w0: number, ink: string, tipK: number, t: number, seed: number, kk = 1, alpha = 1) => {
  const n = pts.length; if (n < 2) return;
  const ep = Math.floor(t / 0.55), sn = snap((t - ep * 0.55) / (4 / 24));
  const S: [number, number][][] = [[], [], []];
  for (let s = 0; s < n; s++) {
    const p = pts[s], q = pts[Math.min(n - 1, s + 1)], o = pts[Math.max(0, s - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    const u = s / (n - 1), w = (w0 * Math.pow(1 - u, 0.8) + 1.2 * kk) / 2;
    for (let j = 0; j < 3; j++) {
      const off = (j - 1) * w * (0.75 + 0.25 * Math.sin(u * 9 + j * 2 + t * 1.3));
      const jit = (hash(seed * 977 + s * 3 + j, ep) - 0.5) * 3.2 * kk * sn + (hash(seed * 977 + s * 3 + j, ep - 1) - 0.5) * 3.2 * kk * (1 - sn);
      S[j].push([p[0] - dy / l * off + jit, p[1] + dx / l * off - jit * 0.6]);
    }
  }
  const tip0 = 1 - 0.38 * tipK;
  ctx.save(); ctx.globalAlpha = alpha;
  // volume: a faint fill between the outer strands
  ctx.fillStyle = ink; ctx.globalAlpha = alpha * 0.1; ctx.beginPath(); ctx.moveTo(S[0][0][0], S[0][0][1]);
  for (const p of S[0]) ctx.lineTo(p[0], p[1]); for (let s = n - 1; s >= 0; s--) ctx.lineTo(S[2][s][0], S[2][s][1]); ctx.closePath(); ctx.fill();
  // strands and braids (hairlines), then nodes (squares)
  ctx.lineWidth = Math.max(0.8, 1.15 * kk);
  for (let j = 0; j < 3; j++) {
    for (let s = 0; s + 1 < n; s++) {
      const u = s / (n - 1); ctx.strokeStyle = tipK > 0.02 && u > tip0 ? DRIFT : ink; ctx.globalAlpha = alpha * (j === 1 ? 0.75 : 0.5);
      ctx.beginPath(); ctx.moveTo(S[j][s][0], S[j][s][1]); ctx.lineTo(S[j][s + 1][0], S[j][s + 1][1]); ctx.stroke();
      if (j < 2 && (s + j + ep) % 3 === 0) { ctx.globalAlpha = alpha * 0.4; ctx.beginPath(); ctx.moveTo(S[j][s][0], S[j][s][1]); ctx.lineTo(S[j + 1][s + 1][0], S[j + 1][s + 1][1]); ctx.stroke(); }
    }
  }
  for (let j = 0; j < 3; j++) for (let s = (j % 2); s < n; s += 2) {
    const u = s / (n - 1), sz = (1.8 + 3.4 * (1 - u)) * kk * (j === 1 ? 1.15 : 0.85);
    ctx.fillStyle = tipK > 0.02 && u > tip0 ? DRIFT : (hash(seed + s, j + 7) < 0.15 ? INKS[0] : ink); ctx.globalAlpha = alpha * (0.65 + 0.35 * (1 - u));
    ctx.fillRect(S[j][s][0] - sz / 2, S[j][s][1] - sz / 2, sz, sz);
  }
  if (tipK > 0.4) { const e = pts[n - 1], z = 7 * kk * Math.min(1, (tipK - 0.4) * 2.5); ctx.fillStyle = DRIFT; ctx.globalAlpha = alpha; ctx.fillRect(e[0] - z / 2, e[1] - z / 2, z, z); }
  ctx.restore();
};

export type CreatureOpts = {
  x: number; y: number; k: number;                         // body centre on screen, world -> screen scale
  q?: number;                                              // floor squash (tentacles lie on the floor; the body is a mass)
  t: number; ext: (i: number) => number; body: number;     // body 0 tidy .. 1 sprawled
  look: number; lookK?: number; open: number;              // eye: direction (rad), how far the pupil goes, 0..1 open
  skip?: number; alpha?: number;
};
export const drawCreature = (ctx: CanvasRenderingContext2D, cr: Creature, o: CreatureOpts) => {
  const {x, y, k, t} = o, q = o.q ?? 1, a = o.alpha ?? 1;
  // tentacles first (under the mass)
  cr.ten.forEach((d, i) => {
    if (i === o.skip) return;
    const e = o.ext(i), pts = tentaclePath(d, cr.R, e, t).map(([dx, dy]) => [x + dx * k, y + dy * k * q] as [number, number]);
    drawTentacle(ctx, pts, d.w * k, d.ink, e, t, cr.seed + i, Math.max(0.55, k), a);
  });
  // the mass: the film's mind, tighter when tidy
  const R = cr.R * k * (0.78 + 0.3 * o.body);
  ctx.save(); ctx.globalAlpha = a;
  drawMind(ctx, cr.mind, t + 7, x, y, R * 1.55);
  // the eye: a cleared socket, white, a horizontal pupil; a ring of nodes round it
  const ew = R * 0.24, eh = ew * (0.18 + 0.72 * o.open);
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, ew * 1.22, Math.max(ew * 0.42, eh * 1.3), 0, 0, 6.283); ctx.fill();
  const ep = Math.floor(t / 0.55);
  for (let r = 0; r < 18; r++) {
    const an = r / 18 * 6.283 + ep * 0.09, rx = ew * 1.38, ry = Math.max(ew * 0.5, eh * 1.45), z = Math.max(2, 3.4 * k);
    ctx.fillStyle = r % 3 === 0 ? DRIFT : INKS[0]; ctx.globalAlpha = a * 0.9; ctx.fillRect(x + Math.cos(an) * rx - z / 2, y + Math.sin(an) * ry - z / 2, z, z);
  }
  ctx.globalAlpha = a;
  ctx.fillStyle = '#E9F7F9'; ctx.beginPath(); ctx.ellipse(x, y, ew, Math.max(1.5, eh), 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, ew, Math.max(1.5, eh), 0, 0, 6.283); ctx.clip();
  const lk = o.lookK ?? 1, px = x + Math.cos(o.look) * ew * 0.45 * lk, py = y + Math.sin(o.look) * eh * 0.4;
  ctx.fillStyle = '#0B6F86'; ctx.beginPath(); ctx.ellipse(px, py, ew * 0.5, ew * 0.42, 0, 0, 6.283); ctx.fill();          // iris (cool)
  ctx.fillStyle = '#030607'; ctx.beginPath(); ctx.ellipse(px, py, ew * 0.4, ew * (0.07 + 0.14 * o.open), 0, 0, 6.283); ctx.fill();   // slit pupil
  ctx.restore();
  ctx.restore();
};
