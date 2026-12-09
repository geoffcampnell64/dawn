// The full opening, with the voice (revised order, 9 Dec): Wells -> L1 premise -> coin -> BURST -> TITLE (L15) -> Part One (L17).
// Cut points come from the recorded L1's word timings (vo/P1/words.json, seconds into L01.mp3):
//   "more (of the world's thinking work)" 1.80 · "A decade" 5.90 · "Several" 11.42 · "This (film)" 17.72 · "goes well" 19.40 · "there." ends 21.44
// Coin shots are placeholders until the Blender renders land (P1-004: old three.js flip; P1-004a: the hero still).
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../lib/theme';
import {Wells} from '../type/Wells';
import {HeatFrames} from '../type/HeatFrames';
import {Burst, TitleMove, BURST_FRAMES} from './OpenBurst';

const sec = (s: number) => Math.round(s * FPS);
export const WELLS = 4.0, L1 = WELLS;                         // L1 starts when the Wells card ends
const CUT = {earth: 0, think: 1.80, phys: 5.90, flick: 11.42, hang: 17.10, burst: 20.55};   // seconds into L1
export const BURST_AT = L1 + CUT.burst, TITLE_AT = BURST_AT + BURST_FRAMES / FPS;
export const L15_AT = TITLE_AT + 1.0, L17_AT = L15_AT + 2.6 + 0.5, END = L17_AT + 2.6 + 1.0;
export const OPENING_FRAMES = sec(END);

const Hang: React.FC = () => { const s = useCurrentFrame() / FPS;              // placeholder: the hero still, a slow push
  return <AbsoluteFill style={{background: '#000'}}><Img src={staticFile('open/hang_placeholder.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.04 * s})`}} /></AbsoluteFill>; };

export const OpeningFull: React.FC = () => {
  const at = (s: number) => sec(s), span = (a: number, b: number) => sec(b) - sec(a);
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={sec(WELLS)}><Wells full={2.0} fade={0.7} /></Sequence>
    <Sequence from={at(L1 + CUT.earth)} durationInFrames={span(L1 + CUT.earth, L1 + CUT.think)}><OffthreadVideo src={staticFile('open/P1-002_v02.mp4')} muted /></Sequence>
    <Sequence from={at(L1 + CUT.think)} durationInFrames={span(L1 + CUT.think, L1 + CUT.phys)}><OffthreadVideo src={staticFile('open/P1-003_v02.mp4')} muted /></Sequence>
    <Sequence from={at(L1 + CUT.phys)} durationInFrames={span(L1 + CUT.phys, L1 + CUT.flick)}><OffthreadVideo src={staticFile('open/P1-003a_v02.mp4')} muted playbackRate={0.9} /></Sequence>
    <Sequence from={at(L1 + CUT.flick)} durationInFrames={span(L1 + CUT.flick, L1 + CUT.hang)}><OffthreadVideo src={staticFile('open/coin_placeholder.mp4')} muted /></Sequence>
    <Sequence from={at(L1 + CUT.hang)} durationInFrames={span(L1 + CUT.hang, BURST_AT)}><Hang /></Sequence>
    <Sequence from={at(BURST_AT)} durationInFrames={BURST_FRAMES}><Burst /></Sequence>
    <Sequence from={at(TITLE_AT)} durationInFrames={span(TITLE_AT, L17_AT)}><TitleMove /></Sequence>
    <Sequence from={at(L17_AT)} durationInFrames={span(L17_AT, END)}><HeatFrames variant="part" part={1} mode="thermal" /></Sequence>
    <Sequence from={at(L1)}><Audio src={staticFile('open/L01.mp3')} /></Sequence>
    <Sequence from={at(L15_AT)}><Audio src={staticFile('open/L15.mp3')} /></Sequence>
    <Sequence from={at(L17_AT)}><Audio src={staticFile('open/L17.mp3')} /></Sequence>
  </AbsoluteFill>;
};
