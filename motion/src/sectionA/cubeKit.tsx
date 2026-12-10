// Overlay pieces shared by the cube zone (A03-cubezone) and its Section B continuation (B8-cubes): the night sky, rolling
// digits, wiped-in type, captions, the persistent key, and the canvas host for the three.js rig. All mono (F_MACHINE).
import React, {useLayoutEffect, useRef} from 'react';
import {F_MACHINE, H, W} from '../lib/theme';
import {COL, HORIZON_Y, STARS, World} from './cubeWorld';

export const Sky: React.FC = () => <>
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${COL.ink} 0px, ${COL.horizon} ${HORIZON_Y}px, ${COL.horizon} 100%)`}} />
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {STARS.map(([x, y, a], i) => <rect key={i} x={Math.round(x)} y={Math.round(y)} width={1} height={1} fill="#FFFFFF" opacity={a} />)}
  </svg>
</>;

// the three.js canvas, appended once
export const RigHost: React.FC<{world: World}> = ({world}) => {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = world.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [world]);
  return <div ref={host} style={{position: 'absolute', inset: 0}} />;
};

// odometer digits: value v (may be fractional while rolling); mask like '####' or '#.#' (dots are fixed)
export const Odo: React.FC<{v: number; mask: string}> = ({v, mask}) => {
  const nd = mask.split('').filter((c) => c === '#').length;
  const fr = v - Math.floor(v), base = Math.floor(v);
  let i = nd;
  return <span style={{display: 'inline-flex'}}>{mask.split('').map((c, k) => {
    if (c !== '#') return <span key={k}>{c}</span>;
    i--; const p10 = Math.pow(10, i), d = Math.floor(base / p10) % 10;
    const roll = i === 0 ? fr : (base % p10 === p10 - 1 ? fr : 0);
    return <span key={k} style={{display: 'inline-block', height: '1.25em', overflow: 'hidden', verticalAlign: 'top'}}>
      <span style={{display: 'block', transform: `translateY(${-roll * 1.25}em)`, lineHeight: '1.25em'}}><span style={{display: 'block'}}>{d}</span><span style={{display: 'block'}}>{(d + 1) % 10}</span></span>
    </span>;
  })}</span>;
};

// a line of mono type whose top-left sits at (x, baseline - 0.8 size); p (0-1) wipes it in left to right
export const Type: React.FC<{x: number; base: number; size: number; color?: string; op?: number; p?: number; children: React.ReactNode; weight?: number; align?: 'left' | 'center' | 'right'}> =
  ({x, base, size, color = COL.steel, op = 1, p = 1, children, weight = 400, align = 'left'}) => {
    if (op <= 0.001 || p <= 0) return null;
    const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
    return <div style={{position: 'absolute', left: x, top: base - 0.8 * size, transform: `translateX(${tx})`, fontFamily: F_MACHINE, fontSize: size, lineHeight: 1, fontWeight: weight,
      color, opacity: op, whiteSpace: 'pre', clipPath: p < 1 ? `inset(-10% ${(1 - p) * 100}% -10% 0)` : undefined, fontVariantNumeric: 'tabular-nums'}}>{children}</div>;
  };

// bottom-left caption, two lines at most, steel at 70%
export const Caption: React.FC<{lines: string[]; op: number}> = ({lines, op}) => <>
  {lines.map((l, i) => <Type key={i} x={120} base={966 + 36 * i + (lines.length === 1 ? 36 : 0)} size={28} color="rgba(175,183,194,0.7)" op={op}>{l}</Type>)}
</>;

export const KEY_TEXT = '1 cube = 1 trillion hours of work a year';
