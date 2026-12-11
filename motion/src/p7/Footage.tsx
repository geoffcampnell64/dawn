// P7 real pictures: footage trimmed and graded in one ffmpeg pass into public/p7 (deep blacks, light grain, 1080p24), and real
// photos given motion (2.5D parallax from a depth map, or a slow camera move with code drawn on top). Generated stills (objects and
// places only, no people) are captioned as illustrations. Sources and licences: docs/sources_P7.md, assets/broll/CREDITS.txt.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeInOut} from '../lib/theme';
import {Placeholder} from '../lib/Placeholder';
import {Caption, Clip, H, Lab, Label, Push, Shade, Still25, W, WHITE, cue, fade, lerp, u01, useT} from './kit';

// ---------- P7-003 "Natural gas power plants built for the race keep running ... the climate share of computing never gets paid for" ----------
export const Gas: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const gas = cue('L135', 'Natural'), climate = cue('L135', 'climate');
  return <AbsoluteFill><Still25 src="p7/gas.jpg" push={0.07} drift={[0.025, 0.004]} aspect={4 / 3} /><Shade />
    <Label t="natural gas power plants built for the race keep running" o={fade(t, gas, gas + 0.5) * (1 - fade(t, climate - 0.4, climate))} size={36} />
    <Label t="the climate share of computing, never paid" o={fade(t, climate, climate + 0.5)} size={36} />
    <Caption t="A natural-gas combined-cycle power plant (Wikimedia Commons, 'A view from a natural gas combined cycle power plant', CC BY-SA 4.0)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-005a "A modular chemical plant makes the wrong thing": a real stainless process skid (Pixabay 2147446), its own
// picture (was P5-018's units still: audit R10, no image used twice) ----------
export const Units: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Push src="p7/skid.jpg" k0={1.04} k1={1.12} origin="45% 45%" /><Shade />
    <Label t="a modular chemical plant makes the wrong thing" size={34} o={fade(t, at + 0.1, at + 0.5)} />
    <Caption t="A process skid: pipework, flowmeters and pumps on one frame (Pixabay 2147446, Bru-nO)" o={fade(t, at + 0.2, at + 0.6)} />
  </AbsoluteFill>;
};

// ---------- P7-005b "or the aerosol releases stop in a war": the real NASA ER-2 on the apron (as P6-013, a different take) ----------
export const Er2: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Clip src="p7/er2.mp4" push={0.03} origin="45% 55%" /><Shade />
    <Label t="the aerosol releases stop" size={34} o={fade(t, at + 0.1, at + 0.5)} />
    <Caption t="NASA ER-2 high-altitude aircraft on the apron, NASA Armstrong, Palmdale (AFRC2023-13906, public domain)" o={fade(t, at + 0.2, at + 0.6)} />
  </AbsoluteFill>;
};

// ---------- P7-006a "a record of what nearly everyone has said and where they go ... a digital dictatorship" ----------
// The real NSA Utah Data Center (EFF airship photograph, CC0), 2.5D; a slow band of light passes over the halls (code), as a reader would.
export const Utah: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const rec = cue('L135', 'record'), gov = cue('L135', 'government'), dict = cue('L135', 'dictatorship');
  const sweep = u01(t, rec, dict + 0.6);
  return <AbsoluteFill><Still25 src="p7/utah.jpg" push={0.12} drift={[0.02, 0.006]} aspect={1.5} />
    {/* the light sweep: a narrow lift that crosses the data halls left to right (a scan; nothing glows) */}
    <AbsoluteFill style={{background: `linear-gradient(100deg, rgba(0,0,0,0) ${lerp(-20, 110, sweep) - 7}%, rgba(255,240,220,0.13) ${lerp(-20, 110, sweep)}%, rgba(0,0,0,0) ${lerp(-20, 110, sweep) + 7}%)`, mixBlendMode: 'screen'}} />
    <Shade />
    <Label t="a record of what nearly everyone says, and where they go" size={34} o={fade(t, rec, rec + 0.6) * (1 - fade(t, gov - 0.4, gov))} />
    <Label t="seized by a government: a digital dictatorship" size={34} o={fade(t, gov, gov + 0.6)} />
    <Caption t="NSA Utah Data Center, Bluffdale, Utah (EFF photograph, 2014, CC0)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-007 "Ordinary people have leverage ... the economy still runs on their work": a crowded produce market from a rooftop,
// hundreds at work (Pixabay 42932, MingMedia; replaces the LadislavBur site clip, same shoot as C10 · audit S1) ----------
export const Market: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const work = cue('L137', 'work');
  return <AbsoluteFill><Clip src="p7/market.mp4" push={0.04} origin="50% 50%" /><Shade />
    <Label t="the economy still runs on their work" size={36} o={fade(t, work - 1.2, work - 0.6)} />
    <Caption t="A morning produce market, Vietnam (Pixabay 42932, MingMedia)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-009b "the permitting and grid reforms that let the clean build-out move fast": real line crews (as Part Four) ----------
export const Grid: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const grid = cue('L137', 'grid');
  return <AbsoluteFill><Still25 src="p7/lineman.jpg" push={0.07} drift={[0.02, -0.006]} /><Shade />
    <Label t="permitting and grid reforms" size={36} o={fade(t, grid - 0.5, grid)} />
    <Caption t="A WAPA lineman restoring power lines in Puerto Rico after Hurricane Maria, 2017 (US Department of Energy, public domain)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-012 "Every child can have a tutor that knows exactly what they understand ... translation disappears into the conversation" ----------
export const School: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const tutor = cue('L141', 'tutor'), trans = cue('L141', 'translation');
  return <AbsoluteFill><Clip src="p7/school.mp4" push={0.04} origin="35% 45%" /><Shade />
    <Label t="a tutor for every child" size={36} o={fade(t, tutor, tutor + 0.5) * (1 - fade(t, trans - 0.4, trans))} />
    <Label t="translation in the conversation" size={36} o={fade(t, trans, trans + 0.5)} />
    <Caption t="A courtyard school, Pakistan (Pixabay 243610, ammarvid)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-014 "record their stories while the elders who carry them are still alive" (Wikitongues, if it arrives; else held) ----------
export const Elder: React.FC<{at: number; src: string; credit: string; from?: number}> = ({at, src, credit, from = 0}) => {
  const t = useT(at);
  const rec = cue('L141', 'record');
  return <AbsoluteFill><Clip src={src} from={from} push={0.03} /><Shade />
    <Label t="recording the stories while the elders are alive" size={34} o={fade(t, rec - 0.3, rec + 0.3)} />
    <Caption t={credit} o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-015 "Researchers are already using AI to decode the clicks of sperm whales" ----------
// A real photograph (mother and calf, Mauritius), 2.5D; the clicks drawn as marks in a coda's rhythm ("1+1+3", the commonest coda of
// one Caribbean clan), repeating like a phrase, left to right along the bottom.
export const Whale: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const clicks = cue('L143', 'clicks'), learn = cue('L143', 'learn');
  const CODA = [0, 0.22, 0.44, 0.52, 0.6];                          // 1 + 1 + 3: two spaced clicks, then three close (schematic)
  const marks: number[] = [];
  for (let rep = 0; rep < 12; rep++) CODA.forEach((c) => marks.push(clicks - 0.2 + rep * 1.1 + c * 0.9));
  return <AbsoluteFill><Still25 src="p7/whale.jpg" push={0.06} drift={[-0.02, 0.003]} /><Shade />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {marks.filter((m) => t >= m).map((m, i) => { const x = 110 + (m - clicks + 0.2) * 150, age = t - m;
        return x < W - 100 ? <line key={i} x1={x} x2={x} y1={800 - 40 * Math.exp(-age * 3)} y2={800 + 40 * Math.exp(-age * 3) + 6} stroke={WHITE} strokeWidth={3} opacity={0.55 + 0.45 * Math.exp(-age * 2)} /> : null; })}
      <line x1={110} x2={W - 100} y1={803} y2={803} stroke={WHITE} strokeOpacity={0.25} />{/* G9: the coda strip 100 px higher */}
    </svg>
    <Lab x={110} y={730} t="a coda: 1 + 1 + 3 clicks (schematic)" size={20} mono c="#C9C2B6" o={fade(t, clicks, clicks + 0.4)} shadow />
    <Label t="what another intelligent species has been saying" size={34} y={150} o={fade(t, learn, learn + 0.5)} />
    <Caption t="Sperm whale mother and calf off Mauritius (Gabriel Barathieu, Wikimedia Commons, CC BY-SA 2.0) · coda type: Gero et al. 2016; decoding: Project CETI (Sharma et al. 2024)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-016a "On the far side of the Moon,": the real far side crossing the Earth (DSCOVR EPIC) ----------
export const EpicMoon: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const far = cue('L143', 'far');
  const u = easeInOut(u01(t, at, at + 5));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile('p7/epic_moon.jpg')} style={{position: 'absolute', width: 1440, height: 1440, left: 960 - 720 + lerp(40, -20, u), top: 540 - 720 + lerp(10, -10, u), transform: `scale(${lerp(0.9, 1.0, u)})`}} />
    <Lab x={110} y={80} t="the Moon's far side" size={36} o={fade(t, far, far + 0.4)} shadow />
    <Caption t="The far side of the Moon crossing the Earth, NASA/NOAA DSCOVR EPIC, 16 July 2015 (public domain)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-016b/c "shielded from Earth's radio noise, a telescope is set to listen for the era before the first stars formed" ----------
// NASA/JPL's Lunar Crater Radio Telescope deployment animation (CGI concept, Geoff's F21, 11 Dec; fair use, agency credit on screen).
// 016b = its wide crater shot as the lander's wires fan out across the crater (source 24.5-42.0 s at 7x); 016c = the finished
// wire-mesh dish spanning the crater (source 56.85-61.10 s slowed 6%, before its fade), cut on "telescope". Same camera both shots: before/after.
// Files: motion/public/p7/lcrt_deploy.mp4, lcrt_dish.mp4 (fps=24, the P6 true-black grade; commands in docs/sources_P7.md).
// The "CONCEPT" tag holds in the same place across the cut, so the telescope never reads as built.
const LCRT_CREDIT = 'Concept animation: NASA/JPL-Caltech · Lunar Crater Radio Telescope (LCRT), a NASA Innovative Advanced Concepts study; not yet built';
const Concept: React.FC<{o: number}> = ({o}) => <Lab x={110} y={80} t="CONCEPT · Lunar Crater Radio Telescope (NASA/JPL)" size={24} mono c="#E8DCCB" o={o} shadow />;
export const LcrtDeploy: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const shield = cue('L143', 'shielded');
  return <AbsoluteFill><Clip src="p7/lcrt_deploy.mp4" push={0.03} origin="50% 58%" /><Shade />
    <Concept o={fade(t, at + 0.1, at + 0.5)} />
    <Label t="shielded from Earth's radio noise" size={34} o={fade(t, shield, shield + 0.4)} />
    <Caption t={LCRT_CREDIT} o={fade(t, at + 0.2, at + 0.6)} />
  </AbsoluteFill>;
};
export const LcrtDish: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const listen = cue('L143', 'listen'), era = cue('L143', 'era');
  return <AbsoluteFill><Clip src="p7/lcrt_dish.mp4" push={0.05} origin="50% 52%" /><Shade />
    <Concept o={1} />
    <Label t="set to listen for the era before the first stars" size={34} o={fade(t, listen - 0.4, era)} />
    <Caption t={LCRT_CREDIT} />
  </AbsoluteFill>;
};

// ---------- P7-017a "Robots assemble telescopes in orbit": real Canadarm2 and Dextre over the night Earth ----------
export const Dextre: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Still25 src="p7/dextre.jpg" push={0.08} drift={[0.02, -0.005]} aspect={1.5} /><Shade />
    <Label t="robots at work in orbit" size={34} o={fade(t, at + 0.2, at + 0.6)} />
    <Caption t="Canadarm2 and Dextre, the station's robot arm and hand, above Cambodia at night, NASA ISS (iss073e0695937, 2025, public domain)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-017b "large enough to study the air of planets around other stars and look for the chemistry of life": JWST's WASP-39b ----------
export const Wasp: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Clip src="p7/wasp.mp4" push={0.03} origin="70% 40%" />
    <Label t="the air of a planet around another star" size={34} o={fade(t, at + 0.2, at + 0.6)} />
    <Caption t="JWST transmission spectrum of the exoplanet WASP-39b: water and carbon dioxide (NASA/ESA/CSA, STScI; Espinoza et al., Nature 2024; NASA SVS 14947)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-019a "Further out, the Sun's own gravity bends light.": a real Einstein ring (Hubble) ----------
export const Ring: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const bends = cue('L143', 'bends');
  return <AbsoluteFill><Clip src="p7/ring.mp4" push={0.04} />
    <Label t="gravity bends light" size={34} o={fade(t, bends - 0.3, bends + 0.3)} />
    <Caption t="An Einstein ring: a galaxy's light bent round a galaxy cluster, Hubble (GAL-CLUS-022058s; NASA/ESA, NASA SVS 13924)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-023 "a telescope that first shows us another world's oceans can one day be followed by a probe that goes there" ----------
export const ExoLimb: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const probe = cue('L145', 'probe');
  // batch 3 (11 Dec): the generated exoplanet still is rejected; placeholder until Geoff's Midjourney V9 still (p7/exolimb.jpg was it)
  return <AbsoluteFill><Placeholder id="P7-023" desc="an ocean planet around another star, seen from orbit: its limb, a thin atmosphere, sunglint on open water" />
    <Label t="another world's oceans" size={34} o={fade(t, at + 0.3, at + 0.8) * (1 - fade(t, probe - 0.5, probe))} />
    <Label t="a probe that goes there" size={34} o={fade(t, probe, probe + 0.4)} />
  </AbsoluteFill>;
};

// ---------- P7-025 "a child born this year in the poorest parts of the world can expect a far longer life than their parents" ----------
export const Baby: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const longer = cue('L147', 'longer');
  return <AbsoluteFill><Clip src="p7/baby.mp4" push={0.03} origin="40% 45%" rate={0.92} />{/* 6.21 s clip, 6.66 s shot since the L147 re-record: 8% slower */}<Shade />
    <Label t="a far longer life than their parents" size={34} o={fade(t, longer - 0.4, longer + 0.2)} />
    <Caption t="A newborn asleep (Pixabay 170134, fernando_Batista35)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-026 "The people whose work the machines take over share in what the machines produce.": three generations at one
// outdoor table (Pixabay 172667, Eaktas06). Was the cold open's flame-cutting take (audit R8: Geoff, no reuse at all) ----------
export const Meal: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const share = cue('L147', 'share');
  return <AbsoluteFill><Clip src="p7/meal.mp4" push={0.06} origin="50% 55%" rate={0.95} /><Shade />
    <Label t="sharing in what the machines produce" size={34} o={fade(t, share - 0.3, share + 0.3)} />
    <Caption t="Three generations at one table (Pixabay 172667, Eaktas06)" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ---------- P7-027 "Humanity is still the one deciding what comes next" (the chamber; src set when the footage is in) ----------
export const Chamber: React.FC<{at: number; src: string; credit: string; still?: boolean}> = ({at, src, credit, still}) => {
  const t = useT(at);
  return <AbsoluteFill>{still ? <Still25 src={src} push={0.05} drift={[0.015, 0.003]} aspect={1.5} /> : <Clip src={src} push={0.03} />}<Shade />
    <Caption t={credit} o={fade(t, at + 0.2, at + 0.6)} />
  </AbsoluteFill>;
};
