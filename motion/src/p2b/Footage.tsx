// P2B real pictures: footage (graded in one ffmpeg pass into public/p2b) and real photos given 2.5D parallax (depth maps
// in public/p2b). Sources and licences: docs/sources_P2.md (P2B section) and assets/broll/CREDITS.txt.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Parallax} from '../parallax/Parallax';
import {F_MACHINE, FPS} from '../lib/theme';
import {Caption, Clip, Label, MIST, WHITE, smooth, u01} from './kit';
import {CoinToLimb, decel} from '../cardout/CoinLead';
import {CoinMorph} from '../cardout/CoinMorph';
import {CoinDawn3, DAWN3_FRAMES} from '../cardout/CoinDawn3';
import {Frame} from '../cardout/CoinLead';
import {getInputProps} from 'remotion';
import {J3} from '../cardout/variant';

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
  void f;   // 14 Dec labels audit: label and caption removed (the picture says it), and with them the top shade
  return <AbsoluteFill><Clip src="p2b/whitehouse.mp4" push={0} origin="50% 45%" /></AbsoluteFill>;
};
export const Commerce: React.FC = () => {
  const f = useCurrentFrame();
  // N31 (review 5): the 2.5D move tore the flat facade (the depth map has the lamp post and lanterns as near layers, so the
  // stone behind them smeared as they slid). A flat wall has no parallax to give: a plain slow push, centred on the door.
  return <AbsoluteFill><Push src="commerce" push={0.035} origin="52% 62%" />{shade}
    <Caption shade t="US Department of Commerce, Washington (photo: Tony Webster, CC BY 2.0) · its Bureau of Industry and Security runs US export controls, including on advanced AI chips" o={fadeIn(f, 2)} plate /></AbsoluteFill>;
};
export const Plant: React.FC = () => {
  const f = useCurrentFrame();
  void f;   // 14 Dec labels audit: label and caption removed, and the top shade with them
  return <AbsoluteFill><Clip src="p2b/plant.mp4" push={0} origin="70% 30%" /></AbsoluteFill>;
};
export const Pentagon: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Still src="pentagon" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}{shade}
    <Caption shade t="The Pentagon, 15 May 2023 (DoD photo, Staff Sgt. John Wright) · CDAO frontier-AI awards to four labs, July 2025" o={fadeIn(f, 2)} plate /></AbsoluteFill>;
};

// ---------- L53: the longer list (each item lights in a running list, top right) ----------
// 14 Dec labels audit: the running list (top right, on its own dark box) and the big item labels are removed: they repeated the
// narration word for word. The credit captions stay, on the top shade (no shade where there is no caption).
const Item: React.FC<{k: number; label: string; cap: string; children: React.ReactNode; labelAt?: number}> = ({cap, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children}{cap && shade}{cap && <Caption shade maxW={1150} t={cap} o={fadeIn(f, 2)} plate />}</AbsoluteFill>;
};
export const Weights: React.FC = () => <Item k={0} label="securing model weights" labelAt={4.1} cap="Frontier supercomputer hall, Oak Ridge National Laboratory (ORNL, CC BY 2.0)">
  <Hall /></Item>;

// 14 Dec note 8 (D7 B): the Frontier hall without the depth-map 2.5D (its displacement tore the rack edges): a plain slow linear
// push 1.00 -> 1.04, plus one soft light sweep drawn in code that travels down the row of cabinets toward the far end of the aisle
// (perspective-correct: it slows and shrinks as it recedes), on the glossy doors and the floor only (clipped to them; the ceiling
// stays put). No status LEDs are drawn: the photo shows none (the cabinet fronts are full-height printed door panels; a scan of the
// image for small bright saturated points finds only labels, logos and the teal cable trays), so none are invented.
// Geometry in the photo's 1024-px frame (hall.jpg is 2560x1440), measured: the row's top edge (520,180) -> (1005,360), its foot
// (520,560) -> (1005,465); the near cabinet's front 325-515; the aisle's vanishing point ~(1010, 420).
const HALL_CLIP = [[325, 190], [515, 176], [1005, 360], [1012, 470], [1024, 492], [1024, 576], [325, 576]];
const Hall: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = f / Math.max(1, durationInFrames - 1), k = 1 + 0.04 * u;
  const s = Math.min(1, Math.max(0, (f / FPS - 0.6) / 4.4)), A = 2, d = (1 - 1 / (1 + A * s)) / (1 - 1 / (1 + A));   // 0.6 s -> 5.0 s
  const x = 450 + (1000 - 450) * d, y = 380 + (418 - 380) * d, r = 160 * (1 - 0.75 * d), o = 0.46 * Math.sin(Math.PI * s);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '60% 52%'}}>
      <Img src={staticFile('p2b/hall.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      {o > 0.002 && <svg width={1920} height={1080} viewBox="0 0 1024 576" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
        <defs><clipPath id="hallClip"><polygon points={HALL_CLIP.map((p) => p.join(',')).join(' ')} /></clipPath>
          <radialGradient id="hallSweep"><stop offset="0" stopColor="#DCEBF5" stopOpacity={1} /><stop offset="0.45" stopColor="#9FC3DA" stopOpacity={0.45} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
        <g clipPath="url(#hallClip)" opacity={o}>
          <ellipse cx={x} cy={y} rx={r * 0.6} ry={r * 1.6} fill="url(#hallSweep)" />
          <ellipse cx={x + r * 0.15} cy={y + r * 0.9} rx={r * 0.7} ry={r * 0.32} fill="url(#hallSweep)" opacity={0.6} />{/* its pool on the floor */}
        </g>
      </svg>}
    </AbsoluteFill>
  </AbsoluteFill>;
};
export const Whistle: React.FC = () => <Item k={1} label="protecting whistleblowers" cap="California State Capitol, Sacramento (photo: Andre m, CC BY-SA 3.0) · California's SB 53 (2025) protects whistleblowers at frontier AI labs">
  <Still src="capitol" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}</Item>;
export const Dna: React.FC = () => <Item k={2} label="screening every order for synthetic DNA" cap="Lab work with pipette racks · US framework for nucleic-acid synthesis screening (OSTP, 2024)">
  <Clip src="p2b/lab.mp4" push={0} /></Item>;
export const Water: React.FC = () => <Item k={3} label="grids and water systems that can't be hijacked" cap="">{/* caption cut (text audit: it describes the picture) */}
  <Clip src="p2b/water.mp4" push={0} /></Item>;
export const Launch: React.FC = () => <Item k={4} label="nuclear launch decisions in human hands" cap="Missile launch control centre, Minot Air Force Base, 2012 (DoD photo) · US-China leaders' statement on human control, Nov 2024">
  <Still src="launch" push={0.06} drift={[0.03, 0.004]} /></Item>;

// ---------- L57: the work that gave people leverage: three NEW clips (no Part One reuse, audit R4-R6 / N13) ----------
// ordinary work (a road crew), work the economy needs every day (cashiers), then "as machines take over that work": an
// automatic box sealer taping cartons on a roller line. Cut on "the economy" and "machines" (cuts passed in span-relative seconds).
// Batch 4 fix: each clip now starts at its own cut (its own Sequence). Before, every clip played on the shot's clock, so the
// cashiers ran out of footage mid-beat and froze, and the third clip (a filling line) showed only its last frame.
const WORK: [string, string][] = [['work2_road.mp4', 'A road crew at work'], ['work2_checkout.mp4', 'Supermarket cashiers at the tills'], ['work3_machines_s24.mp4', 'An automatic box sealer taping cartons']];
export const Work: React.FC<{cuts: number[]}> = ({cuts}) => {
  const f = useCurrentFrame(), s = f / FPS, {durationInFrames} = useVideoConfig();
  const k = s < cuts[0] ? 0 : s < cuts[1] ? 1 : 2, at = [0, ...cuts].map((x) => Math.round(x * FPS));
  return <AbsoluteFill style={{background: '#000'}}>
    {WORK.map(([src], i) => <Sequence key={src} from={at[i]} durationInFrames={(i < 2 ? at[i + 1] : durationInFrames) - at[i]}>
      <WorkClip src={`p2b/${src}`} /></Sequence>)}
    {/* 14 Dec labels audit: the per-clip captions (they described the picture) and their shade removed */}
  </AbsoluteFill>;
};
const WorkClip: React.FC<{src: string}> = ({src}) => {
  const s = useCurrentFrame() / FPS;
  return <OffthreadVideo src={staticFile(src)} muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.012 * s})`}} />;
};

// ---------- L57: the resource curse (batch 4: real oil infrastructure footage, two clips, cut on "after") ----------
// "Some researchers call this the intelligence curse": refinery and derrick silhouettes against the sun, a flare burning;
// "after the resource curse that leaves oil-rich countries with rich rulers and poor citizens": a desert oil field, gas flares.
export const Pumpjack: React.FC<{cut: number}> = ({cut}) => {
  const f = useCurrentFrame(), s = f / FPS, c = Math.round(cut * FPS), {durationInFrames} = useVideoConfig();
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={c}><Clip src="p2b/oil_refinery_s24.mp4" push={0} origin="35% 55%" /></Sequence>
    <Sequence from={c} durationInFrames={durationInFrames - c}><Clip src="p2b/oil_field_s24.mp4" push={0} /></Sequence>
    {/* 14 Dec labels audit: both big labels and the oil-field caption removed; the refinery credit stays until the cut */}
    {s < cut && shade}
    {s < cut && <Caption shade t="An oil refinery · 'The Intelligence Curse', L. Drago and R. Laine (2025)" o={fadeIn(f, 2)} since={s} plate />}</AbsoluteFill>;
};

// ---------- L59: a guaranteed job; Alaska ----------
// batch 4: civic work on real footage, no 2.5D (the trail-crew still's parallax looked wrong): a preschool teacher at work
export const Trail: React.FC = () => {
  const f = useCurrentFrame();
  void f;   // 14 Dec labels audit: label and caption removed, and the top shade with them
  return <AbsoluteFill><Clip src="p2b/civic_care_s24.mp4" push={0} /></AbsoluteFill>;
};
export const Juneau: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Still src="juneau" push={0.07} drift={[0.03, 0.01]} />{shade}
    <Caption shade t="Juneau, Alaska (photo: Cullen328, CC BY-SA 4.0)" o={fadeIn(f, 2)} plate /></AbsoluteFill>;
};

// ---------- P2-049: the coin, in first sunrise light; it never lands; its rim becomes Part Three's limb ----------
// Match cut (12 Dec, docs/match_cuts_20261212.md; was: a 1.2 s dip to black, then a hard cut to the card). Up to the hand-and-sun
// face (COIN-TURN render 217, on "where they do") the coin turns exactly as p2b/coin_fit.mp4 did (p2b/coin.mp4 = render 163-284,
// played at 121/185); from there it decelerates and hangs 10 deg short of edge-on (render 249) while the camera lays its lit rim
// on the Part Three limb (cardout/CoinLead). The skulls no longer turn up under the end.
const COIN_M = 122, R0 = 163;                               // p2b/coin.mp4: COIN-TURN render frames 163..284
// J3 v3 (round 3, docs/match_cuts_20261212.md): the coin comes round to heads (the hand and the sun) and hangs there (render 199 -> 219 by
// 2.5 s before the cut); then cardout/CoinDawn3 dissolves it into COIN-DAWN3 and the dawn breaks on the Part Three limb. The shot's slow
// 2-5 % push eases back to 1 over the dissolve so the Blender plate's own push takes over without a jump.
const DAWN3_SRC = (f: number) => `${(getInputProps() as {dawn3Dir?: string}).dawn3Dir ?? 'p2b/coin_dawn3'}/${String(f).padStart(4, '0')}.png`;
const Coin3: React.FC<{v0: number; end: number; sunrise: React.ReactNode}> = ({v0, end, sunrise}) => {
  const f = useCurrentFrame(), {durationInFrames: n} = useVideoConfig(), s = f / FPS;
  const q = useMemo(() => decel(199 - R0, v0, (199 - R0) / v0, 219 - R0, n - DAWN3_FRAMES), [v0, n]);
  const k0 = 1.02 + 0.03 * s / end, push = k0 + (1 - k0) * smooth(u01(s, end - 2.4, end - 1.3));
  const plate = <Frame src="p2b/coin.mp4" q={q(f)} />;
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={n - DAWN3_FRAMES}><AbsoluteFill style={{transform: `scale(${k0})`}}>{plate}</AbsoluteFill></Sequence>
    <Sequence from={n - DAWN3_FRAMES} durationInFrames={DAWN3_FRAMES}>
      <AbsoluteFill style={{transform: `scale(${push})`}}><CoinDawn3 src={DAWN3_SRC} prev={plate} /></AbsoluteFill>
    </Sequence>
    {sunrise}
  </AbsoluteFill>;
};

export const Coin: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames: n} = useVideoConfig(), s = f / FPS, end = n / FPS;
  const sun = smooth(u01(s, 0, 2.6)), v0 = (COIN_M - 1) / (n - 1);
  const qEdge = useMemo(() => decel(217 - R0, v0, (217 - R0) / v0, 249 - R0, n - 1), [v0, n]);
  // 14 Dec, J3 'orb': it comes round to the hand-and-sun face and stays (render 199 -> 219), and the camera dives into the orb in the hand
  const qOrb = useMemo(() => decel(199 - R0, v0, (199 - R0) / v0, 219 - R0, n - 1), [v0, n]);
  const sunrise = <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(255,150,70,0.85) 0%, rgba(255,150,70,0.25) 45%, rgba(255,150,70,0) 70%)', mixBlendMode: 'overlay', opacity: 0.55 * sun * (J3 === 'orb' ? 1 - smooth(u01(s, end - 2.6, end - 1.9)) : J3 === 'dawn' ? 1 - smooth(u01(s, end - 2.2, end - 1.3)) : 1)}} />;
  if (J3 === 'dawn') return <Coin3 v0={v0} end={end} sunrise={sunrise} />;
  if (J3 === 'orb') return <CoinMorph src="p2b/coin.mp4" q={qOrb} part={3} mode="orb" heads="p2b" k0={(t) => 1.02 + 0.03 * t / end}>{sunrise}</CoinMorph>;
  return <CoinToLimb src="p2b/coin.mp4" q={qEdge} part={3} k0={(t) => 1.02 + 0.03 * t / end}>
    {/* first sunrise, from screen right: warms only what is lit (overlay keeps the blacks black) */}
    {sunrise}
  </CoinToLimb>;
};
