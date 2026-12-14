// P6 rock weathering, design B "Follow the boulder" (docs/field_design.md, approved 11 Dec): L131 176.78 -> 203.45 and L133 220.05 -> end.
// Every phrase changes the picture (cues from vo/P6/words.json). Real plates first; code draws only where a number or a process lives.
//  IntoStone   P6-020b  rain on stone -> a real basalt hand specimen -> push into one olivine grain, where the rock dissolves (ions + water film in code)
//  DeltaIons   P6-021   the ions carry over into the delta from the ISS; rivers -> sea -> locked away
//  Boulder     P6-022a  a real basalt boulder; on "surface" one hairline traces its skin (all the rain can reach: 6 m² for 1 m)
//  Crush       P6-022b  real crusher (supplied ERW footage), then rock dust in hands on "fine", + the grind ladder 1 m -> 0.1 mm, surface 6 -> 60,000 m² landing on "flour" (100 µm, Beerling et al. 2020)
//  SpreadField P6-023   real ERW spreading (supplied aerial) -> the same field from orbit, the boulder's 6 ha to scale; reacts in years;
//                       on "crops" the soil between the grass (supplied) with Ca / Mg / K
//  PullOut     P6-025   supplied quarry footage (hauler tipping basalt) -> the globe; one year's rock (20 Gt at 40 t/ha =
//                       5 million km²) as a square to scale; then year after year to 2140 / 2290 on a linear rule
//  MiningBars  P6-026a  stone-textured linear bars over Bingham Canyon: rock for the air as a range (16-80 Gt/yr) vs all mining today (~66 Gt/yr)
//  FutureSlot  P6-026b  the future operation: Geoff's Midjourney quarry still, slow lateral drift, SIMULATION tag
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut} from '../lib/theme';
import {SimTag} from '../lib/SimTag';
import {Globe} from './Globe';
import {Caption, Clip, Head, F_MACHINE, F_NARRATOR, FPS, H, HEAT, Lab, Label, MIST, STEEL, Shade, Still25, W, W6, WHITE, cue, fade, lerp, rng, smooth, snap, u01, useT} from './kit';

const CREST = HEAT.crest;
const fmt = (v: number) => Math.round(v).toLocaleString('en-US');
const Tag: React.FC<{t: string; o?: number}> = ({t, o = 1}) => (   // mono tag, top-left (placeholders and plate notes)
  <div style={{position: 'absolute', left: 64, top: 48, fontFamily: F_MACHINE, fontSize: 20, color: MIST, opacity: o, textShadow: '0 1px 4px rgba(0,0,0,0.9)'}}>{t}</div>
);

// ---------- ions leaving a grain surface: Ca²⁺ / Mg²⁺ (white) and HCO₃⁻ (crest), alive all the time ----------
type Ion = {a: number; sp: number; ph: number; k: number; dy: number};
const IONS: Ion[] = (() => { const r = rng(4242); return Array.from({length: 14}, (_, i) => ({a: r() * 1.4 - 0.2, sp: 0.18 + r() * 0.16, ph: r(), k: i % 3, dy: (r() - 0.5) * 0.5})); })();
const ION_T = ['Ca²⁺', 'Mg²⁺', 'HCO₃⁻'];

// ======================= P6-020b  INTO THE STONE =======================
// public/p6/basalt_macro.jpg = James St. John, olivine basalt, Keeler, California (Flickr 16540711697, CC BY 2.0), 1024x864.
// public/p6/xpl.mp4 = Geoff's supplied clip (11 Dec): a basalt thin section under crossed polars, a real circular microscope field,
// 488x488, shown as a loupe at ~1.1x (never full frame). The water film and the ions are drawn on one real crystal edge in it.
const MAC_W = 1024, MAC_H = 864, GRAIN: [number, number] = [425, 232];       // an olivine grain (img px)
const LOUPE = {x: 1350, y: 500, d: 540};                                        // centre and diameter on screen
const XPL = 488;
// the edge between the big white (plagioclase) crystal and the purple pyroxene, in clip px
const XEDGE: [number, number][] = [[262, 128], [285, 160], [300, 200], [318, 250], [332, 292]];
export const IntoStone: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({ac: cue('L131', 'acidic'), ba: cue('L131', 'basalt'), di: cue('L131', 'dissolves')}), []);
  const end = W6(198.45);                                                       // the cut (old at + 7.27, warped)
  const mac = fade(s, C.ba - 1.3, C.ba - 0.45);
  // the push into the hand specimen: k 1.3 -> 2.6 toward the grain, the grain drifting left of centre to make room for the loupe
  const u = easeInOut(u01(s, C.ba - 1.3, end));
  const k = lerp(1.3, 2.6, u);
  const q0x = W / 2 + (GRAIN[0] - MAC_W / 2) * 1.3, q0y = H / 2 + (GRAIN[1] - MAC_H / 2) * 1.3;
  const qx = lerp(q0x, 560, u), qy = lerp(q0y, 560, u);
  const tx = qx - GRAIN[0] * k, ty = qy - GRAIN[1] * k;
  // the loupe opens from the grain, just after "basalt", and pushes slowly
  const lo = snap(u01(s, C.ba + 0.35, C.ba + 1.05));
  const XS = Math.round((C.ba + 0.35 - at) * FPS);                               // shot frame where the loupe (and the xpl clip) opens
  const lx = lerp(qx, LOUPE.x, lo), ly = lerp(qy, LOUPE.y, lo), ld = lerp(30, LOUPE.d, lo);
  const zk = 1 + 0.07 * u01(s, C.ba + 0.35, end);                               // slow push inside the field of view
  const sc = (LOUPE.d / XPL) * zk;
  const P = ([x, y]: [number, number]): [number, number] => [LOUPE.x + (x - XPL / 2) * sc, LOUPE.y + (y - XPL / 2) * sc];
  const re = fade(s, C.di - 0.3, C.di + 0.3);
  const film = XEDGE.map(P).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const t = s - C.di;
  const edgeAt = (a: number): [number, number] => { const f = Math.max(0, Math.min(0.999, a)) * (XEDGE.length - 1), i = Math.floor(f), w = f - i;
    const [x0, y0] = P(XEDGE[i]), [x1, y1] = P(XEDGE[i + 1]); return [lerp(x0, x1, w), lerp(y0, y1, w)]; };
  const ring = Math.hypot(LOUPE.x - qx, LOUPE.y - qy);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{opacity: 1 - mac}}><Clip src="p6/rain.mp4" push={0} k0={1.25} origin="88% 55%" /></AbsoluteFill>
    <AbsoluteFill style={{opacity: mac, overflow: 'hidden'}}>
      <Img src={staticFile('p6/basalt_macro.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MAC_W, height: MAC_H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${k})`}} />
      {/* hard side light: the far side of the rock falls off to black; darker on the right, where the loupe sits */}
      <AbsoluteFill style={{background: `linear-gradient(110deg, rgba(0,0,0,0) 30%, rgba(0,0,0,${0.55 + 0.25 * lo}) 85%)`}} />
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: lo}}>
      {/* where the microscope looks: a ring on the grain, two hairlines to the loupe */}
      <circle cx={qx} cy={qy} r={34} fill="none" stroke={CREST} strokeWidth={2} />
      {ring > 1 && [-1, 1].map((sg) => { const nx = (LOUPE.x - qx) / ring, ny = (LOUPE.y - qy) / ring, px = -ny * sg, py = nx * sg;
        return <line key={sg} x1={qx + px * 34} y1={qy + py * 34} x2={lx + px * ld / 2} y2={ly + py * ld / 2} stroke={CREST} strokeWidth={1} opacity={0.6} />; })}
    </svg>
    {lo > 0 && <div style={{position: 'absolute', left: lx - ld / 2, top: ly - ld / 2, width: ld, height: ld, borderRadius: '50%', overflow: 'hidden', background: '#000',
      boxShadow: `0 0 0 2px ${CREST}, 0 10px 40px rgba(0,0,0,0.8)`}}>
      <div style={{position: 'absolute', left: (ld - XPL * sc * (ld / LOUPE.d)) / 2, top: (ld - XPL * sc * (ld / LOUPE.d)) / 2, width: XPL * sc * (ld / LOUPE.d), height: XPL * sc * (ld / LOUPE.d)}}>
        {/* paced: the 6 s clip starts when the loupe opens and ends on its last frame at the cut (it used to run out ~1.8 s early and hold) */}
        <Sequence from={XS} layout="none"><OffthreadVideo src={staticFile('p6/xpl.mp4')} startFrom={Math.max(Math.round(0.5 * FPS), Math.round(6 * FPS) - 1 - (Math.round((end - at) * FPS) - XS))} muted style={{width: '100%', height: '100%'}} /></Sequence>
      </div>
    </div>}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: re * lo}}>
      <defs><clipPath id="loupe"><circle cx={LOUPE.x} cy={LOUPE.y} r={LOUPE.d / 2 - 2} /></clipPath></defs>
      <g clipPath="url(#loupe)">
        {/* the water film on the crystal's surface (cool hairline), and the ions leaving it into the groundmass */}
        <polyline points={film} fill="none" stroke="#000" strokeWidth={9} opacity={0.6} strokeLinejoin="round" />
        <polyline points={film} fill="none" stroke={STEEL} strokeWidth={4} strokeLinejoin="round" strokeDasharray="14 9" strokeDashoffset={-t * 40} />
        {t > -0.3 && IONS.map((p, i) => {
          const ph = ((t * p.sp * 1.6 + p.ph) % 1 + 1) % 1, [ex, ey] = edgeAt(p.a);
          const x = ex + ph * 260, y = ey + ph * 120 * (0.4 + p.dy) + Math.sin((t + p.ph) * 3) * 5, o = Math.min(1, ph * 6) * (1 - ph);
          const c = p.k === 2 ? CREST : WHITE;
          return <g key={i} opacity={o}><circle cx={x} cy={y} r={7} fill={c} stroke="#000" strokeOpacity={0.5} />
            {i < 6 && <text x={x + 12} y={y - 10} fill={c} fontSize={24} fontFamily={F_MACHINE} style={{paintOrder: 'stroke'}} stroke="rgba(0,0,0,0.7)" strokeWidth={4}>{ION_T[p.k]}</text>}</g>; })}
      </g>
    </svg>
    <Lab x={LOUPE.x} y={LOUPE.y + LOUPE.d / 2 + 18} t="a thin slice under the microscope (crossed polarisers)" size={20} mono c={MIST} center o={fade(s, C.ba + 0.8, C.ba + 1.2)} />
    <Shade />
    <Label t="rain + carbon dioxide: a weak acid" o={fade(s, C.ac - 0.2, C.ac + 0.4) * (1 - fade(s, C.ba - 0.8, C.ba - 0.4))} size={32} y={120} />
    <Label t="basalt: dark volcanic rock, rich in calcium and magnesium" o={fade(s, C.ba - 0.2, C.ba + 0.3) * (1 - fade(s, C.di - 0.4, C.di))} size={32} y={120} />
    <Label t="where acid water touches a crystal, the rock dissolves" o={fade(s, C.di, C.di + 0.4)} size={32} y={120} />
    <Caption t="Water film and ions drawn in code" o={mac} since={s - C.ba + 1.3} plate />
  </AbsoluteFill>;
};

// ======================= P6-021  RIVER TO SEA, the ions carried over =======================
export const DeltaIons: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), t = s - at;
  const C = useMemo(() => ({riv: cue('L131', 'rivers'), tens: cue('L131', 'tens')}), []);
  return <AbsoluteFill><Still25 src="p6/delta.jpg" push={0.07} drift={[0.02, 0.004]} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {IONS.map((p, i) => { const u = Math.min(1, Math.max(0, t / 2.4 + p.ph * 0.15)), x = lerp(-20, 700 + p.ph * 600, smooth(u)), y = H * (0.42 + p.dy * 0.5) + Math.sin(t * 2 + i) * 8;
        return <circle key={i} cx={x} cy={y} r={4.5} fill={p.k === 2 ? CREST : WHITE} opacity={(1 - u) * 0.9} />; })}
    </svg>
    <Shade /><Shade />
    <Label t="carried down rivers to the sea" o={fade(s, C.riv - 0.2, C.riv + 0.4) * (1 - fade(s, C.tens - 0.6, C.tens - 0.2))} size={32} y={120} />
    <Label t="locked away for tens of thousands of years" o={fade(s, C.tens - 0.2, C.tens + 0.4)} size={32} y={120} />
    </AbsoluteFill>;
};

// ======================= P6-022a  THE BOULDER =======================
// public/p6/boulder.jpg: Pixabay 966979 (a basalt boulder, Queensland), cropped y 120-840 of 979, scaled 1.5x. Its skin, traced on the
// graded plate (1024-px view x 1.875 = screen px); the boulder runs off the top and bottom of the frame, so the trace is open.
const SHELL: [number, number][] = ([[65, 580], [80, 530], [95, 480], [110, 420], [125, 370], [140, 320], [150, 280], [165, 230], [178, 180], [183, 120], [185, 60], [190, -4], [480, -4], [500, 12], [530, 30], [580, 58], [640, 70], [700, 78], [760, 95], [830, 120], [880, 140], [905, 175], [925, 230], [935, 280], [930, 320], [915, 370], [895, 420], [870, 480], [845, 540], [828, 580]] as [number, number][]).map(([x, y]) => [x * 1.875, y * 1.875] as [number, number]);
export const Boulder: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({slow: cue('L131', 'slow', 2), bou: cue('L131', 'boulder'), surf: cue('L131', 'surface')}), []);
  const u = easeInOut(u01(s, at, W6(209.0))), k = 1.0 + 0.06 * u;              // to the cut (old at + 4.7, warped)
  const tr = snap(u01(s, C.surf - 0.25, C.surf + 0.7));
  let len = 0; for (let i = 1; i < SHELL.length; i++) { const a = SHELL[i - 1], b = SHELL[i]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const pts = SHELL.map(([x, y]) => `${x},${y}`).join(' ');
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '45% 55%'}}>
      <Img src={staticFile('p6/boulder.jpg')} style={{width: W, height: H}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <polyline points={pts} fill="none" stroke="#000" strokeWidth={7} opacity={0.5 * tr} strokeLinejoin="round" />
        <polyline points={pts} fill="none" stroke={CREST} strokeWidth={3.5} strokeLinejoin="round" strokeDasharray={`${len * tr} ${len}`} />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 25%)'}} />
    <Shade />
    <Lab x={110} y={64} t="a basalt boulder" size={40} shadow o={fade(s, C.bou - 0.2, C.bou + 0.3)} />
    <Label t="natural weathering is slow" o={fade(s, C.slow - 0.3, C.slow + 0.3) * (1 - fade(s, C.surf - 0.5, C.surf - 0.1))} size={32} top={124} />
    <Label t="the rain reaches only its outer skin" o={fade(s, C.surf - 0.1, C.surf + 0.4)} size={32} top={124} />
    <Label t="a 1 m boulder: 6 m² of surface" o={fade(s, C.surf + 0.3, C.surf + 0.8)} size={26} top={172} />
  </AbsoluteFill>;
};

// ======================= P6-022b  GRIND IT: real crushing, the surface ladder =======================
// surface of 1 m³ cut into cubes of side d: 6 m² × (1 m / d). Flour = 0.1 mm (P80 ≈ 100 µm, Beerling et al. 2020): 60,000 m² = 6 ha.
const RUNGS = [{d: '1 m boulder', a: 6}, {d: '10 cm', a: 60}, {d: '1 cm', a: 600}, {d: '1 mm', a: 6000}, {d: 'flour, 0.1 mm', a: 60000}];
export const Crush: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const T = useMemo(() => [cue('L131', 'Grind'), cue('L131', 'same', 1), cue('L131', 'rock', 2), cue('L131', 'fine'), cue('L131', 'flour')], []);
  const n = T.filter((x) => s >= x - 0.05).length;                             // rungs reached
  const i = Math.max(0, n - 1);
  const g = n === 0 ? 0 : snap(u01(s, T[i] - 0.05, T[i] + 0.25));
  const val = n === 0 ? 6 : lerp(i === 0 ? 6 : RUNGS[i - 1].a, RUNGS[i].a, g);
  const x0 = 160, x1 = 1700, y = 800, X = (k: number) => lerp(x0, x1, k / 4);   // G9 (QA 12 Dec): the scale lifted out of the subtitle band (was 905)
  const CUT = Math.round((T[3] - 0.03 - at) * FPS);
  return <AbsoluteFill style={{background: '#000'}}>
    {/* supplied ERW footage: a mobile crusher in a basalt quarry, then (on "fine") rock dust running through gloved hands */}
    <Sequence durationInFrames={CUT}><Clip src="p6/erw_crusher_s24.mp4" push={0} /></Sequence>
    <Sequence from={CUT}><Clip src="p6/erw_flour_s24.mp4" push={0} /></Sequence>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 42%, rgba(0,0,0,0) 60%), linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.8) 100%)'}} />
    <div style={{position: 'absolute', left: 110, top: 250}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST}}>the same 1 m³ of rock, crushed</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '112%', fontSize: 132, color: WHITE, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>{fmt(val)} m²</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST}}>of surface for the rain</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: CREST, marginTop: 8, opacity: fade(s, T[4] + 0.1, T[4] + 0.4)}}>6 hectares: about 8 football pitches</div>
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={x0} x2={x1} y1={y} y2={y} stroke={WHITE} strokeWidth={1} opacity={0.25} />
      {RUNGS.map((r, k) => { const on = s >= T[k] - 0.05, o = on ? 1 : 0.3;
        return <g key={k} opacity={o}>
          <circle cx={X(k)} cy={y} r={k === 4 ? 8 : 6} fill={on ? (k === 4 ? CREST : WHITE) : 'none'} stroke={WHITE} strokeWidth={1.5} />
          <text x={X(k)} y={y - 22} fill={WHITE} fontSize={24} fontFamily={F_MACHINE} textAnchor={k === 0 ? 'start' : k === 4 ? 'end' : 'middle'}>{r.d}</text>
          <text x={X(k)} y={y + 40} fill={k === 4 ? CREST : MIST} fontSize={24} fontFamily={F_MACHINE} textAnchor={k === 0 ? 'start' : k === 4 ? 'end' : 'middle'}>{fmt(r.a)} m²</text>
        </g>; })}
    </svg>
    <Caption t="Surface of 1 m³ cut into cubes of side d: 6 m² × (1 m ÷ d) · flour: grains of 0.1 mm, as assumed by Beerling et al. 2020 (Nature)" plate />
  </AbsoluteFill>;
};

// ======================= the Calcite plate (NASA ISS013-E-14843, 6 May 2006, public domain), used by P6-023 only (P6-025 has its own footage, audit R12) =======================
// public/p6/calcite.jpg 3032x2010 = the original minus its bottom caption strip. Scale ≈ 6 m per px (the worked quarry, ~7 km long per NASA, spans ~1,100 px). The photo is
const CAL_W = 3032, CAL_H = 2010, MPX = 6.0;                                    // (NASA's frame-number strip cropped off the bottom)
const FIELD: [number, number] = [2522, 1548];                                    // one tilled field south of the quarry
const SQ = Math.sqrt(60000) / MPX;                                              // 6 ha = 245 m square, in image px

// F8 field view: the plate upright, centred on the field, k ≈ 2.1 -> 2.3 screen px per image px
const FIELD_K0 = 2.13, FIELD_K1 = 2.3;

// ======================= P6-023  SPREAD IT ON FARMLAND -> the boulder becomes a field =======================
export const SpreadField: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({farm: cue('L131', 'farmland'), same: cue('L131', 'same', 2), runs: cue('L131', 'runs'), few: cue('L131', 'few'), crops: cue('L131', 'crops'), min: cue('L131', 'minerals')}), []);
  const SOIL = Math.round((C.crops - 0.15 - at) * FPS);                         // hard cut to the soil close-up on "crops"
  const end = W6(217.85);                                                       // the cut (old at + 6.5, warped)
  const rise = fade(s, C.same - 0.45, C.same + 0.15);                           // ground -> orbit dissolve
  const k = lerp(FIELD_K0, FIELD_K1, easeInOut(u01(s, C.same - 0.45, end)));
  const tx = W / 2 - FIELD[0] * k, ty = H / 2 - FIELD[1] * k;
  const g = smooth(u01(s, C.same, C.runs + 0.1));
  const side = Math.sqrt(lerp(6, 60000, Math.pow(g, 3))) / MPX * k;            // grows from the boulder's 6 m² to the flour's 6 ha
  const cx = W / 2, cy = H / 2;
  const react = u01(s, C.few - 0.3, C.crops);                                    // grains fade as they react
  const grains = useMemo(() => { const r = rng(91); return Array.from({length: 120}, () => [r() - 0.5, r() - 0.5, r()]); }, []);
  const bar = (500 / MPX) * k;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{opacity: 1 - rise, overflow: 'hidden'}}>
      <Clip src="p6/erw_spread_s24.mp4" push={0} />
    </AbsoluteFill>
    <AbsoluteFill style={{opacity: rise, overflow: 'hidden'}}>
      <Img src={staticFile('p6/calcite.jpg')} style={{position: 'absolute', left: 0, top: 0, width: CAL_W, height: CAL_H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${k})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {g > 0 && <>
          <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill="rgba(70,72,78,0.35)" stroke="#000" strokeWidth={5} opacity={0.6} />
          <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill="none" stroke={CREST} strokeWidth={2.5} />
          {grains.map(([a, b, c], i) => <circle key={i} cx={cx + a * side * 0.92} cy={cy + b * side * 0.92} r={1.3} fill="#B9BEC6" opacity={g * (1 - Math.min(1, react * (1 + c))) * 0.8} />)}
        </>}
        <circle cx={cx} cy={cy} r={2.5} fill={WHITE} opacity={fade(s, C.same - 0.1, C.same + 0.2) * (1 - g)} />
        <g opacity={rise}>
          <line x1={1760 - bar} x2={1760} y1={852} y2={852} stroke={WHITE} strokeWidth={2} />
          <line x1={1760 - bar} x2={1760 - bar} y1={844} y2={860} stroke={WHITE} strokeWidth={2} /><line x1={1760} x2={1760} y1={844} y2={860} stroke={WHITE} strokeWidth={2} />
          <text x={1760 - bar / 2} y={834} fill={WHITE} fontSize={20} fontFamily={F_MACHINE} textAnchor="middle">500 m</text>
        </g>
      </svg>
    </AbsoluteFill>
    {/* "while the crops get minerals they thrive on": the soil between the grass (supplied), Ca / Mg / K */}
    <Sequence from={SOIL}><Clip src="p6/erw_soil_s24.mp4" push={0} />{/* paced: 2.67 s clip, 2.92 s on screen (was 0.95) */}
      {['calcium', 'magnesium', 'potassium'].map((t, i) => <Lab key={t} x={1400} y={300 + i * 64} t={t} size={44} shadow o={fade(s, C.min - 0.3 + i * 0.25, C.min + 0.1 + i * 0.25)} />)}
    </Sequence>
    <Shade />
    <Label t="spread on farmland with ordinary farm spreaders" o={fade(s, C.farm - 0.3, C.farm + 0.2) * (1 - rise)} size={32} y={120} />
    <Lab x={110} y={64} t="the same boulder, ground and spread: 6 hectares" size={36} shadow o={fade(s, C.same + 0.2, C.runs) * (s < C.crops - 0.15 ? 1 : 0)} />
    <Lab x={110} y={112} t="245 m × 245 m, drawn to scale" size={22} mono c={MIST} shadow o={fade(s, C.same + 0.4, C.runs + 0.2) * (s < C.crops - 0.15 ? 1 : 0)} />
    <Label t="it reacts within a few years" o={fade(s, C.few - 0.3, C.few + 0.2) * (1 - fade(s, C.crops - 0.4, C.crops))} size={32} top={152} />
    <Label t="and the crops get the minerals" o={fade(s, C.crops - 0.1, C.crops + 0.3)} size={32} y={120} />
    <Caption t="Farmland beside Calcite quarry, Rogers City, Michigan, from the ISS, May 2006 (NASA ISS013-E-14843) · square to scale, ≈ 6 m per pixel" o={rise * (s < C.crops - 0.15 ? 1 : 0)} since={s - C.same + 0.45} plate top={206} />
  </AbsoluteFill>;
};

// ======================= camera maths shared with Globe.tsx (same conventions), for drawing on the sphere =======================
type V = [number, number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const unit = (lat: number, lon: number): V => [-Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.cos(rad(lon))];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const FOV = 50;
const camera = (lat: number, lon: number, alt: number, heading: number) => {
  const N = unit(lat, lon);
  const north = nrm(add([0, 1, 0], N, -N[1])), east = nrm(cross(north, N));
  const dir = add([0, 0, 0] as V, add(north.map((x) => x * Math.cos(rad(heading))) as V, east, Math.sin(rad(heading))));
  const fwd: V = [-N[0], -N[1], -N[2]];
  const right = nrm(cross(fwd, dir)), up = cross(right, fwd);
  const pos: V = [N[0] * (1 + alt), N[1] * (1 + alt), N[2] * (1 + alt)];
  const tn = Math.tan(rad(FOV) / 2), aspect = W / H;
  const project = (la: number, lo: number): [number, number, boolean] => {
    const X = unit(la, lo), d = add(X, pos, -1), z = dot(d, fwd);
    const px = dot(d, right) / z, py = dot(d, up) / z;
    return [((px / (aspect * tn) + 1) / 2) * W, (1 - (py / tn + 1) / 2) * H, z > 0 && dot(X, pos) > 1];
  };
  return project;
};
// a point offset from (lat, lon) by (east, north) km on the ground (sinusoidal, equal-area)
const offset = (lat: number, lon: number, e: number, n: number): [number, number] => { const la = lat + n / 111.2; return [la, lon + e / (111.2 * Math.cos(rad(la)))]; };

// ======================= P6-025  A YEAR OF ROCK: a real quarry, then the globe; a year's rock, then 100-250 years =======================
// 11 Dec (audit R12: no image used twice): opens on Geoff's supplied quarry footage (an articulated hauler tipping basalt; F02b, the
// 22.6-27.36 s shot, public/p6/erw_haul.mp4) under "grinding and spreading", hard cut on "tens" to the globe over the US corn belt,
// which pulls out while one year's rock grows as a square to scale. (Was a pull-out from the Calcite ISS plate shared with P6-023.)
const R_KM = 6371;
const SQ_C: [number, number] = [41.0, -93.0];                                  // the square settles on the US corn belt
const YEAR_KM = Math.sqrt(20e9 / 40 / 100);                                     // 20 Gt ÷ 40 t/ha = 5.0e8 ha = 5.0 million km² -> 2,236 km side
export const PullOut: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({gr: cue('L133', 'grinding'), sp: cue('L133', 'spreading'), tens: cue('L133', 'tens'), year: cue('L133', 'year') + 0.25,
    hund: cue('L133', 'hundred', 3), two: cue('L133', 'two', 1), years: cue('L133', 'years.') + 0.3}), []);
  const CUTS = C.tens + 0.35, CUT = Math.round((CUTS - at) * FPS);
  // altitude keyframes (km) after the cut, log-eased between
  const K: [number, number][] = [[CUTS, 900], [C.tens + 1.7, 14000], [W6(242.44), 16500]];   // last key: old at + 7.4, warped
  let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++;
  const ku = easeInOut(u01(s, K[i][0], K[i + 1][0]));
  const altKm = Math.exp(lerp(Math.log(K[i][1]), Math.log(K[i + 1][1]), ku));
  const lat = SQ_C[0] + 4 * smooth(u01(s, CUTS, C.year)), lon = SQ_C[1] + 6 * smooth(u01(s, CUTS, C.year)), heading = 0;
  const project = camera(lat, lon, altKm / R_KM, heading);
  // one year's rock: grows from one 6 ha field to 2,236 km on cropland
  const gy = smooth(u01(s, C.tens + 1.1, C.year));
  const half = Math.exp(lerp(Math.log(0.1225), Math.log(YEAR_KM / 2), gy));
  const sqPts = (() => { const out: [number, number, boolean][] = []; const n = 24;
    const edge = (e0: number, n0: number, e1: number, n1: number) => { for (let j = 0; j < n; j++) { const u = j / n; const o = offset(SQ_C[0], SQ_C[1], lerp(e0, e1, u) * half, lerp(n0, n1, u) * half); out.push(project(o[0], o[1])); } };
    edge(-1, -1, 1, -1); edge(1, -1, 1, 1); edge(1, 1, -1, 1); edge(-1, 1, -1, -1); return out; })();
  // 100 to 250 years: a linear rule 2040 -> 2290, the square refilled once a year
  const y100 = smooth(u01(s, C.hund - 0.25, C.hund + 0.45)), y250 = smooth(u01(s, C.two - 0.1, C.years));
  const yr = 100 * y100 + 150 * y250;
  const pulse = yr > 0 ? 0.1 + 0.16 * (1 - ((yr / 5) % 1)) : 0.16;
  const rx0 = 300, rx1 = 1620, ry = 820, RX = (y: number) => lerp(rx0, rx1, (y - 2040) / 250);   // G9 (QA 12 Dec): the rule and its years out of the subtitle band (was 880)
  const onGlobe = s >= CUTS;
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={CUT}><Clip src="p6/erw_haul_s24.mp4" push={0} /><Shade />
      <Label t="grinding and spreading rock" o={fade(s, C.gr - 0.3, C.gr + 0.2)} size={32} y={120} /></Sequence>
    <Sequence from={CUT}>
      <AbsoluteFill>
        <Globe lat={lat} lon={lon} alt={altKm / R_KM} pitch={0} heading={heading} decl={18} sunLon={-75} heat={0} heatR={0} shiftX={0} shiftY={0} lights={0.4} anomMix={0} year={2000} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {gy > 0 && <polygon points={sqPts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill={`rgba(232,166,74,${pulse})`} stroke={CREST} strokeWidth={2.5} opacity={Math.min(1, gy * 3)} />}
        <g opacity={fade(s, C.hund - 0.4, C.hund)}>
          <line x1={rx0} x2={RX(2040 + 100 * y100)} y1={ry} y2={ry} stroke={HEAT.hot} strokeWidth={6} />
          <line x1={RX(2140)} x2={RX(2140 + 150 * y250)} y1={ry} y2={ry} stroke={HEAT.hot} strokeWidth={3} strokeDasharray="12 9" />
          {[2040, 2140, 2290].map((y) => <g key={y} opacity={y === 2040 ? 1 : y === 2140 ? y100 : y250}>
            <line x1={RX(y)} x2={RX(y)} y1={ry - 12} y2={ry + 12} stroke={WHITE} strokeWidth={1.5} />
            <text x={RX(y)} y={ry + 44} fill={WHITE} fontSize={22} fontFamily={F_MACHINE} textAnchor="middle" style={{paintOrder: 'stroke'}} stroke="rgba(0,0,0,0.75)" strokeWidth={4}>{y === 2040 ? '2040' : y === 2140 ? '2140 · 100 years' : '2290 · 250 years'}</text></g>)}
          <text x={RX(2040 + yr)} y={ry - 22} fill={CREST} fontSize={22} fontFamily={F_MACHINE} textAnchor="middle" style={{paintOrder: 'stroke'}} stroke="rgba(0,0,0,0.75)" strokeWidth={4}>year {Math.max(1, Math.round(yr))}</text>
        </g>
      </svg>
    </Sequence>
    <Lab x={110} y={64} t="one year's rock: 20 billion tonnes" size={36} shadow o={fade(s, C.tens + 1.2, C.tens + 1.7)} />
    <Lab x={110} y={112} t="spread at 40 t per hectare, it covers 5 million km²: about a third of the world's cropland" size={22} mono c={MIST} shadow o={fade(s, C.year - 0.4, C.year + 0.1)} />
    <Lab x={110} y={150} t="and again every year, for 100 to 250 years" size={30} shadow o={fade(s, C.hund - 0.3, C.hund + 0.2)} />
    <Caption t={onGlobe ? 'NASA Blue Marble · 20 billion t ÷ 40 t/ha = 5 million km² (field brief central estimate) · world cropland 1,573 million ha (FAO) · years: the film\'s estimate, linear axis'
      : 'A hauler tipping crushed basalt in a quarry · supplied footage'} top={204} w={onGlobe ? 560 : 1640} since={onGlobe ? s - CUTS : undefined} plate={!onGlobe} />
  </AbsoluteFill>;
};

// ======================= P6-026a  COMPARABLE TO ALL MINING TODAY: stone-textured linear bars over Bingham Canyon =======================
// Mining today (≈ 66 Gt/yr): non-metallic minerals ≈ 47 and metal ores ≈ 10 (UNEP IRP Global Resources Outlook 2024, 2020 extraction, shares
// of 95.1 Gt) + coal ≈ 9 (IEA Coal 2025, 2024). Rock for the air: 1,200-1,600 Gt CO₂ at 0.2-0.3 t CO₂ per t rock = 4,000-8,000 Gt, over
// 250 -> 100 years = 16-80 Gt/yr (docs/field_brief_reality.md §3). Drawn as a range, never as one bar.
const MINE = [{k: 'sand, gravel, crushed rock, limestone, clay', v: 47, f: 'none'}, {k: 'metal ores', v: 10, f: 'sepia(0.8) saturate(1.6) hue-rotate(-12deg) brightness(0.9)'}, {k: 'coal', v: 9, f: 'grayscale(1) brightness(0.5) contrast(1.5)'}];
// #108 contrast (Geoff 14 Dec): the scrim's feathered shape, the bars' lift and light edge, a lighter label tone (>= 4.5:1 on the scrim)
const SCRIM = 'radial-gradient(ellipse 52% 46% at 50% 55%, #000 0%, #000 55%, rgba(0,0,0,0.6) 78%, rgba(0,0,0,0) 100%)';
const LIFT = 'brightness(1.14) contrast(1.12)', EDGE = 'inset 0 0 0 1px rgba(245,236,220,0.34), inset 0 2px 0 rgba(245,236,220,0.7)', MIST_L = '#D2BB92';
export const MiningBars: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({ind: cue('L133', 'industry'), comp: cue('L133', 'comparable'), all: cue('L133', 'all'), min: cue('L133', 'mining'), today: cue('L133', 'today')}), []);
  const base = 850, top = 360, Y = (v: number) => base - ((base - top) * v) / 80;   // G9 (QA 12 Dec): lifted out of the subtitle band (was 930 / 330)
  const rk = smooth(u01(s, C.ind - 0.1, C.comp + 0.3)), rr = smooth(u01(s, C.comp, C.comp + 0.6));
  const mk = smooth(u01(s, C.all - 0.1, C.today));
  const xr = 1060, xm = 560, bw = 250;
  let acc = 0;
  const stone = (src: string, f = 'none'): React.CSSProperties => ({backgroundImage: `url(${staticFile(src)})`, backgroundSize: '520px auto', backgroundPosition: 'center', filter: f});
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{opacity: 0.55}}><Still25 src="p6/bingham.jpg" push={0.06} drift={[0.01, 0.004]} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.2) 100%)'}} />
    {/* Geoff 14 Dec (#108): more contrast against the terrain, same style. A feathered scrim over the plot area only darkens and
        desaturates the ground behind the bars, axis and labels (no box edge); bars get a light edge and a lift; axis and labels brighter. */}
    <AbsoluteFill style={{backdropFilter: 'saturate(0.55) brightness(0.62)', WebkitBackdropFilter: 'saturate(0.55) brightness(0.62)',
      WebkitMaskImage: SCRIM, maskImage: SCRIM, background: 'rgba(0,0,0,0.22)'}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[0, 20, 40, 60, 80].map((v) => <g key={v}><line x1={360} x2={1500} y1={Y(v)} y2={Y(v)} stroke={WHITE} strokeOpacity={v === 0 ? 0.95 : 0.24} strokeWidth={v === 0 ? 1.5 : 1} />
        {v === 0 && [360, 1500].map((x) => <line key={x} x1={x} x2={x} y1={base} y2={base + 8} stroke={WHITE} strokeOpacity={0.9} />)}
        <text x={340} y={Y(v) + 7} fill={MIST_L} fontSize={20} fontFamily={F_MACHINE} textAnchor="end" style={{paintOrder: 'stroke'}} stroke="#000" strokeWidth={3} strokeOpacity={0.6}>{v}</text></g>)}
      <text x={360} y={top - 40} fill={MIST_L} fontSize={20} fontFamily={F_MACHINE} style={{paintOrder: 'stroke'}} stroke="#000" strokeWidth={3} strokeOpacity={0.6}>billion tonnes a year · linear</text>
    </svg>
    {/* rock for the air: solid to 16 (250 years), a range up to 80 (100 years) that fades upward (v06, G1: no hatching, no dashed outline) */}
    <div style={{position: 'absolute', left: xr, width: bw, top: Y(16 * rk), height: base - Y(16 * rk), ...stone('p6/stone_rock.jpg', LIFT), boxShadow: rk > 0.02 ? EDGE : undefined}} />
    <div style={{position: 'absolute', left: xr, width: bw, top: Y(16 + 64 * rr), height: Y(16) - Y(16 + 64 * rr), opacity: 0.6 * (rr > 0 ? 1 : 0), ...stone('p6/stone_rock.jpg', 'brightness(0.9) contrast(1.12)'), borderTop: rr > 0.02 ? '1.5px solid rgba(245,236,220,0.6)' : undefined,
      WebkitMaskImage: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,0.25) 100%)', maskImage: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,0.25) 100%)'}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[[16, '250 years: 16'], [80, '100 years: 80']].map(([v, t]) => <g key={v as number} opacity={v === 16 ? rk : rr}>
        <line x1={xr + bw} x2={xr + bw + 24} y1={Y(v as number)} y2={Y(v as number)} stroke={CREST} strokeWidth={1.5} />
        <text x={xr + bw + 32} y={Y(v as number) + 7} fill={CREST} fontSize={22} fontFamily={F_MACHINE}>{t}</text></g>)}
    </svg>
    {/* all mining today, stacked by kind */}
    {MINE.map((b) => { const v0 = acc, v1 = acc + b.v; acc = v1; const y0 = Y(Math.min(v0, 66 * mk)), y1 = Y(Math.min(v1, 66 * mk));
      return <div key={b.k} style={{position: 'absolute', left: xm, width: bw, top: y1, height: Math.max(0, y0 - y1), borderTop: y0 - y1 > 1 ? '1px solid rgba(0,0,0,0.8)' : undefined, ...stone('p6/stone_mine.jpg', `${b.f === 'none' ? '' : b.f + ' '}${b.k === 'coal' ? 'brightness(1.55) contrast(1.1)' : LIFT}`), boxShadow: y0 - y1 > 1 ? EDGE : undefined}} />; })}
    {(() => { let a = 0; return MINE.map((b, j) => { const mid = j === 0 ? 33 : a + b.v / 2; a += b.v;   /* QA 12 Dec: the first label sits high in its block, clear of the 20 tick */ return <Lab key={b.k} x={xm - 18} y={Y(mid) - 14} t={b.k === MINE[0].k ? 'sand, gravel, crushed rock, clay' : b.k} size={20} mono c={WHITE} right shadow o={fade(s, C.min + 0.2, C.today)} />; }); })()}
    <Lab x={xm} y={Y(66) - 92} t="all the mining humanity does today" size={28} o={fade(s, C.all, C.min + 0.2)} />
    <Lab x={xm} y={Y(66) - 52} t="about 66 billion t a year" size={22} mono c={MIST_L} shadow o={fade(s, C.min, C.today)} />
    <Lab x={xr} y={Y(80) - 92} t="rock to bring CO₂ back to 350" size={28} o={fade(s, C.ind - 0.1, C.ind + 0.4)} />
    <Lab x={xr} y={Y(80) - 52} t="16 to 80 billion t a year" size={22} mono c={CREST} o={fade(s, C.comp, C.comp + 0.5)} />
    <Caption t="Mining: UNEP IRP Global Resources Outlook 2024 (2020) + coal, IEA 2025 · rock: film estimate (1,200–1,600 Gt CO₂ at 0.2–0.3 t CO₂ per t rock, over 100–250 years)" />
    <Head t="Rock to bring CO₂ back to 350" sub="against all mining today · billion tonnes a year · linear" o={fade(s, at, at + 0.4)} />{/* the planned one-line title ran off the frame: its second half moves to the subtitle */}
  </AbsoluteFill>;
};

// ======================= P6-026b  the future operation (14 Dec: Geoff's Midjourney V9 still) =======================
// "... and a civilisation with superintelligence and robot-built industry is the first one able to attempt it." Then ~2 s of silence
// to the end of the Part (and P7's card, whose line starts 3.5 s in): the picture carries the close on its own.
// public/p6/mj_quarry.jpg = assets/mj_v9/erw_quarry.png: a basalt quarry, driverless haul trucks on the benches, the grinding mill and
// silos, a rail loop loading a unit train of hopper wagons (prep as Footage.tsx Coral). A depiction of the future, so it is marked
// as P6 marks its simulated scenes: the source line names it "this film's future" (as the charts say "this film's simulation"), and
// the film-wide SIMULATION tag (lib/SimTag, docs/viz_audit.md §8 lists 026b) sits top-right from "civilisation" to the last frame.
// 14 Dec (b): the still is replaced by Geoff's approved HappyWan Prime take made from it (public/p6/mj_quarry.mp4, tools/edit/
// p6_mj_media.py --clips: the r2 take, frames 0-143 only, as a fifth truck appears after 6 s). A Clip with no added push (G1): the
// trucks and the take's own slow move carry the close, so the silence at the end still moves. The 6 s take is shorter than the old
// 7.8 s shot, so the cut moved later (p6/shots.tsx QUARRY_CUT, on "and robot-built industry"): 5.7 s, every frame played, no hold.
export const FutureSlot: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const civ = useMemo(() => cue('L133', 'civilisation'), []);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Clip src="p6/mj_quarry.mp4" push={0} />
    <Shade />
    <Caption t="A depiction of this film's future: a basalt quarry, grinding mill and rail loop at the scale of mining" o={fade(s, at + 0.3, at + 0.8)} since={s - at - 0.3} top={64} plate />
    <SimTag at={Math.max(0, civ - at - 0.1)} />
  </AbsoluteFill>;
};
