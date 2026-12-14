# Sparkle build: notes

The diff is `review/charts/sparkle_build.diff`: 29 files, 2 of them new (`lib/nightGround.ts`, `p7/data/langs_aes.json`).
- It was built on master 3e4300c. motion/src is unchanged since 5c10525.
- `git apply --check` is clean on a `git archive master motion/src` extract.
- `tsc --noEmit` is clean.
- Stills are in `review/charts/built/` (48 charts plus 1 extra METR frame), all at index frame and --scale=0.5.

## Approved looks
- **#92:** V3, the water-meter readout, is now the default. V1 and V2 can still be selected through the `desalVariant` prop.
- **#76, #93, #99 and #108:** these were already in main and are unchanged.
- **#112 languages:** endangerment now comes from Glottolog AES (CC BY 4.0).
  - Matched to langs.json by name and coordinates: 6,702 of 6,712 languages.
  - 4,082 are endangered (AES 2–5, threatened or worse), which is 61%.
  - Endangered dots turn gold (#FFD27A) on the "are endangered" cue; the other dots stay orange.
  - New key line: "gold: endangered · 4,082 of 6,712, about 6 in 10 (Glottolog)".
  - The narration's "more than 4 in 10" (Ethnologue) is still true. The caption credits both sources.
  - **Decision for Geoff:** keep the Glottolog figure on screen as well, or show only the narrated claim?

## Prototypes
- **#87 review volumes, #95 gravity wells, #97 CO₂ gas:** built as prototyped.
- **#36 Alaska dividend:** the area is now dark glossy crude, with a rainbow thin-film slick that drifts over time (screen blend, 0.62) and a sheen on the edge.
- **#47 malaria map:** the scale now runs from dried blood (#4E1418) to arterial red (#F03C3C), in 4 classes, with a fever glow. The legend uses the same steps.
- **#84 computing per watt:** each disc is a wafer of about 1,100 dies.
  - The powered dies cover AI's share of the world's power.
  - Exactly round(comp) of them are lit white, so lit dies are computation done.
  - Label: "1 lit die = all of today's AI computing".
- **#94 farmed animals:** each mark is now a battery cage: a steel frame with bars, a cold strip light, and a hen wedged in, wider than her cell. The tone is sober, with no gore. Label: "1 cage = 1 billion animals".
- **#98 global temperature:** the heat uses an ironbow thermal-camera ramp, with a stronger glow and a rising heat haze. The line and values are unchanged.
- **#111 people's leverage:** the curve is Gaussian-smoothed, and the band is filled with a crowd of People.tsx figures, with an ember gradient and a glowing top edge.
- **#19 odds strip (rethought):** 20 film coins (patina heads and tails), 1 coin = 5 points.
  - The first 2 turn to skulls for the 1-in-20; the rest keep spinning.
  - The bridge and airliner were lifted out of the subtitle band.

## The other plain charts (all built)
| # | What it became |
|---|---|
| 105 | removal-stage haze, plus a stone-textured removal area |
| 110 | the zones map now has a real night-lights ground. **Subtle under the zone tints.** |
| 113 | topographic relief shaded into the land |
| 117 | warm and cool heat fields under the gap lines |
| 118 | a stone-textured CO₂ band |
| 17 | heat-field fills under each fleet line. **Subtle.** |
| 27 | paper pages, with days crossed off by an ember slash |
| 28 | thermal blooms at the clusters |
| 29 | pulse rings around the lit stations |
| 31 | a paper calendar with slash strokes |
| 37 | metal ingots with a bevel and shadow |
| 4 | a heat area under the trend, brighter after the break |
| 42 | a spectrum strip under the axis, plus absorbed-light fill |
| 46 | mosquito silhouettes under the lines (1 per 0.8 per trap). **Small at 0.5x.** |
| 48 | a glow on the cleared field |
| 50 | a glow on the cleared field. **Border glitch fixed (see below).** |
| 53 | petri dishes, with future dishes in the cool colour |
| 58 | diary pages with ruled lines and pain strokes |
| 59 | candle lights with halo and flicker |
| 64 | the life-expectancy years fill, plus a glow |
| 65 | a glow pass on the lowest values |
| 66 | lit threads |
| 68 | enamel highlights on the life bars. **The still is taken at frame 6890, because main's L88 coin hold now covers 6935.** |
| 72 | city-light discs, each sector tinted |
| 73 | smoke texture inside the CO₂ areas |
| 82 | warm glow under the in-service cables, cool glow under the simulated routes |
| 91 | furnace glows at the plants |

- **#50 glitch:** the jagged brown border came from antialiased cells on the borders that belonged to neither country. Fixed with a two-pass neighbour fill before putImageData.
- **#20:** kept plain.
- **#3 METR:** the minds network under the frontier was added in 778ff82 ("climb minds fill") and is still in the code.
  - It is clearly visible earlier in the shot (`003_P1A_ChartMetr_network_t70.8.jpg`), but it is crushed at the index frame.
  - I recommend keeping the network, the film's signature, over the working-day slabs. No new build was needed.

## Small lifts
- **Yes, built:** #109 (glow piles), #33 (Pact column glow), #34 (heat fields), #49 (glow under the drive curve), #63 (glow on the edge), #69 (plume and hall glow), #75 (smoke in the gas/coal band), #86 (plasma glow behind the records).
- **#55:** not built.

## Technical
- **Canvas glows (#91, #28):** each is drawn into one offscreen canvas, then blurred once. Blurring each shape separately ran past the 33 s render timeout.
- **New helper `lib/nightGround.ts`:**
  - `useNightGround` reprojects earth-night.jpg once per key, with delayRender.
  - `useImageOnce` loads an image once for canvas use.
  - Canvases that use these must list the image in their useCanvas deps.
