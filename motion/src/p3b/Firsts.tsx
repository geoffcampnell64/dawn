// L83 "Expert forecasts, read against this timeline, then give a string of firsts ..." (11 Dec re-take). One continuous move along a
// rail of years, left to right, never back: each first is a real image (micrograph, lab footage) that the camera arrives at on its
// words. Every first carries a month and year (consistent with the narration's 'around 2032', 'late 2030s', 'by 2040').
// The dates are EXPERT FORECASTS read against the film's timeline, not simulation output, so (viz_audit §3: external forecasts are
// not tagged) no SIMULATION tag: the EXPERT FORECASTS mark holds top-right from the line's first frame (14 Dec: the spoken opening
// "Expert forecasts, read against this timeline, then give a string of firsts." is cut; the line now starts "Around 2032").
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {EMBER, MIST, PAPER, fade, snap, useLive, useS} from './kit';
import {toNew, wl} from './time';
import {onScreen} from '../credits';
import {Credit, SOURCE_TYPE} from '../lib/Credit';

type P = {t: number; src: string; vid?: boolean; from?: number; rate?: number; on?: number; off?: number; len?: number; year?: string; label: string; src2: string; cr?: string; fit?: string};
// v8 credits (audit G22-G27): `cr` keeps only the agency credits (bottom-left, lib/Credit); the photo and Pixabay credits are in the
// description, and the line top-left keeps only "dates: expert forecasts ..." for the whole gallery
export const PANELS: P[] = [
  {t: 165.0, src: 'p3b/f_liver.jpg', year: 'Mar 2032', label: 'one gene edit lowers cholesterol for life', src2: 'liver cells, where the edited gene works'},
  {t: 171.0, src: 'p3b/f_blood_s24.mp4', vid: true, from: 0, rate: 1, on: 161.6, off: 178.1, len: 18.0833, year: 'Oct 2033', label: "Alzheimer's caught by a blood test, years before symptoms", src2: 'blood samples'},
  {t: 176.1, src: 'p3b/f_islet.jpg', year: 'May 2034', label: 'lab-grown insulin cells, no immune-suppressing drugs', src2: 'human pancreatic islet'},
  {t: 181.7, src: 'p3b/f_heart_s24.mp4', vid: true, from: 0, rate: 1, on: 174.3, off: 185.95, len: 13.1667, year: 'Feb 2036', label: 'damaged hearts regrown', src2: 'beating heart-muscle microtissue grown in a lab'},
  {t: 184.2, src: 'p3b/f_hiv.jpg', year: 'Sep 2038', label: 'a functional cure for HIV', src2: 'HIV on a T cell', cr: 'NIH'},
  {t: 187.5, src: 'p3b/f_cancer.jpg', year: 'Jun 2040', label: 'drugs that stop cancer before it becomes a tumour', src2: 'cancer cells', cr: 'National Cancer Institute'},
];
// a footage panel plays only while it can be on screen: p.on .. p.off (v03 seconds: the panel's first and last visible moment on the
// camera path), timed in LIVE seconds so the paced VO (12 Dec) cannot make it run past its end. p.rate is slowed just enough to
// cover the visible span (never below 0.8 x p.rate); outside the window the panel holds the clip's last frame (*_end.jpg), off screen.
const VidPanel: React.FC<{p: P; at: number; s: number}> = ({p, at}) => {
  const t = useLive(), t0 = t - useCurrentFrame() / FPS;                 // live seconds; t0 = this shot's live start
  const on = toNew(p.on ?? at), off = toNew(p.off ?? (p.on ?? at) + 10), src = (p.len ?? 10) - (p.from ?? 0), r0 = p.rate ?? 1;
  const rate = Math.min(r0, Math.max(0.8 * r0, src / (off - on + 0.25))), run = src / rate - 0.15, st = {width: '100%', height: '100%', objectFit: 'cover'} as const;
  if (t >= on + run) return <Img src={staticFile(p.src.replace('.mp4', '_end.jpg'))} style={st} />;
  return <Sequence from={Math.round((on - t0) * FPS)} layout="none"><OffthreadVideo src={staticFile(p.src)} startFrom={Math.round((p.from ?? 0) * FPS)} playbackRate={rate} muted style={st} /></Sequence>;
};
const GAP = 1150, PW = 1000, PH = 560, Y0 = 100;            // rail + dates end above y 880 (G9)
const VMIN = 40, VPK = 650, LEAD = 0.55;                                // px/s at each card (never 0); the drift-in from the left (x GAP)
/** the camera's rail position (px) at LIVE time s; s0 = the shot's first frame (live).
 * v8 (Geoff, 15 Dec, twice: "it's already fully slid basically off the screen" / "you still skip off of some of them a little too
 * early, especially the insulin one and for sure, the heart cells one"): the six items are read back to back (gaps of 0.2-0.4 s),
 * so the cards are timed from the WORDS: each card is centred from its item's first word until that item's last word ends (drifting
 * at VMIN, never a dead stop); only then does the camera move on, arriving MOVE s later, so the next card slides in over the first
 * second of its own item. Nothing leaves while it is still being talked about. */
const MOVE = 1.15;
const ITEMS: [number, number][] = [                          // live [first word, end of last word] of each card's item in L83
  [wl('L83', 'Around'), wl('L83', 'life', 1, true)],
  [wl('L83', "Alzheimer's"), wl('L83', 'there', 1, true)],
  [wl('L83', 'People'), wl('L83', 'drugs', 1, true)],
  [wl('L83', 'damaged'), wl('L83', 'regrown', 1, true)],
  [wl('L83', 'HIV'), wl('L83', 'thirties', 1, true)],
  [wl('L83', 'by', 2), wl('L83', 'tumour', 1, true)],
];
export const camX = (s: number, s0: number, _map?: (x: number) => number) => {
  const keys: [number, number][] = [];
  let arrive = ITEMS[0][0] - 0.3;
  ITEMS.forEach(([, end], i) => {
    const leave = Math.max(end, arrive + 0.4), H = leave - arrive;
    keys.push([arrive, i * GAP - VMIN * H / 2], [leave, i * GAP + VMIN * H / 2]);
    if (i + 1 < ITEMS.length) arrive = Math.max(leave + MOVE, ITEMS[i + 1][0] - 0.3);
  });
  const a0 = Math.min(s0, keys[0][0] - 0.5), lead = Math.min(GAP * LEAD, (VPK + VMIN) / 2 * (keys[0][0] - a0));   // the drift-in
  keys.unshift([a0, keys[0][1] - lead]);
  if (s >= keys[keys.length - 1][0]) return keys[keys.length - 1][1] + VMIN * (s - keys[keys.length - 1][0]);
  if (s <= keys[0][0]) return keys[0][1] - VMIN * (keys[0][0] - s);
  let k = 0; while (s > keys[k + 1][0]) k++;
  const [c0, x0] = keys[k], [c1, x1] = keys[k + 1], D = c1 - c0, u = (s - c0) / D, B = 2 * (x1 - x0 - VMIN * D) / D;
  return x0 + VMIN * D * u + B * D / 2 * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
};

export const Firsts: React.FC<{at: number; credits?: string}> = ({at, credits}) => {
  const s = useS();
  // 14 Dec notes (item 15): ONE continuous glide. The old path moved 1150 px in 0.9 s on a steep in-out ease and then held dead
  // (peaks 164-179 px/frame, 0 px/frame between). Now the camera's speed is drawn directly: a floor of VMIN (it never stops) plus one
  // raised-cosine bump per gap, so the speed is smooth (C1, zero acceleration at each card) and slows to a near-pause over every card.
  // The pause centres sit a little after each card's word (PAUSE) so the short gaps (2.5 s at "hearts"/"HIV") are evened out and the
  // peak stays at or under ~28 px/frame at 1080p. Before the first card it eases in from the left; after the last it keeps drifting.
  // 15 Dec (Geoff: "still jittery"): the camera now runs on LIVE time (the frame clock). It ran on useS() = toOld(live), whose
  // piecewise-linear warp changes speed in steps at every pacing knot (and holds through inserted pauses): that was the jitter.
  // The card times are mapped to live once (toNew), so the path itself is one smooth curve in frame time.
  const t = useLive(), ar = wl('L83', 'Around');
  const cx = camX(t, toNew(at), toNew);
  // L83 re-paced (14 Dec, D4 A): "Expert forecasts, read against this timeline, then give a string of firsts." is cut from the audio,
  // so nothing here is cued to those words any more: the rail draws on from the shot's first frame into "Around", and the
  // EXPERT FORECASTS mark is up from the line's start. The opening title (and its "read against this film's timeline") is removed:
  // it repeated the narration (labels audit, REMOVE) and its words are gone.
  const t0 = toNew(at);
  const rail = interpolate(t, [t0, Math.max(t0 + 0.8, ar + 0.6)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const note = fade(t, t0, t0 + 0.3);
  const xOf = (i: number) => W / 2 + i * GAP - cx;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {/* the rail */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={0} x2={W * rail + (rail >= 1 ? 0 : 0)} y1={Y0 + PH + 150} y2={Y0 + PH + 150} stroke="rgba(245,230,222,0.35)" strokeWidth={1.5} />
      {PANELS.map((p, i) => { const x = xOf(i); if (x < -GAP || x > W + GAP) return null; const o = fade(s, p.t - 0.4, p.t);
        return <g key={i}><line x1={x} x2={x} y1={Y0 + PH + 138} y2={Y0 + PH + 162} stroke={PAPER} strokeWidth={1.5} opacity={0.4 + 0.6 * o} />
          {p.year && <text x={x} y={Y0 + PH + 196} textAnchor="middle" fill={o > 0.5 ? PAPER : MIST} fontFamily={F_MACHINE} fontSize={26}>{p.year}</text>}</g>; })}
    </svg>
    {PANELS.map((p, i) => {
      const x = xOf(i); if (x < -PW || x > W + PW) return null;
      const on = fade(s, p.t - 0.5, p.t), past = fade(s, (PANELS[i + 1]?.t ?? 999) - 0.4, (PANELS[i + 1]?.t ?? 999) + 0.4);
      const lit = 0.35 + 0.65 * on - 0.4 * past, k = 1.0 + 0.06 * Math.max(0, Math.min(1, (s - p.t + 1) / 8));
      // QA phase 0 (16 Dec): placed by transform, not `left`: Chrome snapped `left` to whole pixels, so at the 40 px/s card drift the
      // panels stepped 1-2-2 px per frame against the rail's smooth 1.7 (measured on rendered frames); translate3d keeps the sub-pixel
      return <div key={i} style={{position: 'absolute', left: 0, top: Y0, transform: `translate3d(${x - PW / 2}px, 0, 0)`, width: PW, height: PH, overflow: 'hidden', opacity: Math.max(0.15, lit),
        outline: `1.5px solid ${on > 0.5 && past < 0.5 ? EMBER : 'rgba(245,230,222,0.25)'}`}}>
        <div style={{width: '100%', height: '100%', transform: `scale(${k})`}}>
          {p.vid ? <VidPanel p={p} at={at} s={s} /> : <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
        </div>
      </div>;
    })}
    {/* the panel captions ("one gene edit lowers cholesterol for life" / "liver cells, where the edited gene works" ...) are removed:
        labels audit REMOVE (they repeat the narration); the dates on the rail and the credit line stay */}
    {(() => { let i = 0; while (i < PANELS.length - 1 && s >= PANELS[i + 1].t - 0.7) i++;
      return <>
        <div style={{position: 'absolute', left: 112, top: 52, maxWidth: 1300, ...SOURCE_TYPE, color: MIST}}>{onScreen(credits ?? "dates: expert forecasts, read against this film's timeline")}</div>
        {PANELS[i].cr && <Credit t={PANELS[i].cr!} since={s - (PANELS[i].t - 0.7)} />}</>; })()}
    {/* held note (not the SIMULATION tag: these dates are external forecasts) */}
    <div style={{position: 'absolute', right: 64, top: 50, textAlign: 'right', opacity: note, fontFamily: F_MACHINE}}>
      <div style={{fontSize: 20, letterSpacing: '0.18em', color: 'rgba(230,225,216,0.85)'}}>EXPERT FORECASTS</div>
    </div>
  </AbsoluteFill>;
};
