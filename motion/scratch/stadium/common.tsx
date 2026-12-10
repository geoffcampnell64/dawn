// Shared bits for the stadium style demos (review/options/stadium/). Scratch only; not part of the film's Root.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {F_ARCHIVE, F_MACHINE, F_NARRATOR} from '../../src/lib/theme';
export {F_ARCHIVE, F_MACHINE, F_NARRATOR};

export const COOL = '#3FA7C9', COOL_GLOW = '#8FE3FF', EMBER = '#E46C26', GOLD = '#E8A64A', WHITE = '#F5E6DE', STEEL = '#AFB7C2';

// The existing C4 turntable renders (motion/public/sectionC/c4_arm|c4_hum, 512 px, 255 px/m, base centre at (256, 468)).
// One still frame of each is copied to public/ (arm = loop frame 169, humanoid = loop frame 25: the three-quarter views C4 opens on).
export const Robot: React.FC<{which: 'arm' | 'hum'; x: number; y: number; pxm: number; filter?: string; src?: string; opacity?: number}> =
  ({which, x, y, pxm, filter, src, opacity = 1}) => {
    const k = pxm / 255, s = 512 * k;
    return <Img src={staticFile(src ?? `${which}.png`)} style={{position: 'absolute', left: x - 256 * k, top: y - 468 * k, width: s, height: s, filter, opacity}} />;
  };

export const T: React.FC<{x: number; y: number; t: React.ReactNode; size?: number; c?: string; font?: string; w?: number; anchor?: 'l' | 'c' | 'r';
  ls?: number; italic?: boolean; shadow?: string; stretch?: string; lh?: number; maxW?: number}> =
  ({x, y, t, size = 28, c = WHITE, font = F_NARRATOR, w = 300, anchor = 'l', ls = 0, italic, shadow, stretch, lh, maxW}) =>
    <div style={{position: 'absolute', left: x, top: y, transform: anchor === 'c' ? 'translateX(-50%)' : anchor === 'r' ? 'translateX(-100%)' : undefined,
      fontFamily: font, fontSize: size, color: c, fontWeight: w, letterSpacing: ls, fontStyle: italic ? 'italic' : undefined, whiteSpace: maxW ? 'normal' : 'nowrap',
      maxWidth: maxW, lineHeight: lh, textShadow: shadow, fontStretch: stretch ?? (font === F_NARRATOR ? '125%' : undefined), fontVariantNumeric: 'tabular-nums',
      textAlign: anchor === 'c' ? 'center' : anchor === 'r' ? 'right' : 'left'}}>{t}</div>;

export const SOURCE = 'IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · humanoids: Smart Analytics Global, Aug 2026 (2026 forecast ≈60,000, >97% Chinese makers) · 5.08 M ÷ 60,000 ≈ 85';

// deterministic noise
export const hash = (i: number, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
