// Flat look at the two coin faces: the height maps lit by one raking light, side by side. For deciding the emblems only.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {face} from './Coin';

const shade = (src: HTMLCanvasElement, out: HTMLCanvasElement) => {
  const S = src.width, bl = document.createElement('canvas'); bl.width = bl.height = S; const bg = bl.getContext('2d')!; bg.filter = 'blur(2px)'; bg.drawImage(src, 0, 0);
  const d = bg.getImageData(0, 0, S, S).data, o = out.getContext('2d')!, img = o.createImageData(S, S);
  const h = (x: number, y: number) => d[(Math.min(S - 1, Math.max(0, y)) * S + Math.min(S - 1, Math.max(0, x))) * 4];
  const L = [-0.62, -0.55, 0.56];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const p = (y * S + x) * 4, r = Math.hypot(x - S / 2, y - S / 2);
    if (r > S / 2) { img.data[p + 3] = 0; continue; }
    const nx = (h(x - 2, y) - h(x + 2, y)) * 0.03, ny = (h(x, y - 2) - h(x, y + 2)) * 0.03, n = Math.hypot(nx, ny, 1);
    const dif = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) / n);
    const v = 18 + 225 * Math.pow(dif, 1.6);
    img.data[p] = v * 1.0; img.data[p + 1] = v * 0.97; img.data[p + 2] = v * 0.92; img.data[p + 3] = 255;
  }
  o.putImageData(img, 0, 0);
};

export const CoinFaces: React.FC<{v?: number}> = ({v = 1}) => {
  const a = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { shade(face('good', v), a.current!); shade(face('bad', v), b.current!); }, [v]);
  const cap: React.CSSProperties = {fontFamily: 'IBM Plex Mono, monospace', fontSize: 26, color: '#A8895C', marginTop: 30, textAlign: 'center'};
  return (
    <AbsoluteFill style={{background: '#0A0807', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly'}}>
      <div><canvas ref={a} width={1024} height={1024} style={{width: 820, height: 820}} /><div style={cap}>HEADS · {v === 2 ? 'the open hand' : 'the version that goes well'}</div></div>
      <div><canvas ref={b} width={1024} height={1024} style={{width: 820, height: 820}} /><div style={cap}>TAILS · {v === 2 ? 'the skull' : 'the version that does not'}</div></div>
    </AbsoluteFill>
  );
};
