// CARD-OUT-TEST: four ways out of a Part card (Geoff, 10 Dec: "we fade into it nicely ... find some way to fade out of it
// without that hard cut"). Each option replays the Part Two card's exit into P2A's first shot (P2-002, the campus),
// Part Two time 2.0 -> 8.5 s, so the VO (L37 "...The Takeoff and the Pact." + L39 "It's twenty twenty-seven, ...") lands
// where it does in the film. The voice is muxed afterwards (render_queue/jobs/49_CARD-OUT-TEST.sh). See docs/card_out_options.md.
//   1 Cool-down   the entry run backwards: type out, the heat recedes into the limb, true-colour Earth, slow dissolve
//   2 Breath      card and Earth exhale to true black on the breath, 6 frames of black, the shot opens on "It's"
//   3 Isotherms   the card dissolves into the first shot seen in the same heat palette; the shot cools to true colour,
//                 one isotherm at a time, brightest first
//   4 Descent     the camera keeps moving: through the type, down toward the limb as the heat cools; the dawn limb becomes
//                 the campus's hazy horizon (match on the line), the push carries on in the shot
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Earth} from '../earth/Earth';
import {HeatFrames} from '../type/HeatFrames';
import {F_MACHINE, FPS, easeInOut} from '../lib/theme';
import {SPACE, lut} from '../lib/thermal';

export const T0 = 2.0, T1 = 8.5;                                // the Part Two span each option replays
const SEG = Math.round((T1 - T0) * FPS);                        // 156 frames = 6.5 s
export const CARD_OUT_FRAMES = SEG * 4;
const SUN_BEHIND = -104;                                        // the sun just under the limb ahead (as the opening's title Earth)
const PACT_END = 3.96, ITS = 6.426;                              // L37 "Pact." ends; L39 "It's" (Part Two time)

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const out = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1)});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// the P2 card's Earth (p2a/Card.tsx), its drift written against Part time so it can run past the old cut
type Cam = {alt?: number; pitch?: number; heading?: number; shiftX?: number; shiftY?: number; lon?: number; lat?: number; heat?: number; heatR?: number; dawn?: number; sunLon?: number; lights?: number};
const CardEarth: React.FC<{t: number} & Cam> = ({t, alt = 0.62, pitch = 52, heading = 78, shiftX = 330, shiftY = 30, lon = 0, lat = 28, heat = 1, heatR = 1.45, dawn = 0, sunLon = -38, lights = 1}) =>
  <Earth lat={lat} lon={112 + 2.2 * t / 6.3 + lon} alt={alt} pitch={pitch} heading={heading} decl={0} sunLon={sunLon} dLon={0} dSun={0} grade={0}
    dawn={dawn} lights={lights} heat={heat} heatR={heatR} shiftX={shiftX} shiftY={shiftY} />;

// the card's type + Gap Ruler on Part time (HeatFrames counts from its own frame 0 = Part time 0)
const CardType: React.FC<{o: number; scale?: number}> = ({o, scale = 1}) => <AbsoluteFill style={{opacity: o, transform: `scale(${scale})`, transformOrigin: '30% 40%'}}>
  <Sequence from={-Math.round(T0 * FPS)}><HeatFrames variant="part" part={2} mode="thermal" overlay /></Sequence>
</AbsoluteFill>;

// P2-002: the approved campus clip, its slow push (5% over the shot) running from the moment it appears
const Campus: React.FC<{t: number; tIn: number; push0?: number; filter?: string}> = ({t, tIn, push0 = 1, filter}) => {
  const k = push0 + 0.05 * Math.max(0, t - tIn) / 4.3;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 60%', filter}}>
      <Sequence from={Math.round((tIn - T0) * FPS)}><OffthreadVideo src={staticFile('sectionA/a14_campus.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
    </AbsoluteFill>
  </AbsoluteFill>;
};

const Label: React.FC<{n: number; t: string}> = ({n, t}) => <div style={{position: 'absolute', right: 52, top: 40, padding: '6px 12px', background: 'rgba(0,0,0,0.55)', fontFamily: F_MACHINE, fontSize: 28,
  color: '#AFB7C2', letterSpacing: '0.02em', textAlign: 'right'}}>Option {n} · {t}</div>;

const usePt = () => T0 + useCurrentFrame() / FPS;               // Part Two time inside an option

// ---------------------------------------------------------------- 1 Cool-down (the entry, reversed)
const Opt1: React.FC = () => {
  const t = usePt();
  const typeO = 1 - io(t, 4.15, 4.95);
  const heatR = 1.45 * (1 - io(t, 4.3, 5.9));                    // the bloom ran 2.6 s outward; it recedes into the limb
  const shot = io(t, 5.7, 6.7);
  const sunK = io(t, 3.9, 4.8);                                  // under full heat: the sun moves to just behind the limb
  return <AbsoluteFill style={{background: '#000'}}>
    {shot < 1 && <CardEarth t={t} heatR={heatR} sunLon={lerp(-38, SUN_BEHIND, sunK)} dawn={1.4 * sunK} />}
    {typeO > 0 && <CardType o={typeO} />}
    <AbsoluteFill style={{opacity: shot}}><Campus t={t} tIn={5.7} /></AbsoluteFill>
    <Label n={1} t="cool-down" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 2 Breath (to true black and back, inside the pause)
const Opt2: React.FC = () => {
  const t = usePt();
  const typeO = 1 - io(t, 4.15, 4.95);
  const earthO = 1 - io(t, 4.35, 5.55);
  const shot = out(t, 5.8, 6.65);                               // opens quickly, settles: lands just after "It's"
  return <AbsoluteFill style={{background: '#000'}}>
    {earthO > 0 && <AbsoluteFill style={{opacity: earthO}}><CardEarth t={t} /></AbsoluteFill>}
    {typeO > 0 && <CardType o={typeO} />}
    {t >= 5.8 && <AbsoluteFill style={{opacity: shot}}><Campus t={t} tIn={5.8} /></AbsoluteFill>}
    <Label n={2} t="breath" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 3 Isotherms (the shot arrives in heat, then cools)
// One SVG filter on the clip: luminance -> the Part cards' SPACE ramp (the heat-vision look), and the true picture laid back
// over it wherever luminance is above a falling threshold (a soft step, so each isotherm is a gradient, not a line).
const ISO_N = 33;
const IsoFilter: React.FC<{id: string; thr: number}> = ({id, thr}) => {
  const tables = useMemo(() => {
    const L = lut(SPACE), r: string[] = [], g: string[] = [], b: string[] = [];
    for (let i = 0; i < ISO_N; i++) { const j = Math.round(i / (ISO_N - 1) * 1023) * 3; r.push((L[j] / 255).toFixed(4)); g.push((L[j + 1] / 255).toFixed(4)); b.push((L[j + 2] / 255).toFixed(4)); }
    return {r: r.join(' '), g: g.join(' '), b: b.join(' ')};
  }, []);
  const k = 7;                                                   // softness of each isotherm front
  return <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values=".299 .587 .114 0 0  .299 .587 .114 0 0  .299 .587 .114 0 0  0 0 0 1 0" result="L" />
      <feComponentTransfer in="L" result="TH">
        <feFuncR type="table" tableValues={tables.r} /><feFuncG type="table" tableValues={tables.g} /><feFuncB type="table" tableValues={tables.b} />
      </feComponentTransfer>
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .299 .587 .114 0 0" result="A" />
      <feComponentTransfer in="A" result="M"><feFuncA type="linear" slope={k} intercept={0.5 - k * thr} /></feComponentTransfer>
      <feComposite in="SourceGraphic" in2="M" operator="in" result="TC" />
      <feMerge><feMergeNode in="TH" /><feMergeNode in="TC" /></feMerge>
    </filter>
  </svg>;
};
const Opt3: React.FC = () => {
  const t = usePt();
  const typeO = 1 - io(t, 4.15, 4.95);
  const cardO = 1 - io(t, 4.5, 5.5);                             // the heat Earth dissolves into the heat campus
  const thr = lerp(1.08, -0.08, io(t, 5.35, 6.95));             // brightest first (sky, roofs), the shadows last
  return <AbsoluteFill style={{background: '#000'}}>
    {t >= 4.5 && <Campus t={t} tIn={4.5} filter={thr > -0.08 ? 'url(#iso3)' : undefined} />}
    <IsoFilter id="iso3" thr={thr} />
    {cardO > 0 && <AbsoluteFill style={{opacity: cardO}}><CardEarth t={t} /></AbsoluteFill>}
    {typeO > 0 && <CardType o={typeO} />}
    <Label n={3} t="isotherms" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 4 Descent (push through the card; the limb becomes the horizon)
const Opt4: React.FC = () => {
  const t = usePt();
  const m = io(t, 3.9, 6.5);                                     // the move: starts as "Pact." ends; down (alt 0.62 -> 0.15) and tilting toward the ground until the limb sits on the campus's horizon
  const typeO = 1 - io(t, 4.0, 4.9), typeS = 1 + 0.12 * io(t, 3.9, 5.2);
  const heat = 1 - io(t, 4.5, 5.9);                              // the heat cools on the way down
  const shot = io(t, 5.75, 6.55);
  const sunK = io(t, 3.9, 4.8);                                  // as option 1: first light behind the limb, under the heat
  return <AbsoluteFill style={{background: '#000'}}>
    {shot < 1 && <CardEarth t={t} alt={Math.exp(lerp(Math.log(0.62), Math.log(0.15), m))} pitch={lerp(52, 37.5, m)} lights={1 - 0.9 * m}
      shiftX={lerp(330, 0, m)} shiftY={lerp(30, 0, m)} lon={3 * m} heat={heat} sunLon={lerp(-38, SUN_BEHIND, sunK)} dawn={1.4 * sunK} />}
    {typeO > 0 && <CardType o={typeO} scale={typeS} />}
    <AbsoluteFill style={{opacity: shot}}><Campus t={t} tIn={5.75} push0={1.03} /></AbsoluteFill>
    <Label n={4} t="descent" />
  </AbsoluteFill>;
};

const OPTS = [Opt1, Opt2, Opt3, Opt4];
export const CardOutTest: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {OPTS.map((O, i) => <Sequence key={i} from={i * SEG} durationInFrames={SEG} name={`Option ${i + 1}`}><O /></Sequence>)}
</AbsoluteFill>;
