// P3A intro (Geoff, 10 Dec: "too much dead screen time" between the Part card and the maths). One beat per phrase of L65's
// first two sentences (docs/p3_intro_fix.md). 11 Dec L65 re-take: "In the run this film follows, by 2030 ... combined. Science is
// where that shows first." -> "the run this film follows" is set on its words (then gives way to "2030") with the SIMULATION tag
// (lib/SimTag) from "run"; cues "Science" / "combined." follow the new take.
//   "By 2030 machines do far more thinking work than all the people on Earth combined,"  -> ThinkingWork (code, variant flag)
//   "and science is where that shows first. It has already started in ..."             -> Observatory (real footage)
//   "... mathematics"                                                                   -> the River starts (River.tsx)
// Numbers: motion/src/data/labour.json (wargame v5, yearly rates at 1 Jan 2030), the same run as the cubes (cubeNumbers.ts):
// machines 224.6 trillion human-equivalent hours of thinking work a year, people 2.112 trillion. Linear, never log.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {FPS, L} from './timing';
import l65 from '../../../vo/P3/L65.words.json';
import labour from '../data/labour.json';
import {SimTag} from '../lib/SimTag';
import {CN} from '../sectionA/cubeNumbers';

const A = L.L65;
const W65 = l65 as [string, number, number][];
export const w65 = (word: string, n = 0) => { const h = W65.filter((x) => x[0] === word)[n]; if (!h) throw new Error(`L65: no "${word}" #${n}`); return A + h[1]; };
const Y2030 = (labour as {year: number; human_thinking_Thr: number; machine_thinking_Thr: number}[]).find((r) => r.year === 2030)!;
const MACH = Y2030.machine_thinking_Thr, PEOP = Y2030.human_thinking_Thr;     // trillion hours a year

// ---- shot boundaries (Part time). The card dissolves out over ThinkingWork (cardout/CardExit); the footage arrives just before
// "science"; the River dissolves in so that it is fully up, and starts drawing, on "mathematics".
export const SCI_IN = w65('Science') - 0.25, SCI_X = 0.3;                      // footage dissolve: SCI_IN -> SCI_IN + SCI_X
export const RIV_IN = w65('mathematics,') - 0.25, RIV_X = 0.35;              // River dissolve: RIV_IN -> RIV_IN + RIV_X

// Option for "far more thinking work than all the people on Earth combined" (stills: review/options/p3_intro/):
//   'lines'  one line = 1 trillion hours of thinking work a year: 225 mint lines flow in and widen into a band (machines), then
//            ember filaments from all over the frame merge into 2 lines (all the people on Earth, "combined"). Same scale, linear.
//   'count'  two live counters of hours of thinking work since "2030" was said, at their true 2030 rates (7.1 million vs 67,000
//            hours a second), each with a tape on one shared linear scale.
//   'cubes'  (v10, Geoff 11 Dec: "the lines don't represent anything") the film's own unit from Part One: 1 cube = 1 trillion hours
//            of work a year. Machines' thinking work at the start of 2030 lands as Part One's "about 200 cubes" (one layer, 20 x 10);
//            then all the people on Earth's thinking work lands beside it: 2 cubes. Same cube, same scale, counted, no axis.
//            (Concept B, not built: one Earth of people vs a grid of ~106 Earths' worth of thinkers; it adds an unspoken number and
//            a new unit, where the cubes are a callback the viewer has already learned.)
export type IntroVariant = 'lines' | 'count' | 'cubes';
export const INTRO_VARIANT: IntroVariant = 'cubes';

const EMBER = '#F06A2A', MINT = '#19E3A1', STEEL = '#7A8498', STEEL_L = '#AFB7C2', PAPER = '#F2F2EE';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const rp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${cl(a).toFixed(3)})`;
const TY = {src: 18, label: 28, body: 32, key: 48, hero: 72};
const text = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, color: string, o: number, opt: {w?: number; mono?: boolean; align?: CanvasTextAlign} = {}) => {
  if (o <= 0.003) return;
  ctx.font = `${opt.w ?? 400} ${px}px ${opt.mono ? F_MACHINE : F_NARRATOR}`; ctx.textAlign = opt.align ?? 'left'; ctx.fillStyle = rgba(color, o); ctx.fillText(s, x, y);
};
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
// G9 (QA 12 Dec): the source line sits top-right, right-aligned under the SIMULATION tag (as P3B's kit Source), never in the subtitle band
const srcTR = (ctx: CanvasRenderingContext2D, s: string, o: number, top = 88, maxW = 640) => {
  if (o <= 0.003) return;
  ctx.font = `400 ${TY.src}px ${F_MACHINE}`; const lines: string[] = []; let cur = '';
  for (const wd of s.split(' ')) { const nx = cur ? cur + ' ' + wd : wd; if (cur && ctx.measureText(nx).width > maxW) { lines.push(cur); cur = wd; } else cur = nx; }
  if (cur) lines.push(cur);
  lines.forEach((ln, i) => text(ctx, ln, 1856, top + 17 + i * 24, TY.src, STEEL_L, o, {mono: true, align: 'right'}));
};

const useCanvas = (t: number, draw: (ctx: CanvasRenderingContext2D, t: number) => void) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); draw(ctx, t); }, [t]); // eslint-disable-line
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

// word cues (Part time)
const T_2030 = w65('twenty'), T_MACH = w65('machines'), T_THINK = w65('thinking'), T_ALL = w65('all'), T_PEOPLE = w65('people'),
  T_EARTH = w65('Earth'), T_COMB = w65('combined.'), T_RUN = w65('run');

// ======================= option 'lines' =======================
const NM = 200, NP = Math.round(PEOP), GAP = 2.6;  // 200 lines, matching Part One's spoken "about two hundred cubes" (data: 225); people 2
const MY0 = 268, MY1 = MY0 + (NM - 1) * GAP, PY = 958;                        // machine band 268..850; people lines at 958
const PX_MERGE = 760;                                                          // the people's filaments have merged by here
// machine lines join from the band's centre outward, from "machines" to the end of "work"
const mOrder = Array.from({length: NM}, (_, k) => k).sort((a, b) => Math.abs(a - (NM - 1) / 2) - Math.abs(b - (NM - 1) / 2) || a - b);
const mBirth: number[] = []; mOrder.forEach((k, j) => { mBirth[k] = T_MACH + (w65('work') + 0.3 - T_MACH) * Math.pow(j / (NM - 1), 0.8); });
// people's filaments: from all over the left of the frame (heights 880..1060 and 870..1050), into the two lines on "combined"
const NF = 44;
const FIL = Array.from({length: NF}, (_, i) => ({y0: 874 + 186 * hash(i * 11 + 3), born: T_ALL + 0.9 * hash(i * 5 + 1), lane: i % NP, ph: hash(i + 77)}));

const drawLines = (ctx: CanvasRenderingContext2D, t: number) => {
  const push = 1 + 0.025 * rp(t, A - 0.8, SCI_IN + SCI_X);
  ctx.save(); ctx.translate(960, 560); ctx.scale(push, push); ctx.translate(-960, -560);
  const flow = (t - A) * 60;                                                   // particles: 60 px/s, left to right
  // machine lines: each flows in from the left edge, then carries particles
  for (let k = 0; k < NM; k++) {
    const u = (t - mBirth[k]) / 1.3; if (u <= 0) continue;
    const head = 1980 * eo(u), y = MY0 + k * GAP;
    ctx.fillStyle = rgba(MINT, 0.42); ctx.fillRect(-20, y, head + 20, 1);
    ctx.fillStyle = rgba(MINT, 0.95);
    for (let x = (flow + hash(k + 9) * 230) % 230 - 20; x < head; x += 230) ctx.fillRect(x, y - 0.3, 10, 1.6);
    if (u < 1) { ctx.fillStyle = rgba('#FFFFFF', 0.9); ctx.fillRect(head - 3, y - 0.5, 4, 2); }
  }
  // people: filaments converge into NP lines; after "combined" only the two lines remain, brighter
  const comb = rp(t, T_COMB - 0.15, T_COMB + 0.6);
  FIL.forEach((f) => {
    const u = (t - f.born) / 1.6; if (u <= 0) return;
    const head = 1980 * eo(u), ly = PY + f.lane * GAP;
    ctx.strokeStyle = rgba(EMBER, 0.5 * (1 - comb) + 0.06); ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -20; x <= Math.min(head, PX_MERGE); x += 20) {
      const k = sm(x / PX_MERGE), y = f.y0 + (ly - f.y0) * k + Math.sin(x / 90 + f.ph * 6.28) * 5 * (1 - k);
      if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // particles riding the filament
    ctx.fillStyle = rgba(EMBER, 0.9 * (1 - comb) + 0.1);
    for (let x = (flow * 0.9 + f.ph * 160) % 160 - 20; x < Math.min(head, PX_MERGE); x += 160) {
      const k = sm(x / PX_MERGE), y = f.y0 + (ly - f.y0) * k + Math.sin(x / 90 + f.ph * 6.28) * 5 * (1 - k);
      ctx.fillRect(x, y - 0.5, 6, 1.6);
    }
  });
  const pHead = (t - T_ALL - 0.5) / 1.6;
  if (pHead > 0) for (let j = 0; j < NP; j++) {
    const head = 1980 * eo(pHead), y = PY + j * GAP;
    ctx.fillStyle = rgba(EMBER, 0.45 + 0.5 * comb); ctx.fillRect(PX_MERGE - 40, y, Math.max(0, head - PX_MERGE + 40), 1 + 0.6 * comb);
    ctx.fillStyle = rgba(EMBER, 1);
    for (let x = PX_MERGE + (flow + j * 70) % 140; x < head; x += 140) ctx.fillRect(x, y - 0.3, 9, 1.8);
  }
  ctx.restore();
  // type (screen space)
  text(ctx, 'in the run this film follows', 80, 128, TY.key, STEEL_L, rp(t, T_RUN - 0.1, T_RUN + 0.4) * (1 - rp(t, T_2030 - 0.35, T_2030 - 0.05)));
  text(ctx, '2030', 80, 128, TY.hero, PAPER, rp(t, T_2030 - 0.25, T_2030 + 0.35), {w: 600});
  ctx.font = `600 ${TY.hero}px ${F_NARRATOR}`; const yw = ctx.measureText('2030').width;
  text(ctx, 'thinking work done in a year', 80 + yw + 22, 128, TY.body, STEEL_L, rp(t, T_THINK - 0.1, T_THINK + 0.5));
  text(ctx, '1 line = 1 trillion hours', 80 + yw + 22, 168, TY.label, STEEL_L, 0.85 * rp(t, T_THINK + 0.3, T_THINK + 0.9));
  text(ctx, 'machines', 1840, MY0 - 22, TY.key, MINT, rp(t, T_MACH - 0.05, T_MACH + 0.45), {w: 600, align: 'right'});
  text(ctx, 'all the people on Earth', 1840, PY - 26, TY.key, EMBER, rp(t, T_PEOPLE - 0.2, T_EARTH + 0.1), {w: 600, align: 'right'});
  text(ctx, 'combined', 1840, PY + 44, TY.label, EMBER, rp(t, T_COMB, T_COMB + 0.5), {align: 'right'});
  srcTR(ctx, `Thinking work a year at the start of 2030: machines ${MACH.toFixed(0)} trillion human-equivalent hours (this film’s simulation) · people ${PEOP.toFixed(1)} trillion (ILO 2026 share)`, 0.9 * rp(t, T_MACH, T_MACH + 0.5));
};

// ======================= option 'count' =======================
const SEC_YR = 365.25 * 86400;
const RM = (MACH * 1e12) / SEC_YR, RPp = (PEOP * 1e12) / SEC_YR;             // hours of thinking work per second
const T_END = SCI_IN + SCI_X;
const SCALE = 1700 / (RM * (T_END - T_2030));                                 // px per hour, one scale for both tapes
const drawCount = (ctx: CanvasRenderingContext2D, t: number) => {
  const el = Math.max(0, t - T_2030), hm = RM * el, hp = RPp * el;
  text(ctx, 'in the run this film follows', 80, 128, TY.key, STEEL_L, rp(t, T_RUN - 0.1, T_RUN + 0.4) * (1 - rp(t, T_2030 - 0.35, T_2030 - 0.05)));
  text(ctx, '2030', 80, 128, TY.hero, PAPER, rp(t, T_2030 - 0.25, T_2030 + 0.35), {w: 600});
  ctx.font = `600 ${TY.hero}px ${F_NARRATOR}`; const yw = ctx.measureText('2030').width;
  text(ctx, 'hours of thinking work done since “2030”', 80 + yw + 22, 128, TY.body, STEEL_L, rp(t, T_THINK - 0.1, T_THINK + 0.5));
  const row = (y: number, label: string, col: string, h: number, on: number) => {
    text(ctx, label, 80, y, TY.key, col, on, {w: 600});
    text(ctx, fmt(h), 1840, y, TY.hero, col, on, {w: 500, mono: true, align: 'right'});
    ctx.fillStyle = rgba(col, 0.18 * on); ctx.fillRect(80, y + 36, 1760, 1);
    ctx.fillStyle = rgba(col, on); ctx.fillRect(80, y + 30, Math.max(2, h * SCALE), 14);
  };
  row(420, 'machines', MINT, hm, rp(t, T_MACH - 0.05, T_MACH + 0.45));
  row(760, 'all the people on Earth combined', EMBER, hp, rp(t, T_PEOPLE - 0.2, T_EARTH + 0.1));
  srcTR(ctx, `Rates at the start of 2030: machines ${fmt(RM)} hours a second (this film’s simulation, ${MACH.toFixed(0)} trillion a year) · people ${fmt(RPp)} (ILO 2026 thinking-work share, projected) · one linear scale`, 0.9 * rp(t, T_MACH, T_MACH + 0.5));
};

// ======================= option 'cubes' (v10) =======================
const NCM = CN.y2030.cubes, NCP = Math.round(PEOP);                          // 200 machine cubes (Part One's "about 200"), 2 people cubes
const CA = 34, CC = CA * Math.cos(Math.PI / 6), OX = 842, OY = 330;            // cube edge (px), iso x step, the slab's back corner
const MCOLS = 20, MROWS = Math.ceil(NCM / MCOLS);
const IP = (x: number, z: number): [number, number] => [OX + (x - z) * CC, OY + (x + z) * 0.5 * CA];
const shade = (hex: string, k: number) => { const c = [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k))); return `rgb(${c.join(',')})`; };
// one cube on the ground at grid (gx, gz), dropped by `lift` px, alpha o
const cube = (ctx: CanvasRenderingContext2D, gx: number, gz: number, col: string, o: number, lift: number) => {
  if (o <= 0.003) return;
  const P = (x: number, z: number, h: number): [number, number] => { const [a, b] = IP(x, z); return [a, b - h - lift]; };
  const face = (pts: [number, number][], fill: string) => { ctx.beginPath(); pts.forEach(([a, b], k) => (k ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  ctx.globalAlpha = o;
  face([P(gx, gz + 1, 0), P(gx + 1, gz + 1, 0), P(gx + 1, gz + 1, CA), P(gx, gz + 1, CA)], shade(col, 0.55));       // left (front-left) face
  face([P(gx + 1, gz, 0), P(gx + 1, gz + 1, 0), P(gx + 1, gz + 1, CA), P(gx + 1, gz, CA)], shade(col, 0.34));       // right face
  face([P(gx, gz, CA), P(gx + 1, gz, CA), P(gx + 1, gz + 1, CA), P(gx, gz + 1, CA)], shade(col, 0.95));           // top
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1;
  ctx.beginPath(); const q = [P(gx, gz, CA), P(gx + 1, gz, CA), P(gx + 1, gz + 1, CA), P(gx, gz + 1, CA)]; q.forEach(([a, b], k) => (k ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.stroke();
  ctx.globalAlpha = 1;
};
// machines land row by row from the back corner outward (x + z order) between "machines" and the end of "work"
const MC = Array.from({length: NCM}, (_, k) => ({gx: k % MCOLS, gz: Math.floor(k / MCOLS)})).sort((p, q) => p.gx + p.gz - q.gx - q.gz || p.gx - q.gx);
const MC_T0 = T_MACH + 0.05, MC_T1 = w65('work') + 0.35;
const mLand = MC.map((c, k) => MC_T0 + (MC_T1 - MC_T0) * Math.pow(k / (NCM - 1), 0.85));
const PC = Array.from({length: NCP}, (_, k) => ({gx: -4 + k, gz: MROWS - 1}));    // the people's cubes: in front of the slab's left corner, one cell clear
const pLand = PC.map((_, k) => T_ALL + 0.35 + k * 0.32);
const drawCubes = (ctx: CanvasRenderingContext2D, t: number) => {
  const push = 1 + 0.03 * rp(t, A - 0.8, SCI_IN + SCI_X);
  ctx.save(); ctx.translate(760, 560); ctx.scale(push, push); ctx.translate(-760, -560);
  // floor grid hint under the slab (where the cubes will land)
  const fl = rp(t, T_2030 - 0.2, T_2030 + 0.5);
  if (fl > 0) {
    ctx.strokeStyle = rgba(STEEL, 0.16 * fl); ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0; x <= MCOLS; x++) { const [a, b] = IP(x, 0), [c, d] = IP(x, MROWS); ctx.moveTo(a, b); ctx.lineTo(c, d); }
    for (let z = 0; z <= MROWS; z++) { const [a, b] = IP(0, z), [c, d] = IP(MCOLS, z); ctx.moveTo(a, b); ctx.lineTo(c, d); }
    ctx.stroke();
  }
  // draw back to front: every cube (machines and people) sorted by depth
  const all: {gx: number; gz: number; col: string; at: number}[] = [...MC.map((c, k) => ({...c, col: MINT, at: mLand[k]})), ...PC.map((c, k) => ({...c, col: EMBER, at: pLand[k]}))];
  all.sort((p, q) => p.gx + p.gz - q.gx - q.gz || p.gx - q.gx);
  all.forEach((c) => { const u = (t - c.at) / 0.38; if (u <= 0) return; const e = eo(u); cube(ctx, c.gx, c.gz, c.col, Math.min(1, u * 2.2), 70 * (1 - e)); });
  ctx.restore();
  // type (screen space)
  text(ctx, 'in the run this film follows', 80, 128, TY.key, STEEL_L, rp(t, T_RUN - 0.1, T_RUN + 0.4) * (1 - rp(t, T_2030 - 0.35, T_2030 - 0.05)));
  text(ctx, '2030', 80, 128, TY.hero, PAPER, rp(t, T_2030 - 0.25, T_2030 + 0.35), {w: 600});
  ctx.font = `600 ${TY.hero}px ${F_NARRATOR}`; const yw = ctx.measureText('2030').width;
  text(ctx, 'thinking work done in a year', 80 + yw + 22, 128, TY.body, STEEL_L, rp(t, T_2030, T_2030 + 0.5));
  text(ctx, '1 cube = 1 trillion hours', 80 + yw + 22, 168, TY.label, STEEL_L, 0.9 * rp(t, T_2030 + 0.3, T_2030 + 0.9));
  const nM = mLand.filter((a) => t >= a + 0.2).length;
  const mo = rp(t, T_MACH - 0.05, T_MACH + 0.45);
  text(ctx, 'machines', 1290, 300, TY.key, MINT, mo, {w: 600});
  text(ctx, nM >= NCM ? `${CN.y2030.say} trillion hours a year` : `${nM} trillion hours`, 1290, 344, TY.body, MINT, mo * rp(t, MC_T0 + 0.1, MC_T0 + 0.4), {w: 500});
  const po = rp(t, T_PEOPLE - 0.2, T_EARTH + 0.1), co = rp(t, T_COMB, T_COMB + 0.5);
  text(ctx, 'all the people on Earth', 80, 640, TY.key, EMBER, po, {w: 600});
  text(ctx, `combined: about ${NCP} trillion hours a year`, 80, 690, TY.body, EMBER, co, {w: 500});
  if (po > 0) {                                                                // leader from the label to the people's cubes
    const [a, b] = IP(PC[0].gx + 1, PC[0].gz + 1);
    ctx.strokeStyle = rgba(EMBER, 0.7 * po); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(200, 596); ctx.lineTo(a - 10, b + 8); ctx.stroke();
  }
  srcTR(ctx, `Start of 2030, a year: machines ${MACH.toFixed(0)} trillion human-equivalent hours (this film’s simulation; said in Part One as “${CN.y2030.say}”) · people ${PEOP.toFixed(1)} trillion (ILO 2026)`, 0.9 * rp(t, T_MACH, T_MACH + 0.5));
};

export const ThinkingWork: React.FC<{at: number; variant?: IntroVariant}> = ({at, variant = INTRO_VARIANT}) => {
  const t = at + useCurrentFrame() / FPS;
  return <>{useCanvas(t, variant === 'count' ? drawCount : variant === 'cubes' ? drawCubes : drawLines)}<SimTag at={T_RUN - at} /></>;
};

// "science is where that shows first": Roque de los Muchachos Observatory, La Palma, as the cloud sea moves at sunset (real
// time-lapse, Pixabay 29342 by Pentapfel); a slow push. It dissolves in over ThinkingWork and holds to the River.
export const Observatory: React.FC = () => {
  const f = useCurrentFrame(), t = SCI_IN + f / FPS, u = (t - SCI_IN) / (RIV_IN + RIV_X - SCI_IN);
  const o = rp(t, SCI_IN, SCI_IN + SCI_X), cap = rp(t, SCI_IN + 0.3, SCI_IN + 0.8);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden', opacity: o}}>
    <AbsoluteFill style={{transform: `scale(${1.03 + 0.04 * u})`, transformOrigin: '30% 62%'}}>
      <OffthreadVideo src={staticFile('p3a/clips/observatory_lapalma.mp4')} muted />
    </AbsoluteFill>
    {/* G9 (QA 12 Dec): credit top-right like P3B's kit Source, out of the subtitle band */}
    <div style={{position: 'absolute', right: 64, top: 88, maxWidth: 640, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 17, lineHeight: 1.35, color: '#D8D2CA', opacity: cap * 0.9, textShadow: '0 1px 3px rgba(0,0,0,0.9)'}}>
      Roque de los Muchachos Observatory, La Palma · Pixabay 29342 (Pentapfel)
    </div>
  </AbsoluteFill>;
};
