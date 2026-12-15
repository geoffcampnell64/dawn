// Part Three, L75-L87 (medicine): one component for the whole span. Frame 0 = the start of L75 on the Part timeline
// (201.612 s in vo/P3/lines.json since the VO v5 L65 re-record; was 195.682); all times below are seconds from there, taken from vo/P3/words.json.
// The voice is muxed after the render (renders/P3/P3B_v01.mp4); music and effects come after picture lock.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS} from '../lib/theme';
import {L} from '../p3a/timing';
import {LIVE_END, liveStart, toNew, toOld, w, wl} from './time';
import {Clip, ForecastTag, Push, Says, ShotStart, SimTag, Source, Still25} from './kit';
import {Ageing, Averted, LifeExp, Mice} from './Charts';
import {Antibiotics, Flu, Tb} from './TbFlu';
import {Body, Cervical, EndoScan, HeartStroke, Lowest, Meds} from './Review6';
import {BodyOpt, BodyReal, HeartStrokeReal, MedFlags} from './Medical';
import {Telehealth} from './Telehealth';
import {Wearables} from './Wearables';
import {Outbreak} from './Outbreak';
import {EndoCalendar} from './EndoCalendar';
import {Firsts} from './Firsts';
import {Sorting} from './Sorting';
import {Pushback} from './Pushback';
import {GeneDrive} from './GeneDrive';
import {Night} from './Night';
import {LAST_END} from './time';                                     // 14 Dec: the P3B span now ends on L88

export const P3B_START = L.L75;                                     // L75 start on the Part timeline (vo/P3/lines.json)
export const P3B_SECONDS = Math.round((LAST_END + 2) * 100) / 100;     // to the end of L88 (was L87) + 2 s tail (live VO timing)
const END_V03 = toOld(P3B_SECONDS);                                 // the same moment in v03 time (shot times below are v03, see time.ts)
export const P3B_FRAMES = Math.round(P3B_SECONDS * FPS);

type Shot = {at: number; end: number; el: (at: number) => React.ReactNode};
const L81_CUT = w('L81', 'pressure', 1, true) + 0.45;                // heart/stroke -> medicines, read from the live L81 words
const TELE_AT = w('L77', 'By') - 0.25, NIGHT_AT = w('L77', 'at') - 0.15;
// v07 (Geoff 11 Dec: wearables slower, hold the payoff longer): the wearables shot borrows ~1.9 s from the outbreak map, cutting just before
// "sewage" (the map's sensor sites now land on "sewage" and "airport", Outbreak.tsx)
const WEAR_END = toOld(wl('L77', 'sewage') - 0.25);  // telehealth from just before "By 2030" to "... there | at three"
const L83_AT = toOld(liveStart('L83') - 0.1);                         // the gallery opens on L83's first word (14 Dec: "Around 2032" once the opening sentence is cut)
const WOMEN_CUT = w('L79', 'and') - 0.08;                           // "... history, | and the conditions"
const WOMEN_MID = w('L79', 'most') - 0.08;                          // v8 (Geoff 15 Dec): 1931 lab A -> lab B on "... under-studied for | most of"
const L88_AT = toOld(liveStart('L88') - 0.3);                         // 14 Dec: the coin, just before L88 (its clip is 8.6 s; the shot 8.57 s)
const SHOTS: Shot[] = [
  // L75 "Malaria kills around six hundred thousand people a year. A single-dose cure arrives around 2030 ... a vaccine ... ninety percent"
  {at: 0, end: 12.1, el: () => <><Still25 img="p3b/rbc_sem.jpg" push={0} drift={[0, 0]} />{/* visual tells G2: held dead */}
    <SimTag at={3.95} />
    <Source credit t="NIAID" />{/* v8 credits (audit G1): trimmed to the agency, bottom-left */}</>},
  // "Projects like Debug ... raise mosquitoes by the million, sort out the males with machine vision ... shrinks with every generation."
  {at: 12.1, end: 22.7, el: (at) => <Sorting at={at} />},
  // "Aimed at the mosquitoes that carry malaria and run by AI from rearing to release, the method pushes the disease back one region at a time."
  {at: 22.7, end: 31.0, el: (at) => <Pushback at={at} part="a" />},
  // "Gene drives, which spread a trait through a whole wild population, wait until designs that limit themselves or can be reversed have been proven."
  {at: 31.0, end: 39.0, el: (at) => <GeneDrive at={at} />},
  // "Because most of those deaths are of small children, every region cleared shows up within a few years" (the same map, held longer)
  {at: 39.0, end: 44.55, el: (at) => <Pushback at={at} part="b" />},
  // "... as more children reaching school age." Real footage (Pixabay 292155; credit in the description)
  {at: 44.55, end: 46.7, el: () => <><Clip src="p3b/school.mp4" from={2.0} push={0} /><ForecastTag at={44.65} /></>},
  // "Tuberculosis follows in the early 2030s, with a cure that takes one or two months instead of four to six," (Review 6: TB itself + a pill calendar)
  {at: 46.7, end: 52.95, el: () => <Tb />},
  // "followed by a universal flu vaccine" (a flu virus)
  {at: 52.95, end: 55.05, el: () => <Flu />},
  // "and the first new classes of antibiotics in decades."
  {at: 55.05, end: 58.75, el: () => <Antibiotics />},
  // L77 "Ordinary care changes even more. The world is short around eleven million health workers ..."
  {at: 58.75, end: TELE_AT, el: () => <><Clip src="p3b/clinic_s24.mp4" from={0} push={0} />{/* 0.95 -> 0.93: the paced shot (11.37 s) outlasted the 10.72 s source */}
    {/* v8 credits (audit G9): descriptor removed; Pixabay 83596 is in the description */}</>},
  // "By 2030, anyone with a phone also has access to advanced telehealth ... remember every detail of a person's history." Options A+B
  // combined (docs/telehealth_options.md, Chosen: A+B): the literature at scale + six records, each normal, a kidney drift across them
  {at: TELE_AT, end: NIGHT_AT, el: (at) => <Telehealth at={at} />},
  // "They're also there at three in the morning, in any language, when a child's fever won't come down."
  {at: NIGHT_AT, end: 87.9, el: (at) => <><Night at={at} /><SimTag at={NIGHT_AT} /></>},
  // "By the mid-2030s, anyone who wants one can wear a small sensor that tracks their health continuously and flags trouble ..." (N40)
  {at: 87.9, end: WEAR_END, el: (at) => <><Wearables at={at} />{/* review #55: illustration, no tag */}</>},
  // "Sensors that read the genetic material in sewage and airport air around the world spot a never-before-seen virus or bacterium within a week"
  {at: WEAR_END, end: 101.0, el: (at) => <><Outbreak at={at} />{/* review #56: illustration, no tag */}</>},
  // "Buildings clean their air the way cities have treated their water for a century."
  {at: 101.0, end: 105.6, el: () => <><Still25 img="p3b/air.jpg" push={0.08} drift={[0.014, 0.006]} />{/* v8 credits (audit G13): removed */}</>},
  // L79 "Women were under-studied ... under-funded." v8 documentary swap (Geoff 15 Dec, docs/v8/stock_feel_survey.md #2/#4; was two staged
  // consultations, Pixabay 49816 + 94427): two real 1931 NCI lab photos (public domain), hard cut on "most of", each a slow plain push;
  // then a real hospital EEG room (Pixabay 40353, real speed; its taskbar blurred and the right-hand monitor cropped off,
  // tools/edit/v8_doc_media.sh). Credits in the description.
  {at: 105.6, end: WOMEN_MID, el: () => <Push img="p3b/nci_immunology_1931.jpg" k0={1.02} k1={1.06} origin="58% 50%" />},
  {at: WOMEN_MID, end: WOMEN_CUT, el: () => <Push img="p3b/nci_metabolism_1931.jpg" k0={1.02} k1={1.06} origin="60% 50%" />},
  {at: WOMEN_CUT, end: 112.2, el: () => <Clip src="p3b/eeg_40353.mp4" from={0} push={0} />},
  // "Endometriosis affects roughly one in ten women of reproductive age, often with severe pain, and in many countries" (imaging)
  {at: 112.2, end: 119.6, el: () => <EndoScan />},
  // "... it still takes seven to ten years to diagnose ... that wait falls to months."
  {at: 119.6, end: 133.6, el: (at) => <><EndoCalendar at={at} /><ForecastTag at={125.4} /></>},
  // "Cervical cancer kills around three hundred and fifty thousand women a year ... vaccination, screening and treatment ..."
  {at: 133.6, end: 145.5, el: () => <Cervical />},
  // L81 "Heart disease and stroke are the biggest killers, taking about sixteen million lives a year ... high blood pressure."
  // (14 Dec, Geoff: real imaging; the code-drawn pair stays reachable with the prop heart="old", p3b/Medical.tsx)
  {at: 145.5, end: L81_CUT, el: () => <MedFlags.Consumer>{(f) => f.heart === 'old' ? <HeartStroke /> : <HeartStrokeReal />}</MedFlags.Consumer>},
  // "Affordable medicines we already have could control it. Today it is under control for only about one person in five. By the
  // mid-2030s, better care systems get it under control for half ..." (live time inside: the re-take's new sentence)
  {at: L81_CUT, end: L83_AT, el: (at) => <Meds at={at} />},
  // L83 "Around 2032 a single gene edit ..." (14 Dec: its opening sentence is cut; one continuous move along the years; each
  // first dated; an 'expert forecasts' note, not the SIMULATION tag)
  {at: L83_AT, end: 192.55, el: (at) => <Firsts at={at} />},
  // L85 "Adding up those forecasts, by the end of 2040 about five and a half million people a year ..."
  {at: 192.55, end: 205.4, el: (at) => <Averted at={at} />},
  // "Global life expectancy is three to four years higher than today, about a year more than the world was already on course for."
  {at: 205.4, end: 212.6, el: (at) => <LifeExp at={at} />},
  // "Where it is lowest, the gain is several times that, because people there still die young of diseases we already know how to beat." (G13)
  {at: 212.6, end: 220.5, el: () => <Lowest />},
  // L87 "Ageing is the longer project. Curing cancer outright would add only two or three years ..." (kept, Review 6)
  {at: 220.5, end: 233.1, el: () => <><Clip src="p3b/elderly_s24.mp4" from={0} push={0} />{/* v8 credits (audit N8): dead Pixabay string removed */}</>},
  // "In very old mice, a gene therapy that resets cells to a younger state has already doubled their remaining lifespan."
  {at: 233.1, end: 240.1, el: (at) => <Mice at={at} />},
  // "Therapies like it entered human trials in 2026, starting with eye disease, and whole-body rejuvenation trials follow ..."
  // (14 Dec, Geoff: a real-looking body as medical imaging; the dot body stays reachable with body="old", p3b/Medical.tsx)
  {at: 240.1, end: 249.0, el: () => <MedFlags.Consumer>{(f) => f.body === 'old' ? <Body /> : <BodyReal opt={f.body} />}</MedFlags.Consumer>},
  // (14 Dec merge: Part Three now ends on the L88 coin callback, so J4's axis-to-ruler match is off; Ageing ends at L88; the Part Four
  // card cuts in with its ruler already up.)
  // "Slowing human ageing by a quarter would add something like fifteen years ... that payoff arrives after 2040." (holds 0.7 s past L87)
  {at: 249.0, end: L88_AT, el: (at) => <Ageing at={at} />},
  // L88 (14 Dec): "None of these cures arrives on its own. They come in the runs where the agreements were made before 2030." A quiet hold on
  // the film's coin: the approved Section C turn (public/sectionC/c12_coin.mp4, the same render, not regenerated), no text; the runs are
  // the simulation's, so the SIMULATION tag. (+2 s tail)
  // QA phase 0 (16 Dec): c12_coin.mp4 is 197 frames since the 14 Dec P1 pacing; this shot is 207, so it froze for its last 10 frames.
  // p3b/coin_l88.mp4 is the same cut of the same render, run on to 207 frames (tools/edit/coin_l88.py; frame 0 identical).
  {at: L88_AT, end: END_V03, el: () => <><Clip src="p3b/coin_l88.mp4" from={0} push={0.02} /><SimTag at={L88_AT} /></>},
];

// heart / body: which version of the two medical-imaging shots (14 Dec); defaults are the real-imaging versions
export const P3B: React.FC<{only?: number; heart?: 'old' | 'real'; body?: BodyOpt}> = ({only, heart = 'real', body = 'b'}) => <AbsoluteFill style={{background: '#000'}}>
  <MedFlags.Provider value={{heart, body}}>
  {SHOTS.map((sh, i) => { const a = Math.round(toNew(sh.at) * FPS), b = Math.round(toNew(sh.end) * FPS);   // cuts in live frames
    return (only === undefined || only === i) && <Sequence key={i} from={a} durationInFrames={b - a}><ShotStart.Provider value={a / FPS}>{sh.el(sh.at)}</ShotStart.Provider></Sequence>; })}
  </MedFlags.Provider>
</AbsoluteFill>;
