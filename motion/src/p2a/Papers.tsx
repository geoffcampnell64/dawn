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

// P2-013a (99.4 -> 112.9): Anthropic's four lattice papers (November 2026, the formal-math repository), the first on top.
// The camera starts on the pile while "the same abilities… gave a preview" plays, settles on paper 1's head: "November 2026"
// lights on "end of November" (107.73), the title on "a new theoretical way" (110.89).
// Page 1 box coordinates come from pdftotext -bbox (points x 1800/612).
const L = 2329;
export const PaperLattice: React.FC<{at: number}> = ({at}) => <Table at={at}
  pages={[
    {src: 'p2a/paper_lattice_4.png', ph: L, x: 1180, y: 120, w: 760, rot: 6},
    {src: 'p2a/paper_lattice_3.png', ph: L, x: -60, y: 260, w: 760, rot: -7},
    {src: 'p2a/paper_lattice_2.png', ph: L, x: 960, y: -260, w: 780, rot: -3.5},
    {src: 'p2a/paper_lattice_p1.png', ph: L, x: 420, y: 40, w: 980, rot: 1.2, hl: [
      {x: 760, y: 597, w: 231, h: 31, t: 107.73, d: 0.7},                 // November 2026
      {x: 399, y: 370, w: 953, h: 44, t: 110.89, d: 0.9},                 // Galactic quasi-polynomial quantum algorithms
      {x: 557, y: 434, w: 636, h: 44, t: 111.8, d: 0.7}]}]}            // for integral and module lattices
  cam={[{t: 99.4, x: 900, y: 560, k: 0.78}, {t: 105.6, x: 905, y: 330, k: 1.05}, {t: 108.6, x: 912, y: 262, k: 1.42}, {t: 112.9, x: 912, y: 262, k: 1.52}]}
  caps={[{t0: 100.2, t1: 112.9, s: 'Anthropic · four papers on lattice problems, November 2026 · github.com/anthropics/formal-math · the attacks are theoretical ("not practical for the parameter sets of ML-KEM")'}]}
/>;

// P2-015b (136.9 -> 147.4): the labs' own statement (Anthropic and OpenAI, 5 Dec) on the left, the industry statement (2 Dec)
// on the right; the camera travels left to right. "two leading American labs" -> "Anthropic and OpenAI" (139.73);
// "pause that line of research" -> "We have restricted access to these findings…" (141.41); "major tech companies" -> the
// nine names (143.41); "backing the upgrade" -> "We strongly support the guidance" (146.25). Phrase boxes come from the
// page's own DOM (tools: CDP getClientRects at 2x).
const LW = 820, LK = LW / PW, RW = 820, RK = RW / PW, LX = 120, LY = 40, RX = 1010, RY = 120;
export const PaperStatements: React.FC<{at: number}> = ({at}) => <Table at={at}
  pages={[
    {src: 'p2a/paper_labs_dec5.png', ph: 2900, x: LX, y: LY, w: LW, rot: -1.5, hl: [
      {x: 364, y: 1026, w: 330, h: 40, t: 139.73, d: 0.6},                // "Anthropic and OpenAI"
      {x: 1174, y: 2535, w: 129, h: 40, t: 141.41, d: 0.25}, {x: 364, y: 2585, w: 512, h: 40, t: 141.66, d: 0.6}]},   // We have restricted access to these findings
    {src: 'p2a/paper_companies_dec2.png', ph: 1629, x: RX, y: RY, w: RW, rot: 2, hl: [
      {x: 710, y: 976, w: 581, h: 40, t: 143.41, d: 0.5}, {x: 364, y: 1026, w: 678, h: 40, t: 143.9, d: 0.55},       // the nine companies
      {x: 364, y: 1116, w: 367, h: 40, t: 146.25, d: 0.45}]}]}                                                       // We strongly support the
  cam={[{t: 136.9, x: LX + 400, y: LY + 520 * LK + 120, k: 1.3}, {t: 139.0, x: LX + 400, y: LY + 1026 * LK, k: 1.55},
    {t: 140.6, x: LX + 410, y: LY + 2560 * LK - 60, k: 1.5}, {t: 142.6, x: LX + 420, y: LY + 2560 * LK - 80, k: 1.5},
    {t: 143.3, x: RX + 420, y: RY + 1040 * RK + 20, k: 1.5}, {t: 147.4, x: RX + 420, y: RY + 1070 * RK + 20, k: 1.6}]}
  caps={[{t0: 137.0, t1: 142.9, s: 'The NSA request was reported by The New York Times (Dec 2026) · the labs\' joint statement, anthropic.com, 5 Dec 2026'},
    {t0: 143.1, t1: 147.4, s: 'Joint statement on transition to post-quantum cryptography · Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle · 2 Dec 2026'}]}
/>;
