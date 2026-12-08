// P1-015a · L11 "hire as many copies as your chips can run" · CODE-ABSTRACT · Look C (refs ROS5, ROS8 grids)
// Hold on one network, then pull out to reveal a near-infinite grid of other networks in the same space, pulsing together.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {PALETTES, buildNet, drawNet, rng} from './Network';

const VARIANTS = 10;
const SPR = 560;

export const NetworkGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const hero = useMemo(() => buildNet(20261208, 9000, 0), []);
  const sprites = useMemo(() => Array.from({length: VARIANTS}, (_, v) => {
    const c = document.createElement('canvas');
    c.width = c.height = SPR;
    const g = c.getContext('2d')!;
    const net = buildNet(1000 + v * 77, 4500, v % PALETTES.length);
    drawNet(g, net, 8 + v, SPR / 2, SPR / 2, SPR * 0.36, {grow: v % 4 === 3 ? 0.55 : 1, yaw: v * 0.7});
    const small = document.createElement('canvas');
    small.width = small.height = 72;
    const sg = small.getContext('2d')!;
    sg.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) sg.drawImage(c, 0, 0, 72, 72);
    return {big: c, small};
  }), []);
  const tint = useMemo(() => PALETTES.map((p) => p[3]), []);

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const s = frame / FPS;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    const R0 = H * 0.40;
    const cell0 = R0 * 2.5;
    // exponential pull-out: 1x -> 1/150x between 2.5 s and 13 s
    const zLog = interpolate(s, [2.5, 13], [0, Math.log(80)], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.25, 1)});
    const z = Math.exp(-zLog);
    const cell = cell0 * z;
    const cx = W / 2, cy = H / 2;
    const ni = Math.ceil(W / 2 / cell) + 1, nj = Math.ceil(H / 2 / cell) + 1;
    for (let j = -nj; j <= nj; j++) {
      for (let i = -ni; i <= ni; i++) {
        if (i === 0 && j === 0) continue;
        const x = cx + i * cell, y = cy + j * cell;
        const h = rng((i * 73856093) ^ (j * 19349663))();
        const v = Math.floor(h * VARIANTS);
        const dist = Math.hypot(i, j);
        // the whole field pulses: a slow wave rolling outward from the first network
        const wave = 0.55 + 0.45 * Math.sin(s * 1.4 - dist * 0.45 + h * 2);
        const fadeIn = interpolate(dist * cell0 * z, [0, W], [1, 0.55], {extrapolateRight: 'clamp'});
        if (cell > 7) {
          const sz = cell;
          ctx.globalAlpha = wave * fadeIn;
          ctx.drawImage(cell > 90 ? sprites[v].big : sprites[v].small, x - sz / 2, y - sz / 2, sz, sz);
        } else {
          // far field: each network reduced to its core and an accent
          ctx.globalAlpha = (0.35 + 0.5 * wave) * fadeIn;
          ctx.fillStyle = '#E6EAF0';
          const d = Math.max(1, cell * 0.16);
          ctx.fillRect(x - d / 2, y - d / 2, d, d);
          if (h > 0.6) { ctx.fillStyle = tint[v % tint.length]; ctx.fillRect(x + d * 0.6, y - d * 0.2, d * 0.7, d * 0.7); }
        }
      }
    }
    ctx.globalAlpha = 1;
    if (cell > 90) drawNet(ctx, hero, s, cx, cy, R0 * z, {detail: z});
    else ctx.drawImage(sprites[0].small, cx - cell / 2, cy - cell / 2, cell, cell);
  }, [frame, hero, sprites, tint]);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};
