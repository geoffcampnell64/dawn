// L75 "Gene drives, which spread a trait through a whole wild population, wait until designs that limit themselves or can be
// reversed have been proven." (31.24 -> 38.24 s from the start of L75)
// Three-step build (Geoff, 11 Dec), one idea per clause, rows added to one frame (never cut away):
//   1 a normal trait: about half the offspring inherit it, so in a big wild population it stays rare
//   2 a gene drive: nearly every offspring inherits it, so it floods the population within a few generations ("whole wild population")
//   3 "wait until ... limit themselves" (it spreads, then fades out) / "or can be reversed" (a second drive restores the population),
//     with "confined to labs" stated. Only "gene drive" appears on screen as a term. Schematic: 24 mosquitoes stand for a population.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Lab, MIST, PAPER, Source, fade, hash, smooth, snap, u01} from './kit';

const TRAIT = INKS[1], WILD = '#4a515e', UNDO = '#3FA7C9';
const N = 24, COLS = 6;
// carriers per generation (of 24), and for the reversible row the generation where the second drive takes over
type Row = {key: string; label: string; sub: string; n: number[]; undo?: number[]; y: number; at: number; step: number; end: string};
const ROWS: Row[] = [
  {key: 'normal', label: 'a normal trait', sub: 'about half the offspring inherit it', n: [1, 1, 2, 1, 1, 1], y: 230, at: 31.0, step: 0.17, end: 'stays rare'},
  {key: 'drive', label: 'a gene drive', sub: 'nearly every offspring inherits it', n: [1, 3, 7, 14, 21, 24], y: 410, at: 32.15, step: 0.33, end: 'the whole population'},
  {key: 'limit', label: 'designed to limit itself', sub: 'spreads, then fades out', n: [1, 7, 14, 9, 3, 0], y: 640, at: 35.4, step: 0.2, end: 'gone'},
  {key: 'undo', label: 'designed to be reversed', sub: 'a second drive undoes it', n: [1, 9, 20, 24, 9, 0], undo: [0, 0, 0, 0, 15, 0], y: 820, at: 36.8, step: 0.2, end: 'restored'},
];
const X0 = 690, DX = 165, R = 8.5, G = 23;                           // first column x, column step, dot radius, dot pitch

// which of the 24 dots carry the trait: a fixed random order, so carriers grow (and shrink) in place
const ORDER = Array.from({length: N}, (_, i) => i).sort((a, b) => hash(a, 7) - hash(b, 7));

const Cluster: React.FC<{cx: number; cy: number; n: number; undo: number; o: number}> = ({cx, cy, n, undo, o}) => <g opacity={o}>
  {Array.from({length: N}, (_, i) => {
    const r = ORDER.indexOf(i), col = i % COLS, row = Math.floor(i / COLS);
    const c = r < undo ? UNDO : r < undo + n ? TRAIT : WILD;
    return <circle key={i} cx={cx + (col - (COLS - 1) / 2) * G} cy={cy + (row - 1.5) * G} r={R} fill={c} />;
  })}
</g>;

export const GeneDrive: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  const dimTop = smooth(u01(t, 34.84, 35.3));                        // "wait until": the first two rows step back
  const labs = smooth(u01(t, 34.9, 35.3)), proven = smooth(u01(t, 38.0, 38.4));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {/* generation header */}
      <g opacity={fade(t, 31.0, 31.3)}>
        <text x={X0 - 60} y={150} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="end">generation</text>
        {[1, 2, 3, 4, 5, 6].map((g, i) => <text key={g} x={X0 + i * DX} y={150} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{g}</text>)}
      </g>
      {ROWS.map((r) => {
        const show = fade(t, r.at, r.at + 0.25);
        if (show <= 0) return null;
        const o = r.key === 'normal' || r.key === 'drive' ? 1 - 0.6 * dimTop : 1;
        return <g key={r.key} opacity={o}>
          {r.n.map((n, i) => {
            const g = snap(u01(t, r.at + 0.15 + i * r.step, r.at + 0.35 + i * r.step));
            if (g <= 0) return null;
            const pct = Math.round((n / N) * 100);
            return <g key={i}>
              <Cluster cx={X0 + i * DX} cy={r.y} n={n} undo={r.undo?.[i] ?? 0} o={g} />
              <text x={X0 + i * DX} y={r.y + 68} fill={n > 0 ? TRAIT : MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle" opacity={g}>{pct}%</text>
              {i < r.n.length - 1 && <text x={X0 + i * DX + DX / 2} y={r.y + 7} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle" opacity={g * 0.6}>›</text>}
            </g>;
          })}
          <text x={X0 + (r.n.length - 1) * DX + 92} y={r.y + 8} fill={r.key === 'drive' ? TRAIT : PAPER} fontFamily={F_MACHINE} fontSize={22}
            opacity={fade(t, r.at + 0.35 + (r.n.length - 1) * r.step, r.at + 0.6 + (r.n.length - 1) * r.step)}>{r.end}</text>
        </g>;
      })}
      {/* the second drive arrives in the reversible row: a cool ring on generation 5 */}
      <g opacity={fade(t, 37.75, 37.95)}>
        <rect x={X0 + 4 * DX - 82} y={ROWS[3].y - 56} width={164} height={112} fill="none" stroke={UNDO} strokeWidth={2} strokeDasharray="6 5" />
      </g>
      {/* "have been proven": a bracket over the two safe designs */}
      <g opacity={proven}>
        <path d={`M ${X0 - 120} ${ROWS[2].y - 60} h -14 V ${ROWS[3].y + 60} h 14`} fill="none" stroke={PAPER} strokeWidth={2} />
      </g>
    </svg>
    {ROWS.map((r) => {
      const show = fade(t, r.at, r.at + 0.25), o = r.key === 'normal' || r.key === 'drive' ? 1 - 0.6 * dimTop : 1;
      return <React.Fragment key={r.key}>
        <Lab x={110} y={r.y - 42} t={r.label} size={r.key === 'drive' ? 42 : 32} c={r.key === 'drive' ? TRAIT : PAPER} o={show * o} />
        <Lab x={110} y={r.y + 10} t={r.sub} size={21} mono c={MIST} o={show * o} />
      </React.Fragment>;
    })}
    <Lab x={110} y={ROWS[3].y + 92} t="proven first, before any release" size={26} c={PAPER} o={proven} />
    <div style={{position: 'absolute', right: 110, top: 60, padding: '8px 14px', border: `2px solid ${PAPER}`, fontFamily: F_MACHINE, fontSize: 22, color: PAPER,
      opacity: labs, background: 'rgba(0,0,0,0.6)'}}>today: confined to labs and indoor cages</div>
    <Source t="Schematic: 24 dots stand for a wild population. Caged mosquitoes: Kyrou et al., Nature Biotechnology 2018 (drive in every mosquito within 7–11 generations); Hammond et al., Nature Communications 2021. No gene drive has been released in the wild." />
  </AbsoluteFill>;
};
