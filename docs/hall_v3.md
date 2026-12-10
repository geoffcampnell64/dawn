# The hall v3 (B6-B7, L23 take A) · 10 Dec

Geoff's notes on C2 (`renders/P1/hall_optC2.mp4`) asked for six changes:
- the field tiles AWAY from us, with the origin hall nearest and the field wide to left and right;
- live minds in every hall;
- the next model grows step by step;
- a simplified internet replaces the Earth;
- no weak caption for "a skilled professional's job";
- one coherent image: **a data centre with a link to the outside world. People send queries, and it does the work.**

Code: `motion/src/sectionB/Hall.tsx` (variants A, C, D, E) plus `motion/src/sectionB/HallV3.tsx` (D and E). Mocks entry: `motion/scratch/hall_v3/`.

## The one image
A country of minds working in a field of data halls. At first the whole country works on one thing: the next model, which grows generation by generation. Then a link opens to the internet: queries come in (warm, from people) and work goes out (cool, machine). The last beat follows one query to one finished job. That finished job is a block of machine work, and it becomes B8's first cube.

## Word times (s into L23, `vo/P1v2/L23.words.json`; the shot runs 0-17.64 s)
| phrase | s |
|---|---|
| Dario Amodei, who runs Anthropic, describes where this leads as a | 0.00-4.08 |
| country of geniuses | 4.16-5.44 |
| in a data centre. | 5.48-6.40 |
| For the first year or two, | 6.96-8.32 |
| almost all of that country | 8.52-9.60 |
| works inside the labs, | 9.76-11.04 |
| building the next model. | 11.20-12.56 |
| That changes | 12.68-13.36 |
| once these systems can do | 13.48-14.44 |
| a skilled professional's job | 14.48-15.92 |
| from start to finish. | 16.00-17.20 (cut to B8 at 17.64) |

## Draft beat map (one idea per phrase)
| # | phrase | one idea | picture |
|---|---|---|---|
| 0 | Amodei ... as a | a real data hall | the approved hall photo, LEDs blinking, +1.2%/s push; quote source caption |
| 1 | country of geniuses | minds in the racks | the wire draws over the photo block by block; living minds bloom inside each pod |
| 2 | in a data centre | this hall, alive | the photo dissolves; hall 0 is wire + minds |
| 3 | first year or two / almost all of that country | the country = many halls | the camera rises and pulls BACK. Halls snap in row by row AWAY from us, in a wedge with hall 0 at its apex (nearest) that widens to left and right and fades into black with depth. Every hall has living minds. The count appears: ≈ 320 million engineer-equivalents (US 340 M) |
| 4 | works inside the labs | all work flows inward | relays in every hall run pod to pod to the hall's centre, then hall to hall, converging on hall 0; nothing leaves the field |
| 5 | building the next model | the model grows, a generation at a time | above hall 0 the next model appears small, then jumps bigger, denser and brighter at each generation (4 steps). Each step lands with the count's quarterly step (500 M, 760 M, 1.2 B), and every hall's minds fill denser |
| 6 | That changes | the closed field opens | a gate opens in hall 0's near wall; one cable reaches out to the right; the relays turn toward the gate |
| 7 | once these systems can do | the link: queries in, work out | the camera trucks right; a simplified internet slides in (hubs, backbones, warm endpoints = people). Warm pulses (queries) travel in along the cable, cool ink pulses (work) travel out, faster and faster |
| 8 | a skilled professional's job | one query | one person's node lights up; their query, a bigger warm pulse, runs in to hall 0 |
| 9 | from start to finish | one finished job | the work streams back out, and beside that person a block of green machine voxels builds layer by layer: empty on "start", complete on "finish". It is exactly B8's first cube (position, shape, colour), held 0.4 s before the cut |

## Critique 1: a naive viewer
- **"Bigger" could read as the camera zooming in.** If the model just scales, I can't tell growth from a push-in. Leave the earlier generations visible beside the new one, so each step can be compared with the last.
- **What is the blob?** It needs its name once ("the next model"), placed beside it and never on top of it.
- **"That changes": what changed?** I need one visible event: something opens and a line leaves the field. Afterwards the flow must visibly run in both directions.
- **Is that the internet or stars?** A loose cloud of warm dots reads as a constellation or a city at night. Hubs, leaves and backbones read as a network. Label it once, "the internet".
- **Which way do queries and work go?** Colour alone, warm in and cool out, is too subtle on first viewing. Tag them once on the cable, "queries" and "work", then let the tags go.
- **Whose job?** I need to see one person ask and the same person receive. The finished thing has to sit right beside them.
- **The count rolls during the rise.** The halls appearing and the number changing compete. Let the number sit still while the halls arrive, and step only with the model.

## Critique 2: an art director
- **One focal point per beat.** The count fades on "That changes". The model dims to 60% once the link opens. The field calms (a 45% black veil) from "works", so relays and the model lead, but its minds stay visible and moving (Geoff's note).
- **Colour.** Machine is the minds' inks: hall minds, the model and work pulses. Human is ember and gold: endpoints and queries. Backbones and the cable are steel. The finished job is B8's green.
- **Camera: one direction only.** Rise-and-back, then truck right. There is no push-in (C2's in-then-out read as cut-and-return). Every move eases in and out, and nothing reverses.
- **The internet must not be a dashboard box.** No frame or panel: nodes on black, entering with the camera's truck as if they sit beyond the field's right edge. Keep it sparse (7 hubs, ~120 endpoints) so the field is still the larger mass.
- **The field must not be glitter.** Saturated dots at a distance turn to confetti. Fade with depth, show fewer sites per pod when a pod is small on screen, and keep the inks at mid alpha.
- **Text budget.** At most 2 labels at once, plus the count and one caption. Cut "a skilled professional's job, start to finish" (the narration says it; the picture shows it).
- **The match.** The final block must be B8's cube: measured corners (top 1547,489; left 1477,500; right 1600,519; vertical edge 75 px), face colours (23,215,152 / 14,159,112 / 16,170,119), 10 × 10 × 10 voxels.

## Revised beat map (the build)
| # | s | picture | focal point | text on screen |
|---|---|---|---|---|
| 0 | 0-4.1 | photo, LEDs, push | the hall | quote source caption |
| 1-2 | 4.16-6.9 | wire draws block by block; minds bloom in hall 0's pods; the photo dissolves | hall 0's minds | - |
| 3 | 6.9-9.7 | rise and back; the wedge of halls snaps in away from us, wide left and right, every hall alive | the field | count: ≈ 320 million · end of March 2027 · US 340 M |
| 4 | 9.76-11 | relays converge pod to pod, then hall to hall, to hall 0; generation 1 of the model appears above hall 0 | the streams | "the next model" (from "next") |
| 5 | 9.9-12.6 | 4 generations: each larger (×1.7 radius), denser (more nodes) and brighter. Earlier generations stay as dim keylines (D: nested rings; E: a stack of plates). The count steps with generations 2-4 (500 M · 760 M · 1.2 B) and every hall fills denser | the model | count |
| 6 | 12.68-13.4 | the gate opens, the cable reaches out right; the count fades | the gate and cable | - |
| 7 | 13.4-14.6 | truck right; the internet slides in; warm queries in, ink work out, accelerating | the traffic | "the internet" · "queries" (warm) · "work" (cool) |
| 8 | 14.64-16.1 | one endpoint glows; its query (large warm pulse) runs in; hall 0 answers | the one person | (tags gone) |
| 9 | 16.16-17.64 | work streams out to them; B8's cube builds voxel layer by voxel layer: empty on "start", full on "finish"; held 0.4 s | the cube | - |

Caption, rise to "That changes": "simulation (v5), typical run that goes well · halls and model generations illustrative". After that: "illustrative · the internet, simplified".

## The two concepts (mocked as 3 stills each, at f250 = 10.4 s, f300 = 12.5 s and f412 = 17.2 s)
- **D · Rings + metro internet.** The model is one living mind over hall 0. Each generation replaces it with a bigger one, and the earlier sizes stay as concentric hairline rings, like tree rings. The internet is a clean metro-map node graph: 45° backbones, hubs as rings, warm endpoints on short spokes.
- **E · Stack + organic internet.** Each generation is a horizontal plate of mind, stacked above hall 0, every plate wider than the one below. The internet is organic: warm city clusters with forming and breaking links, and curved backbones.

## Pick: D
D is now the default `variant` of Hall.tsx; E stays as a flag. Stills: `review/options/hall_v3/HallE_f250/300/412.jpg` against `HallD_*`.
- **The model.** From the high camera, E's plates collapse into one disc and the stack doesn't read. D's rings show all four generations at once, so "bigger and bigger" reads.
- **The internet.** E's curved backbones close into a loop that reads as an orbit. D's straight backbones read as a network diagram at a glance.

Two changes came out of the D stills:
- The internet became an **open mesh running off the right and bottom edges**. A closed hexagon read as a badge or box.
- The convergence became **arcs from every hall up into the model**. Staircase routes along the aisles read as random wires.

## Build notes (D)
- **Camera:**
  1. the photo's solved camera with a +1.2%/s push;
  2. a 4 s rise and pull-back from "first" to ~250 m up and 230 m back;
  3. a slow 5% drift;
  4. on "That changes", a 95 m truck right plus 8% back, so hall 0 stays nearest, lower left.

  Nothing reverses.
- **Field:** 1 + ~250 halls in a wedge. Hall 0 sits alone at the apex; every other hall is at least 0.6 spacings farther away, spreading ±(1.4 + 1.55 × depth) to the sides and fading to black with depth.
- **Minds:**
  - hall 0 has a 6 × 6 × 2 lattice per pod; every other hall has 3 × 3;
  - pods fill in rank order with the count, so every hall gets denser at each step;
  - links form and break, relays run in every hall big enough to see, and far pods are thinned (no glitter).
- **Count:** simulation v5 as before (320 M → 500 M → 760 M → 1.2 B), now stepping with model generations 2-4. "1 mark = 25,000" was dropped: the halls are illustrative and the caption says so.
- **The match:** the last frame's cube is B8 f0's cube to within ~2 px, with the same face colours and the 3-voxel sliver beside it (`review/options/hall_v3/match_f422_vs_B8f0.jpg`).
