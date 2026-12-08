// P1-003 v03 · L1 · CODE-ABSTRACT · Look C (refs ROS3, ROS10, ROS11): one network forming out of black, pulsing.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {buildNet, drawNet} from './Network';

export const Constellation: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const net = useMemo(() => buildNet(20261208, 9000, 0), []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const s = frame / FPS;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    const R = H * (0.40 + 0.02 * (s / 11)); // barely-there push
    drawNet(ctx, net, s, W / 2, H / 2, R);
  }, [frame, net]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};
