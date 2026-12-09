// TEST (9 Dec, for Geoff): the paper beat with Paul Christiano's "My views on 'doom'" (LessWrong, 27 Apr 2023) instead of the
// AI Impacts survey. The page is typeset here (the site is not reachable from this machine), so only the figures confirmed by
// secondary sources are set as text; the intro is shown as soft grey lines. Verify the exact wording before any real use.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, FPS} from '../lib/theme';

const SERIF = '"Liberation Serif", "FreeSerif", serif';
const PW = 1275, PH = 1650;
const Lines: React.FC<{n: number; y: number; last?: number}> = ({n, y, last = 0.6}) => <>
  {Array.from({length: n}, (_, i) => <div key={i} style={{position: 'absolute', left: 150, top: y + i * 46, height: 14, borderRadius: 7,
    width: (i === n - 1 ? last : 0.9 + 0.1 * Math.sin(i * 7.3)) * 975, background: '#9a9a9a', opacity: 0.35}} />)}
</>;
const Hl: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => (
  <span style={{whiteSpace: 'nowrap', backgroundImage: 'linear-gradient(rgba(240,150,60,0.62), rgba(240,150,60,0.62))', backgroundRepeat: 'no-repeat',
    backgroundSize: `${100 * easeInOut(Math.max(0, Math.min(1, t)))}% 100%`, mixBlendMode: 'multiply', padding: '0 4px'}}>{children}</span>
);

const Doom: React.FC<{hl: number}> = ({hl}) => (
  <div style={{position: 'relative', width: PW, height: PH, background: '#fbfaf7', fontFamily: SERIF, color: '#1a1a1a'}}>
    <div style={{position: 'absolute', left: 150, top: 110, fontSize: 24, letterSpacing: '0.18em', color: '#6b6b6b'}}>LESSWRONG</div>
    <div style={{position: 'absolute', left: 150, top: 190, fontSize: 76, lineHeight: 1.1}}>My views on “doom”</div>
    <div style={{position: 'absolute', left: 150, top: 300, fontSize: 28, color: '#6b6b6b'}}>by paulfchristiano · 27th Apr 2023</div>
    <Lines n={5} y={400} />
    <Lines n={3} y={660} last={0.45} />
    <div style={{position: 'absolute', left: 150, top: 840, width: 975, fontSize: 38, lineHeight: 1.45}}>
      <div style={{display: 'flex', gap: 20}}><span>•</span><span>Probability of an AI takeover: 22%</span></div>
      <div style={{display: 'flex', gap: 20, marginTop: 26}}><span>•</span><span>Probability that most humans die within 10 years of building powerful AI: 20%</span></div>
      <div style={{display: 'flex', gap: 20, marginTop: 26}}><span>•</span><span>
        <Hl t={hl * 3.2}>Probability that humanity has somehow irreversibly</Hl><br />
        <Hl t={hl * 3.2 - 1.1}>messed up our future within 10 years of building</Hl><br />
        <Hl t={hl * 3.2 - 2.2}>powerful AI: 46%</Hl>
      </span></div>
    </div>
    <Lines n={4} y={1330} />
  </div>
);

export const PaperBeatDoom: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1.0 + 0.5 * u;                                                       // push in on the 46% line
  const hl = Math.max(0, Math.min(1, (f / FPS - 0.5) / 2.3));
  const pk = 1000 / PW;                                                          // the page 1000 px wide on screen
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 62%'}}>
      <div style={{position: 'absolute', left: 470, top: -10, transform: `rotate(-2deg) scale(${pk})`, transformOrigin: '0 0',
        boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}><Doom hl={hl} /></div>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
  </AbsoluteFill>;
};
