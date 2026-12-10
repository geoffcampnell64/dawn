// Part Three, L63 -> L73 (Part time 0 -> the start of L75). Frame 0 = Part Three time 0 (vo/P3/lines.json).
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS, L, P3A_END} from './timing';
import {Wall, WALL_AT, WALL_END} from './Wall';
import {PartCard} from './PartCard';

const at = (s: number) => Math.round(s * FPS);
export const P3A_FRAMES = at(P3A_END);
export const P3A: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Sequence from={0} durationInFrames={at(WALL_AT)}><PartCard /></Sequence>
  <Sequence from={at(WALL_AT)} durationInFrames={at(WALL_END) - at(WALL_AT)}><Wall /></Sequence>
</AbsoluteFill>;
