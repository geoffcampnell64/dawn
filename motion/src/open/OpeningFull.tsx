// The full opening, with the voice (re-cut 9 Dec per Geoff):
// Wells over the dawn limb -> (same shot) the night side as L1 begins -> Mission Control (thinking) -> the port control room
// -> palletising (physical) -> the researchers' survey (paper beat) -> the coin enters on "around" -> the burst starts on
// "well" and runs through the 2 s of no speech -> the Earth takes over and the title appears as L15 is spoken -> Part One.
// Cut points are seconds into L01.mp3 from its word timings (vo/P1/words.json):
//   "more" 1.80 · "than every person" 4.0 · "A decade" 5.90 · "Several" 11.42 · "around" 15.10 · "well" 19.40 · "there." ends 21.44
// Coin: P1-004 (Blender) rendered; P1-004a (the hang) is its last test still until rendered.
// v10 (Geoff, review 3): the Wells shot rebuilt so both moves are plain to see (type/WellsEarth: one camera move from frame 0,
// ease-in to a constant rate; the key line bolds on a variable weight, a light sweep, then the rest dissolves word by word).
// v09 (Geoff, 10 Dec): the Wells line bolds then brightens; the Earth eases into a constant slow spin; the survey's yellow
// highlighter as in Section A; the coin holds 3 frames longer into the burst (taken from the next holds, so the VO is unmoved).
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS} from '../lib/theme';
import {WellsEarth} from '../type/WellsEarth';
import {HeatFrames} from '../type/HeatFrames';
import {PaperBeat} from './PaperBeat';
import {Burst, TitleMove, BURST_FRAMES, HOLDS} from './OpenBurst';

const sec = (s: number) => Math.round(s * FPS);
export const L1 = 9.0;                                         // the narration starts under the Wells line (it steps on it ~1.5 s)
const CUT = {think: 1.80, port: 4.0, phys: 7.71, paper: 11.42, coin: 15.10, burst: 19.40, lineEnd: 21.44};
export const BURST_AT = L1 + CUT.burst, TITLE_AT = BURST_AT + BURST_FRAMES / FPS;
export const L15_AT = TITLE_AT + 0.5;                          // the title is spoken 0.5 s into the Earth (after ~3.2 s of no speech)
export const L17_AT = L15_AT + 5.6, END = L17_AT + 2.6 + 1.0;     // the title holds ~3.5 s after it is spoken
const XF = 1.2;                                                // title -> Part One: the heat bloom starts this long before L17
export const OPENING_FRAMES = sec(END);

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
    {seg(L1 + CUT.think, L1 + CUT.port, <OffthreadVideo src={staticFile('open/thinking_office.mp4')} muted />)}
    {seg(L1 + CUT.port, L1 + CUT.phys, <OffthreadVideo src={staticFile('open/P1-003_v02.mp4')} muted startFrom={sec(1.2)} />)}
    {seg(L1 + CUT.phys, L1 + CUT.paper, <SlowPush><OffthreadVideo src={staticFile('open/physical_flamecut.mp4')} muted /></SlowPush>)}  {/* real: robotic flame-cutting of steel girders (FERROFLEX AG, CC BY 3.0, Wikimedia Commons); replaced the generated palletising shot */}
    {seg(L1 + CUT.paper, L1 + CUT.coin, <PaperBeat />)}
    {/* one continuous coin (P1-004 time-remapped, tools/edit/coin_remap.py): flicked up from below, slowing to a coast on heads
        (never a full stop), centred at 720 px, growing with the burst through its first beat */}
    {seg(BURST_AT, TITLE_AT, <Burst />)}
    {/* over the burst's first beat: the coin never quite stops, still coasting when the network cuts in */}
    <Sequence from={at(L1 + CUT.coin)} durationInFrames={span(L1 + CUT.coin, BURST_AT) + HOLDS[0]}><OffthreadVideo src={staticFile('open/coin_cont.mp4')} muted /></Sequence>
    {/* no cut: the title's Earth slides into the Part card's place and heat vision blooms out of its limb; the Part One
        type and ruler come up over it */}
    {seg(TITLE_AT, END, <TitleMove titleAt={L15_AT - TITLE_AT} outAt={L17_AT - XF - 1.0 - TITLE_AT} heatAt={L17_AT - XF - TITLE_AT} />)}
    {seg(L17_AT - 0.3, END, <HeatFrames variant="part" part={1} mode="thermal" overlay />)}
    <Sequence from={at(L1)}><Audio src={staticFile('open/L01.mp3')} /></Sequence>
    <Sequence from={at(L15_AT)}><Audio src={staticFile('open/L15.mp3')} /></Sequence>
    <Sequence from={at(L17_AT)}><Audio src={staticFile('open/L17.mp3')} /></Sequence>
  </AbsoluteFill>;
};
