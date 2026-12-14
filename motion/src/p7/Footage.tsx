// P7 real pictures: footage trimmed and graded in one ffmpeg pass into public/p7 (deep blacks, light grain, 1080p24), and real
// photos given motion (2.5D parallax from a depth map, or a slow camera move with code drawn on top). Generated stills (objects and
// places only, no people) are captioned as illustrations. Sources and licences: docs/sources_P7.md, assets/broll/CREDITS.txt.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeInOut} from '../lib/theme';
import {Placeholder} from '../lib/Placeholder';
import {Caption, Clip, H, Lab, Label, Push, Shade, Still25, W, WHITE, cue, cueAfter, fade, lerp, u01, useT} from './kit';

// ---------- P7-003 "Natural gas power plants built for the race keep running ... the climate share of computing never gets paid for" ----------
export const Gas: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const gas = cue('L135', 'Natural'), climate = cue('L135', 'climate');
  return <AbsoluteFill><Still25 src="p7/gas.jpg" push={0} drift={[0, 0]} aspect={4 / 3} />{/* visual tells G2: held dead */}<Shade />
    <Label t="natural gas power plants built for the race keep running" o={fade(t, gas, gas + 0.5) * (1 - fade(t, climate - 0.4, climate))} size={36} />
    <Label t="the climate share of computing, never paid" o={fade(t, climate, climate + 0.5)} size={36} />
    <Caption t="A natural-gas combined-cycle power plant (Wikimedia Commons, 'A view from a natural gas combined cycle power plant', CC BY-SA 4.0)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-005a "A modular chemical plant makes the wrong thing": a real stainless process skid (Pixabay 2147446), its own
// picture (was P5-018's units still: audit R10, no image used twice). Batch 4: a slow constant drift (3% over the shot, sideways
// 40 px), no punch-in, and ~1 s longer (cut borrowed from the gas plant and the ER-2) ----------
export const Units: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Push src="p7/skid.jpg" k0={1.05} k1={1.08} origin="45% 45%" dx={-40} linear /><Shade />
    <Label t="a modular chemical plant makes the wrong thing" size={34} o={fade(t, at + 0.1, at + 0.5)} />
    <Caption t="A process skid: pipework, flowmeters and pumps on one frame (Pixabay 2147446, Bru-nO)" o={fade(t, at + 0.2, at + 0.6)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-005b "or the aerosol releases stop in a war": the real NASA ER-2 on the apron (as P6-013, a different take) ----------
export const Er2: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Clip src="p7/er2.mp4" push={0} origin="45% 55%" /><Shade />
    <Label t="the aerosol releases stop" size={34} o={fade(t, at + 0.1, at + 0.5)} />
    <Caption t="NASA ER-2 high-altitude aircraft on the apron, NASA Armstrong, Palmdale (AFRC2023-13906, public domain)" o={fade(t, at + 0.2, at + 0.6)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// P7-006a (record, control room): ./Watch.tsx (batch 4: the Utah data-centre still retired).

// ---------- P7-007 "Ordinary people have leverage ... the economy still runs on their work": a crowded produce market from a rooftop,
// hundreds at work (Pixabay 42932, MingMedia; replaces the LadislavBur site clip, same shoot as C10 · audit S1) ----------
export const Market: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const work = cue('L137', 'work');
  return <AbsoluteFill><Clip src="p7/market_s24.mp4" push={0} origin="50% 50%" /><Shade />
    <Label t="the economy still runs on their work" size={36} o={fade(t, work - 1.2, work - 0.6)} />
    <Caption t="A morning produce market, Vietnam (Pixabay 42932, MingMedia)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-009b "the permitting and grid reforms that let the clean build-out move fast": real line crews (as Part Four) ----------
export const Grid: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const grid = cue('L137', 'grid');
  return <AbsoluteFill><Still25 src="p7/lineman.jpg" push={0.07} drift={[0.02, -0.006]} /><Shade />
    <Label t="permitting and grid reforms" size={36} o={fade(t, grid - 0.5, grid)} />
    <Caption t="A WAPA lineman restoring power lines in Puerto Rico after Hurricane Maria, 2017 (US Department of Energy, public domain)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-012 "Every child can have a tutor that knows exactly what they understand ... translation disappears into the conversation" ----------
export const School: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const tutor = cue('L141', 'tutor'), trans = cue('L141', 'translation');
  return <AbsoluteFill><Clip src="p7/school.mp4" push={0} origin="35% 45%" /><Shade />
    <Label t="a tutor for every child" size={36} o={fade(t, tutor, tutor + 0.5) * (1 - fade(t, trans - 0.4, trans))} />
    <Label t="translation in the conversation" size={36} o={fade(t, trans, trans + 0.5)} />
    <Caption t="A courtyard school, Pakistan (Pixabay 243610, ammarvid)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-014 "record their stories while the elders who carry them are still alive" (Wikitongues, if it arrives; else held) ----------
export const Elder: React.FC<{at: number; src: string; credit: string; from?: number}> = ({at, src, credit, from = 0}) => {
  const t = useT(at);
  const rec = cue('L141', 'record');
  return <AbsoluteFill><Clip src={src} from={from} push={0} /><Shade />
    <Label t="recording the stories while the elders are alive" size={34} o={fade(t, rec - 0.3, rec + 0.3)} />
    <Caption t={credit} o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-015 "Researchers are already using AI to decode the clicks of sperm whales, and within our lifetimes we may learn ..." ----------
// Batch 4 (Geoff): real sperm-whale footage WITH their real sound. First the real clip (a sperm whale's eye, close, underwater: David
// Trescot, Wikimedia Commons, CC BY-SA 3.0; 3.9 s at 0.9x), its own underwater recording (the clicks) mixed in under the narration
// (data/sfx.json; the job muxes it), then the photograph (mother and calf, Mauritius), 2.5D, from "and within our lifetimes". The clicks
// are drawn as marks in a coda's rhythm ("1+1+3", the commonest coda of one Caribbean clan) along the bottom, from "clicks".
export const Whale: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const clicks = cue('L143', 'clicks'), learn = cue('L143', 'learn');
  const eyeEnd = Math.min(at + 3.92 / 0.9 - 0.05, cueAfter('L143', ['and'], clicks, at + 4.3) - 0.2);
  const CODA = [0, 0.22, 0.44, 0.52, 0.6];                          // 1 + 1 + 3: two spaced clicks, then three close (schematic)
  const marks: number[] = [];
  for (let rep = 0; rep < 12; rep++) CODA.forEach((c) => marks.push(clicks - 0.2 + rep * 1.1 + c * 0.9));
  return <AbsoluteFill>
    {t < eyeEnd ? <Clip src="p7/whale_eye_s24.mp4" push={0.03} origin="35% 40%" /> : <Still25 src="p7/whale.jpg" push={0.06} drift={[-0.02, 0.003]} />}<Shade />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {marks.filter((m) => t >= m).map((m, i) => { const x = 110 + (m - clicks + 0.2) * 150, age = t - m;
        return x < W - 100 ? <line key={i} x1={x} x2={x} y1={800 - 40 * Math.exp(-age * 3)} y2={800 + 40 * Math.exp(-age * 3) + 6} stroke={WHITE} strokeWidth={3} opacity={0.55 + 0.45 * Math.exp(-age * 2)} /> : null; })}
      <line x1={110} x2={W - 100} y1={803} y2={803} stroke={WHITE} strokeOpacity={0.25 * fade(t, clicks - 0.3, clicks)} />
    </svg>
    <Lab x={110} y={730} t="a coda: 1 + 1 + 3 clicks (schematic)" size={20} mono c="#C9C2B6" o={fade(t, clicks, clicks + 0.4)} shadow />
    <Label t="decoding the clicks of sperm whales" size={34} o={fade(t, clicks - 0.3, clicks + 0.2) * (1 - fade(t, learn - 0.5, learn - 0.1))} />
    <Label t="what another intelligent species has been saying" size={34} o={fade(t, learn, learn + 0.5)} />
    <Caption t={t < eyeEnd ? 'A sperm whale, with its own sound: its clicks (David Trescot, Wikimedia Commons, CC BY-SA 3.0) · decoding: Project CETI (Sharma et al. 2024)'
      : 'Sperm whale mother and calf off Mauritius (Gabriel Barathieu, Wikimedia Commons, CC BY-SA 2.0) · coda type: Gero et al. 2016'} o={fade(t, at + 0.2, at + 0.7)} since={t < eyeEnd ? t - at - 0.2 : t - eyeEnd} plate />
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
    <Caption t="The far side of the Moon crossing the Earth, NASA/NOAA DSCOVR EPIC, 16 July 2015 (public domain)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-016b/c "shielded from Earth's radio noise, a telescope is set to listen for the era before the first stars formed" ----------
// NASA/JPL's Lunar Crater Radio Telescope deployment animation (CGI concept, Geoff's F21, 11 Dec; fair use, agency credit on screen).
// Batch 4 (Geoff): at its own speed (was 7x) and clear of the later wide shot with the satellite overhead: ONE continuous take of the
// wide crater, F21 41.3-47.7 s (motion/public/p7/lcrt_take.mp4, fps=24, the P6 true-black grade; docs/sources_P7.md): the wires
// fan out across the crater under "shielded from Earth's radio noise", and the wire-mesh dish rises out of the crater under
// "listen for the era before the first stars" (~F21 45.5 s). The "CONCEPT" tag holds throughout, so the telescope never reads as built.
const LCRT_CREDIT = 'Concept animation: NASA/JPL-Caltech · Lunar Crater Radio Telescope (LCRT), a NASA Innovative Advanced Concepts study; not yet built';
const Concept: React.FC<{o: number}> = ({o}) => <Lab x={110} y={124} t="CONCEPT · Lunar Crater Radio Telescope (NASA/JPL)" size={24} mono c="#E8DCCB" o={o} shadow />;
export const Lcrt: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const shield = cue('L143', 'shielded'), listen = cue('L143', 'listen'), era = cue('L143', 'era');
  return <AbsoluteFill><Clip src="p7/lcrt_take_s24.mp4" push={0} origin="50% 56%" />{/* 6.42 s take, 6.70 s shot: no held last frame */}<Shade /><Shade />
    <Concept o={fade(t, at + 0.1, at + 0.5)} />
    <Label t="shielded from Earth's radio noise" size={34} o={fade(t, shield, shield + 0.4) * (1 - fade(t, listen - 0.6, listen - 0.2))} />
    <Label t="set to listen for the era before the first stars" size={34} o={fade(t, listen - 0.2, era)} />
    <Caption t={LCRT_CREDIT} o={fade(t, at + 0.2, at + 0.6)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-017a "Robots assemble telescopes in orbit": real Canadarm2 and Dextre over the night Earth ----------
export const Dextre: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Still25 src="p7/dextre.jpg" push={0} drift={[0, 0]} aspect={1.5} />{/* visual tells G2: held dead */}<Shade />
    <Label t="robots at work in orbit" size={34} o={fade(t, at + 0.2, at + 0.6)} />
    <Caption t="Canadarm2 and Dextre, the station's robot arm and hand, above Cambodia at night, NASA ISS (iss073e0695937, 2025, public domain)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-017b "large enough to study the air of planets around other stars and look for the chemistry of life": JWST's WASP-39b ----------
export const Wasp: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill><Clip src="p7/wasp_s24.mp4" push={0.03} origin="70% 40%" />{/* 5.0 s clip, 5.11 s shot */}
    <Label t="the air of a planet around another star" size={34} o={fade(t, at + 0.2, at + 0.6)} />
    <Caption t="JWST transmission spectrum of the exoplanet WASP-39b: water and carbon dioxide (NASA/ESA/CSA, STScI; Espinoza et al., Nature 2024; NASA SVS 14947)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-019a "Further out, the Sun's own gravity bends light.": a real Einstein ring (Hubble) ----------
export const Ring: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const bends = cue('L143', 'bends');
  return <AbsoluteFill><Clip src="p7/ring.mp4" push={0} />
    <Label t="gravity bends light" size={34} o={fade(t, bends - 0.3, bends + 0.3)} />
    <Caption t="An Einstein ring: a galaxy's light bent round a galaxy cluster, Hubble (GAL-CLUS-022058s; NASA/ESA, NASA SVS 13924)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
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
  return <AbsoluteFill><Clip src="p7/baby_s24.mp4" push={0} origin="40% 45%" />{/* 6.21 s clip, 7.38 s shot since the paced narration (was 0.92 for 6.66 s) */}<Shade /><Shade />
    <Label t="a far longer life than their parents" size={34} o={fade(t, longer - 0.4, longer + 0.2)} />
    <Caption t="A newborn asleep (Pixabay 170134, fernando_Batista35)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-026 "The people whose work the machines take over share in what the machines produce.": three generations at one
// outdoor table (Pixabay 172667, Eaktas06). Was the cold open's flame-cutting take (audit R8: Geoff, no reuse at all) ----------
export const Meal: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const share = cue('L147', 'share');
  return <AbsoluteFill><Clip src="p7/meal_s24.mp4" push={0} origin="50% 55%" /><Shade />
    <Label t="sharing in what the machines produce" size={34} o={fade(t, share - 0.3, share + 0.3)} />
    <Caption t="Three generations at one table (Pixabay 172667, Eaktas06)" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};

// ---------- P7-027 "We are still the ones deciding what comes next" (v12; was "Humanity is still the one deciding") (the chamber; src set when the footage is in) ----------
export const Chamber: React.FC<{at: number; src: string; credit: string; still?: boolean}> = ({at, src, credit, still}) => {
  const t = useT(at);
  return <AbsoluteFill>{still ? <Still25 src={src} push={0.05} drift={[0.015, 0.003]} aspect={1.5} /> : <Clip src={src} push={0} />}<Shade />
    <Caption t={credit} o={fade(t, at + 0.2, at + 0.6)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};
