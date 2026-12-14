// P5 real pictures: footage (trimmed and graded in one ffmpeg pass by tools/edit/p5_media.py into public/p5) and real
// photos given 2.5D parallax (depth maps in public/p5). Sources and licences: docs/sources_P5.md and assets/broll/CREDITS.txt.
// Rhymes (Geoff, 10 Dec: rebuild on the new shots): the port answers the cold open's port control room (ship-to-shore cranes,
// now in daylight, from outside). The housing shot is a different estate and shoot from Section C's C10 (no clip or shoot
// is used twice, audit S1, 11 Dec).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Caption, Clip, Floor, Label, Still25, cue, fade, useT} from './kit';
import {F16_RAIL, F17_HULL, F18_TANKS} from './supplied';

type P = {at: number};
const F: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#000'}}>{children}</AbsoluteFill>;



// L107 "while people set the goals and check the work"
export const Technicians: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/technicians.jpg" push={0.07} drift={[0.02, 0.004]} /><Floor />
    <Label t="people set the goals and check the work" o={fade(s, at + 0.2, at + 0.6)} />
    </F>; };

// L107 "housing and infrastructure cost thirty to fifty percent less … renting and owning": (batch 3, Geoff: a building going up must
// be a high-rise) a residential tower going up under its tower crane, Ostend seafront (Pixabay 206315, fokus_media; tools/edit/p5_r6_media.py).
// Was Pixabay 4150 (mid-rise blocks). P5-008 (code) and P5-010 (people) sit either side: no two building shots in a row.
export const Site: React.FC<P> = ({at}) => { const s = useT(at), t30 = cue('L107', 'thirty', 3), tRent = cue('L107', 'renting');
  return <F><Clip src="p5/housing_r6.mp4" push={0} origin="50% 40%" /><Floor />
    <Label t="30 to 50 % cheaper to build" sub="mid-2030s, in this version" o={fade(s, t30, t30 + 0.5) * (1 - fade(s, tRent - 0.8, tRent - 0.3))} />
    <Label t="renting or owning" o={fade(s, tRent - 0.3, tRent + 0.2)} />
    <Caption t="30-50 %: this film's scenario (McKinsey 2019 puts modular savings at up to 20 % today)" o={fade(s, at + 0.4, at + 1)} since={s - at - 0.4} plate /></F>; };

// L109 "the office work that pays for mortgages"
// 14 Dec: Geoff's own office clip (F35, tools/edit/supplied_14dec_b_media.py); the shot now ends on "while" (P5-011b takes over)
export const Office: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/office_r7.mp4" push={0} /><Floor />
    <Label t="office work" o={fade(s, at + 0.6, at + 1.1)} />
    </F>; };

// L109 "...while robots are still too few to change most physical jobs" (14 Dec, Geoff's F36): one robot unloading a shipping
// container onto a conveyor, the kind of physical job robots are only starting to take. No push (the clip has its own move).
export const Unload: React.FC<P> = ({at}) => { const s = useT(at), tF = cue('L109', 'few');
  return <F><Clip src="p5/unload.mp4" push={0} /><Floor />
    <Label t="robots are still few" sub="a robot unloading a shipping container, today" o={fade(s, tF - 0.3, tF + 0.2)} />
    </F>; };

// L109 "Millions of people end up competing for the work that's left"
export const JobFair: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/jobfair.jpg" push={0.06} drift={[0.025, 0.004]} /><Floor />
    </F>; };
// fallback while no job-fair photo can be fetched: the crowd of commuters is not used; the courier runs longer instead
export const Courier: React.FC<P> = ({at}) => { const s = useT(at), tW = cue('L109', 'wages');
  return <F><Clip src="p5/courier2.mp4" push={0} /><Floor />
    <Label t="wages under pressure" o={fade(s, tW, tW + 0.4)} />
    </F>; };

// L111 "Heavy industry makes the basic materials of the modern world"
export const SteelMill: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/steelmill.mp4" push={0} origin="55% 50%" /><Floor />
    <Label t="heavy industry" o={fade(s, at + 0.5, at + 1.0)} />
    </F>; };
// L111 "burning coal to strip the oxygen out of iron ore"
// 11 Dec (2): opens on "Steel alone produces seven to nine percent" (the Steel bar is folded into the P5-017 plant map)
export const Furnace: React.FC<P> = ({at}) => { const s = useT(at), t7 = cue('L111', 'seven'), tB = cue('L111', 'because');
  return <F><Still25 img="p5/furnace.jpg" push={0.09} drift={[0.025, 0.006]} /><Floor />
    <Label t="steel: 7 to 9 % of the world's CO₂" o={fade(s, t7 - 0.2, t7 + 0.3) * (1 - fade(s, tB - 0.4, tB - 0.1))} />
    <Label t="coal strips the oxygen from iron ore" o={fade(s, tB - 0.1, tB + 0.4)} />
    </F>; };
// L111 "alongside cement made without fossil-fired kilns"
export const Cement: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/cement.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}<Floor />
    <Label t="cement without fossil-fired kilns" sub="in this version" o={fade(s, at + 0.2, at + 0.6)} />
    </F>; };

// L113 "About two billion people lack safe drinking water"
export const Water: React.FC<P> = ({at}) => { const s = useT(at), tB = cue('L113', 'billion');
  return <F><Clip src="p5/water_s24.mp4" push={0} /><Floor />
    <Label t="about 2 billion people" sub="without safely managed drinking water" o={fade(s, tB, tB + 0.5)} />
    <Caption t="2.1 billion: WHO/UNICEF Joint Monitoring Programme, 2025" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate /></F>; };

// L113 Spain at sixty cents, then the coastlines (NASA: astronaut photo, then Landsat 2023)
export const AlmeriaIss: React.FC<P> = ({at}) => { const s = useT(at), t60 = cue('L113', 'sixty');
  return <F><Still25 img="p5/almeria_iss.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}<Floor />
    <Label t="southern Spain" o={fade(s, at + 0.4, at + 0.9) * (1 - fade(s, t60 - 0.6, t60 - 0.2))} />
    <Label t="about 60 ¢ a cubic metre" sub="desalinated water for farms, Almería" o={fade(s, t60 - 0.2, t60 + 0.3)} />
    <Caption t="60 ¢: about €0.45-0.53/m³ (University of Almería; Carboneras plant)" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} plate /></F>; };
export const Almeria: React.FC<P> = ({at}) => { const s = useT(at), tL = cue('L113', 'lined');
  return <F><Still25 img="p5/almeria_eo.jpg" push={0.1} drift={[0.01, 0.006]} /><Floor />
    <Label t="North Africa to the Gulf" sub="bare sand today, in this version lined with greenhouses" o={fade(s, tL - 0.2, tL + 0.4)} />
    </F>; };

// L115
export const Rail: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src={F16_RAIL.src} from={F16_RAIL.from} rate={F16_RAIL.rate} push={0} origin="55% 35%" /><Floor />
    <Label t="high-speed rail" sub="thousands of kilometres a year, laid by robots (in this version)" o={fade(s, at + 0.3, at + 0.8)} />
    </F>; };
export const Shipyard: React.FC<P> = ({at}) => { const s = useT(at), tN = cue('L115', 'nuclear');
  return <F><Clip src={F17_HULL.src} from={F17_HULL.from} rate={F17_HULL.rate} push={0} origin="55% 55%" /><Floor />
    <Label t="robotic shipyards" o={fade(s, at + 0.2, at + 0.6) * (1 - fade(s, tN - 0.6, tN - 0.2))} />
    <Label t="cargo ships on small reactors" sub="in this version" o={fade(s, tN - 0.2, tN + 0.3)} />
    </F>; };


// L117
// QA 12 Dec: the label lands on "Precision" (it came 1.5 s late, on "microbes"); a deeper top shade so it reads on the white wall
export const Lab: React.FC<P> = ({at}) => { const s = useT(at), tP = cue('L117', 'precision');
  return <F><Clip src="p5/lab.mp4" push={0} /><Floor />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.25) 16%, rgba(0,0,0,0) 26%)', opacity: fade(s, tP - 0.4, tP + 0.1)}} />
    <Label t="precision fermentation" sub="microbes make specific proteins and fats" o={fade(s, tP - 0.4, tP + 0.1)} />
    </F>; };
export const Tanks: React.FC<P> = ({at}) => { const s = useT(at), tD = cue('L117', 'dairy');
  return <F><Clip src={F18_TANKS.src} from={F18_TANKS.from} rate={F18_TANKS.rate} push={0} origin="45% 40%" /><Floor />
    <Label t="tanks like the ones that brew beer" o={fade(s, at + 0.2, at + 0.6) * (1 - fade(s, tD - 0.5, tD - 0.1))} />
    <Label t="dairy proteins, egg whites, fats" sub="no animal involved" o={fade(s, tD - 0.1, tD + 0.3)} />
    </F>; };
export const Petri: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/petri.mp4" push={0} /><Floor />
    <Label t="meat grown from animal cells" o={fade(s, at + 0.2, at + 0.6)} />
    </F>; };
// L117 "...reaches the price of farmed meat in the late 2030s" (14 Dec, Geoff's F37): cultured meat, raw, in a pan. The brand mark
// in the source's corner is cropped out (supplied_14dec_b_media.py); credit in the description only.
export const MeatPan: React.FC<P> = ({at}) => { const s = useT(at), tP = cue('L117', 'price');
  return <F><Clip src="p5/meat_pan.mp4" push={0} /><Floor />
    <Label t="the price of farmed meat" sub="late 2030s, in this version" o={fade(s, tP - 0.3, tP + 0.2)} />
    </F>; };
// L117 "...the end of factory farming, which confines tens of billions of animals" (12 Dec): Geoff's supplied clip F30, a slow
// aerial over a cattle feedlot, Wakanui, New Zealand (tools/edit/p5_r6_media.py; credit in the description only). Hands over to the
// Animals chart (P5-025b) between "animals" and "every year".
export const Feedlot: React.FC<P> = ({at}) => { const s = useT(at), tF = cue('L117', 'factory');
  return <F><Clip src="p5/feedlot.mp4" push={0} origin="50% 60%" /><Floor />
    {/* a deeper top shade (as Lab): the label sits on a pale sky */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.25) 16%, rgba(0,0,0,0) 26%)', opacity: fade(s, tF - 0.2, tF + 0.3)}} />
    <Label t="factory farming" sub="a cattle feedlot, Wakanui, New Zealand" o={fade(s, tF - 0.2, tF + 0.3)} />
    </F>; };
// 12 Dec pacing: "water for each plant" came in 1.6 s into the shot, 0.57 s before "irrigation (that waters each plant)"; the
// sentence pause before "Crops" now opens the shot earlier, so the label keys to the word instead of the shot start.
export const Drip: React.FC<P> = ({at}) => { const s = useT(at), t30 = cue('L117', 'thirty'), tIrr = cue('L117', 'irrigation') - 0.57;
  return <F><Still25 img="p5/drip.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}<Floor />
    <Label t="water for each plant" o={fade(s, tIrr, tIrr + 0.5) * (1 - fade(s, t30 - 0.6, t30 - 0.2))} />
    <Label t="about 30 % less water" sub="agriculture, in this version" o={fade(s, t30 - 0.2, t30 + 0.3)} />
    </F>; };

// L119
export const Launch: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/launch_s24.mp4" push={0} /><Floor />
    <Label t="Artemis II · April 2026" o={fade(s, at + 0.3, at + 0.8)} />
    </F>; };
export const Orion: React.FC<P> = ({at}) => { const s = useT(at), t72 = cue('L119', 'nineteen');
  return <F><Clip src="p5/orion.mp4" push={0} origin="65% 50%" /><Floor />
    <Label t="four astronauts around the Moon" o={fade(s, at + 0.2, at + 0.7) * (1 - fade(s, t72 - 0.5, t72 - 0.1))} />
    <Label t="the first crewed flight there since 1972" o={fade(s, t72 - 0.1, t72 + 0.3)} />
    </F>; };
export const Rassor: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/rassor.mp4" push={0} /><Floor />
    <Label t="oxygen and iron from lunar soil" o={fade(s, at + 0.2, at + 0.6)} />
    </F>; };
