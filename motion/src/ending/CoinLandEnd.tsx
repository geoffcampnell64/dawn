// THE END (Geoff, 14 Dec): the film's last image. COIN-LAND (tools/coin/coin_land.py v2: the one coin model, a new move) lands,
// bounces, rises onto its edge and spins with a lean that keeps changing side; Haldane's line comes up beside it and is read over the
// spin; at CUT (12.4 s, the render's CUT_S) everything cuts to black before the coin decides which way to fall. 2 s of black, end.
// Order in the film (tools/edit/assemble_film_v3.sh): ... P7 -> COIN-END (this) -> end. It replaces the HALDANE card section and the
// assembly's 2.5 s fade-out.
//   0.0  the coin drops into frame (the coin that fell out of P7-028's frame), 1.0 first strike, 1.42 a smaller hop, 1.66 up and spinning
//   5.4 -> 6.4  the quote fades in (left column, the coin kept clear on the right third); 6.6 -> 7.4 the citation
//   12.4  hard cut to black (the quote is on screen 7.0 s, fully legible ~6 s: 17 words); 12.4 -> 14.4 black
// Layout: the plate slides 330 px right so the coin spins in the right third (x ~1330); its left 520 px fade to black (the floor's
// light falls away under the type). Grade: P7-028's dawn, a warm overlay from screen right (light from the future), true blacks.
// Sound (mixed in the render job): sfx/coin_ping_v1.mp3 at 1.00 s (0 dB) and 1.42 s (-8 dB); then silence to the cut.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F_ARCHIVE, F_MACHINE, F_NARRATOR, FPS, ease} from '../lib/theme';
import '@fontsource-variable/newsreader/opsz.css';

export const CUT = 12.4, BLACK = 2.0;
export const COIN_END_FRAMES = Math.round((CUT + BLACK) * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], {...clamp, easing: ease});
const Q_IN = 5.4, CITE_IN = 6.6, SHIFT = 330;

/** src 'video': public/p7/coin_land.mp4 (the 1080p render, encoded); 'test': the low-res test frames (every 4th, held) */
export const CoinLandEnd: React.FC<{src?: 'video' | 'test'; qv?: QV}> = ({src = 'video', qv = 'widelit'}) => {
  const f = useCurrentFrame(), s = f / FPS;
  if (s >= CUT) return <AbsoluteFill style={{background: '#000'}} />;
  const push = 1 + 0.035 * s / CUT;                                                  // a slow push toward the coin
  const plate = src === 'video'
    ? <OffthreadVideo src={staticFile('p7/coin_land.mp4')} muted style={{width: '100%', height: '100%'}} />
    : <Img src={staticFile(`coin_land_test/${String(1 + 4 * Math.floor(f / 4)).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%'}} />;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${SHIFT}px) scale(${push})`, transformOrigin: '52% 52%',
      WebkitMaskImage: 'linear-gradient(90deg, transparent 0px, black 520px)', maskImage: 'linear-gradient(90deg, transparent 0px, black 520px)'}}>
      {plate}
    </AbsoluteFill>
    {/* P7-028's dawn: warm light from screen right, only on what is lit */}
    <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(255,150,70,0.8) 0%, rgba(255,150,70,0.2) 50%, rgba(255,150,70,0) 75%)', mixBlendMode: 'overlay', opacity: 0.5}} />
    {/* Haldane, read over the spin (14 Dec: typography options, prop qv; 'v0' = the first version) */}
    <Quote qv={qv} s={s} />
  </AbsoluteFill>;
};

// ---------------- the quote: typography options (Geoff 14 Dec: "more readable ... cool typography options") ----------------
export type QV = 'v0' | 'editorial' | 'wide' | 'readalong' | 'stacked' | 'dawnlit' | 'widelit';
const WORDS = 'I have no doubt that in reality the future will be vastly more surprising than anything I can imagine.'.split(' ');
const PAPER = '#F3EEE6', GOLD = '#E9B872';
const Cite: React.FC<{s: number; top: number; left?: number; size?: number}> = ({s, top, left = 140, size = 28}) =>
  <div style={{position: 'absolute', left, top, fontFamily: F_MACHINE, fontSize: size, color: C.steel_light, letterSpacing: '0.06em',
    opacity: fade(s, CITE_IN, CITE_IN + 0.8)}}>J. B. S. HALDANE · <span style={{letterSpacing: '0.02em'}}>Possible Worlds</span> · 1927</div>;
const Quote: React.FC<{qv: QV; s: number}> = ({qv, s}) => {
  const o = fade(s, Q_IN, Q_IN + 1.0), shadow = '0 0 22px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)';
  if (qv === 'v0') return <>
    <div style={{position: 'absolute', left: 150, top: 330, width: 780, fontFamily: F_ARCHIVE, fontStyle: 'italic', fontWeight: 300, fontSize: 60,
      lineHeight: 1.3, color: C.paper, opacity: o, letterSpacing: '-0.005em', fontVariationSettings: '"opsz" 72', textShadow: '0 0 18px rgba(0,0,0,0.9)'}}>
      <span style={{marginLeft: '-0.42em', opacity: 0.6}}>“</span>{WORDS.join(' ')}<span style={{opacity: 0.6}}>”</span></div>
    <div style={{position: 'absolute', left: 150, top: 740, fontFamily: F_MACHINE, fontSize: 28, color: C.steel_light, letterSpacing: '0.02em',
      opacity: fade(s, CITE_IN, CITE_IN + 0.8)}}>J. B. S. Haldane · Possible Worlds · 1927</div></>;
  if (qv === 'editorial') return <>   {/* roman, large, a hanging gold quote mark; the turn of the sentence in italic */}
    <div style={{position: 'absolute', left: 140, top: 250, fontFamily: F_ARCHIVE, fontSize: 220, lineHeight: 1, color: GOLD, opacity: o * 0.85,
      fontVariationSettings: '"opsz" 72', transform: 'translateX(-0.5em)'}}>“</div>
    <div style={{position: 'absolute', left: 140, top: 330, width: 860, fontFamily: F_ARCHIVE, fontWeight: 400, fontSize: 74, lineHeight: 1.14,
      color: PAPER, opacity: o, letterSpacing: '-0.012em', fontVariationSettings: '"opsz" 72', textShadow: shadow}}>
      I have no doubt that in reality the future will be <em style={{fontStyle: 'italic', color: '#FFF'}}>vastly more surprising</em> than anything I can imagine.</div>
    <Cite s={s} top={760} /></>;
  if (qv === 'wide') return <>   {/* the narrator's wide grotesk, light, the Part cards' voice */}
    <div style={{position: 'absolute', left: 140, top: 300, width: 900, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 66,
      lineHeight: 1.16, color: PAPER, opacity: o, letterSpacing: '-0.01em', textShadow: shadow}}>
      I have no doubt that in reality the future will be <span style={{fontWeight: 600}}>vastly more surprising</span> than anything I can imagine.</div>
    <Cite s={s} top={760} /></>;
  if (qv === 'readalong') {   /* every word there at 22 %, brightening one by one at an easy reading pace (2.6 words a second) */
    const t0 = Q_IN + 0.6, pace = 1 / 2.6;
    return <>
      <div style={{position: 'absolute', left: 140, top: 320, width: 860, fontFamily: F_ARCHIVE, fontWeight: 400, fontSize: 72, lineHeight: 1.16,
        color: PAPER, letterSpacing: '-0.01em', fontVariationSettings: '"opsz" 72', textShadow: shadow, opacity: o}}>
        {WORDS.map((w, i) => <span key={i} style={{opacity: 0.22 + 0.78 * fade(s, t0 + i * pace, t0 + i * pace + 0.35)}}>{w} </span>)}</div>
      <Cite s={s} top={760} /></>;
  }
  if (qv === 'stacked') {   /* broken by meaning; the turn set large */
    const L = (t: string, size: number, top: number, d: number, extra: React.CSSProperties = {}) =>
      <div style={{position: 'absolute', left: 140, top, fontFamily: F_ARCHIVE, fontSize: size, lineHeight: 1, color: PAPER, letterSpacing: '-0.01em',
        fontVariationSettings: '"opsz" 72', textShadow: shadow, opacity: fade(s, Q_IN + d, Q_IN + d + 0.8), ...extra}}>{t}</div>;
    return <>
      {L('I have no doubt that in reality', 52, 250, 0)}
      {L('the future will be', 52, 322, 0.5)}
      {L('vastly more', 112, 392, 1.0, {fontStyle: 'italic', color: '#FFF'})}
      {L('surprising', 112, 510, 1.0, {fontStyle: 'italic', color: GOLD})}
      {L('than anything I can imagine.', 52, 650, 1.6)}
      <Cite s={s} top={760} /></>;
  }
  if (qv === 'widelit') {   /* Geoff's pick (14 Dec): 2 + 5. The narrator's wide grotesk, light, "vastly more surprising" in bold, and the type catches
     the coin's warm dawn light: a slow sweep from the right as it arrives, settling to warm paper with a gold edge on the right. Column 780 px
     so the spinning coin never crosses it. */
    const sweep = interpolate(s, [Q_IN, Q_IN + 2.4], [140, -20], clamp);
    const lit: React.CSSProperties = {backgroundImage: `linear-gradient(100deg, ${PAPER} 0%, ${PAPER} ${sweep - 25}%, #FFE2B3 ${sweep}%, ${GOLD} ${sweep + 14}%, #FFE6C2 100%)`,
      WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
    return <>
      <div style={{position: 'absolute', left: 110, top: 290, width: 720, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 58,
        lineHeight: 1.17, letterSpacing: '-0.01em', opacity: o, filter: 'drop-shadow(0 0 14px rgba(0,0,0,0.95))', ...lit}}>
        I have no doubt that in reality the future will be <span style={{fontWeight: 600}}>vastly more surprising</span> than anything I can imagine.</div>
      <Cite s={s} top={740} left={110} /></>;
  }
  /* dawnlit: the type catches the same warm light as the coin, a slow sweep from the right as it arrives */
  const sweep = interpolate(s, [Q_IN, Q_IN + 2.2], [130, -30], clamp);
  return <>
    <div style={{position: 'absolute', left: 140, top: 320, width: 880, fontFamily: F_ARCHIVE, fontWeight: 400, fontSize: 74, lineHeight: 1.14,
      letterSpacing: '-0.012em', fontVariationSettings: '"opsz" 72', opacity: o,
      backgroundImage: `linear-gradient(100deg, ${PAPER} 0%, ${PAPER} ${sweep - 25}%, #FFE2B3 ${sweep}%, ${GOLD} ${sweep + 12}%, #FFE9C9 100%)`,
      WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 14px rgba(0,0,0,0.95))'}}>
      I have no doubt that in reality the future will be vastly more surprising than anything I can imagine.</div>
    <Cite s={s} top={760} /></>;
};
