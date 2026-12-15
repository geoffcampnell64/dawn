// The full opening, with the voice (re-cut 9 Dec per Geoff):
// Wells over the dawn limb -> (same shot) the night side as L1 begins -> Mission Control (thinking) -> the port control room
// -> palletising (physical) -> the researchers' survey (paper beat) -> the coin enters on "around" -> the burst starts on
// "well" (v15: on L2's "in time") and runs through the 2 s of no speech -> the Earth takes over and the title appears as L15 is spoken -> Part One.
// Cut points are seconds into L01.mp3 from its word timings (vo/P1/words.json):
//   "more" 1.80 · "than every person" 4.0 · "A decade" 5.90 · "Several" 11.42 · "around" 15.10 · "flip." ends 17.04 (v15; L2's own clock: vo/P1/coldopen/L02.words.json)
// Coin: P1-004 (Blender) rendered; P1-004a (the hang) is its last test still until rendered.
// v10 (Geoff, review 3): the Wells shot rebuilt so both moves are plain to see (type/WellsEarth: one camera move from frame 0,
// ease-in to a constant rate; the key line bolds on a variable weight, a light sweep, then the rest dissolves word by word).
// v13 (11 Dec, batch 3): the Part One card gets the agreed exit (cardout/CardExit: cool-down + micro-descent), built on this card's own
// layers: after the card line ("...the two crossovers." ends E) the type fades, the heat recedes into the limb (TitleMove exitE/exitN),
// the card pushes 4% toward the limb and dissolves into Section A's first shot (the teacher, sectionA/a01v2_teacher.mp4), whose first
// second plays under the dissolve in OPENING's last 24 frames; SECTION-A picks the clip up 1.0 s in (timeline.json v07), so the two
// renders join on a continuous shot. The card holds 0.7 s longer (END +0.7 s) to give the exit its breath; the subtitle line under the
// title comes from type/HeatFrames (CardSub).
// v09 (Geoff, 10 Dec): the Wells line bolds then brightens; the Earth eases into a constant slow spin; the survey's yellow
// highlighter as in Section A; the coin holds 3 frames longer into the burst (taken from the next holds, so the VO is unmoved).
// v15 (14 Dec, new cold open, Geoff): L1 now stops on "coin flip." (L01.mp3 cut in the silence after it, short fade; "This film is
// about..." is gone) and the new L2 (open/L02.mp3 = vo/P1/coldopen/L02.mp3) starts 0.55 s after "flip.", split in the silence after
// "lives?" with 0.5 s more pause. The coin hangs through L2's question (open/coin_cont.mp4 re-timed by coin_remap.py, 256 frames) and the
// burst starts on L2's "in time", so "and it lands well." rides the flashes. The title holds 1.0 s less (L17_AT = L15_AT + 4.6).
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {exitCurves} from '../cardout/CardExit';
import {FPS} from '../lib/theme';
import {WellsEarth} from '../type/WellsEarth';
import {HeatFrames} from '../type/HeatFrames';
import {PaperBeat} from './PaperBeat';
import {Burst, TitleMove, BURST_FRAMES, HOLDS} from './OpenBurst';

const sec = (s: number) => Math.round(s * FPS);
export const L1 = 8.5;                                         // the narration starts under the Wells line (it steps on it ~2 s)
// v18 (15 Dec, Geoff, option A): L1's first sentence is now "By late twenty twenty-eight, ..." (new take spliced onto the old line,
// vo/P1/coldopen/takes/L01s1_late2028_a.mp3); it runs 0.50 s longer, so L1 starts 0.50 s earlier and every later cut keeps its film time.
const CUT = {think: 2.00, port: 4.38, phys: 8.21, paper: 11.92, coin: 15.60, flip: 17.54};   // L01's clock (v18 file); "flip." ends at 17.54
const L01_OUT = 17.92;                                         // L01 stops here: "flip." has decayed by 17.29 (then digital silence to
                                                               // "This" at 17.80); a 3-frame fade from 17.29, all inside the silence
// L2 (L02.mp3's clock): starts `lead` s after "flip."; split at `split` s, in the silence between "lives?" (ends 4.08; audible to 3.86)
// and "This" (4.40; audible from 4.38), with `gap` s of extra pause; the burst starts on "in" of "in time" (`inTime`, before the gap)
export const L2V = {lead: 0.75, split: 4.2, gap: 0.5, inTime: 7.04};   // 14 Dec: take D1a ("…lands in our favour."): silence 3.85-4.25, "in" 7.04
export const L02_AT = L1 + CUT.flip + L2V.lead;
export const BURST_AT = L02_AT + L2V.gap + L2V.inTime, TITLE_AT = BURST_AT + BURST_FRAMES / FPS;
export const L15_AT = TITLE_AT + 0.5;                          // the title is spoken 0.5 s into the Earth (after ~3.2 s of no speech)
export const L17_AT = L15_AT + 5.1, END = L17_AT + 2.6 + 1.7;     // the title holds ~2.5 s after it is spoken (v15: 1.0 s less; 14 Dec Geoff: +0.5 s back); the card ~2.1 s after L17 (its exit)
const XF = 1.2;                                                // title -> Part One: the heat bloom starts this long before L17
export const OPENING_FRAMES = sec(END);
// the card's exit (CardExit timing, opening clock): E = the end of L17's speech ("crossovers." 2.18 s in); Section A's first clip starts
// under the card 24 frames before the cut (= its 1.0 s in-point in SECTION-A), and the dissolve ends exactly on the cut (N + 0.27 = END)
export const CARD_E = L17_AT + 2.18, A_IN = (OPENING_FRAMES - 24) / FPS, CARD_N = A_IN + 0.73;
const CardLayer: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useCurrentFrame() / FPS, {k, o} = exitCurves(t, CARD_E, CARD_N);
  return <AbsoluteFill style={{zIndex: 2, opacity: o}}><AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '60% 80%'}}>{children}</AbsoluteFill></AbsoluteFill>;
};
const CardType: React.FC = () => {                               // the type fades first (its own clock starts at L17_AT - 0.3)
  const t = useCurrentFrame() / FPS + L17_AT - 0.3;
  return <AbsoluteFill style={{opacity: exitCurves(t, CARD_E, CARD_N).typeO}}><HeatFrames variant="part" part={1} mode="thermal" overlay /></AbsoluteFill>;
};

// a slow push (1.00 -> 1.10) toward the lower left, where the cutting head and the molten cut are
const SlowPush: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), k = 1 + 0.1 * f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '30% 45%'}}>{children}</AbsoluteFill>;
};

export const OpeningFull: React.FC = () => {
  const at = (x: number) => sec(x), span = (a: number, b: number) => sec(b) - sec(a);
  const seg = (a: number, b: number, el: React.ReactNode) => <Sequence from={at(a)} durationInFrames={span(a, b)}>{el}</Sequence>;
  return <AbsoluteFill style={{background: '#000'}}>
    {seg(0, L1 + CUT.think, <WellsEarth />)}
    {/* 14 Dec notes (office swap): Geoff's F35 office clip (720p, upscaled: Real-ESRGAN general-x4v3 blended with Lanczos; the cold
        open's warm grade; tools/edit/notes1214_p4p6_media.py); the old Pixabay 27091 clip moved to P5's "mortgages" shot */}
    {/* v8 (Geoff 15 Dec): a real office at work in real time (Pixabay 38919, AlexKopeykin), real speed (fps=24, no interpolation), the
        cold open's warm grade (tools/edit/v8_doc_media.sh); was the F35 time-lapse */}
    {seg(L1 + CUT.think, L1 + CUT.port, <OffthreadVideo src={staticFile('open/office_38919.mp4')} muted />)}
    {seg(L1 + CUT.port, L1 + CUT.phys, <OffthreadVideo src={staticFile('open/P1-003_v02.mp4')} muted startFrom={sec(1.2)} />)}
    {seg(L1 + CUT.phys, L1 + CUT.paper, <SlowPush><OffthreadVideo src={staticFile('open/physical_flamecut_s24.mp4')} muted /></SlowPush>)}  {/* real: robotic flame-cutting of steel girders (FERROFLEX AG, CC BY 3.0, Wikimedia Commons); replaced the generated palletising shot */}
    {seg(L1 + CUT.paper, L1 + CUT.coin, <PaperBeat />)}
    {/* one continuous coin (P1-004 time-remapped, tools/edit/coin_remap.py): flicked up from below, slowing to a coast on heads
        (never a full stop), centred at 720 px, growing with the burst through its first beat */}
    {seg(BURST_AT, TITLE_AT, <Burst />)}
    {/* over the burst's first beat: the coin never quite stops, still coasting when the network cuts in */}
    <Sequence from={at(L1 + CUT.coin)} durationInFrames={span(L1 + CUT.coin, BURST_AT) + HOLDS[0]}><OffthreadVideo src={staticFile('open/coin_cont.mp4')} muted /></Sequence>
    {/* no cut: the title's Earth slides into the Part card's place and heat vision blooms out of its limb; the Part One
        type and ruler come up over it */}
    {/* Section A's first shot, under the card's dissolve (frames 0-23 of the clip; SECTION-A starts it at frame 24) */}
    <Sequence from={OPENING_FRAMES - 24}><OffthreadVideo src={staticFile('sectionA/a01v2_teacher.mp4')} muted /></Sequence>
    <CardLayer>
      {seg(TITLE_AT, END, <TitleMove titleAt={L15_AT - TITLE_AT} outAt={L17_AT - XF - 1.0 - TITLE_AT} heatAt={L17_AT - XF - TITLE_AT}
        exitE={CARD_E - at(TITLE_AT) / FPS} exitN={CARD_N - at(TITLE_AT) / FPS} />)}
      {seg(L17_AT - 0.3, END, <CardType />)}
    </CardLayer>
    <Sequence from={at(L1)} durationInFrames={sec(L01_OUT)}>
      <Audio src={staticFile('open/L01.mp3')} volume={(f) => Math.min(1, Math.max(0, (sec(L01_OUT) - f) / 3))} /></Sequence>
    <Sequence from={at(L02_AT)} durationInFrames={sec(L2V.split)}><Audio src={staticFile('open/L02.mp3')} /></Sequence>
    <Sequence from={at(L02_AT) + sec(L2V.split) + sec(L2V.gap)}><Audio src={staticFile('open/L02.mp3')} trimBefore={sec(L2V.split)} /></Sequence>
    <Sequence from={at(L15_AT)}><Audio src={staticFile('open/L15.mp3')} /></Sequence>
    <Sequence from={at(L17_AT)}><Audio src={staticFile('open/L17.mp3')} /></Sequence>
  </AbsoluteFill>;
};
