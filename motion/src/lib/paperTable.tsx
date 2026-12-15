// Shared paper-table stage (additive, 11 Dec): the film's paper-beat look (p2a/Papers.tsx Table, sectionA/PaperPages) as a
// reusable piece: real pages (1800 px wide renders) on a dark table under one raking light, camera keyframes in table px, a
// standard yellow fluorescent highlighter multiplied onto the paper. Time `t` is passed in (any clock: Part or span seconds),
// so callers keep their own cue system. Screen-space overlays (captions, side panels) are the caller's children.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeInOut} from './theme';
import {HandHighlight, hlTwos} from './handHighlight';
import {FLift, FocusPage, Focus, FGroup, FPage, FULL, LiftOut, Region, TableDim, camTransform, focusAt, groupLines} from './paperFocus';

export const PAGE_W = 1800;
export type PaperHl = {x: number; y: number; w: number; h: number; t: number; d: number; xh?: number};    // page px; start time, sweep (s); x-height (page px)
export type PaperPage = {src: string; ph: number; x: number; y: number; w: number; rot: number; hl?: PaperHl[]};
export type PaperCam = {t: number; x: number; y: number; k: number};                          // centre (x, y) in table px at scale k

const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

const PageEl: React.FC<{p: PaperPage; t: number; focus?: {i: number; pages: FPage[]; gs: FGroup[]; fo: Focus; camK: number}}> = ({p, t, focus}) => {
  const k = p.w / PAGE_W;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.ph * k, transform: `rotate(${p.rot}deg)`,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    {(() => { const body = <><Img src={staticFile(p.src)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      // visual tells F1 + C4 (14 Dec): a chisel-tip stroke (lib/handHighlight) on twos replaces the rounded box swept on easeInOut
      const u = u01(hlTwos(t), h.t, h.t + h.d);
      return u > 0 ? <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 5) * k, width: (h.w + 16) * k, height: (h.h + 10) * k}}>
        <HandHighlight w={(h.w + 16) * k} h={(h.h + 10) * k} u={u} seed={Math.round(h.x * 7 + h.y)} color="255,238,0" alpha={0.55} /></div> : null;
    })}</>;
    return focus ? <FocusPage page={focus.i} pages={focus.pages} gs={focus.gs} fo={focus.fo} camK={focus.camK}>{body}</FocusPage> : body; })()}
  </div>;
};

export const paperCam = (cam: PaperCam[], t: number) => {
  let i = 0; while (i < cam.length - 2 && t > cam[i + 1].t) i++;
  const a = cam[i], b = cam[i + 1] ?? cam[i], u = easeInOut(u01(t, a.t, b.t));
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u};
};
export const paperCamStyle = (cam: PaperCam[], t: number): React.CSSProperties => camTransform(paperCam(cam, t));

/** the table: pages under the camera, the raking light; `children` are screen-space overlays drawn above the light.
 *  14 Dec (D3): each highlight brings a gentle punch-in and a dim/blur of the rest (lib/paperFocus); `lifts` adds the lift-out to the
 *  lines the film most needs remembered; the focus stays left of a side panel (`shade`/`shadeAt`). `focus={false}` = the old look. */
export const PaperTable: React.FC<{t: number; pages: PaperPage[]; cam: PaperCam[]; children?: React.ReactNode; shade?: number; shadeAt?: number; lifts?: FLift[]; focus?: boolean; end?: number}> = ({t, pages, cam, children, shade = 0, shadeAt = 0.46, lifts = [], focus = true, end = 1e9}) => {
  const fp: FPage[] = pages.map((p) => ({x: p.x, y: p.y, w: p.w, rot: p.rot, pw: PAGE_W, ph: p.ph}));
  const gs = React.useMemo(() => groupLines(fp, pages.flatMap((p, i) => (p.hl ?? []).map((h) => ({page: i, ...h}))), [FULL[0], FULL[1], shadeAt * 1920 - 50, FULL[3]], lifts, end), [pages, lifts, end, shadeAt]);   // eslint-disable-line
  // the focus stays left of the side panel for the whole shot (a region that grew and shrank with the panel's fade made the zoom pump)
  const region: Region = [FULL[0], FULL[1], shadeAt * 1920 - 50, FULL[3]];
  const base = paperCam(cam, t), fo = focus ? focusAt(fp, gs, base, t, region) : {cam: base, f: 0, w: [], lift: 0};
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <TableDim fo={fo} />
    <AbsoluteFill style={camTransform(fo.cam)}>{pages.map((p, i) => <PageEl key={i} p={p} t={t} focus={focus ? {i, pages: fp, gs, fo, camK: fo.cam.k} : undefined} />)}</AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {shade > 0 && <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${shadeAt * 100}%, rgba(6,5,4,${(0.9 + 0.08 * fo.f) * shade}) ${shadeAt * 100 + 10 - 4 * fo.f}%, rgba(6,5,4,${(0.94 + 0.05 * fo.f) * shade}) 100%)`}} />}
    <LiftOut pages={fp} fo={fo} hl="255,238,0" region={region} />
    {children}
  </AbsoluteFill>;
};
