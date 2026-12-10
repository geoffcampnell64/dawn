// #3a (P1 C4, L29): stadium scale. Test frame at "with about sixty thousand shipped in 2026".
// STAND-IN: the plan is a real aerial photo of a ~60,000-seat stadium with its seats lit in code. Both photo hosts refused this session
// (Wikimedia 429 rate limit, Flickr 429), so the bowl is drawn in code here: an oval bowl in three tiers, exactly 60,000 seats, one seat =
// one humanoid shipped in 2026, lit in the machine ink. The typographic line below carries the industrial fleet: 5.08 million / 60,000 = 85.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {COOL, COOL_GLOW, Head, Lab, Source, STEEL_D, WHITE} from './kit';

const CX = 960, CY = 560, S = 3.05, TILT = 0.62;                // px per metre; sin of the camera's look-down
const ROWS: {r: number; z: number}[] = [];                      // r = distance from the field edge (m), z = height (m)
{
  const tiers = [{n: 30, r0: 6, z0: 1, rise: 0.42}, {n: 24, r0: 24, z0: 17, rise: 0.5}, {n: 22, r0: 38, z0: 32, rise: 0.58}];
  for (const t of tiers) for (let i = 0; i < t.n; i++) ROWS.push({r: t.r0 + i * 0.8 * (t === tiers[0] ? 0.78 : 0.62), z: t.z0 + i * 0.8 * t.rise});
}
const FA = 82, FB = 66;                                         // field oval semi-axes (m), an AFL/cricket oval
const proj = (x: number, y: number, z: number): [number, number] => [CX + x * S, CY + y * S * TILT - z * S * Math.sqrt(1 - TILT * TILT)];
const ell = (a: number, b: number, n: number) => Array.from({length: n}, (_, i) => { const t = (i / n) * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b] as [number, number]; });

export const Stadium: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1920, 1080);
    // seats per row in proportion to the row's length, summing to exactly 60,000
    const len = ROWS.map(({r}) => Math.PI * (3 * (FA + r + FB + r) - Math.sqrt((3 * (FA + r) + FB + r) * (FA + r + 3 * (FB + r)))));
    const tot = len.reduce((a, b) => a + b, 0); const n = len.map((l) => Math.floor((l / tot) * 60000)); n[n.length - 1] += 60000 - n.reduce((a, b) => a + b, 0);
    // back half first, then the front half, so the near stand sits over the far one
    for (const half of [0, 1]) ROWS.forEach(({r, z}, k) => {
      for (const [x, y] of ell(FA + r, FB + r, n[k])) {
        if ((y < 0) !== (half === 0)) continue;
        const [px, py] = proj(x, y, z);
        c.fillStyle = (k * 7919 + Math.floor(x * 3)) % 23 === 0 ? COOL_GLOW : COOL; c.globalAlpha = 0.55 + 0.35 * ((k % 5) / 5);
        c.fillRect(px - 0.7, py - 0.7, 1.5, 1.5);
      }
    });
    c.globalAlpha = 1;
    // the field and the roof edge as hairlines
    const ring = (a: number, b: number, z: number, col: string, w: number) => { c.beginPath(); ell(a, b, 240).forEach(([x, y], i) => { const [px, py] = proj(x, y, z); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    ring(FA, FB, 0, 'rgba(175,183,194,0.55)', 1.2);
    ring(FA + 56, FB + 56, 47, 'rgba(175,183,194,0.35)', 1);
  }, []);
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #0d1219 0%, #000 70%)'}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />
    <Head t="Humanoids shipped in 2026" sub="about 60,000 · one seat each" />
    <Lab x={CX} y={proj(0, 0, 0)[1] - 30} t="60,000 seats" size={44} center c={WHITE} />
    <Lab x={CX} y={proj(0, 0, 0)[1] + 26} t="one stadium, full" size={22} mono center c="#C8D3DC" />
    {/* the industrial fleet as a single typographic line */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 930, textAlign: 'center', fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 40, color: WHITE}}>
      industrial robots at work: more than 5 million <span style={{color: STEEL_D}}>·</span> <span style={{color: COOL_GLOW}}>about 85 stadiums</span>
    </div>
    <Source t="IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · humanoids: Smart Analytics Global, Aug 2026 (2026 forecast ≈60,000, >97% Chinese makers) · 5.08 M / 60,000 = 85 · STAND-IN bowl drawn in code: the final uses an aerial photo of a ~60,000-seat stadium (photo hosts refused this session)" />
  </AbsoluteFill>;
};
