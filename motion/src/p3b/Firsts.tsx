// L83 "Expert forecasts, read against this timeline, then give a string of firsts ..." (11 Dec re-take). One continuous move along a
// rail of years, left to right, never back: each first is a real image (micrograph, lab footage) that the camera arrives at on its
// words. Every first carries a month and year (consistent with the narration's 'around 2032', 'late 2030s', 'by 2040').
// The dates are EXPERT FORECASTS read against the film's timeline, not simulation output, so (viz_audit §3: external forecasts are
// not tagged) no SIMULATION tag: the opening says "Expert forecasts" on its words, and a small note holds top-right.
// The opening runs on live time (useLive/wl): the v03 take never said "Expert forecasts, read against this timeline".
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {EMBER, MIST, PAPER, fade, snap, useLive, useS} from './kit';
import {toNew, wl} from './time';
import {onScreen} from '../credits';

type P = {t: number; src: string; vid?: boolean; from?: number; rate?: number; on?: number; off?: number; len?: number; year?: string; label: string; src2: string; cr?: string; fit?: string};
export const PANELS: P[] = [
  {t: 165.0, src: 'p3b/f_liver.jpg', year: 'Mar 2032', label: 'one gene edit lowers cholesterol for life', src2: 'liver cells, where the edited gene works', cr: 'Human liver tissue, H&E stain · Mikael Häggström, Wikimedia Commons, CC0'},
  {t: 171.0, src: 'p3b/f_blood_s24.mp4', vid: true, from: 0, rate: 1, on: 163.91, off: 181.36, len: 18.0833, year: 'Oct 2033', label: "Alzheimer's caught by a blood test, years before symptoms", src2: 'blood samples', cr: 'Blood samples in a clinic · Pixabay video 143379 (Amorn_mimi)'},
  {t: 176.1, src: 'p3b/f_islet.jpg', year: 'May 2034', label: 'lab-grown insulin cells, no immune-suppressing drugs', src2: 'human pancreatic islet', cr: 'Human pancreatic islet, stained · Afferent, Wikimedia Commons, CC BY-SA 3.0'},
  {t: 181.7, src: 'p3b/f_heart_s24.mp4', vid: true, from: 0, rate: 1, on: 175.93, off: 187.16, len: 13.1667, year: 'Feb 2036', label: 'damaged hearts regrown', src2: 'beating heart-muscle microtissue grown in a lab', cr: 'Beating cardiomyocyte microtissue · Pixabay video 17799 (ChristianZ001)'},
  {t: 184.2, src: 'p3b/f_hiv.jpg', year: 'Sep 2038', label: 'a functional cure for HIV', src2: 'HIV on a T cell', cr: 'HIV particles (yellow) on a human H9 T cell, scanning electron micrograph · NIH, public domain'},
  {t: 187.5, src: 'p3b/f_cancer.jpg', year: 'Jun 2040', label: 'drugs that stop cancer before it becomes a tumour', src2: 'cancer cells', cr: 'Cancer cells · Dr. Cecil Fox, National Cancer Institute, public domain'},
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

export const Firsts: React.FC<{at: number; credits?: string}> = ({at, credits}) => {
  const s = useS();
  // camera: holds on each panel, travels between them (0.9 s, eased); before the first it drifts in from the left
  let cx = -GAP * 0.55 + (GAP * 0.55) * easeInOut(Math.min(1, Math.max(0, (s - 162.8) / 2.2)));
  for (let i = 1; i < PANELS.length; i++) { const t0 = PANELS[i].t - 0.7; cx += GAP * easeInOut(Math.min(1, Math.max(0, (s - t0) / 0.9))); }
  cx += 18 * (s - 162.8) / 30;                                             // never fully still
  const t = useLive(), ex = wl('L83', 'Expert'), tl = wl('L83', 'timeline,'), ar = wl('L83', 'Around');
  const rail = interpolate(t, [ex, tl + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const title = fade(t, ex - 0.1, ex + 0.35) * (1 - fade(t, ar - 1.1, ar - 0.5)), sub = fade(t, wl('L83', 'read') - 0.1, wl('L83', 'read') + 0.35);
  const note = fade(t, ar - 0.9, ar - 0.4);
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
      return <div key={i} style={{position: 'absolute', left: x - PW / 2, top: Y0, width: PW, height: PH, overflow: 'hidden', opacity: Math.max(0.15, lit),
        outline: `1.5px solid ${on > 0.5 && past < 0.5 ? EMBER : 'rgba(245,230,222,0.25)'}`}}>
        <div style={{width: '100%', height: '100%', transform: `scale(${k})`}}>
          {p.vid ? <VidPanel p={p} at={at} s={s} /> : <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
        </div>
      </div>;
    })}
    {PANELS.map((p, i) => { const x = xOf(i); if (x < -PW || x > W + PW) return null; const on = fade(s, p.t - 0.3, p.t + 0.2);
      return <div key={'l' + i} style={{position: 'absolute', left: x - PW / 2, top: Y0 + PH + 22, width: PW, opacity: 0.25 + 0.75 * on}}>
        <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: PAPER, lineHeight: 1.2}}>{p.label}</div>
        <div style={{fontFamily: F_MACHINE, fontSize: 18, color: MIST, marginTop: 8}}>{p.src2}</div>
      </div>; })}
    {(() => { let i = 0; while (i < PANELS.length - 1 && s >= PANELS[i + 1].t - 0.7) i++;
      return <div style={{position: 'absolute', left: 112, top: 52, maxWidth: 1300, fontFamily: F_MACHINE, fontSize: 17, color: MIST}}>{onScreen(credits ?? `${PANELS[i].cr ?? ''} · dates: expert forecasts, read against this film's timeline`)}</div>; })()}
    {/* the opening: "Expert forecasts, read against this timeline" */}
    <div style={{position: 'absolute', left: 110, top: 330, opacity: title, transform: `translateY(${(1 - snap((t - ex + 0.1) / 0.5)) * 16}px)`, textShadow: '0 1px 8px #000'}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 72, color: PAPER}}>Expert forecasts</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: MIST, marginTop: 10, opacity: sub}}>read against this film's timeline</div>
    </div>
    {/* held note (not the SIMULATION tag: these dates are external forecasts) */}
    <div style={{position: 'absolute', right: 64, top: 50, textAlign: 'right', opacity: note, fontFamily: F_MACHINE}}>
      <div style={{fontSize: 20, letterSpacing: '0.18em', color: 'rgba(230,225,216,0.85)'}}>EXPERT FORECASTS</div>
    </div>
  </AbsoluteFill>;
};
