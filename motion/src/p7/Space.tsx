// P7 code shots, part 2 (L143-L145), batch 4: the Sun as a lens at its real scales (one zoom), the ring that resolves into an
// exoplanet, probes across the solar system and the interstellar probe, the physical-work crossover closing the gap, and the CO2
// chart zooming out in time to the century-scale drawdown.
import React, {useMemo} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {easeInOut} from '../lib/theme';
import climate from './data/climate.json';
import {SimTag} from '../lib/SimTag';
import {THINK_LABEL, THINK_X as THINK_SHARED} from '../lib/series';
import labourData from '../data/labour.json';
import {Caption, EMB, F_MACHINE, H, HEAT, Head, Lab, MIST, STEEL, TODAY, W, WHITE, cue, cueAfter, cueAny, fade, hash, lerp, smooth, snap, twos, u01, useCanvas, useT} from './kit';

// ======================= P7-018/019a · L143 "Further out, the Sun's own gravity bends light. About five hundred and fifty times farther
// from the Sun than Earth is, that bending brings a distant star system into focus." (pending re-take: "the Sun itself becomes a
// telescope. Its gravity bends passing light, and about 550 times farther ... that light comes into focus"; every beat is found by its
// words, so either take times itself.) Batch 4 (Geoff): the Sun itself, at the scales involved, in ONE continuous shot:
//   close  the Sun as a disc; light from a star system far behind it (left) passes its limb and bends toward the axis
//   zoom   "About 550 times farther": the camera pulls out (each frame a linear scale; the scale bar says how far), Earth's orbit,
//          Jupiter's, Neptune's and Voyager 1 come in under the focal point, which stays put on screen: it is 550 AU out
//   focus  the rays meet on the axis (the focal line runs on beyond); a spacecraft parks on it
// Bend angles are exaggerated (the real bend is 1.75 arcseconds): the convergence point is drawn where it really is at the end of the
// zoom (550 AU) and held there on screen while the scale shrinks under it. Sources: Turyshev & Toth (NASA NIAC); Voyager 1 NASA/JPL.
const SX = 250, SY = 520, R_SUN = 0.00465;                           // Sun's radius in AU
const S0 = 15000, S1 = 2.0;                                          // px per AU: close (Sun r = 70 px) -> end (550 AU = 1100 px)
const ORBITS: [string, number][] = [["Earth's orbit · 1 AU", 1], ['Jupiter · 5 AU', 5.2], ['Neptune · 30 AU', 30.1]];
const niceBar = (s: number) => { for (const L of [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200]) if (L * s >= 110) return L; return 200; };
export const SolarLens: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => {
    const bends = cueAny('L143', ['bends', 'bend'], at + 2.3), about = cueAfter('L143', ['about'], at + 2, bends + 1.4);
    const fifty = cueAfter('L143', ['fifty'], about, about + 1.0), earth = cueAfter('L143', ['earth'], fifty, fifty + 1.6);
    const focus = cueAfter('L143', ['focus'], earth, earth + 3.2, true), scope = cueAfter('L143', ['telescope'], at - 0.5, -1);
    return {bends, about, fifty, earth, focus, scope, lightIn: cueAfter('L143', ['bending', 'light'], earth, earth + 0.7)};
  }, [at]);
  const z = easeInOut(u01(t, C.about - 0.15, C.earth + 0.5));
  const s = Math.exp(lerp(Math.log(S0), Math.log(S1), z));
  const xAU = (au: number) => SX + au * s;
  const rSun = Math.max(R_SUN * s, 7);
  const rays = smooth(u01(twos(t), at + 0.4, C.bends + 0.5));         // light drawn in from the left (C4, 14 Dec: on twos; the zoom stays on ones)
  const conv = fade(t, C.lightIn - 0.2, C.focus);                        // the focal line lights
  const craft = fade(t, C.focus - 0.8, C.focus);
  const F_END = 547 * S1;                                                // the b = 1 focus, px from the Sun at the end (held on screen)
  const canvas = useCanvas((ctx) => {
    // orbits (to scale) come in as the camera pulls out
    ORBITS.forEach(([, au]) => { const r = au * s; if (r > 4000 || r < 3) return; ctx.strokeStyle = 'rgba(175,183,194,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(SX, SY, r, 0, Math.PI * 2); ctx.stroke(); });
    // the Kuiper belt, 30-50 AU, a faint band
    if (50 * s < 5000) { ctx.fillStyle = 'rgba(175,183,194,0.07)'; ctx.beginPath(); ctx.arc(SX, SY, 50 * s, 0, Math.PI * 2); ctx.arc(SX, SY, 30 * s, 0, Math.PI * 2, true); ctx.fill(); }
    // the axis: from the distant star system (off left) through the Sun and out
    ctx.strokeStyle = 'rgba(245,230,222,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(0, SY); ctx.lineTo(W, SY); ctx.stroke(); ctx.setLineDash([]);
    // the rays: parallel from the left, past the limb (impact b solar radii), bent toward the axis; drawn up to the axis then on, crossing
    const rDraw = Math.max(R_SUN * s, 26);
    [1.0, 1.12, 1.26, 1.45].forEach((b, i) => [-1, 1].forEach((sg) => {
      const y0 = SY + sg * rDraw * b, fx = SX + Math.min(547 * b * b * s, F_END * b * b);
      const reach = rays * (W + 400);
      ctx.strokeStyle = HEAT.crest; ctx.globalAlpha = 0.75 - i * 0.12; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(Math.min(SX, reach), y0);
      if (reach > SX) { const u = Math.min(1, (reach - SX) / (fx - SX + 300)), ex = SX + (fx - SX + 300) * u, ey = y0 + (SY - y0) * ((ex - SX) / (fx - SX)); ctx.lineTo(ex, ey); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }));
    // the focal line: from the b = 1 focus outward
    if (conv > 0) { const fx = SX + Math.min(547 * s, F_END); ctx.fillStyle = HEAT.crest; ctx.globalAlpha = conv; ctx.fillRect(fx, SY - 3, (W - fx) * conv, 6);
      ctx.beginPath(); ctx.arc(fx, SY, 9 + 5 * Math.sin(t * 4), 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    // the Sun
    const g = ctx.createRadialGradient(SX, SY, rSun * 0.2, SX, SY, rSun * 2.6); g.addColorStop(0, 'rgba(255,236,200,0.9)'); g.addColorStop(0.4, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(SX, SY, rSun * 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE9C4'; ctx.beginPath(); ctx.arc(SX, SY, rSun, 0, Math.PI * 2); ctx.fill();
    // Earth (a point on its orbit), Voyager 1 (~170 AU, on its own heading: drawn above the axis)
    const ex = xAU(Math.cos(-0.5)), ey = SY + Math.sin(-0.5) * s; if (s * 1 > 30 && s < 4000) { ctx.fillStyle = '#6FA8DC'; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2); ctx.fill(); }
    const vx = SX + Math.cos(-0.42) * 170 * s, vy = SY + Math.sin(-0.42) * 170 * s;
    if (vx < W) { ctx.fillStyle = WHITE; ctx.fillRect(vx - 5, vy - 5, 10, 10); }
    // the spacecraft, parked on the focal line (~650 AU)
    if (craft > 0) { const cx = SX + Math.min(650 * s, 650 * S1), cy = SY; ctx.globalAlpha = craft; ctx.fillStyle = '#DDE4EC'; ctx.fillRect(cx - 9, cy - 9, 18, 18);
      ctx.strokeStyle = '#DDE4EC'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 20, cy, 16, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); ctx.globalAlpha = 1; }
  }, [t]);
  // labels
  const orbitLab = ORBITS.map(([n, au]) => { const r = au * s, o = fade(r, 60, 140) * (1 - fade(r, 1300, 1700));
    return o > 0.01 ? <Lab key={n} x={SX + r + 10} y={SY + 22} t={n} size={20} mono c={STEEL} o={o} /> : null; });
  const vx = SX + Math.cos(-0.42) * 170 * s, vy = SY + Math.sin(-0.42) * 170 * s;
  const bar = niceBar(s);
  const fx = SX + Math.min(547 * s, F_END);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <Head t={C.scope > 0 && C.scope < C.bends ? 'The Sun as a telescope' : 'The Sun bends light'} sub="to scale, zooming out · bend angles exaggerated" o={1} />{/* C2 (14 Dec): there at the cut */}
    <Lab x={SX} y={SY + Math.max(R_SUN * s, 7) + 30} t="the Sun" size={22} mono c={MIST} center o={fade(t, at + 0.2, at + 0.6)} />
    <Lab x={40} y={SY - 150} t="light from a distant star system, far behind the Sun" size={20} mono c={HEAT.crest} o={fade(t, at + 0.5, at + 1.0) * (1 - fade(t, C.about, C.about + 0.5))} />
    <Lab x={SX + 100} y={SY + 120} t="gravity bends the light that grazes the Sun" size={30} o={fade(t, C.bends - 0.2, C.bends + 0.3) * (1 - fade(t, C.about, C.about + 0.4))} />
    {orbitLab}
    {vx < W - 300 && <Lab x={vx + 14} y={vy - 30} t="Voyager 1 · ~170 AU, the farthest probe" size={20} mono c={WHITE} o={fade(vx, W - 100, W - 300)} />}
    <Lab x={fx} y={SY - 110} t="550 times farther than Earth" size={40} center o={fade(t, C.earth - 0.3, C.earth + 0.3)} />
    <Lab x={fx} y={SY - 60} t="focal line begins · ~550 AU" size={20} mono c={HEAT.crest} center o={fade(t, C.earth, C.earth + 0.4)} />
    <Lab x={SX + Math.min(650 * s, 650 * S1)} y={SY + 34} t="a spacecraft parked here" size={22} mono c="#DDE4EC" center o={craft} />
    {/* the scale bar: what one stretch of screen is, right now */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><g opacity={fade(t, at + 0.3, at + 0.8)}>
      <line x1={110} x2={110 + bar * s} y1={780} y2={780} stroke={WHITE} strokeWidth={2} /><line x1={110} x2={110} y1={772} y2={788} stroke={WHITE} strokeWidth={2} /><line x1={110 + bar * s} x2={110 + bar * s} y1={772} y2={788} stroke={WHITE} strokeWidth={2} /></g></svg>
    <Lab x={110} y={800} t={`${bar < 1 ? bar.toFixed(bar < 0.01 ? 3 : 2) : bar} AU${bar === 1 ? ' = the Sun to Earth' : ''}`} size={20} mono c={MIST} o={fade(t, at + 0.3, at + 0.8)} />
    <Caption t="Solar gravitational lens: focal line from ~547 AU (Turyshev & Toth, NASA NIAC) · distances to scale; bend angles exaggerated (the real bend at the Sun's edge is 1.75 arcseconds) · Voyager 1: NASA/JPL" o={fade(t, at + 0.3, at + 0.8)} since={t - at - 0.3} />
  </AbsoluteFill>;
};

// ======================= P7-019b · "A spacecraft parked there would see a planet around another star clearly enough to make out its
// continents, oceans and clouds." Simulation, captioned: the planet's light arrives as a thin ring round the Sun (the Einstein ring);
// rebuilt pass by pass, it resolves into a planet around another star. Batch 4 (Geoff): an EXOPLANET, not our Earth: NASA's artist's
// concept of Kepler-186f (the first Earth-size planet found in another star's habitable zone), its red-dwarf star in frame.
export const RingExo: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => {
    const see = cueAfter('L143', ['photograph', 'see'], at - 0.5, at + 1.6), planet = cueAfter('L143', ['planet'], see, see + 0.4);
    const clearly = cueAfter('L143', ['clearly'], planet, planet + 1.4), cont = cueAfter('L143', ['continents'], clearly, clearly + 1.3);
    const clouds = cueAfter('L143', ['clouds'], cont, cont + 1.6, true);
    return {see, planet, clearly, cont, clouds};
  }, [at]);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  const [handle] = React.useState(() => delayRender('exoplanet'));
  React.useEffect(() => { const i = new Image(); i.onload = () => { setImg(i); continueRender(handle); }; i.src = staticFile('p7/exo_kepler186f.jpg'); }, [handle]);
  const ring = 1 - fade(t, C.planet, C.clearly);
  const passes = [96, 64, 40, 24, 14, 8, 4, 2, 1];
  const pi = Math.min(passes.length - 1, Math.floor(u01(t, C.planet, C.clouds) * passes.length));
  const block = passes[pi];
  const CY = 575, PW = 1120, PH = 630, px = 960 - PW / 2, py = CY - PH / 2;   // QA 12 Dec: was 1280 x 720 centred at 560, under the two-line source
  const k = lerp(1, 1.05, u01(t, C.planet, C.clouds + 1.5));
  const canvas = useCanvas((ctx) => {
    if (!img) return;
    const disc = fade(t, C.planet - 0.2, C.planet + 0.4);
    if (disc > 0) {
      const nw = Math.max(2, Math.round(PW / block)), nh = Math.max(2, Math.round(PH / block));
      const off = new OffscreenCanvas(nw, nh); const o = off.getContext('2d')!; o.drawImage(img, 0, 0, nw, nh);
      ctx.save(); ctx.globalAlpha = disc; ctx.imageSmoothingEnabled = block <= 1;
      ctx.translate(960, CY); ctx.scale(k, k); ctx.drawImage(off, -PW / 2, -PH / 2, PW, PH); ctx.restore();
      ctx.strokeStyle = 'rgba(245,230,222,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(px, py, PW, PH);
    }
    if (ring > 0) {
      ctx.save(); ctx.globalAlpha = ring;
      for (let a = 0; a < 720; a++) { const th = (a / 720) * Math.PI * 2, w = 3 + 2.5 * (0.5 + 0.5 * Math.sin(th * 3 + t * 0.8)) * (0.6 + 0.4 * hash(a, Math.floor(t * 6)));
        const rr = 300 + 6 * Math.sin(th * 2 + t * 0.3);
        ctx.fillStyle = th % 1.3 < 0.65 ? '#F2E2C8' : '#D8C3A0'; ctx.fillRect(960 + Math.cos(th) * rr - w / 2, CY + Math.sin(th) * rr - w / 2, w, w); }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(960, CY, 60, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,233,196,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(960, CY, 60, 0, Math.PI * 2); ctx.stroke();   // the Sun, blocked
      ctx.restore();
    }
  }, [t, block, img]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <Lab x={110} y={80} t="from 550 AU: one planet's light, bent into a ring round the Sun" size={34} o={fade(t, at, at + 0.5) * ring} />
    <Lab x={110} y={80} t="rebuilt: a planet around another star" size={34} o={fade(t, C.clearly - 0.2, C.clearly + 0.3) * (1 - fade(t, C.cont - 0.3, C.cont))} />
    <Lab x={110} y={80} t="continents, oceans, clouds" size={34} o={fade(t, C.cont - 0.2, C.cont + 0.3)} />
    <Lab x={1620} y={92} t={`reconstruction pass ${pi + 1} of ${passes.length}`} size={20} mono c={MIST} right o={fade(t, C.planet, C.planet + 0.3) * (1 - fade(t, C.clouds, C.clouds + 0.5))} />
    <Caption t="Simulation, illustrative (after the NASA NIAC solar-gravitational-lens studies) · the planet: artist's concept of Kepler-186f, an Earth-size planet in its star's habitable zone (NASA Ames/SETI Institute/JPL-Caltech, T. Pyle; public domain)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} />
  </AbsoluteFill>;
};

// ======================= P7-020 · L143 "In this version, the first test mission sets out in the late 2030s. By 2040, probes are heading to
// every corner of the solar system, and dozens more are bound for interstellar space." (11 Dec (3) take.) Batch 4 (Geoff):
// the solar system from above, to scale (one linear scale; the camera pulls out): the solar-lens test mission leaves on "test mission";
// on "probes" probes head out to the outer planets, their moons, the asteroids and the Kuiper belt; on "dozens" dozens more run out in
// every direction past the Kuiper belt and the heliopause, where Voyager 1 and 2 already are (so nothing here is "the first").
// Expert forecasts and mission plans (NASA, ESA, JHU APL studies), not the film's simulation: no SIMULATION tag. Positions illustrative.
const PSX = 820, PSY = 650;
const PLANETS: [string, number, number, string][] = [['Earth', 1, 0.3, '#6FA8DC'], ['Mars', 1.52, 2.2, '#C9744A'], ['Jupiter', 5.2, -0.9, '#D8B98E'], ['Saturn', 9.5, 2.6, '#E3CF9E'],
  ['Uranus', 19.2, -2.3, '#9FD3D8'], ['Neptune', 30.1, 1.2, '#6F8FD8']];
// probe: label, target (AU, angle), launch stagger (0..1)
const PROBES: [string, number, number, number][] = [['Europa Clipper · Jupiter, 2030', 5.2, -0.9, 0.0], ['JUICE · Jupiter\'s moons, 2031', 5.2, -0.75, 0.12],
  ['Dragonfly · Titan, 2034', 9.5, 2.6, 0.25], ['Psyche · asteroid belt, 2029', 2.9, 1.0, 0.06], ['Lucy · Trojan asteroids', 5.2, 0.15, 0.18],
  ['Uranus orbiter · planned', 19.2, -2.3, 0.38], ['New Horizons · Kuiper belt', 62, 0.6, 0.5]];
const NAMED_PROBES = [0, 2, 5, 6];
const FLEET = Array.from({length: 30}, (_, i) => (i / 30) * Math.PI * 2 + (hash(i, 77) - 0.5) * 0.18);   // dozens of headings, all round
const VOYAGERS: [string, number, number][] = [['Voyager 1', 170, -0.2], ['Voyager 2', 143, 2.95]];   // ~AU in Dec 2026, headings illustrative
export const Probes: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const C = useMemo(() => {
    const test = cueAny('L143', ['test'], -1), many = cueAfter('L143', ['probes', 'heading', 'before'], at - 0.5, at + 2);
    const fleet = cueAfter('L143', ['dozens', 'fleet', 'interstellar'], many, end - 3);
    return {test, many, fleet, by: cueAfter('L143', ['By', 'before'], at, many - 1)};
  }, [at, end]);
  // two pulls out: to Neptune's orbit for "every corner" (13 px/AU), then past the heliopause for "interstellar" (2.4 px/AU)
  const z1 = easeInOut(u01(t, C.many - 0.5, C.many + 1.4)), z2 = easeInOut(u01(t, C.fleet - 0.4, C.fleet + 1.0));
  const s = Math.exp(lerp(Math.log(48), Math.log(13), z1) + (Math.log(2.4) - Math.log(13)) * z2);
  const pos = (au: number, a: number): [number, number] => [PSX + Math.cos(a) * au * s, PSY + Math.sin(a) * au * s];
  const ip = smooth(u01(t, C.fleet - 0.2, end + 1.2));                 // dozens of probes, 2 AU -> ~190 AU
  const vo = fade(t, C.fleet - 0.6, C.fleet);
  const canvas = useCanvas((ctx) => {
    PLANETS.forEach(([, au]) => { ctx.strokeStyle = 'rgba(175,183,194,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(PSX, PSY, au * s, 0, Math.PI * 2); ctx.stroke(); });
    ctx.fillStyle = 'rgba(175,183,194,0.10)'; ctx.beginPath(); ctx.arc(PSX, PSY, 3.3 * s, 0, Math.PI * 2); ctx.arc(PSX, PSY, 2.1 * s, 0, Math.PI * 2, true); ctx.fill();
    ctx.fillStyle = 'rgba(175,183,194,0.08)'; ctx.beginPath(); ctx.arc(PSX, PSY, 50 * s, 0, Math.PI * 2); ctx.arc(PSX, PSY, 30 * s, 0, Math.PI * 2, true); ctx.fill();
    ctx.strokeStyle = 'rgba(245,211,160,0.5)'; ctx.setLineDash([8, 10]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(PSX, PSY, 120 * s, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#FFE9C4'; ctx.beginPath(); ctx.arc(PSX, PSY, 8, 0, Math.PI * 2); ctx.fill();
    PLANETS.forEach(([, au, a, c]) => { const [x, y] = pos(au, a); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, au < 2 ? 4 : 6, 0, Math.PI * 2); ctx.fill(); });
    const e = pos(1, 0.3);
    PROBES.forEach(([, au, a, d]) => {
      const u = smooth(u01(t, C.many + d * 1.2, C.many + d * 1.2 + 2.4)); if (u <= 0) return;
      const tx = pos(au, a), mx = (e[0] + tx[0]) / 2 + Math.sin(a + 1.2) * au * s * 0.25, my = (e[1] + tx[1]) / 2 - Math.cos(a + 1.2) * au * s * 0.25;
      const bz = (v: number): [number, number] => [(1 - v) ** 2 * e[0] + 2 * (1 - v) * v * mx + v * v * tx[0], (1 - v) ** 2 * e[1] + 2 * (1 - v) * v * my + v * v * tx[1]];
      ctx.strokeStyle = COOL_P; ctx.lineWidth = 1.4; ctx.setLineDash([5, 6]); ctx.beginPath();
      for (let q = 0; q <= 30; q++) { const [x, y] = bz((q / 30) * u); if (q) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke(); ctx.setLineDash([]);
      const [x, y] = bz(u); ctx.fillStyle = COOL_HI_P; ctx.fillRect(x - 5, y - 5, 10, 10);
    });
    // the solar-lens test mission: out along the lens axis, from "test mission"
    if (C.test > 0) { const u = smooth(u01(t, C.test - 0.2, C.test + 6)); const r = lerp(1, 40, u), [x, y] = pos(r, 2.75);
      ctx.strokeStyle = HEAT.crest; ctx.lineWidth = 1.4; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = HEAT.crest; ctx.fillRect(x - 5, y - 5, 10, 10); }
    // Voyager 1 and 2: already beyond the heliopause
    ctx.globalAlpha = vo; VOYAGERS.forEach(([, au, a]) => { const [x, y] = pos(au, a); ctx.strokeStyle = 'rgba(245,230,222,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(PSX, PSY); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#C9C2B6'; ctx.fillRect(x - 5, y - 5, 10, 10); }); ctx.globalAlpha = 1;
    // the fleet of faster ones: straight out, staggered
    // dozens more: each a point with a short streak behind it (its motion), out past the heliopause
    if (ip > 0) FLEET.forEach((a, i) => { const d = hash(i, 78) * 0.35, v = u01(ip, d, 1), r = lerp(2, 150 + 25 * hash(i, 79), v); if (v <= 0) return; const [x, y] = pos(r, a), [x0, y0] = pos(Math.max(2, r * 0.8), a);
      const g = ctx.createLinearGradient(x0, y0, x, y); g.addColorStop(0, 'rgba(245,230,222,0)'); g.addColorStop(1, 'rgba(245,230,222,0.8)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = WHITE; ctx.fillRect(x - 4, y - 4, 8, 8); });
  }, [t]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <Head t={C.test > 0 && t < C.by - 0.2 ? 'First test mission · late 2030s' : 'By 2040'} sub="expert forecasts: mission plans and studies (NASA, ESA, JHU APL) · orbits to scale, positions illustrative" o={fade(t, at, at + 0.5)} />
    {PROBES.map(([n, au, a, d], i) => { if (!NAMED_PROBES.includes(i)) return null; const [x, y] = pos(au, a); const o = fade(t, C.many + d * 1.2 + 1.8, C.many + d * 1.2 + 2.3) * (1 - fade(t, C.fleet - 0.4, C.fleet));
      return x < W - 80 && y > 260 && y < 860 ? <Lab key={n} x={x + 12} y={y + 8} t={n} size={18} mono c={COOL_HI_P} o={o} shadow /> : null; })}
    {C.test > 0 && <Lab x={pos(8, 2.75)[0] - 40} y={pos(8, 2.75)[1] + 20} t="solar-lens test mission" size={20} mono c={HEAT.crest} o={fade(t, C.test, C.test + 0.4) * (1 - fade(t, C.many, C.many + 0.4))} />}
    <Lab x={110} y={200} t="probes to every corner of the solar system" size={30} o={fade(t, C.many + 0.3, C.many + 0.9) * (1 - fade(t, C.fleet - 0.3, C.fleet))} />
    <Lab x={110} y={200} t="dozens more, bound for interstellar space" size={30} o={fade(t, C.fleet, C.fleet + 0.4)} />
    {VOYAGERS.map(([n, au, a]) => { const [x, y] = pos(au, a); return x > 100 && x < W - 200 && y > 260 && y < 860 ? <Lab key={n} x={x + 12} y={y - 26} t={`${n} · already there`} size={18} mono c="#C9C2B6" o={vo} shadow /> : null; })}
    <Lab x={PSX + 120 * s * 0.74 + 12} y={PSY + 120 * s * 0.67} t="heliopause · ~120 AU: interstellar space begins" size={18} mono c={HEAT.crest} o={fade(t, C.fleet - 0.4, C.fleet + 0.2)} shadow />
    <Caption t="Europa Clipper (2030), JUICE (2031), Psyche (2029), Lucy, Dragonfly (Titan, 2034), Uranus Orbiter (planned), New Horizons · interstellar probes: JHU APL study for NASA · solar-lens test mission: NASA JPL study · Voyagers: Dec 2026" top={250} o={fade(t, at + 0.3, at + 0.8)} since={t - at - 0.3} />
  </AbsoluteFill>;
};
const COOL_P = '#3FA7C9', COOL_HI_P = '#A6CFDD';

// ======================= P7-021 · L145 "Around 2040, machines pass people in physical work too, and the gap this film has lived in closes."
// Batch 4 (Geoff; dataviz pass): the timeline showed nothing. Now the actual data, one linear axis: physical work per year, people
// (ember, about 6-7 trillion hours, steady) and machines (cool, from almost nothing), 2027-2042, simulation v5 (Pact typical good run
// 4316, ../data/labour.json, 1 Jan values). The curves draw from today; the GAP (red) is the stretch the film has lived in: from late
// 2028, when machines passed people in thinking work, until they pass them in physical work too. It is shaded as the vertical distance
// between the two physical-work lines, so it visibly narrows; on "pass" the machine line crosses the people line (around 2040: the run
// crosses at 2039.8) and on "closes" the gap's band shuts along the ruler beneath (as P5's Gap Ruler) and turns to the dawn's gold.
// Palette (ember #E46C26, cool #3FA7C9 on black) validated with the dataviz validator: all checks pass; both lines labelled directly.
const LB = labourData as {year: number; human_physical_Thr: number; robot_physical_Thr: number}[];
const THINK_X = THINK_SHARED, PHYS_X = (() => { for (let i = 1; i < LB.length; i++) { const a = LB[i - 1], b = LB[i]; const da = a.robot_physical_Thr - a.human_physical_Thr, db = b.robot_physical_Thr - b.human_physical_Thr;
  if (da < 0 && db >= 0) return a.year + -da / (db - da); } return 2040; })();
const lerpY = (key: 'human_physical_Thr' | 'robot_physical_Thr', y: number) => { const i = Math.max(0, Math.min(LB.length - 2, Math.floor(y - LB[0].year))); const a = LB[i], b = LB[i + 1];
  return lerp(a[key], b[key], (y - a.year) / (b.year - a.year)); };
const G = {l: 250, r: 1640, t: 300, b: 720, x0: 2027, x1: 2042, y0: 0, y1: 14};
export const GapCloses: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({around: cueAny('L145', ['Around', 'By'], at + 0.2), pass: cueAny('L145', ['pass'], at + 2.2), physical: cueAny('L145', ['physical'], at + 2.9),
    gap: cueAny('L145', ['gap'], at + 4.7), closes: cueAny('L145', ['closes', 'close'], at + 6.1)}), [at]);
  const xp = (x: number) => G.l + ((x - G.x0) / (G.x1 - G.x0)) * (G.r - G.l), yp = (v: number) => G.b - ((v - G.y0) / (G.y1 - G.y0)) * (G.b - G.t);
  const head = lerp(2027, G.x1, smooth(u01(twos(t), at + 0.1, C.pass + 0.25)));    // the lines draw to the crossover on "pass", then on (C4: on twos)
  const headX = Math.min(head, G.x1);
  const line = (key: 'human_physical_Thr' | 'robot_physical_Thr') => { const pts: string[] = []; for (let y = 2027; y <= headX + 1e-6; y += 0.1) pts.push(`${xp(y).toFixed(1)},${yp(lerpY(key, Math.min(y, headX))).toFixed(1)}`);
    return pts.length > 1 ? 'M' + pts.join(' L') : ''; };
  // the gap: between the lines, from late 2028 to the crossover (as far as drawn)
  const gEnd = Math.min(headX, PHYS_X), close = smooth(u01(t, C.closes - 0.3, C.closes + 0.9));
  const gap = (() => { if (gEnd <= THINK_X) return ''; const top: string[] = [], bot: string[] = [];
    for (let y = THINK_X; y <= gEnd + 1e-6; y += 0.1) { const yy = Math.min(y, gEnd); top.push(`${xp(yy).toFixed(1)},${yp(lerpY('human_physical_Thr', yy)).toFixed(1)}`); bot.unshift(`${xp(yy).toFixed(1)},${yp(lerpY('robot_physical_Thr', yy)).toFixed(1)}`); }
    return `M${top.join(' L')} L${bot.join(' L')} Z`; })();
  const crossed = fade(t, C.pass - 0.1, C.pass + 0.3);
  const RY = 800;                                                                   // the Gap Ruler under the chart
  const bandL = lerp(xp(THINK_X), xp(PHYS_X), close);
  const gold = close;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{background: `linear-gradient(0deg, rgba(232,166,74,${0.32 * gold}) 0%, rgba(240,106,42,${0.14 * gold}) 14%, rgba(0,0,0,0) 34%)`}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[0, 5, 10].map((v) => <g key={v}><line x1={G.l} x2={G.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v ? 0.09 : 0.4} />
        <text x={G.l - 16} y={yp(v) + 7} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="end">{v}</text></g>)}
      {[2027, 2030, 2035, 2040].map((x) => <text key={x} x={xp(x)} y={G.b + 34} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{x}</text>)}
      {/* sparkle (#117): two heats. People's physical work glows ember under their line, the machines' glows cool under theirs, so the
          crossover reads as one heat overtaking the other (the #16/#17 family); the gap keeps its red */}
      <defs><filter id="gcGlow" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
        <linearGradient id="gcWarm" gradientUnits="userSpaceOnUse" x1={0} y1={yp(8)} x2={0} y2={yp(0)}><stop offset="0" stopColor={EMB.hot} stopOpacity={0.55} /><stop offset="1" stopColor={EMB.hot} stopOpacity={0.04} /></linearGradient>
        <linearGradient id="gcCool" gradientUnits="userSpaceOnUse" x1={0} y1={yp(12)} x2={0} y2={yp(0)}><stop offset="0" stopColor="#3FA7C9" stopOpacity={0.6} /><stop offset="1" stopColor="#3FA7C9" stopOpacity={0.05} /></linearGradient></defs>
      {(() => { const ar = (key: 'human_physical_Thr' | 'robot_physical_Thr') => { const l = line(key); return l ? `${l} L${xp(headX).toFixed(1)},${yp(0)} L${xp(2027)},${yp(0)} Z` : ''; };
        const hw = ar('human_physical_Thr'), mc = ar('robot_physical_Thr');
        return <g opacity={fade(t, at + 0.2, at + 0.9)}><path d={hw} fill="url(#gcWarm)" /><path d={hw} fill="url(#gcWarm)" filter="url(#gcGlow)" opacity={0.7} />
          <path d={mc} fill="url(#gcCool)" /><path d={mc} fill="url(#gcCool)" filter="url(#gcGlow)" opacity={0.8} /></g>; })()}
      <path d={gap} fill="#D03A1F" opacity={0.42 * (1 - close)} />
      <path d={line('human_physical_Thr')} fill="none" stroke={EMB.hot} strokeWidth={4} strokeDasharray="14 9" />
      <path d={line('robot_physical_Thr')} fill="none" stroke="#3FA7C9" strokeWidth={4} strokeDasharray="14 9" />
      {/* the thinking crossover (late 2028) and the physical crossover (the run's, ~2039.8) */}
      <line x1={xp(THINK_X)} x2={xp(THINK_X)} y1={G.t - 10} y2={RY} stroke={WHITE} strokeOpacity={0.35} strokeDasharray="4 6" />
      <g opacity={crossed}><line x1={xp(PHYS_X)} x2={xp(PHYS_X)} y1={G.t - 10} y2={RY} stroke={WHITE} strokeOpacity={0.7} strokeDasharray="4 6" />
        <circle cx={xp(PHYS_X)} cy={yp(lerpY('human_physical_Thr', PHYS_X))} r={10} fill="none" stroke={WHITE} strokeWidth={3} /></g>
      {/* the Gap Ruler: the red band from thinking to physical crossover; on "closes" it shuts from the left into the crossover, turning gold */}
      <line x1={G.l} x2={G.r} y1={RY} y2={RY} stroke={WHITE} strokeOpacity={0.4} />
      <rect x={bandL} y={RY - 6} width={Math.max(0, xp(PHYS_X) - bandL)} height={12} fill="#D03A1F" opacity={fade(t, at + 0.3, at + 0.8) * (1 - gold * 0.9)} />
      <circle cx={xp(PHYS_X)} cy={RY} r={8 + 10 * gold} fill="#E8A64A" opacity={gold} />
    </svg>
    <Head t="Physical work, people and machines" sub="trillion hours a year · simulation, typical run that goes well" o={1} />{/* C2 (14 Dec): there at the cut */}
    <SimTag at={0.3} />
    <Lab x={xp(2030.5)} y={yp(lerpY('human_physical_Thr', 2030.5)) - 48} t="people" size={26} mono c={EMB.hot} o={fade(t, at + 0.4, at + 0.9)} />
    <Lab x={xp(Math.min(headX, 2041.6)) + 12} y={yp(lerpY('robot_physical_Thr', Math.min(headX, 2041.6))) - 12} t="machines" size={26} mono c="#3FA7C9" o={fade(t, at + 0.8, at + 1.3)} />
    <Lab x={xp(2034)} y={yp(3.4)} t="the gap" size={30} c="#F08A6A" center o={fade(t, at + 1.0, at + 1.6) * (1 - close)} />
    <Lab x={xp(THINK_X)} y={RY + 22} t={`thinking work passed · ${THINK_LABEL}`} size={20} mono c={MIST} center o={fade(t, at + 0.5, at + 1.0)} />
    <Lab x={xp(PHYS_X) - 10} y={RY + 22} t="physical · around 2040" size={20} mono c={WHITE} right o={crossed} />
    <Lab x={xp(PHYS_X) - 26} y={yp(lerpY('human_physical_Thr', PHYS_X)) - 80} t="machines pass people" size={32} right o={fade(t, C.pass, C.pass + 0.4) * (1 - fade(t, C.closes - 0.4, C.closes))} />
    {/* "the gap closes": cut (text audit: narration echo) */}
    <Caption t={`This film's simulation (typical run that goes well, not a forecast): physical work done by people and by machines, trillion hours a year · machines passed people in thinking work in 2028 and pass them in physical work in ${PHYS_X.toFixed(1)}`} top={190} o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} />
  </AbsoluteFill>;
};

// ======================= P7-022 · L145 "The carbon we've started removing can be brought all the way down" · Part Six's CO2 chart (NOAA
// measured, solid; the simulation dashed to its end-2040 plateau). Batch 4 (Geoff): the drop was a vertical arrow; now the time axis
// zooms out (one linear axis, wider) from 2042 to 2300 and the drawdown is drawn on its real time scale: from the 2040 plateau back to
// 350 ppm (the late 1980s) over 100 to 250 years of rock weathering at mining scale (L133), as a range, not a forecast line
// (no simulation beyond 2040).
const PPM = (climate.ppm as [number, number][]).map(([y, v]) => [y + 0.5, v] as [number, number]);
const SIMP = (climate.sim as [number, number][]).map(([q, p]) => [q + 0.25, p] as [number, number]);
const SPK = SIMP.reduce((m, q) => (q[1] > m[1] ? q : m), SIMP[0]), SEND = SIMP[SIMP.length - 1];
const V1988 = PPM.find(([x]) => x === 1988.5)![1];
const P = {l: 230, r: W - 300, t: 300, b: 800};   // QA 12 Dec: t 270 -> 300, the today label clear of the two-line source
// the drawdown from the plateau to 350 in n years (an S-curve: slow start as the industry scales, slow end as the air thins)
const down = (n: number, y: number) => { const u = Math.max(0, Math.min(1, (y - SEND[0]) / n)); return SEND[1] - (SEND[1] - 350) * (u * u * (3 - 2 * u)); };
export const Co2: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({removing: cueAny('L145', ['removing', 'carbon'], at + 1.2), brought: cueAny('L145', ['brought'], at + 2.0), down: cueAny('L145', ['down'], at + 2.9, true)}), [at]);
  const zx = easeInOut(u01(t, C.removing - 0.6, C.brought + 0.1));
  const a = {x0: 1955, x1: lerp(2042, 2300, zx), y0: 280, y1: 470};
  const xp = (x: number) => P.l + ((x - a.x0) / (a.x1 - a.x0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - a.y0) / (a.y1 - a.y0)) * (P.b - P.t);
  const path = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const kd = smooth(u01(twos(t), C.brought - 0.2, C.down + 0.5));       // C4 (14 Dec): the range is drawn on twos; the zoom-out (zx) stays on ones
  const yEnd = SEND[0] + 250 * kd;                                                // the range drawn left to right
  const band = (() => { const up: string[] = [], lo: string[] = [];
    for (let y = SEND[0]; y <= yEnd + 1e-6; y += 2) { const yy = Math.min(y, yEnd); up.push(`${xp(yy).toFixed(1)},${yp(down(250, yy)).toFixed(1)}`); lo.unshift(`${xp(yy).toFixed(1)},${yp(down(100, yy)).toFixed(1)}`); }
    return up.length > 1 ? `M${up.join(' L')} L${lo.join(' L')} Z` : ''; })();
  const ticks = zx < 0.5 ? [1960, 1980, 2000, 2020, 2040] : [2000, 2050, 2100, 2150, 2200, 2250, 2300];
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[280, 350, 400, 450].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v === 280 ? 0.35 : 0.08} />
        <text x={P.l - 18} y={yp(v) + 7} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="end">{v}</text></g>)}
      {ticks.map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={P.b} y2={P.b + 10} stroke={MIST} />
        <text x={xp(x)} y={P.b + 40} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{x}</text></g>)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeOpacity={0.55} />
      <text x={xp(TODAY)} y={P.t - 24} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor={zx > 0.3 ? 'end' : 'middle'}>Dec 2026 · today</text>
      <path d={path(PPM)} fill="none" stroke={HEAT.hot} strokeWidth={4} />
      <path d={path(SIMP)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />
      <line x1={P.l} x2={P.r} y1={yp(350)} y2={yp(350)} stroke={WHITE} strokeWidth={1.6} />
      <circle cx={xp(1988.5)} cy={yp(V1988)} r={8} fill={WHITE} />
      {/* the drawdown: a range (100 to 250 years), dotted edges, no simulation. sparkle (#118): the range is made of the rock that
          does the work (rock weathering): the crushed-stone photograph of Part Six, warmed by the old ember tint */}
      <defs><pattern id="co2Stone" patternUnits="userSpaceOnUse" width={300} height={300}><image href={staticFile('p6/stone_rock.jpg')} width={300} height={300} /></pattern>
        <clipPath id="co2Band"><path d={band} /></clipPath></defs>
      {band && <g clipPath="url(#co2Band)"><rect x={P.l} y={P.t} width={P.r - P.l} height={P.b - P.t} fill="url(#co2Stone)" opacity={0.55} style={{filter: 'grayscale(0.6) brightness(0.8)'}} /></g>}
      <path d={band} fill={HEAT.hot} opacity={0.2} />
      {kd > 0 && <path d={path(Array.from({length: Math.floor((yEnd - SEND[0]) / 2) + 1}, (_, i) => [SEND[0] + i * 2, down(100, SEND[0] + i * 2)] as [number, number]))} fill="none" stroke={HEAT.hot} strokeWidth={2} strokeDasharray="3 7" />}
      {kd > 0 && <path d={path(Array.from({length: Math.floor((yEnd - SEND[0]) / 2) + 1}, (_, i) => [SEND[0] + i * 2, down(250, SEND[0] + i * 2)] as [number, number]))} fill="none" stroke={HEAT.hot} strokeWidth={2} strokeDasharray="3 7" />}
    </svg>
    <Head t="Carbon dioxide in the air" sub="parts per million · Mauna Loa, Hawaii" />
    <Lab x={xp(1975)} y={yp(330) + 6} t="measured" size={22} mono c={MIST} o={1 - fade(t, C.removing - 0.6, C.removing)} />
    <Lab x={xp(2029)} y={yp(426) - 40} t={`simulation: peak about ${Math.round(SPK[1] / 5) * 5} ppm in ${Math.floor(SPK[0] + 1e-6)}`} size={20} mono c={MIST} right={zx > 0.5} o={1 - fade(t, C.removing - 0.6, C.removing)} />
    <Lab x={xp(1988.5) + 16} y={yp(350) + 16} t="350 · 1988" size={30} />
    <Lab x={xp(2140) + 10} y={yp(420)} t="back to 350: 100 to 250 years" size={30} o={fade(t, C.brought, C.down)} />
    <Lab x={xp(2140) + 10} y={yp(420) + 44} t="rock weathering at the scale of all mining today" size={20} mono c={MIST} o={fade(t, C.brought + 0.2, C.brought + 0.8)} />   {/* QA 12 Dec: was in only ~0.3 s before the cut */}
    <Lab x={P.l + 14} y={yp(280) - 40} t="280 · pre-industrial" size={20} mono c={MIST} />
    <Lab x={xp(SEND[0] + 22)} y={yp(down(175, SEND[0] + 45)) - 12} t="illustrative range" size={20} mono c={WHITE} o={fade(t, C.brought + 0.2, C.brought + 0.6)} />
    <SimTag at={0.3} />
    <Caption t="NOAA GML Mauna Loa annual means, 1959–2025 · dashed: this film's simulation to the end of 2040 (typical run that goes well, not a forecast) · beyond 2040: the range Part Six gives (100 to 250 years to 350 ppm), illustrative, not simulated" top={190} />
  </AbsoluteFill>;
};
