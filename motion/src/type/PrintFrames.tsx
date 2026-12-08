// v04 graphic language: PRINT, not screen.
// Bone paper or true black. Black ink + ONE flat spot ink per Part (no gradients, no glow, no blur, no text-shadow).
// Type is the image: Archivo condensed black, huge, cropped by the frame. Small labels in Plex Mono.
// Motion is stepped: things arrive on a frame (hard cut or a 3-4 frame snap), hold, then the next thing arrives.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';

export const PAPER = '#E8E5DC';
export const INK = '#111110';
// one spot ink per Part (refs: DOG5/DOG9 red, DOG10/DOG3 violet, ROS2 lime, I14/I27 hull green, ROS9 pink, DOG13 yellow)
export const PART_INK: Record<number, {ink: string; name: string}> = {
  1: {ink: '#FF3D1F', name: 'Signal vermilion'},
  2: {ink: '#6A3BFF', name: 'Ultraviolet'},
  3: {ink: '#D4F000', name: 'Acid chartreuse'},
  4: {ink: '#0B7A4B', name: 'Hull green'},
  5: {ink: '#FF4F9A', name: 'Fluoro pink'},
  6: {ink: '#F2B705', name: 'Ochre'},
  7: {ink: '#111110', name: 'Black (spectrum at the close)'},
};
const PART_TITLE: Record<number, string[]> = {
  1: ['The Two', 'Crossovers'], 2: ['The Takeoff', 'and the Pact'], 3: ['The', 'Mind'], 4: ['The', 'Engine'], 5: ['The', 'Hands'], 6: ['The', 'Home'],
};
const PART_SPAN: Record<number, [number, number]> = {1: [2026.9, 2041.2], 2: [2027, 2030], 3: [2026.9, 2040], 4: [2026.9, 2040], 5: [2030, 2040], 6: [2026.9, 2040]};
const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];

// helpers: stepped time
const on = (f: number, at: number) => f >= at; // hard cut on
const snapT = (f: number, at: number, len = 4) => { const t = Math.min(1, Math.max(0, (f - at) / len)); return 1 - Math.pow(1 - t, 4); };
const display = (wdth: number, wght = 900): React.CSSProperties => ({fontFamily: F_NARRATOR, fontStretch: `${wdth}%`, fontWeight: wght, fontVariationSettings: `"wdth" ${wdth}`});
const mono: React.CSSProperties = {fontFamily: F_MACHINE, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase'};

// paper tooth: fine noise, multiplied. Not a glow.
const Paper: React.FC<{color?: string}> = ({color = PAPER}) => (
  <AbsoluteFill style={{background: color}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.28}}>
      <filter id="tooth"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.6 0" /></filter>
      <rect width={W} height={H} filter="url(#tooth)" />
    </svg>
  </AbsoluteFill>
);

// print crop marks in the corners: the film's survey marks
const CropMarks: React.FC<{color?: string; inset?: number}> = ({color = INK, inset = 56}) => {
  const L = 34;
  const pts: [number, number, number, number][] = [[inset, inset, 1, 1], [W - inset, inset, -1, 1], [inset, H - inset, 1, -1], [W - inset, H - inset, -1, -1]];
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {pts.map(([x, y, dx, dy], i) => (
        <g key={i} stroke={color} strokeWidth={1.5}>
          <line x1={x - dx * 14} y1={y} x2={x + dx * L} y2={y} />
          <line x1={x} y1={y - dy * 14} x2={x} y2={y + dy * L} />
        </g>
      ))}
    </svg>
  );
};

// registration target: the mark for a crossover (replaces the glowing dot)
const Target: React.FC<{x: number; y: number; r?: number; color?: string}> = ({x, y, r = 16, color = INK}) => (
  <g stroke={color} strokeWidth={2} fill="none">
    <circle cx={x} cy={y} r={r} />
    <line x1={x - r * 1.7} x2={x + r * 1.7} y1={y} y2={y} />
    <line x1={x} x2={x} y1={y - r * 1.7} y2={y + r * 1.7} />
  </g>
);

// ---- Gap Ruler v2: black hairline, years tick in one per frame, the gap is a solid black bar, the Part's span is its spot ink ----
export const GapRulerPrint: React.FC<{f: number; part: number; y?: number; at?: number; color?: string}> = ({f, part, y = 900, at = 10, color = INK}) => {
  const X0 = 2026, X1 = 2042, l = 120, r = W - 120;
  const x = (yr: number) => l + ((yr - X0) / (X1 - X0)) * (r - l);
  const c1 = 2028.8, c2 = 2041.1;
  const [a, b] = PART_SPAN[part];
  const ink = PART_INK[part].ink;
  const years = Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i);
  const gap = snapT(f, at + 18, 5), span = snapT(f, at + 24, 5);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {on(f, at) && <line x1={l} x2={r} y1={y} y2={y} stroke={color} strokeWidth={2} />}
      {years.map((yr, i) => on(f, at + 1 + i) && (
        <g key={yr}>
          <line x1={x(yr)} x2={x(yr)} y1={y} y2={y + (yr % 5 === 0 ? 26 : 12)} stroke={color} strokeWidth={2} />
          {yr % 2 === 0 && <text x={x(yr) + 6} y={y + 48} fontFamily={F_MACHINE} fontWeight={500} fontSize={22} fill={color}>{yr}</text>}
        </g>
      ))}
      {/* this Part's span, in its ink, sitting on the rule */}
      <rect x={x(a)} y={y - 30} width={(x(b) - x(a)) * span} height={30} fill={ink} />
      {/* the gap between the two crossovers: solid black */}
      <rect x={x(c1)} y={y - 12} width={(x(c2) - x(c1)) * gap} height={12} fill={color} />
      {on(f, at + 18) && <Target x={x(c1)} y={y - 6} color={color} />}
      {on(f, at + 23) && <Target x={x(c2)} y={y - 6} color={color} />}
      <g fontFamily={F_MACHINE} fontWeight={500} fontSize={22} fill={color} style={{textTransform: 'uppercase', letterSpacing: '0.06em'}}>
        {on(f, at + 18) && <text x={x(c1)} y={y - 50} textAnchor="middle">THINKING · LATE 2028</text>}
        {on(f, at + 23) && <text x={x(c2)} y={y - 50} textAnchor="end">PHYSICAL · 2041</text>}
      </g>
    </svg>
  );
};

export type PrintVariant = 'part' | 'number' | 'title';
export const PrintFrames: React.FC<{variant: PrintVariant; part?: number; plate?: string}> = ({variant, part = 3, plate}) => {
  const f = useCurrentFrame();

  if (variant === 'part') {
    const {ink} = PART_INK[part];
    const [t1, t2] = PART_TITLE[part];
    const darkInk = part === 2 || part === 4; // on these the numeral is dark enough to carry paper-coloured type
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <Paper />
        {/* the numeral: a field of spot ink, cropped by the frame */}
        {on(f, 2) && (
          <div style={{position: 'absolute', right: -60, top: -330 + 60 * (1 - snapT(f, 2, 4)), ...display(62), fontSize: 1500, lineHeight: 1,
            color: ink, mixBlendMode: 'multiply', letterSpacing: '-0.06em'}}>
            {part}
          </div>
        )}
        <div style={{position: 'absolute', left: 120, top: 92, ...mono, fontSize: 24, color: INK, display: 'flex', gap: 40}}>
          {on(f, 1) && <span>Part {WORDS[part]}</span>}
          {on(f, 1) && <span style={{opacity: 0.55}}>The Dawn of the Superintelligence Era</span>}
        </div>
        {/* title: black, condensed, enormous, overprinting the numeral */}
        <div style={{position: 'absolute', left: 108, top: 150, ...display(68), fontSize: 300, lineHeight: 0.84, letterSpacing: '-0.035em',
          color: INK, textTransform: 'uppercase', mixBlendMode: 'multiply'}}>
          {on(f, 6) && <div>{t1}</div>}
          {on(f, 9) && <div>{t2}</div>}
        </div>
        <GapRulerPrint f={f} part={part} />
        <CropMarks />
        {darkInk && null}
      </AbsoluteFill>
    );
  }

  if (variant === 'number') {
    // set the two numbers at sizes true to their ratio: 108,000 fills the frame, 9.2 is barely there
    const ink = PART_INK[1].ink;
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: ink}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.25}}>
          <filter id="tooth2"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.6 0" /></filter>
          <rect width={W} height={H} filter="url(#tooth2)" />
        </svg>
        <div style={{position: 'absolute', left: 92, top: 96, ...mono, fontSize: 24, color: INK}}>
          {on(f, 1) && 'Thinking work in 2040 · trillion hours'}
        </div>
        {on(f, 3) && (
          <div style={{position: 'absolute', left: 52, top: 200 - 40 * (1 - snapT(f, 3, 4)), ...display(62), fontSize: 690, lineHeight: 0.8,
            letterSpacing: '-0.055em', color: INK, fontVariantNumeric: 'tabular-nums'}}>
            108,000
          </div>
        )}
        {/* 9.2: the whole of human work, set small and alone, with a leader */}
        {on(f, 20) && (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <line x1={1520} x2={1700} y1={905} y2={905} stroke={INK} strokeWidth={2} />
            <line x1={1700} x2={1700} y1={905} y2={960} stroke={INK} strokeWidth={2} />
          </svg>
        )}
        {on(f, 20) && <div style={{position: 'absolute', left: 1712, top: 940, ...display(62), fontSize: 46, lineHeight: 1, color: INK}}>9.2</div>}
        {on(f, 24) && <div style={{position: 'absolute', left: 1520, top: 862, ...mono, fontSize: 22, color: INK}}>All human work</div>}
        <CropMarks />
      </AbsoluteFill>
    );
  }

  // title over a REAL Earth plate (NASA, public domain). Without a plate a neutral stand-in is drawn and labelled.
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {plate ? (
        <Img src={staticFile(plate)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <AbsoluteFill>
          <svg width={W} height={H}>
            <circle cx={W * 0.62} cy={H + 2300} r={2700} fill="#1C2024" />
            <circle cx={W * 0.62} cy={H + 2300} r={2700} fill="none" stroke="#5A6168" strokeWidth={3} />
          </svg>
          <div style={{position: 'absolute', right: 96, bottom: 92, ...mono, fontSize: 22, color: '#8A9097'}}>Stand-in · real plate: NASA ISS orbital sunrise over the limb</div>
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', left: 96, top: 92, ...display(62), fontSize: 210, lineHeight: 0.84, letterSpacing: '-0.03em',
        color: '#F4F2EC', textTransform: 'uppercase'}}>
        {on(f, 4) && <div>The Dawn of the</div>}
        {on(f, 10) && <div>Superintelligence</div>}
        {on(f, 16) && <div>Era</div>}
      </div>
      <CropMarks color="#F4F2EC" />
    </AbsoluteFill>
  );
};

export const SEC = (f: number) => f / FPS;
