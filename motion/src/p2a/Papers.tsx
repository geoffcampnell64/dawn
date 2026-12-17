// Paper beats for P2A, in the Part One paper style (sectionA/PaperPages): real pages laid on a dark table under one raking
// light, camera keyframes, a standard yellow fluorescent highlighter landing on the narrator's word, every highlighted line
// fully in frame, no blur. Pages here can be any height (web pages are printed to their own length).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut, FPS} from '../lib/theme';
import {HandHighlight, hlTwos} from '../lib/handHighlight';
import {Caption, EMB, MIST, W43, WHITE, smooth, snap, u01} from './kit';   // 12 Dec pacing: every Part time here (pre-11 Dec take) goes through W43
import {F_MACHINE} from '../lib/theme';
import {LatticeToy, ToyKind} from './LatticeToy';
import {FPage, FGroup, Focus, FocusPage, LiftOut, NOPUNCH, Region, TableDim, camTransform, focusAt, groupLines, pageToTable} from '../lib/paperFocus';

const PW = 1800;
type Hl = {x: number; y: number; w: number; h: number; t: number; d: number; xh?: number};   // page px (1800-wide page); Part time it starts, sweep (s); xh: NOPUNCH = light in place (v8, Geoff 15 Dec, paper survey G2)
type Page = {src: string; ph: number; x: number; y: number; w: number; rot: number; hl?: Hl[]};
type Cam = {t: number; x: number; y: number; k: number};                         // Part time: centre (x, y) at scale k
type Cap = {t0: number; t1: number; s: string};

const PageEl: React.FC<{p: Page; t: number; focus?: {i: number; pages: FPage[]; gs: FGroup[]; fo: Focus; camK: number}}> = ({p, t, focus}) => {
  const k = p.w / PW;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.ph * k, transform: `rotate(${p.rot}deg)`,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    {(() => { const body = <><Img src={staticFile(p.src)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      // visual tells F1 + C4 (14 Dec): a chisel-tip stroke (lib/handHighlight) on twos replaces the rounded box swept on easeInOut
      const u = u01(hlTwos(t), h.t, h.t + h.d);
      return u > 0 ? <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 5) * k, width: (h.w + 16) * k, height: (h.h + 10) * k}}>
        <HandHighlight w={(h.w + 16) * k} h={(h.h + 10) * k} u={u} seed={Math.round(h.x * 7 + h.y)} color="255,238,0" alpha={0.55} /></div> : null;
    })}</>;
    return focus ? <FocusPage page={focus.i} pages={focus.pages} gs={focus.gs} fo={focus.fo} camK={focus.camK}>{body}</FocusPage> : body; })()}
  </div>;
};
const camAt = (cam: Cam[], t: number) => {
  let i = 0; while (i < cam.length - 2 && t > cam[i + 1].t) i++;
  const a = cam[i], b = cam[i + 1], u = easeInOut(u01(t, a.t, b.t));
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u};
};
// v8 (Geoff 15 Dec, paper survey B12-B16): a camera keyframe that puts page point (px, py) at screen (sx, sy) at scale k
const frameOn = (p: FPage, px: number, py: number, sx: number, sy: number, k: number) => { const c = pageToTable(p, px, py); return {x: c.x - (sx - 960) / k, y: c.y - (sy - 540) / k, k}; };
// ---- batch 4: the episode's timeline (one fast sequence): a dated ruler across a dark band at the top of both paper shots.
// Each document drops onto its date as it lands in the narration; a warm bar runs from the first to the latest date.
// Dates: the lattice papers' repository was published 30 Nov 2026 (github.com/anthropics/formal-math, commit "Add lattices:
// four papers…", 30 Nov 00:51 UTC; the papers' own date line: "November 2026"); the statements' own dates (2 Dec, 2 Dec, 5 Dec, 2 Dec).
const DAYS = ['28 Nov', '29 Nov', '30 Nov', '1 Dec', '2 Dec', '3 Dec', '4 Dec', '5 Dec', '6 Dec', '7 Dec'];
const dx = (d: number) => 190 + d * 172;
type Ev = {t: number; day: number; label: string; n?: number};
const EVENTS: Ev[] = [                                                            // Part times on the take these shots were cut on
  {t: W43(107.26), day: 2, label: 'Anthropic: four lattice papers', n: 4},
  {t: W43(121.1), day: 4, label: 'ONCD, NSA and CISA: joint statement'},
  {t: W43(130.95), day: 4, label: 'NSA: advisory to system owners'},
  {t: W43(137.6), day: 7, label: 'Anthropic and OpenAI: joint statement'},
  {t: W43(143.8), day: 4, label: 'nine tech companies: joint statement'},
];
const STRIP_IN = W43(106.55), SUM_AT = W43(145.3);
const Timeline: React.FC<{t: number}> = ({t}) => {
  const o = smooth(u01(t, STRIP_IN, STRIP_IN + 0.5)); if (o <= 0) return null;
  const landed = EVENTS.filter((e) => t >= e.t), last = landed[landed.length - 1];
  // the cursor (latest date so far) eases between dates
  let cur = landed.length ? landed[0].day : 2;
  for (const e of landed) cur = Math.max(cur, e.day) === e.day ? cur + (e.day - cur) * smooth(u01(t, e.t, e.t + 0.6)) : cur;
  const LY = 62, mono = (x: number, y: number, txt: string, col: string, op: number, size = 18, anchor: 'start' | 'middle' = 'middle') =>
    <text x={x} y={y} fill={col} opacity={op} fontFamily={F_MACHINE} fontSize={size} textAnchor={anchor}>{txt}</text>;
  const perDay: Record<number, number> = {};
  const sum = smooth(u01(t, SUM_AT, SUM_AT + 0.4));
  return <svg width={1920} height={240} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
    <line x1={dx(0) - 40} x2={dx(9) + 40} y1={LY} y2={LY} stroke={MIST} strokeWidth={1.2} />
    {DAYS.map((d, i) => <g key={d}><line x1={dx(i)} x2={dx(i)} y1={LY - 6} y2={LY} stroke={MIST} />{mono(dx(i), LY - 16, d, MIST, 1)}</g>)}
    {landed.length > 0 && <rect x={dx(landed[0].day)} y={LY - 2} width={Math.max(0, dx(cur) - dx(landed[0].day))} height={4} fill={EMB.hot} />}
    {EVENTS.map((e, i) => {
      const j = (perDay[e.day] = (perDay[e.day] ?? -1) + 1), k = snap(u01(t, e.t, e.t + 0.3)); if (k <= 0) return null;
      const x = dx(e.day) - 8 + j * 20, y = LY + 6 - 26 * (1 - k), hot = last === e && sum < 1;
      return <g key={i} opacity={k}>{Array.from({length: e.n ?? 1}, (_, q) => <g key={q} transform={`translate(${x + q * 5} ${y + q * 3})`}>
        <rect width={15} height={20} fill={hot ? '#FFF4DE' : '#CFC6BC'} stroke="#2A2420" strokeWidth={0.8} />
        {[0, 1, 2].map((l) => <rect key={l} x={3} y={4 + l * 4.5} width={l === 2 ? 6 : 9} height={1.4} fill="#6A5E55" />)}</g>)}</g>;
    })}
    {last && sum < 1 && mono(Math.min(Math.max(dx(last.day) - 12, 110), 1810 - last.label.length * 10.8), LY + 58, `${DAYS[last.day]} · ${last.label}`, WHITE, (1 - sum) * smooth(u01(t, last.t, last.t + 0.3)), 18, 'start')}
    {sum > 0 && <g opacity={sum}><line x1={dx(2)} x2={dx(7)} y1={LY + 40} y2={LY + 40} stroke={EMB.hot} strokeWidth={1.2} />
      <line x1={dx(2)} x2={dx(2)} y1={LY + 34} y2={LY + 46} stroke={EMB.hot} /><line x1={dx(7)} x2={dx(7)} y1={LY + 34} y2={LY + 46} stroke={EMB.hot} />
      {mono((dx(2) + dx(7)) / 2, LY + 66, 'the papers, the warnings, the statements: five days', EMB.hot, 1, 20)}</g>}
  </svg>;
};

// 14 Dec (D3): each highlight brings the gentle punch-in + dim/blur of lib/paperFocus, inside `region` (clear of the timeline band and of
// the lattice toy, which stays on the shot's own camera so it never moves with the punch-in)
const Table: React.FC<{at: number; pages: Page[]; cam: Cam[]; caps: Cap[]; extra?: (t: number) => React.ReactNode; tOverride?: number; band?: boolean; region?: Region}> = ({at, pages, cam, caps, extra, tOverride, band, region = [70, 260, 1850, 860]}) => {
  const t = tOverride ?? at + useCurrentFrame() / FPS;
  const fp: FPage[] = pages.map((p) => ({x: p.x, y: p.y, w: p.w, rot: p.rot, pw: PW, ph: p.ph}));
  const gs = React.useMemo(() => groupLines(fp, pages.flatMap((p, i) => (p.hl ?? []).map((h) => ({page: i, ...h}))), region), [pages, region]);   // eslint-disable-line
  const base = camAt(cam, t), fo = focusAt(fp, gs, base, t, region);
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <TableDim fo={fo} />
    {/* V12 (Geoff, note 22): the lattice toy is drawn UNDER the papers, so a page passing over it hides it */}
    {extra && <AbsoluteFill style={camTransform(base)}><svg width={4000} height={3000} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{extra(t)}</svg></AbsoluteFill>}
    <AbsoluteFill style={camTransform(fo.cam)}>{pages.map((p, i) => <PageEl key={i} p={p} t={t} focus={{i, pages: fp, gs, fo, camK: fo.cam.k}} />)}</AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {band && <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgb(10,9,8) 0px, rgb(10,9,8) 200px, rgba(10,9,8,0) 238px)', bottom: 'auto', height: 240}} />}
    <LiftOut pages={fp} fo={fo} hl="255,238,0" region={region} />
    {band && <Timeline t={t} />}
    {caps.map((c, i) => t >= c.t0 && t < c.t1 && <Caption key={i} top={band ? 150 : 40} t={c.s} o={Math.min(u01(t, c.t0, c.t0 + 0.4), 1 - u01(t, c.t1 - 0.3, c.t1))} since={t - c.t0} shade={!band} />)}
  </AbsoluteFill>;
};

// P2-013a (98.93 -> 115.30; v06 absorbs the old full-screen P2-013b lattice): Anthropic's four lattice papers (November 2026,
// the formal-math repository), the first on top, the pile pushed LEFT so the dark table on the right holds the toy model (N22).
// The camera starts on the pile while "the same abilities… gave a preview" plays, then settles (105.1 -> 106.9) on framing F:
// paper 1's head on the left, the dark on the right, scale fixed from then on (text stays one size). "November 2026" lights on
// "end of November" (107.26); the lattice builds on "Anthropic reported" (107.98), its public basis on "found" (109.3); the title
// lights on "a new theoretical way" (110.42 / 111.25); the Gaussian sampling runs on "attack some of the mathematics" (112.1 ->
// 113.6) and lands on the short vector; the title stays lit and in frame until the cut on "That mathematics" (3.4 s, N23).
// v06 boxes: measured from the page image's own ink (row/column projection), not pdftotext (the v05 boxes sat ~25 px low and short).
const L = 2329, P1X = 420, P1Y = 40, P1W = 980, OX = 1760, OY = 360, TOY_S = 0.6;
export const LATTICE_CUES = {pts: W43(107.98), basis: W43(109.3), sample: W43(112.1), found: W43(113.6), note: W43(114.05)};
// v8 (Geoff 15 Dec, paper survey B12): the settle (from 106.93) frames the page head (title, "Anthropic", "November 2026": page y
// 346-586) at k 1.55 (was 1.2, title ~16 px cap), so the title reads from the settle and the date lights in place (NOPUNCH; its punch
// cropped the title). k 1.55 is the most that keeps the page's right edge (~x 1240) clear of the toy model's dots (~x 1270); the title's own
// punch (131.3) still grows it to ~2.5. The toy stays where v7 had it on screen (it rode the old k-1.2 camera; now screen-fixed).
const LAT_P1: FPage = {x: P1X, y: P1Y, w: P1W, rot: 1.2, pw: PW, ph: L};
const LAT_K = 1.55, LAT_F = frameOn(LAT_P1, 899, 466, 483, 560, LAT_K), LAT_F2 = frameOn(LAT_P1, 899, 462, 487, 560, LAT_K);
const LAT_CAM: Cam[] = [{t: W43(98.93), x: 760, y: 620, k: 0.62}, {t: W43(105.13), x: 1060, y: 470, k: 0.8}, {t: W43(106.93), ...LAT_F}, {t: W43(115.3), ...LAT_F2}];
const TOY_SX = (1698 - 1276) * 1.2 + 960, TOY_SY = (282 - 348) * 1.2 + 540;     // the toy's v7 screen position (table 1698, 282 under the k-1.2 framing)
export const PaperLattice: React.FC<{at: number; toy?: ToyKind; tOverride?: number}> = ({at, toy = 'B', tOverride}) => <Table at={at} tOverride={tOverride} band region={[70, 260, 1400, 860]}
  pages={[
    {src: 'p2a/paper_lattice_4.png', ph: L, x: -40, y: 330, w: 760, rot: -6},
    {src: 'p2a/paper_lattice_3.png', ph: L, x: 140, y: -150, w: 760, rot: -3.5},
    {src: 'p2a/paper_lattice_2.png', ph: L, x: 300, y: 160, w: 780, rot: 4},
    {src: 'p2a/paper_lattice_p1.png', ph: L, x: P1X, y: P1Y, w: P1W, rot: 1.2, hl: [
      {x: 782, y: 561, w: 234, h: 25, t: W43(107.26), d: 0.7, xh: NOPUNCH},    // November 2026 (v8, survey B12: lights in place)
      {x: 412, y: 346, w: 974, h: 44, t: W43(110.42), d: 0.85},                // Galactic quasi-polynomial quantum algorithms
      {x: 573, y: 407, w: 651, h: 44, t: W43(111.25), d: 0.6}]}]}            // for integral and module lattices
  extra={(t) => { if (toy !== 'B') return <LatticeToy t={t} ox={OX} oy={OY} kind={toy} cue={LATTICE_CUES} />;
    const c = camAt(LAT_CAM, t);   // v8 (survey B12): counter the camera so the toy keeps its v7 screen place and size (TOY_S at k 1.2)
    return <g transform={`translate(${c.x + (TOY_SX - 960) / c.k} ${c.y + (TOY_SY - 540) / c.k}) scale(${TOY_S * 1.2 / c.k})`}><LatticeToy t={t} ox={0} oy={0} kind={toy} cue={LATTICE_CUES} ls={1 / (TOY_S * 1.2)} /></g>; }}   // B (11 Dec pick); batch 4: under the timeline band, labels stacked below at 20 px
  cam={LAT_CAM}
  caps={[{t0: W43(99.73), t1: W43(115.3), s: 'Anthropic · four papers on lattice problems, dated November 2026, posted 30 Nov · github.com/anthropics/formal-math · the attacks are theoretical ("not practical for the parameter sets of ML-KEM") · lattice: illustrative'}]}
/>;

// P2-015 (120.83 -> 147.45; v06 N23: every highlight held >= 1.2 s before the camera leaves it, constant scale per page): ONE chronological paper sequence, a slow pan left to right across the table.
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
// v8 (Geoff 15 Dec, paper survey B13, B15, B16): each document lands with its title and date in one frame and the strokes there light
// in place (NOPUNCH; the header and name punches cropped the titles out or never showed them):
//   B13 the government statement: the header block, date and title (page y 147-605) at k 1.5 (was 1.62, centred on the header);
//   B15 the labs' statement: title (y ~300-420), "Dec 5, 2026" (~735) and "Anthropic and OpenAI" (1026) at k 1.45, then down to
//       "restricted access" as before (that stroke keeps the gentle punch);
//   B16 the companies' statement: title, "Dec 2, 2026", the nine names (976-1066) and "We strongly support" (1116) at k 1.4.
const WH1: FPage = {x: GX0, y: GY0, w: GW, rot: -0.8, pw: PW, ph: L}, LABS: FPage = {x: LX, y: LY, w: LW, rot: -1.5, pw: PW, ph: 2900}, COS: FPage = {x: RX, y: RY, w: RW, rot: 2, pw: PW, ph: 1629};
export const PaperStatements: React.FC<{at: number}> = ({at}) => <Table at={at} band
  pages={[
    {src: 'p2a/paper_wh_dec2_p2.png', ph: L, x: GX0 + 60, y: GY0 + 120, w: GW, rot: 3},
    {src: 'p2a/paper_wh_dec2_p1.png', ph: L, x: GX0, y: GY0, w: GW, rot: -0.8, hl: [
      {x: 212, y: 386, w: 259, h: 39, t: W43(120.98), d: 0.45, xh: NOPUNCH},   // December 2, 2026                                   (v8, survey B13:
      {x: 212, y: 194, w: 511, h: 39, t: W43(121.9), d: 0.5, xh: NOPUNCH},    // NATIONAL SECURITY AGENCY                            the header and
      {x: 212, y: 147, w: 749, h: 39, t: W43(122.7), d: 0.7, xh: NOPUNCH},    // OFFICE OF THE NATIONAL CYBER DIRECTOR               date light in
      {x: 212, y: 241, w: 1027, h: 39, t: W43(124.54), d: 0.9, xh: NOPUNCH},   // CYBERSECURITY AND INFRASTRUCTURE SECURITY AGENCY    place)
      {x: 747, y: 1871, w: 817, h: 39, t: W43(127.5), d: 0.9, xh: NOPUNCH}, {x: 212, y: 1918, w: 194, h: 39, t: W43(128.4), d: 0.35, xh: NOPUNCH},   // do not present an immediate and widespread threat … (V11, Geoff 16 Dec: light in place; the punch-in's release collided with the glide to the NSA page, 10:04-10:07)
    ]},
    // NSA press release, 2 Dec (nsa.gov, captured by the sourcing pass): "NSA advises National Security Systems (NSS) owners,
    // operators, and vendors to immediately accelerate the transition to post-quantum cryptography (PQC)." from "operators"
    {src: 'p2a/paper_nsa_dec2.png', ph: 1707, x: NX, y: NY, w: NW, rot: 1.2, hl: [
      {x: 349, y: 566, w: 1314, h: 33, t: W43(131.1), d: 2.7}, {x: 90, y: 607, w: 577, h: 33, t: W43(133.9), d: 0.7}]},
    {src: 'p2a/paper_labs_dec5.png', ph: 2900, x: LX, y: LY, w: LW, rot: -1.5, hl: [
      {x: 364, y: 1026, w: 330, h: 40, t: W43(139.26), d: 0.6, xh: NOPUNCH},   // "Anthropic and OpenAI" (v8, survey B15: in place, the title stays in frame)
      {x: 1174, y: 2535, w: 129, h: 40, t: W43(140.94), d: 0.25}, {x: 364, y: 2585, w: 512, h: 40, t: W43(141.19), d: 0.6}]},   // We have restricted access to these findings
    {src: 'p2a/paper_companies_dec2.png', ph: 1629, x: RX, y: RY, w: RW, rot: 2, hl: [
      {x: 710, y: 976, w: 581, h: 40, t: W43(143.8), d: 0.5, xh: NOPUNCH}, {x: 364, y: 1026, w: 678, h: 40, t: W43(144.3), d: 0.55, xh: NOPUNCH},   // the nine companies (once the camera lands)
      {x: 364, y: 1116, w: 367, h: 40, t: W43(145.78), d: 0.45, xh: NOPUNCH}]}]}                                          // We strongly support the (v8, survey B16: all three in place)
  cam={[{t: W43(120.83), ...frameOn(WH1, 900, 376, 960, 560, 1.5)}, {t: W43(125.43), ...frameOn(WH1, 910, 384, 960, 560, 1.5)},   // v8 (survey B13)
    {t: W43(127.13), x: GX0 + 455, y: GY0 + 960, k: 1.62}, {t: W43(129.53), x: GX0 + 458, y: GY0 + 975, k: 1.62},
    {t: W43(130.83), x: NX + 430, y: NY + 560 * NK, k: 1.55}, {t: W43(135.53), x: NX + 435, y: NY + 575 * NK, k: 1.55},
    {t: W43(137.53), ...frameOn(LABS, 900, 683, 960, 560, 1.45)}, {t: W43(140.2), ...frameOn(LABS, 905, 690, 960, 560, 1.45)},   // v8 (survey B15)
    {t: W43(140.9), x: LX + 410, y: LY + 2560 * LK - 60, k: 1.55}, {t: W43(143.2), x: LX + 412, y: LY + 2560 * LK - 64, k: 1.55},  // N23: 'restricted access' held 1.4 s
    {t: W43(143.75), ...frameOn(COS, 900, 730, 960, 560, 1.4)}, {t: W43(147.45), ...frameOn(COS, 905, 738, 960, 560, 1.4)}]}   // 'We strongly support' held 1.2 s; v8 (survey B16): one framing, title to "We strongly support"
  caps={[{t0: W43(121.03), t1: W43(129.93), s: 'Joint statement by ONCD, NSA and CISA, 2 Dec 2026 (whitehouse.gov)'},
    {t0: W43(130.53), t1: W43(136.13), s: 'NSA press release, 2 Dec 2026 (nsa.gov)'},
    {t0: W43(136.53), t1: W43(143.3), s: 'The NSA request was reported by The New York Times (Dec 2026) · the labs\' joint statement, anthropic.com, 5 Dec 2026'},
    {t0: W43(143.5), t1: W43(147.45), s: 'Joint statement on transition to post-quantum cryptography · Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle · 2 Dec 2026'}]}
/>;
