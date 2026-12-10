// P3A centrepiece, L65 -> L67 (+ the first 1.6 s of L69) as ONE continuous shot.
// (a) L65: the Part One Riemann board (sectionA/Blackboard.tsx plate, tools/edit/chalk_math.py maths in Hershey chalk) writes
//     itself stroke by stroke, in step with the narration; a prime number line and "Riemann, 1859" are added on their words;
//     the window's shadow edge creeps slowly across the sunlit patch and dust drifts in the shaft.
// (b) "three hundred most-studied open problems": the camera pulls back; the board is rank 1 of 300 slates on a raked wall,
//     front rows = Binder's top 100 (rank order centre-out). Each named slate carries the REAL statement and the year posed
//     (data/binder_problems.csv, built by build/build_wall.py); ranks the post does not name are faint erased chalk only.
// (c) "in a normal year about one percent": three unnamed slates are ticked slowly in ember (an illustration of the rate:
//     about 3 a year, Binder's 1%/yr; they are not specific problems, and the marks fade when the real count starts).
// (d) "Since May 2026, almost a third": the 48 problems the CSV marks solved are ticked in ink in quick succession; the other
//     47 of Binder's 95 are a count, "+ 47 more" (his post does not name them). The camera drifts in to read the famous ones.
// (e) "thirty-two of the top hundred": the front five rows hold, the rest dims; 19 named ticks + 13 more = 32.
// (f) "twelve thousand and thirty-five thousand researcher-years": the ticked slates drain into a stack of researcher-year
//     units (ember: human work), 12,000 solid (straight-line estimate) then to 35,000 (logarithmic fit), held into L69.
// Times are seconds on the Part Three timeline (vo/P3/lines.json); frame 0 of this component = its `at` (default WALL_AT).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, easeInOut} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import slatesJ from './slates.json';
import chalk from './hero_chalk.json';
import fit from './camfit.json';
import {Cam, V3, add, applyH, css3d, homography, invH, lookAt, mixCam, mul, project, cross} from './geom';
import {L, FPS} from './timing';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const EMBER = '#F06A2A', CHALK = '#F2EFE6', MIST = '#B9B2A8';
export const WALL_AT = L.L65;
export const WALL_END = L.L69 + 1.6;
const T_PULL = L.L67 + 2.24;                                   // "three hundred"

// ---- geometry: slates of width 1 on a wall leaning back 20 degrees from vertical (raked like a lecture theatre)
const BW = 2400, BH = 1300, SH = BH / BW, GX = 1.12, GA = 0.66, TH = (20 * Math.PI) / 180;
const UP: V3 = [0, Math.cos(TH), -Math.sin(TH)], RIGHT: V3 = [1, 0, 0], DOWN: V3 = [0, -UP[1], -UP[2]], NORMAL = cross(RIGHT, DOWN);
type Slate = {rank: number; name: string; year: string; solved: boolean; row: number; col: number; w: number; h: number};
const SL = slatesJ as Slate[];
const tl = (s: Slate): V3 => add(add([(s.col - 9.5) * GX - 0.5, 0, 0], mul(UP, s.row * GA + SH)), [0, 0, 0]);
const corners = (s: Slate): V3[] => { const a = tl(s); return [a, add(a, RIGHT), add(add(a, RIGHT), mul(DOWN, SH)), add(a, mul(DOWN, SH))]; };
const HERO = SL.find((s) => s.rank === 1)!;

// the plate's camera, fitted to the board (build/fit_camera.py): local (u right, v down, n) -> camera
const fitCam = (): Cam => {
  const Rl = fit.R as number[][], t = fit.t as V3, B = [RIGHT, DOWN, NORMAL];
  const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => Rl[i][0] * B[0][j] + Rl[i][1] * B[1][j] + Rl[i][2] * B[2][j]));
  const o = tl(HERO);
  const C: V3 = [0, 1, 2].map((j) => o[j] - (R[0][j] * t[0] + R[1][j] * t[1] + R[2][j] * t[2])) as V3;
  return {R, C, f: fit.f, cx: 960, cy: 540};
};
const CAM0 = fitCam();
// the plate's 2D push during L65 (as Blackboard.tsx): screen' = k * screen + (dx, dy)
const push = (t: number) => { const u = easeInOut(Math.min(1, Math.max(0, (t - L.L65) / (T_PULL - L.L65)))); const k = 1 + 0.1 * u;
  return {k, dx: (1 - k) * 0.45 * 1920 - 50 * u, dy: (1 - k) * 0.5 * 1080 + 16 * u}; };
const QUAD: [number, number][] = [[0, -540], [1700, 200], [1736, 874], [0, 1030]];

// camera keyframes after the pull (Part time)
const wallC = (row: number): V3 => add([0, 0, 0], mul(UP, row * GA + SH / 2));
const KEYS: [number, () => Cam][] = [
  [T_PULL, () => { const p = push(T_PULL); return {...CAM0, f: CAM0.f * p.k, cx: 960 * p.k + p.dx, cy: 540 * p.k + p.dy}; }],
  [L.L67 + 6.6, () => lookAt([0, 3.2, 22.5], [0, 4.4, -1.7], 1640)],                 // the whole wall
  [L.L67 + 9.4, () => lookAt([0, 3.1, 21.0], [0, 4.2, -1.6], 1640)],                 // slow drift in
  [L.L67 + 13.6, () => lookAt([-0.45, 0.62, 2.2], [0.12, 0.6, -0.1], 1150)],        // close: read the famous ones
  [L.L67 + 14.4, () => lookAt([-0.2, 0.62, 2.15], [0.35, 0.6, -0.1], 1150)],
  [L.L67 + 16.6, () => lookAt([0, 2.0, 13.6], [0, 2.7, -0.55], 1120)],              // the front five rows
  [L.L67 + 19.6, () => lookAt([0, 2.05, 14.0], [0, 2.7, -0.55], 1120)],
  [L.L67 + 23.0, () => lookAt([0, 2.6, 22.0], [0, 0.6, -1.7], 1300)],                // the wall rises: the stack below
  [WALL_END, () => lookAt([0, 2.6, 22.6], [0, 0.55, -1.7], 1300)],
];
const camAt = (t: number): Cam => {
  if (t <= T_PULL) { const p = push(t); return {...CAM0, f: CAM0.f * p.k, cx: 960 * p.k + p.dx, cy: 540 * p.k + p.dy}; }
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [ta, a] = KEYS[i], [tb, b] = KEYS[i + 1];
  return mixCam(a(), b(), easeInOut(Math.min(1, Math.max(0, (t - ta) / (tb - ta)))));
};

// ---- the hero chalk: groups written in order, each over its own span (seconds after L65 starts)
type Group = {id: string; paths: {d: string; len: number}[]};
const SPANS: Record<string, [number, number]> = {F1: [0.5, 7.0], F2: [7.4, 12.6], F3: [13.0, 19.6], NL_axis: [21.4, 22.5], R1859: [25.3, 26.9],
  F5: [27.4, 31.6], strip: [31.8, 36.2], F4: [36.6, 41.2]};
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29].forEach((p, i) => { SPANS[`P${p}`] = [22.6 + i * 0.17, 22.6 + i * 0.17 + 0.3]; });
const GROUPS = (chalk.groups as Group[]).map((g) => ({...g, total: g.paths.reduce((a, p) => a + p.len, 0)}));
const ChalkSvg: React.FC<{t: number}> = ({t}) => {
  const s = t - L.L65;
  return <svg width={BW} height={BH} viewBox={`0 0 ${BW} ${BH}`} style={{position: 'absolute', left: 0, top: 0}}>
    <g fill="none" stroke={CHALK} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round">
      {GROUPS.map((g) => {
        const [a, b] = SPANS[g.id]; if (s < a) return null;
        let left = g.total * Math.min(1, (s - a) / (b - a));
        return g.paths.map((p, i) => {
          if (left <= 0) return null;
          const shown = Math.min(p.len, left); left -= p.len;
          return <path key={g.id + i} d={p.d} strokeDasharray={`${p.len + 1} ${p.len + 1}`} strokeDashoffset={p.len - shown} />;
        });
      })}
    </g>
  </svg>;
};

// the window's shadow edge creeping over the sunlit patch (screen-space line g = const, mapped into board space)
const HB = homography(BW, BH, QUAD), HBi = invH(HB);
const DIR: [number, number] = [0.364, 0.931], START: [number, number] = [650, -253], G0 = 781;
const lineAt = (g: number, x: number): [number, number] => applyH(HBi, x, (g - (x - START[0]) * DIR[0]) / DIR[1] + START[1]);
const creep = (t: number) => 92 * Math.min(1, Math.max(0, (t - L.L65) / (T_PULL - L.L65)));
const Band: React.FC<{t: number; fill: string; id: string}> = ({t, fill, id}) => {
  const c = creep(t); if (c < 1) return null;
  const pts = [lineAt(G0 - 70, 430), lineAt(G0 - 70, 1430), lineAt(G0 + c, 1430), lineAt(G0 + c, 430)];
  return <svg width={BW} height={BH} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'darken'}}>
    <filter id={id}><feGaussianBlur stdDeviation={6} /></filter>
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} filter={`url(#${id})`} />
  </svg>;
};

// the hero board's contents in board space (2400 x 1300)
const HeroBoard: React.FC<{t: number; frame: number; tick?: React.ReactNode}> = ({t, frame, tick}) => (
  <>
    <Img src={staticFile('p3a/hero_board.jpg')} style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH}} />
    <Band t={t} fill="rgb(56,59,57)" id="band1" />
    <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, opacity: 0.26, filter: 'url(#p3achalk) blur(0.35px)'}}><ChalkSvg t={t} /></div>
    <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, mixBlendMode: 'screen', filter: 'url(#p3achalk) blur(0.35px)',
      WebkitMaskImage: `url(${staticFile('p3a/hero_light.png')})`, WebkitMaskSize: '100% 100%'}}><ChalkSvg t={t} /></div>
    <Band t={t} fill="rgb(96,96,92)" id="band2" />
    {tick}
    <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 26px #5a3a22', opacity: frame}} />
  </>
);

// ---- marks
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const Tick: React.FC<{w: number; h: number; u: number; color: string; seed: number}> = ({w, h, u, color, seed}) => {
  if (u <= 0) return null;
  const j = (k: number) => (hash(seed * 7 + k) - 0.5) * 0.02 * w;
  const pts = [[0.6 * w + j(1), 0.5 * h + j(2)], [0.69 * w + j(3), 0.74 * h + j(4)], [0.9 * w + j(5), 0.16 * h + j(6)]];
  const len = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) + Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
  return <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
    <path d={`M${pts[0].join(' ')} L${pts[1].join(' ')} L${pts[2].join(' ')}`} fill="none" stroke={color} strokeWidth={0.045 * w} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - Math.min(1, u))} />
  </svg>;
};
// solved (CSV): ticked in quick succession, front-centre first, between "Since" and "fallen"
const SOLVED = SL.filter((s) => s.solved).sort((a, b) => a.rank - b.rank);
const T_INK0 = L.L67 + 9.6, T_INK1 = L.L67 + 12.9;
const inkAt = (i: number) => T_INK0 + (i / (SOLVED.length - 1)) * (T_INK1 - T_INK0 - 0.25);
const EMBER_RANKS = [44, 137, 251];                       // three unnamed slates: the normal year's ~3 (illustrative)
const emberAt = (i: number) => L.L67 + 6.2 + i * 0.75;
const EMBER_OUT: [number, number] = [L.L67 + 9.4, L.L67 + 10.2];
const NAMED_SOLVED = SOLVED.length, TOTAL_SOLVED = 95, TOP100 = 32, TOP100_NAMED = SOLVED.filter((s) => s.rank <= 100).length;

// ---- the stack of researcher-years (screen space)
const STACK = {x: 260, y1: 1000, cols: 350, rows: 100, cell: 3.2};
const SY = (rows: number) => STACK.y1 - rows * STACK.cell, SWD = STACK.cols * STACK.cell;
const stackN = (t: number) => {
  const a = L.L67 + 20.4, b = L.L67 + 24.4, c = L.L67 + 25.1, d = L.L67 + 26.6;
  if (t < a) return 0;
  if (t < b) return 12000 * easeInOut((t - a) / (b - a));
  if (t < c) return 12000;
  return 12000 + 23000 * easeInOut(Math.min(1, (t - c) / (d - c)));
};
const StackCanvas: React.FC<{t: number; marked: [number, number][]}> = ({t, marked}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const n = stackN(t);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, 1920, 1080);
    const {x, y1, cols, cell} = STACK;
    const full = Math.floor(n);
    for (let i = 0; i < full; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      ctx.fillStyle = i < 12000 ? EMBER : 'rgba(240,106,42,0.42)';
      ctx.fillRect(x + c * cell, y1 - (r + 1) * cell, cell - 0.9, cell - 0.9);
    }
    // the drain: ember units fall from the ticked slates toward the growing edge of the stack
    if (n > 0 && n < 34990) {
      const fr = Math.floor(n / cols), fc = n % cols;
      for (let k = 0; k < 90; k++) {
        const ph = (t * 0.9 + hash(k) ) % 1, src = marked[k % Math.max(1, marked.length)];
        if (!src) break;
        const tx = x + ((fc + (hash(k + 99) - 0.5) * 120 + cols) % cols) * cell, ty = y1 - (fr + 1) * cell;
        const e = ph * ph;
        ctx.fillStyle = EMBER; ctx.globalAlpha = 0.85 * Math.sin(ph * Math.PI);
        ctx.fillRect(src[0] + (tx - src[0]) * e, src[1] + (ty - src[1]) * ph, 3, 3);
      }
      ctx.globalAlpha = 1;
    }
  }, [n, t, marked]);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

const Label: React.FC<{x: number; y: number; size: number; o: number; c?: string; mono?: boolean; w?: number; anchor?: 'left' | 'right'; children: React.ReactNode}> = ({x, y, size, o, c = CHALK, mono, w = 1200, anchor = 'left', children}) =>
  o <= 0 ? null : <div style={{position: 'absolute', [anchor]: anchor === 'left' ? x : 1920 - x, top: y, width: w, textAlign: anchor, opacity: o, color: c, fontSize: size, lineHeight: 1.2,
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '118%', fontVariantNumeric: 'tabular-nums'}}>{children}</div>;

export const Wall: React.FC<{at?: number}> = ({at = WALL_AT}) => {          // at: where the Sequence starts (the Part card's dissolve starts it early)
  const frame = useCurrentFrame(), t = at + frame / FPS;
  const cam = camAt(t);
  const p = push(Math.min(t, T_PULL));
  const room = 1 - ramp(t, T_PULL + 0.1, T_PULL + 1.4);                  // the classroom gives way to the wall
  const others = ramp(t, T_PULL + 0.4, T_PULL + 2.0);
  const blend = ramp(t, T_PULL, T_PULL + 1.6);                           // plate corners -> 3D corners for the hero
  const front = ramp(t, L.L67 + 14.3, L.L67 + 15.3) * (1 - ramp(t, L.L67 + 19.6, L.L67 + 20.6));   // (e): only the top 100 stay lit
  const stackO = ramp(t, L.L67 + 19.8, L.L67 + 20.8);
  const marked: [number, number][] = [];

  const items = SL.map((s) => {
    const isHero = s.rank === 1, w = isHero ? BW : s.w, h = isHero ? BH : s.h;
    const pc = corners(s).map((c) => project(cam, c));
    if (pc.some((q) => q[2] < 0.08) || (!isHero && others <= 0)) return null;
    let quad = pc.map((q) => [q[0], q[1]] as [number, number]);
    if (isHero && blend < 1) {
      const plate = QUAD.map(([x, y]) => [x * p.k + p.dx, y * p.k + p.dy] as [number, number]);
      quad = plate.map((q, i) => [q[0] + (quad[i][0] - q[0]) * blend, q[1] + (quad[i][1] - q[1]) * blend] as [number, number]);
    }
    const xs = quad.map((q) => q[0]), ys = quad.map((q) => q[1]);
    if (Math.max(...xs) < -50 || Math.min(...xs) > 1970 || Math.max(...ys) < -50 || Math.min(...ys) > 1130) return null;
    // light: a raking key from the upper left, falling off across the wall; (e) dims all but the front five rows
    const key = Math.min(1, Math.max(0.6, 1.04 - 0.012 * Math.abs(s.col - 6) - 0.016 * s.row));
    const dim = s.row >= 5 ? 1 - 0.72 * front : 1;
    const light = isHero && room > 0 ? 1 : key * dim * (1 - 0.55 * stackO);
    const solvedI = SOLVED.indexOf(s);
    const inkU = solvedI >= 0 ? (t - inkAt(solvedI)) / 0.28 : 0;
    const ei = EMBER_RANKS.indexOf(s.rank);
    const emberU = ei >= 0 ? (t - emberAt(ei)) / 0.9 : 0;
    const emberO = 1 - ramp(t, ...EMBER_OUT);
    if (solvedI >= 0 && inkU > 0) marked.push([(xs[0] + xs[2]) / 2, (ys[0] + ys[2]) / 2]);
    const H = homography(w, h, quad);
    const z = pc.reduce((a, q) => a + q[2], 0);
    const tick = <>
      {solvedI >= 0 && <Tick w={w} h={h} u={inkU} color={INKS[1 + (s.rank % 6)]} seed={s.rank} />}
      {ei >= 0 && emberO > 0 && <div style={{opacity: emberO}}><Tick w={w} h={h} u={emberU} color={EMBER} seed={s.rank} /></div>}
    </>;
    return {z, el: <div key={s.rank} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: css3d(H), backfaceVisibility: 'hidden', opacity: isHero ? 1 : others}}>
      {isHero ? <HeroBoard t={Math.min(t, T_PULL + 0.01)} frame={1 - room} tick={null} /> : <Img src={staticFile(`p3a/slates/${String(s.rank).padStart(3, '0')}.jpg`)} style={{width: w, height: h, display: 'block'}} />}
      {tick}
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 1 - Math.min(1, light)}} />
    </div>};
  }).filter(Boolean) as {z: number; el: React.ReactNode}[];
  items.sort((a, b) => b.z - a.z);

  // labels
  const s67 = t - L.L67;
  const capA = ramp(t, L.L65 + 17.4, L.L65 + 18.4) * (1 - ramp(t, T_PULL - 0.6, T_PULL));
  const capB = ramp(t, L.L65 + 28.4, L.L65 + 29.4) * (1 - ramp(t, T_PULL - 0.6, T_PULL));
  const title = ramp(s67, 4.0, 5.0) * (1 - ramp(s67, 13.4, 14.1));
  const normal = ramp(s67, 6.1, 6.8) * (1 - ramp(s67, 9.3, 10.0));
  const inked = SOLVED.filter((_, i) => t >= inkAt(i) + 0.15).length;
  const cnt = ramp(s67, 9.5, 10.0) * (1 - ramp(s67, 13.6, 14.1));
  const more = ramp(s67, 12.8, 13.3);
  const top = ramp(s67, 14.3, 15.0) * (1 - ramp(s67, 19.4, 20.2));
  const decades = ramp(s67, 16.4, 17.2);
  const st = (k: number) => ramp(s67, k, k + 0.6);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id="p3achalk" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} result="grain" />
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.7 1.32" result="mask" />
        <feMorphology in="SourceGraphic" operator="dilate" radius={1.1} result="thick" />
        <feComposite in="thick" in2="mask" operator="in" result="chalky" />
        <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={1} seed={7} result="wobble" />
        <feDisplacementMap in="chalky" in2="wobble" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
    {/* the classroom (the Part One plate) and the dust in its sunlight */}
    {room > 0 && <AbsoluteFill style={{opacity: room, transformOrigin: '0 0', transform: `translate(${p.dx}px, ${p.dy}px) scale(${p.k})`}}>
      <Img src={staticFile('sectionA/blackboard_clean.png')} style={{width: 1920, height: 1080}} />
      <Dust t={t} />
    </AbsoluteFill>}
    {items.map((i) => i.el)}
    {/* captions and labels */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 26%)', opacity: Math.max(title, cnt, top)}} />
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0) 70%)', opacity: stackO}} />
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 20%)', opacity: Math.max(capA, 1 - room > 0 ? 1 : 0)}} />
    <Label x={110} y={938} size={21} o={capA} mono c={MIST} w={1700}>Riemann hypothesis: proof released by Levent Alpöge with Claude, 20 November 2026, with a formal proof in Lean</Label>
    <Label x={110} y={970} size={21} o={capB} mono c={MIST} w={1700}>Source: L. Alpöge, alpo.ge/remark.pdf · independent audit of the Lean archive, arXiv 2611.37492</Label>
    <Label x={110} y={64} size={54} o={title} w={1700}>The 300 most-studied open problems in mathematics</Label>
    <Label x={112} y={140} size={23} o={title} mono c={MIST}>ranked by how often papers name them (zbMATH) · front five rows: the top 100</Label>
    <Label x={112} y={196} size={30} o={normal} mono c={EMBER}>a normal year: about 1% solved · about 3 of 300</Label>
    <Label x={1810} y={64} size={92} o={cnt} anchor="right" w={900}>{inked}</Label>
    <Label x={1810} y={176} size={23} o={cnt} anchor="right" w={900} mono c={MIST}>solved since May 2026, named in Binder's post</Label>
    <Label x={1810} y={212} size={26} o={cnt * more} anchor="right" w={900} mono>+ {TOTAL_SOLVED - NAMED_SOLVED} more he does not name · {TOTAL_SOLVED} of 300</Label>
    <Label x={110} y={64} size={92} o={top}>{TOP100}<span style={{fontSize: 40, color: MIST}}> of the top 100</span></Label>
    <Label x={112} y={176} size={23} o={top} mono c={MIST}>{TOP100_NAMED} named here + {TOP100 - TOP100_NAMED} more · since May 2026</Label>
    <Label x={112} y={212} size={26} o={top * decades} mono>more than in 1992–2025 combined</Label>
    {stackO > 0 && <div style={{position: 'absolute', left: STACK.x - 16, top: SY(100) - 16, width: SWD + 32, height: SY(0) - SY(100) + 32, background: '#000', opacity: stackO}} />}
    {stackO > 0 && <StackCanvas t={t} marked={marked} />}
    <Label x={STACK.x} y={SY(100) - 112} size={40} o={stackO} w={1500}>Human research these would have needed</Label>
    <Label x={STACK.x} y={SY(100) - 58} size={22} o={stackO} mono c={MIST} w={1500}>Binder's estimate for the 88 solved by AI or with it · one square = one researcher-year</Label>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: stackO}}>
      <line x1={STACK.x + SWD + 6} x2={STACK.x + SWD + 18} y1={SY(12000 / 350)} y2={SY(12000 / 350)} stroke={MIST} strokeWidth={1.5} opacity={st(23.7)} />
      <line x1={STACK.x + SWD + 6} x2={STACK.x + SWD + 18} y1={SY(100)} y2={SY(100)} stroke={MIST} strokeWidth={1.5} opacity={st(25.9)} />
    </svg>
    <Label x={STACK.x + SWD + 28} y={SY(12000 / 350) - 22} size={32} o={st(23.7)} w={420}>12,000</Label>
    <Label x={STACK.x + SWD + 28} y={SY(12000 / 350) + 16} size={18} o={st(23.9)} mono c={MIST} w={420}>straight-line estimate</Label>
    <Label x={STACK.x + SWD + 28} y={SY(100) - 22} size={32} o={st(25.9)} w={420}>35,000</Label>
    <Label x={STACK.x + SWD + 28} y={SY(100) + 16} size={18} o={st(26.1)} mono c={MIST} w={420}>if each problem takes more effort than the last</Label>
    <Label x={110} y={1036} size={18} o={1 - room} mono c={MIST} w={1700}>Source: D. Binder, Quantifying the mathocalypse, Dec 2026 (LessWrong) · statements and years: data/binder_problems.csv</Label>
  </AbsoluteFill>;
};

// dust motes drifting in the shaft (plate space), lit only where the plate's light falls
const MOTES = Array.from({length: 110}, (_, i) => ({x: 300 + hash(i) * 1300, y: 80 + hash(i + 500) * 900, r: 0.8 + hash(i + 900) * 1.6, v: 4 + hash(i + 77) * 9, ph: hash(i + 31) * 6.28}));
const Dust: React.FC<{t: number}> = ({t}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, WebkitMaskImage: `url(${staticFile('sectionA/blackboard_light_a.png')})`, WebkitMaskSize: '100% 100%'}}>
    {MOTES.map((m, i) => {
      const x = m.x + t * m.v * 0.6 + Math.sin(t * 0.4 + m.ph) * 14, y = ((m.y + t * m.v) % 1000) + 40 + Math.cos(t * 0.33 + m.ph) * 10;
      return <circle key={i} cx={x} cy={y} r={m.r} fill="#FFF6E8" opacity={0.42} />;
    })}
  </svg>
);
