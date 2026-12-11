// P6 real pictures: footage trimmed and graded in one ffmpeg pass into public/p6 (deep blacks, light grain, 1080p24), and real
// photos given motion (2.5D parallax from a depth map, or a slow camera move with code drawn on top). Sources and licences:
// docs/sources_P6.md and assets/broll/CREDITS.txt.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut} from '../lib/theme';
import {Caption, Clip, FPS, H, Lab, Label, Push, Shade, Still25, W, WHITE, cue, fade, lerp, rng, useT} from './kit';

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
const CENTRES: [number, number][] = [[2443, 2054], [2524, 2250], [2742, 2225], [2791, 2150], [2989, 2250]];   // file px: centres of the hottest blobs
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
        return <div key={i} style={{position: 'absolute', left: x - 24, top: y - 24, width: 48, height: 48, border: `${2.5 / K}px solid ${WHITE}`, background: 'rgba(255,255,255,0.18)', opacity: o}} />; })}
    </div>
    <Shade />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 26%)'}} />
    <Lab x={64} y={56} t="heat at the scale of a neighbourhood" o={fade(s, C.nb - 0.3, C.nb + 0.3) * (1 - fade(s, C.farm, C.farm + 0.4))} size={36} shadow />
    <Lab x={64} y={108} t="cooling centres · illustrative" o={fade(s, C.cool, C.cool + 0.5) * (1 - fade(s, C.farm, C.farm + 0.4))} size={26} shadow />
    <Lab x={64} y={56} t="farmland: seasonal forecasts, months ahead" o={fade(s, C.months - 0.3, C.months + 0.3)} size={36} shadow />
    <Caption t="NASA/JPL ECOSTRESS ground temperature, Delhi and towns to its north-west, night of 5 May 2022 (15-35 °C) · squares illustrative" o={fade(s, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P6-010 L127 alkalinity along coastlines, reefs and fisheries ----------
export const Coast: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const m = cue('L127', 'measured');
  return <AbsoluteFill><Clip src="p6/coast.mp4" push={0.04} /><Shade />
    <Label t="coastal waters, where alkaline minerals would be added" o={fade(s, m, m + 0.6)} size={30} y={110} />
    <Caption t="A fishing boat casting its net (Pixabay 182082) · alkalinity additions: this film's scenario, after NASEM 2022 (ocean CO₂ removal)" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-012 L127 forestry crews thinning the forest ----------
export const Forest: React.FC<{at: number; src: string; credit: string}> = ({at, src, credit}) => {
  const s = useT(at);
  const th = cue('L127', 'thinning');
  return <AbsoluteFill><Clip src={src} push={0.04} /><Shade />
    <Label t="thinning a forest so it is less likely to burn" o={fade(s, th - 0.4, th + 0.3)} size={30} y={110} />
    <Caption t={credit} o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-013 L129 real jets laying trails at golden hour, then the high atmosphere ----------
// public/p6/sai_787_contrails.mp4 = Geoff's supplied F22 (11 Dec, air-to-air, a Boeing 787 laying contrails over an evening cloud
// deck), source 22.4-30.6 s (frames 671-917 @29.97), one pass: fps=24, 1920x1080 cover crop, true blacks (same recipe as the ERW clips).
// Contrails are ice, not aerosol: the caption says so (no "chemtrail" reading). Label after Duffey et al. 2025, Earth's Future (CC BY):
// seasonal injection at ~13 km near 60° N/S with existing large jets (~35% of the efficiency of 20 km subtropical, ~3x the material).
export const Contrails: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), st = cue('L129', 'Stratospheric');
  return <AbsoluteFill><Clip src="p6/sai_787_contrails.mp4" push={0.03} origin="50% 45%" /><Shade />
    <Label t="existing large jets could reach the lower stratosphere toward the poles" o={fade(s, st + 0.2, st + 0.8)} size={30} y={110} />
    <Caption t="A Boeing 787 laying contrails (ice, not aerosol) above an evening cloud deck · supplied footage · jets: Duffey et al. 2025, Earth's Future (≈ 13 km near 60° N/S)" o={fade(s, at + 0.5, at + 1.1)} /></AbsoluteFill>;
};
export const Limb: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), r = cue('L129', 'reflect');
  return <AbsoluteFill><Push src="p6/limb_sun.jpg" k0={1.04} k1={1.13} origin="55% 52%" dx={-30} /><Shade />
    <Label t="a little sunlight sent back to space" o={fade(s, r, r + 0.6)} size={30} y={110} />
    <Caption t="Earth's limb at sunset from the Space Shuttle, November 1992 (NASA STS-52, sts052-15-007)" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-014 / 015 L129 Pinatubo (v06, Review 5 N68: show WHY it cooled the planet) ----------
// 014: the eruption column, 12 June 1991 (USGS photo, Dave Harlow; public domain): what went up was mostly gas, about 15-20 million
// tonnes of sulfur dioxide, carried into the stratosphere (Bluth et al. 1992; USGS Fact Sheet 113-97).
// 015 (Haze): the sulfur dioxide became droplets of sulfuric acid, a haze 20-25 km up that circled the globe within weeks; the ash fell
// out within days. NASA SAGE II aerosol optical depth (NASA Earth Observatory 1510, read back to a 2-degree grid by
// tools/edit/p6_pinatubo_media.py) on a whole equirectangular world in the heat-field map style; the haze is the pale veil.
export const Pinatubo: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), acc = cue('L129', 'accident');
  return <AbsoluteFill><Push src="p6/pinatubo_plume.jpg" k0={1.04} k1={1.12} origin="50% 40%" dy={-12} /><Shade />
    <Label t="Mount Pinatubo, Philippines · 12 June 1991" o={fade(s, at + 0.1, at + 0.6)} size={34} y={150} />
    <Label t="about 15-20 million tonnes of sulfur dioxide, into the stratosphere" o={fade(s, acc - 0.5, acc)} size={26} y={104} />
  </AbsoluteFill>;
};
// ---------- P6-020 L131 the planet's own cleaning: basalt and rain ----------
export const Basalt: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src="p6/basalt.mp4" push={0.04} /><Shade />
    <Caption t="Columnar basalt and river, Iceland (Pixabay 62022)" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};
export const Rain: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), b = cue('L131', 'basalt');
  return <AbsoluteFill><Clip src="p6/rain.mp4" push={0.05} k0={1.25} origin="88% 55%" /><Shade />
    <Label t="rain, slightly acidic, slowly dissolving volcanic rock" o={fade(s, b - 0.4, b + 0.3)} size={30} y={110} />
    <Caption t="Rain on dark volcanic stone (Pixabay 121043)" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};
export const Delta: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), t = cue('L131', 'tens');
  return <AbsoluteFill><Still25 src="p6/delta.jpg" push={0.07} drift={[0.02, 0.004]} /><Shade /><Shade />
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
  const s = useT(at);
  return <AbsoluteFill><Still25 src="p6/bingham.jpg" push={0.1} drift={[0.014, 0.005]} /><Shade />
    <Caption t="Bingham Canyon copper mine, Utah, from the ISS, 2007 (NASA iss015e29867): one mine among thousands" o={fade(s, at + 0.3, at + 0.8)} /></AbsoluteFill>;
};

// ---------- P6-011 L127 coral nursery (generated still: an object/place without people, from real nursery photos) ----------
export const Coral: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const snow = useMemo(() => { const r = rng(311); return Array.from({length: 160}, () => ({x: r() * W, y: r() * H, z: 0.3 + r() * 0.7, ph: r() * 6.28})); }, []);
  return <AbsoluteFill><Still25 src="p6/coral.jpg" push={0.07} drift={[0.018, 0.004]} />
    {/* marine snow drifting through the water column (near particles larger and faster) */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {snow.map((p, i) => { const t = s - at; const x = (p.x + t * 14 * p.z + Math.sin(t * 0.7 + p.ph) * 6 + W) % W, y = (p.y + t * 9 * p.z + H) % H;
        return <circle key={i} cx={x} cy={y} r={0.6 + 1.6 * p.z} fill="#DCEBF0" opacity={0.18 + 0.3 * p.z} />; })}
    </svg>
    <Shade />
    <Label t="coral grown in a nursery, then replanted" o={fade(s, at + 0.3, at + 0.9)} size={30} y={110} />
    <Caption t="Generated image of a coral tree nursery, modelled on Coral Restoration Foundation and NOAA Mission: Iconic Reefs nurseries, Florida Keys" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};

// ---------- P6-019 L131 "long walls of giant fans" (generated still, an object/place without people; the fans turn in code) ----------
// fan hubs in still px (2560x1440) with the ellipse radii of the blades (the wall is seen at an angle)
const FANS: [number, number, number, number][] = [];
([[550, 75, 88, [257, 452, 683, 885]], [737, 62, 78, [320, 495, 700, 885]], [909, 52, 68, [378, 535, 722, 885]], [1034, 42, 58, [418, 562, 735, 885]]] as [number, number, number, number[]][])
  .forEach(([x, rx, ry, ys]) => ys.forEach((y) => FANS.push([x, y, rx, ry])));
export const Dac: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), u = (s - at) / 4;
  const k = (W / 2560) * (1.02 + 0.05 * u);
  const img = staticFile('p6/dac.jpg');
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 2560, height: 1440, transform: `translate(${-20 * u}px, ${-10 * u}px) scale(${k})`, transformOrigin: '0 0'}}>
      <Img src={img} style={{position: 'absolute', left: 0, top: 0, width: 2560, height: 1440}} />
      {FANS.map(([x, y, rx, ry], i) => { const a = rx / ry, R = 0.9, th = (s * 0.35 + i * 0.13) * 360;
        return <div key={i} style={{position: 'absolute', left: x - rx * R, top: y - ry * R, width: 2 * rx * R, height: 2 * ry * R, borderRadius: '50%', overflow: 'hidden',
          transformOrigin: '50% 50%', transform: `scaleX(${a}) rotate(${th}deg) scaleX(${1 / a})`,
          backgroundImage: `url(${img})`, backgroundSize: '2560px 1440px', backgroundPosition: `${-(x - rx * R)}px ${-(y - ry * R)}px`}} />; })}
    </div>
    <Shade />
    <Label t="a wall of fans pulling CO₂ out of the air" o={fade(s, at + 0.3, at + 0.9)} size={30} y={110} />
    <Caption t="Generated image of a direct-air-capture plant, modelled on Climeworks' Orca and Mammoth plants, Hellisheiði, Iceland" o={fade(s, at + 0.2, at + 0.7)} /></AbsoluteFill>;
};
