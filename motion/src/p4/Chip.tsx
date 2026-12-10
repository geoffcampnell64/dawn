// P4-021 + P4-022 (L99, VO v7 take): a cut-away to the real chip, then what the light looks like. Every cue is in CUE below,
// read from vo/P4/words.json by word, so a re-take only needs the words to stay.
//  Times (021) "...roughly four and a half thousand times as much computing power in the world as there is today."
//    The real wafer (Part One's a14 clip, re-graded), slow push; "4,500×" counts in on the words; footnote on "today".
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
import {F_MACHINE, F_NARRATOR, H, MIST, STEEL, STEEL_D, W, WHITE, EMB, cue, cueEnd, fade, hash, lerp, smooth, snap, u01, useT} from './kit';

const COOL = '#3FA7C9', COOL_G = '#8FE3FF', COPPER = '#C07A45';

// ---- every cue of 021 and 022 (Part seconds) ----
export const CUE = {
  four: cue('L99', 'four'), thousand: cue('L99', 'thousand'), times: cueEnd('L99', 'times'), today: cue('L99', 'today.'),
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
    <AbsoluteFill style={{transform: `scale(${1.04 + 0.05 * u01(s, 183.98, CUE.ai)})`, transformOrigin: '70% 50%'}}>
      <Img src={staticFile('p4/wafer.jpg')} style={{width: W, height: H, filter: 'saturate(0.8) brightness(0.85) contrast(1.05)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 72%)'}} />
    <div style={{position: 'absolute', left: 110, top: 300, opacity: fade(s, 184.2, 184.8)}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: MIST}}>computing power in the world, end of 2040</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 300, lineHeight: 1.05, color: COOL_G, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em'}}>
        {v >= 4500 ? '4,500' : v.toLocaleString('en-US')}×</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 44, color: WHITE, opacity: fade(s, CUE.times - 0.2, CUE.times + 0.3)}}>as much as today</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#C9C2B6', marginTop: 14, opacity: fade(s, CUE.today, CUE.today + 0.6)}}>simulation · typical run that went well: ×4,556 (start of 2027 to end of 2040)</div>
    </div>
    <Svg><Tag x={110} y={H - 40} t="Silicon wafer: the Part One clip, re-graded · Simulation (wargame v5, Pact), run 4316, computing in H100-equivalents · not a forecast" size={18} c={K.mist} mono /></Svg>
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
const S = 0.75;                                   // px per µm (1 mm = 750 px)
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
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(143,227,255,0.9)'); g.addColorStop(1, 'rgba(143,227,255,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52);
      ctx.fillStyle = 'rgba(143,227,255,0.55)'; ctx.fillRect(x - 1.5, y, 3, BASE_Y - y); ctx.globalCompositeOperation = 'source-over';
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
        <Tag x={RX + 34} y={coolY + 36} t="between the layers · in development" size={18} c={COOL_G} mono /></g>
      {/* 1 mm, up the stack */}
      <g opacity={mm}>
        <line x1={RX} x2={RX} y1={BASE_Y} y2={BASE_Y - 1000 * S * mm} stroke={COOL_G} strokeWidth={3} />
        <line x1={RX - 10} x2={RX + 10} y1={BASE_Y} y2={BASE_Y} stroke={COOL_G} strokeWidth={2} />
        <line x1={RX - 10} x2={RX + 10} y1={BASE_Y - 1000 * S * mm} y2={BASE_Y - 1000 * S * mm} stroke={COOL_G} strokeWidth={2} />
        <Tag x={RX + 20} y={BASE_Y - 1000 * S + 34} t="1 mm" size={38} c={COOL_G} />
        <Tag x={RX + 20} y={BASE_Y - 1000 * S + 64} t="up the stack" size={20} c={COOL_G} mono />
      </g>
      {/* 1 cm, across a board: ten times as far, off the screen */}
      <g opacity={cm}>
        <line x1={SX0} x2={SX0 + 10000 * S * cm} y1={BASE_Y + 120} y2={BASE_Y + 120} stroke={STEEL} strokeWidth={3} />
        <line x1={SX0} x2={SX0} y1={BASE_Y + 108} y2={BASE_Y + 132} stroke={STEEL} strokeWidth={2} />
        <Tag x={SX0 + 4} y={BASE_Y + 100} t="1 cm across a circuit board: ten times as far, off the screen →" size={22} c={STEEL} mono />
      </g>
    </Svg>
  </>;
};

// --- E: two chips on a board; the copper bus gives way to a glass fibre carrying laser light ---
const glowLine = (ctx: CanvasRenderingContext2D, pts: [number, number][], core: number, a: number) => {
  // a coherent beam: wide faint halo, tight bright core, white-hot centre
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c, al] of [[22, '143,227,255', 0.05], [10, '143,227,255', 0.12], [4, '143,227,255', 0.5], [1.6, '255,255,255', 0.95]] as [number, string, number][]) {
    ctx.strokeStyle = `rgba(${c},${al * a})`; ctx.lineWidth = w * core; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
};
const Link: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const A = [250, 360, 700, 720], B = [1220, 360, 1670, 720];        // two chip packages (x0, y0, x1, y1)
  const cuO = 1 - 0.8 * smooth(u01(s, CUE.replaces, CUE.replaces + 0.9));
  const beam = smooth(u01(s, CUE.light - 0.05, CUE.light + 0.9));
  const fib = (u: number): [number, number] => [lerp(A[2] - 20, B[0] + 20, u), 540 + Math.sin(u * Math.PI) * 30];
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    // the copper bus: 9 traces, warm with the heat they shed
    for (let i = 0; i < 9; i++) {
      const y = 430 + i * 25; ctx.strokeStyle = COPPER; ctx.globalAlpha = cuO * 0.85; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(A[2], y); ctx.lineTo(B[0], y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the fibre: a glass line, then the laser light filling it from the left chip's emitter
    const pts = Array.from({length: 60}, (_, i) => fib(i / 59));
    ctx.strokeStyle = 'rgba(220,235,245,0.25)'; ctx.lineWidth = 9; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    if (beam > 0) {
      glowLine(ctx, pts.slice(0, Math.max(2, Math.round(60 * beam))), 1, 0.55);
      // pulses: bright packets riding the beam (on/off: the bits)
      for (let p = 0; p < 14; p++) {
        const u = ((s * 0.42 + p / 14) % 1); if (u > beam || hash(p, 3) < 0.3) continue;
        const [x, y] = fib(u), g = ctx.createRadialGradient(x, y, 0, x, y, 20);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(143,227,255,0.6)'); g.addColorStop(1, 'rgba(143,227,255,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, 40, 40); ctx.globalCompositeOperation = 'source-over';
      }
      // the laser at the left chip's edge
      const [ex, ey] = fib(0), g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 40);
      g.addColorStop(0, `rgba(255,255,255,${beam})`); g.addColorStop(0.2, `rgba(143,227,255,${0.7 * beam})`); g.addColorStop(1, 'rgba(143,227,255,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(ex - 40, ey - 40, 80, 80); ctx.globalCompositeOperation = 'source-over';
    }
  }, [f]); // eslint-disable-line
  const pkg = (P: number[], k: number) => <g key={k}>
    <rect x={P[0]} y={P[1]} width={P[2] - P[0]} height={P[3] - P[1]} fill="#0d1014" stroke={STEEL} strokeWidth={1.5} />
    <rect x={P[0] + 70} y={P[1] + 70} width={P[2] - P[0] - 140} height={P[3] - P[1] - 140} fill="none" stroke={STEEL_D} strokeWidth={1.2} />
    {Array.from({length: 4}, (_, i) => <rect key={i} x={P[0] + 90 + i * ((P[2] - P[0] - 180) / 4)} y={P[1] + 90} width={(P[2] - P[0] - 180) / 4 - 14} height={P[3] - P[1] - 180} fill={INKS[1 + ((i + k * 2) % 6)]} fillOpacity={0.12} stroke={INKS[1 + ((i + k * 2) % 6)]} strokeWidth={1} />)}
  </g>;
  return <>
    <Svg>{pkg(A, 0)}{pkg(B, 1)}</Svg>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={fade(s, CUE.copper - 0.1, CUE.copper + 0.4)}><Tag x={(A[2] + B[0]) / 2} y={760} t="copper: dimmed" size={22} anchor="middle" c={COPPER} mono /></g>
      <g opacity={fade(s, CUE.light, CUE.light + 0.5)}><Tag x={(A[2] + B[0]) / 2} y={500} t="glass fibre, laser light" size={26} anchor="middle" c={COOL_G} /></g>
      <g opacity={fade(s, CUE.between - 0.1, CUE.between + 0.4)}><Tag x={(A[0] + A[2]) / 2} y={A[3] + 50} t="chip" size={30} anchor="middle" /><Tag x={(B[0] + B[2]) / 2} y={B[3] + 50} t="chip" size={30} anchor="middle" /></g>
    </Svg>
  </>;
};

// --- F: close up, light in glass vs electrons in metal ---
const Lanes: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const yG = 420, yM = 760, x0 = 120, x1 = W - 120;
  const gO = fade(s, CUE.because, CUE.because + 0.5), pul = fade(s, CUE.laser - 0.1, CUE.laser + 0.4), mO = fade(s, CUE.pushing - 0.1, CUE.pushing + 0.5);
  const BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1];
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    // glass: cladding (faint glass) and core (a fine bright line)
    ctx.globalAlpha = gO;
    const cl = ctx.createLinearGradient(0, yG - 60, 0, yG + 60);
    cl.addColorStop(0, 'rgba(200,225,240,0)'); cl.addColorStop(0.15, 'rgba(200,225,240,0.10)'); cl.addColorStop(0.5, 'rgba(200,225,240,0.04)'); cl.addColorStop(0.85, 'rgba(200,225,240,0.10)'); cl.addColorStop(1, 'rgba(200,225,240,0)');
    ctx.fillStyle = cl; ctx.fillRect(x0, yG - 60, x1 - x0, 120);
    ctx.fillStyle = 'rgba(220,240,250,0.35)'; ctx.fillRect(x0, yG - 61, x1 - x0, 1); ctx.fillRect(x0, yG + 60, x1 - x0, 1);
    ctx.fillStyle = 'rgba(200,230,245,0.12)'; ctx.fillRect(x0, yG - 9, x1 - x0, 18);
    ctx.globalAlpha = 1;
    // laser pulses: each bit slot carries a short bright packet (1) or nothing (0), moving left to right
    if (pul > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const slot = 110, v = 420, off = (s - CUE.laser) * v;
      for (let k = -2; k < (x1 - x0) / slot + 2; k++) {
        const x = x0 + ((k * slot + off) % (x1 - x0 + slot) + (x1 - x0 + slot)) % (x1 - x0 + slot) - slot / 2;
        const bit = BITS[((k % 16) + 16) % 16]; if (!bit || x < x0 || x > x1) continue;
        const edge = Math.min(1, (x - x0) / 80, (x1 - x) / 80);
        const g = ctx.createLinearGradient(x - 44, 0, x + 44, 0);
        g.addColorStop(0, 'rgba(143,227,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.95 * pul * edge})`); g.addColorStop(1, 'rgba(143,227,255,0)');
        ctx.fillStyle = g; ctx.fillRect(x - 44, yG - 4, 88, 8);
        const h = ctx.createRadialGradient(x, yG, 0, x, yG, 46); h.addColorStop(0, `rgba(143,227,255,${0.35 * pul * edge})`); h.addColorStop(1, 'rgba(143,227,255,0)');
        ctx.fillStyle = h; ctx.fillRect(x - 46, yG - 46, 92, 92);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // metal: a copper trace, electrons jostling and drifting, heat rising off it
    if (mO > 0) {
      ctx.globalAlpha = mO; ctx.fillStyle = '#5a3720'; ctx.fillRect(x0, yM - 22, x1 - x0, 44);
      const hot = ctx.createLinearGradient(0, yM - 22, 0, yM + 22); hot.addColorStop(0, 'rgba(222,83,30,0.25)'); hot.addColorStop(0.5, 'rgba(228,108,38,0.45)'); hot.addColorStop(1, 'rgba(222,83,30,0.25)');
      ctx.fillStyle = hot; ctx.fillRect(x0, yM - 22, x1 - x0, 44);
      for (let e = 0; e < 260; e++) {
        const bx = x0 + hash(e, 1) * (x1 - x0), drift = ((s - CUE.pushing) * 30 + bx - x0) % (x1 - x0);
        const x = x0 + drift + Math.sin(s * 23 + e) * 6, y = yM + (hash(e, 2) - 0.5) * 36 + Math.cos(s * 19 + e * 3) * 4;
        ctx.fillStyle = 'rgba(245,230,222,0.8)'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
      }
      for (let m = 0; m < 70; m++) {
        const u = ((s * 0.5 + hash(m, 4)) % 1), x = x0 + hash(m, 5) * (x1 - x0), y = yM - 30 - u * 120;
        ctx.fillStyle = EMB.ember; ctx.globalAlpha = mO * (1 - u) * 0.8; ctx.beginPath(); ctx.arc(x + Math.sin(s * 3 + m) * 6, y, 3, 0, 7); ctx.fill();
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
      <g opacity={mO}><Tag x={x0} y={yM - 120 - 40} t="electrons in metal" size={34} c={EMB.hot} />
        <Tag x={x0 + 360} y={yM - 160} t="copper: the push becomes heat" size={22} c={K.mist} mono /></g>
    </Svg>
  </>;
};

// --- G: arithmetic, optically. A mesh of 2x2 interferometers; brightness = |amplitude|^2 through the real mixing ---
type C2 = [number, number];
const N = 6, COLS = 8, MX0 = 330, MX1 = W - 330, MY0 = 330, MDY = 84, VPX = 520;   // light speed on screen (px/s)
const MZ: {c: number; i: number; t: number; p: number}[] = [];
for (let c = 0; c < COLS; c++) for (let i = c % 2; i < N - 1; i += 2) MZ.push({c, i, t: 0.35 + 1.1 * hash(c, i), p: 6.28 * hash(c + 5, i + 3)});
const colX = (c: number) => MX0 + (c + 0.5) * (MX1 - MX0) / COLS;
const inputAt = (t: number): C2[] => Array.from({length: N}, (_, i) => { const slot = Math.floor(t / 0.55); const a = 0.25 + 0.75 * hash(i * 13 + slot, 77); return [Math.sqrt(a), 0]; });
const mixCols = (v: C2[], upTo: number): C2[] => {
  const a = v.map((z) => [...z] as C2);
  for (const m of MZ) if (m.c < upTo) {
    const [x, y] = [a[m.i], a[m.i + 1]], ct = Math.cos(m.t), st = Math.sin(m.t), cp = Math.cos(m.p), sp = Math.sin(m.p);
    const xp: C2 = [x[0] * cp - x[1] * sp, x[0] * sp + x[1] * cp];                       // phase shifter on the upper arm
    a[m.i] = [ct * xp[0] - st * y[1], ct * xp[1] + st * y[0]];                             // coupler: [c, i s; i s, c]
    a[m.i + 1] = [ct * y[0] - st * xp[1], ct * y[1] + st * xp[0]];
  }
  return a;
};
const Mesh: React.FC<{s: number}> = ({s}) => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  const on = fade(s, CUE.by - 0.2, CUE.by + 0.5), lit = smooth(u01(s, CUE.processors - 0.3, CUE.arithmetic + 0.4));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const yi = (i: number) => MY0 + i * MDY;
    // the chip: waveguides (faint glass) and couplers
    ctx.globalAlpha = on; ctx.strokeStyle = 'rgba(175,183,194,0.35)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < N; i++) { ctx.beginPath(); ctx.moveTo(MX0 - 160, yi(i)); ctx.lineTo(MX1 + 160, yi(i)); ctx.stroke(); }
    for (const m of MZ) { const x = colX(m.c); ctx.strokeStyle = 'rgba(175,183,194,0.5)'; ctx.strokeRect(x - 14, yi(m.i) - 6, 28, MDY + 12); }
    ctx.globalAlpha = 1;
    if (lit <= 0) return;
    // light: sample along x; at each x the field is the input that entered x/v seconds ago, mixed by the couplers already passed
    ctx.globalCompositeOperation = 'lighter';
    const front = MX0 - 160 + lit * (MX1 - MX0 + 320);
    for (let x = MX0 - 160; x < Math.min(front, MX1 + 160); x += 5) {
      const passed = MZ.length ? Array.from({length: COLS}, (_, c) => c).filter((c) => colX(c) < x).length : 0;
      const a = mixCols(inputAt(s - (x - MX0 + 160) / VPX), passed);
      for (let i = 0; i < N; i++) {
        const pw = a[i][0] ** 2 + a[i][1] ** 2, y = yi(i);
        ctx.fillStyle = `rgba(143,227,255,${0.08 * pw})`; ctx.fillRect(x, y - 12, 5, 24);
        ctx.fillStyle = `rgba(143,227,255,${0.35 * pw})`; ctx.fillRect(x, y - 4, 5, 8);
        ctx.fillStyle = `rgba(255,255,255,${0.9 * pw})`; ctx.fillRect(x, y - 1.2, 5, 2.4);
      }
    }
    // the coupler centres glow where two beams meet
    for (const m of MZ) {
      const x = colX(m.c); if (x > front) continue;
      const a = mixCols(inputAt(s - (x - MX0 + 160) / VPX), m.c), pw = a[m.i][0] ** 2 + a[m.i][1] ** 2 + a[m.i + 1][0] ** 2 + a[m.i + 1][1] ** 2;
      const y = MY0 + (m.i + 0.5) * MDY, g = ctx.createRadialGradient(x, y, 0, x, y, 50);
      g.addColorStop(0, `rgba(143,227,255,${0.22 * pw})`); g.addColorStop(1, 'rgba(143,227,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 50, y - 50, 100, 100);
    }
    ctx.globalCompositeOperation = 'source-over';
  }, [f]); // eslint-disable-line
  return <>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={on}><Tag x={MX0 - 160} y={MY0 - 50} t="numbers in, as light" size={22} c={K.mist} mono />
        <Tag x={MX1 + 160} y={MY0 - 50} t="results out, as light" size={22} c={K.mist} mono anchor="end" /></g>
      <g opacity={fade(s, CUE.arithmetic, CUE.arithmetic + 0.5)}><Tag x={W / 2} y={MY0 + (N - 1) * MDY + 100} t="where two beams meet they interfere: a multiply and an add, done by the light itself" size={26} anchor="middle" /></g>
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
    : s < CUE.light - 0.1 ? 'High-bandwidth memory: 12 memory chips on a logic chip, joined by through-silicon vias; JEDEC HBM3 stack height ≤ 720 µm · interlayer liquid cooling: research prototypes · drawn, not a micrograph'
    : s < CUE.by - 0.15 ? 'Co-packaged optics: laser light in glass fibre between chips (e.g. Nvidia, Broadcom 2025) · light drawn visible; real links use infrared · drawing illustrative'
    : 'Photonic processor running AI models: Ahmed et al. (Lightmatter), Nature 2025 · a mesh of interferometers; brightness from a real 2x2 interference calculation · illustrative';
  return <AbsoluteFill style={{background: '#000'}}>
    {pA > 0 && <AbsoluteFill style={{opacity: pA}}><Floorplan s={s} /></AbsoluteFill>}
    {pB > 0 && <AbsoluteFill style={{opacity: pB, transform: `scale(${push})`, transformOrigin: '45% 70%'}}><Stack s={s} /></AbsoluteFill>}
    {pE > 0 && <AbsoluteFill style={{opacity: pE}}><Link s={s} /></AbsoluteFill>}
    {pF > 0 && <AbsoluteFill style={{opacity: pF}}><Lanes s={s} /></AbsoluteFill>}
    {pG > 0 && <AbsoluteFill style={{opacity: pG}}><Mesh s={s} /></AbsoluteFill>}
    <Title t={title[0]} sub={title[1]} />
    <Svg><Tag x={110} y={H - 40} t={src} size={17} c={K.mist} mono /></Svg>
  </AbsoluteFill>;
};
