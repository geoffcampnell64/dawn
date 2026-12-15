// P5 real pictures: footage (trimmed and graded in one ffmpeg pass by tools/edit/p5_media.py into public/p5) and real
// photos given 2.5D parallax (depth maps in public/p5). Sources and licences: docs/sources_P5.md and assets/broll/CREDITS.txt.
// Rhymes (Geoff, 10 Dec: rebuild on the new shots): the port answers the cold open's port control room (ship-to-shore cranes,
// now in daylight, from outside). The housing shot is a different estate and shoot from Section C's C10 (no clip or shoot
// is used twice, audit S1, 11 Dec).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SimTag} from '../lib/SimTag';
import {Caption, Clip, Floor, Still25, cue, fade, useT} from './kit';
import {F16_RAIL, F17_HULL, F18_TANKS} from './supplied';

type P = {at: number};
const F: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#000'}}>{children}</AbsoluteFill>;



// L107 "while people set the goals and check the work"
// 14 Dec labels audit: the label (it repeated the narration) is removed; the NASA credit goes on screen
export const Technicians: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/technicians.jpg" push={0.07} drift={[0.02, 0.004]} /><Floor />
    <Caption t="Technicians at a ring-welding fixture, NASA Michoud Assembly Facility, Aug 2026 (NASA)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate />
    </F>; };

// L107 "housing and infrastructure cost thirty to fifty percent less … renting and owning": (batch 3, Geoff: a building going up must
// be a high-rise) a residential tower going up under its tower crane, Ostend seafront (Pixabay 206315, fokus_media; tools/edit/p5_r6_media.py).
// Was Pixabay 4150 (mid-rise blocks). P5-008 (code) and P5-010 (people) sit either side: no two building shots in a row.
export const Site: React.FC<P> = ({at}) => { const s = useT(at), t30 = cue('L107', 'thirty', 3);
  return <F><Clip src="p5/housing_r6.mp4" push={0} origin="50% 40%" /><Floor />
    {/* 14 Dec labels audit: "30 to 50 % cheaper" / "renting or owning" removed (the narration says them); the scenario's source stays */}
    <SimTag at={Math.max(0, t30 - at)} />
    <Caption t="30-50 %: this film's scenario (McKinsey 2019 puts modular savings at up to 20 % today)" o={fade(s, at + 0.4, at + 1)} since={s - at - 0.4} plate /></F>; };

// 14 Dec labels audit (docs/decisions_20261214_notes.md D14): every label below that repeated the narration or named what the
// picture shows is removed, and with it the Floor shade that only existed for it. Credits and sources stay; where a removed label
// carried the only "in this version" marker, a SIMULATION tag takes its place; NASA footage gets its credit on screen.

// L109 "the office work that pays for mortgages"
// 14 Dec notes (office swap): Geoff's F35 moved to the cold open; this shot takes the old cold-open office clip (Pixabay 27091,
// chuduyen215; public/p5/office_27091.mp4, P5 grade, tools/edit/notes1214_p4p6_media.py). The shot ends on "while" (P5-011b takes over)
export const Office: React.FC<P> = () => <F><Clip src="p5/office_27091.mp4" push={0} /></F>;

// L109 "...while robots are still too few to change most physical jobs" (14 Dec, Geoff's F36): one robot unloading a shipping
// container onto a conveyor, the kind of physical job robots are only starting to take. No push (the clip has its own move).
export const Unload: React.FC<P> = () => <F><Clip src="p5/unload.mp4" push={0} /></F>;

// L109 "Millions of people end up competing for the work that's left"
export const JobFair: React.FC<P> = () => <F><Still25 img="p5/jobfair.jpg" push={0.06} drift={[0.025, 0.004]} /></F>;
// fallback while no job-fair photo can be fetched: the crowd of commuters is not used; the courier runs longer instead
export const Courier: React.FC<P> = () => <F><Clip src="p5/courier2.mp4" push={0} /></F>;

// L111 "Heavy industry makes the basic materials of the modern world"
export const SteelMill: React.FC<P> = () => <F><Clip src="p5/steelmill.mp4" push={0} origin="55% 50%" /></F>;
// L111 "burning coal to strip the oxygen out of iron ore"
// 11 Dec (2): opens on "Steel alone produces seven to nine percent" (the Steel bar is folded into the P5-017 plant map)
export const Furnace: React.FC<P> = () => <F><Still25 img="p5/furnace.jpg" push={0.09} drift={[0.025, 0.006]} /></F>;
// L111 "alongside cement made without fossil-fired kilns" (in this version: the SIMULATION tag replaces the label's marker)
export const Cement: React.FC<P> = () => <F><Still25 img="p5/cement.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}
  <SimTag at={0.2} busy /></F>;

// L113 "About two billion people lack safe drinking water"
export const Water: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/water_s24.mp4" push={0} /><Floor />
    <Caption t="2.1 billion: WHO/UNICEF Joint Monitoring Programme, 2025" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate /></F>; };

// L113 Spain at sixty cents, then the coastlines (NASA: astronaut photo, then Landsat 2023)
export const AlmeriaIss: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/almeria_iss.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}<Floor />
    <Caption t="Almería from the International Space Station, Feb 2004 (NASA ISS008-E-14686) · 60 ¢: about €0.45-0.53/m³ (University of Almería; Carboneras plant)" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate /></F>; };
export const Almeria: React.FC<P> = ({at}) => { const s = useT(at), tL = cue('L113', 'lined');
  return <F><Still25 img="p5/almeria_eo.jpg" push={0.1} drift={[0.01, 0.006]} /><Floor />
    <Caption t="Almería, Landsat 9, 24 May 2022 (NASA Earth Observatory)" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate />
    <SimTag at={Math.max(0, tL - at - 0.2)} busy /></F>; };

// P5-021c (15 Dec, Geoff's Midjourney V9 still, batch 4 §6): the FUTURE coastline lined with greenhouses (satellite view), from
// "coastlines" to the end of L113. A slow linear push; a soft shadow top-left for the Part's caption area (the still's top-left is
// mountains); SIMULATION on "lined" (the claim is the scenario's).
export const AlmeriaFuture: React.FC<P> = ({at}) => { const s = useT(at), tL = cue('L113', 'lined');
  const f = useCurrentFrame(), {durationInFrames: n} = useVideoConfig(), k = 1 + 0.035 * f / Math.max(1, n - 1);
  return <F><AbsoluteFill style={{overflow: 'hidden'}}><Img src={staticFile('p5/mj_greenhouse_coast.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k})`, transformOrigin: '55% 60%'}} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 900px 420px at 0% 0%, rgba(0,0,0,0.5), rgba(0,0,0,0) 70%)'}} />
    <Caption t="A depiction of this film's future: a desert coast lined with greenhouses (generated still)" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate />
    <SimTag at={Math.max(0, tL - at - 0.2)} busy /></F>; };

// L115 (both "in this version": the SIMULATION tag replaces the labels' markers)
export const Rail: React.FC<P> = () => <F><Clip src={F16_RAIL.src} from={F16_RAIL.from} rate={F16_RAIL.rate} push={0} origin="55% 35%" />
  <SimTag at={0.3} busy /></F>;
export const Shipyard: React.FC<P> = ({at}) => { const tN = cue('L115', 'nuclear');
  return <F><Clip src={F17_HULL.src} from={F17_HULL.from} rate={F17_HULL.rate} push={0} origin="55% 55%" />
    <SimTag at={Math.max(0, tN - at - 0.2)} busy /></F>; };

// L117
export const Lab: React.FC<P> = () => <F><Clip src="p5/lab.mp4" push={0} /></F>;
export const Tanks: React.FC<P> = () => <F><Clip src={F18_TANKS.src} from={F18_TANKS.from} rate={F18_TANKS.rate} push={0} origin="45% 40%" /></F>;
export const Petri: React.FC<P> = () => <F><Clip src="p5/petri.mp4" push={0} /></F>;
// L117 "...reaches the price of farmed meat in the late 2030s" (14 Dec, Geoff's F37): cultured meat, raw, in a pan. The brand mark
// in the source's corner is cropped out (supplied_14dec_b_media.py); credit in the description only. "in this version" -> SIMULATION.
export const MeatPan: React.FC<P> = ({at}) => { const tP = cue('L117', 'price');
  return <F><Clip src="p5/meat_pan.mp4" push={0} /><SimTag at={Math.max(0, tP - at - 0.3)} busy /></F>; };
// L117 "...the end of factory farming, which confines tens of billions of animals" (12 Dec): Geoff's supplied clip F30, a slow
// aerial over a cattle feedlot, Wakanui, New Zealand (tools/edit/p5_r6_media.py; credit in the description only). Hands over to the
// Animals chart (P5-025b) between "animals" and "every year".
export const Feedlot: React.FC<P> = () => <F><Clip src="p5/feedlot.mp4" push={0} origin="50% 60%" /></F>;
// L117 "Crops bred for heat and drought, | and irrigation that waters each plant individually, cut agriculture's water use by about
// thirty percent." 14 Dec notes (item 7): the hand-planting still is replaced by two real shots, cut on the "and" before
// "irrigation": red sorghum (a crop bred for heat and drought) in hard sun (Pixabay 263587, TimePROTV), then drip irrigation at
// plant level (see DRIP_IMG; credits in docs/description_credits.md). The 30 % is this film's scenario: SIMULATION tag on "cut".
export const DRIP_IMG = 'p5/drip_commons.jpg';   // Chinakohl Bestand mit Tropfbewaesserung, Josef Schlaghecken, CC BY-SA 4.0 (Commons); depth: Depth Anything V2 small
export const DRIP_CUT = Math.round((cue('L117', 'and', 5) - 0.06) * 24) / 24;       // "heat and(4) drought, and(5) irrigation"
export const Drip: React.FC<P> = ({at}) => { const tCut = cue('L117', 'cut', 1);
  return <F><Still25 img={DRIP_IMG} push={0.05} drift={[0.012, 0.002]} /><SimTag at={Math.max(0, tCut - at - 0.1)} busy /></F>; };
export const Crops: React.FC<P> = () => <F><Clip src="p5/crops_heat.mp4" push={0} /></F>;

// L119 (NASA footage: the credit on screen, in the film's credit style)
export const Launch: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/launch_s24.mp4" push={0} /><Floor />
    <Caption t="Artemis II launch, Kennedy Space Center, 1 April 2026 (NASA)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate /></F>; };
export const Orion: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/orion.mp4" push={0} origin="65% 50%" /><Floor />
    <Caption t="Orion and the Moon, Artemis II flight day 6, April 2026 (NASA)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate tr top={64} />{/* top-right: the spacecraft fills the left */}</F>; };
export const Rassor: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/rassor.mp4" push={0} /><Floor />
    <Caption t="RASSOR regolith excavator in a test bin, Kennedy Space Center (NASA)" o={fade(s, at + 0.2, at + 0.7)} since={s - at - 0.2} plate /></F>; };
