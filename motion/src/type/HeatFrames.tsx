// v03 type frames on the THERMAL surface (refs DOG3, DOG4, DOG5, DOG11, DOG12) with light, wide type.
// Part cards: a heat body rises from the bottom edge, screen right; its size is the Part's hour (the film's sunrise).
// The Gap Ruler is a heated capsule (DOG4) with crisp hairline ticks on top. Nothing glows: heat is a field, marks are crisp.
// mode 'spectral' = the second surface (DOG7/10/13): paper ground, lilac -> violet -> pink -> yellow -> acid lime, black type.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_ARCHIVE, F_MACHINE, F_NARRATOR, FPS, H, W, ease} from '../lib/theme';
import {SPACE, SPECTRAL, THERMAL, Stop, blotch, grain, groundV, lut, paintField, rim, vnoise} from '../lib/thermal';
import {THINK_LABEL, THINK_X} from '../lib/series';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], {...clamp, easing: ease});
const wide = (wght: number, wdth = 125): React.CSSProperties => ({fontFamily: F_NARRATOR, fontWeight: wght, fontStretch: `${wdth}%`});
const mono: React.CSSProperties = {fontFamily: F_MACHINE, fontSize: 26, letterSpacing: '0.02em'};
const T_LUT = lut(THERMAL), S_LUT = lut(SPECTRAL), D_LUT = lut(SPACE);

// hour of each Part (0 night .. 1 noon): drives the size of the heat body
const SUN: Record<number, number> = {1: 0.12, 2: 0.04, 3: 0.35, 4: 0.62, 5: 0.85, 6: 1.0, 7: 0.8};
const TITLE: Record<number, string> = {1: 'The Two Crossovers', 2: 'The Takeoff and the Pact', 3: 'The Mind', 4: 'The Engine', 5: 'The Hands', 6: 'The Home'};
// the physical-work crossover: "around 2040" (Geoff, 11 Dec; the simulation crosses at 2039.8). P7's card (p7/Card.tsx) imports it.
export const PHYS_X = 2039.8;
const SPAN: Record<number, [number, number]> = {1: [2026.9, 2040.1], 2: [2027, 2030], 3: [2026.9, 2040], 4: [2026.9, 2040], 5: [2030, 2040], 6: [2026.9, 2040]};
const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
// Part card subtitles (Geoff, 11 Dec batch 3: "tag + a line under each Part title"; docs/premise_audit.md proposal 3): one quiet line under
// every Part title, led by the SIMULATION tag's dash glyph (lib/SimTag), so each Part opens with a premise reminder and no narration.
// Years = the stretch of the run each Part covers. Same style and size on every card (P7's card, p7/Card.tsx, uses CardSub too).
export const SUBTITLE: Record<number, string> = {
  1: 'today, and the simulated run that goes well · 2026–2040',
  2: 'the simulated run that goes well · 2027–2030',
  3: 'the simulated run that goes well · 2029–2040 · science and medicine dates: expert forecasts',
  4: 'the simulated run that goes well · 2027–2040',
  5: 'the simulated run that goes well · 2030–2040',
  6: 'the simulated run that goes well · 2027–2040',
  7: 'the runs that go badly, and the one that goes well · 2027–2040',
};
/** the line under a Part title: in the title block's flow (so a two-line title pushes it down), fades in after the title */
export const CardSub: React.FC<{part: number; s: number; ink: string}> = ({part, s, ink}) =>
  <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 24, marginLeft: 10, opacity: 0.8 * fade(s, 1.1, 2.1)}}>
    <svg width={30} height={6} style={{flex: 'none'}}><rect x={0} y={1} width={11} height={4} fill={ink} /><rect x={17} y={1} width={11} height={4} fill={ink} /></svg>
    <span style={{fontFamily: F_MACHINE, fontSize: 26, letterSpacing: '0.02em', color: ink, whiteSpace: 'nowrap', textShadow: '0 0 3px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.75)'}}>{SUBTITLE[part]}</span>
  </div>;

const Field: React.FC<{f: (x: number, y: number) => number; stops: Stop[]; table: Uint8ClampedArray; frame: number; deps: unknown[]}> = ({f, stops, table, frame, deps}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    paintField(ctx, W, H, f, stops, 3, table, stops === SPECTRAL ? 0 : 560);
    grain(ctx, W, H, frame * 7919 + 1, 9);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

// distance from point to a horizontal capsule (x0..x1 at y, radius r); negative inside
const capsule = (x: number, y: number, x0: number, x1: number, cy: number, r: number) => {
  const dx = Math.max(x0 - x, 0, x - x1);
  return Math.hypot(dx, y - cy) - r;
};

// carry (match cuts, 12 Dec): the axis, its ticks and year labels are already up at frame 0 (carried in from the previous shot's
// axis, e.g. P3B's lifespan chart -> Part Four); the gap bar, brackets and crossover labels arrive as on every card.
// morph (match cuts, 12 Dec): on the card's exit the ruler becomes the next shot's year axis: k 0 -> 1 moves the line to `y` and each
// year to x(yr), ticks to `tick` (top, bottom offsets) and fades the year labels, the gap bar, brackets and crossover labels (marks 1 -> 0).
// Years for which keep(yr) is false fade with the labels (outside the next axis).
export type RulerMorph = {k: number; y: number; x: (yr: number) => number; tick: (yr: number) => [number, number]; marks: number; keep: (yr: number) => boolean; l: number; r: number; ink?: string};
export const Ruler: React.FC<{s: number; part: number; y: number; ink: string; dim: string; gap?: string; carry?: boolean; morph?: RulerMorph}> = ({s, part, y: y0, ink, dim, gap = '#D03A1F', carry = false, morph}) => {
  const X0 = 2026, X1 = 2042, l0 = 160, r0 = W - 160, mk = morph?.k ?? 0;
  const xc = (yr: number) => l0 + ((yr - X0) / (X1 - X0)) * (r0 - l0);
  const x = (yr: number) => morph ? xc(yr) + (morph.x(yr) - xc(yr)) * mk : xc(yr);
  const y = morph ? y0 + (morph.y - y0) * mk : y0, l = morph ? l0 + (morph.l - l0) * mk : l0, r = morph ? r0 + (morph.r - r0) * mk : r0;
  const [a, b] = SPAN[part];
  const mm = morph?.marks ?? 1, o = fade(s, 0.4, 1.4), oa = carry ? 1 : o;
  const tk = (yr: number): [number, number] => { const c = yr % 5 === 0 ? 14 : 7; if (!morph) return [y - c, y + c]; const [t0, t1] = morph.tick(yr); return [y - c + (t0 + c) * mk, y + c + (t1 - c) * mk]; };
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g opacity={oa} stroke={morph?.ink && mk > 0 ? morph.ink : ink} strokeWidth={1.5}>
        <line x1={l} x2={r} y1={y} y2={y} strokeOpacity={0.6} />
        {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((yr) => (
          <line key={yr} x1={x(yr)} x2={x(yr)} y1={tk(yr)[0]} y2={tk(yr)[1]} strokeOpacity={0.7 * (!morph || morph.keep(yr) ? 1 : mm)} />
        ))}
      </g>
      <g opacity={o * mm} stroke={ink} strokeWidth={1.5}>
        {/* the gap between the crossovers: a flat bar in DOG11 red, no halo */}
        <rect x={x(THINK_X)} y={y - 3} width={(x(PHYS_X) - x(THINK_X)) * fade(s, 0.8, 2.6)} height={6} fill={gap} stroke="none" />
        {/* this Part's span: two thin brackets */}
        {[a, b].map((v, i) => <path key={i} d={`M${x(v) + (i ? -10 : 10)},${y - 44} H${x(v)} V${y + 44} H${x(v) + (i ? -10 : 10)}`} fill="none" />)}
      </g>
      <g opacity={oa * mm} style={{...mono, paintOrder: 'stroke'}} fill={ink} stroke="#000" strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round">
        {[2026, 2030, 2035, 2040].map((yr) => <text key={yr} x={x(yr)} y={y + 64} textAnchor="middle" fill={dim}>{yr}</text>)}
      </g>
      <g opacity={o * mm} style={{...mono, paintOrder: 'stroke'}} fill={ink} stroke="#000" strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round">   {/* keyline: legible where the lifted ruler crosses the heat limb */}
        <text x={x(THINK_X)} y={y - 54} textAnchor="middle">{`thinking · ${THINK_LABEL}`}</text>
        <text x={x(PHYS_X)} y={y - 54} textAnchor="end">physical · around 2040</text>
      </g>
    </svg>
  );
};

export type HeatVariant = 'part' | 'number' | 'title' | 'wells';
// overlay: the Part card's type and ruler only (no field), over a live heat-vision Earth (the opening's title -> Part One)
export const HeatFrames: React.FC<{variant: HeatVariant; part?: number; mode?: 'thermal' | 'spectral'; plate?: string; overlay?: boolean; carry?: boolean; ruler?: boolean}> = ({variant, part = 3, mode = 'thermal', plate, overlay = false, carry = false, ruler = true}) => {
  const frame = useCurrentFrame();
  const s = frame / FPS;

  if (variant === 'part') {
    const spectral = mode === 'spectral';
    const sun = SUN[part];
    const grow = fade(s, 0.0, 3.0);
    const R = spectral ? (260 + 820 * sun) * (0.85 + 0.15 * grow) : (700 + 900 * sun) * (0.96 + 0.04 * grow);
    const cx = spectral ? W * 0.7 : W * 0.66, cy = spectral ? H + R * 0.42 : H + R * (0.86 - 0.5 * sun) - 60 * grow;
    const X0 = 2026, X1 = 2042, l = 160, r = W - 160, ry = 810;   // G9 (11 Dec): the ruler and its year labels (ry + 64 = 874) sit above the subtitle band (y > 920)
    const xr = (yr: number) => l + ((yr - X0) / (X1 - X0)) * (r - l);
    const capGrow = fade(s, 0.8, 2.6);
    const f = (x: number, y: number) => {
      if (spectral) {
        let v = 0.02 + 0.05 * (y / H) + 0.02 * vnoise(x / 300, y / 220, s * 0.4);
        const d = Math.hypot(x - cx, y - cy) - R * 0.35;
        v = Math.max(v, 0.86 * Math.exp(-Math.max(0, d) / (R * 0.55)));
        const c1 = xr(THINK_X), c2 = c1 + (xr(PHYS_X) - c1) * capGrow;
        if (capGrow > 0) v = Math.max(v, 0.9 * Math.exp(-Math.max(0, capsule(x, y, c1, c2, ry, 9)) / 4));
        return v;
      }
      // DOG11: the Earth rising from the bottom edge; its limb burns hardest toward screen right (light from the future)
      const g = groundV(x, y, s);
      const sd = R - Math.hypot(x - cx, y - cy);
      const ang = Math.atan2(y - cy, x - cx); // -pi/2 = top
      const heat = Math.min(1, 0.35 + 0.65 * sun + 0.3 * Math.cos(ang + 0.35));
      let v = rim(sd, heat, 60 + 140 * sun, 40 + 90 * sun);
      if (v > 0.88) v += blotch(x, y, s);
      v = Math.max(g, v);
      return v;
    };
    const ink = spectral ? '#111110' : '#F5E6DE', dim = spectral ? '#3A3540' : '#A8895C';
    return (
      <AbsoluteFill style={{background: overlay ? 'transparent' : spectral ? '#EDEAE3' : '#040404'}}>
        {!overlay && <Field f={f} stops={spectral ? SPECTRAL : SPACE} table={spectral ? S_LUT : D_LUT} frame={frame} deps={[frame, part, mode]} />}
        <div style={{position: 'absolute', left: 160, top: 250, ...mono, color: dim, opacity: fade(s, 0.2, 1.0)}}>Part {WORDS[part]}</div>
        <div style={{position: 'absolute', left: 150, top: 300, width: 1500}}>
          <div style={{...wide(200), fontSize: 170, lineHeight: 1.0, letterSpacing: '-0.03em', color: ink, opacity: fade(s, 0.3, 1.6)}}>
            {TITLE[part]}
          </div>
          <CardSub part={part} s={s} ink={spectral ? dim : '#D9C7B4'} />
        </div>
        {ruler && <Ruler s={s} part={part} y={ry} ink={ink} dim={dim} gap={spectral ? '#111110' : '#D03A1F'} carry={carry} />}   {/* ruler={false}: the card draws it itself (a morphing exit, p2a/Card) */}
      </AbsoluteFill>
    );
  }

  if (variant === 'number') {
    // two heat bodies at true area ratio: 108,000 vs 9.2 (1 : 11,739). The big one fills the right of frame; the small is a point.
    const Rb = 560 * (0.96 + 0.04 * fade(s, 0, 3)), rs = Math.max(3, Rb / Math.sqrt(108000 / 9.2));
    const bx = W * 0.78, by = H * 0.7, sx = W * 0.2, sy = H * 0.8;
    const f = (x: number, y: number) => {
      const g = groundV(x, y, s);
      const sd1 = Rb - Math.hypot(x - bx, y - by);
      const a1 = Math.atan2(y - by, x - bx);
      let v = rim(sd1, Math.min(1, 0.4 + 0.6 * Math.max(0, Math.sin(a1 + 0.4))), 140, 90);
      if (v > 0.88) v += blotch(x, y, s);
      v = Math.max(g, v);
      v = Math.max(v, rim(rs - Math.hypot(x - sx, y - sy), 1, 2, 6));
      return v;
    };
    return (
      <AbsoluteFill style={{background: '#33261F'}}>
        <Field f={f} stops={THERMAL} table={T_LUT} frame={frame} deps={[frame]} />
        <div style={{position: 'absolute', left: 150, top: 150, ...mono, color: '#A8895C', opacity: fade(s, 0.1, 0.9)}}>thinking work in 2040 · trillion hours</div>
        <div style={{position: 'absolute', left: 136, top: 200, ...wide(150, 112), fontSize: 330, lineHeight: 1, letterSpacing: '-0.04em', color: '#F5E6DE',
          opacity: fade(s, 0.2, 1.4), fontVariantNumeric: 'tabular-nums'}}>108,000</div>
        <div style={{position: 'absolute', left: 150, top: 560, ...wide(300, 118), fontSize: 40, color: '#F5E6DE', opacity: fade(s, 0.8, 1.8)}}>machines</div>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: fade(s, 1.6, 2.6)}}>
          <line x1={sx + 10} x2={sx + 120} y1={sy - 10} y2={sy - 120} stroke="#F7F2EA" strokeWidth={1.2} />
        </svg>
        <div style={{position: 'absolute', left: sx + 132, top: sy - 190, ...wide(200, 118), fontSize: 96, lineHeight: 1, color: '#F5E6DE', opacity: fade(s, 1.6, 2.6)}}>9.2</div>
        <div style={{position: 'absolute', left: sx + 136, top: sy - 84, ...mono, color: '#A8895C', opacity: fade(s, 2.0, 3.0)}}>all human work · same scale</div>
      </AbsoluteFill>
    );
  }

  if (variant === 'wells') {
    // night: the first warmth of the film is a thin band on the bottom edge
    const f = (x: number, y: number) => Math.max(groundV(x, y, s), rim(y - (H + 4000 - Math.sqrt(Math.max(0, 4000 ** 2 - (x - W / 2) ** 2)) - 30), 0.45 * fade(s, 0, 6), 40, 30));
    return (
      <AbsoluteFill style={{background: '#33261F'}}>
        <Field f={f} stops={THERMAL} table={T_LUT} frame={frame} deps={[frame]} />
        <div style={{position: 'absolute', left: 250, top: 250, width: 1180, fontFamily: F_ARCHIVE, fontStyle: 'italic', fontWeight: 300, fontSize: 56, lineHeight: 1.32,
          color: '#F5E6DE', opacity: fade(s, 0.3, 2.0), fontVariationSettings: '"opsz" 72'}}>
          <span style={{marginLeft: '-0.42em', opacity: 0.6}}>“</span>All this world is heavy with the promise of greater things, and a day will come, one day in the unending succession of days, when beings, beings who are now latent in our thoughts … shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars.<span style={{opacity: 0.6}}>”</span>
        </div>
        <div style={{position: 'absolute', left: 250, top: 790, ...mono, color: '#A8895C', opacity: fade(s, 1.6, 3.0)}}>H. G. Wells · The Discovery of the Future · 1902</div>
      </AbsoluteFill>
    );
  }

  // title over a real NASA plate; the v01 light, wide, tracked setting
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {plate ? (
        <Img src={staticFile(plate)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + 0.03 * s / 8})`, transformOrigin: '50% 80%'}} />
      ) : (
        <AbsoluteFill>
          <svg width={W} height={H}><circle cx={W / 2} cy={760 + 2600} r={2600} fill="#16181B" stroke="#4A4F55" strokeWidth={3} /></svg>
          <div style={{position: 'absolute', right: 96, bottom: 72, ...mono, fontSize: 22, color: '#7D838A'}}>stand-in · real plate: NASA ISS orbital sunrise over the limb</div>
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', ...wide(250), fontSize: 30, letterSpacing: '0.62em', paddingLeft: '0.62em',
        color: '#C9CDD2', opacity: fade(s, 0.4, 2.0)}}>THE DAWN OF THE</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 382, textAlign: 'center', ...wide(300), fontSize: 82, letterSpacing: '0.16em', paddingLeft: '0.16em',
        color: '#F5E6DE', opacity: fade(s, 1.0, 3.0)}}>SUPERINTELLIGENCE ERA</div>
    </AbsoluteFill>
  );
};
