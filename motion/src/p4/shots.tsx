// The P4 shot list: [start, end) in Part seconds, one element each. Review 6 (Geoff's P4 v05 notes, batch 3; L91 China
// re-take): every cut lands on a recorded word through cue() (vo/P4/words.json), so a re-laid-out lines.json retimes itself.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import lines from '../../../vo/P4/lines.json';
import {PartCard, CARD_END, NEXT_IN} from './PartCard';
import {Power} from './Power';
import {Clip, Label, Placeholder, Push, SimTag, Source, Still25, cue, cueEnd} from './kit';
import {Forecast, Route, Supergrid} from './Grid';
import {Reversible} from './Compute';
import {Chip, CUE as CHIP, Times} from './Chip';
import {SunPeople} from './SunPeople';
import {GasCampus} from './Exhaust';
import {Placeholder as LibPH} from '../lib/Placeholder';
import {Hot, Steer} from './Fusion';
import {F11_ITER_PIT, F13_NIF} from './supplied';
import {HeatLead} from '../cardout/HeatLead';
import {J5} from '../cardout/variant';   // round 3: the heat-vision dissolve is dropped by default (a plain cut beats a weak effect)
import {useCurrentFrame, interpolate} from 'remotion';
import {FPS, ShotStart} from './kit';
// fades its children out over the 0.4 s before `until` (Part time)
const Fade: React.FC<{until: number; children: React.ReactNode}> = ({until, children}) => {
  const t = React.useContext(ShotStart) + useCurrentFrame() / FPS;
  return <AbsoluteFill style={{opacity: interpolate(t, [until - 0.4, until], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;
};
import {Bet, Capacity, Fits, Gain, Grid80, Price, Race, WhKg} from './Charts';

const last = lines.lines[lines.lines.length - 1];
const at = (line: string, word: string, nth = 1, d = 0) => Math.round((cue(line, word, nth) + d) * 24) / 24;
// Review 5 cut points by word: "enough for electric long-haul trucks" / "and robots that work a full shift"
const R5 = {truck: at('L95', 'enough', 1, -0.08), robot: at('L95', 'and', 5, -0.04)};
export const P4_END = Math.round((last.start + last.dur + 2) * 24) / 24;             // end of L101 + 2 s
export type Shot = {id: string; at: number; end: number; el: () => React.ReactNode};
const PH: React.FC<{t: string; note?: string}> = ({t, note}) => <AbsoluteFill><Placeholder t={t} note={note} /></AbsoluteFill>;
const B = {
  race: at('L91', 'because', 1, -0.12), today: at('L91', 'Today', 1, -0.09), l93: at('L93', 'The', 1, -0.17), stack: at('L93', 'and', 1, -0.14), bet: at('L93', 'The', 4, -0.15),
  l95: at('L95', 'In', 1, -0.14), price: at('L95', 'A', 1, -0.07), fleet: at('L95', 'The', 3, -0.11), sim: at('L95', 'In', 5, -0.09), largest: at('L95', 'Solar', 4, -0.12),
  forty: Math.round(cueEnd('L95', 'forty') * 24) / 24,   // 14 Dec: P4-009 runs to the end of "forty." (the Kling take, 0.69x)
  hour: at('L95', 'Hour', 1, -0.1), cheap: at('L95', 'Cheap', 1, -0.06), by: at('L95', 'By', 3, -0.02), l97: at('L97', 'The', 1, -0.19), iea: at('L97', 'estimates', 1, -0.2),
  single: at('L97', 'A', 1, -0.1), from: at('L97', 'From', 1, -0.12), are: at('L97', 'are', 1, -0.04), robots: at('L97', 'Robots', 1, -0.2), hv: at('L97', 'high-voltage', 1, -0.1),
  l99: at('L99', 'By', 1, -0.19), further: at('L99', 'Further', 1, -0.04), fusion: at('L101', 'Fusion', 1, -0.08), sea: at('L101', 'seawater', 1, -0.1), li: at('L101', 'and', 1, -0.05),
  hard: at('L101', 'The', 2, -0.12), ai: at('L101', 'AI', 1, -0.14), in: at('L101', 'In', 3, -0.12), plants: at('L101', 'By', 1, -0.04),
};
export const SHOTS: Shot[] = [
  // L89 "Part Four. The Engine."
  {id: '001', at: 0, end: CARD_END, el: () => <PartCard />},          // exit: cool-down + micro-descent (cardout/CardExit), on top of 002
  // L91 "Through the 2030s, the limit on AI is electricity,"
  {id: '002', at: NEXT_IN, end: B.race, el: () => <Clip src="p4/lines_plants.mp4" push={0.05} />},   // G1 exception: under the card exit (cardout/CardExit), kept as approved
  // "because chips can be built faster than the power plants to run them." (Review 6: a second shot under the limit)
  {id: '002b', at: B.race, end: B.today, el: () => <Race />},
  // "Today the world's data centres ... About a quarter of it goes to AI." (the world, China's plants, the terawatt discs)
  {id: '003', at: B.today, end: B.l93, el: () => <Power />},
  // L93 "The early build-out is dirty. The fastest way to power a data centre today is to burn natural gas in turbines beside it,"
  // (Geoff, r7: the Seedream gas campus back, with the turbines' heat shimmer and faint exhaust haze in code: Exhaust.tsx)
  {id: '004', at: B.l93, end: B.stack, el: () => <><GasCampus />
    <Label at={cue('L93', 'data')} t="natural gas turbines beside a data centre" sub="as at xAI's Colossus (Memphis) and the Stargate campus (Abilene, Texas)" until={B.stack - 0.1} /></>},
  // "and much of the American build-out is doing exactly that." 14 Dec: Geoff's supplied clip F31 (PBS Terra; credit in the description
  // only), the thermal-camera aerial of a data centre's gas power plant, its exhaust stack glowing hot (3.5 s of the 4.67 s thermal part;
  // the daylight stack after the source's cut is not needed). Conformed 23.976 -> 24 fps (tools/edit/supplied_14dec_media.py).
  {id: '004b', at: B.stack, end: B.bet, el: () => <Clip src="p4/sup_stack_thermal.mp4" from={0.2} push={0} origin="52% 50%" />},
  // "The bet is ... the carbon from the takeoff stays in the air for centuries." (one CO2 stock, two futures)
  {id: '005', at: B.bet, end: B.l95, el: () => <Bet />},
  // L95 "In this version the clean build-out comes fast, and solar leads it." (Review 6: a real modern panel, not silhouettes)
  {id: '006', at: B.l95, end: B.price, el: () => <Clip src="p4/r6_solar_s24.mp4" push={0} />},
  // "A solar panel is a factory product ... the cheapest electricity there has ever been." (panel price, then electricity price)
  {id: '007', at: B.price, end: B.fleet, el: () => <Price />},
  // "The world's solar fleet passed three terawatts ... under a tenth of the world's electricity in 2025."
  {id: '008', at: B.fleet, end: B.sim, el: () => <Capacity />},
  // "In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by 2040."
  // 14 Dec: the Kling 4 image-to-video first take from Geoff's Midjourney still (gen/P4/robots_kling4; Geoff may approve a second take):
  // frames 0-124 only (after ~5.2 s the base and cab morph), slowed 0.69x with motion-compensated interpolation to fill the shot, which now
  // runs to the end of "forty." (the cut to P4-010 moved 0.67 s earlier, into the pause before "Solar"; tools/edit/supplied_14dec_media.py)
  {id: '009', at: B.sim, end: B.forty, el: () => <><Clip src="p4/robots_kling4.mp4" push={0} />
    <Label at={cue('L95', 'robots', 1)} t="robots install solar" sub="the amount built each year: more than tenfold by 2040" until={B.forty - 0.06} /><SimTag at={cue('L95', 'robots', 1)} busy /></>},
  // "Solar becomes the world's largest source of electricity, supplying nearly half of it."
  // (14 Dec: opens at the end of "forty." with the same Pixabay field re-trimmed 0.7 s earlier, solar_field_r7.mp4)
  {id: '010', at: B.forty, end: B.hour, el: () => <><Clip src="p4/solar_field_r7.mp4" push={0} />
    <Label at={cue('L95', 'becomes')} t="solar: the largest source of electricity" sub="nearly half, by 2040" until={B.hour - 0.04} /><SimTag at={cue('L95', 'becomes')} busy /></>},
  // "Hour by hour, AI forecasts weather and demand, and it balances that much sunshine against millions of loads every second."
  {id: '011', at: B.hour, end: B.cheap, el: () => <Forecast />},
  // "Cheap sodium batteries, built from one of the most abundant elements on Earth, carry the power through the night." (kept Seedream)
  {id: '012', at: B.cheap, end: B.by, el: () => <><Still25 img="p4/bess.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}
    <Label at={cue('L95', 'sodium')} t="sodium-ion batteries" sub="sodium: about 2.4% of Earth's crust, extracted from salt" until={B.by - 0.02} /></>},
  // "By the mid-2030s the best batteries hold twice as much energy per kilogram as today's," (the cell and the shift clock)
  {id: '013', at: B.by, end: R5.truck, el: () => <WhKg />},
  // "enough for electric long-haul trucks": a real electric heavy truck on a motorway
  {id: '013t', at: R5.truck, end: R5.robot, el: () => <><Push img="p4/r5_truck.jpg" k0={1.03} k1={1.09} x0={10} x1={-30} />
    <Label at={R5.truck + 0.1} t="electric long-haul trucks" sub="today: a Volvo FH Electric on the A16, Rotterdam" until={R5.robot} /></>},
  // "and robots that work a full shift" (Geoff, r7: Robonaut out; slot for real humanoid footage at work)
  // 14 Dec: Geoff's F38, a humanoid carrying a tote in a logistics warehouse (tools/edit/supplied_14dec_b_media.py; title card and
  // corner logo left out; credit in the description only)
  {id: '013r', at: R5.robot, end: B.l97, el: () => <><Clip src="p4/digit_shift.mp4" push={0} />
    <Label at={R5.robot + 0.1} t="and robots that work a full shift" until={B.l97 - 0.03} /></>},
  // L97 "The grid costs almost as much as the panels ... rarely where people live." (held into the IEA sentence: Geoff, longer on people)
  {id: '014', at: B.l97, end: B.iea, el: () => <SunPeople />},
  // "The International Energy Agency estimates ... as much as the entire grid that exists now." (to scale: the Earth to the Sun)
  {id: '015', at: B.iea, end: B.single, el: () => <Grid80 />},
  // "A single new line can take a decade to approve. Superintelligence goes after the slow parts ... take years."
  {id: '016', at: B.single, end: B.from, el: () => <Route />},
  // "From around 2030, the giant custom-built transformers that take years to arrive"
  {id: '017', at: B.from, end: B.are, el: () => <><PH t="a giant custom-built power transformer on a heavy-haul trailer, driving forward on a highway" note="Midjourney V9 still (Geoff), then 2.5D" />
    <Label at={cue('L97', 'giant')} t="large power transformers: years to deliver" sub="each one custom-built" until={B.are - 0.05} /></>},
  // "are replaced by solid-state versions, built from power electronics on ordinary assembly lines."
  {id: '018', at: B.are, end: B.robots, el: () => <><PH t="solid-state transformers: power-electronics modules moving along an ordinary assembly line" note="Midjourney V9 still (Geoff) or real factory footage" />
    <Label at={cue('L97', 'solid-state')} t="solid-state transformers" sub="power electronics, made on ordinary assembly lines · from around 2030" until={B.robots - 0.08} /><SimTag at={cue('L97', 'replaced')} busy /></>},
  // "Robots string the lines,"
  {id: '019', at: B.robots, end: B.hv, el: () => <><PH t="robots stringing high-voltage lines: a heavy-lift helicopter (Sikorsky S-64 Skycrane class) or a crane pulling conductor between towers" note="Midjourney V9 still (Geoff); no drones (G3)" />
    <Label at={cue('L97', 'Robots')} t="robots string the lines" until={B.hv - 0.06} /><SimTag at={cue('L97', 'Robots')} busy /></>},
  // "and high-voltage cables over land and under the sea join national grids into continental supergrids."
  {id: '020', at: B.hv, end: B.l99, el: () => <Supergrid />},
  // L99 "By the end of 2040 there's roughly four and a half thousand times as much computing power in the world as there is today."
  {id: '021', at: B.l99, end: CHIP.ai - 0.17, el: () => <Times />},
  // "AI helps lay out chips ... By the early 2030s some processors do their arithmetic optically." (cues by word in Chip.tsx CUE)
  {id: '022', at: CHIP.ai - 0.17, end: CHIP.better - 0.37, el: () => <Chip />},
  // "Better design and photonics are how that much computing fits into AI's share of the world's power." (the disc budget)
  {id: '024', at: CHIP.better - 0.37, end: B.further, el: () => <Fits />},
  // "Further out, after 2040, is the reversible computer ... throw away as heat."
  {id: '025', at: B.further, end: B.fusion, el: () => <Reversible />},
  // L101 "Fusion is the longer-term prize." (Review 6: open on large fusion infrastructure: the National Ignition Facility's target bay)
  {id: '026a', at: B.fusion, end: B.sea, el: () => <><Clip src={F13_NIF.src} from={F13_NIF.from} rate={F13_NIF.rate} push={0} />
    <Label at={B.fusion + 0.2} t="fusion experiments today" sub="the National Ignition Facility, Livermore, California" until={B.sea - 0.05} /></>},
  // "Its fuel comes from seawater"
  {id: '026', at: B.sea, end: B.li, el: () => <Clip src="p4/sea.mp4" push={0} />},
  // "and lithium, and it produces no carbon and very little long-lived waste." (Review 6: lithium metal, not the drying ponds)
  {id: '027', at: B.li, end: B.hard, el: () => <><Push img="p4/r6_lithium.jpg" k0={1.04} k1={1.12} origin="55% 55%" />
    <Label at={B.li + 0.2} t="lithium" sub="a soft metal, kept under oil: it reacts with air and water" until={B.hard - 0.05} deep /></>},
  // "The hard parts are holding a plasma many times hotter than the Sun's core and building walls that survive it." (F12 plasma)
  {id: '028', at: B.hard, end: B.ai, el: () => <Hot />},
  // "AI already steers plasma in experimental reactors, and ... designs the magnets, the materials and the control systems."
  {id: '029', at: B.ai, end: B.in, el: () => <Steer />},
  // "In the early 2030s an experimental reactor releases more than ten times the power ... settles the physics." (the Lawson onion)
  {id: '030', at: B.in, end: B.plants, el: () => <Gain />},
  // "By 2040 the first fusion power plants are under construction, and in the 2040s they start feeding the grid." (+2 s tail; ITER)
  // Match cut into Part Five (12 Dec, docs/match_cuts_20261212.md; was a hard cut to the card): in the 2 s after the last word the
  // pit goes over to the cards' heat vision and dissolves into the Part Five card's frame 0 (cardout/HeatLead). The label leaves first.
  // The time-lapse plays at 0.75 so its scene jump (source frame 151, 6.3 s) never shows (at 1.0 it fell ~2 s before the cut).
  {id: '031', at: B.plants, end: P4_END, el: () => <>
    {J5 === 'heat'
      ? <HeatLead part={5}><Clip src={F11_ITER_PIT.src} from={F11_ITER_PIT.from} rate={0.75} push={0.1} origin="40% 50%" /></HeatLead>
      : <Clip src={F11_ITER_PIT.src} from={F11_ITER_PIT.from} rate={0.75} push={0} origin="40% 50%" />}
    <Label at={B.plants + 0.3} t="first fusion power plants under construction by 2040" sub="feeding the grid in the 2040s" until={P4_END - (J5 === 'heat' ? 2.0 : 0.4)} deep />
    <Fade until={J5 === 'heat' ? P4_END - 2.0 : 1e9}><SimTag at={B.plants + 0.3} busy /><Source t={F11_ITER_PIT.caption} plate /></Fade></>},
];
