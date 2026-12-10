// Paper beats for P2A, in the Part One paper style (sectionA/PaperPages): real pages laid on a dark table under one raking
// light, camera keyframes, a standard yellow fluorescent highlighter landing on the narrator's word, every highlighted line
// fully in frame, no blur. Pages here can be any height (web pages are printed to their own length).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut, FPS} from '../lib/theme';
import {Caption, u01} from './kit';

const PW = 1800;
type Hl = {x: number; y: number; w: number; h: number; t: number; d: number};   // page px (1800-wide page); Part time it starts, sweep (s)
type Page = {src: string; ph: number; x: number; y: number; w: number; rot: number; hl?: Hl[]};
type Cam = {t: number; x: number; y: number; k: number};                         // Part time: centre (x, y) at scale k
type Cap = {t0: number; t1: number; s: string};

const PageEl: React.FC<{p: Page; t: number}> = ({p, t}) => {
  const k = p.w / PW;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.ph * k, transform: `rotate(${p.rot}deg)`,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      const u = easeInOut(u01(t, h.t, h.t + h.d));
      return <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 5) * k, width: (h.w + 16) * k * u, height: (h.h + 10) * k,
        background: 'rgba(255,238,0,0.55)', mixBlendMode: 'multiply', borderRadius: 4 * k}} />;
    })}
  </div>;
};
const camStyle = (cam: Cam[], t: number): React.CSSProperties => {
  let i = 0; while (i < cam.length - 2 && t > cam[i + 1].t) i++;
  const a = cam[i], b = cam[i + 1], u = easeInOut(u01(t, a.t, b.t));
  const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, k = a.k + (b.k - a.k) * u;
  return {transform: `translate(${960 - x * k}px, ${540 - y * k}px) scale(${k})`, transformOrigin: '0 0'};
};
const Table: React.FC<{at: number; pages: Page[]; cam: Cam[]; caps: Cap[]}> = ({at, pages, cam, caps}) => {
  const t = at + useCurrentFrame() / FPS;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={camStyle(cam, t)}>{pages.map((p, i) => <PageEl key={i} p={p} t={t} />)}</AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {caps.map((c, i) => t >= c.t0 && t < c.t1 && <Caption key={i} t={c.s} o={Math.min(u01(t, c.t0, c.t0 + 0.4), 1 - u01(t, c.t1 - 0.3, c.t1))} shade />)}
  </AbsoluteFill>;
};

// P2-013a (98.93 -> 112.43): Anthropic's four lattice papers (November 2026, the formal-math repository), the first on top.
// The camera starts on the pile while "the same abilities… gave a preview" plays, settles on paper 1's head: "November 2026"
// lights on "end of November" (107.26), the title on "a new theoretical way" (110.42).
// Page 1 box coordinates come from pdftotext -bbox (points x 1800/612).
const L = 2329;
export const PaperLattice: React.FC<{at: number}> = ({at}) => <Table at={at}
  pages={[
    {src: 'p2a/paper_lattice_4.png', ph: L, x: 1180, y: 120, w: 760, rot: 6},
    {src: 'p2a/paper_lattice_3.png', ph: L, x: -60, y: 260, w: 760, rot: -7},
    {src: 'p2a/paper_lattice_2.png', ph: L, x: 960, y: -260, w: 780, rot: -3.5},
    {src: 'p2a/paper_lattice_p1.png', ph: L, x: 420, y: 40, w: 980, rot: 1.2, hl: [
      {x: 760, y: 597, w: 231, h: 31, t: 107.26, d: 0.7},                 // November 2026
      {x: 399, y: 370, w: 953, h: 44, t: 110.42, d: 0.9},                 // Galactic quasi-polynomial quantum algorithms
      {x: 557, y: 434, w: 636, h: 44, t: 111.33, d: 0.7}]}]}            // for integral and module lattices
  cam={[{t: 98.93, x: 900, y: 560, k: 0.78}, {t: 105.13, x: 905, y: 330, k: 1.05}, {t: 108.13, x: 912, y: 262, k: 1.42}, {t: 112.43, x: 912, y: 262, k: 1.52}]}
  caps={[{t0: 99.73, t1: 112.43, s: 'Anthropic · four papers on lattice problems, November 2026 · github.com/anthropics/formal-math · the attacks are theoretical ("not practical for the parameter sets of ML-KEM")'}]}
/>;

// P2-015 (120.83 -> 146.93): ONE chronological paper sequence, a slow pan left to right across the table.
// 1. The government's joint statement (ONCD, NSA, CISA; 2 Dec 2026; the PDF on whitehouse.gov): the date on "Days later",
//    the three agencies as the narrator names them, "do not present an immediate and widespread threat" on "no immediate,
//    widespread threat", "to expeditiously upgrade our digital infrastructure" on "hurry their move".
// 2. The labs' own statement (Anthropic and OpenAI, 5 Dec): "Anthropic and OpenAI" on "two leading American labs",
//    "We have restricted access to these findings" on "pause that line of research" (the NYT report itself is cited, not shown).
// 3. The industry statement (2 Dec): the nine names on "major tech companies", "We strongly support the" on "backing".
// Boxes: pdftotext -bbox for the PDF (points x 1800/612); the web pages' own DOM rects (CDP getClientRects, 2x).
const GW = 900, GK = GW / PW, GX0 = 0, GY0 = 0;
const NW = 860, NK = NW / PW, NX = 990, NY = 70;
const LW = 820, LK = LW / PW, LX = 1950, LY = 60, RW = 820, RK = RW / PW, RX = 2870, RY = 120;
export const PaperStatements: React.FC<{at: number}> = ({at}) => <Table at={at}
  pages={[
    {src: 'p2a/paper_wh_dec2_p2.png', ph: L, x: GX0 + 60, y: GY0 + 120, w: GW, rot: 3},
    {src: 'p2a/paper_wh_dec2_p1.png', ph: L, x: GX0, y: GY0, w: GW, rot: -0.8, hl: [
      {x: 212, y: 386, w: 259, h: 39, t: 120.98, d: 0.45},                // December 2, 2026
      {x: 212, y: 194, w: 511, h: 39, t: 121.9, d: 0.5},                 // NATIONAL SECURITY AGENCY
      {x: 212, y: 147, w: 749, h: 39, t: 122.7, d: 0.7},                 // OFFICE OF THE NATIONAL CYBER DIRECTOR
      {x: 212, y: 241, w: 1027, h: 39, t: 124.54, d: 0.9},                // CYBERSECURITY AND INFRASTRUCTURE SECURITY AGENCY
      {x: 747, y: 1871, w: 817, h: 39, t: 127.5, d: 0.9}, {x: 212, y: 1918, w: 194, h: 39, t: 128.4, d: 0.35},   // do not present an immediate and widespread threat …
    ]},
    // NSA press release, 2 Dec (nsa.gov, captured by the sourcing pass): "NSA advises National Security Systems (NSS) owners,
    // operators, and vendors to immediately accelerate the transition to post-quantum cryptography (PQC)." from "operators"
    {src: 'p2a/paper_nsa_dec2.png', ph: 1707, x: NX, y: NY, w: NW, rot: 1.2, hl: [
      {x: 349, y: 566, w: 1314, h: 33, t: 131.1, d: 2.7}, {x: 90, y: 607, w: 577, h: 33, t: 133.9, d: 0.7}]},
    {src: 'p2a/paper_labs_dec5.png', ph: 2900, x: LX, y: LY, w: LW, rot: -1.5, hl: [
      {x: 364, y: 1026, w: 330, h: 40, t: 139.26, d: 0.6},                // "Anthropic and OpenAI"
      {x: 1174, y: 2535, w: 129, h: 40, t: 140.94, d: 0.25}, {x: 364, y: 2585, w: 512, h: 40, t: 141.19, d: 0.6}]},   // We have restricted access to these findings
    {src: 'p2a/paper_companies_dec2.png', ph: 1629, x: RX, y: RY, w: RW, rot: 2, hl: [
      {x: 710, y: 976, w: 581, h: 40, t: 142.94, d: 0.5}, {x: 364, y: 1026, w: 678, h: 40, t: 143.43, d: 0.55},       // the nine companies
      {x: 364, y: 1116, w: 367, h: 40, t: 145.78, d: 0.45}]}]}                                                       // We strongly support the
  cam={[{t: 120.83, x: GX0 + 450, y: GY0 + 175, k: 1.62}, {t: 125.43, x: GX0 + 455, y: GY0 + 185, k: 1.66},
    {t: 127.13, x: GX0 + 455, y: GY0 + 960, k: 1.6}, {t: 129.53, x: GX0 + 458, y: GY0 + 975, k: 1.63},
    {t: 130.83, x: NX + 430, y: NY + 560 * NK, k: 1.55}, {t: 135.53, x: NX + 435, y: NY + 575 * NK, k: 1.6},
    {t: 137.53, x: LX + 400, y: LY + 1026 * LK, k: 1.55}, {t: 139.43, x: LX + 405, y: LY + 1026 * LK + 10, k: 1.58},
    {t: 140.53, x: LX + 410, y: LY + 2560 * LK - 60, k: 1.5}, {t: 142.13, x: LX + 420, y: LY + 2560 * LK - 70, k: 1.52},
    {t: 142.83, x: RX + 420, y: RY + 1040 * RK + 20, k: 1.5}, {t: 146.93, x: RX + 420, y: RY + 1070 * RK + 20, k: 1.6}]}
  caps={[{t0: 121.03, t1: 129.93, s: 'Joint statement by ONCD, NSA and CISA, 2 Dec 2026 (whitehouse.gov)'},
    {t0: 130.53, t1: 136.13, s: 'NSA press release, 2 Dec 2026 (nsa.gov)'},
    {t0: 136.53, t1: 142.43, s: 'The NSA request was reported by The New York Times (Dec 2026) · the labs\' joint statement, anthropic.com, 5 Dec 2026'},
    {t0: 142.63, t1: 146.93, s: 'Joint statement on transition to post-quantum cryptography · Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle · 2 Dec 2026'}]}
/>;
