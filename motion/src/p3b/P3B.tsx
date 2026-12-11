// Part Three, L75-L87 (medicine): one component for the whole span. Frame 0 = the start of L75 on the Part timeline
// (201.612 s in vo/P3/lines.json since the VO v5 L65 re-record; was 195.682); all times below are seconds from there, taken from vo/P3/words.json.
// The voice is muxed after the render (renders/P3/P3B_v01.mp4); music and effects come after picture lock.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS} from '../lib/theme';
import {L} from '../p3a/timing';
import {LIVE_END, toNew, toOld} from './time';
import {Clip, Says, ShotStart, Source, Still25} from './kit';
import {Ageing, Averted, Causes, LifeExp, Mice} from './Charts';
import {Telehealth} from './Telehealth';
import {Wearables} from './Wearables';
import {Outbreak} from './Outbreak';
import {EndoCalendar} from './EndoCalendar';
import {Firsts} from './Firsts';
import {Sorting} from './Sorting';
import {Pushback} from './Pushback';
import {GeneDrive} from './GeneDrive';
import {Night} from './Night';
import {Retina} from './Retina';

export const P3B_START = L.L75;                                     // L75 start on the Part timeline (vo/P3/lines.json)
export const P3B_SECONDS = Math.round((LIVE_END + 2) * 100) / 100;     // to the end of L87 + 2 s tail (live VO timing)
const END_V03 = toOld(P3B_SECONDS);                                 // the same moment in v03 time (shot times below are v03, see time.ts)
export const P3B_FRAMES = Math.round(P3B_SECONDS * FPS);

type Shot = {at: number; end: number; el: (at: number) => React.ReactNode};
const SHOTS: Shot[] = [
  // L75 "Malaria kills around six hundred thousand people a year. A single-dose cure arrives around 2030 ... a vaccine ... ninety percent"
  // the microscope shot (kept), a number per phrase
  {at: 0, end: 12.1, el: () => <><Still25 img="p3b/rbc_sem.jpg" push={0.09} drift={[0.016, 0.006]} />
    <Says at={1.3} big="610,000 deaths a year" small="malaria, 2024 · WHO World Malaria Report" until={3.7} />
    <Says at={3.95} big="single-dose cure · ~2030" small="forecast" until={8.3} />
    <Says at={8.5} big="vaccine ~90% effective" small="a few years later · forecast" until={12.1} />
    <Source t="Red blood cell infected with malaria parasites, scanning electron micrograph · NIAID, public domain" /></>},
  // "Projects like Debug ... raise mosquitoes by the million, sort out the males with machine vision ... shrinks with every generation."
  {at: 12.1, end: 22.7, el: (at) => <Sorting at={at} />},
  // "Aimed at the mosquitoes that carry malaria and run by AI from rearing to release, the method pushes the disease back one region at a time."
  {at: 22.7, end: 31.0, el: (at) => <Pushback at={at} part="a" />},
  // "Gene drives, which spread a trait through a whole wild population, wait until designs that limit themselves or can be reversed have been proven."
  {at: 31.0, end: 39.0, el: (at) => <GeneDrive at={at} />},
  // "Because most of those deaths are of small children, every region cleared ..." (the same map, the simulation further on)
  {at: 39.0, end: 42.9, el: (at) => <Pushback at={at} part="b" />},
  // "... shows up within a few years as more children reaching school age." Real footage (Pixabay 292155; credit in the description)
  {at: 42.9, end: 46.7, el: () => <><Clip src="p3b/school.mp4" from={2.0} push={0.04} />
    <Says at={44.4} big="more children reaching school age" small="every region cleared, within a few years" until={46.7} />
    <Source t="Schoolchildren · Pixabay video 292155 (seyhmuskino)" /></>},
  // "Tuberculosis follows in the early 2030s, with a cure that takes one or two months instead of four to six ..."
  {at: 46.7, end: 58.75, el: () => <><Still25 img="p3b/tb_sem.jpg" push={0.08} drift={[-0.014, 0.006]} />
    <Says at={50.5} big="4–6 months → 1–2 months" small="tuberculosis treatment, today → forecast" until={58.6} />
    <Source t="Mycobacterium tuberculosis, scanning electron micrograph · CDC PHIL (Janice Carr), public domain" /></>},
  // L77 "Ordinary care changes even more. The world is short around eleven million health workers ..."
  {at: 58.75, end: 69.7, el: () => <><Clip src="p3b/clinic.mp4" from={0} rate={0.95} push={0.03} />
    <Says at={62.5} big="11 million" small="health workers short by 2030 · WHO projection" until={68.0} />
    <Source t="A busy clinic · Pixabay video 83596 (tomalauphi)" /></>},
  // "By 2030, anyone with a phone also has access to advanced telehealth, something like a team of world-class specialists ..."
  // Review 5 N39: a phone consult in code (team of AI specialists, the literature as real PubMed-style records, her whole history)
  {at: 69.7, end: 83.0, el: (at) => <Telehealth at={at} />},
  // "They're also there at three in the morning, in any language, when a child's fever won't come down."
  {at: 83.0, end: 87.9, el: (at) => <><Night at={at} /><Source t="Generated still (no people), phone screen drawn in code · illustrative" /></>},
  // "By the mid-2030s, small wearable sensors track a person's health continuously and flag trouble months before ..." (N40)
  {at: 87.9, end: 96.42, el: (at) => <Wearables at={at} />},
  // "A global network of sensors catches a new outbreak within a week of the first cases," (N41: wastewater + airport sampling, sequenced)
  {at: 96.42, end: 101.0, el: (at) => <Outbreak at={at} />},
  // "... and buildings clean their air the way cities have treated their water for a century."
  {at: 101.0, end: 105.6, el: () => <><Still25 img="p3b/air.jpg" push={0.08} drift={[0.014, 0.006]} /><Source t="Air-handling units on a building roof · hpgruesen, Pixabay" /></>},
  // L79 "Women were under-studied ... Endometriosis affects roughly one in ten women of reproductive age, often with severe pain ..."
  {at: 105.6, end: 119.6, el: () => <><Clip src="p3b/women.mp4" from={0} push={0.03} />
    <Says at={113.95} big="1 in 10 women" small="of reproductive age have endometriosis · WHO" until={119.5} />
    <Source t="A gynaecology consultation · Pixabay video 49816 (Hassas_Arts)" /></>},
  // "... it still takes seven to ten years to diagnose ... that wait falls to months."
  {at: 119.6, end: 134.0, el: (at) => <EndoCalendar at={at} />},   // N42: one woman's years as a calendar
  // "Cervical cancer kills around three hundred and fifty thousand women a year ... vaccination, screening and treatment ..."
  {at: 134.0, end: 145.5, el: () => <><Still25 img="p3b/vaccination.jpg" push={0.07} drift={[0.012, 0.004]} />
    <Says at={135.4} big="350,000 deaths a year" small="cervical cancer, 2022 · WHO" until={141.0} />
    <Source t="A community health worker gives a vaccination, Odisha, India · DFID, CC BY-SA 2.0" /></>},
  // L81 "Heart disease and stroke are the biggest killers, taking about sixteen million lives a year ..."
  {at: 145.5, end: 153.9, el: (at) => <Causes at={at} />},
  // "Cheap pills we already have could control it. By the mid-2030s, better care systems get it under control for half ..."
  {at: 153.9, end: 162.8, el: () => <><Clip src="p3b/bp.mp4" from={0} push={0.03} />
    <Says at={154.0} big="1 in 5" small="adults with high blood pressure have it under control today · WHO 2023" until={160.4} />
    <Says at={160.6} big="1 in 2" small="under control by the mid-2030s · forecast" until={163} />
    <Source t="Blood pressure check · Pixabay video 49815 (Hassas_Arts)" /></>},
  // L83 "Then comes a run of firsts ..." (one continuous move along the years)
  {at: 162.8, end: 192.55, el: (at) => <Firsts at={at} />},
  // L85 "Adding up those forecasts, by the end of 2040 about five and a half million people a year ..."
  {at: 192.55, end: 205.4, el: (at) => <Averted at={at} />},
  // "Global life expectancy is three to four years higher than today, about a year more than the world was already on course for."
  {at: 205.4, end: 212.6, el: (at) => <LifeExp at={at} />},
  // "Where it is lowest, the gain is several times that, because people there still die young of diseases we already know how to beat."
  {at: 212.6, end: 220.5, el: () => <><Still25 img="p3b/rdt.jpg" push={0.07} drift={[0.012, 0.004]} /><Source t="A community health worker treats a child · US President's Malaria Initiative, public domain" /></>},
  // L87 "Ageing is the longer project. Curing cancer outright would add only two or three years ..."
  {at: 220.5, end: 233.1, el: () => <><Clip src="p3b/elderly.mp4" from={0} push={0.03} /><Source t="Pixabay video 6096" /></>},
  // "In very old mice, a gene therapy that resets cells to a younger state has already doubled their remaining lifespan."
  {at: 233.1, end: 240.1, el: (at) => <Mice at={at} />},
  // "Therapies like it entered human trials in 2026, starting with eye disease, and whole-body rejuvenation trials follow ..."
  {at: 240.1, end: 249.0, el: (at) => <Retina at={at} />},
  // "Slowing human ageing by a quarter would add something like fifteen years ... that payoff arrives after 2040." (+2 s tail)
  {at: 249.0, end: END_V03, el: (at) => <Ageing at={at} />},
];

export const P3B: React.FC<{only?: number}> = ({only}) => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((sh, i) => { const a = Math.round(toNew(sh.at) * FPS), b = Math.round(toNew(sh.end) * FPS);   // cuts in live frames
    return (only === undefined || only === i) && <Sequence key={i} from={a} durationInFrames={b - a}><ShotStart.Provider value={a / FPS}>{sh.el(sh.at)}</ShotStart.Provider></Sequence>; })}
</AbsoluteFill>;
