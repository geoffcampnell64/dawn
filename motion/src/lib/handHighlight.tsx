// The film's highlighter, drawn like a real chisel-tip marker instead of a rounded rectangle (visual tells F1, built 14 Dec from
// the 12 Dec prototype). Same colour and multiply blend as before; what changes: a chisel-cut start and end, edges that wander by a
// pixel or two, a stroke that climbs a fraction of a degree, two faint felt-tip streaks, a darker overlap where the pen lands and
// lifts, and a sweep that starts fast and eases into the stop (a hand, not an ease-in-out). Deterministic: the shape comes from
// `seed`. The stroke sits 0.06 h lower than the prototype's (its review note: "1-2 px high").
// C4: the sweep is a drawing, so callers pass a time on twos (`hlTwos`): the pen advances 12 times a second, as hand animation.
import React from 'react';
import {FPS} from './theme';

const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// a pen stroke: quick off the mark, slowing into the stop
export const penEase = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 2.2));
// a time (s) on twos: 2-frame steps
export const hlTwos = (s: number) => Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS;

type Props = {w: number; h: number; u: number; seed?: number; color?: string; alpha?: number; fit?: boolean};
// w, h: the box in px (already scaled); u: 0..1 sweep progress (linear; penEase is applied here)
// fit: fill the parent box instead (an inline span whose size is not known in advance); w, h are then the box's nominal size
export const HandHighlight: React.FC<Props> = ({w, h, u, seed = 1, color = '255,236,0', alpha = 0.55, fit = false}) => {
  const p = penEase(u); if (p <= 0) return null;
  const N = 14, wob = Math.max(1, h * 0.05), cut = h * 0.32, rise = -w * 0.004 * (hash(seed, 7) - 0.3);   // rise: ~0.2 deg, mostly upward
  const x1 = cut + w * p;          // the stroke's midline runs 0..w (as the old box); the chisel slants overhang it by cut / 2 each side
  const top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const x = cut + (x1 - cut) * (i / N), y = rise * (x / Math.max(1, w));
    top.push(`${x.toFixed(1)},${(y + (hash(seed, i) - 0.5) * 2 * wob).toFixed(1)}`);
    bot.push(`${(x - cut).toFixed(1)},${(y + h + (hash(seed + 31, i) - 0.5) * 2 * wob).toFixed(1)}`);
  }
  // chisel: start and end edges are parallel slants (the tip held at ~45 deg)
  const d = `M${top.join(' L')} L${bot.reverse().join(' L')} Z`;
  const ink = `rgba(${color},${alpha})`, deep = `rgba(${color},${alpha * 0.45})`, streak = `rgba(255,255,255,0.16)`;
  const land = Math.min(w * p, h * 0.9), lift = p >= 1 ? h * 0.7 : 0;
  const body = <>
    <path d={d} fill={ink} />
    {/* where the tip lands and lifts, the ink doubles up */}
    <path d={`M${cut},0 L${cut + land},${rise * 0.1} L${land},${h} L0,${h} Z`} fill={deep} />
    {lift > 0 && <path d={`M${x1 - lift},${rise} L${x1},${rise} L${x1 - cut},${h + rise} L${x1 - cut - lift},${h + rise} Z`} fill={deep} />}
    {/* felt-tip streaks: lighter lines along the stroke */}
    {[0.3, 0.68].map((q, i) => <line key={i} x1={cut * (1 - q)} x2={Math.max(cut * (1 - q), x1 - cut * q)} y1={h * q + rise * 0.5 + (hash(seed, 50 + i) - 0.5) * 2} y2={h * q + rise + (hash(seed, 60 + i) - 0.5) * 2}
      stroke={streak} strokeWidth={Math.max(0.6, h * 0.035)} />)}
  </>;
  if (fit) return <svg viewBox={`${cut / 2} ${-h * 0.06} ${w} ${h}`} preserveAspectRatio="none" style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible', mixBlendMode: 'multiply', pointerEvents: 'none'}}>{body}</svg>;
  return <svg width={w + h} height={h * 1.6} viewBox={`0 ${-h * 0.36} ${w + h} ${h * 1.6}`} style={{position: 'absolute', left: -h * 0.16, top: -h * 0.3, overflow: 'visible', mixBlendMode: 'multiply', pointerEvents: 'none'}}>{body}</svg>;
};
