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
import {CoinSpin3, SPIN3_FRAMES, SPIN3_DIS} from '../cardout/CoinSpin3';
import {Frame} from '../cardout/CoinLead';
import {getInputProps} from 'remotion';
import {J3} from '../cardout/variant';

// v8 credits (option B, 15 Dec): the top `shade` gradient, which existed only for these captions, is gone with their grey boxes.
// Photo credits left the screen for the description; agency credits (DoD) sit bottom-left (Caption `credit`); sources stay in place.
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
  void f;   // v8 credits (audit E2): the photo credit and its context line removed; Tony Webster (CC BY 2.0) is in the description
  return <AbsoluteFill><Push src="commerce" push={0.035} origin="52% 62%" /></AbsoluteFill>;
};
export const Plant: React.FC = () => {
  const f = useCurrentFrame();
  void f;   // 14 Dec labels audit: label and caption removed, and the top shade with them
  return <AbsoluteFill><Clip src="p2b/plant.mp4" push={0} origin="70% 30%" /></AbsoluteFill>;
};
export const Pentagon: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Still src="pentagon" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}
    {/* v8 credits (audit E3): trimmed, bottom-left; the full DoD credit is in the description */}
    <Caption credit t="DoD photo · CDAO awards, July 2025" o={fadeIn(f, 2)} /></AbsoluteFill>;
};

// ---------- L53: the longer list (each item lights in a running list, top right) ----------
// 14 Dec labels audit: the running list (top right, on its own dark box) and the big item labels are removed: they repeated the
// narration word for word. v8 credits: a source `cap` stays in place (no box, no shade); `credit` sends it bottom-left.
const Item: React.FC<{k: number; label: string; cap: string; credit?: boolean; children: React.ReactNode; labelAt?: number}> = ({cap, credit, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children}{cap && <Caption credit={credit} maxW={1150} t={cap} o={fadeIn(f, 2)} plate />}</AbsoluteFill>;
};
// v8 credits (audit E11): the ORNL photo credit removed (in the description)
export const Weights: React.FC = () => <Item k={0} label="securing model weights" labelAt={4.1} cap="">
  <Hall /></Item>;

// 14 Dec note 8 (D7, then Geoff 15 Dec: "remove the light shine"): the Frontier hall without the depth-map 2.5D (its displacement
// tore the rack edges): a plain slow linear push 1.00 -> 1.04 and nothing else (no sweep, no invented status lights).
const Hall: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), k = 1 + 0.04 * f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '60% 52%'}}>
      <Img src={staticFile('p2b/hall.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};
export const Whistle: React.FC = () => <Item k={1} label="protecting whistleblowers" cap="California SB 53 (2025)">{/* v8 credits (audit E12): photo credit to the description */}
  <Still src="capitol" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}</Item>;
export const Dna: React.FC = () => <Item k={2} label="screening every order for synthetic DNA" cap="OSTP nucleic-acid synthesis screening framework (2024)">{/* v8 credits (audit E13) */}
  <Clip src="p2b/lab.mp4" push={0} /></Item>;
export const Water: React.FC = () => <Item k={3} label="grids and water systems that can't be hijacked" cap="">{/* caption cut (text audit: it describes the picture) */}
  <Clip src="p2b/water.mp4" push={0} /></Item>;
export const Launch: React.FC = () => <Item k={4} label="nuclear launch decisions in human hands" credit cap="DoD photo · US–China leaders' statement, Nov 2024">{/* v8 credits (audit E14): trimmed, bottom-left */}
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
    {/* v8 credits (audit E17): the clip descriptor dropped; the paper stays */}
    {s < cut && <Caption t="'The Intelligence Curse', Drago and Laine (2025)" o={fadeIn(f, 2)} since={s} plate />}</AbsoluteFill>;
};

// ---------- L59: a guaranteed job; Alaska ----------
// v8 (Geoff 15 Dec, second pass): the original preschool clip (Pixabay 185023, as in v7) under "Anyone who wants a job is guaranteed one,",
// then a hard cut just before "because" to a real NPS trail crew at work on the Grand Canyon's North Rim (Grand Canyon Conservancy /
// L. Cisneros, public domain): a plain, very slow push, no 2.5D (the earlier trail-crew parallax looked wrong). `cut` = seconds from
// the shot's start (shots.tsx). Credits in the description.
export const Trail: React.FC<{cut: number}> = ({cut}) => {
  const {durationInFrames} = useVideoConfig(), c = Math.round(cut * FPS);
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={c}><Clip src="p2b/civic_care_s24.mp4" push={0} /></Sequence>
    <Sequence from={c} durationInFrames={durationInFrames - c}><Push src="trail_crew_gcc" push={0.03} origin="45% 50%" /></Sequence>
  </AbsoluteFill>;
};
export const Juneau: React.FC = () => {
  const f = useCurrentFrame();
  void f;   // v8 credits (audit E18): the photo credit removed; Cullen328 (CC BY-SA 4.0) is in the description
  return <AbsoluteFill><Still src="juneau" push={0.07} drift={[0.03, 0.01]} /></AbsoluteFill>;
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

// J3 v4 'spin' (14 Dec notes, item 12; cardout/CoinSpin3): no hang. p2b/coin.mp4 plays at its own pace (no deceleration) until the
// Blender plate (tools/coin/coin_spin3.py, the last SPIN3_FRAMES of the shot) takes over mid-turn; the coin keeps its momentum, comes
// face-on spinning, flies at the lens and its whole disc lands on the Part Three planet.
const SPIN3_SRC = (f: number) => `${(getInputProps() as {spin3Dir?: string}).spin3Dir ?? 'p2b/coin_spin3'}/${String(f).padStart(4, '0')}.png`;
const Spin3: React.FC<{v0: number; end: number; sunrise: React.ReactNode}> = ({v0, end, sunrise}) => {
  const f = useCurrentFrame(), {durationInFrames: n} = useVideoConfig(), FA = n - SPIN3_FRAMES;
  const k0 = (g: number) => 1.02 + 0.03 * (g / FPS) / end;
  const clip = (g: number) => <Frame src="p2b/coin.mp4" q={Math.min(COIN_M - 1, v0 * g)} />;
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={FA}><AbsoluteFill style={{transform: `scale(${k0(f)})`}}>{clip(f)}</AbsoluteFill></Sequence>
    <Sequence from={FA} durationInFrames={SPIN3_FRAMES}>
      <CoinSpin3 src={SPIN3_SRC} prev={f - FA < SPIN3_DIS + 1 ? clip(f) : null} k0={(g) => k0(g + FA)} />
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
  const sunrise = <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(255,150,70,0.85) 0%, rgba(255,150,70,0.25) 45%, rgba(255,150,70,0) 70%)', mixBlendMode: 'overlay', opacity: 0.55 * sun * (J3 === 'orb' ? 1 - smooth(u01(s, end - 2.6, end - 1.9)) : J3 === 'dawn' || J3 === 'spin' ? 1 - smooth(u01(s, end - 2.2, end - 1.3)) : 1)}} />;
  if (J3 === 'spin') return <Spin3 v0={v0} end={end} sunrise={sunrise} />;
  if (J3 === 'dawn') return <Coin3 v0={v0} end={end} sunrise={sunrise} />;
  if (J3 === 'orb') return <CoinMorph src="p2b/coin.mp4" q={qOrb} part={3} mode="orb" heads="p2b" k0={(t) => 1.02 + 0.03 * t / end}>{sunrise}</CoinMorph>;
  return <CoinToLimb src="p2b/coin.mp4" q={qEdge} part={3} k0={(t) => 1.02 + 0.03 * t / end}>
    {/* first sunrise, from screen right: warms only what is lit (overlay keeps the blacks black) */}
    {sunrise}
  </CoinToLimb>;
};
