// Paper beats in the opening's style (open/PaperBeat.tsx): real pages printed and laid on a dark table under one raking
// light, a slow push onto the line that matters, a standard fluorescent-yellow highlighter (Stabilo-like, multiplied onto the paper) landing as the narrator says it.
// Pages are screenshots of the real METR pages (metr.org), cut to letter size (1800 x 2330 px at 2x).
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChartAeci} from './Charts';
import {easeInOut, FPS} from '../lib/theme';
import {onScreen} from '../credits';
import {SOURCE_PLATE, SOURCE_TYPE} from '../lib/Credit';
import {HandHighlight, hlTwos} from '../lib/handHighlight';
import {compClock} from './warpA';
import {FLift, FPage, FGroup, Focus, FocusPage, FULL, LiftOut, NOPUNCH, TableDim, camTransform, focusAt, groupLines} from '../lib/paperFocus';

const PW = 1800, PH = 2330;
type Hl = {x: number; y: number; w: number; h: number; t: number; d: number; xh?: number};     // page px; start and sweep time (s); xh: NOPUNCH = light in place (v8, Geoff 15 Dec, paper survey G2)
type Page = {src: string; x: number; y: number; w: number; rot: number; hl?: Hl[]; dof?: [number, number, number]};   // dof: sharp band y0-y1 (page px), blur outside
type Cam = {t: number; x: number; y: number; k: number};           // camera keyframe: centre on (x, y) at scale k
type Beat = {pages: Page[]; push: number; origin: [number, number]; drift: [number, number]; k0?: number; cam?: Cam[]; source?: string; lifts?: FLift[]; plate?: boolean};   // source: small caption, top-left; plate: the credit's faint dark plate behind it (over white)

// a point on a page (page px, 1800-wide space) -> table (stage) coordinates, with the page's rotation about its centre
const onPage = (p: Page, px: number, py: number, k: number): Cam => {
  const s = p.w / PW, cx = p.w / 2, cy = (PH * s) / 2, a = (p.rot * Math.PI) / 180, dx = px * s - cx, dy = py * s - cy;
  return {t: 0, x: p.x + cx + dx * Math.cos(a) - dy * Math.sin(a), y: p.y + cy + dx * Math.sin(a) + dy * Math.cos(a), k};
};
const at = (t: number, c: Cam): Cam => ({...c, t});
// paced narration (12 Dec): every beat below was timed on the old take; w*() maps a shot-clock time onto the paced cut (warpA.ts),
// hl() a highlighter sweep [t, t + d] (sweeps land on words, so both ends are warped)
const wA10 = compClock('A10-paper'), wA12 = compClock('A12-paper');
const hl = (w: (t: number) => number, h: Hl): Hl => ({...h, t: w(h.t), d: w(h.t + h.d) - w(h.t)});

const PageEl: React.FC<{p: Page; s: number; z: number; focus?: {i: number; pages: FPage[]; gs: FGroup[]; fo: Focus; camK: number}}> = ({p, s, z, focus}) => {
  const k = p.w / PW;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: PH * k, transform: `rotate(${p.rot}deg)`, zIndex: z,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    {(() => { const body = <><Img src={staticFile(p.src)} style={{position: 'absolute', left: 0, top: 0, width: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      // visual tells F1 + C4 (14 Dec): a chisel-tip stroke (lib/handHighlight) on twos replaces the rounded box swept on easeInOut
      const u = Math.max(0, Math.min(1, (hlTwos(s) - h.t) / h.d));
      return u > 0 ? <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 4) * k, width: (h.w + 16) * k, height: (h.h + 8) * k}}>
        <HandHighlight w={(h.w + 16) * k} h={(h.h + 8) * k} u={u} seed={Math.round(h.x * 7 + h.y)} color="255,234,0" alpha={0.62} /></div> : null;
    })}</>;
    return focus ? <FocusPage page={focus.i} pages={focus.pages} gs={focus.gs} fo={focus.fo} camK={focus.camK}>{body}</FocusPage> : body; })()}
    {p.dof && <>                                                     {/* shallow focus: only the band that matters is sharp */}
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: p.dof[0] * k, backdropFilter: `blur(${p.dof[2]}px)`}} />
      <div style={{position: 'absolute', left: 0, top: p.dof[1] * k, width: '100%', bottom: 0, backdropFilter: `blur(${p.dof[2]}px)`}} />
    </>}
  </div>;
};

const camAt = (cam: Cam[], s: number) => {
  let i = 0; while (i < cam.length - 2 && s > cam[i + 1].t) i++;
  const a = cam[i], b = cam[i + 1], u = easeInOut(Math.max(0, Math.min(1, (s - a.t) / (b.t - a.t))));
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u};
};

const PaperPages: React.FC<{beat: Beat}> = ({beat}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = (beat.k0 ?? 1) + beat.push * u;
  // 14 Dec (D3): the gentle punch-in + dim/blur with each highlight, and the lift-out on the lines the film most needs remembered (lib/paperFocus)
  const fp: FPage[] = beat.pages.map((p) => ({x: p.x, y: p.y, w: p.w, rot: p.rot, pw: PW, ph: PH}));
  const gs = React.useMemo(() => groupLines(fp, beat.pages.flatMap((p, i) => (p.hl ?? []).map((h) => ({page: i, ...h}))), FULL, beat.lifts ?? [], durationInFrames / FPS, 0), [beat, durationInFrames]);   // eslint-disable-line
  const fo = beat.cam ? focusAt(fp, gs, camAt(beat.cam, s), s, FULL, (q) => camAt(beat.cam!, q)) : undefined;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    {fo && <TableDim fo={fo} />}
    <AbsoluteFill style={fo ? camTransform(fo.cam) : {transform: `translate(${beat.drift[0] * u}px, ${beat.drift[1] * u}px) scale(${k})`, transformOrigin: `${beat.origin[0]}px ${beat.origin[1]}px`}}>
      {beat.pages.map((p, i) => <PageEl key={i} p={p} s={s} z={i + 1} focus={fo ? {i, pages: fp, gs, fo, camK: fo.cam.k} : undefined} />)}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {fo && <LiftOut pages={fp} fo={fo} />}
    {/* v8 credits (option B, 15 Dec): the paper source keeps its place but loses the grey chip (rgba 0.78): faint small type, soft shadow */}
    {/* v8 (Geoff 15 Dec, paper survey B03 leftover): a beat whose source sits over a white page (`plate`) gets the credit's faint dark plate */}
    {beat.source && (() => { const a = Math.max(0, Math.min(1, (s - 0.3) / 0.6));
      return <div style={{position: 'absolute', left: beat.plate ? 44 : 52, top: beat.plate ? 27 : 30, ...(beat.plate ? SOURCE_PLATE(a) : {})}}>
        <div style={{...SOURCE_TYPE, lineHeight: 1.35, color: '#C9C2B6', opacity: SOURCE_TYPE.opacity * a}}>{onScreen(beat.source)}</div></div>; })()}
  </AbsoluteFill>;
};

// A10 (L7 4.8 -> 16.20 s; VO 10 Dec RSI re-take): METR's task-length paper (its title lights on "Meter", 2.1 s in), then the camera
// moves to METR's Time Horizon 1.1 post on top of the pile, where "The post-2023 doubling-time is 131 days" (about four months,
// METR's trend since 2023) lights on "doubles" (9.17 s in), above the whole figure, and is fully lit by "four months" (10.3 s).
// (The 7-month figure on the first page is the 2019-2025 average; we stay on the title.)
// Review 6 (Geoff, 11 Dec): the TH1.1 chart was cut off across two screenshots and the lit legend sat low in the frame. Now one page,
// metr_th11_fig.png, built from a fresh 2x screenshot of the post (metr.org/blog/2026-01-29-time-horizon-1-1/): the paragraph with
// "The post-2023 doubling-time is 131 days under TH1.1," at the TOP of the page (lit on "doubles"), the whole figure under it
// ("Time Horizon 1.1 shows a steeper trend from 2023 onwards", legend included), its caption and the following text.
const A10_TH: Page = {src: 'paper/metr_th11_fig.png', x: 1000, y: 330, w: 900, rot: -1.5,
  hl: [hl(wA10, {x: 638, y: 284, w: 856, h: 36, t: 9.15, d: 1.1})]};
export const BEAT_A10: Beat = {
  pages: [{src: 'paper/metr_tasks_p1.png', x: 120, y: 60, w: 900, rot: -3,
      hl: [hl(wA10, {x: 397, y: 301, w: 1012, h: 96, t: 2.1, d: 1.0}), hl(wA10, {x: 200, y: 420, w: 1405, h: 97, t: 3.0, d: 1.2})]},
    {src: 'paper/metr_th11_p1.png', x: 1020, y: -40, w: 760, rot: 5},
    A10_TH],
  push: 0, origin: [960, 540], drift: [0, 0],
  // title framed low (the 7-month line sits below frame); then the legend and the blue TH1.1 points beside it
  cam: [{t: 0, x: 585, y: 165, k: 2.1}, {t: wA10(6.6), x: 585, y: 155, k: 2.28}, at(wA10(8.2), onPage(A10_TH, 900, 840, 1.42)), at(wA10(11.4), onPage(A10_TH, 900, 820, 1.5))],
  // v8 (Geoff 15 Dec, paper survey B03): the 14 Dec lift-out of "The post-2023 doubling-time is 131 days" is gone (it was fully up for
  // only 0.22 s and the line already reads on the page)
  // v8 (Geoff 15 Dec, paper survey B02): the date, which was not on screen. Verified 15 Dec on metr.org: the post's own date line
  // reads "March 19, 2025" (arXiv 2503.14499 v1: 18 Mar 2025 UTC); Time Horizon 1.1: "January 29, 2026" (metr.org)
  source: 'METR · Measuring AI Ability to Complete Long Software Tasks · 19 Mar 2025 · Time Horizon 1.1 · 29 Jan 2026 · metr.org',
  plate: true,   // v8 (paper survey B03 leftover): the camera fills the frame with white page, so the source line gets the faint dark plate
};
// A12 (L9 0 -> 13.24 s; Review 5 N1, 11 Dec): the narration says "In November 2026, METR reported", so the page is METR's own report
// (METR, "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026", published 5 Nov 2026,
// https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/ ; screenshot of its title area, 1800 px wide).
// The title lights on "speed up its own development" (1.8-3.2 s), the date "November 5, 2026" on "November" (3.76 s); METR's logo
// is in frame on "Meter" (5.44). On "Anthropic's" (6.40) the shot cuts to the measurement itself (Charts.tsx ChartAeci: the AECI
// two-slope chart redrawn from Kaplan's 4 Dec 2026 per-model scores), which plays to the end of L9's first two sentences.
// Highlight boxes in page px from the screenshot's own pixels (title lines, date). The 10 Dec Anthropic working-paper page
// (rsi_wp2026-04_p2.png) is no longer used here: its date contradicted "November".
const METR1: Page = {src: 'paper/metr_anthropic_p1.png', x: 510, y: 40, w: 900, rot: -1.5,
  hl: [hl(wA12, {x: 321, y: 307, w: 1165, h: 84, t: 1.80, d: 0.45}), hl(wA12, {x: 334, y: 422, w: 1134, h: 76, t: 2.25, d: 0.45}), hl(wA12, {x: 297, y: 545, w: 1208, h: 84, t: 2.70, d: 0.5}),
    hl(wA12, {x: 952, y: 776, w: 264, h: 34, t: 3.88, d: 0.55, xh: NOPUNCH})]};   // v8 (Geoff 15 Dec, paper survey B04): the date lights in place (its push cropped the title)
// 11 Dec re-take: "November" 3.88, "Anthropic's" 6.60; "In December" 10.52 (the cut to Anthropic's own report)
export const A12_CUT = wA12(6.55);                                    // "Anthropic's": the cut to the AECI chart
// "In December": the cut to Anthropic's AI R&D Risk Update, 0.07 s before "In" (10.52 on the old take). Re-derived from the word:
// the paced take has a 0.8 s pause before "In", and the warped 10.45 would cut at the start of that pause.
export const A12_CUT2 = wA12(10.52) - 0.07;
// A12C's own clock starts on the cut's frame: old origin 10.45 s -> the new one
const A12C_O = Math.round(10.45 * FPS) / FPS, A12C_N = Math.round(A12_CUT2 * FPS) / FPS, wA12c = (t: number) => wA12(A12C_O + t) - A12C_N;
// A12c (11 Dec re-take, L9's new sentence: "In December, Anthropic said it had crossed its own threshold for AI that speeds up AI
// research, sooner than it expected, and that AI is now likely a large part of the reason."): Anthropic, "AI R&D Risk Update:
// December 2026", 10 Dec 2026 (PDF supplied by Geoff; pages rasterised at 1800 px wide with pdftoppm; boxes from pdftotext -bbox).
// Cover: the title's "December 2026" lights on "December" (0.19 s), the date line after it. On "crossed" the camera moves to p. 17
// ("At a high level, we have crossed this threshold sooner—and with less generally capable AIs—than we had expected."), framed in
// the upper part of the frame (Geoff: highlights at the top, never tucked bottom-left): "we have crossed this threshold" lights on
// "crossed", the rest on "sooner ... expected". On "likely" the camera moves to p. 15: "the acceleration we observe in late 2026
// seems likely to be substantially AI-driven". Shot clock 0 = L9 10.45 s; words: December 0.19 · crossed 2.03 · threshold 2.83 ·
// sooner 5.79 · expected 6.55 · AI 7.55 · likely 8.63 · reason 9.99 (shot ends 10.83, on the second "Anthropic").
const AR1: Page = {src: 'paper/anthropic_rd_update_p1.png', x: 90, y: 40, w: 820, rot: -2.5,
  // v8 (Geoff 15 Dec, paper survey B05): no punch on the cover (the date-line push left only the date in frame): both light in place
  hl: [hl(wA12c, {x: 212, y: 1100, w: 1056, h: 168, t: 0.25, d: 0.6, xh: NOPUNCH}), hl(wA12c, {x: 212, y: 1902, w: 415, h: 60, t: 0.95, d: 0.4, xh: NOPUNCH})]};
const AR17: Page = {src: 'paper/anthropic_rd_update_p17.png', x: 1010, y: 210, w: 900, rot: 1.2,
  // v8 (Geoff 15 Dec, paper survey B05): "we have crossed this threshold" now lights on "threshold" (2.83; was 2.10, "crossed"), after the camera
  hl: [hl(wA12c, {x: 438, y: 1899, w: 464, h: 42, t: 2.83, d: 0.75}), hl(wA12c, {x: 910, y: 1899, w: 593, h: 42, t: 5.75, d: 0.6}), hl(wA12c, {x: 212, y: 1947, w: 410, h: 41, t: 6.35, d: 0.45})]};
const AR15: Page = {src: 'paper/anthropic_rd_update_p15.png', x: 1420, y: -330, w: 860, rot: -1.6,
  hl: [hl(wA12c, {x: 454, y: 545, w: 1075, h: 42, t: 8.45, d: 0.8}), hl(wA12c, {x: 212, y: 593, w: 150, h: 41, t: 9.25, d: 0.25})]};
export const BEAT_A12C: Beat = {
  pages: [AR1, AR17, AR15], push: 0, origin: [960, 540], drift: [0, 0],
  // v8 (Geoff 15 Dec, paper survey B05): the cover (title + date) holds to ~2.0 s, then the glide to p.17 (2.1 -> 3.2; was 1.5 -> 2.9)
  cam: [at(0, onPage(AR1, 830, 1120, 1.22)), at(wA12c(2.1), onPage(AR1, 830, 1150, 1.27)), at(wA12c(3.2), onPage(AR17, 900, 2050, 2.05)), at(wA12c(7.2), onPage(AR17, 880, 2060, 2.15)),
    at(wA12c(8.3), onPage(AR15, 880, 820, 2.05)), at(wA12c(10.9), onPage(AR15, 880, 830, 2.12))],
  source: 'Anthropic · AI R&D Risk Update: December 2026 · 10 Dec 2026 · pp. 1, 17, 15',
  // v8 (Geoff 15 Dec, paper survey B06): the 14 Dec lift-out of the p.17 sentence is gone (fully up only 0.20 s; the lit line reads on the page)
};
export const BEAT_A12: Beat = {
  pages: [METR1], push: 0, origin: [960, 540], drift: [0, 0],
  cam: [at(0, onPage(METR1, 900, 450, 2.05)), at(A12_CUT, onPage(METR1, 900, 470, 2.22))],
  source: 'METR · report published 5 Nov 2026 · metr.org',
};
export const PaperA10: React.FC = () => <PaperPages beat={BEAT_A10} />;
export const PaperA12: React.FC = () => <>
  <Sequence durationInFrames={Math.round(A12_CUT * FPS)}><PaperPages beat={BEAT_A12} /></Sequence>
  <Sequence from={Math.round(A12_CUT * FPS)} durationInFrames={Math.round(A12_CUT2 * FPS) - Math.round(A12_CUT * FPS)}><ChartAeci /></Sequence>
  <Sequence from={Math.round(A12_CUT2 * FPS)}><PaperPages beat={BEAT_A12C} /></Sequence>
</>;
