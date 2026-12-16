// P7-018 / P7-019b · L143 "Further out, the Sun itself becomes a telescope. Its gravity bends passing light, and about five hundred
// and fifty times farther from the Sun than Earth is, that light comes into focus. A spacecraft parked there could photograph a planet
// around another star clearly enough to make out its continents, oceans and clouds."
// 14 Dec notes #13 (build_p7): the optics made real.
//  SolarLens  every ray in real coordinates, to its real focus. General relativity bends a ray passing the Sun at impact parameter
//             b by alpha = 4GM/(c^2 b) (1.75 arcsec at the limb), so it meets the axis at z = b / alpha = b^2 c^2 / 4GM
//             = 547 AU x (b / R_sun)^2: a FOCAL LINE from ~547 AU outward, wider rays focusing farther (b = 1.3 R_sun: 924 AU);
//             usable beyond ~650 AU, where the rays clear the corona (Turyshev & Toth 2020; NASA NIAC Phase I-III).
//             One camera, no fixed screen point: along the axis the scale is linear and the same for every ray in each frame, and
//             zooms out (17,200 -> 1.57 px per AU, 11,000x, over ~6 s, geometric in time so each decade takes as long). Across the
//             axis (superseded 15 Dec: one isotropic scale, see SolarLens) the scale stays where the Sun's radius is 80 px: at the start the picture is isotropic (true shape, the bend
//             invisible, as it is), and as the camera pulls out the cross-axis stretch grows (shown live, bottom left), which is the
//             only way a 1.75-arcsec bend can be seen at all. Straight lines stay straight under the stretch, so each ray is still
//             its true straight path to its true focus, and the Sun is drawn as what it becomes: a lens 160 px tall, a hair wide.
//  RingExo    what the craft sees: the Sun (blocked by the craft's coronagraph) with the planet's light as an Einstein ring hugging
//             its edge (from 650 AU the ring is at b = sqrt(650/547) = 1.09 solar radii, so ring radius = 1.09 x the Sun's).
//             The ring then opens into the image frame: the planet's image lies across the image plane (~1 km for an Earth at
//             30 pc: Turyshev & Toth 2020), and the craft builds it one pixel per position, scanning across it over months;
//             the passes then sharpen (more positions, the blur of the lens's point-spread deconvolved) until continents, oceans
//             and clouds show. The planet: code-drawn (tools/edit/p7_exoplanet.py), an Earth-like world that is not Earth, its disc
//             centred in the frame, filling it to a 14 px margin (v8). Simulation, captioned as illustrative.
import React, {useMemo} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {Caption, HEAT, Lab, MIST, STEEL, W, cueAfter, cueAny, drift, fade, hash, lerp, smooth, twos, u01, useCanvas, useT} from './kit';

const SX = 200, SY = 500, R_SUN = 0.00465047;                          // the Sun's centre (px); its radius in AU
const RPX = 80, S0 = RPX / R_SUN, S1 = 1.57;                           // px per AU along the axis: close (isotropic) -> 1000 AU across
const F1 = 547.0;                                                      // focus of a ray grazing the limb (AU)
const BS: [number, number][] = [[1.0, 0.55], [1.04, 0.6], [1.09, 0.95], [1.15, 0.85], [1.22, 0.7], [1.3, 0.55]];   // impact (R_sun), alpha
const CRAFT_AU = 650;
const LANDMARKS: [number, string][] = [[1, "Earth's orbit · 1 AU"], [30.1, 'Neptune · 30 AU'], [173, 'Voyager 1 · ~173 AU, the farthest probe']];
const STEPS = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];
// v8 QA F19: the tick step no longer switches in one frame. When a finer step drops below 150 px the coarser one takes over
// with a cross-fade: the finer ticks fade out as their spacing shrinks 150 -> 100 px while the coarser ticks fade in.
const rulerSteps = (s: number) => { const i = STEPS.findIndex((v) => v * s >= 150); const step = i < 0 ? 200 : STEPS[i];
  const fine = i > 0 ? STEPS[i - 1] : 0, fineA = fine ? smooth(u01(fine * s, 100, 150)) : 0; return {step, fine, fineA, coarseA: 1 - fineA}; };
const tickLabel = (k: number, st: number) => (st >= 1 ? (k * st).toLocaleString('en-GB') : (k * st).toFixed((String(st).split('.')[1] || '').length));
const fmtAU = (v: number) => (v >= 1 ? v.toLocaleString('en-GB') : v.toFixed(v < 0.01 ? 3 : v < 0.1 ? 2 : 1));
export const LENS_TIMES = (at: number) => {
  const scope = cueAfter('L143', ['telescope'], at - 0.5, at + 2.4, true);
  const bends = cueAny('L143', ['bends', 'bend'], scope + 1.5);
  const earth = cueAfter('L143', ['earth'], bends, bends + 4.5, true);
  const focus = cueAfter('L143', ['focus'], earth, earth + 1.6, true);
  return {scope, bends, earth, focus, z0: scope + 0.1, z1: earth + 0.3};
};
export const SolarLens: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => LENS_TIMES(at), [at]);
  const z = drift(u01(t, C.z0, C.z1));
  const s = Math.exp(lerp(Math.log(S0), Math.log(S1), z));             // px per AU along the axis, this frame
  // 15 Dec (Geoff: "the sun flattens to a line, we need to zoom out properly"): ONE isotropic scale per frame. The Sun keeps its
  // true round shape and shrinks with the zoom (never below a 4 px dot); only the rays' distance from the axis is held at HMIN x b
  // once the true one would be smaller, so their (true) focus points stay visible: "angles exaggerated", said on screen.
  const HMIN = 46, sunR = R_SUN * s, hpx = Math.max(sunR, HMIN);
  const stretch = hpx / sunR;                                            // how much the rays' spread is exaggerated, this frame
  const X = (au: number) => SX + au * s;
  const rays = smooth(u01(twos(t), at + 0.3, C.bends + 0.4));
  const lit = fade(t, C.focus - 1.2, C.focus);                           // the focal line lights on "comes into focus"
  const craft = fade(t, C.focus + 0.1, C.focus + 0.7);
  const canvas = useCanvas((ctx) => {
    // the axis
    ctx.strokeStyle = 'rgba(245,230,222,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, SY); ctx.lineTo(W, SY); ctx.stroke();
    // the rays: parallel from the far-away star system on the left, past the Sun at b, then straight to the focus 547 b^2 AU out and on
    const reach = rays * (W + 200);
    BS.forEach(([b, al]) => [-1, 1].forEach((sg) => {
      const y0 = SY + sg * hpx * b, fx = X(F1 * b * b);
      ctx.strokeStyle = HEAT.crest; ctx.lineWidth = b < 1.09 ? 1.2 : 1.6; ctx.globalAlpha = al * (b < 1.09 ? 0.75 : 1);
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(Math.min(SX, reach), y0);
      if (reach > SX) { const ex = Math.min(reach, W + 50), ey = y0 + (SY - y0) * (ex - SX) / (fx - SX); ctx.lineTo(ex, ey); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }));
    // the focal line: from 547 AU (faint: the rays that made it skimmed the corona) and bright from ~650 AU
    if (lit > 0) {
      const a = X(F1), b = X(CRAFT_AU);
      ctx.globalAlpha = lit * 0.45; ctx.fillStyle = HEAT.crest; ctx.fillRect(a, SY - 2, Math.max(0, b - a), 4);
      ctx.globalAlpha = lit; ctx.fillRect(b, SY - 3, W - b, 6);
      const g = ctx.createRadialGradient(b, SY, 0, b, SY, 26); g.addColorStop(0, 'rgba(255,233,190,0.9)'); g.addColorStop(1, 'rgba(255,233,190,0)');
      ctx.fillStyle = g; ctx.fillRect(b - 26, SY - 26, 52, 52); ctx.globalAlpha = 1;
    }
    // the Sun: always round, at its true size in this frame's (isotropic) scale, at least a 4 px dot with its glow
    const rS = Math.max(sunR, 4), gR = Math.max(rS * 2.4, 18);
    const g = ctx.createRadialGradient(SX, SY, rS * 0.3, SX, SY, gR); g.addColorStop(0, 'rgba(255,236,200,0.85)'); g.addColorStop(0.45, 'rgba(255,200,120,0.28)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(SX, SY, gR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE9C4'; ctx.beginPath(); ctx.arc(SX, SY, rS, 0, Math.PI * 2); ctx.fill();
    // the craft, parked on the focal line
    if (craft > 0) { const cx = X(CRAFT_AU); ctx.globalAlpha = craft; ctx.fillStyle = '#DDE4EC'; ctx.fillRect(cx - 7, SY - 30, 14, 14);
      ctx.strokeStyle = '#DDE4EC'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, SY - 16); ctx.lineTo(cx, SY - 6); ctx.stroke(); ctx.globalAlpha = 1; }
    // the ruler: distance from the Sun along the axis, linear in every frame
    const RY = 760, rs = rulerSteps(s);
    ctx.strokeStyle = 'rgba(245,230,222,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(SX, RY); ctx.lineTo(W - 40, RY); ctx.stroke();
    ([[rs.step, rs.coarseA], [rs.fine, rs.fineA]] as const).forEach(([st, al]) => { if (!st || al <= 0.005) return; ctx.globalAlpha = al;
      for (let k = 0; SX + k * st * s < W - 40; k++) { const x = SX + k * st * s; ctx.beginPath(); ctx.moveTo(x, RY - 6); ctx.lineTo(x, RY + 6); ctx.stroke(); } });
    ctx.globalAlpha = 1;
    LANDMARKS.forEach(([au]) => { const x = X(au); if (x < SX + 30 || x > W - 40) return; ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(x, RY - 18); ctx.lineTo(x, RY); ctx.stroke(); ctx.globalAlpha = 1; });
  }, [t]);
  const RY = 760, rs = rulerSteps(s);
  const ticks: React.ReactNode[] = [];
  // where a coarse and a fine tick coincide (1.0 on both 0.2 and 0.5 steps) one label stays at full strength (the fine one while it
  // is visible) so the two never overlap as "1" over "1.0"
  const isMult = (x: number, st: number) => Math.abs(x / st - Math.round(x / st)) < 1e-6;
  const fineOn = rs.fine > 0 && rs.fineA > 0.005;
  ([[rs.step, rs.coarseA, 'c'], [rs.fine, rs.fineA, 'f']] as const).forEach(([st, al, tag]) => { if (!st || (tag === 'f' && !fineOn)) return;
    for (let k = 1; SX + k * st * s < W - 90; k++) { const v = k * st;
      const both = tag === 'c' ? fineOn && isMult(v, rs.fine) : isMult(v, rs.step);
      if (tag === 'c' && both) continue;
      const o = tag === 'f' && both ? 1 : al; if (o <= 0.005) continue;
      ticks.push(<Lab key={tag + k} x={SX + v * s} y={RY + 12} t={tickLabel(k, st)} size={17} mono c={MIST} center o={o} />); } });
  const o0 = fade(t, at + 0.3, at + 0.8);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <div style={{opacity: o0}}>{ticks}<Lab x={W - 40} y={RY + 36} t="AU from the Sun" size={17} mono c={MIST} right /></div>
    {LANDMARKS.map(([au, n]) => { const x = X(au); const o = fade(x, SX + 40, SX + 110) * fade(x, W - 40, W - 260);
      return o > 0.01 ? <Lab key={n} x={x + 6} y={RY - 44} t={n} size={18} mono c={STEEL} o={o * o0} /> : null; })}
    <Lab x={SX - 40} y={RY + 60} t={stretch < 1.5 ? 'to scale' : 'distances to scale · the rays\u2019 spread exaggerated so the bend shows'}
      size={18} mono c={MIST} o={o0} />
    <Caption t="Solar gravitational lens: light passing the Sun is bent by 4GM/c²b (1.75 arcseconds at its edge) and meets the axis 547 AU × (b/R☉)² away · a focal line from ~547 AU, usable beyond ~650 AU, clear of the corona (Turyshev & Toth, NASA NIAC) · Voyager 1: NASA/JPL"
      o={o0} since={t - at - 0.3} />
  </AbsoluteFill>;
};

// ======================= P7-019b · what a craft at 650 AU sees, and the image it builds
const CX = 960, CY = 540, RF = 300, RS = 232;                         // the frame (= the image), the Sun as seen
// v8 fix (Geoff 15 Dec: "It should fully fit within the circle ... lined up nicely"): the planet's disc is concentric with the ring and
// fills it, a small even margin inside the ring's line (was 0.8 of its radius, the png assumed centred). The disc's true centre and
// radius in p7/sgl_planet.png (1024 px) were fitted to its lit limb (least squares, median residual 0.5 px): centre (514.7, 511.6), r 483.6.
const MARGIN = 14, RP = RF - MARGIN;                                   // the planet disc's radius on screen
const PNG_CX = 514.7 / 1024, PNG_CY = 511.6 / 1024, PNG_R = 483.6 / 1024;
// draw the png so its disc sits at (cx, cy) with radius r
const drawPlanet = (o: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, img: HTMLImageElement, cx: number, cy: number, r: number) => {
  const w = r / PNG_R; o.drawImage(img, cx - PNG_CX * w, cy - PNG_CY * w, w, w); };
const NG = 26;                                                         // the first scan: NG x NG positions across the image plane
export const RingExo: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => {
    const photo = cueAfter('L143', ['photograph', 'see'], at - 0.5, at + 1.8), planet = cueAfter('L143', ['planet'], photo, photo + 0.7);
    const clearly = cueAfter('L143', ['clearly'], planet, planet + 1.4), cont = cueAfter('L143', ['continents'], clearly, clearly + 1.4);
    const clouds = cueAfter('L143', ['clouds'], cont, cont + 1.4, true);
    return {photo, planet, clearly, cont, clouds};
  }, [at]);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  const [handle] = React.useState(() => delayRender('sgl planet'));
  React.useEffect(() => { const i = new Image(); i.onload = () => { setImg(i); continueRender(handle); }; i.src = staticFile('p7/sgl_planet.png'); }, [handle]);
  // the planet at a given resolution: an n x n grid over the frame's square (disc centred, radius RP)
  const grids = useMemo(() => {
    if (!img) return null;
    const at_n = (n: number) => { const c = new OffscreenCanvas(n, n), o = c.getContext('2d')!;
      o.imageSmoothingQuality = 'high'; drawPlanet(o, img, n / 2, n / 2, n / 2 * (RP / RF)); return {c, d: o.getImageData(0, 0, n, n).data}; };
    return {scan: at_n(NG), passes: [52, 104, 208, 416].map(at_n)};
  }, [img]);
  const open = smooth(u01(t, C.photo - 0.3, C.photo + 0.5));            // the ring opens into the image frame
  const scanU = u01(t, C.photo + 0.2, C.clearly - 0.15);                 // the first scan, one position at a time
  const pass = u01(t, C.clearly - 0.15, C.clouds - 0.3) * 5;            // 0..5: sharper passes, then the full image
  const canvas = useCanvas((ctx) => {
    // the Sun, blocked by the craft's coronagraph, and its corona: fades as the image takes over
    const sunO = 1 - open;
    if (sunO > 0.01) {
      ctx.globalAlpha = sunO;
      const g = ctx.createRadialGradient(CX, CY, RS, CX, CY, RS * 2.2); g.addColorStop(0, 'rgba(255,214,160,0.30)'); g.addColorStop(1, 'rgba(255,214,160,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, RS * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(CX, CY, RS, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,233,196,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(CX, CY, RS, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // the Einstein ring: the planet's light, smeared round the Sun at 1.09 of its radius, its brightness uneven as the craft moves
    const rr = lerp(RS * 1.09, RF, open);
    ctx.save(); ctx.globalAlpha = lerp(1, 0.4, open);
    for (let a = 0; a < 900; a++) { const th = (a / 900) * Math.PI * 2, ph = Math.floor(t * 12);
      const w = lerp(2.4 + 2.2 * (0.5 + 0.5 * Math.sin(th * 2 + t * 0.6)) * (0.7 + 0.3 * hash(a, ph)), 1.2, open);
      ctx.fillStyle = open > 0.5 ? 'rgba(245,230,222,0.9)' : th % 1.1 < 0.55 ? '#F2E2C8' : '#D9C6A6';
      ctx.fillRect(CX + Math.cos(th) * rr - w / 2, CY + Math.sin(th) * rr - w / 2, w, w); }
    ctx.restore();
    if (!grids || open < 0.02) return;
    // the image: first scan (cells filled in raster order, the craft's path a boustrophedon), then sharper passes
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, rr - 1, 0, Math.PI * 2); ctx.clip();
    const cell = 2 * RF / NG, x0 = CX - RF, y0 = CY - RF;
    if (pass < 1) {
      const nDone = Math.floor(scanU * NG * NG), d = grids.scan.d;
      for (let k = 0; k < nDone; k++) { const j = Math.floor(k / NG), i0 = k % NG, i = j % 2 ? NG - 1 - i0 : i0, q = (j * NG + i) * 4;
        const nz = (hash(i * 7 + 3, j * 13 + 5) - 0.5) * 70, al = d[q + 3] / 255;
        ctx.fillStyle = `rgb(${d[q] * al + nz},${d[q + 1] * al + nz},${d[q + 2] * al + nz})`; ctx.fillRect(x0 + i * cell, y0 + j * cell, cell + 0.5, cell + 0.5); }
      // the craft: its position in the image plane
      if (nDone < NG * NG) { const j = Math.floor(nDone / NG), i0 = nDone % NG, i = j % 2 ? NG - 1 - i0 : i0;
        ctx.strokeStyle = '#DDE4EC'; ctx.lineWidth = 2; ctx.strokeRect(x0 + i * cell - 3, y0 + j * cell - 3, cell + 6, cell + 6); }
      if (pass > 0) { ctx.globalAlpha = pass; ctx.imageSmoothingEnabled = false; ctx.drawImage(grids.passes[0].c, x0, y0, 2 * RF, 2 * RF); }
    } else {
      const p = Math.min(4, Math.floor(pass)), f = pass - p;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(p < 4 ? grids.passes[p - 1].c : grids.passes[3].c, x0, y0, 2 * RF, 2 * RF);
      if (p < 4) { ctx.globalAlpha = smooth(f); ctx.drawImage(grids.passes[p].c, x0, y0, 2 * RF, 2 * RF); }
      if (pass >= 4 && img) { ctx.globalAlpha = smooth(pass - 4); ctx.imageSmoothingEnabled = true; drawPlanet(ctx, img, CX, CY, RP); }
    }
    ctx.restore();
  }, [t, grids, img]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <Lab x={110} y={80} t="From ~650 AU: the planet's light, bent into a ring round the Sun" size={32} o={fade(t, at, at + 0.4) * (1 - fade(t, C.photo - 0.4, C.photo))} />
    <Lab x={CX} y={CY + RF + 22} t="the image plane, ~1 km across · the craft records one pixel per position, over months" size={19} mono c={MIST} center
      o={fade(t, C.photo + 0.1, C.photo + 0.5) * (1 - fade(t, C.cont - 0.2, C.cont + 0.3))} />
    <Caption t="Simulation, illustrative (after Turyshev & Toth 2020, NASA NIAC solar-gravitational-lens studies: an Earth-like planet 30 parsecs away, its image ~1 km across the image plane, scanned over months and deconvolved) · the planet is an illustration (the ocean world shown next), not a real one"
      o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} />
  </AbsoluteFill>;
};
