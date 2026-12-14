// P6-015 (L129 v07 "...where it became a haze that circled the globe and cooled the planet by about half a degree"), v06 for Review 5 N68: WHY Pinatubo cooled the planet.
// The whole world (equirectangular, real geography, heat-field style: the cool indigo body on a slate sea). Pinatubo marked; the
// stratospheric haze (NASA SAGE II 1020 nm aerosol optical depth, public/p6/sage_aod.json) grows from the June-July 1991 tropical
// belt to the August-September spread, a pale veil over the planet. Right: a cross-section (code): sunlight in, part of it sent
// back from the droplet layer 20-25 km up; the ash falls out below. "About half a degree" lands as the payoff.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {geoEquirectangular, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import countries110 from 'world-atlas/countries-110m.json';
import {Caption, F_MACHINE, F_NARRATOR, H, HEAT, Head, Lab, W, WHITE, cue, fade, hash, lerp, smooth, u01, useT} from './kit';

const MW = 1320, MH = 660, ML = 60, MT = 230;                                     // the map: 2:1, whole world (G9, QA 12 Dec: was 1440 x 720, bottom out of the subtitle band)
const proj = geoEquirectangular().scale(MW / (2 * Math.PI)).translate([ML + MW / 2, MT + MH / 2]);
const gp = geoPath(proj);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const LAND = gp(feature(countries110 as any, (countries110 as any).objects.countries) as never) ?? '';
const PX = (lon: number) => ML + ((lon + 180) / 360) * MW, PY = (lat: number) => MT + ((90 - lat) / 180) * MH;
type Sage = {panels: {name: string; v: (number | null)[][]}[]};

export const Haze: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({haze: cue('L129', 'haze'), cooled: cue('L129', 'cooled'), half: cue('L129', 'half'), deg: cue('L129', 'degree.', 1, true)}), []);
  const ref = useRef<HTMLCanvasElement>(null);
  const [data, setData] = React.useState<Sage | null>(null);
  const [h] = React.useState(() => delayRender('sage'));
  React.useEffect(() => { fetch(staticFile('p6/sage_aod.json')).then((r) => r.json()).then((j) => { setData(j); continueRender(h); }); }, [h]);
  const k = smooth(u01(s, at + 0.3, C.cooled + 0.4));                              // Jun-Jul -> Aug-Sep 1991
  useLayoutEffect(() => {
    const d = data, cv = ref.current; if (!d || !cv) return;
    const ctx = cv.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const A = d.panels[1].v, B = d.panels[2].v, R = A.length, Cn = A[0].length;
    const off = document.createElement('canvas'); off.width = Cn; off.height = R;
    const o = off.getContext('2d')!, img = o.createImageData(Cn, R);
    for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) {
      const a = A[r][c], b = B[r][c]; const v = a === null || b === null ? (a ?? b ?? -3) : lerp(a, b, k);
      const t = Math.max(0, Math.min(1, (v + 2.6) / 1.5));                        // log10 AOD -2.6 .. -1.1 -> 0..1
      const i = (r * Cn + c) * 4; img.data[i] = 248; img.data[i + 1] = 236; img.data[i + 2] = 222; img.data[i + 3] = Math.round(255 * 0.62 * Math.pow(t, 1.6));
    }
    o.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.filter = 'blur(6px)'; ctx.drawImage(off, ML, MT, MW, MH); ctx.filter = 'none';
  }, [data, k]);
  const grow = fade(s, at, at + 0.6);
  const sun = fade(s, C.haze - 0.2, C.haze + 0.5);
  const cool = fade(s, C.half - 0.3, C.deg);
  // the cross-section, right of the map
  const XL = 1500, XR = 1816, YT = 300, YG = 830, ZB = YG - 0.62 * (YG - YT), ZT = YG - 0.78 * (YG - YT);   // 0..40 km, layer 20-25 km
  const drops = useMemo(() => Array.from({length: 70}, (_, i) => ({x: XL + 8 + hash(i, 1) * (XR - XL - 16), y: ZT + hash(i, 2) * (ZB - ZT), r: 1.4 + hash(i, 3) * 1.6})), []);
  const ash = useMemo(() => Array.from({length: 26}, (_, i) => ({x: XL + 20 + hash(i, 7) * (XR - XL - 40), y0: hash(i, 8), v: 0.5 + hash(i, 9)})), []);
  const tt = s - at;
  return <AbsoluteFill style={{background: '#121826'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <rect x={ML} y={MT} width={MW} height={MH} fill="#1B2335" />
      <path d={LAND} fill="#3B4263" stroke="#7E88AE" strokeOpacity={0.45} strokeWidth={0.8} />
      {[-60, -30, 0, 30, 60].map((l) => <line key={l} x1={ML} x2={ML + MW} y1={PY(l)} y2={PY(l)} stroke="#9AA3C6" strokeOpacity={l === 0 ? 0.25 : 0.1} />)}
    </svg>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, opacity: grow}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {/* Pinatubo */}
      <circle cx={PX(120.35)} cy={PY(15.13)} r={7} fill={HEAT.hot} stroke="#000" strokeWidth={1.5} />
      <circle cx={PX(120.35)} cy={PY(15.13)} r={7 + 26 * ((tt * 0.8) % 1)} fill="none" stroke={HEAT.hot} strokeOpacity={0.7 * (1 - ((tt * 0.8) % 1))} strokeWidth={2} />
      {/* cross-section: 0-40 km. Sunlight comes in (three rays); the droplet layer 20-25 km up sends part of it back; ash falls out below */}
      <g opacity={fade(s, at + 0.4, at + 1.0)}>
        <rect x={XL} y={YT} width={XR - XL} height={YG - YT} fill="#0E1420" stroke="#7E88AE" strokeOpacity={0.4} />
        <rect x={XL} y={YG} width={XR - XL} height={14} fill="#3B4263" />
        <rect x={XL} y={ZT} width={XR - XL} height={ZB - ZT} fill="#F8ECDE" opacity={0.16 * grow} />
        {drops.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#F8ECDE" opacity={0.85 * grow} />)}
        {ash.map((p, i) => { const y = ZB + 24 + (((p.y0 + tt * 0.35 * p.v) % 1) * (YG - ZB - 34)); return <rect key={i} x={p.x - 2} y={y} width={4} height={4} fill="#8E8A86" opacity={0.8} />; })}
      </g>
      <g opacity={sun} stroke="#F5D3A0" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[0, 1].map((k) => { const x0 = XL + 40 + k * 150, x1 = x0 + 60; return <g key={k}><path d={`M${x0},${YT + 20} L${x1},${YG - 8}`} />
          <path d={`M${x1 - 12},${YG - 26} L${x1},${YG - 8} L${x1 + 5},${YG - 30}`} /></g>; })}
        <path d={`M${XL + 110},${YT + 20} L${XL + 135},${ZT}`} />
        <path d={`M${XL + 135},${ZT} L${XL + 170},${YT + 22}`} stroke={WHITE} />
        <path d={`M${XL + 156},${YT + 30} L${XL + 170},${YT + 22} L${XL + 172},${YT + 40}`} stroke={WHITE} />
      </g>
    </svg>
    <Head t="Pinatubo's haze circles the globe" sub="sulfur dioxide became droplets of sulfuric acid, high in the stratosphere" o={fade(s, at, at + 0.4)} />
    <Lab x={PX(120.35) + 16} y={PY(15.13) + 10} t="Pinatubo" size={24} shadow o={fade(s, at, at + 0.4)} />
    <Lab x={ML + MW - 10} y={MT + 14} t={k < 0.5 ? 'June-July 1991' : 'August-September 1991'} size={26} right shadow o={grow} />
    <Lab x={ML + MW - 10} y={MT + 50} t="haze measured by satellite" size={18} mono c="#E6DDD0" right shadow o={grow} />
    <Lab x={XL} y={YT - 64} t="20-25 km up" size={22} o={fade(s, at + 0.4, at + 1.0)} />
    <Lab x={XL} y={YT - 34} t="the droplets send sunlight back" size={18} mono c="#E6DDD0" o={sun} />
    <Lab x={XR + 8} y={ZT - 4} t="haze" size={16} mono c="#E6DDD0" o={grow} />
    <Lab x={XL} y={YG + 14} t="the ash fell out within days" size={18} mono c="#AFB7C2" o={fade(s, at + 0.8, at + 1.4)} />
    <div style={{position: 'absolute', left: ML + 24, top: MT + MH - 168, padding: '14px 22px', background: 'rgba(14,18,28,0.82)', opacity: cool}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 44, color: WHITE}}>about half a degree cooler</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: '#E6DDD0', marginTop: 4}}>global average, 1992</div></div>
    <Caption t="Aerosol: NASA SAGE II, 1020 nm optical depth (NASA Earth Observatory), redrawn · SO₂: Bluth et al. 1992 · cooling: Hansen et al. 1992; USGS Fact Sheet 113-97" o={fade(s, at, at + 0.4)} since={s - at} />
  </AbsoluteFill>;
};
