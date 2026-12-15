// P4 shared bits (Part Four, L89-L101). Frame 0 of P4 = Part Four time 0 (vo/P4/lines.json). Every time in this folder is a
// Part-time second; a shot gets its own start through ShotStart, so `useT()` returns the Part time of the current frame.
// Same caption and footage grammar as p2b/p3b (copied, not imported, so the folders stay independent).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import P4_WORDS from '../../../vo/P4/words.json';
import P4_LINES from '../../../vo/P4/lines.json';
import {onScreen} from '../credits';
import {Credit, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';
import {SimTag as SimTagLib} from '../lib/SimTag';
import {EMBER, lut} from '../lib/thermal';

export {W, H, FPS, F_MACHINE, F_NARRATOR};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));        // hard ease-out (the minds' snap)
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
// visual tells C1 (14 Dec): the linear fade is retired; every fade now settles (fast off, cubic tail). Timings unchanged.
export const fade = (s: number, a: number, b: number) => settle(u01(s, a, b));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// colour roles: ember = people · the minds' inks = machines/compute · heat = the planet (CO2) · steel = neutral (TW, money)
export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F', dim: '#6D241C', deep: '#3a0f08'};
export const HEAT = {hot: '#E8A64A', red: '#C4402F', deep: '#5a1a12'};
export const STEEL = '#AFB7C2', STEEL_D = '#7A8498', STEEL_DD = '#3c434f';
export const WHITE = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546';
export const TODAY = 2026 + 11 / 12;                                                              // Dec 2026

export const ShotStart = React.createContext(0);
export const useT = () => useCurrentFrame() / FPS + React.useContext(ShotStart);                 // Part time of this frame
export const useU = () => { const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(); return f / Math.max(1, durationInFrames - 1); };
// visual tells C1 (14 Dec, from the p6/kit prototype): a motion vocabulary instead of one curve for everything.
//   snap   (above) things that are stated: numbers, ticks, markers. 3-5 frames, hard ease-out.
//   settle things that land and stay: labels, panels. Fast off, long cubic tail (for draws over ~3 s prefer 1-(1-t)^2).
//   drift  camera and fields: smooth (in-out), seconds long.
//   twos   a drawing being drawn: time advances in 2-frame steps (12 drawings a second, as hand animation). Never on camera
//          moves, pans or fields.
export const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
export const drift = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const twos = (s: number) => Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS;      // quantise a time (s) to 12 fps
export const useT2 = () => twos(useCurrentFrame() / FPS) + React.useContext(ShotStart);   // Part time on twos (useT for drawings)

// small mono source caption, top-left (Review 6, G9: out of the subtitle band)
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(u01(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (60 %, receding to 45 %), no box; `credit` = a picture
// credit (photo, footage, agency): bottom-left in lib/Credit.
export const Source: React.FC<{t: string; c?: string; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, c = '#C9C2B6', hold = false, since, credit = false}) => {
  const f = useCurrentFrame(), s = since ?? f / FPS, o = fade(s, 0.3, 0.9) * (hold ? 1 : SOURCE_RECEDE(s));
  if (credit) return <Credit t={t} since={since} />;
  return <div style={{position: 'absolute', left: 64, top: 40, maxWidth: 1700, ...SOURCE_TYPE, lineHeight: 1.35, color: c, opacity: SOURCE_TYPE.opacity * o}}>{onScreen(t)}</div>;
};
// 14 Dec labels audit (Geoff's D14): the big explainer Label and its bottom gradient are gone from Part Four (every one repeated the
// narration). What is kept is real context the picture and narration do not give (where it is, what it is): a small line in the
// source-caption style, top-left, landing on its word and leaving before `until`. No backdrop (a text shadow only).
// v8 (audit N1): the text runs through onScreen(), so "generated still" can never reach the screen.
export const Context: React.FC<{at: number; t: string; until?: number}> = ({at, t, until = 1e9}) => {
  const s = useT(), o = fade(s, at - 0.1, at + 0.35) * (1 - fade(s, until - 0.4, until));
  return <div style={{position: 'absolute', left: 64, top: 40, maxWidth: 1500, fontFamily: F_MACHINE, fontSize: 22, lineHeight: 1.35, color: '#E2DCD3', opacity: 0.95 * o,
    textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.6)'}}>{onScreen(t)}</div>;
};

// real footage (already trimmed and graded to the look by ffmpeg): slow push, optional slow drift
// visual tells G1 (14 Dec): real footage already moves, so it gets no added push by default; pass `push` only to move toward a named detail
export const Clip: React.FC<{src: string; from?: number; rate?: number; push?: number; origin?: string; x?: number}> = ({src, from = 0, rate = 1, push = 0, origin = '50% 50%', x = 0}) => {
  const u = useU();
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${x * u}px) scale(${1 + push * u})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};
// a still with real parallax from its depth map (Depth Anything V2 small), slow push and drift
export const Still25: React.FC<{img: string; push?: number; drift?: [number, number]; grade?: number}> = ({img, push = 0.07, drift = [0.012, 0.004], grade = 0}) =>
  <Parallax image={img} depth={img.replace(/\.(jpg|png)$/, '_depth.png')} push={push} drift={drift} fog={0} grade={grade} aspect={16 / 9} />;
// a plain still with a slow push and pan (satellite images: flat, so no depth)
// `linear` (14 Dec notes): a constant-rate push, the house slow camera (no ease-in-out peak)
export const Push: React.FC<{img: string; k0?: number; k1?: number; origin?: string; x0?: number; x1?: number; y0?: number; y1?: number; filter?: string; linear?: boolean}> = ({img, k0 = 1.02, k1 = 1.1, origin = '50% 50%', x0 = 0, x1 = 0, y0 = 0, y1 = 0, filter, linear}) => {
  const u = linear ? useU() : easeInOut(useU());
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', filter, transform: `translate(${lerp(x0, x1, u)}px, ${lerp(y0, y1, u)}px) scale(${lerp(k0, k1, u)})`, transformOrigin: origin}} />
  </AbsoluteFill>;
};

// word cues: the Part time a recorded word starts (vo/P4/words.json + lines.json). cue('L99', 'replaces') = first "replaces";
// cue('L99', 'chips', 2) = second "chips"; cueEnd() = when it ends. Matching ignores case and punctuation. A missing word throws
// (so a re-recorded line that dropped a cue word fails loudly instead of drifting).
const normW = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const cueW = (line: string, word: string, nth: number) => {
  const ws = (P4_WORDS as unknown as Record<string, [string, number, number][]>)[line], st = P4_LINES.lines.find((l) => l.line === line)?.start;
  if (!ws || st === undefined) throw new Error(`cue: no line ${line}`);
  const hits = ws.filter((w) => normW(w[0]) === normW(word));
  if (hits.length < nth) throw new Error(`cue: "${word}" #${nth} not in ${line}`);
  return [st + hits[nth - 1][1], st + hits[nth - 1][2]];
};
export const cue = (line: string, word: string, nth = 1) => cueW(line, word, nth)[0];
export const cueEnd = (line: string, word: string, nth = 1) => cueW(line, word, nth)[1];

// ---- Review 5 (G7, N44, N45): the daylight style for P4's maps and quantity shots. Paper ground, ink marks; same type sizes and
// positions as ChartKit's Title/Tag (on-screen text constant), only the colours change. Roles kept: warm = people, cool = machines.
export const DAY = {
  paper: '#EFEAE0', paper2: '#E4DDD0', ink: '#1E2733', ink2: '#4A5566', mute: '#7A7466', line: '#A79F90',
  sea: '#B9CFDD', seaDeep: '#9DBACD', land: '#EAE3D3', border: '#9A9385',
  slate: '#3A4656', pale: '#CBD0D7', cool: '#1D8DBA', coolD: '#0F6A90', warm: '#C9531F', copper: '#B8692E',
};
export const DayTitle: React.FC<{t: string; sub: string; c?: string; c2?: string}> = ({t, sub, c = DAY.ink, c2 = DAY.mute}) => (
  <div style={{position: 'absolute', left: 110, top: 64}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: c, letterSpacing: '-0.01em'}}>{t}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 24, color: c2, marginTop: 6}}>{sub}</div>
  </div>
);
// SVG arc sector of a disc, fractions a0..a1 of a full turn, clockwise from 12 o'clock
export const sector = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  if (a1 - a0 >= 0.9999) return `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
  const p = (a: number) => [cx + r * Math.sin(a * 2 * Math.PI), cy - r * Math.cos(a * 2 * Math.PI)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${cx},${cy}L${x0.toFixed(2)},${y0.toFixed(2)}A${r},${r} 0 ${a1 - a0 > 0.5 ? 1 : 0},1 ${x1.toFixed(2)},${y1.toFixed(2)}Z`;
};

// ---- Review 6 (Geoff's P4 v05 notes, batch 3) ----
// One solar art style for every solar mark in Part Four: a crystalline cell's iridescence (deep blue -> indigo -> violet -> teal,
// a thin gold sheen). Sunlight itself (the sun map, the sun) is the warm ramp in public/p4/sun_world_v2.png; panels are this.
export const SOL = {deep: '#13214F', cell: '#1F3478', indigo: '#33409C', violet: '#5E4AB2', teal: '#2A8FA6', sheen: '#D6B25A', line: '#24356F'};
export const SolarGrad: React.FC<{id: string; x1?: number; y1?: number; x2?: number; y2?: number; o?: number}> = ({id, x1 = 0, y1 = 1, x2 = 1, y2 = 0, o = 1}) =>
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    <stop offset="0" stopColor={SOL.deep} stopOpacity={o} /><stop offset="0.3" stopColor={SOL.indigo} stopOpacity={o} />
    <stop offset="0.55" stopColor={SOL.violet} stopOpacity={o} /><stop offset="0.8" stopColor={SOL.teal} stopOpacity={o} />
    <stop offset="0.93" stopColor={SOL.sheen} stopOpacity={o} /><stop offset="1" stopColor={SOL.teal} stopOpacity={o} />
  </linearGradient>;
// G10: the film's one simulated-claim indicator (motion/src/lib/SimTag.tsx), `at` in Part seconds
export const SimTag: React.FC<{at: number; light?: boolean; busy?: boolean; label?: string}> = ({at, light, busy, label}) =>
  <SimTagLib at={Math.max(0, at - React.useContext(ShotStart))} light={light} busy={busy} label={label} />;
// chart source lines live under the title block (third line), not in the subtitle band (docs/viz_audit.md §5)
export const SRC_Y = 206;
// Review 6 placeholder: a blank neutral frame with the shot it stands for (Midjourney / Blender / footage to come)
export const Placeholder: React.FC<{t: string; note?: string; inset?: [number, number, number, number]}> = ({t, note, inset}) => {
  const box: React.CSSProperties = inset ? {position: 'absolute', left: inset[0], top: inset[1], width: inset[2], height: inset[3]} : {position: 'absolute', inset: 0};
  return <div style={{...box, background: '#8E8E8A', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 40, boxSizing: 'border-box'}}>
    <div style={{fontFamily: F_MACHINE, fontSize: inset ? 24 : 34, color: '#1E1E1C', lineHeight: 1.35, maxWidth: inset ? inset[2] - 60 : 1400}}>PLACEHOLDER · {t}</div>
    {note && <div style={{fontFamily: F_MACHINE, fontSize: inset ? 17 : 22, color: '#34342F', marginTop: 16, maxWidth: inset ? inset[2] - 60 : 1300}}>{note}</div>}
  </div>;
};

// Review 6 heat-map style (Geoff: "depict heat with the heat-map style"): a scalar field 0..1 on a coarse grid, mapped through
// the film's EMBER ramp (lib/thermal.ts) and drawn smoothly upscaled under the crisp marks. f(x, y) takes frame pixels.
const EMBER_LUT = lut(EMBER);
export const drawHeat = (ctx: CanvasRenderingContext2D, f: (x: number, y: number) => number, cell = 8, blur = 6, alpha = 1) => {
  const cw = Math.ceil(W / cell), ch = Math.ceil(H / cell), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const x = c.getContext('2d')!, im = x.createImageData(cw, ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const v = Math.max(0, Math.min(1, f((i + 0.5) * cell, (j + 0.5) * cell))), k = (j * cw + i) * 4, t = Math.round(v * 1023) * 3;
    im.data[k] = EMBER_LUT[t]; im.data[k + 1] = EMBER_LUT[t + 1]; im.data[k + 2] = EMBER_LUT[t + 2]; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.filter = `blur(${blur}px)`; ctx.drawImage(c, 0, 0, cw * cell, ch * cell); ctx.restore();
};
