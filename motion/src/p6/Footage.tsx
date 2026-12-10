// P6 real pictures: footage trimmed and graded in one ffmpeg pass into public/p6 (deep blacks, light grain, 1080p24), and real
// photos given motion (2.5D parallax from a depth map, or a slow camera move with code drawn on top). Sources and licences:
// docs/sources_P6.md and assets/broll/CREDITS.txt.
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut} from '../lib/theme';
import {Caption, Clip, FPS, H, Label, Push, Shade, Still25, W, WHITE, cue, fade, lerp, useT} from './kit';

// ---------- P6-007 L125 "Anyone without somewhere cool to go is then in danger within hours" ----------
export const Street: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  return <AbsoluteFill><Clip src="p6/street.mp4" push={0.035} origin="50% 40%" /><Shade />
    <Caption t="Outdoor work in the midday sun, South Asia (Pixabay 243809)" o={fade(f, 0.2, 0.6)} /></AbsoluteFill>;
};

// ---------- P6-008 L125 the North Atlantic current ----------
export const Ocean: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const cur = cue('L125', 'current'), may = cue('L125', 'may');
  return <AbsoluteFill><Clip src="p6/ocean.mp4" push={0.02} /><Shade />
    <Label t="the Gulf Stream, carrying warm water north" o={fade(s, cur, cur + 0.6)} size={36} y={140} />
    <Label t="may already be weakening: early, disputed evidence" o={fade(s, may, may + 0.6)} size={26} y={100} />
    <Caption t="NASA SVS, Perpetual Ocean 2 (ECCO ocean model): surface currents · weakening: IPCC AR6, low confidence" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-009 L127 heat forecasts to the neighbourhood: NASA ECOSTRESS over Delhi, camera keyframes in image px ----------
type Key = {t: number; x: number; y: number; k: number};
const IW = 3200, IH = 2348;                                        // public/p6/ecostress.jpg (PIA24987, full frame)
const S0 = IW / 3376;                                              // original px -> this file
const at0 = (keys: Key[], t: number) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], u = easeInOut(Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)))); return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), k: lerp(a.k, b.k, u)}; };
// cooling centres (illustrative): squares on the hottest built-up blocks of Delhi (original-image px)
const CENTRES: [number, number][] = [[2560, 2330], [2700, 2395], [2840, 2300], [2990, 2420], [3180, 2330], [3290, 2440], [2650, 2450], [3100, 2270]];
export const City: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = {heat: cue('L127', 'Heat'), nb: cue('L127', 'neighbourhood'), cool: cue('L127', 'cooling'), farm: cue('L127', 'farmers'), months: cue('L127', 'months'), ahead: cue('L127', 'ahead.', 1, true)};
  const keys: Key[] = [{t: at, x: 1700, y: 1350, k: 0.62}, {t: C.heat, x: 1900, y: 1500, k: 0.66}, {t: C.nb + 0.6, x: 2780, y: 2090, k: 1.55},
    {t: C.farm - 0.2, x: 2800, y: 2080, k: 1.62}, {t: C.months + 0.2, x: 1500, y: 1350, k: 0.95}, {t: at + 13, x: 1420, y: 1320, k: 0.98}];
  const c = at0(keys, s), K = c.k;
  // keep the view inside the picture, below NASA's title bar (top 200 original px)
  const hw = W / 2 / K, hh = H / 2 / K;
  const cx = Math.max(hw, Math.min(IW - hw, c.x * S0)), cy = Math.max(200 * S0 + hh, Math.min(IH - hh, c.y * S0));
  const tx = W / 2 - cx * K, ty = H / 2 - cy * K;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: IW, height: IH, transform: `translate(${tx}px, ${ty}px) scale(${K})`, transformOrigin: '0 0'}}>
      <Img src={staticFile('p6/ecostress.jpg')} style={{width: IW, height: IH}} />
      {CENTRES.map(([x, y], i) => { const o = fade(s, C.cool + i * 0.08, C.cool + 0.25 + i * 0.08);
        return <div key={i} style={{position: 'absolute', left: x * S0 - 16, top: y * S0 - 16, width: 32, height: 32, border: `${3 / K}px solid ${WHITE}`, background: 'rgba(255,255,255,0.18)', opacity: o}} />; })}
    </div>
    <Shade />
    <Label t="heat at the scale of a neighbourhood" o={fade(s, C.nb - 0.3, C.nb + 0.3) * (1 - fade(s, C.farm, C.farm + 0.4))} size={34} y={140} />
    <Label t="cooling centres · illustrative" o={fade(s, C.cool, C.cool + 0.5) * (1 - fade(s, C.farm, C.farm + 0.4))} size={26} y={100} />
    <Label t="farmland: seasonal forecasts, months ahead" o={fade(s, C.months - 0.3, C.months + 0.3)} size={34} y={120} />
    <Caption t="NASA/JPL ECOSTRESS land-surface temperature, Delhi and the towns to its north-west, 5 May 2022, 11:46 pm (15-35 °C): real heat islands; squares illustrative" o={fade(s, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P6-010 L127 alkalinity along coastlines, reefs and fisheries ----------
export const Coast: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const m = cue('L127', 'measured');
  return <AbsoluteFill><Clip src="p6/coast.mp4" push={0.04} /><Shade />
    <Label t="coastal waters, where alkaline minerals would be added" o={fade(s, m, m + 0.6)} size={30} y={110} />
    <Caption t="A fishing boat casting its net in coastal water (Pixabay 182082) · alkalinity additions: this film's scenario, after NASEM 2022, A Research Strategy for Ocean CO₂ Removal" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-012 L127 forestry crews thinning the forest ----------
export const Forest: React.FC<{at: number; src: string; credit: string}> = ({at, src, credit}) => {
  const s = useT(at);
  const th = cue('L127', 'thinning');
  return <AbsoluteFill><Clip src={src} push={0.04} /><Shade />
    <Label t="thinning a forest so it is less likely to burn" o={fade(s, th - 0.4, th + 0.3)} size={30} y={110} />
    <Caption t={credit} o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-013 L129 a real high-altitude research aircraft, then the high atmosphere ----------
export const Er2: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), cut = cue('L129', 'Stratospheric');
  const A = Math.round((cut - at) * FPS);
  return <AbsoluteFill>
    <Sequence durationInFrames={A}><Clip src="p6/er2_climb.mp4" push={0.03} /></Sequence>
    <Sequence from={A}><Clip src="p6/er2_cockpit.mp4" push={0.025} /></Sequence>
    <Shade />
    <Label t="NASA's ER-2 flies at about 20 km, in the stratosphere" o={fade(s, at + 0.5, at + 1.1)} size={30} y={110} />
    <Caption t="NASA Armstrong, ER-2 high-altitude research aircraft, 2023 (B-roll AFRC_2023_13906, public domain)" o={fade(s, at + 0.5, at + 1.1)} /></AbsoluteFill>;
};
export const Limb: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), r = cue('L129', 'reflect');
  return <AbsoluteFill><Push src="p6/limb_sun.jpg" k0={1.04} k1={1.13} origin="55% 52%" dx={-30} /><Shade />
    <Label t="a little sunlight sent back to space" o={fade(s, r, r + 0.6)} size={30} y={110} />
    <Caption t="Earth's limb at sunset from the Space Shuttle, November 1992 (NASA STS-52, sts052-15-007)" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-014 / 015 L129 Pinatubo ----------
export const Pinatubo: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Still25 src="p6/pinatubo92.jpg" push={0.07} drift={[0.015, 0.006]} /><Shade />
    <Label t="Mount Pinatubo, Philippines" o={fade(s, at + 0.1, at + 0.6)} size={34} y={140} />
    <Label t="1991 eruption: ash flows down every valley" o={fade(s, at + 0.6, at + 1.1)} size={24} y={100} />
    <Caption t="Pinatubo from the Space Shuttle, August 1992 (NASA sts046-75-79a)" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};
export const Veil: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), h = cue('L129', 'half');
  return <AbsoluteFill><Push src="p6/limb_veil.jpg" k0={1.03} k1={1.1} origin="45% 50%" dx={20} /><Shade />
    <Label t="its veil of particles, 1992" o={fade(s, at + 0.1, at + 0.6)} size={30} y={140} />
    <Label t="≈ 0.5 °C peak cooling" o={fade(s, h - 0.2, h + 0.3)} size={34} y={96} />
    <Caption t="Pinatubo's aerosol layers above the clouds, Sept 1992 (NASA STS047-54-018) · cooling: NASA Earth Observatory; USGS Fact Sheet 113-97" o={fade(s, at + 0.1, at + 0.6)} /></AbsoluteFill>;
};

// ---------- P6-020 L131 the planet's own cleaning: basalt and rain ----------
export const Basalt: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src="p6/basalt.mp4" push={0.04} /><Shade />
    <Caption t="Columnar basalt and river, Iceland (Pixabay 62022)" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};
export const Rain: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), b = cue('L131', 'basalt');
  return <AbsoluteFill><Clip src="p6/rain.mp4" push={0.05} /><Shade />
    <Label t="rain, slightly acidic, slowly dissolving volcanic rock" o={fade(s, b - 0.4, b + 0.3)} size={30} y={110} />
    <Caption t="Rain on dark volcanic stone (Pixabay 121043)" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};
export const Delta: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), t = cue('L131', 'tens');
  return <AbsoluteFill><Still25 src="p6/delta.jpg" push={0.07} drift={[0.02, 0.004]} /><Shade />
    <Label t="to the sea, locked away for tens of thousands of years" o={fade(s, t - 0.4, t + 0.3)} size={30} y={110} />
    <Caption t="The Irrawaddy delta, Myanmar, from the ISS, 22 Nov 2025 (NASA iss073e1197819)" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};
export const Spread: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src="p6/spread.mp4" push={0.04} /><Shade />
    <Caption t="A tractor working a field at golden hour (Pixabay 10176) · rock dust is spread with ordinary farm spreaders, like lime" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};

// ---------- P6-026 L133 mining at today's scale ----------
export const Mine: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), cut = cue('L133', 'civilisation') - 0.15;
  const A = Math.round((cut - at) * FPS);
  return <AbsoluteFill>
    <Sequence durationInFrames={A}><Still25 src="p6/bingham.jpg" push={0.07} drift={[0.012, 0.004]} /></Sequence>
    <Sequence from={A}><Clip src="p6/mine.mp4" push={0.03} /></Sequence>
    <Shade />
    <Caption t={s < cut ? 'Bingham Canyon copper mine, Utah, from the ISS, 2007 (NASA iss015e29867): one mine of thousands' : 'An open-pit mine from the air (Pixabay 104696)'} o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};
