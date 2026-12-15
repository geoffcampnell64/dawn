// A18-good (L13 r7 re-take, 11 Dec): "In 1965 the mathematician I. J. Good called a loop like this an intelligence explosion. It is the
// idea behind what most people now call the singularity." A QUOTATION CARD in the paper beats' style (PaperPages.tsx: a page on the dark
// table under one raking light, a slow camera, the fluorescent highlighter landing as the narrator says it).
// No freely licensed scan of the printed paper could be used (the Advances in Computers volume is in-copyright, Academic Press/Elsevier;
// the Internet Archive copies are lend-only; the hosts of other copies are not reachable from this environment), so the page is TYPESET,
// not a facsimile, and the caption says so: the paper's title and byline as printed (Trinity College, Oxford, and the Atlas Computer
// Laboratory, Chilton), then the famous passage from section 2 (p. 33), word for word.
// Shot clock 0 = L13 15.0 s. Words (s into the shot): "nineteen sixty-five" 0.32 · "Good" 2.92 · "intelligence" 4.36 · "explosion" 5.16 ·
// "idea" 6.84 · "singularity" 9.00 (ends 10.28; the shot ends 10.2 on the cut back to the loop, just before "Its").
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource/permanent-marker/400.css';
import {easeInOut, F_NARRATOR, FPS} from '../lib/theme';
import {HandHighlight} from '../lib/handHighlight';
import {compClock} from './warpA';

const fontWait = delayRender('newsreader roman');
Promise.all(['400 32px "Newsreader Variable"', '600 32px "Newsreader Variable"', 'italic 400 32px "Newsreader Variable"', '400 80px "Permanent Marker"'].map((f) => document.fonts.load(f)))
  .then(() => continueRender(fontWait), () => continueRender(fontWait));

const SERIF = '"Newsreader Variable", Georgia, serif';
const PW = 1150, PH = 1488;                                  // the page, in stage px (letter proportions)
const PAGE = {x: 385, y: 40, rot: -1.4};                     // on the table
type Cam = {t: number; x: number; y: number; k: number};     // centre on page point (x, y) at scale k
// paced narration (12 Dec): the times here are on the old take's shot clock; wG maps them onto the paced cut (warpA.ts)
const wG = compClock('A18-good');
const CAM: Cam[] = [
  {t: 0, x: 575, y: 300, k: 1.30}, {t: wG(2.6), x: 575, y: 330, k: 1.38},       // the title and byline: "1965 ... I. J. Good"
  {t: wG(3.9), x: 575, y: 905, k: 1.62}, {t: wG(6.4), x: 575, y: 915, k: 1.70},     // down to the passage before "intelligence"
  {t: wG(7.6), x: 575, y: 995, k: 1.60}, {t: wG(8.8), x: 575, y: 1030, k: 1.50}, {t: wG(10.3), x: 575, y: 1032, k: 1.52},  // ease back so the
];                                                                                  // whole passage and the word under it fit above y 880
const HL0 = wG(4.30), HL1 = wG(4.30 + 1.25);
// v8 (Geoff 15 Dec: "when we have the paper about the singularity, could we render the word singularity in big text on theme"):
// on "singularity" the page dims and the word is set large in the film's title type (Archivo, wide, heavy), held to the cut.
const SING0 = wG(8.80), SING1 = wG(9.15);                // the highlighter sweeps over "intelligence explosion" 
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const camAt = (s: number) => {
  let i = 0; while (i < CAM.length - 2 && s > CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], u = easeInOut(clamp01((s - a.t) / (b.t - a.t)));
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u};
};

// the film's highlighter (PaperPages.tsx): fluorescent yellow, a little wider than the type, sweeping left to right
// visual tells F1 (14 Dec): a chisel-tip stroke (lib/handHighlight, fitted to the span) replaces the CSS background box; the same
// box as before (92 % of the line, sitting at 60 %), the ink under the type (multiply)
const Hl: React.FC<{p: number; children: React.ReactNode}> = ({p, children}) => <span style={{whiteSpace: 'nowrap', padding: '0 6px', margin: '0 -6px', position: 'relative'}}>
  <span style={{position: 'absolute', left: 0, right: 0, top: '6%', bottom: '2%'}}><HandHighlight w={380} h={45} u={clamp01(p)} seed={4301} color="255,234,0" alpha={0.62} fit /></span>
  <span style={{position: 'relative'}}>{children}</span></span>;

export const GoodCard: React.FC = () => {
  const s = useCurrentFrame() / FPS, c = camAt(s);
  const a = PAGE.rot * Math.PI / 180, dx = c.x - PW / 2, dy = c.y - PH / 2;        // the camera's page point on the stage, with the page's tilt
  const sx = PAGE.x + PW / 2 + dx * Math.cos(a) - dy * Math.sin(a), sy = PAGE.y + PH / 2 + dx * Math.sin(a) + dy * Math.cos(a);
  const hl = (Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS - HL0) / (HL1 - HL0);   // C4: the sweep on twos
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(${960 - sx * c.k}px, ${540 - sy * c.k}px) scale(${c.k})`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: PAGE.x, top: PAGE.y, width: PW, height: PH, transform: `rotate(${PAGE.rot}deg)`, background: '#F1ECE0',
        boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)', fontFamily: SERIF, color: '#1C1A17', filter: 'brightness(0.95) contrast(1.03)'}}>
        <div style={{position: 'absolute', left: 120, right: 120, top: 92, display: 'flex', justifyContent: 'space-between', fontSize: 21, fontStyle: 'italic', color: '#4A453D'}}>
          <span>Advances in Computers, Volume 6</span><span>Academic Press, 1965</span></div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 128, borderTop: '1.5px solid #4A453D'}} />
        <div style={{position: 'absolute', left: 100, right: 100, top: 196, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{fontSize: 35, fontWeight: 600, letterSpacing: '0.05em', lineHeight: 1.4, whiteSpace: 'nowrap'}}>SPECULATIONS CONCERNING THE FIRST<br />ULTRAINTELLIGENT MACHINE</div>
          <div style={{marginTop: 34, fontSize: 26, letterSpacing: '0.16em'}}>IRVING JOHN GOOD</div>
          <div style={{marginTop: 16, fontSize: 23, fontStyle: 'italic', lineHeight: 1.45, color: '#3A362F'}}>
            Trinity College, Oxford, England<br />and Atlas Computer Laboratory, Chilton, Berkshire, England</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontSize: 30, letterSpacing: '0.6em', color: '#6A6458'}}>· · ·</div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 640, fontSize: 25, fontStyle: 'italic', color: '#3A362F'}}>
          2. Ultraintelligent Machines and Their Value <span style={{fontStyle: 'normal', fontSize: 21, color: '#6A6458', marginLeft: 14}}>(p. 33)</span></div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 700, fontSize: 31, lineHeight: 1.58, textAlign: 'justify', textIndent: '1.6em', hyphens: 'none'}}>
          Let an ultraintelligent machine be defined as a machine that can far surpass all the intellectual activities of any man however clever.
          Since the design of machines is one of these intellectual activities, an ultraintelligent machine could design even better machines;
          there would then unquestionably be an <Hl p={hl}>“intelligence explosion,”</Hl> and the intelligence of man would be left far behind.
          Thus the first ultraintelligent machine is the last invention that man need ever make, provided that the machine is docile enough to
          tell us how to keep it under control.</div>
        {/* v8 (Geoff 15 Dec): SINGULARITY handwritten on the page in black marker under the passage, from its left margin, written on
            letter by letter as the narrator says it (each letter wiped in left to right with a soft pen edge; a little rotation, size and
            baseline wobble per letter so it reads as a hand, not a font); ink on the paper (multiply), no dim, the page stays readable */}
        <div style={{position: 'absolute', left: 112, top: 1150, display: 'flex', alignItems: 'baseline', fontFamily: '"Permanent Marker", cursive',
          fontSize: 92, lineHeight: 1, color: '#15120E', mixBlendMode: 'multiply', filter: 'blur(0.35px)', transform: 'rotate(-1.8deg)', transformOrigin: '0 50%'}}>
          {'SINGULARITY'.split('').map((ch, i) => {
            const t0 = SING0 + i * 0.085, w = clamp01((s - t0) / 0.13), m = -30 + w * 160;   // pen position across the letter, %
            const r = Math.sin(i * 12.9898 + 4.1) * 43758.5453, j1 = r - Math.floor(r), j2 = (r * 7.31) - Math.floor(r * 7.31);
            return <span key={i} style={{display: 'inline-block', marginRight: -2 + j1 * 3, opacity: w > 0 ? 0.9 : 0,
              transform: `translateY(${(j2 - 0.5) * 7}px) rotate(${(j1 - 0.5) * 5}deg) scale(${0.95 + j2 * 0.1})`,
              WebkitMaskImage: `linear-gradient(100deg, #000 ${m - 18}%, transparent ${m}%)`, maskImage: `linear-gradient(100deg, #000 ${m - 18}%, transparent ${m}%)`}}>{ch}</span>;
          })}</div>
        <div style={{position: 'absolute', left: 120, right: 120, bottom: 86, borderTop: '1px solid #8A8476', paddingTop: 14, fontSize: 19, color: '#5A554B', textAlign: 'center'}}>
          I. J. Good, “Speculations Concerning the First Ultraintelligent Machine,” <i>Advances in Computers</i> 6 (1965), pp. 31–88</div>
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {/* v8 credits (audit A7): the grey source chip is cut; the card's own typeset footer cites Good (1965), and the full citation is in
        the description */}
  </AbsoluteFill>;
};
