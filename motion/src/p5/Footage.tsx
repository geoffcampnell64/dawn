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

// L105 "people still do most of the world's physical work"
export const Workers: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/workers.mp4" push={0.04} origin="50% 60%" /><Floor />
    <Caption t="A crew pours a concrete floor slab, Colombia (Pixabay)" o={fade(s, at + 0.4, at + 1)} /></F>; };

// L105 "special economic zones, usually at deepwater ports" (rhyme A: the cold open's port cranes, now seen from outside, in sun)
export const Port: React.FC<P> = ({at}) => { const s = useT(at), tZ = cue('L105', 'special'), tW = cue('L105', 'weeks'), tP = cue('L105', 'power');
  return <F><Clip src="p5/port.mp4" push={0.05} origin="45% 55%" /><Floor />
    <Label t="special economic zones" o={fade(s, tZ, tZ + 0.4) * (1 - fade(s, tW - 0.6, tW - 0.2))} />
    <Label t="approvals in weeks" o={fade(s, tW - 0.2, tW + 0.2) * (1 - fade(s, tP - 0.8, tP - 0.4))} />
    <Label t="its own power" o={fade(s, tP - 0.4, tP)} />
    <Caption t="A deepwater container terminal, aerial (Pixabay)" o={fade(s, at + 0.4, at + 1)} /></F>; };

// L107 "while people set the goals and check the work"
export const Technicians: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/technicians.jpg" push={0.07} drift={[0.02, 0.004]} /><Floor />
    <Label t="people set the goals and check the work" o={fade(s, at + 0.2, at + 0.6)} />
    <Caption t="Technicians at a ring-welding fixture, NASA Michoud Assembly Facility, Aug 2026 (NASA, public domain)" o={fade(s, at + 0.2, at + 0.8)} /></F>; };

// L107 "housing and infrastructure cost thirty to fifty percent less … renting and owning": apartment blocks going up under tower
// cranes, from the ground (Pixabay 4150, MixailMixail; Geoff: high-rise, not one house; replaces the LadislavBur site clip, same shoot as Section C's C10 · audit S1)
export const Site: React.FC<P> = ({at}) => { const s = useT(at), t30 = cue('L107', 'thirty', 3), tRent = cue('L107', 'renting');
  return <F><Clip src="p5/housing.mp4" push={0.03} /><Floor />
    <Label t="30 to 50 % cheaper to build" sub="mid-2030s, in this version" o={fade(s, t30, t30 + 0.5) * (1 - fade(s, tRent - 0.8, tRent - 0.3))} />
    <Label t="renting or owning" o={fade(s, tRent - 0.3, tRent + 0.2)} />
    <Caption t="Apartment blocks going up under tower cranes (Pixabay 4150, MixailMixail) · 30-50 %: this film's scenario (McKinsey 2019 puts modular savings at up to 20 % today)" o={fade(s, at + 0.4, at + 1)} /></F>; };

// L109 "the office work that pays for mortgages"
export const Office: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/office.mp4" push={0.03} /><Floor />
    <Label t="office work" o={fade(s, at + 0.6, at + 1.1)} />
    <Caption t="Downtown office towers at night (Pixabay)" o={fade(s, at + 0.4, at + 1)} /></F>; };

// L109 "Millions of people end up competing for the work that's left"
export const JobFair: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/jobfair.jpg" push={0.06} drift={[0.025, 0.004]} /><Floor />
    <Caption t="More than 1,000 applicants at an NYC Transit job fair, Brooklyn, 2024 (Metropolitan Transportation Authority, CC BY 2.0)" o={fade(s, at + 0.2, at + 0.8)} /></F>; };
// fallback while no job-fair photo can be fetched: the crowd of commuters is not used; the courier runs longer instead
export const Courier: React.FC<P> = ({at}) => { const s = useT(at), tW = cue('L109', 'wages');
  return <F><Clip src="p5/courier.mp4" push={0.03} /><Floor />
    <Label t="wages under pressure" o={fade(s, tW, tW + 0.4)} />
    <Caption t="A food-delivery courier, city street (Pixabay)" o={fade(s, at + 0.2, at + 0.8)} /></F>; };

// L111 "Heavy industry makes the basic materials of the modern world"
export const SteelMill: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/steelmill.mp4" push={0.04} origin="55% 50%" /><Floor />
    <Label t="heavy industry" o={fade(s, at + 0.5, at + 1.0)} />
    <Caption t="An integrated steelworks with blast furnaces (Pixabay)" o={fade(s, at + 0.4, at + 1)} /></F>; };
// L111 "burning coal to strip the oxygen out of iron ore"
export const Furnace: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/furnace.jpg" push={0.07} drift={[0.02, 0.006]} /><Floor />
    <Label t="coal strips the oxygen from iron ore" o={fade(s, at + 0.4, at + 0.9)} />
    <Caption t="Molten iron at a steelworks, a worker at the left (Pixabay, zephylwer0)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };
// L111 "alongside cement made without fossil-fired kilns"
export const Cement: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Still25 img="p5/cement.jpg" push={0.06} drift={[0.025, 0.004]} /><Floor />
    <Label t="cement without fossil-fired kilns" sub="in this version" o={fade(s, at + 0.2, at + 0.6)} />
    <Caption t="A cement works in the Eichsfeld, Thuringia, Germany (Pixabay, HansLinde)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };

// L113 "About two billion people lack safe drinking water"
export const Water: React.FC<P> = ({at}) => { const s = useT(at), tB = cue('L113', 'billion');
  return <F><Clip src="p5/water.mp4" push={0.03} /><Floor />
    <Label t="about 2 billion people" sub="without safely managed drinking water" o={fade(s, tB, tB + 0.5)} />
    <Caption t="Drawing water at a hand pump (Pixabay) · 2.1 billion: WHO/UNICEF Joint Monitoring Programme, 2025" o={fade(s, at + 0.3, at + 0.9)} /></F>; };

// L113 Spain at sixty cents, then the coastlines (NASA: astronaut photo, then Landsat 2023)
export const AlmeriaIss: React.FC<P> = ({at}) => { const s = useT(at), t60 = cue('L113', 'sixty');
  return <F><Still25 img="p5/almeria_iss.jpg" push={0.08} drift={[0.015, 0.004]} /><Floor />
    <Label t="southern Spain" o={fade(s, at + 0.4, at + 0.9) * (1 - fade(s, t60 - 0.6, t60 - 0.2))} />
    <Label t="about 60 ¢ a cubic metre" sub="desalinated water for farms, Almería" o={fade(s, t60 - 0.2, t60 + 0.3)} />
    <Caption t="Greenhouses of Almería from the International Space Station, ISS008 (NASA, public domain) · 60 ¢: about €0.45-0.53/m³ (University of Almería; Carboneras plant)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Almeria: React.FC<P> = ({at}) => { const s = useT(at), tL = cue('L113', 'lined');
  return <F><Still25 img="p5/almeria_eo.jpg" push={0.1} drift={[0.01, 0.006]} /><Floor />
    <Label t="North Africa to the Gulf" sub="bare sand today, in this version lined with greenhouses" o={fade(s, tL - 0.2, tL + 0.4)} />
    <Caption t="Almería's sea of greenhouses: over 40,000 hectares on the Campo de Dalías, Landsat 9, 24 May 2022 (NASA Earth Observatory, Lauren Dauphin; public domain)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };

// L115
export const Rail: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src={F16_RAIL.src} from={F16_RAIL.from} rate={F16_RAIL.rate} push={0.04} origin="55% 35%" /><Floor />
    <Label t="high-speed rail" sub="thousands of kilometres a year, laid by robots (in this version)" o={fade(s, at + 0.3, at + 0.8)} />
    <Caption t={F16_RAIL.caption} o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Shipyard: React.FC<P> = ({at}) => { const s = useT(at), tN = cue('L115', 'nuclear');
  return <F><Clip src={F17_HULL.src} from={F17_HULL.from} rate={F17_HULL.rate} push={0.04} origin="55% 55%" /><Floor />
    <Label t="robotic shipyards" o={fade(s, at + 0.2, at + 0.6) * (1 - fade(s, tN - 0.6, tN - 0.2))} />
    <Label t="cargo ships on small reactors" sub="in this version" o={fade(s, tN - 0.2, tN + 0.3)} />
    <Caption t={F17_HULL.caption} o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Scrap: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/scrap.mp4" push={0.04} /><Floor />
    <Label t="stripped down to their materials, by machines" o={fade(s, at + 0.5, at + 1.0)} />
    <Caption t="A metal recycling yard from above (Pixabay)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };

// L117
export const Lab: React.FC<P> = ({at}) => { const s = useT(at), tM = cue('L117', 'microbes');
  return <F><Clip src="p5/lab.mp4" push={0.04} /><Floor />
    <Label t="precision fermentation" sub="microbes make specific proteins and fats" o={fade(s, tM - 0.4, tM + 0.1)} />
    <Caption t="A microbiology laboratory (Pixabay)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Tanks: React.FC<P> = ({at}) => { const s = useT(at), tD = cue('L117', 'dairy');
  return <F><Clip src={F18_TANKS.src} from={F18_TANKS.from} rate={F18_TANKS.rate} push={0.06} origin="45% 40%" /><Floor />
    <Label t="tanks like the ones that brew beer" o={fade(s, at + 0.2, at + 0.6) * (1 - fade(s, tD - 0.5, tD - 0.1))} />
    <Label t="dairy proteins, egg whites, fats" sub="no animal involved" o={fade(s, tD - 0.1, tD + 0.3)} />
    <Caption t={F18_TANKS.caption} o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Petri: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/petri.mp4" push={0.04} /><Floor />
    <Label t="meat grown from animal cells" sub="at the price of farmed meat, late 2030s (in this version)" o={fade(s, at + 0.2, at + 0.6)} />
    <Caption t="A cell culture under the microscope (Pixabay)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Drip: React.FC<P> = ({at}) => { const s = useT(at), t30 = cue('L117', 'thirty');
  return <F><Still25 img="p5/drip.jpg" push={0.08} drift={[0.02, 0.006]} /><Floor />
    <Label t="water for each plant" o={fade(s, at + 1.6, at + 2.1) * (1 - fade(s, t30 - 0.6, t30 - 0.2))} />
    <Label t="about 30 % less water" sub="agriculture, in this version" o={fade(s, t30 - 0.2, t30 + 0.3)} />
    <Caption t="Planting out beside a drip line (Pixabay, yassineexo)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };

// L119
export const Launch: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/launch.mp4" push={0.02} /><Floor />
    <Label t="Artemis II · April 2026" o={fade(s, at + 0.3, at + 0.8)} />
    <Caption t="Artemis II lifts off, Kennedy Space Center, 1 April 2026, slow motion (NASA, public domain)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Orion: React.FC<P> = ({at}) => { const s = useT(at), t72 = cue('L119', 'nineteen');
  return <F><Clip src="p5/orion.mp4" push={0.03} origin="65% 50%" /><Floor />
    <Label t="four astronauts around the Moon" o={fade(s, at + 0.2, at + 0.7) * (1 - fade(s, t72 - 0.5, t72 - 0.1))} />
    <Label t="the first crewed flight there since 1972" o={fade(s, t72 - 0.1, t72 + 0.3)} />
    <Caption t="The Moon from a camera on Orion's solar array, Artemis II flight day 6, 6 April 2026 (NASA, public domain)" o={fade(s, at + 0.3, at + 0.9)} /></F>; };
export const Rassor: React.FC<P> = ({at}) => { const s = useT(at);
  return <F><Clip src="p5/rassor.mp4" push={0.03} /><Floor />
    <Label t="oxygen and iron from lunar soil" o={fade(s, at + 0.2, at + 0.6)} />
    <Caption t="NASA's RASSOR excavator digs simulated regolith, Kennedy Space Center Swamp Works, 2019 (NASA, public domain)" o={fade(s, at + 0.2, at + 0.8)} /></F>; };
