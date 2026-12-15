// P6 real pictures: footage trimmed and graded in one ffmpeg pass into public/p6 (deep blacks, light grain, 1080p24), and real
// photos given motion (2.5D parallax from a depth map, or a slow camera move with code drawn on top). Sources and licences:
// docs/sources_P6.md and assets/broll/CREDITS.txt.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut} from '../lib/theme';
import {Caption, Clip, F_MACHINE, FPS, H, Lab, Label, Push, Shade, Still25, W, W6, WHITE, cue, fade, lerp, rng, useT} from './kit';

// ---------- P6-007 L125 "Anyone without somewhere cool to go is then in danger within hours" ----------
export const Street: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  return <AbsoluteFill><Clip src="p6/street.mp4" push={0} origin="50% 40%" /></AbsoluteFill>;   // 14 Dec: the empty Shade removed
};

// ---------- P6-008 L125 the North Atlantic current ----------
export const Ocean: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  // 14 Dec labels audit: the two labels are removed; the source caption stays (one Shade for it)
  return <AbsoluteFill><Clip src="p6/ocean_s24.mp4" push={0} />{/* paced: 9.5 s clip, 9.75 s shot (no freeze) */}<Shade />
    <Caption t="Surface currents from an ocean model · weakening: IPCC AR6, low confidence" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate /></AbsoluteFill>;
};

// P6-009 (14 Dec notes): the ECOSTRESS Delhi zoom (City) is replaced by the coded explainer in ./Forecast.tsx

// ---------- P6-010 L127 alkalinity along coastlines, reefs and fisheries ----------
export const Coast: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const m = cue('L127', 'measured');
  return <AbsoluteFill><Clip src="p6/coast.mp4" push={0} /><Shade />
    <Label t="coastal waters, where alkaline minerals would be added" o={fade(s, m, m + 0.6)} size={30} y={110} />
    <Caption t="Alkalinity additions: this film's scenario, after NASEM 2022 (ocean CO₂ removal)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate /></AbsoluteFill>;
};

// ---------- P6-012 L127 forestry crews thinning the forest ----------
export const Forest: React.FC<{at: number; src: string; credit: string}> = ({at, src, credit}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src={src} push={0} /></AbsoluteFill>;   // 14 Dec labels audit: label + Shades removed
};

// ---------- P6-013 L129 real jets laying trails at golden hour, then the high atmosphere ----------
// public/p6/sai_787_contrails.mp4 = Geoff's supplied F22 (11 Dec, air-to-air, a Boeing 787 laying contrails over an evening cloud
// deck), source 22.4-30.6 s (frames 671-917 @29.97), one pass: fps=24, 1920x1080 cover crop, true blacks (same recipe as the ERW clips).
// Contrails are ice, not aerosol: the caption says so (no "chemtrail" reading). Label after Duffey et al. 2025, Earth's Future (CC BY):
// seasonal injection at ~13 km near 60° N/S with existing large jets (~35% of the efficiency of 20 km subtropical, ~3x the material).
export const Contrails: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src="p6/sai_787_contrails.mp4" push={0} origin="50% 45%" /><Shade />
    {/* 14 Dec labels audit (UNSURE -> removed, Geoff D14): the jets label; the caption stays */}
    <Caption t="Contrails are ice, not aerosol · jets: Duffey et al. 2025, Earth's Future (≈ 13 km near 60° N/S)" o={fade(s, at + 0.5, at + 1.1)} since={s - at - 0.5} plate /></AbsoluteFill>;
};
export const Limb: React.FC<{at: number}> = ({at}) => {
  // 14 Dec labels audit: the label is removed; the missing NASA credit goes on screen (film credit style)
  const s = useT(at);
  return <AbsoluteFill><Push src="p6/limb_sun.jpg" k0={1.04} k1={1.13} origin="55% 52%" dx={-30} /><Shade />
    <Caption t="Earth's limb at sunset from the Space Shuttle, STS-52, 1992 (NASA sts052-15-007)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate /></AbsoluteFill>;
};

// ---------- P6-014 / 015 L129 Pinatubo (v06, Review 5 N68: show WHY it cooled the planet) ----------
// 014: the eruption column, 12 June 1991 (USGS photo, Dave Harlow; public domain): what went up was mostly gas, about 15-20 million
// tonnes of sulfur dioxide, carried into the stratosphere (Bluth et al. 1992; USGS Fact Sheet 113-97).
// 015 (Haze): the sulfur dioxide became droplets of sulfuric acid, a haze 20-25 km up that circled the globe within weeks; the ash fell
// out within days. NASA SAGE II aerosol optical depth (NASA Earth Observatory 1510, read back to a 2-degree grid by
// tools/edit/p6_pinatubo_media.py) on a whole equirectangular world in the heat-field map style; the haze is the pale veil.
export const Pinatubo: React.FC<{at: number}> = () => {
  // 14 Dec labels audit: both labels and their Shade removed
  return <AbsoluteFill><Push src="p6/pinatubo_plume.jpg" k0={1.04} k1={1.04} origin="50% 40%" />{/* visual tells G2: held dead */}</AbsoluteFill>;
};
// ---------- P6-020 L131 the planet's own cleaning: basalt and rain ----------
export const Basalt: React.FC<{at: number}> = ({at}) => {
  return <AbsoluteFill><Clip src="p6/basalt.mp4" push={0} /></AbsoluteFill>;   // 14 Dec: the empty Shade removed
};
export const Rain: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), b = cue('L131', 'basalt');
  return <AbsoluteFill><Clip src="p6/rain.mp4" push={0} k0={1.25} origin="88% 55%" /><Shade />
    <Label t="rain, slightly acidic, slowly dissolving volcanic rock" o={fade(s, b - 0.4, b + 0.3)} size={30} y={110} /></AbsoluteFill>;
};
export const Delta: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), t = cue('L131', 'tens');
  return <AbsoluteFill><Still25 src="p6/delta.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}<Shade /><Shade />
    <Label t="to the sea, locked away for tens of thousands of years" o={fade(s, t - 0.4, t + 0.3)} size={30} y={110} /></AbsoluteFill>;
};
export const Spread: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src="p6/spread.mp4" push={0} /><Shade />
    <Caption t="Rock dust is spread with ordinary farm spreaders, like lime" o={fade(s, at + 0.3, at + 0.8)} since={s - at - 0.3} plate /></AbsoluteFill>;
};

// ---------- P6-026 L133 mining at today's scale ----------
export const Mine: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Still25 src="p6/bingham.jpg" push={0.1} drift={[0.014, 0.005]} /><Shade /></AbsoluteFill>;
};

// ---------- P6-011 L127 "Coral bred to survive hotter water is grown in nurseries and replanted on damaged reefs" ----------
// public/p6/mj_coral.jpg = Geoff's Midjourney V9 still (14 Dec, assets/mj_v9/coral_nursery.png, 1456x816): an offshore coral tree
// nursery (Coral Restoration Foundation style, Florida Keys: PVC trees tethered to the sand, staghorn fragments on line, one diver).
// Prep (all three MJ stills, scratchpad p6_mj_media.py): Lanczos cover to 1920x1080 (x1.32), unsharp r 1.2 / 35 % / t 3, P6 still
// grade (saturation 0.9, true-black LUT as tools/edit/p6_erw_media.py), Depth Anything V2 small depth map; grain from the 2.5D shader.
// 14 Dec (b): the still is replaced by Geoff's approved HappyWan Prime take made from it (public/p6/mj_coral.mp4, tools/edit/
// p6_mj_media.py --clips: caustics, bubbles, fish, a diver's slight drift). A Clip with no added push (G1); 145 frames for a 134-frame shot.
export const Coral: React.FC<{at: number}> = ({at}) => {
  return <AbsoluteFill><Clip src="p6/mj_coral.mp4" push={0} /></AbsoluteFill>;   // 14 Dec labels audit: label + Shade removed
};

// ---------- P6-019 L131 "Some is pulled straight out of the air by long walls of giant fans," (14 Dec: Geoff's MJ still) ----------
// public/p6/mj_dac.jpg = Geoff's Midjourney V9 still (assets/mj_v9/dac_fans.png): Climeworks-style collector modules in long rows at
// Hellisheiði, Iceland, geothermal steam behind, one worker in hi-vis for scale. It REPLACES the drawn build in the cut (no intercut):
// the shot is 3.7 s, too short to read two pictures, and the photo shows "long walls of giant fans" literally; the drawing (DacDrawn,
// below) was only a stand-in while no usable photo existed. 14 Dec (b): the still is replaced by Geoff's approved HappyWan Prime take
// made from it (public/p6/mj_dac.mp4, tools/edit/p6_mj_media.py --clips), a Clip with no added push (G1); 121 frames for an 88-frame shot.
export const Dac: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  return <AbsoluteFill><Clip src="p6/mj_dac.mp4" push={0} /><Shade />
    {/* 14 Dec labels audit: the label is removed; the generated-image disclosure stays (Geoff D14) */}
    <Caption t="Direct air capture: collector rows like those at Hellisheiði, Iceland" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate /></AbsoluteFill>;
};

// ---------- P6-019 fallback: the drawn plant (v06, Review 5 N71), no longer in the cut ----------
// No freely licensed photo of a full DAC plant was found (Commons has only a 2015 single demonstration unit in Bern; Openverse
// throttled; the Climeworks/Hellisheiði files are deleted). So a drawn plant, kept plain and true to the real layout (Climeworks
// Orca/Mammoth, Hellisheiði: stacked collector modules, each face a grid of large fans, set in long rows): two rows of modules two
// tiers high face each other down a long aisle on a dark lava plain at dusk; the camera walks slowly down the aisle; every fan turns.
// Machine = cool: steel housings, slate sky. Distant geothermal steam on the horizon (the plant runs on the Hellisheiði geothermal plant).
export const DacDrawn: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tt = s - at;
  const F = 900, HZ = 600, CAMY = 1.7, camZ = -2 + 0.55 * tt, yaw = -2.6;       // walk 2 m down the aisle over the shot
  const prj = (x: number, y: number, z: number) => { const zz = z - camZ; return zz <= 0.3 ? null : [W / 2 + F * (x - yaw) / zz, HZ - F * (y - CAMY) / zz, zz] as [number, number, number]; };
  const MODW = 3.2, TIER = 2.8, N = 70;
  const els: React.ReactNode[] = [];
  for (const side of [-1, 1]) {
    const X = side * 8.5;
    for (let m = N - 1; m >= 0; m--) {
      const z0 = 1 + m * MODW, z1 = z0 + MODW - 0.12;
      for (let tier = 0; tier < 2; tier++) {
        const y0 = tier * TIER + 0.05, y1 = y0 + TIER - 0.1;
        const q = [prj(X, y0, z0), prj(X, y0, z1), prj(X, y1, z1), prj(X, y1, z0)];
        if (q.some((p) => !p)) continue;
        const d = q.map((p, i) => `${i ? 'L' : 'M'}${p![0].toFixed(1)},${p![1].toFixed(1)}`).join('') + 'Z';
        const fog = Math.min(1, (z0 - camZ) / 160);
        els.push(<path key={`m${side}${m}${tier}`} d={d} fill={`rgb(${Math.round(70 - 26 * fog)},${Math.round(78 - 24 * fog)},${Math.round(92 - 22 * fog)})`} stroke="#1A1F28" strokeWidth={1} />);
        for (let c = 0; c < 2; c++) {
          const cz = z0 + (c + 0.5) * (MODW / 2), cy = (y0 + y1) / 2, r = 0.66;
          const ctr = prj(X, cy, cz); if (!ctr) continue;
          const pr = F * r / ctr[2]; if (pr < 1.5) continue;
          const ring = Array.from({length: 20}, (_, k) => { const a = (k / 20) * Math.PI * 2; return prj(X, cy + r * Math.sin(a), cz + r * Math.cos(a)); });
          if (ring.some((p) => !p)) continue;
          els.push(<path key={`f${side}${m}${tier}${c}`} d={ring.map((p, k) => `${k ? 'L' : 'M'}${p![0].toFixed(1)},${p![1].toFixed(1)}`).join('') + 'Z'} fill="#10141B" stroke="#9AA3B6" strokeOpacity={0.55 * (1 - fog)} strokeWidth={Math.max(0.6, pr / 18)} />);
          if (pr > 5) {
            const rot = tt * 5.5 * side + m * 0.7 + c * 1.3 + tier;
            const bl = Array.from({length: 7}, (_, k) => { const a = rot + (k / 7) * Math.PI * 2, p = prj(X, cy + 0.9 * r * Math.sin(a), cz + 0.9 * r * Math.cos(a)); return p; });
            els.push(<g key={`b${side}${m}${tier}${c}`} stroke="#6E7789" strokeWidth={Math.max(0.7, pr / 11)} strokeLinecap="round" opacity={1 - fog}>
              {bl.map((p, k) => p && <line key={k} x1={ctr[0]} y1={ctr[1]} x2={p[0]} y2={p[1]} />)}
              <circle cx={ctr[0]} cy={ctr[1]} r={Math.max(1, pr / 7)} fill="#8E97AA" stroke="none" /></g>);
          }
        }
      }
    }
  }
  const steam = [[0.58, 1.2], [0.66, 0.9], [0.74, 1.5], [0.83, 1.0]];
  const hills = Array.from({length: 49}, (_, i) => { const x = (i / 48) * W, h = 18 + 26 * Math.sin(i * 0.37 + 1.2) * Math.sin(i * 0.11) + 40 * Math.exp(-(((i - 30) / 7) ** 2)); return `${i ? 'L' : 'M'}${x.toFixed(0)},${(HZ - Math.max(4, h)).toFixed(0)}`; }).join('') + `L${W},${HZ}L0,${HZ}Z`;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{background: `linear-gradient(180deg, #1B2230 0%, #34404F ${(HZ / H * 100 - 18).toFixed(1)}%, #6B6E73 ${(HZ / H * 100 - 1).toFixed(1)}%, #1A1B1E ${(HZ / H * 100).toFixed(1)}%, #0D0E10 100%)`}} />
    {steam.map(([x, k], i) => <div key={i} style={{position: 'absolute', left: x * W - 60 * k, top: HZ - 150 * k - 6 * Math.sin(tt * 0.6 + i), width: 120 * k, height: 160 * k, borderRadius: '50%',
      background: 'radial-gradient(closest-side, rgba(220,224,230,0.35), rgba(220,224,230,0))', filter: 'blur(6px)'}} />)}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={hills} fill="#2A2F38" />{els}</svg>
    <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    <Shade />
    <Label t="long walls of fans pulling CO₂ out of the air" o={fade(s, at + 0.3, at + 0.9)} size={30} y={110} />
    <Caption t="Direct air capture as built at Hellisheiði, Iceland (drawn)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} /></AbsoluteFill>;
};
