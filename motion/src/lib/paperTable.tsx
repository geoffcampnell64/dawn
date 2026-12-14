// Shared paper-table stage (additive, 11 Dec): the film's paper-beat look (p2a/Papers.tsx Table, sectionA/PaperPages) as a
// reusable piece: real pages (1800 px wide renders) on a dark table under one raking light, camera keyframes in table px, a
// standard yellow fluorescent highlighter multiplied onto the paper. Time `t` is passed in (any clock: Part or span seconds),
// so callers keep their own cue system. Screen-space overlays (captions, side panels) are the caller's children.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeInOut} from './theme';
import {HandHighlight, hlTwos} from './handHighlight';

export const PAGE_W = 1800;
export type PaperHl = {x: number; y: number; w: number; h: number; t: number; d: number};    // page px; start time, sweep (s)
export type PaperPage = {src: string; ph: number; x: number; y: number; w: number; rot: number; hl?: PaperHl[]};
export type PaperCam = {t: number; x: number; y: number; k: number};                          // centre (x, y) in table px at scale k

const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

const PageEl: React.FC<{p: PaperPage; t: number}> = ({p, t}) => {
  const k = p.w / PAGE_W;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.ph * k, transform: `rotate(${p.rot}deg)`,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      // visual tells F1 + C4 (14 Dec): a chisel-tip stroke (lib/handHighlight) on twos replaces the rounded box swept on easeInOut
      const u = u01(hlTwos(t), h.t, h.t + h.d);
      return u > 0 ? <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 5) * k, width: (h.w + 16) * k, height: (h.h + 10) * k}}>
        <HandHighlight w={(h.w + 16) * k} h={(h.h + 10) * k} u={u} seed={Math.round(h.x * 7 + h.y)} color="255,238,0" alpha={0.55} /></div> : null;
    })}
  </div>;
};

export const paperCamStyle = (cam: PaperCam[], t: number): React.CSSProperties => {
  let i = 0; while (i < cam.length - 2 && t > cam[i + 1].t) i++;
  const a = cam[i], b = cam[i + 1] ?? cam[i], u = easeInOut(u01(t, a.t, b.t));
  const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, k = a.k + (b.k - a.k) * u;
  return {transform: `translate(${960 - x * k}px, ${540 - y * k}px) scale(${k})`, transformOrigin: '0 0'};
};

/** the table: pages under the camera, the raking light; `children` are screen-space overlays drawn above the light */
export const PaperTable: React.FC<{t: number; pages: PaperPage[]; cam: PaperCam[]; children?: React.ReactNode; shade?: number; shadeAt?: number}> = ({t, pages, cam, children, shade = 0, shadeAt = 0.46}) =>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={paperCamStyle(cam, t)}>{pages.map((p, i) => <PageEl key={i} p={p} t={t} />)}</AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {shade > 0 && <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${shadeAt * 100}%, rgba(6,5,4,${0.9 * shade}) ${shadeAt * 100 + 10}%, rgba(6,5,4,${0.94 * shade}) 100%)`}} />}
    {children}
  </AbsoluteFill>;
