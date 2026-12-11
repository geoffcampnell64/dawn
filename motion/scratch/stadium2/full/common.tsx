// Full-motion comparison cuts (A1_full, A2_full) for Section C L29-L31. Scratch only (motion/src is imported read-only, never edited).
// Both cuts share: the film's own L29 opening shots (C1 hall, C3a build, C2 actuator, C3b power, as SectionC v06), the film's L31
// opening shots (C6 port, then Fleet's (a) cost share and (b) robots building robots) up to "In the simulation", and the real VO.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../../../src/lib/theme';
import {C_SHOTS, C_START} from '../../../src/sectionC/SectionC';
import {cue, lineEnd, lineStart} from '../../../src/sectionB/kit';
import {Fleet} from '../../../src/sectionC/Fleet';
import {F_MACHINE, F_NARRATOR} from '../kit';
import {EMBER, MINT, MIST, WHITE} from '../engine';

export {cue, lineStart, lineEnd, C_START};
export const T_MORE = cue('L29', 'more'), T_L31 = lineStart('L31'), T_JOINTS = cue('L31', 'joints') - 0.02, T_SIM = cue('L31', ['in the simulation', 'simulation']);
export const T_END = lineEnd('L31') + 1.5;
export const FULL_FRAMES = Math.round((T_END - C_START) * FPS);
const fr = (t: number) => Math.round((t - C_START) * FPS);

export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
export const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const lin = (t: number, a: number, b: number) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
export const useT = (t0: number) => t0 + useCurrentFrame() / FPS;
export const fadeIn = (T: number, at: number, d = 0.3) => snap((T - at) / d);

const clip = (src: string): React.FC<{t0: number}> => () => <AbsoluteFill style={{background: '#000'}}><SafeVideo src={src} /></AbsoluteFill>;
import {OffthreadVideo} from 'remotion';
const SafeVideo: React.FC<{src: string}> = ({src}) => <OffthreadVideo src={staticFile(src)} muted />;
const FadeOut: React.FC<{at: number; frames: number; children: React.ReactNode}> = ({at, frames, children}) =>
  <AbsoluteFill style={{opacity: interpolate(useCurrentFrame(), [at, at + frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;

export type Shot = [string, number, React.FC<{t0: number}>, number?];
// the film's shots before C4 (from SectionC v06, unchanged) and the L31 opening (C6 port, Fleet a-b)
export const OPEN_SHOTS: Shot[] = C_SHOTS.slice(0, 4) as Shot[];
export const L31_SHOTS: Shot[] = [['C6 port', T_L31, clip('sectionC/c06_port.mp4')], ['C7 Fleet a-b', T_JOINTS, Fleet]];

export const Cut: React.FC<{shots: Shot[]}> = ({shots}) => <AbsoluteFill style={{background: '#000'}}>
  {shots.map(([id, at, C, tail = 0], i) => {
    const end = i + 1 < shots.length ? shots[i + 1][1] : T_END, from = fr(at), d = fr(end) - from, tf = Math.round(tail * FPS);
    const body = <C t0={C_START + from / FPS} />;
    return <Sequence key={id} name={id} from={from} durationInFrames={d + tf} style={{zIndex: tf ? 1 : 0}}>{tf ? <FadeOut at={d} frames={tf}>{body}</FadeOut> : body}</Sequence>;
  })}
  <Sequence from={fr(lineStart('L29'))}><Audio src={staticFile('vo/L29.mp3')} /></Sequence>
  <Sequence from={fr(lineStart('L31'))}><Audio src={staticFile('vo/L31.mp3')} /></Sequence>
</AbsoluteFill>;

// ---------- per-frame canvas with preloaded images ----------
const cache = new Map<string, HTMLImageElement>();
export const useImgs = (srcs: string[]) => {
  const [ok, setOk] = useState(() => srcs.every((s) => cache.has(s)));
  const [h] = useState(() => (ok ? null : delayRender('imgs')));
  useLayoutEffect(() => {
    if (ok) return;
    Promise.all(srcs.map((s) => new Promise<void>((res, rej) => { const im = new Image(); im.onload = () => { cache.set(s, im); res(); }; im.onerror = rej; im.src = staticFile(s); })))
      .then(() => { setOk(true); if (h !== null) continueRender(h); });
  }, []);
  return ok ? srcs.map((s) => cache.get(s)!) : null;
};
export const Canvas: React.FC<{draw: (c: CanvasRenderingContext2D) => void; deps: unknown[]; ready?: boolean}> = ({draw, deps, ready = true}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { if (!ready) return; const c = ref.current!.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; draw(c); }, [...deps, ready]);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

// ---------- the C4 turntable loops (motion/public/sectionC/c4_arm|c4_hum, 192 frames, 512 px, 255 px/m, base (256, 468)) ----------
export const Turntable: React.FC<{dir: 'c4_arm' | 'c4_hum'; x: number; y: number; pxm: number; f: number; a: number}> = ({dir, x, y, pxm, f, a}) => {
  if (a <= 0) return null;
  const i = ((Math.floor(f) % 192) + 192) % 192, k = pxm / 255;
  return <Img src={staticFile(`sectionC/${dir}/${String(i + 1).padStart(4, '0')}.png`)} style={{position: 'absolute', left: x - 256 * k, top: y - 468 * k, width: 512 * k, height: 512 * k, opacity: a}} />;
};

// ---------- type (the film's voices) ----------
export const TitleA: React.FC<{t: string; sub: string; a?: number}> = ({t, sub, a = 1}) => a <= 0 ? null : (
  <div style={{position: 'absolute', left: 110, top: 64, opacity: a}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE, letterSpacing: '-0.01em'}}>{t}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>{sub}</div>
  </div>);
export const L: React.FC<{x: number; y: number; t: React.ReactNode; a: number; size?: number; c?: string; mono?: boolean; anchor?: 'l' | 'c' | 'r'}> =
  ({x, y, t, a, size = 28, c = WHITE, mono, anchor = 'l'}) => a <= 0 ? null :
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: anchor === 'c' ? 'translateX(-50%)' : anchor === 'r' ? 'translateX(-100%)' : undefined,
      fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '125%', fontSize: size, color: c, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{t}</div>;
export const Cap: React.FC<{t: string; a?: number}> = ({t, a = 1}) =>
  <div style={{position: 'absolute', left: 64, bottom: 34, maxWidth: 1792, opacity: a, fontFamily: F_MACHINE, fontSize: 17, lineHeight: 1.35, color: MIST, whiteSpace: 'pre-wrap'}}>{t}</div>;
export const Lead: React.FC<{pts: [number, number][]; a: number; c?: string; dot?: string}> = ({pts, a, c = 'rgba(245,230,222,0.35)', dot}) => a <= 0 ? null :
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: a}}>
    <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={1.5} />
    {dot && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4} fill={dot} />}
  </svg>;

// ---------- L31 close: "robots have just begun to do more physical work than people" (simulation v5, 2040, labour.json) ----------
export const PHYS = {people: 6.9, robots: 7.559};
export const PhysBars: React.FC<{T: number; x?: number; y?: number}> = ({T, x = 1120, y = 760}) => {
  const a = fadeIn(T, cue('L31', 'just') - 0.3, 0.4); if (a <= 0) return null;
  const k = 76;    // px per trillion hours (linear)
  const gp = snap((T - cue('L31', 'just') + 0.2) / 0.6), gr = snap((T - cue('L31', 'begun')) / 1.8);
  return <div style={{position: 'absolute', left: x, top: y, opacity: a}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 28, color: WHITE}}>physical work in 2040</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 18, color: MIST, marginTop: 4}}>trillion hours a year · simulation</div>
    {[['people', PHYS.people, EMBER, gp], ['robots', PHYS.robots, MINT, gr]].map(([n, v, c, g], i) =>
      <div key={i} style={{position: 'relative', height: 40, marginTop: i ? 8 : 18}}>
        <div style={{position: 'absolute', left: 0, top: 8, width: 90, fontFamily: F_MACHINE, fontSize: 20, color: c as string}}>{n as string}</div>
        <div style={{position: 'absolute', left: 100, top: 6, height: 26, width: (v as number) * k * (g as number), background: `repeating-linear-gradient(90deg, ${c} 0 14px, transparent 14px 20px)`}} />
        <div style={{position: 'absolute', left: 110 + (v as number) * k * (g as number), top: 6, fontFamily: F_MACHINE, fontSize: 20, color: c as string, opacity: g as number}}>{(v as number).toFixed(1)}</div>
      </div>)}
  </div>;
};
