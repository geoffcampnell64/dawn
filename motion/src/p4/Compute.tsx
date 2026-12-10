// P4 computing shots, drawn in code (illustrative: no real chip is shown, and the captions say so).
//  Chips (L99 "AI helps lay out chips ... with light."): one continuous move. A die seen from above, its blocks placed by AI
//    (held, then snapped) -> the camera tilts and layers stack into a 3D block with coolant running between them -> millimetres
//    up the stack vs centimetres across a board -> pull back: copper links between stacks shed heat; they swap to light ->
//    push in on one processor whose arithmetic is done by light (a mesh of interferometers, pulses mixing).
//  Reversible (L99 "Further out, after 2040, is the reversible computer ..."): an ordinary chip erases bits and sheds heat
//    (ember); the reversible one runs its calculation forward, then backwards, and the energy comes back.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import {EMB, H, STEEL, STEEL_D, W, fade, hash, lerp, smooth, snap, useT} from './kit';

const COOL = '#3FA7C9', COPPER = '#C07A45', LIGHT = '#F4F4F0';
const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;

// projection: top view (t=0) -> isometric (t=1); then a camera scale/offset
type Cam = {t: number; k: number; ox: number; oy: number};
const P = (c: Cam, x: number, y: number, z: number): [number, number] => {
  const ix = (x - y) * 0.866, iy = (x + y) * 0.5 - z;
  const px = lerp(x - 200, ix, c.t), py = lerp(y - 200, iy - 200, c.t) - (c.t > 0 ? 0 : z);
  return [c.ox + px * c.k, c.oy + py * c.k];
};
const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + 'Z';
// the floorplan: macro blocks (x, y, w, h in die units 0..400) and the order the AI places them
const BLOCKS: [number, number, number, number][] = [[20, 20, 150, 110], [190, 20, 90, 110], [300, 20, 80, 170], [20, 150, 90, 230], [130, 150, 150, 90],
  [130, 260, 70, 120], [220, 260, 160, 50], [220, 330, 70, 50], [310, 210, 70, 30], [310, 330, 70, 50]];

const Die: React.FC<{c: Cam; z: number; s: number; placeAt: number; i: number; lit: number}> = ({c, z, s, placeAt, i, lit}) => {
  const top = poly([P(c, 0, 0, z), P(c, 400, 0, z), P(c, 400, 400, z), P(c, 0, 400, z)]);
  return <g>
    <path d={top} fill="#0d1014" stroke={STEEL} strokeWidth={1.5} />
    {BLOCKS.map(([x, y, w, h], b) => {
      const at = placeAt + b * 0.11, k = snap((s - at) / 0.18);
      if (k <= 0) return null;
      // before it lands, a block jitters among candidate spots (the search), then snaps
      const jx = (1 - k) * (hash(b, Math.floor(s * 8)) - 0.5) * 60, jy = (1 - k) * (hash(b + 9, Math.floor(s * 8)) - 0.5) * 60;
      const col = INKS[1 + ((b + i) % 6)];
      return <path key={b} d={poly([P(c, x + jx, y + jy, z), P(c, x + w + jx, y + jy, z), P(c, x + w + jx, y + h + jy, z), P(c, x + jx, y + h + jy, z)])}
        fill={col} fillOpacity={0.16 + 0.5 * lit} stroke={col} strokeWidth={1.2} />;
    })}
  </g>;
};

export const Chips: React.FC = () => {
  const s = useT();
  // camera: top view -> isometric stack -> pull back to a board -> push in to one photonic processor
  const tilt = smooth((s - 191.76) / 1.6);
  const back = smooth((s - 197.94) / 1.8), push = smooth((s - 206.07) / 1.4);
  const k = lerp(lerp(1.55, 1.25, tilt), 0.42, back);
  const c: Cam = {t: tilt, k, ox: W / 2 + lerp(0, -260, back), oy: lerp(lerp(560, 640, tilt), 470, back)};
  const layers = 4, gap = 46, stackN = Math.min(layers, 1 + Math.floor(Math.max(0, s - 192.56) / 0.45));
  const cool = fade(s, 194.46, 194.96);
  const dist = fade(s, 195.96, 196.41) * (1 - back);
  // board: four stacks, links copper -> light
  const swap = smooth((s - 199.02) / 1.2), photo = push;
  const stacks: [number, number][] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const off = 900;
  const view = (x: number, y: number, z: number, si: number) => { const [sx, sy] = stacks[si]; return P(c, x + sx * off, y + sy * off, z); };
  const links: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]];
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{opacity: 1 - photo}}><Svg>
      {/* the other stacks on the board appear on the pull-back */}
      {back > 0 && [1, 2, 3].map((si) => <g key={si} opacity={back}>{Array.from({length: layers}, (_, L) => {
        const z = L * gap; return <path key={L} d={poly([view(0, 0, z, si), view(400, 0, z, si), view(400, 400, z, si), view(0, 400, z, si)])} fill="#0d1014" stroke={STEEL} strokeWidth={1.2} />; })}</g>)}
      {/* links between stacks: copper with heat, then light */}
      {back > 0.3 && links.map(([a, b], i) => {
        const [ax, ay] = view(200, 200, 0, a), [bx, by] = view(200, 200, 0, b);
        return <g key={i} opacity={fade(back, 0.3, 0.7)}>
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={COPPER} strokeWidth={4} opacity={1 - swap} />
          {Array.from({length: 7}, (_, j) => { const u = (j + 0.5) / 7, rise = ((s * 0.8 + hash(i, j)) % 1); const hx = lerp(ax, bx, u), hy = lerp(ay, by, u) - rise * 40;
            return <circle key={j} cx={hx} cy={hy} r={3} fill={EMB.ember} opacity={(1 - swap) * (1 - rise) * 0.9} />; })}
          <line x1={ax} y1={ay} x2={lerp(ax, bx, swap)} y2={lerp(ay, by, swap)} stroke={LIGHT} strokeWidth={1.6} />
          {swap > 0.95 && Array.from({length: 3}, (_, j) => { const u = ((s * 1.6 + j / 3 + i * 0.13) % 1);
            return <circle key={j} cx={lerp(ax, bx, u)} cy={lerp(ay, by, u)} r={3.5} fill={LIGHT} />; })}
        </g>; })}
      {/* the stack itself (stack 0) */}
      {Array.from({length: stackN}, (_, L) => {
        const z = L * gap, rise = L === 0 ? 1 : snap((s - (192.56 + L * 0.45)) / 0.4), zz = lerp(z + 120, z, rise) * tilt;
        return <g key={L} opacity={L === 0 ? 1 : rise}>
          {L > 0 && cool > 0 && <g opacity={cool}>{Array.from({length: 6}, (_, ch) => {
            const y = 40 + ch * 64, zc = zz - gap / 2, [x0, y0] = view(0, y, zc, 0), [x1, y1] = view(400, y, zc, 0);
            return <line key={ch} x1={x0} y1={y0} x2={x1} y2={y1} stroke={COOL} strokeWidth={2.5} strokeDasharray="14 10" strokeDashoffset={-s * 60} />; })}</g>}
          <Die c={{...c, ox: c.ox, oy: c.oy}} z={zz} s={s} placeAt={L === 0 ? 190.11 : -1} i={L} lit={L === stackN - 1 ? 1 : 0.4} />
        </g>; })}
      {/* millimetres vs centimetres */}
      <g opacity={dist}>
        {(() => { const [ax, ay] = P(c, 400, 400, 0), [bx, by] = P(c, 400, 400, (layers - 1) * gap); return <g>
          <line x1={ax + 30} y1={ay} x2={bx + 30} y2={by} stroke={LIGHT} strokeWidth={2} />
          <Tag x={ax + 46} y={(ay + by) / 2 + 8} t="up the stack: millimetres" size={28} /></g>; })()}
        {(() => { const [ax, ay] = P(c, 0, 400, 0); return <g>
          <line x1={ax - 30} y1={ay + 40} x2={ax - 330} y2={ay + 40} stroke={COPPER} strokeWidth={2} strokeDasharray="6 5" />
          <Tag x={ax - 340} y={ay + 80} t="across a board: centimetres" size={28} /></g>; })()}
      </g>
      <g opacity={fade(s, 190.16, 190.56) * (1 - tilt)}><Tag x={W - 110} y={200} t="blocks placed by AI" size={28} anchor="end" /></g>
      <g opacity={cool * (1 - back)}><Tag x={W - 110} y={250} t="coolant runs between the layers" size={26} anchor="end" c={COOL} /></g>
      <g opacity={fade(s, 199.36, 199.82)}><Tag x={W - 110} y={250} t={swap > 0.5 ? 'links between chips: light' : 'links between chips: copper'} size={28} anchor="end" />
        <Tag x={W - 110} y={284} t="copper sheds heat · light wastes far less" size={20} anchor="end" c={K.mist} mono /></g>
    </Svg></AbsoluteFill>
    {photo > 0 && <Photonic s={s} o={photo} />}
    <Title t={s < 198.49 ? 'Chips, stacked' : s < 206.74 ? 'Between chips' : 'Arithmetic with light'} sub="illustrative" />
    <Svg><Src t={s < 206.37 ? 'AI-assisted chip placement: Mirhoseini et al., Nature 2021 (method debated) · 3D stacking with in-layer cooling and co-packaged optics: industry roadmaps · drawing illustrative'
      : 'Photonic processor running AI models: Ahmed et al. (Lightmatter), Nature 2025 · mesh of interferometers drawn illustratively'} /></Svg>
  </AbsoluteFill>;
};

// a photonic matrix-multiply mesh: waveguides, Mach-Zehnder cells, pulses entering, mixing, leaving
const Photonic: React.FC<{s: number; o: number}> = ({s, o}) => {
  const N = 8, x0 = 420, x1 = W - 420, y0 = 300, dy = 80, cols = 10, cw = (x1 - x0) / cols;
  const yi = (i: number) => y0 + i * dy;
  const els: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) els.push(<line key={'w' + i} x1={x0 - 140} x2={x1 + 140} y1={yi(i)} y2={yi(i)} stroke={STEEL_D} strokeWidth={1.5} />);
  for (let cI = 0; cI < cols; cI++) for (let i = cI % 2; i < N - 1; i += 2) {
    const cx = x0 + (cI + 0.5) * cw, a = yi(i), b = yi(i + 1);
    els.push(<path key={`m${cI}_${i}`} d={`M${cx - cw * 0.35},${a} C${cx - cw * 0.1},${a} ${cx - cw * 0.1},${b} ${cx},${(a + b) / 2} C${cx + cw * 0.1},${a} ${cx + cw * 0.1},${a} ${cx + cw * 0.35},${a} M${cx - cw * 0.35},${b} C${cx - cw * 0.1},${b} ${cx - cw * 0.1},${a} ${cx},${(a + b) / 2} C${cx + cw * 0.1},${b} ${cx + cw * 0.1},${b} ${cx + cw * 0.35},${b}`}
      fill="none" stroke={STEEL} strokeWidth={1.3} />);
    els.push(<rect key={`h${cI}_${i}`} x={cx - 8} y={(a + b) / 2 - 8} width={16} height={16} fill="none" stroke={INKS[1 + ((cI + i) % 6)]} strokeWidth={1.5} />);
  }
  // pulses: each input carries a value (brightness); as it passes columns it mixes with its neighbour (illustrative)
  const ph = (s - 206.8) * 0.55;
  for (let i = 0; i < N; i++) for (let p = 0; p < 3; p++) {
    const u = ((ph + p / 3 + i * 0.02) % 1 + 1) % 1, x = lerp(x0 - 140, x1 + 140, u), col = Math.floor((x - x0) / cw);
    const j = col >= 0 && col < cols ? (col % 2 === i % 2 ? Math.min(N - 1, i + 1) : Math.max(0, i - 1)) : i;
    const v = 0.35 + 0.65 * hash(i * 7 + Math.max(0, col), p);
    els.push(<circle key={`p${i}_${p}`} cx={x} cy={yi(col >= 0 && col < cols && hash(col, i + p) > 0.5 ? j : i)} r={4 + 4 * v} fill={LIGHT} opacity={v} />);
  }
  return <AbsoluteFill style={{opacity: o}}><Svg>{els}
    <Tag x={x0 - 140} y={y0 - 50} t="inputs, as light" size={22} c={K.mist} mono />
    <Tag x={x1 + 140} y={y0 - 50} t="results, as light" size={22} c={K.mist} mono anchor="end" />
    <Tag x={W / 2} y={yi(N - 1) + 110} t="each cell mixes two beams: a multiply and an add, done by interference" size={24} anchor="middle" />
  </Svg></AbsoluteFill>;
};

// ---------------- reversible computing ----------------
export const Reversible: React.FC = () => {
  const s = useT();
  const rev = smooth((s - 220.62) / 0.8);                                // the second half of the frame: the reversible chip
  const back = s >= 222.74;                                              // "run backwards"
  const N = 10, y0 = 420, y1 = 760, l = 240, r = W - 240, gw = (r - l) / N;
  const els: React.ReactNode[] = [];
  // top row: an ordinary chip. Bits run left to right; at each gate a bit is erased and leaves as heat
  const tF = (s - 217.0) * 1.3;
  for (let g = 0; g < N; g++) {
    const x = l + (g + 0.5) * gw;
    els.push(<rect key={'a' + g} x={x - 26} y={y0 - 26} width={52} height={52} fill="none" stroke={STEEL} strokeWidth={1.5} />);
    els.push(<rect key={'b' + g} x={x - 26} y={y1 - 26} width={52} height={52} fill="none" stroke={STEEL} strokeWidth={1.5} opacity={0.3 + 0.7 * rev} />);
    // heat from the ordinary gate: a stream of ember motes rising
    for (let m = 0; m < 4; m++) {
      const u = ((tF + hash(g, m)) % 1 + 1) % 1;
      if (s < 217.21) continue;
      els.push(<circle key={`h${g}_${m}`} cx={x + (hash(g * 3, m) - 0.5) * 30} cy={y0 - 40 - u * 120} r={4} fill={EMB.ember} opacity={(1 - u) * 0.9} />);
    }
  }
  els.push(<line key="la" x1={l - 40} x2={r + 40} y1={y0} y2={y0} stroke={STEEL_D} strokeWidth={1} />);
  els.push(<line key="lb" x1={l - 40} x2={r + 40} y1={y1} y2={y1} stroke={STEEL_D} strokeWidth={1} opacity={rev} />);
  // bits on the ordinary chip
  for (let b = 0; b < 6; b++) { const u = ((tF * 0.35 + b / 6) % 1); els.push(<rect key={'ba' + b} x={lerp(l - 40, r + 40, u) - 6} y={y0 - 6} width={12} height={12} fill={INKS[1 + (b % 6)]} />); }
  // reversible chip: a computation runs forward (220.94-222.74), then backwards (222.74-224.94); energy (cool) is handed back
  const fw = Math.max(0, Math.min(1, (s - 220.94) / 1.8)), bw = back ? Math.max(0, Math.min(1, (s - 222.74) / 2.3)) : 0, pos = fw - bw;
  if (rev > 0) for (let b = 0; b < 6; b++) {
    const u = Math.max(0, Math.min(1, pos * 1.2 - b * 0.04));
    els.push(<rect key={'bb' + b} x={lerp(l - 40, r + 40, u) - 6} y={y1 - 6 + (b - 2.5) * 16} width={12} height={12} fill={INKS[1 + (b % 6)]} opacity={rev} />);
  }
  // the energy the gates borrowed: held above the gates while computing, returned on the way back
  if (rev > 0) for (let g = 0; g < N; g++) {
    const x = l + (g + 0.5) * gw, gx = (x - l) / (r - l), borrowed = pos > gx ? 1 : 0;
    els.push(<rect key={'e' + g} x={x - 5} y={y1 - 70 - 30 * borrowed} width={10} height={10 + 30 * borrowed} fill={COOL} opacity={rev * (0.25 + 0.75 * borrowed)} />);
  }
  const recov = fade(s, 223.45, 224.16);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    {els}
    <Tag x={l - 40} y={y0 - 190} t="today's chips: every erased bit leaves as heat" size={30} />
    <g opacity={rev}><Tag x={l - 40} y={y1 - 130} t={back ? 'run backwards: the energy comes back' : 'a reversible chip: computes without erasing'} size={30} c={back ? COOL : K.white} /></g>
    <g opacity={recov}><Tag x={r + 40} y={y1 + 110} t="heat avoided, energy recovered" size={24} anchor="end" c={K.mist} mono /></g>
  </Svg>
    <Title t="The reversible computer" sub="after 2040 · speculative · illustrative" />
    <Svg><Src t="Landauer's limit: erasing a bit costs at least kT·ln2 of heat; reversible logic avoids erasure (Landauer 1961; Bennett 1973) · drawing illustrative" /></Svg>
  </AbsoluteFill>;
};
