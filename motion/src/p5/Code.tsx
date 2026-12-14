// P5 code shots: the Part card, the afternoon vs the five years, the molten-oxide cell, the mirror, the lunar markers, the mass driver's capsule, debris and the beam.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Globe} from '../p6/Globe';
import {CARD6_AT0} from '../p6/Card';
import {easeInOut} from '../lib/theme';
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
import {Earth} from '../earth/Earth';
import {Placeholder} from '../lib/Placeholder';
import {HeatFrames} from '../type/HeatFrames';
import {CardExit, cardEnd, nextIn} from '../cardout/CardExit';
import {CARD_FACE} from '../cardout/faces';
import {INKS} from '../abstract/Neural';
import {Caption, Clip, EMB, LINES, F_MACHINE, FPS, Floor, H, HEAT, Head, Label, LINE, MIST, STEEL, STEEL_D, Still25, Svg, T, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

// ======================= P5-001 · "Part Five. The Hands." The approved heat-vision Earth card =======================
// Face for Part Five (plan_film_wide, Earth motif): a port coast; the camera sits west of the Strait of Gibraltar looking east
// along the Mediterranean, Tanger Med and Algeciras on the two shores. Same rig and type as P2/P3 (earth/Earth + type/HeatFrames).
// Exit: cardout/CardExit (cool-down + micro-descent) into the workers at low sun.
const L5 = Object.fromEntries(LINES.map((l) => [l.line, l]));
export const CARD_E = L5.L103.start + L5.L103.dur, CARD_N = L5.L105.start;    // "...The Hands." ends; L105 starts
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);
// Card progression k = 0.6 (cardout/CardExit cardStage, docs/card_progression.md).
// (the face lives in cardout/faces.ts, same numbers, so P4's last shot can dissolve into this card's frame 0)
export const PartCard: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={CARD_FACE[5].span} earth={CARD_FACE[5].earth}>
  <HeatFrames variant="part" part={5} mode="thermal" overlay />
</CardExit>;

// ======================= P5-003 · an afternoon, then five years (one continuous shot; linear time axis that zooms out) =======================
// "A superintelligence can design a better factory in an afternoon" → a factory floor plan draws itself (machine inks) while a
// clock runs 13:00 → 17:00. "…takes five years of permits, reviews and lawsuits before anyone breaks ground" → the time axis
// zooms out from hours to years: the afternoon collapses to a hairline and the wait runs out to 4.5 years (CEQ average).
// (FILM_PLAN rule for this beat: page → picture. No usable photo of a stack of review volumes could be found tonight, so the
// claim is shown as a measured length of time instead, with its source.)
const ROOMS = (() => { const r = rng(505), out: [number, number, number, number][] = []; const X = 360, Y = 230, Wd = 1200, Hd = 420;
  const split = (x: number, y: number, w: number, h: number, d: number) => { if (d > 4 || (w < 220 && h < 160)) { out.push([x, y, w, h]); return; }
    if (w > h) { const k = 0.3 + r() * 0.4; split(x, y, w * k, h, d + 1); split(x + w * k, y, w * (1 - k), h, d + 1); }
    else { const k = 0.3 + r() * 0.4; split(x, y, w, h * k, d + 1); split(x, y + h * k, w, h * (1 - k), d + 1); } };
  split(X, Y, Wd, Hd, 0); return out; })();
// #87: the review volumes on the shelf, as fractions of the 4.5-year span: [start, width, tone (grey level), height px]
const SPINES = (() => { const r = rng(870), out: [number, number, number, number][] = []; let u = 0;
  while (u < 1) { const w = 0.008 + r() * 0.012; out.push([u, Math.min(w, 1 - u), 92 + Math.floor(r() * 36), 96 + Math.floor(r() * 14)]); u += w; } return out; })();
export const Afternoon: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const tAft = cue('L105', 'afternoon'), tFive = cue('L105', 'five'), tPer = cue('L105', 'permits'), tRev = cue('L105', 'reviews'), tLaw = cue('L105', 'lawsuits'), tGr = cue('L105', 'ground');
  const clock = 13 + 4 * smooth(u01(s, at + 0.4, tAft + 0.6));
  const hh = Math.floor(clock), mm = Math.floor((clock - hh) * 60);
  const planOut = smooth(u01(s, tFive - 0.5, tFive + 0.6));
  const canvas = useCanvas((ctx) => {                               // the plan: rooms snap in one after another, machines in inks, alive
    const done = smooth(u01(s, at + 0.3, tAft + 0.4)) * ROOMS.length, ep = Math.floor(s / 0.6);
    ctx.globalAlpha = 1 - planOut;
    ROOMS.forEach(([x, y, w, h], i) => {
      if (i > done) return; const k = snap(Math.min(1, done - i));
      ctx.strokeStyle = INKS[1 + (i % 6)]; ctx.lineWidth = 1.5; ctx.strokeRect(x + 4, y + 4, (w - 8) * k, (h - 8) * k);
      const r = rng(900 + i), n = Math.round(w * h / 9000);
      for (let j = 0; j < n; j++) { const px = x + 14 + r() * (w - 28), py = y + 14 + r() * (h - 28), tw = hash(i * 50 + j, ep) < 0.1 ? 3 : 0;
        ctx.fillStyle = INKS[1 + Math.floor(r() * 6)]; ctx.fillRect(px * 1 + tw, py, 10 * k, 6 * k); }
    });
    ctx.globalAlpha = 1;
  }, [s, planOut]);
  // the time axis: hours → years
  const A = {l: 200, r: 1720, y: 800};
  const HOURS_5Y = 4.5 * 8766;                                        // 4.5 years in hours
  const zoomU = smooth(u01(s, tFive, tFive + 1.6)), max = Math.exp(lerp(Math.log(8), Math.log(5.2 * 8766), zoomU));
  const xp = (h: number) => A.l + (h / max) * (A.r - A.l);
  const axisOn = fade(s, tAft + 0.2, tAft + 0.7);
  const wait = smooth(u01(s, tPer - 0.2, tGr + 0.3)) * HOURS_5Y;
  const tk = max < 30 ? [0, 2, 4, 6, 8].map((h) => [h, `${h} h`] as [number, string]) : [0, 1, 2, 3, 4, 5].map((y) => [y * 8766, y === 0 ? '0' : `${y} yr`] as [number, string]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <div style={{position: 'absolute', right: 200, top: 96, fontFamily: F_MACHINE, fontSize: 64, color: WHITE, opacity: 1 - planOut, fontVariantNumeric: 'tabular-nums'}}>{String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}</div>
    <Head t="A better factory, designed" sub="one afternoon, by a superintelligence" o={fade(s, at + 0.2, at + 0.7) * (1 - planOut)} />
    <Head t="Before anyone breaks ground" sub="average time for a US environmental impact statement · linear time axis" o={fade(s, tFive + 0.6, tFive + 1.2)} />
    <Svg>
      <g opacity={axisOn}>
        <line x1={A.l} x2={A.r} y1={A.y} y2={A.y} stroke={LINE} strokeWidth={1.5} />
        {tk.map(([h, l]) => <g key={l} opacity={h <= max ? 1 : 0}><line x1={xp(h)} x2={xp(h)} y1={A.y} y2={A.y + 10} stroke={MIST} /><T x={xp(h)} y={A.y + 40} t={l} size={20} c={MIST} anchor="middle" mono /></g>)}
        <rect x={A.l} y={A.y - 100} width={Math.max(1.5, xp(4) - A.l)} height={70} fill={INKS[1]} />
        <T x={Math.max(xp(4), A.l + 4) + 14} y={A.y - 50} t={zoomU < 0.5 ? 'an afternoon · 4 hours' : 'the afternoon'} size={26} c={INKS[1]} />
        {/* sparkle (#87): the wait is the paperwork itself, a shelf of bound review volumes seen spine-on (grey covers in the old steel,
            each with a pale title label and a shadowed edge); the shelf runs out with the wait, so its length stays the 4.5 years */}
        {wait > 0 && <g>
          <defs><clipPath id="eisShelf"><rect x={A.l} y={A.y - 232} width={xp(wait) - A.l} height={114} /></clipPath></defs>
          <rect x={A.l} y={A.y - 230} width={xp(wait) - A.l} height={110} fill="#3E4450" />
          <g clipPath="url(#eisShelf)">{SPINES.map(([u, w, tone, hgt], i) => { const x = A.l + u * (xp(HOURS_5Y) - A.l), ww = w * (xp(HOURS_5Y) - A.l), top = A.y - 120 - hgt;
            return <g key={i}><rect x={x} y={top} width={ww - 1.2} height={hgt} fill={`rgb(${tone + 4},${tone + 8},${tone + 16})`} />
              <rect x={x} y={top} width={Math.min(3, ww * 0.25)} height={hgt} fill="#FFFFFF" opacity={0.18} />
              <rect x={x + ww - 4} y={top} width={2.8} height={hgt} fill="#000" opacity={0.35} />
              <rect x={x + ww * 0.18} y={top + hgt * 0.16} width={ww * 0.62} height={Math.min(22, hgt * 0.2)} fill="#E9E3D6" opacity={0.7} />
              <rect x={x + ww * 0.18} y={top + hgt * 0.78} width={ww * 0.62} height={2} fill="#E9E3D6" opacity={0.35} /></g>; })}</g>
          <rect x={A.l} y={A.y - 121} width={xp(wait) - A.l} height={3} fill="#000" opacity={0.6} />
        </g>}
        {[[tPer, 'permits', 0.18], [tRev, 'reviews', 0.5], [tLaw, 'lawsuits', 0.8]].map(([t, l, u]) => <g key={l as string} opacity={fade(s, t as number, (t as number) + 0.3)}>
          <T x={xp(HOURS_5Y * (u as number))} y={A.y - 250} t={l as string} size={28} anchor="middle" /></g>)}
        <g opacity={fade(s, tGr, tGr + 0.4)}><line x1={xp(HOURS_5Y)} x2={xp(HOURS_5Y)} y1={A.y - 290} y2={A.y} stroke={WHITE} strokeWidth={2} />
          <T x={xp(HOURS_5Y) - 14} y={A.y - 312} anchor="end" t="ground breaks · 4.5 years" size={30} /></g>
      </g>
    </Svg>
    <Caption t="US Council on Environmental Quality, 'Environmental Impact Statement Timelines (2010-2018)', 2020: 4.5 years on average from notice of intent to record of decision; litigation can add years" o={fade(s, tFive + 0.4, tFive + 1)} since={s - tFive - 0.4} c={MIST} />
  </AbsoluteFill>;
};

// ======================= P5-016 · molten oxide electrolysis: a living cutaway; then one cell becomes a line of them =======================
// "A newer process runs electricity through molten ore instead and gives off oxygen. It has only ever run in pilot plants, and in
// this version it reaches industrial scale by the mid-2030s." The diagram moves all the time: oxygen rises from the anode,
// iron collects at the bottom, current flows.
export const Moe: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tElec = cue('L111', 'electricity'), tOx = cue('L111', 'oxygen', 2), tPilot = cue('L111', 'pilot'), tScale = cue('L111', 'industrial');
  const n = 1 + 5 * smooth(u01(s, tScale - 0.2, tScale + 1.6));      // cells in view (1 → a line of 6)
  const k = 1 / (1 + 0.62 * (n - 1) / 5 * 5) ** 0.5;                 // camera pulls back as cells are added
  const canvas = useCanvas((ctx) => {
    const cw = 560 * k, ch = 460 * k, gap = 60 * k, nn = Math.ceil(n), tot = nn * cw + (nn - 1) * gap, x0 = W / 2 - tot / 2 + (nn - n) * (cw + gap) / 2, y0 = 540 - ch / 2 + 40;
    for (let c = 0; c < nn; c++) {
      const a = c === 0 ? 1 : Math.max(0, Math.min(1, n - c)), x = x0 + c * (cw + gap), y = y0;
      ctx.globalAlpha = a;
      ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.strokeRect(x, y, cw, ch);                        // the vessel
      const melt = y + ch * 0.28, iron = y + ch * 0.82;
      const g = ctx.createLinearGradient(0, melt, 0, iron); g.addColorStop(0, '#E46C26'); g.addColorStop(1, '#AE2E1F');
      ctx.fillStyle = g; ctx.fillRect(x + 3, melt, cw - 6, iron - melt);                                // molten oxide (ore + electrolyte)
      for (let i = 0; i < 40; i++) { const px = x + 10 + hash(c * 77 + i, 1) * (cw - 20), py = melt + 6 + hash(c * 77 + i, 2) * (iron - melt - 12);   // churning melt
        ctx.fillStyle = 'rgba(255,190,120,0.35)'; ctx.fillRect(px + Math.sin(s * 1.7 + i) * 6, py + Math.cos(s * 1.3 + i) * 3, 8 * k, 2); }
      ctx.fillStyle = '#C9CED6'; ctx.fillRect(x + 3, iron, cw - 6, y + ch - iron - 3);                    // liquid iron pool (cathode)
      const aw = cw * 0.5, ax = x + (cw - aw) / 2, ay = melt - 18 * k;
      ctx.fillStyle = STEEL_D; ctx.fillRect(ax, ay, aw, 40 * k);                                         // inert anode, dipping into the melt
      ctx.fillRect(x + cw / 2 - 6 * k, y - 80 * k, 12 * k, ay - y + 80 * k);
      const cur = smooth(u01(s, tElec - 0.2, tElec + 0.4));
      if (cur > 0) for (let i = 0; i < 8; i++) {                                                        // current: dashes running down
        const u = ((s * 0.9 + i / 8) % 1); ctx.fillStyle = '#FFE14D'; ctx.globalAlpha = a * cur * 0.9;
        ctx.fillRect(ax + aw * (0.15 + 0.7 * (i / 7)) - 2, ay + 40 * k + u * (iron - ay - 40 * k), 4, 14 * k); }
      ctx.globalAlpha = a;
      const ox = smooth(u01(s, tOx - 1.0, tOx));                                                        // oxygen rises from the anode, always
      for (let i = 0; i < 46; i++) { const u = ((s * 0.35 + hash(c * 13 + i, 5)) % 1); if (hash(c * 13 + i, 6) > ox) continue;
        const px = ax + hash(c * 13 + i, 7) * aw + Math.sin(s * 2 + i) * 4, py = ay - u * (ay - y + 120 * k);
        ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(px, py, 3.2 * k + 1, 0, 6.283); ctx.fill(); }
      for (let i = 0; i < 10; i++) { const u = ((s * 0.25 + hash(c * 31 + i, 8)) % 1);                 // iron droplets sinking
        ctx.fillStyle = '#E8ECF2'; ctx.beginPath(); ctx.arc(x + 20 + hash(c * 31 + i, 9) * (cw - 40), ay + 50 * k + u * (iron - ay - 50 * k), 3 * k + 1, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }, [s, n]);
  const lab = 1 - fade(s, tScale - 0.4, tScale);
  // QA 12 Dec: 'oxygen out' moved right of the bubble column, clear of the source line; the two bottom lines lifted from y 1000
  // (subtitle band) to y 858
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={lab}>
        <g opacity={fade(s, at + 0.4, at + 0.9)}><T x={1290} y={610} t="molten iron ore" size={30} /><T x={1290} y={642} t="iron oxide in an oxide electrolyte, ~1,600 °C" size={20} c={MIST} mono /></g>
        <g opacity={fade(s, tElec, tElec + 0.4)}><T x={560} y={318} t="electricity in" size={30} anchor="end" /></g>
        <g opacity={fade(s, tOx - 0.4, tOx)}><T x={1120} y={262} t="oxygen out" size={30} /></g>
        <g opacity={fade(s, tOx + 0.4, tOx + 0.9)}><T x={1290} y={760} t="liquid iron" size={30} /></g>
        <g opacity={fade(s, tPilot, tPilot + 0.4)}><T x={W / 2} y={858} t="today: pilot cells only" size={30} anchor="middle" c={STEEL} /></g>
      </g>
      <g opacity={fade(s, tScale + 0.8, tScale + 1.3)}><T x={W / 2} y={858} t="mid-2030s, in this version: industrial scale" size={30} anchor="middle" c={STEEL} /></g>
    </Svg>
    <Head t="Molten oxide electrolysis" sub="steel without coal · cutaway, not to scale" o={fade(s, at + 0.1, at + 0.6)} />
    <Caption t="Molten oxide electrolysis: Allanore, Yin and Sadoway, Nature 497, 353-356 (2013); pilot cells by Boston Metal, Woburn, Massachusetts" c={MIST} o={fade(s, at + 0.4, at + 1)} since={s - at - 0.4} />
  </AbsoluteFill>;
};

// ======================= P5-018 · the mirror: one modular plant, two products =======================
// 14 Dec: Geoff's Midjourney V9 still (assets/mj_v9/chem_modular.png), square-on and symmetric, built for the mirror. Cropped so the seam
// between the centre module and the next (x 763 of 1456) is the frame's centre line (public/p5/chem_mirror.jpg). The whole plant first:
// "standard units, built in a factory"; on "Pact" the frame mirrors down the middle (the left half and its reflection), so one plant
// stands for two products: "a nerve agent" lands left, "a fertiliser" right.
// 14 Dec (b): the still is replaced by Geoff's approved HappyWan Prime take made from it (tools/edit/supplied_14dec_media.py), a Clip
// with no added push (G1; the pedestal rise is gone). The whole plant plays the take (public/p5/chem_mirror.mp4, cropped as the still,
// so frame 0's seam is on the centre line). The take orbits slowly right, so a playing mirror would slide the plant into and out of the
// centre line; the mirrored halves therefore HOLD one frame: the take's frame 155, the split's last frame (shot frame 155 = tPact + 0.8 s),
// re-cropped 30 px so its seam is back on the centre line (public/p5/chem_mirror_hold.jpg). The video plays to frame 155 of 193 (no
// hold of a last frame), the held mirror carries the rest of the 13.5 s shot. `img` still takes a single picture for both (old still).
export const Mirror: React.FC<{at: number; desc?: string; img?: string}> = ({at, img}) => {
  const s = useT(at), tFert = cue('L111', 'fertiliser'), tNerve = cue('L111', 'nerve'), tDays = cue('L111', 'days');
  const tUnits = cue('L111', 'units'), tPact = cue('L111', 'Pact');
  const split = smooth(u01(s, tPact - 0.4, tPact + 0.8));
  const fill: React.CSSProperties = {position: 'absolute', top: 0, left: 0, width: W, height: H, objectFit: 'cover'};
  const pic = img ? <Img src={staticFile(img)} style={fill} /> : <OffthreadVideo src={staticFile('p5/chem_mirror.mp4')} muted style={fill} />;
  const held = <Img src={staticFile(img ?? 'p5/chem_mirror_hold.jpg')} style={fill} />;
  const half = (flip: boolean) => <div style={{position: 'absolute', top: 0, height: H, width: W / 2, left: flip ? W / 2 : 0, overflow: 'hidden', transform: flip ? 'scaleX(-1)' : undefined}}>{held}</div>;
  return <AbsoluteFill style={{background: '#000'}}>
    {split < 1 && <AbsoluteFill style={{opacity: 1 - split}}>{pic}</AbsoluteFill>}
    {split > 0 && <AbsoluteFill style={{opacity: split}}>{half(false)}{half(true)}</AbsoluteFill>}
    <Floor o={0.85} from={60} />
    <Svg><line x1={W / 2} x2={W / 2} y1={0} y2={H * split} stroke="#111" strokeWidth={1.5} opacity={split} /></Svg>
    <Label t="standard units, built in a factory" o={fade(s, tUnits - 0.2, tUnits + 0.3) * (1 - fade(s, tPact - 0.4, tPact))} />
    <Label t="reconfigured in days" o={fade(s, tDays - 0.2, tDays + 0.3) * (1 - fade(s, tNerve - 0.6, tNerve - 0.2))} />
    <div style={{position: 'absolute', left: 110, top: 64, opacity: fade(s, tNerve - 0.1, tNerve + 0.3), fontFamily: 'inherit'}}>
      <Lbl t="a nerve agent" /></div>
    <div style={{position: 'absolute', right: 64, top: 64, opacity: fade(s, tFert - 0.4, tFert), textAlign: 'right'}}><Lbl t="a fertiliser" /></div>
  </AbsoluteFill>;
};
const Lbl: React.FC<{t: string}> = ({t}) => <div style={{fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 44, color: WHITE, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{t}</div>;

// ======================= P5-028 · the lunar south pole (LRO mosaic, real) with the two planned bases =======================
export const SouthPole: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tNasa = cue('L119', 'NASA'), tChina = cue('L119', 'China');
  return <AbsoluteFill>
    <Still25 img="p5/south_pole.jpg" push={0.08} drift={[0.015, 0.004]} />
    <Floor o={0.8} />
    <Svg>
      <g opacity={fade(s, tNasa + 0.6, tNasa + 1.1)}><circle cx={960} cy={540} r={9} fill="none" stroke={WHITE} strokeWidth={2} /><line x1={960} x2={960} y1={531} y2={420} stroke={WHITE} strokeWidth={1} />
        <T x={970} y={410} t="the south pole" size={22} mono /></g>
      <g opacity={fade(s, tNasa + 1.0, tNasa + 1.5)}><T x={1180} y={300} t="NASA: a permanent base, 2036" size={34} /><T x={1180} y={334} t="plan · near the pole" size={20} c={MIST} mono /></g>
      <g opacity={fade(s, tChina + 0.3, tChina + 0.8)}><T x={1180} y={410 + 30} t="China, ILRS first version: 2035" size={34} /><T x={1180} y={474} t="aim · near the pole" size={20} c={MIST} mono /></g>
    </Svg>
    <Caption t="NASA Moon Base plans; CNSA statement on the ILRS" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate />
  </AbsoluteFill>;
};

// ======================= P5-030 · electromagnetic launcher =======================
// 14 Dec: Geoff's Midjourney V9 still (assets/mj_v9/lunar_massdriver.png). 14 Dec (b): replaced by his approved HappyWan Prime take
// made from it (public/p5/lunar_massdriver.mp4, tools/edit/supplied_14dec_media.py: the rover backs off, the coil lights race down the
// rail, the take's own slow push-in). A Clip with no added push (G1); 193 frames for a 169-frame shot.
export const MassDriver: React.FC<{at: number; desc?: string}> = ({at}) => {
  const s = useT(at), tShield = cue('L119', 'shielding');
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Clip src="p5/lunar_massdriver.mp4" push={0} />
    <Floor o={0.6} />
    <Label t="electromagnetic launcher" sub="no rockets: the Moon has no air to slow a payload" o={fade(s, at + 0.3, at + 0.8) * (1 - fade(s, tShield - 0.4, tShield))} />
    <Label t="shielding, structure and fuel" o={fade(s, tShield, tShield + 0.4)} />
  </AbsoluteFill>;
};

// ======================= P5-031/032 · orbit: tugs and depots (still), debris cleared, then the beam to the ground (Earth rig) =======================
export const Orbit: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tRob = cue('L119', 'robots'), tDem = cue('L119', 'demonstration'), tBeam = cue('L119', 'beams'), tGround = cue('L119', 'ground', 2);   // #1 is now 'ground-based' (VO v8)
  const DEB = useMemo(() => { const r = rng(616); return Array.from({length: 140}, () => ({x: r() * W, y: 120 + r() * 520, v: 4 + r() * 10, ph: r(), gone: r() < 0.55 ? tRob + 0.4 + r() * 3.2 : 1e9})); }, [tRob]);
  const sat: [number, number] = [1280, 210], gnd: [number, number] = [1010, 820];
  const beam = snap((s - tBeam) / 0.6);
  const canvas = useCanvas((ctx) => {
    for (const d of DEB) { const x = ((d.x + d.v * (s - at) * 6) % (W + 40)) - 20, y = d.y + Math.sin(s * 0.3 + d.ph * 6) * 3;
      const a = 1 - smooth(u01(s, d.gone, d.gone + 0.4)); if (a <= 0) continue;
      ctx.globalAlpha = 0.75 * a; ctx.fillStyle = STEEL; ctx.fillRect(x, y, 3, 3); }
    if (beam > 0) { ctx.globalAlpha = 0.95; ctx.strokeStyle = '#FFE9C2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sat[0], sat[1]);
      ctx.lineTo(lerp(sat[0], gnd[0], beam), lerp(sat[1], gnd[1], beam)); ctx.stroke(); }
    const on = fade(s, tDem, tDem + 0.4); if (on > 0) { ctx.globalAlpha = on; ctx.fillStyle = WHITE; ctx.fillRect(sat[0] - 16, sat[1] - 3, 32, 6); ctx.fillRect(sat[0] - 3, sat[1] - 8, 6, 16); }
  }, [s, beam], false);
  // Match cut into Part Six (12 Dec, docs/match_cuts_20261212.md; was a hard cut from this limb to the card's limb): after "ground."
  // the camera climbs off low orbit (one eased move, the last 2.0 s) onto the Part Six card's own camera and face (p6/Card CARD6_AT0),
  // the heat blooming out of the limb on the way up; the last 0.25 s hand over to the card's Globe at the same camera, so the cut
  // to P6 frame 0 is the same picture. The labels and the beam leave as the climb starts.
  const {durationInFrames: dF} = useVideoConfig(), fl = useCurrentFrame(), u = fl / Math.max(1, dF - 1), e = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
  // round 3: the climb starts under "ground" (2.6 s, was 2.0) on a gentle S-curve (smoothstep, was the strong bezier that packed the
  // 64 deg swing into ~0.5 s), and the turn to the card's face is spread over the whole climb, so it reads as a climb, not a whip
  const end = at + dF / FPS, mvu = Math.min(1, Math.max(0, (s - (end - 2.6)) / (2.6 - 1 / FPS))), mv = mvu * mvu * (3 - 2 * mvu), out = 1 - fade(s, end - 2.2, end - 1.6), C6 = CARD6_AT0;
  const lonA = -8 + 0.8 * e, sunA = 88 + 1.5 * e;
  const cam = {lat: lerp(30, C6.lat, mv), lon: lerp(lonA, C6.lon, mv), alt: Math.exp(lerp(Math.log(0.12), Math.log(C6.alt), mv)), pitch: lerp(58, C6.pitch, mv),
    heading: lerp(95, C6.heading, mv), decl: lerp(-8, C6.decl, mv), sunLon: lerp(sunA, C6.sunLon, mv), dawn: lerp(1.0, C6.dawn, mv),
    shiftX: C6.shiftX * mv, shiftY: C6.shiftY * mv, heat: 1, heatR: 1.45 * io(s, end - 1.5, end - 0.3)};
  const gO = io(s, end - 0.3, end - 1 / FPS);
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth {...cam} dLon={0} dSun={0} grade={0.1 * (1 - mv)} lights={1} />
    {gO > 0 && <AbsoluteFill style={{opacity: gO}}><Globe {...cam} lights={1} anomMix={0} year={1980} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: out}}>
    {canvas}
    <Svg>
      {/* the debris beat itself is P5-032a (Debris.tsx); here the remaining specks keep drifting */}
      <g opacity={fade(s, tDem + 0.3, tDem + 0.8)}><T x={sat[0] + 34} y={sat[1] + 8} t="demonstration satellite · 2040" size={28} /></g>
      <g opacity={fade(s, tGround, tGround + 0.4)}><circle cx={gnd[0]} cy={gnd[1]} r={8} fill="none" stroke="#FFE9C2" strokeWidth={2} /><T x={gnd[0] + 18} y={gnd[1] + 44} t="receiver on the ground" size={26} /></g>
    </Svg>
    <Caption t="Caltech's MAPLE beamed power in orbit and detected it on Earth in 2023" c={MIST} o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ======================= P5-031 · reusable tugs refuelled at depots (batch 3: placeholder until Geoff's Midjourney still) =======================
export const Tug: React.FC<{at: number; desc: string}> = ({at, desc}) => {
  const s = useT(at), tHaul = cue('L119', 'haul');
  return <AbsoluteFill>
    <Placeholder id="P5-031" desc={desc} />
    <Label t="a tug refuels at a depot" o={fade(s, at + 0.3, at + 0.8) * (1 - fade(s, tHaul - 0.3, tHaul))} />
    <Label t="cargo, orbit to orbit" o={fade(s, tHaul, tHaul + 0.4)} />
  </AbsoluteFill>;
};
void Label; void EMB; void HEAT; void MIST;
