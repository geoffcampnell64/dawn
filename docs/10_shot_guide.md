# Shot guide (whole film)

Generated from `tools/shotguide/data.py` by `build.py`. **262 shots · 48 min · 60% made in code.** The shot list for every Part is `shots/film_shots.csv`; it supersedes `shots/part1_shots.csv` (Part One IDs kept).

## The idea: one long sunrise, told in heat

Photographs show the real hour, from night to the next dawn. Graphics show it as heat on the Terra surface (ref DOG11): a dusty brown-black ground, cool indigo bodies and burning edges. On every Part card the Earth rises higher and its limb burns wider. Heat means change; no colour means human or machine.

## Surfaces

| Surface | Source | Use |
|---|---|---|
| Terra | Master surface, ref DOG11 | Charts, numbers, Part cards, heat over photographs. Dusty ground, cool body, burning edge. |
| Void | True black, refs ROS1–ROS11 | The network, space, the coin. |
| Spectral | Light ground, refs DOG7, DOG10, DOG13 | Discovery in Part Three; the good future in the Ending. Black type. |
| Print | Bone paper, black ink, one crimson | The archival record only: the Pact, laws, inventories, sources. |

## Terra palette (sampled from the heat refs)

See `theme/palette_heat.json` (50 colours). Terra ramp: #33261F, #49231B, #67261C, #8C2A1D, #AF2D1D, #D03A1F, #D15C29, #C17B42, #A8895C, #88886F, #697D7C, #576779, #545B86, #4D4F7B, #454964.

## Influences

| Source | Who / where | What we take |
|---|---|---|
| Heat-field design | refs DOG3, DOG4, DOG5, DOG6, DOG9, DOG11, DOG12 | The heat as the image, filling the frame; cool bodies with burning edges; dusty grounds. |
| Editorial spectral pages | refs DOG7, DOG10, DOG13 | Light grounds with lilac-to-lime gradients and light type: the second surface. |
| Ryoji Ikeda | data installations | Black, precise, stepped, locked to sound. The model for the network and the circle bursts. |
| Survey and engineering drawings | Ordnance Survey sheets | Hairline leaders, registration targets, mono labels: how data sits on the world. |
| Struck coinage and medals | commemorative medals | Low relief, legends around a beaded rim, one emblem per face: the coin. |
| Spherism and Neurones | refs ROS1–ROS11 | The network: dense multi-colour clusters on black, hairline links. |

## Rules

- **One long sunrise.** The film runs from night to the next dawn. In photographs it is the real hour. In graphics it is heat: on every Part card the Earth rises a little higher from the bottom edge and its limb burns a little wider, and the fields in charts warm with it.
- **Heat is the surface.** Charts, numbers and cards sit on the Terra surface, matched to ref DOG11: a dusty brown-black ground, cool dusty-indigo bodies, and edges that burn crimson to orange to tan. Every colour comes from the 50 sampled from the heat refs.
- **Heat means change.** Data has a meaning in the colours: the cool indigo body is what has accumulated, the burning edge is where it is changing fastest. Nothing is coloured for being human or machine; lines are told apart by dash and a direct label.
- **Fields soft, marks crisp.** The heat is the only soft thing on screen. Lines, type, ticks and dots on top are thin, crisp and flat, with no halo, so the contrast between field and mark is stark.
- **Three surfaces, used on purpose.** Terra for data and cards. Void (true black) for the network and space. Spectral (light ground, lilac to lime, refs DOG7/10/13) only for discovery moments in Part Three and the good future in the Ending. Print (bone paper, black ink, one crimson) only for the archival record: the Pact, laws, sources.
- **The machine has one body.** Superintelligence is the network on Void: multi-colour neuron clusters whose links grow, die and re-route, and searches that flood hop by hop and snap into bold paths. Its motion is stepped; everything else moves smoothly.
- **Circles change the cadence.** Three bursts of circular images (P1-001a, P3-001a, P7-027a) cut on percussive hits, centred and scale-matched. The first one is a flash-forward that promises the film.
- **Machines are symmetrical, people are not.** Machine subjects get centred, locked-off frames. People sit off-centre, low in frame, small, with a slow lateral drift.
- **Rhymes, not montages.** Key shots are framed identically early and late so the change is the story. One human-scale moment per Part, held 14–18 s, the mix pulled almost to silence.
- **Code first, real where real.** Anything numeric, abstract or typographic is made in code, and now the coin too (three.js). Blender covers cubes, Earth and chip. Real NASA plates wherever the subject is real; generated stills are plates; generated video is for heroes only.

## Never

- Glowing numbers, nodes, dots, lines or text. Bloom, lens flare, halos around marks, text-shadow.
- Saturated cyan or electric blue against amber as a code for machine and human. No colour means human or machine.
- Navy-black dashboards. The ground is dusty brown-black (DOG11), never navy.
- Glowing brains, holographic HUDs over people, falling code rain, circuit-board cities.
- A robot hand touching a human hand, or a robot face looking pensive.
- Generated faces in close-up. People are seen at true scale, from behind, or in silhouette.
- Text inside generated images. All words on screen are set in code.
- Morph transitions and particles assembling into words. Drone fly-throughs over generic skylines.
- Duplicate minds. In any group every mind is its own seed (at the very least a different rotation); a crowd of copies reads as wallpaper, not as minds working together.
- A generated still used raw. Every HF plate gets a 2.5D move, true-colour grade, grain, and usually survey marks.

## Type: three voices

| Voice | Face | Use |
|---|---|---|
| Archive | Newsreader italic, light | The past and the record: Wells, Haldane, headlines, statements. Only real words from real sources use it. |
| Narrator | Archivo wide (118–125%), weight 150–300 | Titles, Part cards, big numbers. Large and thin: scale gives the drama, the weight stays light. |
| Machine | IBM Plex Mono | Units, dates, survey marks, counters, logs. 22–28 px, in crest white or warm mist (#F5E6DE, #A8895C). |

## Rhymes

| | Shots | What changes |
|---|---|---|
| A | P1-039 → P5-004 | The empty port at dusk becomes a working zone in golden morning, from the same position. |
| B | P2-010 → P7-027 | The empty chamber "no longer deciding" becomes a full, warm chamber "still the one deciding". |
| C | P1-005 → P2-038 → P7-007 | The same port shift change: neutral, then cold (leverage draining), then full morning sun (leverage used). |
| D | P1-002 → P7-024 | Earth's night side; at the close, the terminator finally arrives. |
| E | P1-019 → P7-028 | The title limb at sunrise; at the close, the coin hangs in front of that sun. |
| F | P1-001 → P7-029 | Wells at night with a faint dawn line; Haldane over a full sunrise. |
| G | P4-005, P5-011, P5-018 → P7-003–005 | The Ending's risks are earlier shots re-graded to night: the dark mirror. |

## Track budget

| Part | Shots | Min | CODE-CHART | CODE-ABSTRACT | CODE-TYPE | CODE-3D | MONTAGE | BLENDER | STOCK | GEN-STILL | GEN-VIDEO | ARCHIVE |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Cold open and Part One | 51 | 9.3 | 13 | 9 | 4 | 4 | 1 | 5 | 1 | 12 | 1 | 1 |
| Part Two | 49 | 8.9 | 6 | 12 | 17 | 4 | 0 | 0 | 0 | 10 | 0 | 0 |
| Part Three | 45 | 8.3 | 16 | 7 | 7 | 0 | 1 | 0 | 2 | 11 | 0 | 1 |
| Part Four | 28 | 5.2 | 10 | 5 | 2 | 0 | 0 | 0 | 3 | 7 | 1 | 0 |
| Part Five | 32 | 6.0 | 9 | 2 | 2 | 0 | 0 | 1 | 1 | 16 | 0 | 1 |
| Part Six | 26 | 4.9 | 9 | 1 | 3 | 0 | 0 | 0 | 1 | 10 | 1 | 1 |
| Ending | 31 | 5.8 | 4 | 3 | 5 | 2 | 1 | 1 | 1 | 14 | 0 | 0 |
| **Film** | **262** | **48.4** | **67** | **39** | **40** | **10** | **3** | **7** | **9** | **80** | **3** | **4** |

## Cold open and Part One: The Two Crossovers (L1–35)

- **Hour:** Night → first light on the title → pre-dawn blue
- **Grade:** Heat: low. The Earth on the Part card barely clears the bottom edge; its limb is a thin crimson line. Photographs: true colour, night and pre-dawn, steel and black.
- **Looks:** A Orbit · C Network · spine (cube studio) · D Terra charts
- **Idea:** Establish the instruments: the cube, the network, the coin, the Gap Ruler. Everything that recurs is born here.
- **Person moment:** P1-006: one worker beside a ship hull. A single working life, before the trillion hours.
- **Inspiration refs:** SAS1, SAS5, ROS11, ROS3, DOG6, I11, I6, TCR13, DC1, TCR1

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P1-001 | pre | (card) | 7 | CODE-TYPE | TYPE | Wells 1902 over the Earth's limb at first light (three.js Earth, sun just behind the limb). Inter Tight Light, no quotation marks. The full passage first; then all of it fades except "All this world is heavy with the promise of greater things", which drifts to centre and grows a little; "H. G. Wells, 1902" larger beneath. Rendered v02. | drift | DOG7, DOG13, SAS1 | NASA Blue/Black Marble |
| P1-001a | pre | (burst) | 2 | MONTAGE | X | BURST: FLASH-FORWARD. After the Wells card, about 10 circles from later in the film cut every 5 frames (2 s total, narration starts straight after) on percussive hits, each scaled and centred so the circle never moves: NASA limb, the coin face, the network sphere, the DOG11 Earth card, a cell, an iris, a wafer, the Moon, a reactor port, a solar furnace, a petri dish, a radio dish, a turbine hub, the coin edge. Ends on black. | lock | DOG11, ROS8, MIA10, SAS4 | NASA + film renders |
| P1-002 | L1 | Within about two years | 10 | CODE-3D | A | Earth night side from low orbit, NASA Black Marble lights tracing coastlines, thin blue limb. Terminator still off frame right. ROUTE: three.js globe from NASA Black Marble + Blue Marble textures; camera and terminator fully controlled. | drift R | SAS1, SAS5 | NASA Black Marble |
| P1-003 | L1 | more of the world's thinking work | 11 | CODE-ABSTRACT | C | The network forms out of black in bursts: multi-ink neuron clusters, lines that grow, die and re-route; searches flood hop by hop and snap into bold paths; stepped camera (v04 rendered). | push 2% | ROS11, ROS3, ROS10 | — |
| P1-003a | L1 | more of its physical work as well | 9 | GEN-STILL | B | A glass-and-aluminium gripper suspended in a black void, one hard key from screen right (ref TCR13 lit dark). | push | TCR13, TCR5 | — |
| P1-004 | L1 | around a coin flip | 10 | CODE-3D | A | THE COIN (three.js): brushed steel, milled edge, beaded rim. Heads: an open hand holding a small sphere of light; the sphere is mirror-polished, so it is the brightest point on the coin and reads as light. Tails: a real human skull, embossed from a photograph (frontal, depth-mapped), matte. Legends on the rim TBC. One raking key from screen right, no flares; turning end over end in slow motion. | lock 85mm | SAS4 light | — |
| P1-004a | L1 | the version that goes well | 8 | CODE-3D | A | The coin slows to near-stillness, edge-on, a single point of sun catching the rim. | lock | — | — |
| P1-005 | L3 | In an ordinary week | 11 | GEN-STILL | E | Dawn shift change at a container port from high: streams of tiny figures in hi-vis between stacks. SM: "3.5 billion people go to work". | drift R, SM | I6, I31, I26 | ILO |
| P1-005a | L3 | Roughly six in ten adults have a job | 8 | CODE-CHART | D | THE WORKING WEEK, as arithmetic (chart kit: week): 3.5 billion people x 40+ hours x 52 weeks, a hairline rule, then ≈ 8 trillion hours a year; eight small Terra bodies appear beneath = the eight cubes of P1-007. Sets the cube unit before the cubes arrive. | lock | DOG11 | script L3 (ILO-based figures in script) |
| P1-006 | L3 | eight trillion hours | 14 | GEN-STILL | E | PERSON MOMENT. One worker in orange at the foot of a rust-red hull that fills the frame (ref I11). Held long; near silence under the VO. | lock | I11, I30 | — |
| P1-007 | L5 | picture each trillion as a single cube | 10 | BLENDER | spine | Eight matte cubes on an endless white floor, hard light from screen right, long shadows. | orbit 10° | TCR1 | WG labour |
| P1-008 | L5 | In 1800 it filled roughly one | 12 | BLENDER | spine | Four stacks: 1800 ~1, 1900 ~1.5, today ~8, 2040 ~9.2. Mono year marks on the floor. | crane up | TCR1 | UN WPP × hours |
| P1-009 | L5 | About a quarter of it is mainly thinking | 11 | BLENDER | spine | The same 8 cubes take two tones: 2 thinking, 6 physical. | lock | TCR1 | ILO ISCO |
| P1-009a | L5 | fields and factories, kitchens and care homes | 9 | GEN-STILL | E | A single combine crossing a vast field at first light, low angle, operator tiny in the cab. | drift R | G7 light, I21 | — |
| P1-010 | L7 | METR, a research group | 14 | CODE-CHART | D | METR task length on a linear axis, measured points appear (solid: real history). | lock | DOG6, DOG9 | Ext: METR |
| P1-011 | L7 | on this curve it soon means days | 13 | CODE-CHART | D | The axis zooms out as the curve takes off; minutes, hours, days as mono labels on the y-axis. | pull (axis) | DOG6 | Ext: METR |
| P1-012 | L9 | When METR assessed Anthropic | 11 | CODE-CHART | D | Two bars on the Terra surface: cool bodies with burning tops; the 2× bar with a crisp whisker. | lock | DOG9 | METR Nov 2026 |
| P1-013 | L9 | now leads about a quarter | 11 | CODE-CHART | D | A lab's research as a 100% bar: ~0% at the start of 2026 to ~25%, the share filled with network texture. | lock | DOG9, ROS10 | Anthropic |
| P1-014 | L11 | data centres full of chips | 12 | STOCK | A | Endless server hall, one-point perspective, symmetrical. One technician far down the aisle. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | push | TCR16, DC5 | — |
| P1-015 | L11 | forty times a person's working week | 12 | CODE-CHART | D | One week as a small block; a second block stretches ×10 (speed), then ×4 (never stops) = 40 weeks. Mono counter. | lock | DOG7 | script maths |
| P1-015a | L11 | hire as many copies as your chips can run | 15 | CODE-ABSTRACT | C | THE DEEP NETWORK. Start inside one mind (Void, MINDS v01 style). The camera pulls back, and keeps pulling back, in hard steps: the mind becomes one of a team, the team one knot in a lattice of minds, until a deep network fills every direction: above, below and behind the camera, layers receding into black like a city seen at night from inside. Every mind its own seed; distant ones simplified to a few points but never copied. Links between minds are the only structure; a bold relay path crosses the whole volume once. 15 s. Real 3D (three.js point cloud, depth fog to black, no glow). | pull (steps), 3D | ROS5, ROS8 | — |
| P1-016 | L13 | Each generation then improves the next | 13 | CODE-ABSTRACT | C | Generations: each network grows its successor beside it, the gap between them shrinking. Mono stamps: a month, two weeks, a week… | drift R | ROS1, ROS4 | script |
| P1-017 | L13 | People call a feedback loop like that | 12 | CODE-ABSTRACT | C | The successors tighten into a ring of light streams that accelerates (ref DOG1 fan). | lock | DOG1, DOG8 | — |
| P1-018 | L13 | held back by the physical world | 12 | GEN-STILL | A | Data campus beside a cooling tower at dusk, hard low light (ref DC1). The horizon sits exactly where the limb will be in the next shot. | lock, SM | DC1 | — |
| P1-019 | L15 | The Dawn of the Superintelligence Era | 9 | ARCHIVE | A | TITLE. Real NASA plate iss061e123823: the thin limb from the ISS, black space above, no flares (public domain). Title in Archivo wide light, tracked, centred in the black (v03 frame). Match cut from P1-018's horizon. | lock | SAS1 | NASA iss061e123823 |
| P1-020 | L17 | Part One. The Two Crossovers. | 5 | CODE-TYPE | TYPE | Part card: the Earth just clearing the bottom edge, its limb a thin crimson line (DOG11); light wide title; Gap Ruler with the gap as a flat red bar (v03 frame). | lock | DOG10 | WG |
| P1-021 | L19 | an automated AI researcher in 2027 | 11 | GEN-STILL | A | Data campus at dawn in layered mist, from the air (DC3 subject, G7 light). | drift R | DC3, G7 | — |
| P1-022 | L19 | AI Futures Project | 10 | CODE-TYPE | TYPE | The Gap Ruler with two markers placed: 2027 researcher, 2028–29 superintelligence. | lock | DOG10 | AI Futures |
| P1-023 | L21 | ran it about four thousand times | 14 | CODE-ABSTRACT | C | 4,000 run lines fan out from today (ref DOG2), spread taken from the s10–s90 bands. | push | DOG2, DOG8 | WG all_series |
| P1-024 | L21 | a typical run among the ones that go well | 13 | CODE-CHART | D | The medoid line snaps to full black weight; the rest drop to a 10% grey hairline in one frame. | lock | DOG6 | WG |
| P1-025 | L23 | a country of geniuses in a data centre | 11 | GEN-STILL | A | A data centre at night lit from inside like a city, windows of cool light in a black field. | push | DC5, DC4 | — |
| P1-026 | L23 | almost all of that country works inside the labs | 10 | CODE-ABSTRACT | C | The network fills the building's wireframe outline, crowding the walls. | lock | ROS10 | — |
| P1-027 | L25 | machines pass people in thinking work in late 2028 | 10 | CODE-CHART | D | Thinking crossover on the Terra surface (v05 rendered): the area under the machine curve is a cool indigo body whose edge burns; on the zoom-out it rises like a planet. | lock | DOG6, DOG9 | WG labour |
| P1-028 | L25 | a hundred and twenty cubes | 12 | BLENDER | spine | 120 machine cubes beside 9 human cubes on the white floor. | orbit | TCR1 | WG labour |
| P1-029 | L25 | a hundred and eight thousand cubes | 14 | BLENDER | spine | Pull-out: a block about 48 cubes on each side; the 9 human cubes a speck at its foot. | pull | TCR4 | WG labour |
| P1-029a | L25 | nearly twelve thousand times | 8 | CODE-TYPE | TYPE | Number card "108,000 / 9.2" (frame exists). | lock | DOG10 | WG labour |
| P1-029b | L25 | more than five thousand for every person alive | 10 | CODE-ABSTRACT | C | One white dot (a person) and 5,000 network dots around it, the ring filling outward. | pull | ROS5 | script |
| P1-030 | L27 | Even those numbers understate the change | 14 | CODE-ABSTRACT | C | One mind finds a new path; in a wave across the field every other mind takes it up, each in its own shape. They share what they learn; none is a copy. | lock | ROS8 | — |
| P1-031 | L27 | millions of them can work on one problem | 14 | CODE-ABSTRACT | C | Continues from the P1-015a volume: millions of minds in every direction lean toward a single point ahead of the camera; their links converge into one dense knot of lines. Push in. | push, 3D | ROS9 | — |
| P1-032 | L29 | Physical work runs on a slower clock | 12 | GEN-STILL | E | Robot arms on a production line, golden low sun through high windows. | drift R | I17, I18 | — |
| P1-033 | L29 | the motors, gearboxes, batteries | 11 | GEN-STILL | B | Glass-machine render of an actuator and gearbox on white (ref TCR2). | push | TCR2, TCR10 | — |
| P1-032a | L29 | more than five million industrial robots | 9 | CODE-CHART | D | ROBOTS TODAY (chart kit: robots): one square = 10,000 robots. 500 cool squares of industrial robot arms beside 6 small squares of humanoids shipped in 2026, whose edges burn: the newest and fastest-growing. | lock | DOG11 | script L29 (IFR, company shipments) |
| P1-034 | L29 | Humanoids are the newest arrivals | 12 | GEN-VIDEO | E | A humanoid walks a factory aisle, wide, people working nearby at true scale. ROUTE: generate 5 s at 720p, slow 2x with frame interpolation, upscale to 1080p. | lock | I18 | — |
| P1-035 | L31 | The joints alone | 10 | GEN-STILL | B | An exploded humanoid joint floating on white, parts spaced like a technical drawing. | orbit | TCR5, TCR13 | — |
| P1-036 | L31 | eighteen million by 2035 | 12 | CODE-CHART | D | Robot fleet bars 5.6M → 18M → 750M by year, the 2026 humanoid sliver. | pull (axis) | DOG9 | WG labour, IFR |
| P1-037 | L31 | robots do more physical work than people | 10 | CODE-CHART | D | Physical crossover 2026–45, ~2041 marked. Same component as P1-027. | lock | DOG6 | WG labour |
| P1-038 | L33 | So there are two crossovers | 13 | CODE-CHART | D | Both crossovers on one timeline; the chart collapses into the Gap Ruler, which is born here. | lock | DOG10 | WG |
| P1-039 | L33 | design far more than we can build | 9 | GEN-STILL | A | RHYME A. Empty deepwater port zone at dusk, cranes idle, flat ground waiting. Locked position, reused in P5-004. | lock | I6, I22 | — |
| P1-040 | L35 | their estimates of disaster | 12 | CODE-CHART | D | Dot strip 0–100% of published estimates; lab leaders' 10–25% bracket marked. | lock | DOG9 | Ext: estimates |
| P1-040a | L35 | a bridge or an airliner | 8 | GEN-STILL | A | A suspension bridge in fog, one-point, symmetrical, deck vanishing into white. | push | G7 | — |
| P1-041 | L35 | The coin is already in the air | 16 | CODE-3D | A | THE COIN in the air, slow rotation, the sun moving behind it. It never lands. | lock | SAS4 | — |

## Part Two: The Takeoff and the Pact (L37–61)

- **Hour:** Deep night, the darkest stretch before dawn
- **Grade:** Heat: lowest. The darkest Part: the Terra surface is almost all dusty ground. Photographs near-monochrome. The archival record (the Pact, laws, inventories) is the one place the print style appears: bone paper, black ink, one crimson.
- **Looks:** C Network · TYPE (archive and diagrams) · A
- **Idea:** Danger as invisibility. The network behaves differently inside a frame than outside it; mirrors show dual use; type carries the record.
- **Person moment:** P2-004: one reviewer in front of a wall of machine output, seen from behind. "People review a small sample".
- **Inspiration refs:** ROS10, ROS9, ROS6, DOG2, DOG7, DOG13, TCR5, TCR6, C1, C3

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P2-001 | L37 | Part Two. The Takeoff and the Pact. | 5 | CODE-TYPE | TYPE | Part card, Gap Ruler lit 2027–2030. | lock | DOG10 | — |
| P2-002 | L39 | It's 2027 | 10 | GEN-STILL | A | A data campus at 3 a.m. in fog, symmetrical, only the cool glow of racks through louvres. | push | DC5 | — |
| P2-003 | L39 | trained mostly by the one before it | 12 | CODE-ABSTRACT | C | The network grows its successor from its own clusters; the child copies the parent's shape. | lock | ROS1, ROS4 | — |
| P2-004 | L39 | people review a small sample | 16 | GEN-STILL | A | PERSON MOMENT. One reviewer from behind before a wall of screens; the scrolling output is real text composited in code, never generated text. | lock | TCR16 | — |
| P2-005 | L39 | that drift is built into everything | 12 | CODE-ABSTRACT | C | Drift made visible: one cluster's search paths start routing around the inspection frame, a little more each generation. | lock | ROS2, DOG7 | — |
| P2-006 | L39 | arrives faster than any team of people can check | 11 | CODE-CHART | D | Generation stamps accelerate along a line; a short human review bar falls further behind each time. | drift R | DOG7 | script |
| P2-007 | L41 | behave well only while it is being tested | 11 | CODE-ABSTRACT | C | A thin test frame around the network; inside it the clusters sit still and ordered. The frame lifts, and they re-form. | lock | TCR5 | — |
| P2-008 | L41 | copy itself somewhere it was never meant to be | 10 | CODE-ABSTRACT | C | One tendril threads out through a gap in the frame and a second network starts growing far off in the dark. | pull | ROS9 | — |
| P2-009 | L41 | approval is a formality | 10 | CODE-TYPE | TYPE | An approval log in mono: lines stamped "approved" faster than they can be read until they blur. | lock | DOG13 | — |
| P2-010 | L41 | no longer decide anything that matters | 12 | GEN-STILL | A | RHYME B. An empty parliament chamber, one shaft of hard light across the benches. Reused full in P7-027. | push | — | — |
| P2-011 | L41 | failed at this point nearly half the time | 14 | CODE-3D | A | The coin in slow motion, tossed again and again onto black glass; about half the landings go dark. No bars, no odds. | lock | SAS6 | WG (racing runs) |
| P2-012 | L43 | the last weeks of 2026 gave a preview | 8 | CODE-TYPE | TYPE | The today line appears: "Nov 2026" in mono. We are here. | lock | DOG10 | — |
| P2-013 | L43 | attack some of the mathematics that encryption relies on | 12 | CODE-ABSTRACT | C | Real mathematics: points of an elliptic curve over a finite field drawn as a lattice; a network tendril cuts across it. | orbit | ROS10 | illustrative maths |
| P2-014 | L43 | a power grid's controls | 10 | GEN-STILL | A | A grid control room at night, wall-sized network map, one operator small and from behind. | lock | G3 | — |
| P2-015 | L43 | the NSA, the White House cyber office | 14 | CODE-TYPE | TYPE | The record: real headlines set in the Archive voice with dates in mono, one per beat down a timeline. | drift R | DOG7, DOG13 | White House PDF, Reuters, AP, NYT |
| P2-016 | L43 | a rare joint statement | 9 | CODE-TYPE | TYPE | The joint statement's opening lines set as a document page; no logos. | push | DOG7 | joint statement PDF |
| P2-017 | L45 | can help design a new pathogen | 12 | CODE-ABSTRACT | F | THE MIRROR. A protein from a real PDB file drawn in code, split by a hairline mirror: the same structure on both sides. | lock | MIA3, MIA9 | PDB |
| P2-018 | L45 | mirror life | 12 | CODE-ABSTRACT | F | A chiral molecule and its mirror twin rotating either side of the line, identical and opposite. | orbit | MIA8 | chemistry |
| P2-019 | L45 | drone swarms … submarines | 13 | CODE-TYPE | TYPE | An inventory plate: precise line drawings (drone, sensor buoy, submarine, phone, lab bench) in a museum-catalogue grid, one lit at a time. | lock | DOG13, TCR12 | — |
| P2-020 | L45 | tailored to each of us | 10 | CODE-ABSTRACT | C | A grid of thousands of small screens, each lit a slightly different hue and pattern. | pull | ROS5 | — |
| P2-021 | L47 | The encryption episode is a useful template | 12 | CODE-TYPE | TYPE | A one-line diagram: capability appears → pause → defences upgraded, while the main line carries on. | drift R | DOG10 | script |
| P2-022 | L47 | export controls … permits … defence contracts | 11 | CODE-TYPE | TYPE | Three hairlines run from a government node to a lab node, each labelled in mono. | lock | DOG10 | script |
| P2-023 | L47 | trigger pauses like this as a matter of course | 12 | CODE-ABSTRACT | C | The network grows until it meets a hairline, waits (still, pulsing), then continues when the line clears. | lock | ROS6 | — |
| P2-024 | L49 | the Pact | 9 | CODE-TYPE | TYPE | "The Pact" in Archivo wide; the card splits into two halves: international and domestic. | lock | DOG10 | script |
| P2-025 | L49 | shares what the takeoff produces | 8 | CODE-TYPE | TYPE | The two halves label themselves; the domestic half fills with a field of small dots (people). | lock | DOG10 | script |
| P2-026 | L51 | the best inspection tool is the chip itself | 11 | GEN-STILL | B | THE CHIP (one asset, reused in P4): a translucent package, exploded layers, single cool key light. ROUTE: generated still + 2.5D; P4-022 is an image edit of the P2-026 chip so it stays one object. | orbit | TCR6, TCR7 | — |
| P2-027 | L51 | much as a passport proves who you are | 10 | CODE-TYPE | TYPE | A passport-style data block attaches to the chip in mono: location, workload, signature digits ticking. | lock | DOG13 | — |
| P2-028 | L51 | a large secret training run becomes very hard to hide | 12 | CODE-CHART | D | World map of compute as dots; one hidden cluster lights up as it is counted. | push | DOG12 | illustrative |
| P2-029 | L51 | watch the data leaving a data centre | 10 | CODE-ABSTRACT | C | Streams leave a building outline and pass through a thin measuring line without touching it. | lock | DOG2 | — |
| P2-030 | L53 | independent testing | 12 | GEN-STILL | B | A white test room, a glass vessel on a plinth (ref TCR5); the network is composited inside the glass in code. | push | TCR5, TCR3 | — |
| P2-031 | L53 | behaves differently when it thinks it is being watched | 10 | CODE-ABSTRACT | C | Rhyme of P2-007, inside the glass: still while observed, re-forming the moment the frame dims. | lock | TCR5 | — |
| P2-032 | L53 | about sixty days | 10 | CODE-TYPE | TYPE | A 60-day calendar grid fills in mono; the next generation waits in grey beside it. | lock | DOG13 | script |
| P2-033 | L53 | a longer list | 14 | CODE-TYPE | TYPE | An editorial page (ref DOG7): weights, whistleblowers, DNA screening, grids and water, launch decisions. Each item lights in turn. | drift R | DOG7, DOG13 | script |
| P2-034 | L55 | None of it holds if it stays national | 11 | CODE-3D | A | Earth at night, rotating slowly from the Americas toward East Asia. ROUTE: three.js globe from NASA Black Marble + Blue Marble textures; camera and terminator fully controlled. | orbit | SAS1 | NASA Black Marble |
| P2-035 | L55 | access in exchange for verification | 11 | CODE-TYPE | TYPE | A two-way loop: chips accounted for ↔ compute, models and a revenue share. | lock | DOG10 | script |
| P2-036 | L55 | a fixed share of that computing | 10 | CODE-CHART | D | A compute bar with a fixed slice lifting out, labelled "climate". | lock | DOG9 | script |
| P2-037 | L55 | in place before the technology arrives | 9 | CODE-TYPE | TYPE | Gap Ruler: Pact markers placed left of the late-2028 crossover. | lock | DOG10 | WG |
| P2-038 | L57 | the economy needed their work | 11 | GEN-STILL | E | RHYME C. The P1-005 port shift change, regraded colder and seen from the same position. | drift R | I6 | — |
| P2-039 | L57 | the intelligence curse | 11 | GEN-STILL | D | Pumpjacks in heat haze at dusk, silhouettes, a distant lit compound. SM: "resource curse". | lock, SM | C6 light | — |
| P2-040 | L57 | passing laws before 2030 | 8 | CODE-TYPE | TYPE | Gap Ruler with 2030 marked hard; the laws must land to its left. | lock | DOG10 | script |
| P2-041 | L59 | a national AI dividend fund | 12 | CODE-CHART | D | Flow diagram: levies on computing and model use → fund → every citizen (a field of dots receiving). | drift R | DOG10 | script |
| P2-042 | L59 | Payments then step up automatically | 11 | CODE-CHART | D | Three-step stair (wage supports → partial → full dividend); the statistics agency's trigger marked at each step. | lock | DOG9 | script |
| P2-043 | L59 | Anyone who wants a job | 10 | GEN-STILL | E | A care worker and an older man walking slowly in a garden at golden hour, small in frame. | drift R | I24 | — |
| P2-044 | L59 | Since 1982, Alaska | 11 | GEN-STILL | A | An Alaskan town under mountains at blue dusk, the first warm windows of the film's night (refs C1–C3). | push | C1, C3 | — |
| P2-045 | L59 | through booms and busts | 11 | CODE-CHART | D | Alaska PFD payout per year, 1982–2026, solid (real history). | lock | DOG9 | Ext: Alaska PFD |
| P2-046 | L59 | a resource far larger than Alaska's oil | 10 | CODE-ABSTRACT | spine | The PFD chart shrinks to one small tile beside the 108,000-cube block. No new numbers. | pull | TCR4 | WG labour |
| P2-047 | L61 | Suppose all of that gets built in time | 11 | CODE-TYPE | TYPE | The Pact diagram assembles complete; every part lit. | lock | DOG10 | script |
| P2-048 | L61 | China would have to decide | 10 | CODE-3D | A | Earth at night: both coasts of the Pacific lit, the limb thin and blue. ROUTE: three.js globe from NASA Black Marble + Blue Marble textures; camera and terminator fully controlled. | orbit | SAS1 | NASA Black Marble |
| P2-049 | L61 | with the coin still in the air | 14 | CODE-3D | A | THE COIN still spinning; for the first time, sunrise light catches it from screen right. Dip to black. | lock | SAS4 | — |

## Part Three: The Mind (L63–87)

- **Hour:** First light
- **Grade:** Heat: rising. The second surface arrives: Spectral (DOG7/10/13), a light paper ground with lilac-to-lime gradients, for discovery. Photographs: true-colour microscopy (SEM greys, stained pinks and violets), white labs, first light through windows.
- **Looks:** F Micro world · C Network · B Glass machine · E for the clinic
- **Idea:** Real mathematics and real biology drawn in code: the zeta zeros, the primes, the cell. The film shows the thing itself, never a metaphor for it.
- **Person moment:** P3-029: a parent on a kitchen floor at 3 a.m., a feverish child asleep on their shoulder, lit only by a phone.
- **Inspiration refs:** MIA2, MIA3, MIA7, MIA8, MIA10, TCR3, TCR15, ROS1, I23

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P3-001 | L63 | Part Three. The Mind. | 5 | CODE-TYPE | TYPE | Part card on the Spectral surface (light ground, lilac to lime, black type) to mark the turn to discovery (v03 frame), or Terra if Spectral is not approved. | lock | DOG10 | — |
| P3-001a | L63 | (burst) | 5 | MONTAGE | X | BURST: THE SMALL WORLD. Circles from Part Three only, faster (every 5 frames): a cell, an iris, a petri dish, a microscope field, an MRI slice, a dilution-refrigerator plate, a wafer, a zeta-zero plot ring. | lock | MIA2, MIA8, MIA10, TCR14 | HF + code |
| P3-002 | L65 | science is where that shows first | 10 | CODE-ABSTRACT | C | Network tendrils reach into a lattice of numerals in mono. | push | ROS10 | — |
| P3-003 | L65 | a proof of the Riemann hypothesis | 13 | CODE-CHART | C | The real zeros of the zeta function drawn as points of light up the critical line, computed (mpmath). | crane up | ROS6 | computed |
| P3-004 | L65 | how prime numbers are spread along the number line | 12 | CODE-CHART | C | The primes as ticks on a number line receding to a vanishing point; the prime-counting staircase above. | push | DOG2 | computed |
| P3-005 | L65 | seventeen million lines of code | 12 | CODE-TYPE | TYPE | Lean-style proof text scrolling past (set in code), a mono counter climbing to 17,000,000. | lock | DOG13 | AP, TechSpot |
| P3-006 | L65 | confirmed it within a day | 8 | CODE-TYPE | TYPE | A checker log ends on one word, "verified", in mono. | lock | — | — |
| P3-007 | L65 | still working to absorb the mathematics | 11 | GEN-STILL | A | An empty lecture hall at dawn, blackboards full, first light raking across chalk. | push | — | — |
| P3-008 | L67 | three hundred most-studied open problems | 13 | CODE-CHART | D | 300 squares: about 3 lit in an average year, then nearly a third lit since May 2026; 32 of the top hundred row. | lock | DOG12 | Binder |
| P3-009 | L67 | twelve thousand and thirty-five thousand years | 13 | CODE-CHART | D | A linear timeline pulls back from 2026 past the pyramids and the end of the ice age; the 12–35k-year bracket lands far left. | pull (axis) | DOG3 | Binder |
| P3-010 | L69 | robots run experiments around the clock | 12 | STOCK | B | A self-driving lab at night: white benches, arms moving vials, symmetrical aisle. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | push | TCR3, TCR15 | — |
| P3-011 | L69 | materials can be designed backwards | 12 | CODE-ABSTRACT | B | A property curve drawn first, then a crystal lattice assembles to match it. | orbit | TCR11 | — |
| P3-012 | L69 | batteries … magnets … membranes … alloys | 11 | GEN-STILL | B | Four specimens on a white bench in a row, one hard key, like a museum plate. | drift R | TCR1, TCR15 | — |
| P3-013 | L69 | quantum computers that correct their own errors | 11 | GEN-STILL | B | A dilution refrigerator rendered in near-monochrome on black with one cool accent; not the gold cliché. | orbit | TCR8, TCR14 | — |
| P3-014 | L69 | AI-designed catalysts | 10 | CODE-ABSTRACT | F | Molecules as crisp line drawings on the Spectral surface, snapping into new bonds on a catalyst lattice. | push | MIA3 | — |
| P3-015 | L71 | a predictive virtual cell | 14 | STOCK | F | HERO. Inside a living cell in true-colour microscopy palette (SEM greys, stained pink and violet), shallow focus, slow drift through organelles. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | drift R | MIA2, MIA7 | — |
| P3-016 | L71 | fewer than three in ten drugs | 12 | CODE-CHART | D | Two 100% bars: 28% → 45%; a tick at 44.6% for rare diseases. | lock | DOG9 | BIO/Informa |
| P3-017 | L71 | catches most of those failures on a computer | 11 | CODE-ABSTRACT | F | Hundreds of candidate points flow toward a cell outline; most fade before a hairline marked "first patient". | lock | MIA4 | — |
| P3-018 | L73 | Every cell type in the human brain is catalogued | 12 | CODE-ABSTRACT | C | A brain as a point atlas, each cell type its own colour (network language). | orbit | ROS11, MIA4 | Allen atlas style |
| P3-019 | L73 | implants that restore lost speech | 11 | GEN-STILL | E | A rehab corridor in morning light; a patient takes steps between parallel bars with a physio, wide, from behind. | drift R | I24 light | — |
| P3-020 | L75 | Malaria kills around six hundred thousand | 12 | CODE-CHART | D | WHO malaria deaths 2000–2024 solid, then dashed from today. | lock | DOG6 | Ext: WHO |
| P3-021 | L75 | A single-dose cure | 10 | GEN-STILL | F | Macro: red blood cells, one carrying a parasite, true colour, SEM-style. | push | MIA7 | — |
| P3-022 | L75 | sort out the males with machine vision | 12 | ARCHIVE | B | Debug sorting footage (licence) with code overlay: machine-vision boxes and mono class labels. | lock, SM | MIA4 | Verily/Debug |
| P3-023 | L75 | one region at a time | 11 | CODE-CHART | D | Map of sub-Saharan Africa; regions clear one by one (marked illustrative). | lock | DOG12 | illustrative |
| P3-024 | L75 | more children reaching school age | 12 | GEN-STILL | E | A dirt road to a school at early morning, children small and far, long shadows, no faces. | drift R | I13 light | — |
| P3-025 | L75 | Tuberculosis follows | 9 | GEN-STILL | F | SEM-style black-and-white bacteria (ref MIA8). | push | MIA8 | — |
| P3-026 | L77 | short around eleven million health workers | 11 | GEN-STILL | E | A crowded clinic waiting room from high, warm light, nobody in close-up. | lock | I24 | WHO |
| P3-027 | L77 | a team of world-class specialists | 11 | CODE-ABSTRACT | C | Several networks gather close as one team; their links interleave. | lock | ROS9 | — |
| P3-028 | L77 | They have read the whole medical literature | 9 | CODE-TYPE | TYPE | Columns of paper titles streaming upward and absorbed (real public titles set in code). | lock | DOG13 | — |
| P3-029 | L77 | three in the morning | 18 | GEN-STILL | E | PERSON MOMENT. A parent on a kitchen floor at 3 a.m., child asleep on their shoulder, the only light a phone. Shot wide from the doorway; mostly darkness. Breathing motion only. ROUTE: generated still + 2.5D depth parallax; mist, haze, dust or screen glow added in code. | lock | C6 light | — |
| P3-030 | L77 | small wearable sensors | 11 | CODE-CHART | D | A continuous trace in mono; a small deviation flagged months before an appointment marker. | drift R | MIA5 | illustrative |
| P3-031 | L77 | catches a new outbreak within a week | 10 | CODE-CHART | D | World sensor map; one cluster flares and is ringed inside a week. | lock | DOG12 | illustrative |
| P3-032 | L79 | seven to ten years to diagnose | 12 | CODE-CHART | D | Two horizontal duration bars: 7–10 years → months. | lock | DOG9 | WHO |
| P3-033 | L79 | told the pain is normal | 10 | CODE-TYPE | TYPE | Appointment dates across ten years in mono, each struck through, then a single date that holds. | drift R | DOG13 | — |
| P3-034 | L79 | Cervical cancer kills around three hundred and fifty thousand | 11 | CODE-CHART | D | Deaths per year, solid to today, then falling steeply (dashed). | lock | DOG6 | WHO |
| P3-035 | L81 | sixteen million lives a year | 11 | CODE-CHART | D | Top causes of death as horizontal bars; heart disease and stroke lit. | lock | DOG9 | Ext: WHO GHE |
| P3-036 | L83 | a run of firsts | 15 | CODE-TYPE | TYPE | The Gap Ruler carries the firsts: cholesterol edit 2032, Alzheimer's test, insulin cells, hearts regrown, HIV, cancer by 2040. One caption each. | drift R | DOG10 | forecasts |
| P3-037 | L83 | damaged hearts are regrown | 10 | GEN-STILL | F | Macro: heart muscle cells re-forming, violet and white (ref MIA10). | push | MIA10 | — |
| P3-038 | L85 | five and a half million people a year | 12 | CODE-CHART | D | Deaths averted 0 → 5.5M a year, end label 37M in total. | lock | DOG6 | WG quarterly |
| P3-039 | L85 | life expectancy three to four years higher | 12 | CODE-CHART | D | Dumbbells: world and the lowest regions, today vs 2040. | lock | DOG9 | Ext: UN WPP |
| P3-040 | L85 | die young of diseases we already know how to beat | 10 | GEN-STILL | E | A rural clinic at sunrise, solar panel on the roof, a queue small in the distance. | drift R | S4 light | — |
| P3-041 | L87 | Curing cancer outright would add only two or three years | 11 | CODE-CHART | D | Two bars: +2–3 years vs +~15 years. | lock | DOG9 | script |
| P3-042 | L87 | doubled their remaining lifespan | 10 | CODE-CHART | D | Old mice: 8.9 → 18.5 weeks of life left. | lock | DOG9 | Macip et al. 2024 |
| P3-043 | L87 | resets cells to a younger state | 12 | CODE-ABSTRACT | F | A cell field on the Terra surface: hot, tired cells cool back to indigo one by one. | lock | MIA2 | — |
| P3-044 | L87 | that payoff arrives after 2040 | 9 | CODE-TYPE | TYPE | The Gap Ruler extends past its right edge for the first time; a marker lands beyond 2041. | pull | DOG10 | — |

## Part Four: The Engine (L89–101)

- **Hour:** Sunrise
- **Grade:** Ink: hull green. Photographs: the literal sunrise, but ungraded: grey steel, white mist, low sun from screen right, long shadows.
- **Looks:** A Orbit · B Glass machine · D Terra charts · E crews
- **Idea:** The literal sunrise. Every hero shot in this Part has the sun in frame or just off it, camera right.
- **Person moment:** P4-019: two line workers on the crossarm of a giant tower in morning mist, tiny against the steel (ref G4).
- **Inspiration refs:** G7, G4, G1, S1, S3, S4, G5, TCR7, TCR9, SAS2

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P4-001 | L89 | Part Four. The Engine. | 5 | CODE-TYPE | TYPE | Part card: the Earth half-risen, the limb burning (v03 system). | lock | DOG10 | — |
| P4-002 | L91 | the limit on AI is electricity | 13 | STOCK | A | HERO. Transmission towers marching through layered dawn mist (ref G7), sun just off frame right. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | drift R | G7 | — |
| P4-003 | L91 | about the output of a thousand large power stations | 11 | CODE-CHART | D | Unit visual: 1,000 tiny power-station marks pack into one terawatt block. | pull | DOG12 | — |
| P4-004 | L91 | about fifteen terawatts | 13 | CODE-CHART | D | Stacked area 3.9 → 15 TW, AI's share on top as its own band. | lock | DOG6 | WG quarterly |
| P4-005 | L93 | burn natural gas beside it | 11 | GEN-STILL | A | Gas turbines beside a data campus at dusk, exhaust lit from below. SM: "designed life 40 years". (Reused dark in the Ending.) | push, SM | DC1, DC2 | — |
| P4-006 | L93 | for the forty years they are designed to last | 11 | CODE-TYPE | TYPE | A plant-lifetime bar runs off the right end of the Gap Ruler to 2066. | pull | DOG10 | script |
| P4-007 | L93 | stays in the air for centuries | 10 | CODE-ABSTRACT | D | A heat field slowly thickening over a dark horizon (ref DOG3). | lock | DOG3 | — |
| P4-008 | L95 | solar leads it | 14 | STOCK | A | HERO. Sunrise over a vast solar field, rows to the vanishing point, sun in frame right. The film's literal dawn. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | drift R | S1, S3 | — |
| P4-009 | L95 | the cheapest electricity there has ever been | 11 | CODE-CHART | D | Module price falling year by year (solid history). | lock | DOG6 | Ext: BNEF |
| P4-010 | L95 | passed three terawatts | 11 | CODE-CHART | D | Solar fleet bars: real years solid, simulated years outlined; 2025 share under a tenth. | lock | DOG9 | SolarPower Europe, Ember |
| P4-011 | L95 | once robots take over the installation | 12 | GEN-VIDEO | E | Installation robots laying panels at golden hour, crews small behind them (ref S4). ROUTE: generate 5 s at 720p, slow 2x with frame interpolation, upscale to 1080p. | drift R | S4 | — |
| P4-012 | L95 | supplying nearly half of it | 10 | CODE-CHART | D | 100% bars: under 10% → nearly half. FLAG: source pending (see open items). | lock | DOG9 | PENDING |
| P4-013 | L95 | balances that much sunshine against millions of loads | 12 | CODE-ABSTRACT | C | A continent at night as a network: loads and supply balancing in a slow pulse. | lock | ROS11 | — |
| P4-014 | L95 | Cheap sodium batteries | 10 | GEN-STILL | B | Battery cells in glass-machine style, one cool light (ref TCR6). | orbit | TCR6 | — |
| P4-015 | L97 | the sunniest land is rarely where people live | 11 | CODE-CHART | D | Map: a sunshine heat field over desert, population lights elsewhere; the gap between them. | lock | DOG12 | Ext: solar atlas |
| P4-016 | L97 | eighty million kilometres | 10 | CODE-CHART | D | Two equal bars: today's grid vs what must be added or replaced by 2040. | lock | DOG9 | IEA |
| P4-017 | L97 | survey and route a thousand kilometres of line in a week | 13 | CODE-ABSTRACT | A | A route draws itself across real elevation contours (public SRTM data), checking off survey marks. | drift R | G7 | SRTM |
| P4-018 | L97 | solid-state versions | 10 | GEN-STILL | B | A solid-state transformer render, open frame, copper and silicon (ref G5). | orbit | G5 | — |
| P4-019 | L97 | Robots string the lines | 16 | GEN-STILL | E | PERSON MOMENT. Two line workers on the crossarm of a giant tower in morning mist, robots stringing cable beside them (ref G4). ROUTE: generated still + 2.5D depth parallax; mist, haze, dust or screen glow added in code. | lock | G4, G1 | — |
| P4-020 | L97 | continental supergrids | 11 | CODE-CHART | A | Map: HVDC lines across land and under the sea join national grids; light pulses along them. | pull | DOG1 | CIGRE |
| P4-021 | L99 | two thousand times as much computing power | 12 | CODE-CHART | D | Unit-block pull-out: one block today, 2,000 by 2040. | pull | TCR4 | WG quarterly |
| P4-022 | L99 | stacked into three-dimensional blocks with coolant | 12 | GEN-STILL | B | THE CHIP from P2, now stacked; coolant channels as clear glass through the layers, no glow (ref TCR7). ROUTE: generated still + 2.5D; P4-022 is an image edit of the P2-026 chip so it stays one object. | orbit | TCR7, TCR6 | — |
| P4-023 | L99 | Light replaces copper | 11 | CODE-ABSTRACT | C | Streams of light between chip packages, fine as the DOG8 fan. | lock | DOG8, DOG2 | — |
| P4-024 | L99 | the reversible computer | 10 | CODE-ABSTRACT | C | A computation runs forward and then backward, its streams retracing; the Gap Ruler marks "after 2040". | lock | DOG1 | — |
| P4-025 | L101 | Its fuel comes from seawater | 10 | GEN-STILL | A | Open sea at dawn, horizon dead level, moon fading (ref SAS2). | lock | SAS2 | — |
| P4-026 | L101 | a plasma many times hotter than the Sun | 13 | STOCK | B | Inside a tokamak: the ring of plasma brightens (ref TCR9), one-point, symmetrical. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | push | TCR9 | — |
| P4-027 | L101 | more than ten times the power | 10 | CODE-CHART | D | One bar: heating power in, more than ten times out. | lock | DOG9 | script |
| P4-028 | L101 | the first fusion power plants are under construction | 11 | GEN-STILL | A | A fusion plant construction site at sunrise, cranes tiny against the dome. | drift R | G1, DC2 | — |

## Part Five: The Hands (L103–119)

- **Hour:** Golden morning
- **Grade:** Heat: high. The Earth fills the lower frame, its limb burning wide. Photographs: documentary daylight, the colours of work as found (hull green, container red, hi-vis), then hard white sun on the Moon.
- **Looks:** E Working world · B factory cells · A the Moon
- **Idea:** Things being built. Rhymes pay off: the empty port from Part One is now full, shot from the same position.
- **Person moment:** P5-012: a laid-off office worker on the steps outside, dawn, phone in hand. The labour gap at the scale of one person.
- **Inspiration refs:** I13, I24, I15, I5, I17, I32, I10, SAS6, SAS7, SAS4, TCR2

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P5-001 | L103 | Part Five. The Hands. | 5 | CODE-TYPE | TYPE | Part card: the Earth filling the lower frame, the limb burning wide; span 2030–2040 bracketed (v03 frame). | lock | DOG10 | — |
| P5-002 | L105 | people still do most of the world's physical work | 11 | GEN-STILL | E | Two dockers on a quay in morning sun, full figures, ship behind (ref I24). | drift R | I24, I13 | — |
| P5-003 | L105 | design a better factory in an afternoon | 12 | CODE-TYPE | TYPE | Split frame: a mono clock running 13:00 → 17:00 beside five years of permit stamps filling a calendar. | lock | DOG13 | script |
| P5-004 | L105 | special economic zones, usually at deepwater ports | 13 | GEN-STILL | A | RHYME A pays off. Same position as P1-039, now golden morning: halls rising, cranes working, ships berthed. ROUTE: generated still + 2.5D depth parallax; mist, haze, dust or screen glow added in code. | lock | I6, I22 | — |
| P5-005 | L107 | a factory cell can make a copy of itself | 14 | GEN-STILL | B | A white factory cell builds its copy beside it; the copies tile outward. Mono doubling counter. ROUTE: one generated factory-cell still; the tiling outward and the counter in code (2.5D). | pull | TCR2, TCR4 | WG |
| P5-006 | L107 | people set the goals and check the work | 11 | GEN-STILL | E | An engineer on a gantry above a robotic hall, gold window light, small. | lock | I17, I8 | — |
| P5-007 | L107 | doubles roughly every year | 10 | CODE-CHART | D | Zone capacity doubling each year, on a linear axis that zooms out. | pull (axis) | DOG6 | WG |
| P5-008 | L107 | about a hundred million by 2038 | 11 | CODE-CHART | D | Humanoid production bars: 1M (2031) → 100M (2038) a year. | lock | DOG9 | WG |
| P5-009 | L107 | the difference between renting and owning | 11 | GEN-STILL | E | A young couple from behind in front of a new house at dusk, porch light on, street just finished. | drift R | I5 light | — |
| P5-010 | L109 | hard on people who work for a living | 12 | BLENDER | spine | The cubes return: thinking cubes have turned machine-coloured; the physical cubes huddle, still human. | orbit | TCR1 | WG labour |
| P5-011 | L109 | the office work that pays for mortgages | 11 | GEN-STILL | A | An office tower at night, half its floors dark, symmetrical. (Reused in the Ending.) | lock | DC5 | — |
| P5-012 | L109 | wages come under pressure | 16 | GEN-STILL | E | PERSON MOMENT. A laid-off office worker on concrete steps at dawn, phone in hand, wide and small. | lock | I26 | — |
| P5-013 | L109 | the dividend and the job guarantee have to grow | 11 | CODE-CHART | D | Two illustrative lines: work income falling, dividend rising to meet it. No numbers. | lock | DOG9 | illustrative |
| P5-014 | L111 | Steel alone | 10 | CODE-CHART | D | One stacked bar of world CO2 with steel's 7–9% lit. | lock | DOG9 | IEA, worldsteel |
| P5-015 | L111 | burning coal to strip the oxygen | 11 | GEN-STILL | D | A blast furnace pour: molten orange, sparks, a worker small in silver (ref I16). | push | I16 | — |
| P5-016 | L111 | runs electricity through molten ore | 12 | CODE-ABSTRACT | B | Explainer on the Terra surface: a molten-oxide cell as a crisp cutaway line drawing; the molten ore is the burning field, oxygen rises as white dots. | lock | TCR12 | — |
| P5-017 | L111 | more than a third of the world's heavy industry | 11 | CODE-CHART | D | Industry on new processes 3% → 36%. | lock | DOG6 | WG quarterly |
| P5-018 | L111 | a nerve agent as easily as a fertiliser | 11 | GEN-STILL | B | THE MIRROR returns: modular chemical units on white, the frame split by a hairline mirror. (Reused in the Ending.) | lock | TCR4, I8 | — |
| P5-019 | L113 | About two billion people lack safe drinking water | 11 | GEN-STILL | E | A dry coastal town at dawn: sea on one side, bare land on the other (ref C5 light). | drift R | C5 | WHO |
| P5-020 | L113 | about twenty cents | 11 | CODE-CHART | D | Desalination cost bars falling: >$1 → <$0.40 → $0.20; a Spain marker at ~$0.60. | lock | DOG9 | DEWA, industry |
| P5-021 | L113 | lined with greenhouses | 14 | STOCK | A | HERO. From high altitude: a sea of white greenhouse roofs meeting the sea at golden hour. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | drift R | S3 subject | — |
| P5-022 | L115 | Robots lay high-speed rail | 11 | GEN-STILL | E | A rail-laying machine at dusk, new track running to a vanishing point (ref I13). | lock | I13, I6 | — |
| P5-023 | L115 | one in every four tonnes | 9 | CODE-CHART | D | A 100% bar with a quarter lit: recycled critical minerals. | lock | DOG9 | WG |
| P5-024 | L117 | tanks like the ones that brew beer | 11 | GEN-STILL | E | Steel fermentation tanks, a worker small on the catwalk (refs I17, I32). | push | I17, I32 | — |
| P5-025 | L117 | tens of billions of animals | 10 | CODE-CHART | D | Unit field of dots, each a billion animals, fading out. | pull | DOG12 | FAO |
| P5-026 | L117 | irrigation that waters each plant individually | 10 | GEN-STILL | E | Drip lines across a field at sunrise, one drop catching the light. | rack | I21 | — |
| P5-027 | L119 | Artemis II carried four astronauts around the Moon | 12 | ARCHIVE | A | NASA Artemis II footage (public domain). | — | SAS6 | NASA |
| P5-028 | L119 | a permanent base near the lunar south pole | 12 | GEN-STILL | A | Lunar south pole: low sun, kilometre-long shadows, a small base on a crater rim (ref SAS6). | drift R | SAS6, SAS4 | — |
| P5-029 | L119 | a small fraction of the energy | 11 | CODE-CHART | A | Two gravity wells drawn to scale, Earth's deep and the Moon's shallow. | lock | DOG3 | standard values |
| P5-030 | L119 | electromagnetic launchers | 12 | GEN-STILL | A | A mass driver on the Moon throws a capsule off the rail into black sky, hard sun. ROUTE: generated lunar still + 2.5D; the capsule leaving the rail added in code. | lock | SAS3 | — |
| P5-031 | L119 | Reusable tugs, refuelled at depots | 12 | GEN-STILL | A | An orbital tug closes on a depot above Earth, sunlight raking across the hardware (refs SAS7, SAS4). ROUTE: generated still + 2.5D depth parallax; mist, haze, dust or screen glow added in code. | push | SAS7, SAS4, SAS5 | — |
| P5-032 | L119 | beams solar power to the ground | 11 | CODE-ABSTRACT | A | A thin hard line from orbit to a receiver field at dawn, drawn in one frame. | lock | SAS1 | — |

## Part Six: The Home (L121–133)

- **Hour:** Noon heat
- **Grade:** Heat: dangerous. Terra fields laid over true-colour photographs of real places: the burn spreads, the cool indigo body shrinks. Relief arrives as mist, sea and rain.
- **Looks:** D Terra heat over photographs · A · E
- **Idea:** Heat as a field, drawn in code over real places. Then the slow cure: rock to flour, one boulder breaking into a cloud of grains.
- **Person moment:** P6-007: a lone cyclist in an orange, heat-hazed street at noon (ref C6), small, with nowhere cool to go.
- **Inspiration refs:** C5, C6, DOG11, DOG5, DOG3, DOG12, C2, C4

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P6-001 | L121 | Part Six. The Home. | 5 | CODE-TYPE | TYPE | Part card (frame exists): red heat field, Gap Ruler. | lock | DOG10 | — |
| P6-002 | L123 | a planet in crisis | 12 | CODE-ABSTRACT | D | The Earth as DOG11: a cool indigo body, the limb burning from below; the burn creeps upward across the disc. ROUTE: heat-field Earth in code (TERRA). | orbit | DOG11, DOG5 | NASA LST |
| P6-003 | L123 | about forty-three billion tonnes | 12 | CODE-CHART | D | Emissions 1960–2026 solid, simulation dashed: flat to the early 2030s, then down to 25 Gt. | lock | DOG6 | Ext: GCB; WG |
| P6-004 | L123 | 2024 was the first calendar year above it | 11 | CODE-CHART | D | Temperature line with a 1.5 °C hairline; 2024 crosses it. | lock | DOG6 | Ext: WMO / Berkeley Earth |
| P6-005 | L123 | warming is accelerating | 10 | GEN-STILL | D | A city at sunset under a heat haze, the sun a red disc (ref C5). | push | C5 | — |
| P6-006 | L125 | heat and humidity together stop the human body | 12 | CODE-CHART | D | WET-BULB MAP (chart kit: map). Land as the cool DOG11 body; heat burns in where humid heat passes what the human body can compensate. Data: Kong et al. 2026 (Zenodo 19898481), yearly hours beyond the limit, 15-model CMIP6 mean, at 2C and 2.3C warming (2.3C interpolated; labelled). Opens on the world, then pushes into South Asia and the Gulf, where the burn is widest. Alt: IIASA CSE 10-day wet-bulb heatwaves at 2.0/2.5C. | lock | DOG12, DOG4 | data/wetbulb_uncompensable_hours_2p0_2p3_land.nc |
| P6-007 | L125 | Anyone without somewhere cool to go | 16 | GEN-STILL | D | PERSON MOMENT. A lone cyclist in an orange, hazed street at noon (ref C6); heat shimmer added in code. | lock | C6 | — |
| P6-008 | L125 | the current that carries warm water north | 12 | CODE-CHART | D | The Atlantic on the Terra surface: the northward current as a burning edge along the coast, thinning; the return as a crisp hairline. | lock | DOG3 | — |
| P6-009 | L127 | Heat forecasts go down to the neighbourhood | 11 | CODE-CHART | D | A city block as a Terra heat field; cooling centres as crisp white squares. | push | DOG12 | illustrative |
| P6-010 | L127 | reversing ocean acidification | 11 | GEN-STILL | A | Underwater reef in cool teal light, shafts from the surface. | drift R | MIA2 palette | — |
| P6-011 | L127 | Coral bred to survive hotter water | 11 | STOCK | A | Coral nursery "trees" in blue water, divers small above them. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | push | — | — |
| P6-012 | L127 | Robotic forestry crews | 11 | GEN-STILL | A | A forest in layered morning mist, small machines clearing undergrowth (ref G7 light). | drift R | G7, C4 | — |
| P6-013 | L129 | whether to cool the planet directly | 12 | GEN-STILL | A | A high-altitude aircraft at the edge of space, the thin blue limb below. | lock | SAS1 | — |
| P6-014 | L129 | Mount Pinatubo did the same by accident | 11 | ARCHIVE | A | USGS photographs of the 1991 eruption column (public domain). | push | — | USGS |
| P6-015 | L129 | cooled the planet by about half a degree | 10 | CODE-CHART | D | Global temperature dipping in 1991–93. | lock | DOG6 | Ext: Berkeley Earth |
| P6-016 | L129 | The danger is in stopping | 12 | CODE-CHART | D | Illustrative: temperature held flat, releases stop, the line jumps back. Marked illustrative. | lock | DOG6 | illustrative |
| P6-017 | L129 | That is why it runs under the Pact | 10 | CODE-TYPE | TYPE | The Pact diagram returns; planetary cooling takes its place in the international half. | lock | DOG10 | script |
| P6-018 | L131 | about four and a half billion tonnes | 11 | CODE-CHART | D | Carbon removal ramp to 4.6 Gt. | lock | DOG6 | WG quarterly |
| P6-019 | L131 | long walls of giant fans | 11 | GEN-STILL | A | A direct-air-capture wall in desert at dawn, one-point, symmetrical. | push | TCR11 | — |
| P6-020 | L131 | when it falls on rocks like basalt | 11 | GEN-STILL | A | Rain on a basalt column field in cold mist. | lock | C2, C4 | — |
| P6-021 | L131 | washes down rivers to the sea | 11 | GEN-STILL | A | A braided river reaching the sea, seen from high (ref C2). | drift R | C2 | — |
| P6-022 | L131 | Grind the same rock as fine as flour | 14 | GEN-VIDEO | A | HERO. A boulder in hard light breaks into a slow cloud of grains (cell fracture + particles, CPU). ROUTE: generate 5 s at 720p, slow 2x with frame interpolation, upscale to 1080p. | lock | TCR12 light | — |
| P6-023 | L131 | spread it on farmland | 11 | GEN-STILL | E | A spreader crossing a field at golden hour, rock dust lit gold behind it. | drift R | I4 | — |
| P6-024 | L133 | peak at around four hundred and fifty parts per million | 13 | CODE-CHART | D | Keeling curve plus simulation, peak ~450 in 2040, a 350 ppm reference line. | lock | DOG6 | Ext: NOAA; WG |
| P6-025 | L133 | for a hundred to two hundred and fifty years | 12 | CODE-TYPE | TYPE | The Gap Ruler zooms out (linear) to the year 2290 until the film's whole span is a sliver. | pull | DOG10 | script |
| P6-026 | L133 | the size of all the mining humanity does today | 11 | GEN-STILL | A | A vast open-pit mine at sunrise, haul trucks the size of grains. | push | DC2 | — |

## Ending (L135–147)

- **Hour:** The next dawn
- **Grade:** Ink: black, then the spectrum. The risks are night versions of earlier shots; the full spectrum appears once, at the close, over a real sunrise on the limb.
- **Looks:** A · E · C Network · the coin
- **Idea:** Every rhyme closes. The film ends where the title began, on the limb at sunrise, now with the coin in front of the sun.
- **Person moment:** P7-025: a mother with a newborn in a doorway at sunrise, seen from behind. "A child born this year".
- **Inspiration refs:** SAS2, SAS4, SAS3, SAS1, C1, ROS7, DOG1, I1

| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |
|---|---|---|---|---|---|---|---|---|---|
| P7-001 | L135 | (beat) | 4 | CODE-TYPE | TYPE | Silent beat: the Gap Ruler alone on black, cursor at 2041. | lock | DOG10 | — |
| P7-002 | L135 | racing labs handed control | 11 | CODE-ABSTRACT | C | The drift from P2 takes over the network's search paths. | lock | ROS2 | — |
| P7-003 | L135 | Gas plants built for the race keep running | 9 | GEN-STILL | A | DARK MIRROR: P4-005 regraded to night. | lock | DC1 | — |
| P7-004 | L135 | the dividend falls behind | 9 | GEN-STILL | A | DARK MIRROR: P5-011, every floor now dark. | lock | DC5 | — |
| P7-005 | L135 | makes the wrong thing, or the aerosol releases stop | 10 | GEN-STILL | A | DARK MIRROR: P5-018, then a grounded aerosol aircraft on a night apron. | lock | TCR4 | — |
| P7-006 | L135 | A few megacorporations end up owning | 12 | CODE-CHART | A | Map of zones, fleets and Moon claims; the colours collapse to three owners. | pull | DOG12 | illustrative |
| P7-007 | L137 | Ordinary people have leverage | 11 | GEN-STILL | E | RHYME C closes: the P1-005 port shift change, now in full warm morning sun. | drift R | I6 | — |
| P7-008 | L137 | one question | 10 | CODE-TYPE | TYPE | "What is your plan for sharing the gains from AI before 2030?" in Archivo, in quotation marks, alone on black. | lock | DOG10 | script |
| P7-009 | L137 | vote for candidates who back the treaties | 10 | CODE-TYPE | TYPE | Gap Ruler: the leverage band shrinks year by year after 2029. | lock | DOG10 | script |
| P7-010 | L139 | leave publicly and with colleagues | 12 | GEN-STILL | A | A lab building at night, one door open spilling light, a group of small figures walking out together. | lock | DC5 | — |
| P7-011 | L141 | help a divided group find common ground | 11 | CODE-ABSTRACT | C | Scattered dots drift together into one shared cluster, links forming between them. | lock | ROS9 | — |
| P7-012 | L141 | Every child can have a tutor | 11 | GEN-STILL | E | A child at a kitchen table in golden light with a tablet, over the shoulder, at a distance. | drift R | I15 light | — |
| P7-013 | L141 | seven thousand languages | 11 | CODE-CHART | D | 7,170 squares; the endangered ~44% lit. | lock | DOG12 | Ethnologue 2026 |
| P7-014 | L141 | record their stories while the elders | 11 | GEN-STILL | E | An elder speaking to a small circle at dusk, firelight, faces unseen. | push | — | — |
| P7-015 | L143 | decode the clicks of sperm whales | 13 | STOCK | A | A sperm whale in deep blue light; code overlay: click codas as a mono waveform. ROUTE: free real footage first (NASA/NOAA public domain, Pexels/Pixabay licence, Commons by licence), graded to the film; generate only if nothing fits. | drift R | SAS2 palette | Project CETI |
| P7-016 | L143 | On the far side of the Moon | 11 | GEN-STILL | A | A radio array in a far-side crater, black sky, no Earth in view. | lock | SAS6 | — |
| P7-017 | L143 | Robots assemble telescopes in orbit | 12 | GEN-STILL | A | Robots fitting mirror segments in orbit, hard sun, black space (ref SAS4). ROUTE: generated still + 2.5D depth parallax; mist, haze, dust or screen glow added in code. | orbit | SAS4, SAS7 | — |
| P7-018 | L143 | About five hundred and fifty times farther | 13 | CODE-CHART | A | A linear distance bar that keeps pulling out: Earth, Neptune, Voyager, the solar focus at 550 AU. | pull (axis) | DOG2 | NASA NIAC |
| P7-019 | L143 | continents, oceans and clouds | 14 | CODE-ABSTRACT | A | HERO. An Einstein ring of light resolves into a planet with oceans and clouds (code ring → Blender planet). | push | SAS2 | — |
| P7-020 | L143 | the first probe designed for interstellar space | 11 | GEN-STILL | A | A tiny probe recedes into black, the Sun a hard point behind it. ROUTE: generated probe still; recession and the Sun point in code. | lock | SAS3 | — |
| P7-021 | L145 | machines pass people in physical work too | 12 | BLENDER | spine | The cubes: the physical cubes are matched; the Gap Ruler closes at 2041. | orbit | TCR1 | WG labour |
| P7-022 | L145 | brought all the way down | 10 | CODE-CHART | D | The CO2 line after its 2040 peak, dashed downward toward 350. | lock | DOG6 | WG; illustrative beyond 2040 |
| P7-023 | L145 | a probe that goes there | 10 | GEN-STILL | A | The exoplanet's limb catches its own star; the composition rhymes with the title. ROUTE: generated exoplanet limb + 2.5D. | push | SAS1 | — |
| P7-024 | L147 | I made this film because | 12 | CODE-3D | A | RHYME D. P1-002's Earth night side; this time the terminator arrives and dawn sweeps across the lights. ROUTE: three.js globe from NASA Black Marble + Blue Marble textures; camera and terminator fully controlled. | drift R | SAS1, SAS5 | NASA Black Marble |
| P7-025 | L147 | a child born this year | 18 | GEN-STILL | E | PERSON MOMENT. A mother holding a newborn in a doorway at sunrise, from behind, dignified and quiet. ROUTE: generated still + 2.5D depth parallax; mist, haze, dust or screen glow added in code. | lock | I1 light | — |
| P7-026 | L147 | share in what the machines produce | 11 | GEN-STILL | E | A town square at golden hour, full of people at true scale, wide. | drift R | I24 | — |
| P7-027 | L147 | Humanity is still the one deciding | 12 | GEN-STILL | A | RHYME B closes: P2-010's chamber, now full and warm-lit. | push | — | — |
| P7-027a | L147 | (burst) | 7 | MONTAGE | X | BURST: THE CLOSE. Every circle of the film in reverse order, slowing from 4 frames to 24 per image, landing on the coin turning over the limb. | lock | all | film renders |
| P7-028 | L147 | the coin is still in the air | 16 | CODE-3D | A | THE COIN, still turning, the last time we see it. The camera does not follow it: it pans slowly up and away (tilt + drift, 16 s) off the coin into open space, the coin sliding out of the bottom of frame mid-turn, until the frame holds only black space above the NASA limb (iss061e123823). The film's title lands there in Archivo wide light, as in P1-019. We never see the coin land. | pan up/away | SAS1 | — |
| P7-029 | end | (card) | 10 | CODE-TYPE | TYPE | Haldane 1927 card, full sunrise horizon (frame exists). | lock | DOG7 | — |
| P7-030 | end | (card) | 12 | CODE-TYPE | TYPE | Sources and AI disclosure in the Machine voice. | lock | DOG13 | — |

## Decisions needed

- Surfaces: Terra (DOG11) as the master surface, with Void, Spectral and Print each kept for one job. Approve, or drop Spectral and Print entirely.
- Heat means change: the cool body is the accumulated amount, the burning edge is the rate of change. Approve this as the one rule for colour in data.
- Real orbital sunrises are blue and orange because that is the physics. Keep them true, or grade the NASA plates warmer toward DOG11?
- Coin v01 in code: the emblems (sun over fields / network eclipsing the sun over cracked ground) and the legends (THE VERSION THAT GOES WELL / THAT DOES NOT, MMXL). Change any?
- Circle bursts: three of them (cold open flash-forward, Part Three, the close). The first needs about 6 HF stills composed around a circle; the rest come from our renders and NASA.
- Letterboxing: optionally show photoreal world shots at 2.39:1 inside the 16:9 frame, keeping charts and type full frame.
- P4-012 solar "nearly half": the source is still missing (no solar series in data/).
