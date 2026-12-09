// The full opening, with the voice (re-cut 9 Dec per Geoff):
// Wells over the dawn limb -> (same shot) the night side as L1 begins -> Mission Control (thinking) -> the port control room
// -> palletising (physical) -> the researchers' survey (paper beat) -> the coin enters on "around" -> the burst starts on
// "well" and runs through the 2 s of no speech -> the Earth takes over and the title appears as L15 is spoken -> Part One.
// Cut points are seconds into L01.mp3 from its word timings (vo/P1/words.json):
//   "more" 1.80 · "than every person" 4.0 · "A decade" 5.90 · "Several" 11.42 · "around" 15.10 · "well" 19.40 · "there." ends 21.44
// Coin: P1-004 (Blender) rendered; P1-004a (the hang) is its last test still until rendered.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {FPS} from '../lib/theme';
import {WellsEarth} from '../type/WellsEarth';
import {HeatFrames} from '../type/HeatFrames';
import {PaperBeat} from './PaperBeat';
import {Burst, TitleMove, BURST_FRAMES} from './OpenBurst';

const sec = (s: number) => Math.round(s * FPS);
export const L1 = 9.0;                                         // the narration starts under the Wells line (it steps on it ~1.5 s)
const CUT = {think: 1.80, port: 4.0, phys: 5.90, paper: 11.42, coin: 15.10, burst: 19.40, lineEnd: 21.44};
const PAUSE = 2.0;
export const BURST_AT = L1 + CUT.burst, TITLE_AT = BURST_AT + BURST_FRAMES / FPS;
export const L15_AT = L1 + CUT.lineEnd + PAUSE;                // the title is spoken after exactly 2 s of no speech
export const L17_AT = L15_AT + 2.6 + 0.5, END = L17_AT + 2.6 + 1.0;
export const OPENING_FRAMES = sec(END);

export const OpeningFull: React.FC = () => {
  const at = (x: number) => sec(x), span = (a: number, b: number) => sec(b) - sec(a);
  const seg = (a: number, b: number, el: React.ReactNode) => <Sequence from={at(a)} durationInFrames={span(a, b)}>{el}</Sequence>;
  return <AbsoluteFill style={{background: '#000'}}>
    {seg(0, L1 + CUT.think, <WellsEarth />)}
    {seg(L1 + CUT.think, L1 + CUT.port, <OffthreadVideo src={staticFile('open/thinking_mcc.mp4')} muted />)}
    {seg(L1 + CUT.port, L1 + CUT.phys, <OffthreadVideo src={staticFile('open/P1-003_v02.mp4')} muted startFrom={sec(1.5)} />)}
    {seg(L1 + CUT.phys, L1 + CUT.paper, <OffthreadVideo src={staticFile('open/P1-003a_v02.mp4')} muted playbackRate={0.91} />)}
    {seg(L1 + CUT.paper, L1 + CUT.coin, <PaperBeat />)}
    {/* the flick (P1-004, Blender): heads squares up to the lens (render 5.70 s) on "flip" (L1 16.72 s), then the hang's
        last frame (the full face, 720 px; a still until P1-004a is rendered) carries into the burst */}
    {seg(L1 + CUT.coin, L1 + CUT.coin + (7.29 - (5.70 - (16.72 - CUT.coin))), <OffthreadVideo src={staticFile('open/P1-004_v01.mp4')} muted startFrom={sec(5.70 - (16.72 - CUT.coin))} />)}
    {seg(L1 + CUT.coin + (7.29 - (5.70 - (16.72 - CUT.coin))), BURST_AT, <Img src={staticFile('open/coin_face_still.png')} style={{width: '100%', height: '100%'}} />)}
    {seg(BURST_AT, TITLE_AT, <Burst />)}
    {seg(TITLE_AT, L17_AT, <TitleMove titleAt={L15_AT - TITLE_AT} />)}
    {seg(L17_AT, END, <HeatFrames variant="part" part={1} mode="thermal" />)}
    <Sequence from={at(L1)}><Audio src={staticFile('open/L01.mp3')} /></Sequence>
    <Sequence from={at(L15_AT)}><Audio src={staticFile('open/L15.mp3')} /></Sequence>
    <Sequence from={at(L17_AT)}><Audio src={staticFile('open/L17.mp3')} /></Sequence>
  </AbsoluteFill>;
};
