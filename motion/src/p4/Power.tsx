// P4-003, Review 5 (N43, N44, G7): L91 "Today the world's data centres draw ... About a quarter of it goes to AI." in the daylight
// style. One idea per phrase:
//   "the world's data centres"            -> the whole world, real (NASA Blue Marble), the largest data-centre markets as cool points
//   "draw well under a tenth of a TW"     -> readout: under 0.1 TW (about 47 GW, IEA 2024)
//   "one and two percent of ... humanity" -> readout: 1-2% of the electricity humanity generates
//   "A terawatt is about ..."             -> into China: its real power plants (all 4,235 in the WRI Global Power Plant Database)
//   (the same sentence, later)            -> the plants pour into one disc: 1 TW, China's average output (about 10,000 TWh a year)
//   (end of the sentence)                 -> the world's data centres are a sliver of that disc (cool)
//   "By the end of 2040, in the simulation" -> the disc becomes a unit; the map gives way to paper
//   "about seventeen terawatts"           -> 17.4 discs, pale (simulation)
//   "more than four times what it uses now" -> today's 3.5 discs go solid
//   "About a quarter of it goes to AI"    -> the last 4.35 discs turn machine-cool
// RETIME: the beats inside "A terawatt is about the average output of China's whole power system, the largest in the world." are
// FRACTIONS of it (SENT below), from cue('L91','terawatt',2) to cue('L91','By'); every other beat is a word cue. SENT set for the
// 11 Dec re-take (Review 6): the camera leaves for China on "is about", lands on "whole"; the plants appear on "of China's",
// pour into the 1 TW disc on "system,", and the data-centre sliver lands on "world." (sentence 21.41 -> 27.05 s; paced 12 Dec:
// 22.17 -> 27.81 s, a uniform shift, so the fractions still land on the same words).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {geoEquirectangular, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import {Svg, Tag} from '../charts/ChartKit';
import china from './china_plants.json';
import sim from './sim.json';
import {DAY, DayTitle, H, SRC_Y, SimTag, W, cue, fade, hash, lerp, sector, smooth, snap, u01, useT} from './kit';
import {SOURCE_TYPE} from '../lib/Credit';

const PL = china as [number, number, number][];                          // lon, lat, MW (largest first)
const END = (sim as number[][])[(sim as number[][]).length - 1];         // [2040.75, world TW, AI TW, compute x]
const NOW_TW = 3.53, DC_GW = 47, CHINA_TW = 1.15;                         // Ember 2024 (~30,900 TWh) · IEA 2024 (415 TWh) · Ember 2024 China ~10,090 TWh

// fractions of the terawatt sentence (tw -> by) at which its three beats land
export const SENT = {china: 0.12, plants: 0.32, pour: 0.56, sliver: 0.8};
const tw = cue('L91', 'terawatt', 2), by = cue('L91', 'By');
const at = (f: number) => lerp(tw, by, f);
export const P4_003 = {
  start: cue('L91', 'Today') - 0.09, dc: cue('L91', 'data'), tenth: cue('L91', 'tenth'), pct: cue('L91', 'between'),
  china: at(SENT.china), plants: at(SENT.plants), pour: at(SENT.pour), sliver: at(SENT.sliver),
  by, sim: cue('L91', 'simulation,'), seventeen: cue('L91', 'seventeen'), four: cue('L91', 'four'), quarter: cue('L91', 'quarter'),
};
const C = P4_003;

// the map: whole world, plate carree, 1800 x 900 at (60, 170); a camera (k, focus) moves in on China
const MX = 60, MY = 170, MW = 1800, MH = 900;
const proj = geoEquirectangular().scale(MW / (2 * Math.PI)).translate([MX + MW / 2, MY + MH / 2]);
const geo = (lon: number, lat: number) => proj([lon, lat]) as [number, number];
const CH_FOCUS = geo(104.5, 35.5), MAP_FOCUS: [number, number] = [MX + MW / 2, MY + MH / 2];
const cam = (s: number) => {
  const u = smooth(u01(s, C.china - 0.2, C.china + 1.5)), k = Math.pow(3.5, u);
  const f: [number, number] = [lerp(MAP_FOCUS[0], CH_FOCUS[0], u), lerp(MAP_FOCUS[1], CH_FOCUS[1], u)];
  const sc: [number, number] = [lerp(960, 700, u), lerp(MY + MH / 2, 620, u)];
  return {k: k * (1 + 0.02 * u01(s, C.start, C.china)), f, sc};
};
const DISC = {x: 1520, y: 560, r: 205};                                    // the 1 TW disc (China phase)
// the 2040 units: 9 x 2 discs
const UR = 74, ux = (i: number) => 960 + ((i % 9) - 4) * 178, uy = (i: number) => (i < 9 ? 440 : 720);

const HUBS: [string, number, number][] = [
  ['N. Virginia', -77.49, 39.04], ['Dallas', -96.8, 32.8], ['Phoenix', -112.07, 33.45], ['Chicago', -87.63, 41.88], ['Atlanta', -84.39, 33.75],
  ['Silicon Valley', -121.9, 37.37], ['Oregon', -122.99, 45.52], ['Columbus', -82.99, 39.96], ['London', -0.12, 51.5], ['Frankfurt', 8.68, 50.11],
  ['Amsterdam', 4.9, 52.37], ['Paris', 2.35, 48.86], ['Dublin', -6.26, 53.35], ['Beijing', 116.4, 39.9], ['Shanghai', 121.47, 31.23],
  ['Tokyo', 139.69, 35.68], ['Singapore', 103.82, 1.35], ['Mumbai', 72.88, 19.07], ['Sydney', 151.21, -33.87], ['São Paulo', -46.63, -23.55],
];
const topo = countries50 as never as {objects: {countries: {geometries: {id: string}[]}}};
const BORDERS = mesh(countries50 as never, topo.objects.countries as never) as never;
const CHINA = feature(countries50 as never, {...topo.objects.countries, geometries: topo.objects.countries.geometries.filter((g) => g.id === '156')} as never) as never;

export const Power: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const {k, f: fc, sc} = cam(s);
  const toS = ([x, y]: [number, number]): [number, number] => [(x - fc[0]) * k + sc[0], (y - fc[1]) * k + sc[1]];
  const bPath = useMemo(() => geoPath(proj)(BORDERS) ?? '', []), cPath = useMemo(() => geoPath(proj)(CHINA) ?? '', []);
  const mapT = `translate(${sc[0] - fc[0] * k}px, ${sc[1] - fc[1] * k}px) scale(${k})`;
  // beats
  const hubs = fade(s, C.dc - 0.1, C.dc + 0.6) * (1 - fade(s, C.china - 0.2, C.china + 0.4));
  const r1 = fade(s, C.tenth - 0.2, C.tenth + 0.4) * (1 - fade(s, C.china - 0.3, C.china + 0.2));
  const r2 = fade(s, C.pct - 0.1, C.pct + 0.5) * (1 - fade(s, C.china - 0.3, C.china + 0.2));
  const plantsIn = u01(s, C.plants, C.plants + 1.1), pour = u01(s, C.pour, C.pour + 1.3);
  const discO = fade(s, C.pour - 0.2, C.pour + 0.3);
  const fill = smooth(u01(pour, 0.35, 1));
  const sliver = smooth(u01(s, C.sliver, C.sliver + 0.6));
  const to2040 = smooth(u01(s, C.by, C.by + 1.4));                       // the disc becomes unit 1; the map gives way to paper
  const mapO = fade(s, C.start, C.start + 0.6) * (1 - fade(s, C.by, C.by + 1.0));
  const grow = smooth(u01(s, C.seventeen - 0.15, C.seventeen + 1.4)), total = lerp(1, END[1], grow);
  const nowF = smooth(u01(s, C.four - 0.2, C.four + 0.9)), aiF = smooth(u01(s, C.quarter - 0.2, C.quarter + 0.8));
  const disc = {x: lerp(DISC.x, ux(0), to2040), y: lerp(DISC.y, uy(0), to2040), r: lerp(DISC.r, UR, to2040)};

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);
    if (plantsIn <= 0 || pour >= 1) return;
    const n = PL.length;
    for (let i = 0; i < n; i++) {
      const [lon, lat, mw] = PL[i];
      const appear = smooth(u01(plantsIn, (i / n) * 0.7, (i / n) * 0.7 + 0.3));
      if (appear <= 0) continue;
      let [x, y] = toS(geo(lon, lat)), r = (0.9 + 0.085 * Math.sqrt(mw)) * Math.min(1.6, k / 2.4), a = appear;
      if (pour > 0) {
        const st = hash(i, 11) * 0.5, u = snap(u01(pour, st, st + 0.45));
        const ang = hash(i, 5) * 6.283, rr = Math.sqrt(hash(i, 6)) * DISC.r * 0.92;
        x = lerp(x, DISC.x + Math.cos(ang) * rr, u); y = lerp(y, DISC.y + Math.sin(ang) * rr, u); r = lerp(r, 1.4, u);
        if (u >= 1) continue;
      }
      ctx.globalAlpha = 0.9 * a; ctx.fillStyle = DAY.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line

  // the units (2040): unit i covers [i, i+1) TW; pale = simulated total, slate = today, cool = AI (the top quarter)
  const units = [];
  if (to2040 > 0.98) for (let i = 0; i < 18; i++) {
    const seg = (a: number, b: number) => [Math.max(0, Math.min(1, a - i)), Math.max(0, Math.min(1, b - i))];
    const [p0, p1] = seg(0, total), [n0, n1] = seg(0, lerp(1, NOW_TW, nowF) * (nowF > 0 ? 1 : 0)), [a0, a1] = seg(END[1] - END[2] * aiF, END[1]);
    const x = ux(i), y = uy(i), pop = snap(u01(total, i, i + 0.6));
    if (p1 <= p0) continue;
    // sparkle (#72): electricity is light at night. Each terawatt disc is a disc of the Earth's city lights (NASA, a different crop
    // per disc) under the old tints: pale for the simulated total, slate for today's grid, cool for AI; the sectors stay exact
    units.push(<g key={i} opacity={i === 0 ? 1 : pop}>
      <defs><clipPath id={`twc${i}`}><path d={sector(x, y, UR, p0, p1)} /></clipPath></defs>
      {p1 - p0 < 1 && <circle cx={x} cy={y} r={UR} fill="none" stroke={DAY.ink2} strokeOpacity={0.3} strokeWidth={1} />}
      <g clipPath={`url(#twc${i})`}><rect x={x - UR} y={y - UR} width={2 * UR} height={2 * UR} fill="#0A0E14" />
        <image href={staticFile('earth/earth-night.jpg')} x={x - UR - (300 + ((i * 397) % 2600)) * (2 * UR / 260)} y={y - UR - (520 + ((i * 211) % 700)) * (2 * UR / 260)}
          width={4096 * (2 * UR / 260)} height={2048 * (2 * UR / 260)} preserveAspectRatio="none" style={{filter: 'brightness(2.2) contrast(1.3)'}} /></g>
      <path d={sector(x, y, UR, p0, p1)} fill={DAY.pale} fillOpacity={0.74} stroke={DAY.ink2} strokeWidth={1.4} />
      {n1 > n0 && <path d={sector(x, y, UR, n0, n1)} fill={DAY.slate} fillOpacity={0.5} />}
      {aiF > 0 && a1 > a0 && <path d={sector(x, y, UR, a0, a1)} fill={DAY.cool} fillOpacity={0.72} />}
    </g>);
  }
  const title: [string, string] = s < C.china - 0.1 ? ["The world's data centres", 'today'] : s < C.by - 0.1 ? ['A terawatt', "China's power system: every dot a real power plant"]
    : ['Electricity, end of 2040', 'simulation · each disc is one terawatt'];
  const src = s < C.china ? 'Data centres: IEA, Energy and AI (2025), 415 TWh in 2024 · points: the largest data-centre markets · Earth: NASA Blue Marble'
    : s < C.by ? `China: WRI Global Power Plant Database v1.3, CC BY 4.0 (${PL.length.toLocaleString('en-US')} plants) · output: Ember, about 10,000 TWh in 2024 ≈ ${CHINA_TW} TW on average`
    : `Simulation (Pact) · typical run that went well · not a forecast · end of 2040: ${END[1].toFixed(1)} TW, AI ${END[2].toFixed(2)} TW · now: Ember, about 30,900 TWh in 2024`;
  const lab17 = fade(s, C.seventeen, C.seventeen + 0.5), lab4 = fade(s, C.four, C.four + 0.6), labAI = fade(s, C.quarter, C.quarter + 0.6);
  const lastX = ux(Math.min(17, Math.floor(END[1])));
  return <AbsoluteFill style={{background: DAY.paper}}>
    {/* the real Earth by day, whole; the camera moves in on China */}
    <AbsoluteFill style={{opacity: mapO}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: mapT}}>
        <div style={{position: 'absolute', left: MX, top: MY, width: MW, height: MH, background: DAY.sea}} />
        <Img src={staticFile('earth/earth-blue-marble.jpg')} style={{position: 'absolute', left: MX, top: MY, width: MW, height: MH,
          filter: 'brightness(1.28) saturate(0.8) contrast(0.92)'}} />
        <Img src={staticFile('p4/sea_world.png')} style={{position: 'absolute', left: MX, top: MY, width: MW, height: MH}} />
        <div style={{position: 'absolute', left: MX, top: MY, width: MW, height: MH, background: DAY.paper, opacity: 0.12}} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${sc[0] - fc[0] * k}, ${sc[1] - fc[1] * k}) scale(${k})`}>
          <path d={bPath} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
          <path d={cPath} fill="none" stroke={DAY.ink} strokeOpacity={fade(s, C.china, C.china + 1)} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {/* the map recedes once the plants pour into the disc; paper bands keep the title and captions on paper */}
      <AbsoluteFill style={{background: DAY.paper, opacity: 0.6 * smooth(u01(s, C.pour, C.pour + 1))}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${DAY.paper} 0px, ${DAY.paper} 215px, rgba(239,234,224,0) 275px, rgba(239,234,224,0) 940px, ${DAY.paper} 1010px)`,
        opacity: fade(s, C.china - 0.2, C.china + 0.8)}} />
    </AbsoluteFill>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      {/* data-centre markets */}
      <g opacity={hubs}>{HUBS.map(([n, lon, lat], i) => { const [x, y] = toS(geo(lon, lat)), a = fade(s, C.dc + i * 0.05, C.dc + 0.4 + i * 0.05);
        return <g key={n} opacity={a}><circle cx={x} cy={y} r={11} fill={DAY.cool} fillOpacity={0.25} /><circle cx={x} cy={y} r={5} fill={DAY.cool} stroke="#fff" strokeWidth={1.5} /></g>; })}</g>
      <g opacity={r1}><rect x={W - 840} y={190} width={730} height={134} fill={DAY.paper} opacity={0.94} />
        <Tag x={W - 130} y={240} t="draw: under 0.1 TW" size={40} anchor="end" c={DAY.coolD} />
        <Tag x={W - 130} y={274} t="about 47 GW in 2024" size={22} anchor="end" c={DAY.mute} mono />
        <g opacity={r2}><Tag x={W - 130} y={306} t="1–2% of the electricity humanity generates" size={24} anchor="end" c={DAY.ink} mono /></g></g>
      {/* China's plants counted */}
      <g opacity={fade(s, C.plants, C.plants + 0.4) * (1 - fade(s, C.pour + 0.3, C.pour + 0.8))}>
        <Tag x={130} y={860} t={`${Math.round(PL.length * Math.min(1, plantsIn / 0.7)).toLocaleString('en-US')} power plants`} size={34} c={DAY.ink} />
      </g>
      {/* the 1 TW disc */}
      {discO > 0 && <g opacity={discO}>
        <circle cx={disc.x} cy={disc.y} r={disc.r} fill={DAY.paper} fillOpacity={0.85 * (1 - to2040)} stroke={DAY.ink2} strokeWidth={1.6} />
        <path d={sector(disc.x, disc.y, disc.r, 0, 1)} fill={DAY.slate} opacity={fill * (1 - to2040)} />
        {sliver > 0 && <path d={sector(disc.x, disc.y, disc.r, 1 - (DC_GW / (CHINA_TW * 1000)) * sliver, 1)} fill={DAY.cool} stroke="#fff" strokeWidth={1.5} opacity={1 - to2040} />}
        <g opacity={fill * (1 - to2040)}>
          <Tag x={disc.x} y={disc.y + 14} t="1 TW" size={56} anchor="middle" c="#FFFFFF" />
          <Tag x={disc.x} y={disc.y + disc.r + 44} t="China's average output" size={28} anchor="middle" c={DAY.ink} />
          <Tag x={disc.x} y={disc.y + disc.r + 76} t="about 10,000 TWh a year" size={22} anchor="middle" c={DAY.mute} mono />
        </g>
        <g opacity={sliver * (1 - to2040)}>
          <line x1={disc.x - 22} y1={disc.y - disc.r - 6} x2={disc.x - 66} y2={disc.y - disc.r - 50} stroke={DAY.coolD} strokeWidth={1.5} />
          <Tag x={disc.x - 72} y={disc.y - disc.r - 56} t="all the world's data centres" size={26} c={DAY.coolD} anchor="end" />
        </g>
      </g>}
      {/* 2040: the units */}
      {units}
      <g opacity={to2040}>
        <Tag x={ux(0) - UR} y={uy(0) - UR - 26} t="1 TW · about China's whole power system today" size={22} c={DAY.mute} mono />
        <Tag x={ux(0) - UR} y={uy(17) + UR + 56} t="end of 2040 · simulation" size={22} c={DAY.ink} mono />
      </g>
      <g opacity={lab17}><Tag x={ux(8) + UR} y={uy(0) - UR - 26} t="about 17 TW" size={44} anchor="end" c={DAY.ink} /></g>
      <g opacity={lab4}>
        <path d={`M${ux(0) - UR},${uy(0) + UR + 12} V${uy(0) + UR + 22} H${ux(3) - UR + (NOW_TW - 3) * 2 * UR} V${uy(0) + UR + 12}`} fill="none" stroke={DAY.ink} strokeWidth={1.5} />
      </g>
      <g opacity={lab4}>
        <Tag x={ux(0) - UR} y={uy(0) + UR + 62} t="now: about 3.5 TW" size={30} c={DAY.ink} />
        <Tag x={ux(4) - UR + 20} y={uy(0) + UR + 62} t="more than four times as much" size={24} c={DAY.mute} mono />
      </g>
      <g opacity={labAI}>
        <Tag x={lastX + UR} y={uy(17) + UR + 56} t="AI: about a quarter" size={34} anchor="end" c={DAY.coolD} />
      </g>
      <g opacity={SOURCE_TYPE.opacity}><Tag x={110} y={SRC_Y} t={src} size={SOURCE_TYPE.fontSize} c={DAY.mute} mono /></g>
    </Svg>
    <DayTitle t={title[0]} sub={title[1]} />
    <SimTag at={C.by} light />
  </AbsoluteFill>;
};
