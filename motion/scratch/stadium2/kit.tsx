// Shared type and helpers for stadium demos v2: the film's own voices (ChartKit Title/Tag, sectionB Caption): Archivo light for
// words, IBM Plex Mono for numbers and captions; warm white #F5E6DE, mist #A8895C; ember = people, inks (mint, yellow) = machines.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, Img, staticFile} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../../src/lib/theme';
import {MIST, WHITE, loadImgs} from './engine';
export {F_MACHINE, F_NARRATOR};

export const Title: React.FC<{t: string; sub: string}> = ({t, sub}) => (
  <div style={{position: 'absolute', left: 110, top: 64}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE, letterSpacing: '-0.01em'}}>{t}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>{sub}</div>
  </div>);

export const Lab: React.FC<{x: number; y: number; t: React.ReactNode; size?: number; c?: string; mono?: boolean; anchor?: 'l' | 'c' | 'r'; w?: number}> =
  ({x, y, t, size = 28, c = WHITE, mono, anchor = 'l', w}) =>
    <div style={{position: 'absolute', left: x, top: y, transform: anchor === 'c' ? 'translateX(-50%)' : anchor === 'r' ? 'translateX(-100%)' : undefined,
      fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : (w ?? 300), fontStretch: mono ? undefined : '125%', fontSize: size, color: c,
      whiteSpace: 'nowrap', textAlign: anchor === 'c' ? 'center' : anchor === 'r' ? 'right' : 'left', fontVariantNumeric: 'tabular-nums'}}>{t}</div>;

export const Caption: React.FC<{t: string}> = ({t}) =>
  <div style={{position: 'absolute', left: 64, bottom: 34, maxWidth: 1792, fontFamily: F_MACHINE, fontSize: 17, lineHeight: 1.35, color: MIST, whiteSpace: 'pre-wrap'}}>{t}</div>;

export const Hair: React.FC<{pts: [number, number][]; c?: string; dot?: string}> = ({pts, c = 'rgba(245,230,222,0.3)', dot}) =>
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={1.5} />
    {dot && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4} fill={dot} />}
  </svg>;

// the C4 turntable frames (512 px, 255 px/m, base centre at (256, 468))
export const Robot: React.FC<{src: string; x: number; y: number; pxm: number; opacity?: number}> = ({src, x, y, pxm, opacity = 1}) => {
  const k = pxm / 255, s = 512 * k;
  return <Img src={staticFile(src)} style={{position: 'absolute', left: x - 256 * k, top: y - 468 * k, width: s, height: s, opacity}} />;
};

// one-shot canvas painter (draws after optional images load)
export const Paint: React.FC<{draw: (c: CanvasRenderingContext2D, imgs: HTMLImageElement[]) => void; imgs?: string[]; filter?: string}> = ({draw, imgs = [], filter}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender('paint'));
  useLayoutEffect(() => {
    loadImgs(imgs.map((s) => staticFile(s))).then((ims) => { draw(ref.current!.getContext('2d')!, ims); continueRender(h); });
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0, filter}} />;
};

export const SRC = 'IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · humanoids: Smart Analytics Global, Aug 2026 (2026 forecast ≈60,000, >97% Chinese makers)';
