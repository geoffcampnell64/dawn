// CODE-TYPE style frames: the three type voices + the recurring Gap Ruler + the code-drawn Earth limb.
// Variants: wells (P1-001), title (P1-019), part (Part cards), number (P1-029 callout), haldane (close).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F_ARCHIVE, F_MACHINE, F_NARRATOR, FPS, H, W, ease} from '../lib/theme';

export type TypeVariant = 'wells' | 'title' | 'part' | 'number' | 'haldane';
export type TypeProps = {variant: TypeVariant; part?: number};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], {...clamp, easing: ease});

// ---- The film is one long sunrise: horizon glow strength per point in the film (0 = night, 1 = full sun) ----
const Horizon: React.FC<{sun: number; y?: number}> = ({sun, y = 1080}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: '-10%', right: '-10%', top: y - 420, height: 840, filter: 'blur(50px)',
      background: `radial-gradient(50% 50% at 50% 50%, rgba(232,166,74,${0.55 * sun}) 0%, rgba(240,106,42,${0.35 * sun}) 35%, rgba(63,167,201,${0.10 + 0.08 * sun}) 70%, transparent 100%)`}} />
    <div style={{position: 'absolute', left: '15%', right: '15%', top: y - 1, height: 2, filter: 'blur(1px)',
      background: `linear-gradient(90deg, transparent, rgba(255,227,184,${0.25 + 0.75 * sun}), transparent)`}} />
  </AbsoluteFill>
);

// ---- Earth limb drawn in code: a huge dark disc, thin atmosphere, sun breaking at one point ----
const Limb: React.FC<{s: number; sun: number}> = ({s, sun}) => {
  const R = 2600, cx = W * 0.5, cy = 760 + R; // top of the disc at y=760
  const rise = interpolate(s, [0, 8], [0.6, 1], clamp) * sun;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="earth" cx="50%" cy="0%" r="60%">
          <stop offset="0" stopColor="#0E1B26" />
          <stop offset="1" stopColor="#05070A" />
        </radialGradient>
        <filter id="b8"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="b30"><feGaussianBlur stdDeviation="30" /></filter>
        <filter id="b90"><feGaussianBlur stdDeviation="90" /></filter>
        <linearGradient id="atm" x1="0" x2="1">
          <stop offset="0" stopColor={C.machine_cool} stopOpacity={0.0} />
          <stop offset="0.3" stopColor={C.machine_cool} stopOpacity={0.55} />
          <stop offset="0.5" stopColor={C.human_gold} stopOpacity={1} />
          <stop offset="0.7" stopColor={C.machine_cool} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.machine_cool} stopOpacity={0.0} />
        </linearGradient>
      </defs>
      {/* sunrise bloom behind the limb */}
      <ellipse cx={cx} cy={765} rx={700 * rise} ry={160 * rise} fill={C.human_warm} opacity={0.45 * rise} filter="url(#b90)" />
      <ellipse cx={cx} cy={765} rx={260 * rise} ry={40 * rise} fill={C.human_gold} opacity={0.8 * rise} filter="url(#b30)" />
      {/* atmosphere: wide soft + thin hard */}
      <circle cx={cx} cy={cy} r={R + 6} fill="none" stroke="url(#atm)" strokeWidth={26} opacity={0.6} filter="url(#b30)" />
      <circle cx={cx} cy={cy} r={R + 2} fill="none" stroke="url(#atm)" strokeWidth={4} opacity={0.95} filter="url(#b8)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#earth)" />
      {/* the sun's first point */}
      <ellipse cx={cx} cy={759} rx={120 * rise} ry={3} fill="#FFF4DE" opacity={rise} filter="url(#b8)" />
      <circle cx={cx} cy={758} r={5 * rise} fill="#FFFFFF" opacity={rise} />
    </svg>
  );
};

// ---- The Gap Ruler: 2026 -> 2041, both crossovers marked, the current Part's span lit. Recurs on every Part card. ----
const PART_SPAN: Record<number, [number, number, string]> = {
  1: [2026.9, 2041.2, 'The Two Crossovers'],
  2: [2027.0, 2030.0, 'The Takeoff and the Pact'],
  3: [2026.9, 2040.0, 'The Mind'],
  4: [2026.9, 2040.0, 'The Engine'],
  5: [2030.0, 2040.0, 'The Hands'],
  6: [2026.9, 2040.0, 'The Home'],
};
export const GapRuler: React.FC<{s: number; part: number; y?: number}> = ({s, part, y = 930}) => {
  const X0 = 2026, X1 = 2042, l = 160, r = W - 160;
  const x = (yr: number) => l + ((yr - X0) / (X1 - X0)) * (r - l);
  const [a, b] = PART_SPAN[part];
  const grow = fade(s, 0.6, 2.4);
  const c1 = 2028.8, c2 = 2041.1;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gap" gradientUnits="userSpaceOnUse" x1={x(c1)} x2={x(c2)}>
          <stop offset="0" stopColor={C.machine_cool} />
          <stop offset="1" stopColor={C.human_warm} />
        </linearGradient>
      </defs>
      {/* base rule */}
      <line x1={l} x2={r} y1={y} y2={y} stroke={C.paper} strokeOpacity={0.25} strokeWidth={1.5} />
      {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((yr) => (
        <line key={yr} x1={x(yr)} x2={x(yr)} y1={y - 6} y2={y + 6} stroke={C.paper} strokeOpacity={0.3} strokeWidth={1.5} />
      ))}
      {/* the gap between the crossovers */}
      <rect x={x(c1)} y={y - 3} width={(x(c2) - x(c1)) * grow} height={6} fill="url(#gap)" opacity={0.85} />
      {/* this Part's span */}
      <rect x={x(a)} y={y - 22} width={(x(b) - x(a)) * grow} height={44} fill={C.paper} opacity={0.06} />
      <line x1={x(a)} x2={x(a)} y1={y - 22} y2={y + 22} stroke={C.paper} strokeOpacity={0.6 * grow} strokeWidth={1.5} />
      <line x1={x(b)} x2={x(b)} y1={y - 22} y2={y + 22} stroke={C.paper} strokeOpacity={0.6 * grow} strokeWidth={1.5} />
      {/* crossovers */}
      <circle cx={x(c1)} cy={y} r={9} fill={C.ink} stroke={C.machine_cool_glow} strokeWidth={3} />
      <circle cx={x(c2)} cy={y} r={9} fill={C.ink} stroke={C.human_gold} strokeWidth={3} opacity={grow} />
      <g fontFamily={F_MACHINE} fontSize={28} fill={C.paper}>
        {[2026, 2030, 2035, 2040].map((yr) => (
          <text key={yr} x={x(yr)} y={y + 58} textAnchor="middle" fillOpacity={0.55}>{yr}</text>
        ))}
        <text x={x(c1)} y={y - 40} textAnchor="middle" fill={C.machine_cool_glow}>thinking</text>
        <text x={x(c2)} y={y - 40} textAnchor="middle" fill={C.human_gold} opacity={grow}>physical</text>
      </g>
    </svg>
  );
};

const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
// Part card field colour follows the sunrise script (see docs/10_shot_guide.md)
const PART_FIELD: Record<number, string> = {
  1: 'radial-gradient(60% 50% at 70% 30%, rgba(63,167,201,0.20), transparent 70%)',
  2: 'radial-gradient(60% 50% at 30% 30%, rgba(27,63,214,0.22), transparent 70%)',
  3: 'radial-gradient(55% 50% at 72% 35%, rgba(23,140,150,0.28), transparent 70%), radial-gradient(40% 35% at 85% 70%, rgba(240,106,42,0.22), transparent 70%)',
  4: 'radial-gradient(60% 50% at 70% 40%, rgba(232,166,74,0.22), transparent 70%)',
  5: 'radial-gradient(70% 55% at 65% 45%, rgba(240,106,42,0.30), transparent 70%)',
  6: 'radial-gradient(70% 60% at 50% 70%, rgba(196,64,47,0.38), transparent 70%), radial-gradient(40% 30% at 20% 20%, rgba(63,167,201,0.18), transparent 70%)',
};

export const TypeFrames: React.FC<TypeProps> = ({variant, part = 3}) => {
  const frame = useCurrentFrame();
  const s = frame / FPS;

  if (variant === 'wells' || variant === 'haldane') {
    const wells = variant === 'wells';
    const lines = wells
      ? ['All this world is heavy with the promise of greater things, and a day will come, one day in the unending succession of days, when beings, beings who are now latent in our thoughts … shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars.']
      : ['I have no doubt that in reality the future will be vastly more surprising than anything I can imagine.'];
    const cite = wells ? 'H. G. Wells · The Discovery of the Future · 1902' : 'J. B. S. Haldane · Possible Worlds · 1927';
    return (
      <AbsoluteFill style={{background: C.ink}}>
        <Horizon sun={wells ? 0.12 : 1} />
        <div style={{position: 'absolute', left: 250, top: wells ? 250 : 360, width: wells ? 1180 : 1100,
          fontFamily: F_ARCHIVE, fontStyle: 'italic', fontWeight: 300, fontSize: wells ? 56 : 68, lineHeight: 1.32,
          color: C.paper, opacity: fade(s, 0.3, 2.0), letterSpacing: '-0.005em', fontVariationSettings: '"opsz" 72'}}>
          <span style={{marginLeft: '-0.42em', opacity: 0.6}}>“</span>{lines[0]}<span style={{opacity: 0.6}}>”</span>
        </div>
        <div style={{position: 'absolute', left: 250, top: wells ? 790 : 640, fontFamily: F_MACHINE, fontSize: 28,
          color: C.steel_light, letterSpacing: '0.02em', opacity: fade(s, 1.6, 3.0)}}>
          {cite}
        </div>
      </AbsoluteFill>
    );
  }

  if (variant === 'title') {
    return (
      <AbsoluteFill style={{background: '#030406'}}>
        <Limb s={s} sun={1} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontFamily: F_NARRATOR,
          fontStretch: '125%', fontWeight: 250, fontSize: 30, letterSpacing: '0.62em', color: C.steel_light,
          opacity: fade(s, 0.4, 2.0), paddingLeft: '0.62em'}}>
          THE DAWN OF THE
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 452, textAlign: 'center', fontFamily: F_NARRATOR,
          fontStretch: '125%', fontWeight: 300, fontSize: 82, letterSpacing: '0.16em', color: C.paper,
          opacity: fade(s, 1.0, 3.0), paddingLeft: '0.16em'}}>
          SUPERINTELLIGENCE ERA
        </div>
      </AbsoluteFill>
    );
  }

  if (variant === 'part') {
    return (
      <AbsoluteFill style={{background: C.ink}}>
        <AbsoluteFill style={{background: PART_FIELD[part], filter: 'blur(30px)'}} />
        <div style={{position: 'absolute', left: 160, top: 300, fontFamily: F_MACHINE, fontSize: 30, color: C.steel_light,
          opacity: fade(s, 0.2, 1.2)}}>
          Part {WORDS[part]}
        </div>
        <div style={{position: 'absolute', left: 150, top: 350, fontFamily: F_NARRATOR, fontStretch: '125%', fontWeight: 250,
          fontSize: 168, lineHeight: 1.0, letterSpacing: '-0.025em', color: C.paper, opacity: fade(s, 0.4, 1.8)}}>
          {PART_SPAN[part][2]}
        </div>
        <GapRuler s={s} part={part} />
      </AbsoluteFill>
    );
  }

  // number callout: machine vs human, set in the machine voice with narrator captions
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{background: 'radial-gradient(50% 55% at 38% 50%, rgba(63,167,201,0.22), transparent 70%), radial-gradient(25% 30% at 83% 56%, rgba(240,106,42,0.22), transparent 70%)', filter: 'blur(30px)'}} />
      <div style={{position: 'absolute', left: 150, top: 330, fontFamily: F_NARRATOR, fontStretch: '112%', fontWeight: 200,
        fontSize: 300, lineHeight: 1, letterSpacing: '-0.04em', color: C.machine_cool_glow, opacity: fade(s, 0.2, 1.4),
        textShadow: `0 0 60px rgba(63,167,201,0.55)`, fontVariantNumeric: 'tabular-nums'}}>
        108,000
      </div>
      <div style={{position: 'absolute', left: 166, top: 650, fontFamily: F_NARRATOR, fontWeight: 400, fontSize: 40, color: C.paper, opacity: fade(s, 0.9, 2.0)}}>
        cubes of machine thinking work in 2040
      </div>
      <div style={{position: 'absolute', left: 1440, top: 470, fontFamily: F_NARRATOR, fontStretch: '112%', fontWeight: 300,
        fontSize: 140, lineHeight: 1, letterSpacing: '-0.03em', color: C.human_warm, opacity: fade(s, 1.4, 2.6),
        textShadow: `0 0 50px rgba(240,106,42,0.5)`}}>
        9.2
      </div>
      <div style={{position: 'absolute', left: 1446, top: 650, width: 360, fontFamily: F_NARRATOR, fontWeight: 400, fontSize: 40, lineHeight: 1.15, color: C.paper, opacity: fade(s, 1.8, 2.8)}}>
        all human work
      </div>
      <div style={{position: 'absolute', left: 166, top: 900, fontFamily: F_MACHINE, fontSize: 28, color: C.steel_light, opacity: fade(s, 2.2, 3.2)}}>
        1 cube = 1 trillion hours · simulation, typical good run
      </div>
    </AbsoluteFill>
  );
};
