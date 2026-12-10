// People: the film's figures (docs/design_people.md §1). Ember, curves, ease: the human counterpart to the MINDS (Neural.tsx:
// inks, squares, snap). A figure is a circle head over dome shoulders, seated at a desk (its base on the desk / ground line);
// no face, no fingers, no outlines; flat ember with a 2 px rim top-left from the one hard light. A capsule arm appears only to
// reach, write or hand over. Figures breathe (1.5 %, 0.25 Hz) and ease; under 20 px tall a figure becomes a round ember dot.
// Messages between people are papers handed on (paperHop: reach, change hands, read: about 1 hop/s) or speech (three dots
// arcing between neighbouring heads). Use only in abstract scenes comparing or counting people; real people get real footage.
import {EMBER, IVORY, hash, rng, smooth} from '../sectionB/kit';

export type Person = {hs: number; ss: number; ph: number};
/** seeded variation: height ±8 %, shoulders ±12 %, breathing phase */
export const buildPerson = (seed: number): Person => { const r = rng(seed * 7919 + 13); r(); return {hs: 0.92 + r() * 0.16, ss: 0.88 + r() * 0.24, ph: r() * 6.283}; };

export type PersonOpts = {
  headFill?: number;                          // learning: the head fills with ember from the bottom up (0..1); undefined = plain head
  arm?: {x: number; y: number; ext: number};  // a capsule arm reaching toward (x, y) (same space as the figure), ext 0..1
  write?: number;                             // 0..1 head dips (writing / reading)
  turn?: number;                              // -1..1 head turns toward a neighbour
  alpha?: number;
};

/** a figure with its base at (x, y) (desk / ground line), h px tall (before its own height variation); s = seconds (breathing) */
export const drawPerson = (ctx: CanvasRenderingContext2D, p: Person, s: number, x: number, y: number, h: number, o: PersonOpts = {}) => {
  const H = h * p.hs, a = o.alpha ?? 1;
  if (a <= 0 || H <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  if (H < 20) {                                // distance: a round ember dot
    ctx.fillStyle = EMBER[3]; ctx.beginPath(); ctx.arc(x, y - H * 0.45, Math.max(1.4, H * 0.24), 0, 6.283); ctx.fill(); ctx.restore(); return;
  }
  const b = 1 + 0.015 * Math.sin(6.283 * 0.25 * s + p.ph);
  ctx.translate(x, y); ctx.scale(b, b);
  const bw = 0.275 * H * p.ss, bh = 0.56 * H, r = 0.11 * H;
  const g = ctx.createLinearGradient(0, -H, 0, 0); g.addColorStop(0, EMBER[3]); g.addColorStop(0.55, EMBER[2]); g.addColorStop(1, EMBER[1]);
  // dome shoulders: vertical sides easing into one round top (curves only)
  const dome = () => { ctx.beginPath(); ctx.moveTo(-bw, 2); ctx.lineTo(-bw, -bh * 0.45); ctx.bezierCurveTo(-bw, -bh * 0.97, -bw * 0.55, -bh, 0, -bh); ctx.bezierCurveTo(bw * 0.55, -bh, bw, -bh * 0.97, bw, -bh * 0.45); ctx.lineTo(bw, 2); ctx.closePath(); };
  dome(); ctx.fillStyle = g; ctx.fill();
  const rimW = Math.max(1, Math.min(2, H / 60));
  ctx.strokeStyle = EMBER[4]; ctx.lineWidth = rimW; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-bw + rimW / 2, -bh * 0.35); ctx.lineTo(-bw + rimW / 2, -bh * 0.45); ctx.bezierCurveTo(-bw + rimW / 2, -bh * 0.95, -bw * 0.55, -bh + rimW / 2, -bw * 0.1, -bh + rimW / 2); ctx.stroke();
  // head: dips to write / read, turns toward a neighbour
  const w = o.write ?? 0, tn = o.turn ?? 0;
  const hx = tn * 0.04 * H, hy = -bh - 0.035 * H - r + w * 0.05 * H;
  ctx.beginPath(); ctx.arc(hx, hy, r, 0, 6.283);
  if (o.headFill === undefined) { ctx.fillStyle = g; ctx.fill(); }
  else {
    ctx.fillStyle = EMBER[0]; ctx.fill();
    const f = Math.max(0, Math.min(1, o.headFill));
    if (f > 0) { ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, r, 0, 6.283); ctx.clip(); ctx.fillStyle = EMBER[3]; ctx.fillRect(hx - r, hy + r - 2 * r * f, 2 * r, 2 * r * f); ctx.restore(); }
  }
  ctx.strokeStyle = EMBER[4]; ctx.lineWidth = rimW; ctx.beginPath(); ctx.arc(hx, hy, r - rimW / 2, Math.PI * 1.02, Math.PI * 1.48); ctx.stroke();
  // arm: a capsule from the shoulder to the hand
  if (o.arm && o.arm.ext > 0.02) {
    const tx = (o.arm.x - x) / b, ty = (o.arm.y - y) / b, dir = tx >= 0 ? 1 : -1;
    const sx = dir * bw * 0.62, sy = -bh * 0.62, rx = dir * bw * 0.45, ry = -bh * 0.12, e = o.arm.ext;
    const hxx = rx + (tx - rx) * e, hyy = ry + (ty - ry) * e;
    ctx.strokeStyle = EMBER[2]; ctx.lineWidth = Math.max(2, 0.075 * H); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + (hxx - sx) * 0.3, sy + (hyy - sy) * 0.8, hxx, hyy); ctx.stroke();
  }
  ctx.restore();
};

/** a paper: ivory, 18x24 px at sc = 1, bottom-centre at (x, y); `written` 0..1 draws its three ember lines */
export const drawPaper = (ctx: CanvasRenderingContext2D, x: number, y: number, sc = 1, written = 1, alpha = 1) => {
  if (alpha <= 0) return;
  const w = 18 * sc, h = 24 * sc;
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = IVORY;
  if (w < 2.5) { ctx.fillRect(x - Math.max(1, w / 2), y - Math.max(1.4, h), Math.max(2, w), Math.max(2.8, h)); ctx.restore(); return; }
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.strokeStyle = EMBER[3]; ctx.lineWidth = Math.max(1, 1.6 * sc); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const f = Math.max(0, Math.min(1, written * 3 - i)); if (f <= 0) break;
    const ly = y - h + h * (0.27 + i * 0.23), l0 = x - w * 0.32, len = w * (i === 2 ? 0.42 : 0.64);
    ctx.beginPath(); ctx.moveTo(l0, ly); ctx.lineTo(l0 + len * f, ly); ctx.stroke();
  }
  ctx.restore();
};

// a hand-over between neighbours: the giver reaches, the paper changes hands mid-desk, the receiver draws it in and reads
export const HOP = {reach: 0.3, pass: 0.15, pull: 0.3, read: 0.6};
export const HOP_LEN = HOP.reach + HOP.pass + HOP.pull + HOP.read;
export const HOP_ARRIVE = HOP.reach + HOP.pass + HOP.pull;
/** t = seconds since the hop began; ax, bx = giver / receiver paper positions. Arms are 0..1 extensions toward the paper. */
export const paperHop = (t: number, ax: number, bx: number) => {
  const mid = (ax + bx) / 2, R = HOP.reach, P = HOP.pass, U = HOP.pull;
  let x = ax, give = 0, take = 0, read = 0;
  if (t <= 0) return {x, give, take, read, done: false};
  if (t < R) { x = ax + (mid - ax) * smooth(t / R); give = smooth(t / 0.12); }
  else if (t < R + P) { x = mid; give = 1; }
  else if (t < R + P + U) { x = mid + (bx - mid) * smooth((t - R - P) / U); give = 1 - smooth((t - R - P) / 0.3); }
  else { x = bx; give = 0; }
  take = t < R + P + U ? smooth((t - R * 0.5) / (R * 0.5 + P)) : 1 - smooth((t - R - P - U) / 0.25);
  if (t >= R + P + U) read = smooth((t - R - P - U) / 0.15) * (1 - smooth((t - HOP_LEN + 0.15) / 0.15));
  return {x, give, take, read, done: t >= HOP_LEN};
};

/** speech: three ivory dots arcing from one head to its neighbour over 0.8 s (t = seconds since it began) */
export const drawSpeech = (ctx: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, t: number, sc = 1) => {
  if (t <= 0 || t >= 0.8 + 0.24) return;
  const lift = Math.hypot(bx - ax, by - ay) * 0.3;
  ctx.save(); ctx.fillStyle = IVORY;
  for (let k = 0; k < 3; k++) {
    const f = smooth(Math.min(1, Math.max(0, (t - k * 0.08) / 0.8))); if (f <= 0 || f >= 1) continue;
    const x = ax + (bx - ax) * f, y = ay + (by - ay) * f - Math.sin(Math.PI * f) * lift;
    ctx.globalAlpha = Math.sin(Math.PI * f) * 0.9 + 0.1; ctx.beginPath(); ctx.arc(x, y, Math.max(1.2, 3.2 * sc), 0, 6.283); ctx.fill();
  }
  ctx.restore();
};

/** idle work: a slow, eased head dip (writing at a desk), different per figure */
export const idleWrite = (p: Person, s: number) => { const v = Math.sin(6.283 * s / (3 + (p.ph % 1.3)) + p.ph); return v > 0 ? smooth(v) * 0.7 : 0; };
/** a slow glance left / right */
export const idleTurn = (p: Person, s: number, i: number) => 0.35 * Math.sin(s * 0.45 + p.ph * 2) * (hash(i, 77) < 0.5 ? 1 : -1);
