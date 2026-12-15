# Sound-coverage inventory, film v8 (a director's pass, 15 Dec 2026)

Every shot of the film (296 shots, found by measuring picture changes on the film v7 720p; P7 times are on the v7 clock, add 2.29 s after
78.673 for v8), what covers it today, and where Astra would make it better. Built from review/astra/v8_graphics/segments.csv (all Astra
passes), sfx/light spotting (ElevenLabs light pass), music/spotting_v3.csv and a level check of the 33 returned WAVs.

## Summary (one screen)

| | Shots | Seconds | Status |
|---|---|---|---|
| Covered by Astra (graphics, B-roll, bursts, zips 11-13) | 228 | 1978 | |
| Designed or existing Astra features (cold open, coin, crescendo, actuator, panel, dawn close) | 33 | 233 | |
| Paper scenes: ElevenLabs paper/pen (Geoff's rule), camera moves only | 21 | 284 | |
| Static holds: silence or music is right | 11 | 83 | |
| Partly uncovered motion | 3 | 36 | |

| Proposal | Why | Status |
|---|---|---|
| Z12 chapter identity: one sound for the six Part cards | The film's structure should be heard: the same arrival and exit every time | **built**, zip 12 (2.0 MB) |
| Z13 graphics over footage + the P5 rush-hour street | Overlays are motion graphics too; the rush-hour footage (P5 80.25-89.33) had no sound at all | **built**, zip 13 (2.7 MB) |
| Z11 fusion features + v8 changes | The real plasma had no sound in any pass; seven shots changed after zips 1-10 | **built**, zip 11 (3.7 MB) |
| Mute the light pass where Astra covers | One sound world: 537 light-pass rows are now voiced by Astra | recommend (placement, no Astra) |
| Mute the light pass's ticks on text landings (33) | Astra was briefed "text is silent"; the light pass still ticks them: two languages | recommend (placement) |
| B-roll stem about -3 dB | B-roll beds measure p90 -35 dBFS against the graphics' -40: beds should sit under the graphics | recommend (mix, then contrast_check) |
| Paper-scene camera moves to Astra air (4 moves) | The last ElevenLabs whooshes in the film; one air family | proposed (after the paper-readability rework) |
| Room tone under code-built scenes | Cuts from footage beds to graphics drop to digital silence | **built** (Geoff: yes), zips 14-18, ROOM stem |
| Part One card chapter sound | R14 did not include it (Astra's note); all seven cards should match | **built**, zip 14 (reel R16, with the R14 reference) |
| Space shots: instrument and telemetry Foley | Real space is silent; only where an instrument is on screen (Dextre, lunar excavator) | proposed, low priority |
| R02-07 lattice re-do | Thinnest PART 1 return: 3 of 5 cues voiced (the lattice build and browser panel omitted) | proposed (only if it sounds thin in the mix) |
| The dawn close (P7 214-222.7) | The film's quietest emotional beat; the score carries it | keep music only (recommend) |
| B2 burst: a 7th tick on the cut in | The payoffs plan had 7; the package follows "no tick on the first frame" | decided: stays 6 (cold-open rule) |

Upload order for the new zips: 11, 12, 13 (each a separate Astra session; the WAV names are in each zip's RUN_THIS_PART.txt and below).

## Listen-check of the returns (33 WAVs: zips 1-10)
- PART 1 (106 segments): 520 of 537 Astra cues carry sound within their window (Astra's own report: 516 cue groups voiced, 21 omitted on
  purpose). Silent by design, as briefed: R02-01, R02-11, R02-16, R04-03, R05-13 (one-cue "or silence" segments). Thinnest with content:
  R02-07 (P2A 128.4, 5 cues, 3 voiced, active 0.16)
- PART 2 (4): every cue voiced. Bursts: 6 of 6 and 23 of 23 ticks present. B-roll (68 segments): beds present in 91 % of the time
  (median), all inside the shots, leaders and tails digitally silent, peaks at most -26.7 dBFS.
- Levels: graphics Foley p90 about -40 dBFS (sparse, peaks about -24); B-roll beds p90 about -35 dBFS (continuous). The beds are the
  louder layer on average: trim the B-roll stem about 3 dB, then run tools/edit/contrast_check.py with the music.
- Thin segments are few; no PART 1 re-do is urgent. R02-07 is the one to listen to first.

## Proposals in detail
1. **Chapter identity (zip 12, built).** The six Part cards (P2A, P3A, P4, P5, P6, P7) share one non-tonal identity: a deep, soft presence
   bloom on the arrival, nothing in the hold (the score plays the card's tone), a cooling exhale on the exit. The Part One card sits in the
   cold open (designed) and under the SECTION-A B-roll dissolve; it is left as it is. Section transitions inside Parts are cuts or match
   cuts already voiced by their neighbours (the coin match cuts are coin Foley; the P4 to P5 heat-vision lead is inside the ITER B-roll bed).
2. **Graphics over footage (zip 13, built).** The overlays were left silent by the "nothing over B-roll" rule, but they are graphics: the
   mosquito counter, scan line and detection boxes (P3B 13.0-17.4), the phone messages (P3B 86.5-89.3), "4,500x" over the wafer (P4
   191.7-193.6), and the Gap Ruler over the rush-hour street (P5 80.25-89.33), whose footage had no sound in any pass. Text-only overlays
   (medicine names, "carried down rivers", the grind ladder's numbers) stay silent.
3. **Transitions and whooshes.** Astra now voices every camera move in the graphics; the light pass still has its own whooshes and ticks
   there. Mute every light-pass row that events_all.csv marks `astra` (placement), and the light-pass ticks on text landings (marked
   `silent-text`), so text is silent everywhere as briefed. That leaves ElevenLabs with paper, highlighter, stamps, pens and typing only,
   plus four camera moves over paper pages (SECTION-A 58.02, 85.54, 91.24; P2A 146.52), proposed for Astra once the paper rework lands.
4. **Silent graphics.** Text, labels and numbers stay silent by design (the voice says them). The ballot, letter and question card: their
   paper and pen stay ElevenLabs; the card's words are text. Nothing else with motion is left silent (see the shot table).
5. **Space and scale.** The Moon, ISS, EPIC, LRO and JWST images are stills or slow archival footage: the B-roll pass gives them a very faint
   bed or silence (Astra states its call per shot). Instrument Foley would only be honest where an instrument is in frame: Dextre's arm
   (P7, real servo), the RASSOR excavator (P5), the solar-lens craft's pixel scan (graphics, already voiced). Proposed, low priority.
6. **The dawn close (P7 214.2-222.7): keep it music only.** It is the film's emotional landing; any Foley there would be the first thing
   the ear finds and would compete with the score's resolution. The newborn, meal and parliament footage after it has its B-roll beds.
7. **Room tone under code-built scenes (built, zips 14-18; Geoff said yes).** Footage now has beds, graphics have sparse Foley over digital silence, so a cut from a
   bed into a graphic drops to nothing. One neutral, near-inaudible room tone (Astra makes one 60 s loop; placement lays it at about
   -62 dBFS under graphics, crossfaded at cuts) would join them. It changes the film's dynamics, and silence is part of the house style, so
   it needs Geoff's listen first.
8. **P7 timing.** All P7 audio after 78.673 s (returned or not) is placed with `--shift review/v8/p7_vo_shift.json` (+2.291667 s). Inside
   the re-recorded sentence (P7 72.1-78.67) only the letter and card text changed: no re-cut (R02-16 is the silent question card).
   P6 temperature chart: no re-cut (its brief never mentions the removed haze).

9. **The three partly uncovered shots** (P3A 130.75 catalyst loop, P5 172.9 desalination tanks, P6 194.8 basalt specimen push): the
   uncovered parts are slow loops, holds between fills and a slow push on a photo; their events are voiced. No action.

## New zips (upload in this order, one Astra session each)

| Zip | Size | Reel | Contents | Return |
|---|---|---|---|---|
| review/astra/v8_graphics_part11.zip | 3.7 MB | R13_z11_1 (91 s, 8 segments) | NIF and tokamak plasma Foley features; P4 sodium cell and yard; reversed helicopter; P6 crusher and dust; re-cuts of R04-15 (Bet) and R04-17 (WhKg); the P7 sun-lens re-fit | R13_z11_1_part1.wav |
| review/astra/v8_graphics_part12.zip | 2.0 MB | R14_chapter1 (51 s, 6 segments) | Chapter identity: the six Part cards | R14_chapter1_part1.wav |
| review/astra/v8_graphics_part13.zip | 2.7 MB | R15_overlay1 (30 s, 4 segments) | Graphics over footage; the P5 rush-hour street | R15_overlay1_part1.wav |

Placement: zip 11 replaces earlier sound inside its windows; zips 12 and 13 add to it. One stem for the graphics and features
(`--batch PART1,PART2,BURSTS,Z11,Z12,Z13`), one for the B-roll beds (`--batch BROLL`), both with `--shift review/v8/p7_vo_shift.json`.

## Shot table
Coverage: share of the shot inside any Astra segment or an existing designed/Astra window. EL = ElevenLabs paper/pen rows in the shot.

| # | Section | Section s | Film (v7) | Len | On screen | Motion | Covered | Astra | Excluded / designed | EL paper/pen | Text ticks | Music | Astra would help? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | OPENING | 0.00-10.50 | 00:00:00 | 10.5 |  | 0.27 | 100 % | Astra B-roll | cold open (designed score + its own sound) |  | 0 | no | keep (designed or existing Astra feature) |
| 2 | OPENING | 10.50-12.88 | 00:10:12 | 2.4 |  | 6.3 | 100 % | Astra B-roll | cold open (designed score + its own sound) |  | 0 | no | keep (designed or existing Astra feature) |
| 3 | OPENING | 12.88-16.71 | 00:12:21 | 3.8 |  | 0.29 | 100 % | Astra B-roll | cold open (designed score + its own sound) |  | 0 | no | keep (designed or existing Astra feature) |
| 4 | OPENING | 16.71-20.42 | 00:16:17 | 3.7 |  | 2.0 | 100 % | Astra B-roll | cold open (designed score + its own sound) |  | 0 | no | keep (designed or existing Astra feature) |
| 5 | OPENING | 20.42-24.08 | 00:20:10 | 3.7 |  | 2.19 | 100 % | Astra B-roll | cold open (designed score + its own sound); cold-open coin flip (Astra) |  | 0 | no | keep (designed or existing Astra feature) |
| 6 | OPENING | 24.08-35.21 | 00:24:02 | 11.1 |  | 1.42 | 100 % |  | cold-open coin flip (Astra); cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 7 | OPENING | 35.21-35.50 | 00:35:05 | 0.3 |  | 0.44 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 8 | OPENING | 35.50-35.79 | 00:35:12 | 0.3 |  | 1.21 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 9 | OPENING | 35.79-36.08 | 00:35:19 | 0.3 |  | 0.38 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 10 | OPENING | 36.08-36.38 | 00:36:02 | 0.3 |  | 0.94 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 11 | OPENING | 36.38-36.62 | 00:36:09 | 0.2 |  | 0.77 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 12 | OPENING | 36.62-36.88 | 00:36:15 | 0.2 |  | 0.65 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 13 | OPENING | 36.88-37.29 | 00:36:21 | 0.4 |  | 11.78 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 14 | OPENING | 37.29-37.67 | 00:37:07 | 0.4 |  | 7.06 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 15 | OPENING | 37.67-38.00 | 00:37:16 | 0.3 |  | 13.88 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 16 | OPENING | 38.00-38.29 | 00:38:00 | 0.3 |  | 5.64 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 17 | OPENING | 38.29-38.54 | 00:38:07 | 0.2 |  | 5.73 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 18 | OPENING | 38.54-38.83 | 00:38:13 | 0.3 |  | 19.53 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 19 | OPENING | 38.83-48.96 | 00:38:20 | 10.1 |  | 1.26 | 100 % |  | cold open burst and title (designed) |  | 0 | no | keep (designed or existing Astra feature) |
| 20 | SECTION-A | 0.00-1.88 | 00:48:23 | 1.9 | teacher at the board (clip, under the Part One card dissolve) | 0.66 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 21 | SECTION-A | 1.88-3.50 | 00:50:20 | 1.6 | production line clip | 2.09 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 22 | SECTION-A | 3.50-5.63 | 00:52:11 | 2.1 | welder clip, sparks | 1.46 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 23 | SECTION-A | 5.63-50.71 | 00:54:14 | 45.1 | voxels pour in 1 -> 1,000 as the camera pulls back (Powers of Ten) | 0.59 | 71 % | Astra B-roll; Astra P1 |  | paper_slide | 0 | yes | covered |
| 24 | SECTION-A | 50.71-63.17 | 01:39:16 | 12.5 | cut to the METR pages on the dark table | 2.82 | 3 % | Astra P1 |  | air_whoosh,hl_stroke,paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 25 | SECTION-A | 63.17-73.29 | 01:52:03 | 10.1 | measured points arrive one by one, the readout ticking up | 0.18 | 86 % | Astra P1 |  | paper_slide | 0 | yes | covered |
| 26 | SECTION-A | 73.29-79.88 | 02:02:06 | 6.6 | METR report page on the table | 3.87 | 8 % | Astra P1 |  | hl_stroke,paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 27 | SECTION-A | 79.88-84.04 | 02:08:20 | 4.2 | cut to the AECI chart: points appear | 0.06 | 69 % | Astra P1 |  | paper_slide | 0 | yes | covered |
| 28 | SECTION-A | 84.04-91.42 | 02:13:00 | 7.4 | cut to Anthropic report cover | 5.8 | 0 % |  |  | air_whoosh,hl_stroke,paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 29 | SECTION-A | 91.42-95.00 | 02:20:09 | 3.6 | camera moves to p.15 | 7.25 | 6 % | Astra P1 |  | air_whoosh,hl_stroke | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 30 | SECTION-A | 95.00-104.13 | 02:23:23 | 9.1 | code-share ranges and points appear | 0.03 | 63 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 31 | SECTION-A | 104.13-108.96 | 02:33:02 | 4.8 | data campus aerial (clip) | 1.13 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 32 | SECTION-A | 108.96-111.17 | 02:37:22 | 2.2 | real server aisle (supplied clip F32) | 2.19 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 33 | SECTION-A | 111.17-122.42 | 02:40:03 | 11.2 | two pace dials and the calendar appear, hands start turning | 0.37 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 34 | SECTION-A | 122.42-142.50 | 02:51:09 | 20.1 | copies spread chip to chip across the field | 0.57 | 98 % | Astra P1 | crescendo (Astra) |  | 0 | no | keep (designed or existing Astra feature) |
| 35 | SECTION-A | 142.50-153.00 | 03:11:11 | 10.5 | SINGULARITY handwritten in marker on the Good page (GoodCard.tsx; write-on starts 151.21 s) | 1.24 | 100 % |  | crescendo (Astra) |  | 0 | no | keep (designed or existing Astra feature) |
| 36 | SECTION-A | 153.00-163.13 | 03:21:23 | 10.1 |  | 0.65 | 100 % |  | crescendo (Astra) |  | 0 | no | keep (designed or existing Astra feature) |
| 37 | SECTION-A | 163.13-166.88 | 03:32:02 | 3.8 |  | 0.26 | 100 % |  | crescendo (Astra) |  | 0 | no | keep (designed or existing Astra feature) |
| 38 | SECTION-B | 0.00-41.08 | 03:35:20 | 41.1 | the data-centre hall photo (approved still) before the wireframe draws over it | 0.25 | 96 % | Astra B-roll; Astra P1; Astra P2 |  |  | 1 | yes | covered |
| 39 | SECTION-B | 41.08-64.58 | 04:16:22 | 23.5 | the data-centre hall photo (approved still) before the wireframe draws over it | 0.96 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 40 | SECTION-B | 64.58-128.12 | 04:40:10 | 63.5 | the machines' ink voxels fill a cube beside the humans | 0.63 | 61 % | Astra P1 |  | paper_slide | 3 | yes | covered |
| 41 | SECTION-C | 0.00-2.79 | 05:43:23 | 2.8 | steel hall (clip) | 2.88 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 42 | SECTION-C | 2.79-6.50 | 05:46:18 | 3.7 | yellow robot arms assembling (clip) | 1.65 | 100 % | Astra B-roll | actuator (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 43 | SECTION-C | 6.50-11.25 | 05:50:11 | 4.8 | power plant at sunset (clip) | 1.49 | 100 % |  | actuator (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 44 | SECTION-C | 11.25-21.79 | 05:55:05 | 10.5 | real car body shop (clip) before it shrinks | 1.41 | 62 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 45 | SECTION-C | 21.79-29.29 | 06:05:18 | 7.5 | cut to the voxel stadium; Apollo turntable rises in | 0.14 | 59 % | Astra B-roll; Astra P1 |  |  | 1 | yes | static hold: no (silence or music is right) |
| 46 | SECTION-C | 29.29-36.42 | 06:13:06 | 7.1 | Unitree humanoids on a parts line (clip) | 1.24 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 47 | SECTION-C | 36.42-42.08 | 06:20:09 | 5.7 | container port aerial (clip) | 2.08 | 100 % | Astra B-roll; Astra P2 |  |  | 0 | yes | covered |
| 48 | SECTION-C | 42.08-78.21 | 06:26:01 | 36.1 | the humanoid's joint rings light | 0.15 | 91 % | Astra B-roll; Astra P1; Astra P2 |  |  | 1 | yes | covered |
| 49 | SECTION-C | 78.21-84.33 | 07:02:04 | 6.1 | house foundation pour, drone (clip) | 1.67 | 100 % | Astra B-roll; Astra P2 |  |  | 0 | yes | covered |
| 50 | SECTION-C | 84.33-110.71 | 07:08:07 | 26.4 | a haze of possible answers covers the odds strip | 0.3 | 100 % | Astra B-roll; Astra P2 | coin (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 51 | P2A | 0.00-67.42 | 07:34:16 | 67.4 | "2027" lands on the year line | 0.54 | 86 % | Astra P1; Astra z12 |  | paper_slide | 2 | yes | covered |
| 52 | P2A | 67.42-79.46 | 08:42:02 | 12.0 | cut to the Alignment Risk Update cover on the table | 2.05 | 54 % | Astra P1 |  | hl_stroke,paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 53 | P2A | 79.46-92.46 | 08:54:03 | 13.0 | a tentacle reaches into the successor's training plan | 0.69 | 44 % | Astra P1 |  | hl_stroke,stamp | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 54 | P2A | 92.46-97.42 | 09:07:03 | 5.0 | mini burst of real photographs (ransom screen, markets, ... the bomb) | 1.47 | 7 % | Astra bursts |  | hl_stroke,paper_slide | 0 | no | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 55 | P2A | 97.42-97.96 | 09:12:02 | 0.5 | mini burst of real photographs (ransom screen, markets, ... the bomb) | 0.86 | 100 % | Astra bursts |  |  | 0 | no | covered |
| 56 | P2A | 97.96-98.38 | 09:12:15 | 0.4 |  | 0.44 | 100 % | Astra bursts |  |  | 0 | no | covered |
| 57 | P2A | 98.38-99.21 | 09:13:01 | 0.8 |  | 1.51 | 100 % | Astra bursts |  |  | 0 | no | covered |
| 58 | P2A | 99.21-99.50 | 09:13:21 | 0.3 |  | 0.6 | 100 % | Astra bursts |  |  | 0 | no | covered |
| 59 | P2A | 99.50-99.83 | 09:14:04 | 0.3 |  | 1.7 | 100 % | Astra bursts |  |  | 0 | no | covered |
| 60 | P2A | 99.83-100.46 | 09:14:12 | 0.6 |  | 2.0 | 100 % | Astra P1; Astra bursts |  |  | 0 | no | covered |
| 61 | P2A | 100.46-107.88 | 09:15:03 | 7.4 | park footage | 0.12 | 100 % | Astra B-roll; Astra P1; Astra bursts |  |  | 0 | no | covered |
| 62 | P2A | 107.88-112.17 | 09:22:13 | 4.3 | park footage | 0.19 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 63 | P2A | 112.17-119.46 | 09:26:20 | 7.3 | axis and today; threads leave the today knot | 0.5 | 73 % | Astra B-roll; Astra P1 |  | paper_slide | 2 | no | covered |
| 64 | P2A | 119.46-136.13 | 09:34:03 | 16.7 | the lattice papers on the table | 1.38 | 47 % | Astra P1 |  | hl_stroke,paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 65 | P2A | 136.13-138.92 | 09:50:19 | 2.8 | power grid footage | 0.0 | 57 % | Astra B-roll; Astra P1 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 66 | P2A | 138.92-141.63 | 09:53:14 | 2.7 | power grid footage | 0.48 | 100 % | Astra B-roll |  | paper_slide | 0 | yes | covered |
| 67 | P2A | 141.63-168.92 | 09:56:07 | 27.3 | the government statement on the table | 3.75 | 12 % | Astra B-roll; Astra P1 |  | air_whoosh,hl_stroke,paper_slide,tick_soft | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 68 | P2A | 168.92-193.00 | 10:23:14 | 24.1 | the design engine on black | 0.31 | 100 % | Astra P1 |  | stamp | 0 | yes | covered |
| 69 | P2A | 193.00-196.21 | 10:47:16 | 3.2 | C2 screen on real terrain, units, swarms launch | 0.83 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 70 | P2A | 196.21-201.13 | 10:50:21 | 4.9 | seabed arrays and cable sensing switch on | 0.21 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 71 | P2A | 201.13-210.00 | 10:55:19 | 8.9 | one synthetic presenter recast across many feeds | 0.43 | 86 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 72 | P2A | 210.00-215.83 | 11:04:16 | 5.8 | Perdix swarm release, real DoD footage | 2.78 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 73 | P2A | 215.83-219.71 | 11:10:12 | 3.9 | Global Hawk landing, NASA footage | 2.92 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 74 | P2A | 219.71-226.58 | 11:14:09 | 6.9 | the rival's link snaps to a machine mind | 0.14 | 96 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 75 | P2B | 0.00-11.13 | 11:21:06 | 11.1 | the capability tree grows out of the node network | 0.11 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 76 | P2B | 11.13-15.00 | 11:32:09 | 3.9 | White House, Commerce, power plant, Pentagon (footage and photos) | 0.28 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 77 | P2B | 15.00-18.67 | 11:36:06 | 3.7 |  | 0.4 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 78 | P2B | 18.67-20.67 | 11:39:22 | 2.0 |  | 0.35 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 79 | P2B | 20.67-23.71 | 11:41:22 | 3.0 |  | 0.04 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 80 | P2B | 23.71-32.04 | 11:44:23 | 8.3 | the node tree fans into five branches toward the danger line | 0.09 | 100 % | Astra B-roll; Astra P1 |  | type_soft | 0 | yes | covered |
| 81 | P2B | 32.04-45.04 | 11:53:07 | 13.0 | R&D Risk Update cover on the table | 1.94 | 72 % | Astra P1 |  | hl_stroke,paper_slide | 0 | yes | covered |
| 82 | P2B | 45.04-60.96 | 12:06:07 | 15.9 | two rows of month pages on one scale | 0.06 | 97 % | Astra P1 |  |  | 0 | yes | covered |
| 83 | P2B | 60.96-73.50 | 12:22:05 | 12.5 | loose blank sheets drift on black | 1.12 | 4 % | Astra P1 |  | paper_slide,stamp | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 84 | P2B | 73.50-87.67 | 12:34:18 | 14.2 | a hard light sweeps across the chip out of black (photo on a tilted plane) | 0.23 | 53 % | Astra P1 |  | pulse_low | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 85 | P2B | 87.67-99.42 | 12:48:22 | 11.8 | world map of real clusters | 0.05 | 73 % | Astra P1 |  |  | 0 | yes | covered |
| 86 | P2B | 99.42-142.92 | 13:00:16 | 43.5 | streams leave a data centre and pass the measuring line | 0.13 | 84 % | Astra P1 |  | paper_slide,stamp | 0 | yes | covered |
| 87 | P2B | 142.92-148.00 | 13:44:04 | 5.1 | R&D Risk Update p.21 on the table | 0.6 | 15 % | Astra B-roll; Astra P1 |  | hl_stroke,paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 88 | P2B | 148.00-153.25 | 13:49:06 | 5.2 | longer list: Frontier hall, Capitol, lab, grids and water, launch control (photos and footage) | 0.29 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 89 | P2B | 153.25-156.83 | 13:54:12 | 3.6 |  | 0.04 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 90 | P2B | 156.83-159.42 | 13:58:02 | 2.6 |  | 4.67 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 91 | P2B | 159.42-163.67 | 14:00:16 | 4.2 |  | 0.76 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 92 | P2B | 163.67-167.71 | 14:04:22 | 4.0 |  | 0.34 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 93 | P2B | 167.71-203.58 | 14:08:23 | 35.9 | north-polar Pact map; hubs glow alone | 0.15 | 69 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 94 | P2B | 203.58-210.00 | 14:44:20 | 6.4 | the gap ruler 2026-2032 | 0.06 | 25 % | Astra P1 |  |  | 1 | yes | static hold: no (silence or music is right) |
| 95 | P2B | 210.00-214.25 | 14:51:06 | 4.2 | road crew, cashiers, box sealer; refinery and oil field (footage) | 0.31 | 34 % | Astra B-roll; Astra P1 |  | paper_slide | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 96 | P2B | 214.25-216.71 | 14:55:12 | 2.5 | road crew, cashiers, box sealer; refinery and oil field (footage) | 4.29 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 97 | P2B | 216.71-218.67 | 14:57:23 | 2.0 |  | 3.27 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 98 | P2B | 218.67-221.92 | 14:59:22 | 3.2 |  | 1.4 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 99 | P2B | 221.92-225.00 | 15:03:04 | 3.1 |  | 0.54 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 100 | P2B | 225.00-230.00 | 15:06:06 | 5.0 |  | 2.52 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 101 | P2B | 230.00-239.08 | 15:11:06 | 9.1 | the ruler returns: one 100% area of all work hours | 0.12 | 84 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 102 | P2B | 239.08-263.46 | 15:20:08 | 24.4 | preschool teacher; Juneau (footage) | 0.17 | 56 % | Astra B-roll; Astra P1 |  | paper_slide,stamp | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 103 | P2B | 263.46-268.67 | 15:44:17 | 5.2 | preschool teacher; Juneau (footage) | 1.92 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 104 | P2B | 268.67-273.21 | 15:49:22 | 4.5 |  | 0.46 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 105 | P2B | 273.21-286.04 | 15:54:11 | 12.8 | the Alaska dividend line draws year by year, a dot per payment | 0.15 | 68 % | Astra B-roll; Astra P1 |  | paper_slide | 0 | yes | covered |
| 106 | P2B | 286.04-296.71 | 16:07:07 | 10.7 | the charter, every clause written | 0.01 | 5 % | Astra P1 |  | paper_slide,pen_sign,stamp,tick_soft | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 107 | P2B | 296.71-304.67 | 16:17:23 | 8.0 | first light: the terminator sweeps west over the Pacific | 0.07 | 39 % | Astra P1 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 108 | P2B | 304.67-312.42 | 16:25:22 | 7.8 |  | 1.94 | 100 % |  | coin (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 109 | P3A | 0.00-88.17 | 16:33:16 | 88.2 | La Palma observatory over the cloud sea (time-lapse footage) | 0.29 | 71 % | Astra B-roll; Astra P1; Astra z12 |  |  | 4 | yes | covered |
| 110 | P3A | 88.17-96.13 | 18:01:20 | 8.0 | pipetting robot in an automated lab (Pixabay footage) | 1.17 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 111 | P3A | 96.13-105.29 | 18:09:19 | 9.2 | generated still of four specimens (battery, magnet, membrane, tile), light lands on each | 0.12 | 97 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 112 | P3A | 105.29-115.79 | 18:18:23 | 10.5 | generated still of four specimens (battery, magnet, membrane, tile), light lands on each | 0.11 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 113 | P3A | 115.79-130.75 | 18:29:11 | 15.0 | dilution refrigerator photo, crane down its stages | 2.43 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 114 | P3A | 130.75-142.08 | 18:44:10 | 11.3 | catalyst surface in: molecules land and bonds snap (loop under shot) | 0.63 | 47 % | Astra P1 |  |  | 0 | yes | candidate: partly uncovered motion (see proposals) |
| 115 | P3A | 142.08-153.83 | 18:55:18 | 11.8 | frame splits: real heart cells left, virtual cell right | 1.59 | 80 % | Astra P1 |  |  | 1 | no | covered |
| 116 | P3A | 153.83-204.38 | 19:07:12 | 50.5 | 24 drug vials slide into the trial row | 0.24 | 59 % | Astra B-roll; Astra P1 |  | stamp_run | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 117 | P3A | 204.38-207.54 | 19:58:01 | 3.2 | brain-implant speech decoding clip (Willett 2023) | 1.27 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 118 | P3A | 207.54-215.21 | 20:01:05 | 7.7 | paralysed patient walking with a spinal implant (Lorach 2023) | 0.36 | 88 % | Astra B-roll |  |  | 0 | yes | covered |
| 119 | P3B | 0.00-12.58 | 20:08:21 | 12.6 | malaria-infected red blood cell, SEM still (held) | 0.06 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 120 | P3B | 12.58-13.75 | 20:21:11 | 1.2 | Debug footage: larval tray, adult emerging, cage of millions | 2.68 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | yes | covered |
| 121 | P3B | 13.75-15.33 | 20:22:15 | 1.6 |  | 7.28 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | yes | covered |
| 122 | P3B | 15.33-16.33 | 20:24:05 | 1.0 |  | 6.06 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | yes | covered |
| 123 | P3B | 16.33-18.50 | 20:25:05 | 2.2 | release tube in a street (F09c) | 11.28 | 62 % | Astra B-roll; Astra z13 |  |  | 0 | yes | covered |
| 124 | P3B | 18.50-20.08 | 20:27:09 | 1.6 | release tube in a street (F09c) | 1.64 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 125 | P3B | 20.08-23.58 | 20:28:23 | 3.5 | Fresno 2018 trap chart: both season lines draw | 0.17 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 126 | P3B | 23.58-32.17 | 20:32:11 | 8.6 | malaria burden fills the world map, heaviest first | 0.13 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 127 | P3B | 32.17-40.21 | 20:41:01 | 8.0 | two DNA helices spin in | 0.14 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 128 | P3B | 40.21-45.79 | 20:49:02 | 5.6 | back to the push-back map, simulation moved on | 0.12 | 81 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 129 | P3B | 45.79-48.08 | 20:54:16 | 2.3 | children at school (Pixabay) | 2.8 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 130 | P3B | 48.08-54.46 | 20:56:23 | 6.4 | TB bacterium SEM, then the pill calendar card | 0.48 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 131 | P3B | 54.46-60.79 | 21:03:08 | 6.3 | a busy clinic (Pixabay footage) | 0.24 | 80 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 132 | P3B | 60.79-72.33 | 21:09:16 | 11.5 | a busy clinic (Pixabay footage) | 2.52 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 133 | P3B | 72.33-86.67 | 21:21:05 | 14.3 | generated bedside still at 3 a.m. (phone screen in code) | 0.46 | 77 % | Astra B-roll; Astra P1; Astra z13 |  | paper_riffle,paper_slide,phone_tap | 0 | yes | covered |
| 134 | P3B | 86.67-91.42 | 21:35:13 | 4.8 | generated bedside still at 3 a.m. (phone screen in code) | 0.49 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | yes | covered |
| 135 | P3B | 91.42-102.92 | 21:40:07 | 11.5 | watch and skin patch drawn in | 0.1 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 136 | P3B | 102.92-110.17 | 21:51:19 | 7.2 | wastewater sensor sites land across the world map | 0.04 | 59 % | Astra B-roll; Astra P1 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 137 | P3B | 110.17-115.42 | 21:59:01 | 5.2 | air-handling units on a roof (photo) | 0.44 | 98 % | Astra B-roll |  |  | 0 | yes | covered |
| 138 | P3B | 115.42-118.71 | 22:04:07 | 3.3 | two consultation clips | 0.48 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 139 | P3B | 118.71-122.04 | 22:07:14 | 3.3 |  | 0.69 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 140 | P3B | 122.04-129.38 | 22:10:22 | 7.3 | endometriosis histology slide, slow push | 0.97 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 141 | P3B | 129.38-151.04 | 22:18:06 | 21.7 | calendar grid of ten years appears | 0.23 | 82 % | Astra B-roll; Astra P1 |  | stamp | 0 | yes | covered |
| 142 | P3B | 151.04-152.08 | 22:39:22 | 1.0 | screening smear panel slides in | 1.3 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 143 | P3B | 152.08-165.08 | 22:40:23 | 13.0 | real angiogram and head CT (ring finds each lesion in code) | 0.35 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 144 | P3B | 165.08-167.67 | 22:53:23 | 2.6 | blood-pressure cuff clip | 1.52 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 145 | P3B | 167.67-178.38 | 22:56:13 | 10.7 | 100 blood-pressure readings come up | 0.68 | 100 % | Astra B-roll; Astra P1; Astra P2 |  |  | 0 | no | covered |
| 146 | P3B | 178.38-206.79 | 23:07:06 | 28.4 | camera arrives at panel 1 (Mar 2032 cholesterol); year tag lands | 2.69 | 99 % | Astra P2 |  |  | 0 | yes | covered |
| 147 | P3B | 206.79-227.17 | 23:35:16 | 20.4 | deaths-averted rate draws dashed from today | 0.08 | 99 % | Astra P1 |  |  | 1 | yes | covered |
| 148 | P3B | 227.17-236.08 | 23:56:01 | 8.9 | map of life expectancy: lowest countries light up | 0.07 | 18 % | Astra B-roll; Astra P1 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 149 | P3B | 236.08-248.71 | 24:04:23 | 12.6 | elderly people (Pixabay footage) | 1.4 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 150 | P3B | 248.71-284.83 | 24:17:14 | 36.1 | mouse's life ruler grows to 124 weeks | 0.27 | 95 % | Astra B-roll; Astra P1 | coin (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 151 | P4 | 0.00-9.58 | 24:53:17 | 9.6 | power lines and plants clip | 0.84 | 100 % | Astra B-roll; Astra P1; Astra z12 |  |  | 0 | yes | covered |
| 152 | P4 | 9.58-40.08 | 25:03:07 | 30.5 | generated gas-turbine campus still (heat shimmer in code) | 0.66 | 87 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 153 | P4 | 40.08-48.08 | 25:33:19 | 8.0 | generated gas-turbine campus still (heat shimmer in code) | 0.24 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 154 | P4 | 48.08-51.33 | 25:41:19 | 3.2 | thermal aerial of a gas plant stack (PBS Terra) | 0.58 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 155 | P4 | 51.33-71.58 | 25:45:01 | 20.2 | modern solar panel footage | 0.04 | 89 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 156 | P4 | 71.58-76.50 | 26:05:07 | 4.9 | modern solar panel footage | 2.22 | 100 % | Astra B-roll | solar panel (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 157 | P4 | 76.50-99.71 | 26:10:05 | 23.2 | solar capacity area draws 2011-2026 | 0.14 | 94 % | Astra B-roll; Astra P1 | solar panel (Astra) |  | 1 | yes | keep (designed or existing Astra feature) |
| 158 | P4 | 99.71-107.50 | 26:33:10 | 7.8 | LUMI robot laying solar panels (Luminous Robotics footage) | 2.29 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 159 | P4 | 107.50-112.08 | 26:41:05 | 4.6 | solar field footage | 0.69 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 160 | P4 | 112.08-120.17 | 26:45:19 | 8.1 | map of Europe in; terminator starts sweeping | 0.5 | 95 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 161 | P4 | 120.17-126.38 | 26:53:21 | 6.2 | sodium battery storage still (held) | 0.07 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 162 | P4 | 126.38-131.67 | 27:00:02 | 5.3 | today's 30 dots fill the cell | 0.06 | 83 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 163 | P4 | 131.67-133.71 | 27:05:09 | 2.0 | electric long-haul truck photo, slow push | 0.51 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 164 | P4 | 133.71-136.71 | 27:07:10 | 3.0 | humanoid robot carrying totes (GXO time-lapse) | 2.84 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 165 | P4 | 136.71-145.63 | 27:10:10 | 8.9 | world sunlight map warms up | 0.12 | 56 % | Astra B-roll; Astra P1 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 166 | P4 | 145.63-156.00 | 27:19:08 | 10.4 | 80 million km of new cable unrolls (Earth to Sun scale) | 0.02 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 167 | P4 | 156.00-169.96 | 27:29:17 | 14.0 | locator and SunZia timeline (17 years) draw | 0.56 | 76 % | Astra B-roll; Astra P1 |  | paper_riffle,pen_write | 0 | yes | covered |
| 168 | P4 | 169.96-175.08 | 27:43:16 | 5.1 | transformer convoy (HappyWan clip) | 0.74 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 169 | P4 | 175.08-180.63 | 27:48:19 | 5.5 | solid-state transformer assembly line (HappyWan clip) | 0.23 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 170 | P4 | 180.63-182.50 | 27:54:08 | 1.9 | pilotless helicopter stringing lines (HappyWan clip) | 0.24 | 100 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 171 | P4 | 182.50-189.42 | 27:56:05 | 6.9 | real HVDC links draw across Europe and Asia | 0.03 | 96 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 172 | P4 | 189.42-196.83 | 28:03:03 | 7.4 | real wafer photo, slow push | 0.68 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | no | covered |
| 173 | P4 | 196.83-219.50 | 28:10:13 | 22.7 | blocks jitter among spots on the die and snap into place | 0.78 | 84 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 174 | P4 | 219.50-225.67 | 28:33:05 | 6.2 | wafer discs: powered dies light up year by year to 2040 | 0.14 | 55 % | Astra P1 |  |  | 0 | no | static hold: no (silence or music is right) |
| 175 | P4 | 225.67-236.88 | 28:39:09 | 11.2 | today's chip gates radiate heat | 0.24 | 56 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 176 | P4 | 236.88-240.67 | 28:50:14 | 3.8 | National Ignition Facility target bay clip | 1.11 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 177 | P4 | 240.67-243.17 | 28:54:09 | 2.5 | sea footage | 0.88 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 178 | P4 | 243.17-245.58 | 28:56:21 | 2.4 | lithium metal photo | 0.43 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 179 | P4 | 245.58-252.00 | 28:59:07 | 6.4 | thermometer rises to 150 million C beside the plasma (overlay) | 5.55 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 180 | P4 | 252.00-262.08 | 29:05:17 | 10.1 | network controller reads sensors and sets coil currents; plasma changes shape | 0.16 | 93 % | Astra P1 |  |  | 0 | yes | covered |
| 181 | P4 | 262.08-270.04 | 29:15:19 | 8.0 | ITER pit construction time-lapse | 0.02 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 182 | P4 | 270.04-278.33 | 29:23:18 | 8.3 | ITER pit construction time-lapse | 0.22 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 183 | P5 | 0.00-14.42 | 29:32:01 | 14.4 | tower going up, crew fitting facade panels | 1.27 | 100 % | Astra B-roll; Astra z12 |  |  | 0 | yes | covered |
| 184 | P5 | 14.42-25.13 | 29:46:11 | 10.7 | Jebel Ali port and free zone from the ISS | 0.15 | 88 % | Astra B-roll; Astra P1 |  | pen_write | 3 | no | covered |
| 185 | P5 | 25.13-30.46 | 29:57:04 | 5.3 | Jebel Ali port and free zone from the ISS | 0.29 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 186 | P5 | 30.46-36.67 | 30:02:12 | 6.2 | satellite swath pass sweeps in ("rules") | 0.9 | 82 % | Astra B-roll; Astra P1 |  |  | 0 | no | covered |
| 187 | P5 | 36.67-44.21 | 30:08:17 | 7.5 | 5-axis machining centre cutting a railway wheel | 0.7 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 188 | P5 | 44.21-48.29 | 30:16:06 | 4.1 | technician wiring a control cabinet | 0.72 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 189 | P5 | 48.29-51.00 | 30:20:08 | 2.7 | technicians | 0.44 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 190 | P5 | 51.00-61.08 | 30:23:01 | 10.1 | year 1: cool halls rise on the plot of people's work (6 halls) | 0.11 | 96 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 191 | P5 | 61.08-69.33 | 30:33:03 | 8.2 | housing estate construction site | 0.63 | 84 % | Astra B-roll; Astra P1 |  |  | 1 | yes | covered |
| 192 | P5 | 69.33-80.25 | 30:41:09 | 10.9 | housing estate construction site | 0.21 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | yes | covered |
| 193 | P5 | 80.25-89.33 | 30:52:07 | 9.1 | Gap Ruler fades in over rush-hour footage | 8.29 | 100 % | Astra B-roll; Astra z13 |  |  | 0 | no | covered |
| 194 | P5 | 89.33-91.83 | 31:01:09 | 2.5 | office workers | 2.75 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 195 | P5 | 91.83-95.79 | 31:03:21 | 4.0 | robot unloading a container | 1.69 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 196 | P5 | 95.79-101.25 | 31:07:20 | 5.5 | courier | 11.21 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 197 | P5 | 101.25-109.75 | 31:13:07 | 8.5 | a carer at work | 0.58 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 198 | P5 | 109.75-115.75 | 31:21:19 | 6.0 | steelworks | 0.12 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 199 | P5 | 115.75-124.79 | 31:27:19 | 9.0 | molten iron pour | 0.16 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 200 | P5 | 124.79-136.58 | 31:36:20 | 11.8 | cement works | 0.59 | 99 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 201 | P5 | 136.58-140.08 | 31:48:15 | 3.5 | cement works | 0.03 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 202 | P5 | 140.08-154.54 | 31:52:03 | 14.5 | world map: every steel plant appears; steel's CO2 share lands | 0.12 | 68 % | Astra B-roll; Astra P1 |  |  | 1 | yes | covered |
| 203 | P5 | 154.54-166.63 | 32:06:14 | 12.1 | modular chemical plant (HappyWan clip) | 0.2 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 204 | P5 | 166.63-172.92 | 32:18:16 | 6.3 | water | 1.27 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 205 | P5 | 172.92-190.21 | 32:24:23 | 17.3 | seawater tank bar fills to its price (best plants today: 36.5 c); brass gauge settles | 0.64 | 47 % | Astra B-roll; Astra P1 |  |  | 1 | yes | candidate: partly uncovered motion (see proposals) |
| 206 | P5 | 190.21-197.33 | 32:42:06 | 7.1 | Almeria greenhouses from the ISS / Landsat | 0.03 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 207 | P5 | 197.33-198.38 | 32:49:09 | 1.0 |  | 0.8 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 208 | P5 | 198.38-206.33 | 32:50:10 | 8.0 | future coast (Midjourney still) | 0.17 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 209 | P5 | 206.33-210.50 | 32:58:09 | 4.2 | robotic rail laying | 0.72 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 210 | P5 | 210.50-215.29 | 33:02:13 | 4.8 | shipyard | 0.49 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 211 | P5 | 215.29-220.75 | 33:07:08 | 5.5 | shredded circuit boards | 0.19 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 212 | P5 | 220.75-226.46 | 33:12:19 | 5.7 | fermentation lab | 0.11 | 97 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 213 | P5 | 226.46-234.58 | 33:18:12 | 8.1 | fermentation lab | 0.92 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 214 | P5 | 234.58-243.38 | 33:26:15 | 8.8 | fermentation tanks | 0.16 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 215 | P5 | 243.38-245.00 | 33:35:10 | 1.6 | cell culture | 1.49 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 216 | P5 | 245.00-248.21 | 33:37:01 | 3.2 | cultured meat in a pan | 2.25 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 217 | P5 | 248.21-252.21 | 33:40:06 | 4.0 | feedlot (F30) | 0.61 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 218 | P5 | 252.21-254.54 | 33:44:06 | 2.3 | sorghum in sun, drip irrigation | 0.15 | 77 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 219 | P5 | 254.54-256.54 | 33:46:14 | 2.0 | sorghum in sun, drip irrigation | 2.45 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 220 | P5 | 256.54-263.75 | 33:48:14 | 7.2 | Artemis II launch | 0.34 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 221 | P5 | 263.75-267.75 | 33:55:19 | 4.0 | Artemis II launch | 0.13 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 222 | P5 | 267.75-273.08 | 33:59:19 | 5.3 | Orion and the Moon | 0.03 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 223 | P5 | 273.08-282.75 | 34:05:03 | 9.7 | lunar south pole LRO mosaic | 0.28 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 224 | P5 | 282.75-291.50 | 34:14:19 | 8.8 | Earth's gravity well draws down (62.6 MJ/kg) | 0.06 | 92 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 225 | P5 | 291.50-294.79 | 34:23:13 | 3.3 | RASSOR excavator test | 0.18 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 226 | P5 | 294.79-301.88 | 34:26:20 | 7.1 | lunar mass driver (HappyWan clip) | 0.17 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 227 | P5 | 301.88-307.38 | 34:33:22 | 5.5 | tug and depot still | 0.17 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 228 | P5 | 307.38-312.13 | 34:39:10 | 4.8 | servicer closes on a tumbling spent stage | 0.24 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 229 | P5 | 312.13-318.58 | 34:44:04 | 6.5 | demonstration satellite appears | 1.54 | 75 % | Astra P1 |  |  | 0 | yes | covered |
| 230 | P6 | 0.00-8.88 | 34:50:15 | 8.9 | the camera pulls straight back off the card into an orbit of the disc | 0.87 | 100 % | Astra P1; Astra z12 |  |  | 0 | yes | covered |
| 231 | P6 | 8.88-68.46 | 34:59:12 | 59.6 | emissions history line draws 1850 to 2025 | 0.19 | 74 % | Astra B-roll; Astra P1 |  |  | 3 | yes | covered |
| 232 | P6 | 68.46-72.79 | 35:59:02 | 4.3 | street footage | 10.65 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 233 | P6 | 72.79-82.33 | 36:03:10 | 9.5 | ocean current | 0.65 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 234 | P6 | 82.33-94.42 | 36:12:23 | 12.1 | AI weather mesh passes signals at each 6-hour tick | 1.83 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 235 | P6 | 94.42-103.54 | 36:25:01 | 9.1 | coral nursery | 0.08 | 94 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 236 | P6 | 103.54-108.96 | 36:34:04 | 5.4 | coral nursery | 0.66 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 237 | P6 | 108.96-118.92 | 36:39:14 | 10.0 | forestry machines chipping thinned wood | 0.32 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 238 | P6 | 118.92-127.08 | 36:49:13 | 8.2 | 787 contrails | 0.66 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 239 | P6 | 127.08-130.38 | 36:57:17 | 3.3 | Earth limb | 0.16 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 240 | P6 | 130.38-138.96 | 37:01:00 | 8.6 | Pinatubo eruption column | 0.0 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 241 | P6 | 138.96-143.42 | 37:09:14 | 4.5 | world map: Pinatubo marked, the haze starts in the tropics | 0.26 | 100 % | Astra B-roll; Astra P1 |  |  | 1 | yes | covered |
| 242 | P6 | 143.42-168.08 | 37:14:01 | 24.7 | held: temperature line draws over the veil photo | 0.05 | 65 % | Astra P1 |  | paper_slide | 0 | yes | covered |
| 243 | P6 | 168.08-175.71 | 37:38:17 | 7.6 | the Pact charter from Part Two, lit from the upper left | 0.07 | 0 % |  |  | paper_slide,pen_write,stamp_run | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 244 | P6 | 175.71-186.08 | 37:46:08 | 10.4 | removal line draws below zero to 2040 (nearly 7 Gt) | 0.05 | 51 % | Astra B-roll; Astra P1 |  |  | 1 | no | static hold: no (silence or music is right) |
| 245 | P6 | 186.08-189.75 | 37:56:17 | 3.7 | direct-air-capture fans (Midjourney still) | 0.73 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 246 | P6 | 189.75-194.83 | 38:00:09 | 5.1 | basalt (photo) | 0.14 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 247 | P6 | 194.83-201.96 | 38:05:11 | 7.1 | push into the basalt hand specimen | 3.78 | 49 % | Astra B-roll; Astra P1 |  |  | 0 | yes | candidate: partly uncovered motion (see proposals) |
| 248 | P6 | 201.96-207.83 | 38:12:14 | 5.9 | "carried down rivers to the sea" over the ISS delta | 0.19 | 56 % | Astra P1; Astra z11 |  |  | 0 | yes | static hold: no (silence or music is right) |
| 249 | P6 | 207.83-212.67 | 38:18:11 | 4.8 | one hairline traces the boulder's skin | 0.35 | 100 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 250 | P6 | 212.67-213.88 | 38:23:07 | 1.2 | real crusher (supplied ERW footage) | 0.44 | 100 % | Astra B-roll; Astra z11 |  |  | 0 | yes | covered |
| 251 | P6 | 213.88-215.04 | 38:24:12 | 1.2 | grind ladder step 3: the rock splits finer, surface count grows | 3.34 | 100 % | Astra B-roll; Astra z11 |  |  | 1 | yes | covered |
| 252 | P6 | 215.04-218.83 | 38:25:16 | 3.8 | ground view rises to the same field from orbit (6 ha to scale) | 0.87 | 81 % | Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 253 | P6 | 218.83-221.96 | 38:29:11 | 3.1 |  | 1.71 | 100 % | Astra P1 |  |  | 0 | yes | covered |
| 254 | P6 | 221.96-239.96 | 38:32:14 | 18.0 | Keeling curve draws in the sky over Mauna Loa | 0.03 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 255 | P6 | 239.96-242.13 | 38:50:14 | 2.2 | quarry hauler tipping basalt (supplied footage) | 0.69 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 256 | P6 | 242.13-248.04 | 38:52:18 | 5.9 | pull out to the globe: one year of rock as a square to scale | 2.08 | 96 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 257 | P6 | 248.04-254.96 | 38:58:16 | 6.9 | future quarry operation (Midjourney clip) | 0.12 | 69 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 258 | P6 | 254.96-260.62 | 39:05:14 | 5.7 | future quarry operation (Midjourney clip) | 0.24 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 259 | P7 | 0.00-14.08 | 39:11:06 | 14.1 | gas combined-cycle plant still (held) | 0.47 | 100 % | Astra B-roll; Astra P1; Astra z12 |  |  | 1 | yes | covered |
| 260 | P7 | 14.08-21.96 | 39:25:08 | 7.9 | gas combined-cycle plant still (held) | 0.02 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 261 | P7 | 21.96-25.38 | 39:33:05 | 3.4 | process skid photo | 0.71 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 262 | P7 | 25.38-27.92 | 39:36:15 | 2.5 | ER-2 aircraft on the apron | 0.52 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 263 | P7 | 27.92-35.50 | 39:39:04 | 7.6 | three corporations carve up the world map from their seats | 0.06 | 86 % | Astra B-roll; Astra P1 |  |  | 1 | yes | covered |
| 264 | P7 | 35.50-45.79 | 39:46:18 | 10.3 | morning produce market, Vietnam | 1.32 | 62 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 265 | P7 | 45.79-51.96 | 39:57:01 | 6.2 | morning produce market, Vietnam | 4.15 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 266 | P7 | 51.96-59.29 | 40:03:05 | 7.3 | leverage ruler with the crowd of figures appears | 0.06 | 60 % | Astra B-roll; Astra P1 |  |  | 1 | no | covered |
| 267 | P7 | 59.29-63.17 | 40:10:13 | 3.9 | a representative's record (paper) slides in | 0.88 | 0 % |  |  | highlighter,paper_slide | 0 | no | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 268 | P7 | 63.17-65.29 | 40:14:10 | 2.1 | paper ballot slides onto the table | 1.2 | 24 % | Astra P1 |  | paper_slide,pen_tick | 0 | no | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 269 | P7 | 65.29-67.71 | 40:16:13 | 2.4 | two chip trays under numbered tamper seals | 0.43 | 84 % | Astra B-roll; Astra P1 |  | pen_tick | 0 | no | covered |
| 270 | P7 | 67.71-72.08 | 40:18:23 | 4.4 | lineman restoring power lines (photo) | 0.2 | 100 % | Astra B-roll |  |  | 0 | no | covered |
| 271 | P7 | 72.08-74.42 | 40:23:08 | 2.3 | the letter slides in | 1.56 | 34 % | Astra B-roll; Astra P1 |  | paper_slide,pen_write | 0 | no | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 272 | P7 | 74.42-116.50 | 40:25:16 | 42.1 | the question card cuts in; words land on their words | 0.8 | 43 % | Astra B-roll; Astra P1 |  | paper_riffle,paper_slide,pen_write | 0 | yes | paper scene: ElevenLabs keeps paper/pen; camera moves proposed (P3) |
| 273 | P7 | 116.50-124.50 | 41:07:18 | 8.0 | school / tutor footage | 1.06 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 274 | P7 | 124.50-137.04 | 41:15:18 | 12.5 | sperm whales | 1.77 | 95 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 275 | P7 | 137.04-147.08 | 41:28:07 | 10.0 | sperm whales | 6.97 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 276 | P7 | 147.08-148.83 | 41:38:08 | 1.8 | far side of the Moon (EPIC) | 0.18 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 277 | P7 | 148.83-155.42 | 41:40:02 | 6.6 | lunar crater radio telescope concept clip | 0.11 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 278 | P7 | 155.42-158.67 | 41:46:16 | 3.2 | Dextre robot arm on the ISS | 0.06 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 279 | P7 | 158.67-163.29 | 41:49:22 | 4.6 | JWST WASP-39b spectrum visual | 0.25 | 100 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 280 | P7 | 163.29-203.75 | 41:54:13 | 40.5 | the Sun as a lens: rays drawn past the limb | 0.23 | 100 % | Astra B-roll; Astra P1; Astra z11 |  |  | 0 | yes | covered |
| 281 | P7 | 203.75-207.63 | 42:35:00 | 3.9 | Part Six's CO2 chart returns | 0.19 | 100 % | Astra B-roll; Astra P1 |  |  | 0 | yes | covered |
| 282 | P7 | 207.63-214.21 | 42:38:21 | 6.6 | another world (still) | 0.1 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 283 | P7 | 214.21-222.71 | 42:45:11 | 8.5 | newborn | 0.28 | 100 % | Astra B-roll | the dawn close (music only, by design) |  | 0 | yes | keep (designed or existing Astra feature) |
| 284 | P7 | 222.71-229.50 | 42:53:23 | 6.8 | newborn | 0.21 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 285 | P7 | 229.50-233.92 | 43:00:18 | 4.4 | shared meal | 0.59 | 100 % | Astra B-roll |  |  | 0 | yes | covered |
| 286 | P7 | 233.92-235.67 | 43:05:04 | 1.8 | European Parliament voting (photo) | 0.52 | 100 % | Astra B-roll; Astra bursts |  |  | 0 | yes | covered |
| 287 | P7 | 235.67-236.17 | 43:06:22 | 0.5 | the chamber irises into a circle; the opening burst of 23 circles runs backwards to the coin | 3.6 | 100 % | Astra B-roll; Astra bursts |  |  | 0 | yes | covered |
| 288 | P7 | 236.17-236.42 | 43:07:10 | 0.2 |  | 27.31 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 289 | P7 | 236.42-237.00 | 43:07:16 | 0.6 |  | 15.21 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 290 | P7 | 237.00-237.25 | 43:08:06 | 0.2 |  | 23.68 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 291 | P7 | 237.25-237.58 | 43:08:12 | 0.3 |  | 21.23 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 292 | P7 | 237.58-237.83 | 43:08:20 | 0.2 |  | 11.46 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 293 | P7 | 237.83-238.08 | 43:09:02 | 0.2 |  | 15.46 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 294 | P7 | 238.08-238.38 | 43:09:08 | 0.3 |  | 5.41 | 100 % | Astra bursts |  |  | 0 | yes | covered |
| 295 | P7 | 238.38-248.17 | 43:09:15 | 9.8 |  | 1.12 | 100 % | Astra bursts | coin (Astra) |  | 0 | yes | keep (designed or existing Astra feature) |
| 296 | COIN-END | 0.00-14.25 | 43:19:10 | 14.2 |  | 6.83 | 100 % |  | final coin scene (Astra, Foley only) |  | 0 | no | keep (designed or existing Astra feature) |
