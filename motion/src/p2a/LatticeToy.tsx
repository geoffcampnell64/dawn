// N22: the toy model drawn in the dark beside the lattice paper (P2-013a), in table coordinates (moves with the paper camera).
// 'A' (built): a 2-D lattice; the public key is a long, skewed basis; the paper's own tool, a discrete Gaussian on the lattice,
//     narrows until its samples land on the short vector (the secret). Expert reading: SVP with a bad vs good basis + Gaussian
//     sampling (the abstract: "samples discrete Gaussians, at widths down to O(sqrt m)"). Naive reading: dots, two long arrows,
//     a glow shrinking onto one short arrow.
// 'B' (Geoff's pick, 11 Dec; drawn at 0.85 and nudged left/up by PaperLattice so no label clips or enters the subtitle band; labels stacked under the lattice): learning with errors: a public point sits near, not on, a lattice point; the secret is which one.
// 'C' (still only): the module form ML-KEM-768 really uses: b = A·s + e over polynomials (rank 3, 256 coefficients, q = 3329).
import React, {useMemo} from 'react';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {MIST, WHITE, hash, smooth, snap, u01} from './kit';

const G1 = [62, -14], G2 = [20, 66];                                   // the short (secret) basis
const B1 = [3 * G1[0] + 2 * G2[0], 3 * G1[1] + 2 * G2[1]];             // public basis = U·G with U = [[3,2],[4,3]], det 1
const B2 = [4 * G1[0] + 3 * G2[0], 4 * G1[1] + 3 * G2[1]];
const R = 285;
export type ToyKind = 'A' | 'B' | 'C';
export type ToyCues = {pts: number; basis: number; sample: number; found: number; note: number};

const Lbl: React.FC<{x: number; y: number; o: number; c?: string; s: string; a?: 'start' | 'middle' | 'end'; z?: number}> = ({x, y, o, c = WHITE, s, a = 'start', z = 19}) =>
  o > 0 ? <text x={x} y={y} fill={c} opacity={o} fontFamily={F_MACHINE} fontSize={z} textAnchor={a}>{s}</text> : null;

// ls: label scale for kind B, so its type lands at a fixed screen size (labels stacked under the lattice, off the dots)
export const LatticeToy: React.FC<{t: number; ox: number; oy: number; kind?: ToyKind; cue: ToyCues; ls?: number}> = ({t, ox, oy, kind = 'A', cue, ls = 1}) => {
  const pts = useMemo(() => { const a: {x: number; y: number; d: number; i: number}[] = [];
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = i * G1[0] + j * G2[0], y = i * G1[1] + j * G2[1], d = Math.hypot(x, y); if (d < R) a.push({x, y, d, i: a.length}); }
    return a; }, []);
  if (kind === 'C') return <ModuleToy t={t} ox={ox} oy={oy} cue={cue} />;
  const pin = (p: {d: number; i: number}) => smooth(u01(t, cue.pts + p.d / R * 0.7 + hash(p.i, 3) * 0.15, cue.pts + 0.35 + p.d / R * 0.7 + hash(p.i, 3) * 0.15));
  const bs = smooth(u01(t, cue.basis, cue.basis + 0.6));
  // the discrete Gaussian: width narrows from 230 to 38 px across the sampling window; weight per point
  const su = u01(t, cue.sample, cue.found), sig = 230 - 192 * smooth(su), on = t >= cue.sample;
  const fd = snap(u01(t, cue.found, cue.found + 0.3));
  const tgt = [2 * G1[0] + 1 * G2[0] + 17, 2 * G1[1] + 1 * G2[1] - 13];   // B: a public point near the lattice point 2·g1 + g2
  return <g transform={`translate(${ox},${oy})`}>
    {/* the lattice */}
    {pts.map((p) => { const o = pin(p); if (o <= 0) return null;
      const w = on && kind === 'A' ? Math.exp(-(p.d * p.d) / (2 * sig * sig)) : 0;
      return <g key={p.i} opacity={o}>
        {w > 0.02 && p.d > 0 && <circle cx={p.x} cy={p.y} r={4 + 14 * w} fill={INKS[1]} opacity={0.18 + 0.5 * w} />}
        <rect x={p.x - 3.5} y={p.y - 3.5} width={7} height={7} fill="#AFB7C2" />
      </g>; })}
    {/* the Gaussian's samples: a few flashes each frame-window, drawn with that weight (deterministic per 0.12 s) */}
    {kind === 'A' && on && t < cue.found + 0.4 && [...Array(5).keys()].map((k) => {
      const ep = Math.floor(t / 0.12), r = hash(ep, k), pick = pts.filter((p) => p.d > 0)[Math.floor(hash(ep, k + 9) * (pts.length - 1))];
      if (!pick || r > Math.exp(-(pick.d * pick.d) / (2 * sig * sig)) + 0.08) return null;
      return <rect key={k} x={pick.x - 7} y={pick.y - 7} width={14} height={14} fill={INKS[1]} />;
    })}
    {/* the public basis: long and skewed */}
    {bs > 0 && <g opacity={bs}>
      <line x1={0} y1={0} x2={B1[0] * bs} y2={B1[1] * bs} stroke="#AFB7C2" strokeWidth={3} />
      <line x1={0} y1={0} x2={B2[0] * bs} y2={B2[1] * bs} stroke="#AFB7C2" strokeWidth={3} />
      <rect x={B1[0] - 6} y={B1[1] - 6} width={12} height={12} fill="#AFB7C2" /><rect x={B2[0] - 6} y={B2[1] - 6} width={12} height={12} fill="#AFB7C2" />
    </g>}
    {kind === 'B' ? <>
      <Lbl x={-R + 10} y={R + 60} z={20 * ls} o={smooth(u01(t, cue.pts, cue.pts + 0.5))} c={MIST} s="a lattice: whole-number mixes of two arrows" />
      <Lbl x={-R + 10} y={R + 60 + 30 * ls} z={20 * ls} o={bs} c="#AFB7C2" s="public: a long, skewed basis" />
    </> : <>
      <Lbl x={-R + 10} y={-R - 30} o={smooth(u01(t, cue.pts, cue.pts + 0.5))} c={MIST} s="a lattice: every whole-number mix of two arrows" />
      <Lbl x={B2[0] - 10} y={B2[1] + 40} o={bs} c="#AFB7C2" a="end" s="the public key: long, skewed arrows" />
    </>}
    {kind === 'A' && fd > 0 && <g opacity={fd}>
      <line x1={0} y1={0} x2={G1[0]} y2={G1[1]} stroke={INKS[1]} strokeWidth={5} /><rect x={G1[0] - 8} y={G1[1] - 8} width={16} height={16} fill={INKS[1]} />
      <line x1={0} y1={0} x2={G2[0]} y2={G2[1]} stroke={INKS[1]} strokeWidth={5} /><rect x={G2[0] - 8} y={G2[1] - 8} width={16} height={16} fill={INKS[1]} />
      <Lbl x={G1[0] + 22} y={G1[1] - 18} o={1} c={INKS[1]} s="the secret: short arrows" />
    </g>}
    {kind === 'A' && on && t < cue.found + 0.3 && <Lbl x={-R + 10} y={R + 44} o={1 - u01(t, cue.found, cue.found + 0.3)} c={INKS[1]} s="the attack: samples that crowd toward the short ones" />}
    {kind === 'B' && <g opacity={smooth(u01(t, cue.sample, cue.sample + 0.5))}>
      <circle cx={tgt[0] - 17} cy={tgt[1] + 13} r={30} fill="none" stroke={INKS[2]} strokeWidth={2} />
      <rect x={tgt[0] - 7} y={tgt[1] - 7} width={14} height={14} fill={INKS[2]} />
      <line x1={tgt[0]} y1={tgt[1]} x2={tgt[0] - 17} y2={tgt[1] + 13} stroke={INKS[2]} strokeWidth={2} />
      <Lbl x={-R + 10} y={R + 60 + 60 * ls} z={20 * ls} o={1} c={INKS[2]} s="public: a point near the lattice" />
      <Lbl x={-R + 10} y={R + 60 + 90 * ls} z={20 * ls} o={1} c={INKS[2]} s="secret: which point it hides near" />
      <Lbl x={-R + 10} y={R + 60 + 120 * ls} z={20 * ls} o={1} c={MIST} s="real keys: hundreds of dimensions" />
    </g>}
    <Lbl x={-R + 10} y={R + 76} o={kind === 'B' ? 0 : smooth(u01(t, cue.note, cue.note + 0.5))} c={MIST} s="easy to see in 2 dimensions · encryption uses hundreds" />
  </g>;
};

// 'C': b = A·s + e, ML-KEM-768 (FIPS 203): module rank k = 3, polynomials of 256 coefficients mod q = 3329.
// Each polynomial is a strip of 64 bars (a quarter of its coefficients); A and b look uniform, s and e are small.
const ModuleToy: React.FC<{t: number; ox: number; oy: number; cue: ToyCues}> = ({t, ox, oy, cue}) => {
  const strip = (x: number, y: number, seed: number, small: boolean, w = 150, o = 1) => <g opacity={o}>
    <rect x={x} y={y} width={w} height={34} fill="none" stroke="#4A4F55" strokeWidth={1} />
    {[...Array(64).keys()].map((i) => { const v = small ? Math.round((hash(seed, i) - 0.5) * 4) / 2 : hash(seed, i) * 2 - 1;
      return <rect key={i} x={x + 2 + i * (w - 4) / 64} y={y + 17 - Math.max(0, v) * 15} width={(w - 4) / 64 - 0.6} height={Math.max(1, Math.abs(v) * 15)} fill={small ? INKS[1] : '#AFB7C2'} />; })}
  </g>;
  const a = smooth(u01(t, cue.pts, cue.pts + 0.6)), s = smooth(u01(t, cue.basis, cue.basis + 0.6)), e = smooth(u01(t, cue.sample, cue.sample + 0.6));
  const X0 = -300, Y0 = -150, gap = 44;
  return <g transform={`translate(${ox},${oy})`}>
    <Lbl x={X0} y={Y0 - 50} o={a} c={MIST} s="ML-KEM-768, the lattice scheme in today's logins" />
    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <g key={`${r}${c}`}>{strip(X0 + c * 160, Y0 + r * gap, r * 3 + c + 1, false, 150, a)}</g>))}
    <text x={X0 + 490} y={Y0 + 62} fill={WHITE} opacity={s} fontFamily={F_MACHINE} fontSize={26}>·</text>
    {[0, 1, 2].map((r) => <g key={r}>{strip(X0 + 520, Y0 + r * gap, 40 + r, true, 110, s)}</g>)}
    <text x={X0 + 640} y={Y0 + 62} fill={WHITE} opacity={e} fontFamily={F_MACHINE} fontSize={26}>+</text>
    {[0, 1, 2].map((r) => <g key={r}>{strip(X0 + 665, Y0 + r * gap, 60 + r, true, 110, e)}</g>)}
    <Lbl x={X0 + 225} y={Y0 + 160} o={a} c="#AFB7C2" a="middle" s="A: public, random-looking" />
    <Lbl x={X0 + 575} y={Y0 + 160} o={s} c={INKS[1]} a="middle" s="s: secret, small" />
    <Lbl x={X0 + 720} y={Y0 + 160} o={e} c={INKS[1]} a="middle" s="e: small noise" />
    <Lbl x={X0} y={Y0 + 230} o={e} c={WHITE} s="b = A·s + e is published; finding s from b is a lattice problem" />
    <Lbl x={X0} y={Y0 + 262} o={e} c={MIST} s="3 × 3 polynomials · 256 coefficients each · modulo 3,329" />
    <Lbl x={X0} y={Y0 + 294} o={smooth(u01(t, cue.note, cue.note + 0.5))} c={MIST} s="module lattices: the second family in the paper's title" />
  </g>;
};
