// P2B real pictures: footage (graded in one ffmpeg pass into public/p2b) and real photos given 2.5D parallax (depth maps
// in public/p2b). Sources and licences: docs/sources_P2.md (P2B section) and assets/broll/CREDITS.txt.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Parallax} from '../parallax/Parallax';
import {F_MACHINE, FPS} from '../lib/theme';
import {Caption, Clip, Label, MIST, WHITE, smooth, u01} from './kit';

const shade = <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.62) 100%)'}} />;   // G9: labels and captions now at the top
const fadeIn = (f: number, a = 6, d = 10) => smooth((f - a) / d);

// a real photo with depth: slow push and a small lateral drift (near layers slide over far ones)
const Still: React.FC<{src: string; push?: number; drift?: [number, number]}> = ({src, push = 0.06, drift = [0.03, 0.006]}) => (
  <Parallax image={`p2b/${src}.jpg`} depth={`p2b/${src}_depth.png`} aspect={16 / 9} fog={0} grade={0} push={push} drift={drift} />
);

// a real photo with no depth to give (a flat facade): a plain slow linear push, no parallax
const Push: React.FC<{src: string; push?: number; origin?: string}> = ({src, push = 0.04, origin = '50% 50%'}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), k = 1 + push * f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(`p2b/${src}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k})`, transformOrigin: origin}} />
  </AbsoluteFill>;
};

// ---------- L47: the government's levers (one government, three levers) ----------
export const WhiteHouse: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Clip src="p2b/whitehouse.mp4" push={0.04} origin="50% 45%" />{shade}
    <Label t="the same government" o={fadeIn(f, 50)} />
    <Caption shade t="The White House, Washington" o={fadeIn(f, 50)} /></AbsoluteFill>;
};
export const Commerce: React.FC = () => {
  const f = useCurrentFrame();
  // N31 (review 5): the 2.5D move tore the flat facade (the depth map has the lamp post and lanterns as near layers, so the
  // stone behind them smeared as they slid). A flat wall has no parallax to give: a plain slow push, centred on the door.
  return <AbsoluteFill><Push src="commerce" push={0.035} origin="52% 62%" />{shade}
    <Label t="export controls" o={fadeIn(f, 2)} />
    <Caption shade t="US Department of Commerce, Washington (photo: Tony Webster, CC BY 2.0) · its Bureau of Industry and Security runs US export controls, including on advanced AI chips" o={fadeIn(f, 2)} /></AbsoluteFill>;
};
export const Plant: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Clip src="p2b/plant.mp4" push={0.03} origin="70% 30%" />{shade}
    <Label t="power-plant permits" o={fadeIn(f, 2)} /><Caption shade t="A nuclear power station, time-lapse" o={fadeIn(f, 2)} /></AbsoluteFill>;
};
export const Pentagon: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Still src="pentagon" push={0.06} drift={[0.02, 0.01]} />{shade}
    <Label t="defence contracts" o={fadeIn(f, 2)} />
    <Caption shade t="The Pentagon, 15 May 2023 (DoD photo, Staff Sgt. John Wright) · CDAO frontier-AI awards to four labs, July 2025" o={fadeIn(f, 2)} /></AbsoluteFill>;
};

// ---------- L53: the longer list (each item lights in a running list, top right) ----------
const ITEMS = ['securing model weights', 'protecting whistleblowers', 'screening DNA orders', 'grids and water software', 'launch decisions in human hands'];
const List: React.FC<{k: number}> = ({k}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', right: 70, top: 190, fontFamily: F_MACHINE, fontSize: 23, lineHeight: 1.6, textAlign: 'right', padding: '12px 16px', background: 'rgba(0,0,0,0.62)'}}>
    {ITEMS.map((s, i) => <div key={s} style={{color: i === k ? WHITE : MIST, opacity: i < k ? 0.8 : i === k ? fadeIn(f, 0, 8) : 0.5}}>{i < k ? '✓ ' : i === k ? '› ' : '  '}{s}</div>)}
  </div>;
};
const Item: React.FC<{k: number; label: string; cap: string; children: React.ReactNode; labelAt?: number}> = ({k, label, cap, children, labelAt = 0}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children}{shade}<List k={k} /><Label t={label} o={fadeIn(f, labelAt * FPS + 2)} /><Caption shade maxW={1150} t={cap} o={fadeIn(f, 2)} /></AbsoluteFill>;
};
export const Weights: React.FC = () => <Item k={0} label="securing model weights" labelAt={4.1} cap="Frontier supercomputer hall, Oak Ridge National Laboratory (ORNL, CC BY 2.0)">
  <Still src="hall" push={0.08} drift={[0.035, 0.004]} /></Item>;
export const Whistle: React.FC = () => <Item k={1} label="protecting whistleblowers" cap="California State Capitol, Sacramento (photo: Andre m, CC BY-SA 3.0) · California's SB 53 (2025) protects whistleblowers at frontier AI labs">
  <Still src="capitol" push={0.06} drift={[0.03, 0.006]} /></Item>;
export const Dna: React.FC = () => <Item k={2} label="screening every order for synthetic DNA" cap="Lab work with pipette racks · US framework for nucleic-acid synthesis screening (OSTP, 2024)">
  <Clip src="p2b/lab.mp4" push={0.04} /></Item>;
export const Water: React.FC = () => <Item k={3} label="grids and water systems that can't be hijacked" cap="A water treatment plant's clarifier, from above">
  <Clip src="p2b/water.mp4" push={0.03} /></Item>;
export const Launch: React.FC = () => <Item k={4} label="nuclear launch decisions in human hands" cap="Missile launch control centre, Minot Air Force Base, 2012 (DoD photo) · US-China leaders' statement on human control, Nov 2024">
  <Still src="launch" push={0.06} drift={[0.03, 0.004]} /></Item>;

// ---------- L57: the work that gave people leverage: three NEW clips (no Part One reuse, audit R4-R6 / N13) ----------
// ordinary work (a road crew), work the economy needs every day (cashiers), then "as machines take over that work": an
// automatic filling line with no hands on it. Cut on "the economy" and "machines" (cuts passed in span-relative seconds).
const WORK: [string, string][] = [['work2_road.mp4', 'A road crew at work'], ['work2_checkout.mp4', 'Supermarket cashiers at the tills'], ['work2_bottling.mp4', 'An automatic filling line']];
export const Work: React.FC<{cuts: number[]}> = ({cuts}) => {
  const f = useCurrentFrame(), s = f / FPS;
  const k = s < cuts[0] ? 0 : s < cuts[1] ? 1 : 2, from = k === 0 ? 0 : cuts[k - 1];
  return <AbsoluteFill style={{background: '#000'}}>
    <OffthreadVideo key={k} src={staticFile(`p2b/${WORK[k][0]}`)} muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.012 * (s - from)})`}} />
    {shade}<Caption shade t={WORK[k][1]} />
  </AbsoluteFill>;
};

// ---------- L57: the resource curse ----------
export const Pumpjack: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  return <AbsoluteFill><Still src="pumpjack" push={0.07} drift={[0.04, 0.004]} />{shade}
    <Label t="the intelligence curse" o={smooth(u01(s, 1.8, 2.3)) * (1 - smooth(u01(s, 3.1, 3.5)))} />
    <Label t="after the resource curse" o={smooth(u01(s, 3.3, 3.8))} />
    <Caption shade t="Oil pumpjack near Lyleton, Manitoba · 'Lyleton pumpjacks', Words in the Wind, Wikimedia Commons, CC BY-SA 4.0 (cropped) · 'The Intelligence Curse', L. Drago and R. Laine (2025)" o={fadeIn(f, 2)} /></AbsoluteFill>;
};

// ---------- L59: a guaranteed job; Alaska ----------
export const Trail: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Still src="trail" push={0.06} drift={[0.03, 0.006]} />{shade}
    <Caption shade t="A National Park Service trail crew, Santa Monica Mountains (public domain)" o={fadeIn(f, 2)} /></AbsoluteFill>;
};
export const Juneau: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Still src="juneau" push={0.07} drift={[0.03, 0.01]} />{shade}
    <Label t="Alaska" o={fadeIn(f, 3.2 * FPS)} /><Caption shade t="Juneau, Alaska (photo: Cullen328, CC BY-SA 4.0)" o={fadeIn(f, 2)} /></AbsoluteFill>;
};

// ---------- P2-049: the coin, in first sunrise light; it never lands; dip to black ----------
export const Coin: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, end = durationInFrames / FPS;
  const dip = 1 - smooth(u01(s, end - 1.3, end - 0.1)), sun = smooth(u01(s, 0, 2.6));
  return <AbsoluteFill style={{background: '#000', opacity: dip}}>
    <AbsoluteFill style={{transform: `scale(${1.02 + 0.03 * s / end})`}}>
      <OffthreadVideo src={staticFile('p2b/coin.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
    {/* first sunrise, from screen right: warms only what is lit (overlay keeps the blacks black) */}
    <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(255,150,70,0.85) 0%, rgba(255,150,70,0.25) 45%, rgba(255,150,70,0) 70%)', mixBlendMode: 'overlay', opacity: 0.55 * sun}} />
  </AbsoluteFill>;
};
