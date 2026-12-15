// Paper focus (14 Dec notes, D3: "a little too hard to read, especially on a phone ... make sure it's not too dramatic").
// One shared layer for every paper shot (lib/paperTable, sectionA/PaperPages, p2a/Papers, open/PaperBeat). Same look; three additions:
//   1. a gentle punch-in with each highlight: the camera eases in (0.8 s, starting just before the pen lands) until the highlighted
//      line's letters reach about 34 px x-height at 1080p (XH; 40 before v8), never more than the frame region allows (the whole lit phrase stays in
//      frame), never below the shot's own framing; it holds while the line is read and eases back out (or glides to the next line);
//   2. the rest of the page dims (DIM, ~18 % since v8) and softens (BLUR px at 1080p) with the same envelope; the lit line keeps a sharp band;
//   3. for the few lines the film most needs remembered, a light lift-out: after the sweep the phrase rises a little off the page in
//      clean type (a paper slip with the same highlighter under the words) while the page dims a little more, then settles back.
// Highlights are grouped: consecutive sweeps on one page that follow within GAP s and still fit the region at the target size
// become one focus (one move for a sentence lit in pieces). x-heights are measured on the page images (tools: see notes).
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {easeInOut, F_ARCHIVE} from './theme';

// v8 (Geoff 15 Dec, paper survey G): "some of the paper movements are too dramatic": a gentler push (KMAX 2.4 -> 1.6, XH 40 -> 34),
// slower in and out (RISE 1.2 -> 1.6, LEAD 0.7 -> 1.0, FALL 1.0 -> 1.3) and a lighter dim (DIM 0.3 -> 0.18, BLUR 2.2 -> 1.0)
export const XH = 34, DIM = 0.18, DIM_LIFT = 0.5, BLUR = 1.0;
const RISE = 1.6, LEAD = 1.0, HOLD = 1.1, FALL = 1.3, GAP = 1.3, KMAX = 1.6, MERGE_XH = 22;   // KMAX: never more than 1.6x the shot's own framing
// v8 (Geoff 15 Dec, paper survey G2): a stroke with `xh: NOPUNCH` lights in place at the shot's own framing: no punch, no dim, so a
// date or header lights while the title stays in frame (such strokes are left out of the focus groups; the page still draws them)
export const NOPUNCH = 999;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});

export type FPage = {x: number; y: number; w: number; rot: number; pw: number; ph: number};      // on the table; page image px size
export type FLine = {page: number; x: number; y: number; w: number; h: number; t: number; d: number; xh?: number};
// v8 (Geoff 15 Dec, paper survey G3): `early` rises with the sweep (the group's t0) instead of after it, and holds to the shot's end
// (no fall into the cut: pass the shot end to groupLines / PaperTable `end`)
export type FLift = {page: number; y: number; text: string; hold?: number; early?: boolean};      // the group on `page` containing y
export type FGroup = {page: number; x0: number; y0: number; x1: number; y1: number; t0: number; t1: number; xh: number; lift?: FLift; tIn: number; tOut: number; fall: number; toEnd?: boolean};
export type Cam = {x: number; y: number; k: number};
export type Region = [number, number, number, number];                                          // screen px: x0, y0, x1, y1
export const FULL: Region = [70, 110, 1850, 860];

/** a point on a page (page image px) -> table coordinates (rotation about the page's centre, as CSS rotate) */
export const pageToTable = (p: FPage, px: number, py: number) => {
  const s = p.w / p.pw, cx = p.w / 2, cy = p.ph * s / 2, a = p.rot * Math.PI / 180, dx = px * s - cx, dy = py * s - cy;
  return {x: p.x + cx + dx * Math.cos(a) - dy * Math.sin(a), y: p.y + cy + dx * Math.sin(a) + dy * Math.cos(a)};
};

/** group a shot's highlight sweeps into focus targets (sorted by time) */
export const groupLines = (pages: FPage[], lines: FLine[], region: Region = FULL, lifts: FLift[] = [], shotEnd = 1e9, shotStart = -1e9): FGroup[] => {
  const ls = lines.filter((l) => (l.xh ?? 0) < NOPUNCH).sort((a, b) => a.t - b.t), out: FGroup[] = [];   // v8 (survey G2): NOPUNCH strokes stay out of the focus
  const rw = region[2] - region[0], rh = region[3] - region[1];
  for (const l of ls) {
    const xh = l.xh ?? 0.41 * l.h, g = out[out.length - 1], s = pages[l.page].w / pages[l.page].pw;
    if (g && g.page === l.page && l.t - g.t1 <= GAP) {
      // a sentence lit in pieces stays one focus (no camera dance) while the union still reads at >= MERGE_XH px in the region, or when
      // the new piece is a short wrap onto the next line; otherwise the camera glides on to the next piece with the pen
      const x0 = Math.min(g.x0, l.x), x1 = Math.max(g.x1, l.x + l.w), y0 = Math.min(g.y0, l.y), y1 = Math.max(g.y1, l.y + l.h), mxh = Math.min(g.xh, xh);
      const kFit = Math.min((rw - 20) / ((x1 - x0) * s), (rh * 0.8) / ((y1 - y0) * s)), fits = mxh * s * kFit >= MERGE_XH;
      const wrap = l.y >= g.y1 - 2 && l.w < 0.3 * (g.x1 - g.x0);
      const rapid = l.t - g.t1 <= 0.35;                                               // the pen runs straight on: never a hop between pieces
      if ((fits || wrap || rapid) && y1 - y0 <= 6 * Math.max(l.h, 40) && l.y - g.y1 <= 3 * l.h) {
        Object.assign(g, {x0, x1, y0, y1, t1: Math.max(g.t1, l.t + l.d), xh: Math.min(g.xh, xh)}); continue;
      }
    }
    out.push({page: l.page, x0: l.x, y0: l.y, x1: l.x + l.w, y1: l.y + l.h, t0: l.t, t1: l.t + l.d, xh, tIn: 0, tOut: 0, fall: FALL});
  }
  // a lift-out goes with the FIRST group on its page that contains its line (v8, Geoff 15 Dec, paper survey G3: the last group with
  // y1 >= y picked a later passage on the same page, so the P2B slip rose after the narrator had moved on)
  for (const lf of lifts) { const g = out.find((q) => q.page === lf.page && q.y0 <= lf.y + 2 && q.y1 >= lf.y - 2); if (g) g.lift = lf; }
  out.forEach((g) => { g.tIn = Math.max(g.t0 - LEAD, shotStart); });                 // a shot that opens on a sweep starts still, then eases in
  out.forEach((g, i) => {
    const want = g.lift?.early ? 1e9 : g.t1 + (g.lift ? 0.25 + (g.lift.hold ?? 1.9) + 0.5 : HOLD), nx = out[i + 1];
    // a lift-out may hold past the next line's lead-in (up to just before its sweep); the next punch-in then starts from it
    g.tOut = Math.min(want, nx ? (g.lift ? nx.t0 - 0.2 : nx.tIn) : 1e9, shotEnd);
    g.toEnd = !!g.lift?.early && g.tOut >= shotEnd;                                       // v8 (survey B11): held to the cut, no fall
    if (nx && nx.tIn < g.tOut) nx.tIn = g.tOut;
    g.fall = nx && nx.tIn <= g.tOut + 0.01 ? RISE : FALL;                               // a glide into the next line: complementary ramps
  });
  return out;
};

/** each group's weight at t (0..1) */
export const weights = (gs: FGroup[], t: number) => gs.map((g) => Math.min(io(t, g.tIn, g.tIn + RISE), 1 - io(t, g.tOut, g.tOut + g.fall)));

/** the camera for a group, from the shot's base camera: the lit group grows about where the base framing already has it, clamped into the region */
const groupCam = (pages: FPage[], g: FGroup, base: Cam, region: Region): Cam & {kT: number} => {
  const p = pages[g.page], s = p.w / p.pw, C = pageToTable(p, (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2);
  const gw = (g.x1 - g.x0) * s, gh = (g.y1 - g.y0) * s, rw = region[2] - region[0], rh = region[3] - region[1];
  const kT = Math.max(base.k, Math.min(XH / (g.xh * s), (rw - 20) / gw, (rh * 0.8) / gh, base.k * KMAX));
  const P = {x: (C.x - base.x) * base.k + 960, y: (C.y - base.y) * base.k + 540};
  const mid = {x: (region[0] + region[2]) / 2, y: (region[1] + region[3]) / 2};
  let Sx = P.x + (mid.x - P.x) * 0.3, Sy = P.y + (mid.y - P.y) * 0.3;                // a light pull toward the region's centre
  const hw = gw * kT / 2 + 10, hh = gh * kT / 2 + 10;
  Sx = Math.min(Math.max(Sx, region[0] + hw), region[2] - hw); Sy = Math.min(Math.max(Sy, region[1] + hh), region[3] - hh);
  return {x: C.x - (Sx - 960) / kT, y: C.y - (Sy - 540) / kT, k: kT, kT};
};

export type Focus = {cam: Cam; f: number; w: number[]; lift: number; liftG?: FGroup};
/** the focused camera at t: the base camera blended toward the active groups' cameras by their weights */
// baseAt (v8 QA, SECTION-A F16/F17/F19/F21): when the shot's base camera itself moves (a glide to the next page), a group's own camera must not
// chase it: groupCam is computed from the base at the end of the group's sweep (t1), so it is constant in time (the old live-base version
// slid into the region clamp mid-glide and the camera lost 80 % of its speed in one frame; a clamp to [t0, t1] left a kink at t0). Without baseAt the behaviour is unchanged.
export const focusAt = (pages: FPage[], gs: FGroup[], base: Cam, t: number, region: Region = FULL, baseAt?: (t: number) => Cam): Focus => {
  const w = weights(gs, t), f = Math.min(1, w.reduce((a, b) => a + b, 0));
  if (f <= 0) return {cam: base, f: 0, w, lift: 0};
  let x = 0, y = 0, lk = 0, sw = 0;
  gs.forEach((g, i) => { if (w[i] <= 0) return; const c = groupCam(pages, g, baseAt ? baseAt(g.t1) : base, region); x += c.x * w[i]; y += c.y * w[i]; lk += Math.log(c.k) * w[i]; sw += w[i]; });
  x /= sw; y /= sw; const kf = Math.exp(lk / sw);
  // blend in screen terms: k geometric, centre linear (small moves; the line stays put while it grows)
  const k = Math.exp(Math.log(base.k) * (1 - f) + Math.log(kf) * f);
  const cam = {x: base.x + (x - base.x) * f, y: base.y + (y - base.y) * f, k};
  let lift = 0, liftG: FGroup | undefined;
  gs.forEach((g) => { if (!g.lift) return; const a = g.lift.early ? g.t0 : g.t1 + 0.2, b = g.tOut - 0.05;   // v8 (survey G3): `early` rises with the sweep
    const v = Math.min(io(t, a, a + 0.5), g.toEnd ? 1 : 1 - io(t, b - 0.5, b)); if (v > lift) { lift = v; liftG = g; } });
  return {cam, f, w, lift, liftG};
};

export const camTransform = (c: Cam): React.CSSProperties => ({transform: `translate(${960 - c.x * c.k}px, ${540 - c.y * c.k}px) scale(${c.k})`, transformOrigin: '0 0'});

/** a page's content (image + highlights), dimmed and softened by the focus, with a sharp band over each lit group on this page */
export const FocusPage: React.FC<{page: number; pages: FPage[]; gs: FGroup[]; fo: Focus; camK: number; children: React.ReactNode}> = ({page, pages, gs, fo, camK, children}) => {
  const p = pages[page], s = p.w / p.pw;
  const dim = DIM * fo.f + (DIM_LIFT - DIM) * fo.lift, blur = (BLUR * fo.f) / Math.max(0.2, camK);
  if (fo.f <= 0.002) return <>{children}</>;
  const sw = fo.w.reduce((a, b) => a + b, 0) || 1;
  const bands = gs.map((g, i) => ({g, o: fo.w[i] / sw})).filter((b) => b.g.page === page && b.o > 0.002);
  const H = p.ph * s;
  return <>
    <div style={{position: 'absolute', inset: 0, filter: `brightness(${1 - dim}) blur(${blur.toFixed(2)}px)`}}>{children}</div>
    {bands.map(({g, o}, i) => {
      const pad = (g.y1 - g.y0) * 0.25 + 10, y0 = Math.max(0, (g.y0 - pad) * s), y1 = Math.min(H, (g.y1 + pad) * s), fe = Math.max(8, Math.min(1.2 * (g.y1 - g.y0), 160) * s);
      const m = `linear-gradient(180deg, transparent ${Math.max(0, y0 - fe)}px, black ${y0}px, black ${y1}px, transparent ${y1 + fe}px)`;
      return <div key={i} style={{position: 'absolute', inset: 0, opacity: Math.min(1, o), WebkitMaskImage: m, maskImage: m, filter: fo.lift > 0 ? `brightness(${1 - 0.25 * fo.lift})` : undefined}}>{children}</div>;
    })}
  </>;
};

/** the lift-out: the phrase on a clean slip, rising a little above its line, in screen space */
export const LiftOut: React.FC<{pages: FPage[]; fo: Focus; hl?: string; region?: Region}> = ({pages, fo, hl = '255,234,0', region = FULL}) => {
  const g = fo.liftG; if (!g || !g.lift || fo.lift <= 0.002) return null;
  const p = pages[g.page], C = pageToTable(p, (g.x0 + g.x1) / 2, g.y0), c = fo.cam;
  const sx = (C.x - c.x) * c.k + 960, sy = (C.y - c.y) * c.k + 540, v = fo.lift;
  const W = Math.min(1500, region[2] - region[0] - 20, Math.max(700, g.lift.text.length * 40));
  const left = Math.min(Math.max(sx - W / 2, region[0] + 10), region[2] - 10 - W);
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left, width: W, bottom: 1080 - Math.max(250, Math.min(840, sy - 14)), opacity: v,
      transform: `translateY(${(1 - v) * 26}px) scale(${0.97 + 0.03 * v})`, transformOrigin: '50% 100%'}}>
      <div style={{background: '#F6F1E7', padding: '26px 40px 30px', borderRadius: 3, boxShadow: `0 ${10 + 26 * v}px ${24 + 40 * v}px rgba(0,0,0,${0.35 + 0.3 * v}), 0 2px 6px rgba(0,0,0,0.4)`,
        fontFamily: F_ARCHIVE, fontWeight: 500, fontSize: 74, lineHeight: 1.2, color: '#17140F', textAlign: 'left'}}>
        <span style={{background: `linear-gradient(180deg, rgba(${hl},0) 18%, rgba(${hl},0.62) 18%, rgba(${hl},0.62) 92%, rgba(${hl},0) 92%)`, WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone', padding: '0 6px'}}>{g.lift.text}</span>
      </div>
    </div>
  </AbsoluteFill>;
};

/** the table under the pages dims with the focus (drawn between the table and the pages) */
export const TableDim: React.FC<{fo: Focus}> = ({fo}) => fo.f > 0.002 ? <AbsoluteFill style={{background: `rgba(0,0,0,${(DIM * fo.f + (DIM_LIFT - DIM) * fo.lift).toFixed(3)})`}} /> : null;
