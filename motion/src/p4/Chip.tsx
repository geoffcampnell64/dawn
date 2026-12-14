// P4-021 + P4-022 (L99, VO v7 take): a cut-away to the real chip, then what the light looks like. Every cue is in CUE below,
// read from vo/P4/words.json by word, so a re-take only needs the words to stay.
//  Times (021) "...roughly four and a half thousand times as much computing power in the world as there is today."
//    A real wafer (Rob Bulmahn, CC BY 2.0, Commons; credit in description), slow push; "4,500×" counts in on the words; footnote on "today".
//  Chip (022), one idea per phrase:
//    "AI helps lay out chips"            -> one die from above: blocks jitter among candidate spots and snap (the search)
//    "and chips are stacked into three-dimensional blocks" -> a cross-section of a 12-high memory stack on its logic die,
//                                           drawn to scale (µm) in micrograph greys; the dies land one by one
//    "with coolant running through them" -> the stack opens and cooling channels appear between layers (in development)
//    "so data travels millimetres"       -> a signal climbs a copper through-silicon via; a 1 mm ruler
//    "instead of centimetres"            -> a 1 cm ruler runs ten times as far, off the screen
//    "Light replaces copper between chips" -> two chips on a board: the copper bus dims, a glass fibre lights with a laser
//    "because sending data as laser pulses through glass wastes far less energy than pushing electrons through metal."
//                                         -> close up: laser pulses in a glass core (cool, clean) above a copper trace whose
//                                            electrons jostle and shed heat (ember)
//    "By the early 2030s some processors do their arithmetic optically." -> a mesh of interferometers: beams split and recombine
//                                            (the brightness is a real 2x2 interference calculation), inputs to results
// Light is drawn visible: real chip links use infrared (about 1.3 µm) that the eye cannot see; the caption says so.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import {F_MACHINE, F_NARRATOR, H, MIST, SRC_Y, STEEL, STEEL_D, SimTag, W, WHITE, EMB, cue, cueEnd, drawHeat, fade, hash, lerp, smooth, snap, u01, useT} from './kit';

const COOL = '#3FA7C9', COOL_G = '#A6CFDD', COPPER = '#C07A45';      // COOL_G: steel-ice (visual tells B1, 14 Dec; was #8FE3FF)
const TIMES_INK = '#8FE3FF';
const GLOW = 0.6;                 // visual tells B3 (14 Dec): the additive ('lighter') halos at 60 % of their old alpha; the white beam cores unchanged      // chart #83 (1× → 4,500×) keeps its own colour (Geoff 14 Dec: each chart keeps its colours)

// ---- every cue of 021 and 022 (Part seconds) ----
export const CUE = {
  by0: cue('L99', 'By') - 0.19, four: cue('L99', 'four'), thousand: cue('L99', 'thousand'), times: cueEnd('L99', 'times'), today: cue('L99', 'today.'),
  ai: cue('L99', 'AI'), lay: cue('L99', 'lay'), and: cue('L99', 'and', 2), stacked: cue('L99', 'stacked'), blocks: cue('L99', 'blocks'),
  coolant: cue('L99', 'coolant'), them: cueEnd('L99', 'them,'), so: cue('L99', 'so'), travels: cue('L99', 'travels'),
  mm: cue('L99', 'millimetres'), cm: cue('L99', 'centimetres.'),
  light: cue('L99', 'light'), replaces: cue('L99', 'replaces'), copper: cue('L99', 'copper'), between: cue('L99', 'between'),
  because: cue('L99', 'because'), laser: cue('L99', 'laser'), glass: cue('L99', 'glass'), wastes: cue('L99', 'wastes'),
  pushing: cue('L99', 'pushing'), metal: cueEnd('L99', 'metal.'),
  by: cue('L99', 'by', 2), processors: cue('L99', 'processors'), arithmetic: cue('L99', 'arithmetic'), better: cue('L99', 'better'),
};

// =============================== 021: the number over the real wafer ===============================
export const Times: React.FC = () => {
  const s = useT();
  const n = smooth(u01(s, CUE.four, CUE.times));
  const v = Math.round(1 + 4499 * Math.pow(n, 2.2));
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.04 + 0.05 * u01(s, CUE.by0, CUE.ai)})`, transformOrigin: '70% 50%'}}>
      <Img src={staticFile('p4/wafer.jpg')} style={{width: W, height: H, filter: 'saturate(0.6) brightness(0.8) contrast(1.05)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 72%)'}} />
    <div style={{position: 'absolute', left: 110, top: 300, opacity: fade(s, CUE.by0 + 0.22, CUE.by0 + 0.82)}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: MIST}}>computing power in the world</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 300, lineHeight: 1.05, color: TIMES_INK, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em'}}>
        {v >= 4500 ? '4,500' : v.toLocaleString('en-US')}×</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 44, color: WHITE, opacity: fade(s, CUE.times - 0.2, CUE.times + 0.3)}}>about as much as today, end of 2040</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#C9C2B6', marginTop: 14, opacity: fade(s, CUE.today, CUE.today + 0.6)}}>simulation · typical run that goes well: ×4,556, start of 2027 to end of 2040</div>
    </div>
    <SimTag at={CUE.four} busy />
    <Svg><Tag x={110} y={SRC_Y} t="Simulation, typical run that goes well · computing in H100-equivalents · not a forecast" size={18} c={K.mist} mono /></Svg>
  </AbsoluteFill>;
};

// =============================== 022 ===============================
// --- A: the floorplan (die from above), blocks placed by AI ---
const BLOCKS: [number, number, number, number][] = [[20, 20, 150, 110], [190, 20, 90, 110], [300, 20, 80, 170], [20, 150, 90, 230], [130, 150, 150, 90],
  [130, 260, 70, 120], [220, 260, 160, 50], [220, 330, 70, 50], [310, 210, 70, 30], [310, 330, 70, 50]];
const Floorplan: React.FC<{s: number}> = ({s}) => {
  const k = 1.55, ox = W / 2 - 200 * k, oy = 560 - 200 * k;
  return <Svg>
    <rect x={ox} y={oy} width={400 * k} height={400 * k} fill="#0d1014" stroke={STEEL} strokeWidth={1.5} />
    {/* the die's fine wiring grid */}
    {Array.from({length: 39}, (_, i) => <line key={i} x1={ox + (i + 1) * 10 * k} x2={ox + (i + 1) * 10 * k} y1={oy} y2={oy + 400 * k} stroke="#ffffff" strokeOpacity={0.035} />)}
    {BLOCKS.map(([x, y, w, h], b) => {
      const at = CUE.lay - 0.1 + b * 0.11, q = snap((s - at) / 0.18);
      if (q <= 0) return null;
      const jx = (1 - q) * (hash(b, Math.floor(s * 8)) - 0.5) * 60, jy = (1 - q) * (hash(b + 9, Math.floor(s * 8)) - 0.5) * 60;
      const col = INKS[1 + (b % 6)];
      return <rect key={b} x={ox + (x + jx) * k} y={oy + (y + jy) * k} width={w * k} height={h * k} fill={col} fillOpacity={0.22} stroke={col} strokeWidth={1.3} />;
    })}
    <g opacity={fade(s, CUE.lay, CUE.lay + 0.4)}><Tag x={ox + 400 * k + 30} y={oy + 40} t="blocks placed by AI" size={30} />
      <Tag x={ox + 400 * k + 30} y={oy + 72} t="one chip, seen from above" size={20} c={K.mist} mono /></g>
  </Svg>;
};

// --- B-D: the memory stack in cross-section, to scale (µm). JEDEC HBM3: a 12-high stack is at most 720 µm tall. ---
const S = 0.7;                                    // px per µm (1 mm = 700 px)
const SX0 = 150, SW = 1800, BASE_Y = 860;         // section left (px), section width (µm), bottom of the logic die (px)
const LOGIC = 60, DRAM = 45, BOND = 10, NDIE = 12, COOLH = 34;
const TSV_X = [260, 310, 360, 410, 460, 960, 1010, 1060, 1110, 1610, 1660, 1710];   // µm across the section (three TSV arrays)
const CH_X = Array.from({length: 13}, (_, i) => 60 + i * 150).filter((x) => x < SW - 50 && !TSV_X.some((t) => Math.abs(t - x) < 45));
const COOL_AFTER = [3, 6, 9];                     // a cooling layer above these dies once the coolant arrives

// layer list (bottom up) for a given coolant opening u (0..1)
type Layer = {kind: 'logic' | 'dram' | 'bond' | 'cool'; y0: number; h: number; i: number};
const layers = (u: number): Layer[] => {
  const L: Layer[] = []; let y = 0;
  L.push({kind: 'logic', y0: y, h: LOGIC, i: 0}); y += LOGIC;
  for (let d = 0; d < NDIE; d++) {
    L.push({kind: 'bond', y0: y, h: BOND, i: d}); y += BOND;
    L.push({kind: 'dram', y0: y, h: DRAM, i: d}); y += DRAM;
    if (COOL_AFTER.includes(d + 1) && u > 0) { L.push({kind: 'cool', y0: y, h: COOLH * u, i: d}); y += COOLH * u; }
  }
  return L;
};
const stackH = (u: number) => LOGIC + NDIE * (BOND + DRAM) + COOL_AFTER.length * COOLH * u;

// a grey, grainy silicon texture (micrograph look), drawn once per size
let SI_TEX: HTMLCanvasElement | null = null;
const siTex = () => {
  if (SI_TEX) return SI_TEX;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d')!;
  const im = x.createImageData(512, 512);
  for (let i = 0; i < 512 * 512; i++) { const v = 92 + (hash(i, 7) - 0.5) * 34 + (hash(i >> 3, 9) - 0.5) * 14; im.data[i * 4] = v; im.data[i * 4 + 1] = v + 2; im.data[i * 4 + 2] = v + 6; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); SI_TEX = c; return c;
};

const Stack: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const cu = smooth(u01(s, CUE.coolant - 0.2, CUE.coolant + 0.8));          // coolant layers open
  const land = (d: number) => snap(u01(s, CUE.stacked - 0.1 + d * 0.13, CUE.stacked + 0.25 + d * 0.13));
  const H_ = stackH(cu);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const tex = ctx.createPattern(siTex(), 'repeat')!;
    const X = (um: number) => SX0 + um * S, Y = (um: number) => BASE_Y - um * S;
    // interposer and its bumps below the logic die
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(X(0) - 40, BASE_Y + 16, SW * S + 80, 70);
    for (let x = 40; x < SW; x += 110) { ctx.fillStyle = '#c9c4ba'; ctx.beginPath(); ctx.ellipse(X(x), BASE_Y + 8, 14, 8, 0, 0, 7); ctx.fill(); }
    for (const L of layers(cu)) {
      const dropped = L.kind === 'logic' ? 1 : land(L.i);
      if (dropped <= 0) continue;
      const lift = (1 - dropped) * 260, y0 = Y(L.y0 + L.h) - lift, h = L.h * S;
      ctx.globalAlpha = Math.min(1, dropped * 1.6);
      if (L.kind === 'logic' || L.kind === 'dram') {
        ctx.fillStyle = tex; ctx.fillRect(X(0), y0, SW * S, h);
        // the thin active (wiring) layer on each die's face: a brighter band at the bottom (dies are bonded face down)
        ctx.fillStyle = 'rgba(220,226,232,0.35)'; ctx.fillRect(X(0), y0 + h - 2.2, SW * S, 2.2);
        if (L.kind === 'logic') { ctx.fillStyle = 'rgba(63,167,201,0.10)'; ctx.fillRect(X(0), y0, SW * S, h); }
        // copper through-silicon vias: bright vertical columns
        for (const tx of TSV_X) { ctx.fillStyle = '#e9dccb'; ctx.fillRect(X(tx) - 2.4, y0, 4.8, h); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(X(tx) - 0.8, y0, 1.6, h); }
      } else if (L.kind === 'bond') {
        ctx.fillStyle = '#1c1e21'; ctx.fillRect(X(0), y0, SW * S, h);                         // underfill
        for (let x = 30; x < SW; x += 23) if (hash(x, L.i) > 0.4) { ctx.fillStyle = 'rgba(150,150,150,0.35)'; ctx.beginPath(); ctx.arc(X(x), y0 + h / 2, 1.6, 0, 7); ctx.fill(); }
        for (const tx of TSV_X) { ctx.fillStyle = '#d8d2c6'; ctx.fillRect(X(tx) - 9, y0 + 0.5, 18, h - 1); }    // micro-bumps
        for (let x = 610; x < 900; x += 50) { ctx.fillStyle = '#8d8a84'; ctx.fillRect(X(x) - 9, y0 + 0.5, 18, h - 1); }  // dummy bumps (heat paths)
      } else {
        // a cooling layer: channels etched in silicon, coolant (cool) flowing through them, seen end-on
        ctx.fillStyle = tex; ctx.fillRect(X(0), y0, SW * S, h);
        for (const cx of CH_X) {
          const w = 70 * S, ch = Math.max(0, h - 7);
          ctx.fillStyle = COOL; ctx.globalAlpha = Math.min(1, dropped * 1.6) * cu; ctx.fillRect(X(cx) - w / 2, y0 + 3.5, w, ch);
          ctx.fillStyle = COOL_G; ctx.globalAlpha = 0.35 * cu * (0.6 + 0.4 * Math.sin(s * 5 + cx));
          ctx.fillRect(X(cx) - w / 2 + 3, y0 + 5, w - 6, Math.max(0, ch * 0.35));
        }
        ctx.globalAlpha = 1;
        for (const tx of TSV_X) { ctx.fillStyle = '#e9dccb'; ctx.fillRect(X(tx) - 2.4, y0, 4.8, h); }
      }
    }
    ctx.globalAlpha = 1;
    // a signal climbing one through-silicon via, "data travels"
    const up = u01(s, CUE.travels - 0.1, CUE.mm + 0.5);
    if (up > 0 && up < 1) {
      const x = X(TSV_X[6]), y = Y(H_ * up);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, `rgba(255,255,255,${GLOW})`); g.addColorStop(0.25, `rgba(166,207,221,${0.9 * GLOW})`); g.addColorStop(1, 'rgba(166,207,221,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52);
      ctx.fillStyle = `rgba(166,207,221,${0.55 * GLOW})`; ctx.fillRect(x - 1.5, y, 3, BASE_Y - y); ctx.globalCompositeOperation = 'source-over';
    }
  }, [f]); // eslint-disable-line
  // labels and rulers
  const top = BASE_Y - H_ * S, mm = smooth(u01(s, CUE.mm - 0.1, CUE.mm + 0.5)), cm = smooth(u01(s, CUE.cm - 0.1, CUE.cm + 1.2));
  const lab = fade(s, CUE.blocks - 0.1, CUE.blocks + 0.4) * (1 - 0.6 * fade(s, CUE.so, CUE.so + 0.4));
  const lCool = fade(s, CUE.coolant + 0.1, CUE.coolant + 0.6) * (1 - 0.6 * fade(s, CUE.so, CUE.so + 0.4));
  const coolY = BASE_Y - (LOGIC + 9 * (BOND + DRAM) + COOLH * cu * 2.5) * S;
  const RX = SX0 + SW * S + 60;
  return <>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={lab}>
        <line x1={SX0 + 410 * S} x2={SX0 + 410 * S} y1={top - 6} y2={top - 30} stroke={K.white} strokeWidth={1} />
        <Tag x={SX0 + 410 * S + 10} y={top - 34} t="copper through-silicon vias: wiring straight down the stack" size={22} mono />
        <Tag x={RX + 34} y={BASE_Y - (LOGIC + 2 * (BOND + DRAM)) * S - 40} t="12 memory chips" size={30} c={K.white} />
        <Tag x={RX + 34} y={BASE_Y - (LOGIC + 2 * (BOND + DRAM)) * S - 10} t="each about 45 µm thick" size={19} c={K.white} mono />
        <Tag x={RX + 34} y={BASE_Y - 14} t="logic chip" size={24} c={COOL_G} />
      </g>
      <g opacity={lCool}><line x1={SX0 + SW * S - 40} x2={RX + 28} y1={coolY} y2={coolY} stroke={COOL_G} strokeWidth={1} />
        <Tag x={RX + 34} y={coolY + 8} t="coolant channels" size={28} c={COOL_G} />
        <Tag x={RX + 34} y={coolY + 36} t="in development" size={18} c={COOL_G} mono /></g>
      {/* 1 mm, up the stack */}
      <g opacity={mm}>
        <line x1={RX} x2={RX} y1={BASE_Y} y2={BASE_Y - 1000 * S * mm} stroke={COOL_G} strokeWidth={3} />
        <line x1={RX - 10} x2={RX + 10} y1={BASE_Y} y2={BASE_Y} stroke={COOL_G} strokeWidth={2} />
        <line x1={RX - 10} x2={RX + 10} y1={BASE_Y - 1000 * S * mm} y2={BASE_Y - 1000 * S * mm} stroke={COOL_G} strokeWidth={2} />
        <Tag x={RX + 20} y={BASE_Y - 1000 * S + 96} t="1 mm" size={38} c={COOL_G} />
        <Tag x={RX + 20} y={BASE_Y - 1000 * S + 124} t="up the stack" size={20} c={COOL_G} mono />
      </g>
      {/* 1 cm, across a board: ten times as far, off the screen */}
      <g opacity={cm}>
        {/* r7: the ruler runs along the board itself; its words sit in the right-hand column, out of the subtitle band */}
        <line x1={SX0} x2={SX0 + 10000 * S * cm} y1={BASE_Y + 51} y2={BASE_Y + 51} stroke={STEEL} strokeWidth={3} />
        <line x1={SX0} x2={SX0} y1={BASE_Y + 39} y2={BASE_Y + 63} stroke={STEEL} strokeWidth={2} />
        <Tag x={RX + 20} y={560} t="1 cm across a circuit board" size={26} c={STEEL} />
        <Tag x={RX + 20} y={590} t="ten times as far: along the board," size={19} c={STEEL} mono />
        <Tag x={RX + 20} y={614} t="off the screen →" size={19} c={STEEL} mono />
      </g>
    </Svg>
  </>;
};

const glowLine = (ctx: CanvasRenderingContext2D, pts: [number, number][], core: number, a: number) => {
  // a coherent beam: wide faint halo, tight bright core, white-hot centre
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c, al] of [[22, '166,207,221', 0.05 * GLOW], [10, '166,207,221', 0.12 * GLOW], [4, '166,207,221', 0.5 * GLOW], [1.6, '255,255,255', 0.95]] as [number, string, number][]) {
    ctx.strokeStyle = `rgba(${c},${al * a})`; ctx.lineWidth = w * core; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
};
// --- E: two chips on a board; the copper bus gives way to light in glass fibre (Review 6: realistic routing). Each package
// carries an optical engine at its edge with a fibre-attach block; an 8-fibre ribbon (single-mode fibre, yellow jacket)
// leaves it straight, then runs only in straight lines and circular bends no tighter than its minimum bend radius, round the
// board's other parts, into the second chip's engine. ---
const RB = 90;                                                                    // minimum bend radius drawn (px)
const route = (() => { const P: [number, number][] = []; const line = (x0: number, y0: number, x1: number, y1: number) => { for (let k = 0; k <= 20; k++) P.push([lerp(x0, x1, k / 20), lerp(y0, y1, k / 20)]); };
  const arc = (cx: number, cy: number, a0: number, a1: number) => { for (let k = 0; k <= 24; k++) { const a = lerp(a0, a1, k / 24); P.push([cx + RB * Math.cos(a), cy + RB * Math.sin(a)]); } };
  // from chip A's engine (720, 470) east, bend down (south), run south, bend east, run east under the board's parts, bend north, run north, bend east into B (1200, 470)
  const yb = 760;                                                                // the bottom run
  line(720, 470, 760, 470); arc(760, 470 + RB, -Math.PI / 2, 0); line(760 + RB, 470 + RB, 760 + RB, yb - RB); arc(760 + 2 * RB, yb - RB, Math.PI, Math.PI / 2);
  line(760 + 2 * RB, yb, 1160 - 2 * RB, yb); arc(1160 - 2 * RB, yb - RB, Math.PI / 2, 0); line(1160 - RB, yb - RB, 1160 - RB, 470 + RB); arc(1160, 470 + RB, Math.PI, Math.PI * 1.5); line(1160, 470, 1200, 470);
  return P; })();
const offsetPath = (P: [number, number][], d: number): [number, number][] => P.map(([x, y], i) => { const [ax, ay] = P[Math.max(0, i - 1)], [bx, by] = P[Math.min(P.length - 1, i + 1)], tx = bx - ax, ty = by - ay, n = Math.hypot(tx, ty) || 1; return [x - ty / n * d, y + tx / n * d]; });
const Link: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const A = [230, 330, 700, 610], B = [1220, 330, 1690, 610];
  const cuO = 1 - 0.8 * smooth(u01(s, CUE.replaces, CUE.replaces + 0.9)), beam = smooth(u01(s, CUE.light - 0.05, CUE.light + 0.9));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    // the board
    ctx.fillStyle = '#0E2A22'; ctx.fillRect(120, 260, W - 240, 620); ctx.strokeStyle = 'rgba(175,183,194,0.25)'; ctx.strokeRect(120, 260, W - 240, 620);
    // other parts on the board that the ribbon must route round (voltage regulators, a connector)
    for (const [x, y, w, h] of [[905, 540, 110, 150], [1240, 700, 220, 70], [430, 680, 120, 110]] as [number, number, number, number][]) { ctx.fillStyle = '#20262C'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(175,183,194,0.35)'; ctx.strokeRect(x, y, w, h); }
    // the copper bus between the packages: board traces, dimming
    ctx.globalAlpha = cuO * 0.9; ctx.strokeStyle = COPPER; ctx.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) { const y = 350 + i * 9; ctx.beginPath(); ctx.moveTo(A[2], y); ctx.lineTo(B[0], y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // the ribbon: 8 fibres, yellow jackets
    for (let k = 0; k < 8; k++) { const p = offsetPath(route, (k - 3.5) * 5); ctx.strokeStyle = k % 2 ? '#E8C547' : '#D9B43A'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
    // fibre-attach blocks at the engines
    for (const x of [700, 1200]) { ctx.fillStyle = '#B9C2CC'; ctx.fillRect(x - 22, 470 - 26, 44, 52); ctx.fillStyle = '#5A6470'; for (let k = 0; k < 8; k++) ctx.fillRect(x - 18, 470 - 20 + k * 5.2, 36, 1.4); }
    if (beam > 0) {
      const n = Math.max(2, Math.round(route.length * beam)), core = route.slice(0, n);
      glowLine(ctx, core, 1, 0.5);
      for (let p = 0; p < 16; p++) { const u = ((s * 0.42 + p / 16) % 1); if (u > beam || hash(p, 3) < 0.3) continue; const [x, y] = route[Math.floor(u * (route.length - 1))], g = ctx.createRadialGradient(x, y, 0, x, y, 20);
        g.addColorStop(0, `rgba(255,255,255,${0.95 * GLOW})`); g.addColorStop(0.3, `rgba(166,207,221,${0.6 * GLOW})`); g.addColorStop(1, 'rgba(166,207,221,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, 40, 40); ctx.globalCompositeOperation = 'source-over'; }
    }
  }, [f]); // eslint-disable-line
  const pkg = (P: number[], k: number) => <g key={k}>
    <rect x={P[0]} y={P[1]} width={P[2] - P[0]} height={P[3] - P[1]} fill="#0d1014" stroke={STEEL} strokeWidth={1.5} />
    <rect x={P[0] + 60} y={P[1] + 50} width={P[2] - P[0] - 160} height={P[3] - P[1] - 100} fill="none" stroke={STEEL_D} strokeWidth={1.2} />
    {Array.from({length: 4}, (_, i) => <rect key={i} x={P[0] + 76 + i * ((P[2] - P[0] - 192) / 4)} y={P[1] + 66} width={(P[2] - P[0] - 192) / 4 - 12} height={P[3] - P[1] - 132} fill={INKS[1 + ((i + k * 2) % 6)]} fillOpacity={0.12} stroke={INKS[1 + ((i + k * 2) % 6)]} strokeWidth={1} />)}
    <rect x={k === 0 ? P[2] - 70 : P[0] + 20} y={(P[1] + P[3]) / 2 - 40} width={50} height={80} fill="#2A3440" stroke={COOL_G} strokeWidth={1.2} />
  </g>;
  return <>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>{pkg(A, 0)}{pkg(B, 1)}</Svg>
    <Svg>
      <g opacity={fade(s, CUE.copper - 0.1, CUE.copper + 0.4)}><Tag x={(A[2] + B[0]) / 2} y={330} t="copper traces: dimmed" size={22} anchor="middle" c={COPPER} mono /></g>
      <g opacity={fade(s, CUE.light, CUE.light + 0.5)}><Tag x={(A[2] + B[0]) / 2} y={812} t="glass fibre ribbon, laser light" size={26} anchor="middle" c={COOL_G} />
        <Tag x={(A[2] + B[0]) / 2} y={842} t="bends no tighter than the fibre allows" size={19} anchor="middle" c={K.mist} mono /></g>
      <g opacity={fade(s, CUE.between - 0.1, CUE.between + 0.4)}><Tag x={(A[0] + A[2]) / 2} y={A[1] - 18} t="chip" size={30} anchor="middle" /><Tag x={(B[0] + B[2]) / 2} y={B[1] - 18} t="chip" size={30} anchor="middle" />
        <Tag x={A[2] - 45} y={A[3] + 30} t="optical engine" size={17} anchor="middle" c={COOL_G} mono /></g>
    </Svg>
  </>;
};

// --- F: close up, light in glass vs electrons in metal (Review 6: the copper's heat in the heat-map style) ---
const Lanes: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const yG = 420, yM = 760, x0 = 120, x1 = W - 120;
  const gO = fade(s, CUE.because, CUE.because + 0.5), pul = fade(s, CUE.laser - 0.1, CUE.laser + 0.4), mO = fade(s, CUE.pushing - 0.1, CUE.pushing + 0.5);
  const BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1];
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    // the thermal image: the copper radiates (ember field round the trace, flickering), the glass stays cold
    if (mO > 0) drawHeat(ctx, (x, y) => { const d = Math.abs(y - yM), inside = x > x0 && x < x1 ? 1 : 0.2, flick = 0.93 + 0.07 * Math.sin(s * 9 + x / 140);
      return 0.05 + mO * inside * flick * (0.66 * Math.exp(-(d * d) / (2 * 34 * 34)) + 0.3 * Math.exp(-(d * d) / (2 * 120 * 120))); }, 8, 7);
    // glass: cladding and core
    ctx.globalAlpha = gO;
    const cl = ctx.createLinearGradient(0, yG - 60, 0, yG + 60);
    cl.addColorStop(0, 'rgba(200,225,240,0)'); cl.addColorStop(0.15, 'rgba(200,225,240,0.10)'); cl.addColorStop(0.5, 'rgba(200,225,240,0.04)'); cl.addColorStop(0.85, 'rgba(200,225,240,0.10)'); cl.addColorStop(1, 'rgba(200,225,240,0)');
    ctx.fillStyle = cl; ctx.fillRect(x0, yG - 60, x1 - x0, 120);
    ctx.fillStyle = 'rgba(220,240,250,0.35)'; ctx.fillRect(x0, yG - 61, x1 - x0, 1); ctx.fillRect(x0, yG + 60, x1 - x0, 1);
    ctx.fillStyle = 'rgba(200,230,245,0.12)'; ctx.fillRect(x0, yG - 9, x1 - x0, 18);
    ctx.globalAlpha = 1;
    if (pul > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const slot = 110, v = 420, off = (s - CUE.laser) * v;
      for (let k = -2; k < (x1 - x0) / slot + 2; k++) {
        const x = x0 + ((k * slot + off) % (x1 - x0 + slot) + (x1 - x0 + slot)) % (x1 - x0 + slot) - slot / 2;
        const bit = BITS[((k % 16) + 16) % 16]; if (!bit || x < x0 || x > x1) continue;
        const edge = Math.min(1, (x - x0) / 80, (x1 - x) / 80);
        const g = ctx.createLinearGradient(x - 44, 0, x + 44, 0);
        g.addColorStop(0, 'rgba(166,207,221,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.95 * pul * edge})`); g.addColorStop(1, 'rgba(166,207,221,0)');
        ctx.fillStyle = g; ctx.fillRect(x - 44, yG - 4, 88, 8);
        const h = ctx.createRadialGradient(x, yG, 0, x, yG, 46); h.addColorStop(0, `rgba(166,207,221,${0.35 * GLOW * pul * edge})`); h.addColorStop(1, 'rgba(166,207,221,0)');
        ctx.fillStyle = h; ctx.fillRect(x - 46, yG - 46, 92, 92);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // metal: the trace's edges and the electrons jostling in it
    if (mO > 0) {
      ctx.globalAlpha = mO; ctx.strokeStyle = 'rgba(255,230,200,0.7)'; ctx.lineWidth = 1.2; ctx.strokeRect(x0, yM - 22, x1 - x0, 44);
      for (let e = 0; e < 260; e++) {
        const bx = x0 + hash(e, 1) * (x1 - x0), drift = ((s - CUE.pushing) * 30 + bx - x0) % (x1 - x0);
        const x = x0 + drift + Math.sin(s * 23 + e) * 6, y = yM + (hash(e, 2) - 0.5) * 36 + Math.cos(s * 19 + e * 3) * 4;
        ctx.fillStyle = 'rgba(255,245,235,0.85)'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }, [f]); // eslint-disable-line
  return <>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={gO}><Tag x={x0} y={yG - 86} t="light in glass" size={34} c={COOL_G} /></g>
      <g opacity={pul}><Tag x={x0 + 300} y={yG - 86} t="laser pulses: each one a bit" size={22} c={K.mist} mono /></g>
      <g opacity={fade(s, CUE.wastes, CUE.wastes + 0.5)}><Tag x={x1} y={yG + 110} t="far less energy wasted" size={30} anchor="end" /></g>
      <g opacity={mO}><Tag x={x0} y={yM - 150} t="electrons in metal" size={34} c={EMB.hot} />
        <Tag x={x0 + 360} y={yM - 150} t="copper: the push becomes heat (thermal image)" size={22} c={K.mist} mono /></g>
    </Svg>
  </>;
};

// --- G: arithmetic, optically (Review 5 N53): drawn like a real silicon-photonics layout, not a circuit board. Light enters at
// grating couplers (focusing gratings), runs in single-mode waveguides that only ever bend smoothly (S-bends, radius-limited), and
// passes a Clements-style mesh of Mach-Zehnder interferometers: two directional couplers (the waveguides come within a few
// hundred nanometres for a coupling length) with a thermo-optic heater (gold) on one arm between them and another before them.
// Outputs pass ring resonators and end on germanium photodetectors. Brightness = |amplitude|^2 through the real 2x2 maths. ---
type C2 = [number, number];
const N = 6, COLS = 4, PITCH = 64, MY0 = 400, X_IN = 200, X_MESH = 250, COLW = 330, X_OUT = X_MESH + COLS * COLW + 20;
const GAP = 12, LC = 24, LS = 44, DC_SEP = 170, VPX = 560, HW = 18;   // HW: heater half-length               // px: coupler gap, coupling length, S-bend length, DC spacing; light speed
type El = {x: number; i: number; k: 'dc' | 'ps'; v: number};
const ELS: El[] = [];
const MZIS: {xc: number; i: number}[] = [];
for (let c = 0; c < COLS; c++) for (let i = c % 2; i < N - 1; i += 2) {
  const xc = X_MESH + (c + 0.5) * COLW; MZIS.push({xc, i});
  ELS.push({x: xc - COLW / 2, i, k: 'ps', v: 6.28 * hash(c + 5, i + 3)});                  // external phase (heater before the MZI)
  ELS.push({x: xc - DC_SEP / 2, i, k: 'dc', v: 0}); ELS.push({x: xc, i, k: 'ps', v: 0.7 + 1.6 * hash(c, i)}); ELS.push({x: xc + DC_SEP / 2, i, k: 'dc', v: 0});
}
ELS.sort((a, b) => a.x - b.x);
// waveguide i's y at x: straight at its row, pulled toward its partner at each directional coupler by a raised-cosine S-bend
const bump = (dx: number) => { const d = Math.abs(dx); return d <= LC / 2 ? 1 : d >= LC / 2 + LS ? 0 : 0.5 * (1 + Math.cos(Math.PI * (d - LC / 2) / LS)); };
const wy = (i: number, x: number) => {
  let y = MY0 + i * PITCH;
  for (const e of ELS) if (e.k === 'dc' && Math.abs(x - e.x) < LC / 2 + LS) {
    const off = ((PITCH - GAP) / 2) * bump(x - e.x);
    if (e.i === i) y += off; else if (e.i + 1 === i) y -= off;
  }
  return y;
};
const inputAt = (t: number): C2[] => Array.from({length: N}, (_, i) => { const slot = Math.floor(t / 0.55); const a = 0.25 + 0.75 * hash(i * 13 + slot, 77); return [Math.sqrt(a), 0]; });
const evolve = (v: C2[], xUpTo: number): C2[] => {
  const a = v.map((z) => [...z] as C2), r = Math.SQRT1_2;
  for (const e of ELS) { if (e.x > xUpTo) break;
    if (e.k === 'ps') { const [x, y] = a[e.i], c = Math.cos(e.v), sn = Math.sin(e.v); a[e.i] = [x * c - y * sn, x * sn + y * c]; }
    else { const p = a[e.i], q = a[e.i + 1]; a[e.i] = [r * (p[0] - q[1]), r * (p[1] + q[0])]; a[e.i + 1] = [r * (q[0] - p[1]), r * (q[1] + p[0])]; }   // [1 i; i 1]/sqrt2
  }
  return a;
};
const GOLD = '#C9A24A', GOLD_D = '#8C6C2A', WG = '#6D7C8A';
const Mesh: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const on = fade(s, CUE.by - 0.2, CUE.by + 0.5), lit = smooth(u01(s, CUE.processors - 0.3, CUE.arithmetic + 0.4));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = on;
    // the die: oxide cladding over silicon, a faint process texture
    ctx.fillStyle = '#161C22'; ctx.fillRect(70, MY0 - 120, W - 140, (N - 1) * PITCH + 240);
    ctx.strokeStyle = 'rgba(175,183,194,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(70, MY0 - 120, W - 140, (N - 1) * PITCH + 240);
    // metal first (it sits above the waveguides): heaters and their routing to the bond pads, 45-degree jogs only
    for (const e of ELS) if (e.k === 'ps') {
      const y = wy(e.i, e.x), up = e.i < N / 2, padY = up ? MY0 - 95 : MY0 + (N - 1) * PITCH + 95;
      ctx.strokeStyle = GOLD_D; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.75 * on; ctx.beginPath();
      ctx.moveTo(e.x - HW + 3, y); ctx.lineTo(e.x - HW + 3, padY + (up ? 16 : -16)); ctx.lineTo(e.x - HW - 9, padY); ctx.moveTo(e.x + HW - 3, y); ctx.lineTo(e.x + HW - 3, padY + (up ? 16 : -16)); ctx.lineTo(e.x + HW + 9, padY); ctx.stroke();
      ctx.globalAlpha = on; ctx.fillStyle = GOLD; ctx.fillRect(e.x - HW, y - 3.5, 2 * HW, 7);
      ctx.fillStyle = GOLD_D; ctx.fillRect(e.x - HW - 15, padY - 6, 12, 12); ctx.fillRect(e.x + HW + 3, padY - 6, 12, 12);
    }
    // waveguides (smooth curves only), grating couplers, rings, detectors
    ctx.strokeStyle = WG; ctx.lineWidth = 2.2;
    for (let i = 0; i < N; i++) { ctx.beginPath(); for (let x = X_IN; x <= X_OUT + 140; x += 3) { const y = wy(i, x); x === X_IN ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    for (let i = 0; i < N; i++) {
      const y = MY0 + i * PITCH;
      ctx.beginPath(); ctx.moveTo(X_IN, y - 1); ctx.lineTo(X_IN - 70, y - 13); ctx.lineTo(X_IN - 70, y + 13); ctx.lineTo(X_IN, y + 1); ctx.fillStyle = WG; ctx.fill();   // taper
      for (let g = 0; g < 9; g++) { const r = 14 + g * 5; ctx.beginPath(); ctx.arc(X_IN - 56, y, r, Math.PI - 0.42, Math.PI + 0.42); ctx.lineWidth = 2.2; ctx.stroke(); }  // focusing grating
      ctx.beginPath(); ctx.arc(X_OUT + 40, y - 26, 20, 0, 7); ctx.lineWidth = 2.2; ctx.stroke();                                              // ring resonator
      ctx.fillStyle = '#3B4048'; ctx.fillRect(X_OUT + 140, y - 12, 46, 24); ctx.fillStyle = GOLD; ctx.fillRect(X_OUT + 146, y - 16, 34, 4); ctx.fillRect(X_OUT + 146, y + 12, 34, 4);   // Ge detector
    }
    ctx.globalAlpha = 1;
    if (lit <= 0) return;
    // light: at each x the field is the input that entered (x - X_IN)/v seconds ago, through the elements already passed
    ctx.globalCompositeOperation = 'lighter';
    const front = X_IN - 70 + lit * (X_OUT + 210 - X_IN);
    const pw: number[][] = Array.from({length: N}, () => []), xs: number[] = [];
    for (let x = X_IN - 60; x < Math.min(front, X_OUT + 140); x += 4) {
      xs.push(x); const a = evolve(inputAt(s - (x - X_IN) / VPX), x);
      for (let i = 0; i < N; i++) pw[i].push(Math.min(1.2, a[i][0] ** 2 + a[i][1] ** 2));
    }
    for (const [w, c, al] of [[16, '166,207,221', 0.10 * GLOW], [6, '166,207,221', 0.4 * GLOW], [2, '255,255,255', 0.95]] as [number, string, number][]) {
      ctx.lineWidth = w; ctx.lineCap = 'round';
      for (let i = 0; i < N; i++) for (let k = 1; k < xs.length; k++) {
        ctx.strokeStyle = `rgba(${c},${al * pw[i][k]})`; ctx.beginPath();
        ctx.moveTo(xs[k - 1], xs[k - 1] < X_IN ? MY0 + i * PITCH : wy(i, xs[k - 1])); ctx.lineTo(xs[k], xs[k] < X_IN ? MY0 + i * PITCH : wy(i, xs[k])); ctx.stroke();
      }
    }
    // the input spots on the gratings, the rings and detectors light with what reaches them
    for (let i = 0; i < N; i++) {
      const y = MY0 + i * PITCH, p0 = pw[i][0] ?? 0, pe = xs.length && xs[xs.length - 1] > X_OUT + 100 ? pw[i][pw[i].length - 1] : 0;
      const g = ctx.createRadialGradient(X_IN - 56, y, 0, X_IN - 56, y, 40); g.addColorStop(0, `rgba(166,207,221,${0.5 * GLOW * p0})`); g.addColorStop(1, 'rgba(166,207,221,0)');
      ctx.fillStyle = g; ctx.fillRect(X_IN - 100, y - 40, 90, 80);
      if (pe > 0) { ctx.strokeStyle = `rgba(166,207,221,${0.45 * pe})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X_OUT + 40, y - 26, 20, 0, 7); ctx.stroke();
        ctx.fillStyle = `rgba(166,207,221,${0.55 * pe})`; ctx.fillRect(X_OUT + 140, y - 12, 46, 24); }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'butt';
  }, [f]); // eslint-disable-line
  const lab = (t0: number) => fade(s, t0, t0 + 0.4);
  const yB = MY0 + (N - 1) * PITCH + 160;
  return <>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={on}><Tag x={X_IN - 80} y={MY0 - 134} t="numbers in, as light" size={22} c={K.mist} mono />
        <Tag x={X_OUT + 190} y={MY0 - 134} t="results out" size={22} c={K.mist} mono anchor="end" /></g>
      <g opacity={lab(CUE.processors) * (1 - lab(CUE.arithmetic))}>
        <Tag x={X_IN - 80} y={yB} t="grating couplers" size={20} c={K.white} mono />
        <Tag x={X_MESH + 260} y={yB} t="interferometers · gold: heaters that set each one" size={20} c={K.white} mono />
        <Tag x={X_OUT + 190} y={yB} t="rings · detectors" size={20} c={K.white} mono anchor="end" />
      </g>
      <g opacity={lab(CUE.arithmetic)}><Tag x={W / 2} y={yB} t="where two beams meet they interfere: a multiply and an add, done by the light itself" size={26} anchor="middle" /></g>
    </Svg>
  </>;
};

export const Chip: React.FC = () => {
  const s = useT();
  // phase envelopes (dissolves of ~0.3 s at each change)
  const pA = 1 - fade(s, CUE.and - 0.1, CUE.and + 0.2);
  const pB = fade(s, CUE.and - 0.1, CUE.and + 0.2) * (1 - fade(s, CUE.light - 0.25, CUE.light + 0.05));
  const pE = fade(s, CUE.light - 0.25, CUE.light + 0.05) * (1 - fade(s, CUE.because - 0.15, CUE.because + 0.25));
  const pF = fade(s, CUE.because - 0.15, CUE.because + 0.25) * (1 - fade(s, CUE.by - 0.3, CUE.by));
  const pG = fade(s, CUE.by - 0.3, CUE.by);
  const push = 1 + 0.03 * u01(s, CUE.and, CUE.light);
  const title: [string, string] = s < CUE.and ? ['Chips, designed with AI', 'illustrative']
    : s < CUE.light - 0.1 ? ['Chips, stacked', 'a cross-section, drawn to scale from published dimensions']
    : s < CUE.by - 0.15 ? ['Between chips', 'drawn visible: real links use infrared light, about 1.3 µm']
    : ['Arithmetic, optically', 'early 2030s · illustrative'];
  const src = s < CUE.and ? 'AI-assisted chip placement: Mirhoseini et al., Nature 2021 (method debated) · drawing illustrative'
    : s < CUE.light - 0.1 ? 'High-bandwidth memory: 12 memory chips on a logic chip, joined by through-silicon vias; JEDEC HBM3 stack ≤ 720 µm · cooling between layers: prototypes · drawn, not a micrograph'
    : s < CUE.by - 0.15 ? 'Co-packaged optics: laser light in glass fibre between chips (e.g. Nvidia, Broadcom 2025) · light drawn visible; real links use infrared · drawing illustrative'
    : 'Photonic AI processor: Ahmed et al., Nature 2025 · layout after silicon-photonics meshes (Clements et al. 2016) · brightness: real 2x2 interference · not to scale';
  return <AbsoluteFill style={{background: '#000'}}>
    {pA > 0 && <AbsoluteFill style={{opacity: pA}}><Floorplan s={s} /></AbsoluteFill>}
    {pB > 0 && <AbsoluteFill style={{opacity: pB, transform: `scale(${push})`, transformOrigin: '45% 70%'}}><Stack s={s} /></AbsoluteFill>}
    {pE > 0 && <AbsoluteFill style={{opacity: pE}}><Link s={s} /></AbsoluteFill>}
    {pF > 0 && <AbsoluteFill style={{opacity: pF}}><Lanes s={s} /></AbsoluteFill>}
    {pG > 0 && <AbsoluteFill style={{opacity: pG}}><Mesh s={s} /></AbsoluteFill>}
    <Title t={title[0]} sub={title[1]} />
    {s >= CUE.by - 0.3 && <SimTag at={CUE.by} />}
    {/* QA 12 Dec: a black halo so the 1 mm ruler (top at y 160) passes behind the source line instead of striking through it */}
    <Svg><text x={110} y={SRC_Y} fill={K.mist} fontSize={17} fontFamily={F_MACHINE} fontWeight={400} stroke="#000" strokeWidth={7} style={{paintOrder: 'stroke'}}>{src}</text></Svg>
  </AbsoluteFill>;
};
