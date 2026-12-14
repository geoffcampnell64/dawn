# On-screen labels audit (14 Dec 2026)

Geoff's note: "We have little explainer text on clips, like 'power plant permits' or 'the same government'. A lot of those could be taken off ... Unless it really adds or gives important context, or is a NASA credit or military credit, it shouldn't be there."

Read-only audit of every explainer label and caption over footage, photos, plates, 3D renders and illustrations in the cut that is in FILM v4 (`renders/FILM/manifest_20261214_2000.txt`), found by following the imports from each section's top component. No code was changed. Full list with reasons: `labels_audit.csv` (same folder).

## How to read it
- **Classes.** KEEP-CREDIT = NASA, agency, military or footage credit, or a data/paper source line. KEEP-CONTEXT = adds something the narration and picture do not, which the viewer needs. REMOVE = says what the narration says or labels what the picture plainly shows. UNSURE = Geoff's call (reason given).
- **Strict rule applied.** If the narration says it, or the picture plainly shows it, the label is REMOVE, even when it is accurate.
- **Not counted (kept by the standing rules):** chart and data-map titles, axis labels, direct line labels and data read-outs; the SIMULATION tag and the EXPERT FORECAST mark; quote cards; Part, section and title cards; text that is part of a drawn screen or document (the telehealth app, the battle-map UI, the charter's clauses, the ballot, the letter). The audit does list explainer sentences that sit on a chart but only restate the narration (e.g. "machines pass people", "not fixed yet").
- **Rows.** One row = one label on one shot. Where a shot stacks several small callouts that share a verdict, they are in one row and the extra line numbers are in brackets. So "rows" understates the number of strings: the 401 REMOVE rows hold about 630 separate strings.
- **Film time.** Section start + the cue word's time from `vo/<Part>/words.json` (P3B through `p3b/time.ts` toNew; Section A through `warpA.ts`; P2A/P2B through their warps, from the evaluated shot lists). "~" = shot start or nearest cue, within about 2 s. Format m:ss (seconds).

## Counts (rows)

| Section (starts) | KEEP-CREDIT | KEEP-CONTEXT | REMOVE | UNSURE | rows |
|---|---:|---:|---:|---:|---:|
| OPENING (0:00) | 0 | 0 | 0 | 0 | 0 |
| SECTION-A (0:49) | 3 | 4 | 7 | 1 | 15 |
| SECTION-B (3:42) | 2 | 2 | 18 | 0 | 22 |
| SECTION-C (5:52) | 4 | 4 | 24 | 3 | 35 |
| P2A (7:45) | 16 | 3 | 45 | 3 | 67 |
| P2B (11:34) | 17 | 2 | 78 | 0 | 97 |
| P3A (16:55) | 8 | 2 | 35 | 2 | 47 |
| P3B (20:37) | 15 | 6 | 47 | 2 | 70 |
| P4 (25:33) | 4 | 4 | 27 | 1 | 36 |
| P5 (30:20) | 7 | 1 | 52 | 1 | 61 |
| P6 (35:48) | 6 | 5 | 27 | 4 | 42 |
| P7 (40:16) | 23 | 6 | 41 | 2 | 72 |
| COIN-END (44:32) | 0 | 0 | 0 | 0 | 0 |
| **Total** | **105** | **39** | **401** | **19** | **564** |

OPENING and COIN-END have no explainer labels (paper pages, the Wells quote card, the title and the Part One card only).

By kind: P2B (the levers, the L53 list, the Pact illustrations) and P5 (one big label on nearly every footage shot) carry the most. Almost every one of them repeats the narration word for word as it is spoken. P3B's big number lines (`Says`), P4's labels and the P2A/P2B/P4 diagram callouts are the same pattern.

## The 10 most obvious REMOVEs

| # | Section · shot | Time | Text | Narration under it |
|---|---|---|---|---|
| 1 | P2B · P2-022a government | 11:45 | the same government | L47 "The same government ..." |
| 2 | P2B · P2-022c permits | 11:53 | power-plant permits (+ caption "A nuclear power station, time-lapse") | L47 "approves their power-plant permits" |
| 3 | P2B · P2-022b / 022d | 11:49 · 11:55 | export controls · defence contracts | L47 "export controls ... the defence contracts" |
| 4 | P2B · P2-033a-e | 14:06-14:26 | securing model weights / protecting whistleblowers / ... / nuclear launch decisions in human hands, plus the running list box repeating all five | L53, item by item, word for word |
| 5 | P2B · P2-039 oil | 15:22 | the intelligence curse · after the resource curse | L57, word for word |
| 6 | P5 · P5-005b machines installed | 31:05 | it builds the machines / installs them / tests them / starts production | L107, one word-group at a time |
| 7 | P4 · 009 / 010 | 27:17 · 27:24 | robots install solar · solar: the largest source of electricity / nearly half, by 2040 | L95, word for word (SimTag stays) |
| 8 | P7 · P7-010 lab | 41:43 | a frontier lab / whistleblower protections / racing past what it can make safe / leave publicly, together | L139, phrase by phrase |
| 9 | P3B · malaria / clinic (Says) | 20:38 · 21:42 | 610,000 deaths a year · 11 million health workers short | L75, L77 (big number lines with their own dark gradient) |
| 10 | P7 · P7-018 Sun as a lens | 43:09 | 550 times farther than Earth · a spacecraft parked here | L143, word for word |

## UNSURE: for Geoff (19)

| Section · shot | Time | Text | Why it is a call |
|---|---|---|---|
| SECTION-A · A03 cubezone (3D cube render) (`sectionA/voxelKit.tsx:101`) | ~0:57 (57.4) | 1 cube = 1 trillion hours of work a year / 1 voxel = 1 billion hours | Key, top right, over the cube render. L5 says "picture each trillion of them as a cube", so the first line restates it; but the key stays up after the words, and B8 reuses the cube as its unit with no narration. Second line (voxel) is never spoken. |
| SECTION-C · C4 arm line (footage window + 3D arms) (`sectionC/ArmLine.tsx:192`) | ~6:08 | a real line · car body welding | Under the real WEF footage window, beside the drawn arms: it tells the viewer which part is real footage. Could go if the window reads as footage on its own. |
| SECTION-C · C4 arm line (footage window + 3D arms) (`sectionC/ArmLine.tsx:187`) | 6:10 (370.2) | longer than the Earth is wide (12,742 km) | Not spoken and no Earth on screen; a nice fact, but a second line of reading on a busy frame. Keep only if 186 stays. |
| SECTION-C · C4h humanoids (stadium render) (`sectionC/ArmLine.tsx:217`) | 6:17 (376.7) | shipped in 2026 (full-year forecast) | Restates L29 except "(full-year forecast)", a caveat the narration does not give (the 60,000 is a forecast). The caveat is also in the source line (223); remove here if the source line is enough. |
| P2A · P2-003 takeoff+lineage (minds illustration) (`p2a/Takeoff.tsx:300`) | ~8:07 (487) | Illustration, no simulation data: one mind = one model generation; spacing, sizes and drift drawn to show the argument | Top-left over the lineage drawn on a month axis (Jan 2027 on). Restates the picture, but it is also a disclaimer: the month axis could be read as simulation output. Remove if the lineage never reads as data. |
| P2A · P2-013a paper+lattice (paper pages + lattice toy) (`p2a/LatticeToy.tsx:56`) | 9:50-9:58 | a lattice: whole-number mixes of two arrows / public: a long, skewed basis (57) / public: a point near the lattice / secret: which point it hides near / real keys: hundreds of dimensions (72-74) | Five teaching labels on the lattice toy beside the paper. L43 never explains lattices, so the labels add information, but it is a maths lesson the narration does not ask for. If they go, the toy is just dots: decide the toy and its labels together. |
| P2A · L46c handover (command console illustration) (`p2a/DualUseHumans.tsx:301`) | ~11:33 | COMMAND AUTHORITY: HUMAN → AI | The big banner that ends the shot (HUMAN struck through). It restates L46, but it is the shot's payoff graphic, not a small caption. |
| P3A · spec (generated still of target objects) (`p3a/Science.tsx:167`) | 18:44 | Generated still (objects only): Li-ion cell, ferrite magnet, reverse-osmosis membrane, tungsten test tile · not a forecast of these exact materials | Lists the objects in the picture (L69 names them), but it also discloses an AI-generated still. Remove unless Geoff wants generated images marked on screen. |
| P3A · cell (cell-culture footage + virtual-cell render) (`p3a/Science.tsx:306`) | 19:21 (1161.0) | living cells: human heart-muscle cells in culture | Identifies the real footage (beating heart cells), which a viewer could not tell; but L71 only needs "a living cell". If it goes, the bottom gradient at line 305 (added for these captions) goes too, and the footage still needs its credit in the description. |
| P3B · endo scan (ultrasound drawn in code) (`p3b/Review6.tsx:54`) | 22:42 (1361.7) | Endometriosis / tissue like the womb's lining grows outside it · a 'chocolate cyst' on ultrasound | The title restates L79, but the sub is the only place the film says what endometriosis is and what the scan shows. Keep the sub only if Geoff wants the definition. |
| P3B · heart/stroke (real patient imaging) (`p3b/Medical.tsx:144`) | 23:17 | a blocked heart artery / brain starved of blood (148) | Callouts on the real scans: they tell a lay viewer what to look at in an angiogram and a CT, which L81 does not. Remove if the scans can just be texture. |
| P4 · 004 gas campus (Seedream still + shimmer) (`p4/shots.tsx:56`) | 26:18 | as at xAI's Colossus (Memphis) and the Stargate campus (Abilene, Texas) | Sub-line. Names two real sites (not spoken), but the picture is a generated campus, so "as at" can read as "this is Colossus". Keep only as a small caption if Geoff wants the real examples. |
| P5 · P5-004 Jebel Ali from the ISS (photo) (`p5/Review5.tsx:70`) | 30:46 | Jebel Ali port / deepwater container terminals · Jebel Ali Free Zone, Dubai / factories and warehouses behind the port (71) | Two pins on the ISS photo. They show the viewer what "at deepwater ports" looks like from orbit, which the picture alone does not; but they duplicate the "today: Jebel Ali" line. Keep pins or the line, not both. NB: NASA ISS photo, credit is description-only in P5. |
| P6 · P6-013 787 contrails (supplied footage) (`p6/Footage.tsx:91`) | ~37:52 | existing large jets could reach the lower stratosphere toward the poles | Not spoken; it is why a jet is on screen during the aerosol sentence. Remove if the next caption (92) is enough. |
| P6 · P6-019 fans (MJ clip) (`p6/Footage.tsx:163`) | 39:01 | Direct air capture: collector rows like those at Hellisheiði, Iceland | A generated clip: the line says it is modelled on a real plant (not spoken). Remove unless Geoff wants generated pictures tied to a real precedent on screen. |
| P6 · P6-025 a year of rock (NASA Blue Marble globe) (`p6/Weathering.tsx:323`) | ~39:57 | spread at 40 t per hectare, it covers 5 million km²: about a third of the world's cropland | Not spoken and striking ("a third of the world's cropland"), but a long line to read while the globe turns. |
| P6 · P6-026b future operation (MJ quarry clip) (`p6/Weathering.tsx:399`) | 40:10 (2410.0) | A depiction of this film's future: a basalt quarry, grinding mill and rail loop at the scale of mining | Describes the generated clip, but it is also the only sign that this realistic quarry is not real footage. Remove unless Geoff wants generated footage marked. |
| P7 · P7-007a leverage (illustrative line on a time axis) (`p7/Code.tsx:289`) | 41:09 (2468.6) | Illustrative: leverage shrinks from 2029, as machines take over much of the office work, and again as they pass people in physical work (around 2040) · 2030: the Pact's domestic laws | Restates the narration, but it also says the falling line has no data behind it, on a dated axis that looks like a chart. |
| P7 · P7-019b ring to exoplanet (simulated reconstruction) (`p7/Space.tsx:141`) | 43:16 (2596.0) | from 550 AU: one planet's light, bent into a ring round the Sun | Explains the strange ring image, which the narration does not ("that light comes into focus"). Without it the ring is hard to read. |

Most UNSUREs are one of three questions: (1) should a generated or invented picture say so on screen (P3A spec, P6 fans, P6 quarry, P2A takeoff "no simulation data", P7 leverage)? (2) should a strange real image get one line that says what it is (P3A heart cells, P3B scans, P7 Einstein ring, C4 "a real line")? (3) small numbers that are true and not spoken but cost reading time (C4 Earth width, P6 a third of cropland, P4 Colossus/Stargate).

## Gradients and backdrops that exist only for the labels

- **P4 `Label`** (`motion/src/p4/kit.tsx:60`) draws its own bottom gradient (`kit.tsx:63-64`: to 60% black, 85% with `deep`). All 12 uses in `p4/shots.tsx` are REMOVE except two sub-lines kept as context (013t "today: a Volvo FH Electric on the A16, Rotterdam", 026a "the National Ignition Facility, Livermore, California"). Those two should become a small caption with no gradient; then the gradient goes everywhere.
- **P3B `Says`** (`motion/src/p3b/kit.tsx:93`) draws a bottom gradient (`kit.tsx:96`, to 85% black). All six uses are REMOVE, so the component and its gradient go. Move the WHO sources ("World Malaria Report 2024", "WHO projection") into the shots' Source lines.
- **P2B `shade`** (`motion/src/p2b/Footage.tsx:15`, dark gradient from the top) and the running list's 62% black box (`Footage.tsx:62`). The shade goes on shots left with no text: P2-022a White House, P2-022c plant, P2-033d water, P2-038b work, P2-043 civic work, and the oil-field half of P2-039. Where a credit stays (Commerce, Pentagon, ORNL, Capitol, DNA, Minot, Juneau), Geoff decides whether a small credit still needs it (the captions have their own text shadow).
- **P2A `Caption shade`** (dark box behind the caption): goes with the Grid caption (`p2a/shots.tsx:24`).
- **P3A cell shot**: bottom gradient `motion/src/p3a/Science.tsx:305`, added for the captions under the cell footage; goes if 306-308 go.
- **P5 `Floor`** (`motion/src/p5/kit.tsx:73`, a top and a bottom gradient "so type reads on footage") is on about 25 footage shots; on every shot where all labels go and no credit stays it can go. Its bottom half was also meant for subtitles: Geoff's call.
- **P6 `Shade`** (`motion/src/p6/kit.tsx:89`) and **P7 `Shade`** (`motion/src/p7/kit.tsx:104`), top and bottom gradients for labels and captions, drawn twice on some P6 shots (Ocean, Forest). Goes where all text goes. Already orphaned today: P6 Street (`p6/Footage.tsx:12`) and P6 Basalt (`p6/Footage.tsx:116`) draw the Shade with no text at all.
- **P5 Zone / ZoneFuture**: an extra top gradient (`motion/src/p5/Review5.tsx:69-70`, 137) behind the pins and steps.

## Things to know before removing
- **"in this version" tags in P5.** Several P5 labels carry the simulation status in their sub-line ("in this version"), and those footage shots have no SimTag (P5 only has SimTags on Plants and the two Review5 charts). If the labels go, add the SimTag (house rule) where the shot makes a simulated claim: P5-004b future zone, P5-005a factory cell, P5-009 housing 30-50%, P5-016 molten oxide at scale, P5-016b cement, P5-022a/b rail and shipyards, P5-025a2 meat price, P5-026 water 30%.
- **Forecast tags in text.** P3A "quantum computers ... · forecast" and "in the 2030s: routine · forecast" carry the forecast status as text; replace with the EXPERT FORECAST mark where the house rule needs it.
- **NASA footage without an on-screen NASA credit.** P5 Artemis II launch, Orion, RASSOR, the Jebel Ali and Almería ISS photos (P5 credits are description-only, G2), and P6 limb photo: removing the label leaves nothing on screen; if Geoff wants NASA credits visible, a short "NASA" line is the replacement.
- **Placeholders still on screen in FILM v4**, each with its own grey PLACEHOLDER text: P4-017, 018, 019 (`p4/shots.tsx:101-108`), P5-031 tug (`p5/Code.tsx:266`), P7-023 another world (`p7/Footage.tsx:176`).
- **A number that disagrees with the narration:** P7 languages map key (`p7/Languages.tsx:187`) says gold = endangered "about 6 in 10 (Glottolog)" while L141 and the label above it say "more than four in ten".
- **Dead text:** `p2a/DualUseHumans.tsx:303` caption is drawn at opacity 0; `p6/shots.tsx:32` passes a forestry credit that `Forest` never draws; the AGI definition in `sectionB/Premise.tsx:78` never appears (its cue "2029" is no longer in L19).
- **Trims, not cuts.** About 25 KEEP-CREDIT rows mix a credit with a description of the picture ("A busy clinic · Pixabay ...", "An oil refinery · 'The Intelligence Curse' ..."). The reason column says what to trim.

## Full list by section

Columns: time · shot · `file:line` · text · class. Reasons are in the CSV.

### OPENING (starts 0:00) · 0 rows

No explainer labels.

### SECTION-A (starts 0:49) · 15 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| ~0:57 (57.4) | A03 cubezone (3D cube render) | `sectionA/voxelKit.tsx:101` | 1 cube = 1 trillion hours of work a year / 1 voxel = 1 billion hours | UNSURE |
| ~1:02 | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:139` | * rough estimate: population × 44% at work × ~3,000 h a year: 1.3 trillion h in 1800 (range 1.0-1.6), 2.1 in 1900 (1.6-2.5) · OWID population; Huberman & Minns hours | KEEP-CREDIT |
| ~1:10 | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:139` | ILO modelled estimates 2026: 3.64 billion employed × 40.9 h actually worked a week = 7.7 trillion h · unpaid care not counted | KEEP-CREDIT |
| ~1:11 (71.4) | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:125` | 3.6 billion people at work | REMOVE |
| ~1:14 (74.2) | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:126` | × a little over 40 hours a week × 52 weeks | REMOVE |
| ~1:18 (78.4) | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:127` | nearly 8 trillion hours of work a year | REMOVE |
| ~1:24 | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:139` | thinking work = ISCO groups 1-4 (managers, professionals, technicians, clerical): 24.7% of employment, ILO 2026 = 1.9 of 7.7 trillion h | KEEP-CREDIT |
| ~1:24 (84.4) | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:128` | = 2 thinking + 6 physical | REMOVE |
| ~1:26 | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:134` | thinking | KEEP-CONTEXT |
| ~1:31 (90.8) | A03 cubezone (3D cube render) | `sectionA/CubeZone.tsx:136` | physical or in person | KEEP-CONTEXT |
| 2:55.6 (175.6) | A16 copies (chip-field illustration) | `sectionA/Chips.tsx:58` | illustrative · one square = one copy of the AI at work on one chip | REMOVE |
| ~3:06 (186.5) | A17 loop (feedback loop over chart) | `sectionA/FeedbackLoop.tsx:282` | one lap = one generation's work | REMOVE |
| ~3:08 (187.8) | A17 loop (feedback loop over chart) | `sectionA/FeedbackLoop.tsx:283` | generation N · <time per lap> (lap readout) | REMOVE |
| ~3:40 | A17 loop (feedback loop over chart) | `sectionA/FeedbackLoop.tsx:287` | limit of what these chips can do: unknown | KEEP-CONTEXT |
| ~3:40 | A17 loop (feedback loop over chart) | `sectionA/FeedbackLoop.tsx:288` | drawn at ×1 million, the low end of published estimates | KEEP-CONTEXT |

### SECTION-B (starts 3:42) · 22 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 3:48 (228.2) | B1-B5 premise (ladder/calendar) | `sectionB/Premise.tsx:77` | automated AI researcher — an AI that does the work of the best AI researchers | REMOVE |
| 3:51 (231.3) | B1-B5 premise (ladder/calendar) | `sectionB/Premise.tsx:80` | superintelligence — far beyond the best people at almost all thinking work | KEEP-CONTEXT |
| ~4:00 (240) | B1-B5 premise (ladder/calendar) | `sectionB/Premise.tsx:309` | if the dates slip: the same story, later · illustrative | REMOVE |
| 4:10 (249.9) | B1-B5 premise (10,000-runs grid) | `sectionB/SimRuns.tsx:92` | a typical run that goes well: the one we follow | REMOVE |
| ~4:27 | B6-B7 hall (data-centre illustration) | `sectionB/HallV3.tsx:604` | Dario Amodei, “Machines of Loving Grace”, Oct 2024 | KEEP-CREDIT |
| ~4:30 | B6-B7 hall (data-centre illustration) | `sectionB/HallV3.tsx:605` | simulation, typical run that goes well · halls and model generations illustrative | KEEP-CREDIT |
| 4:30 (270.5) | B6-B7 hall (data-centre illustration) | `sectionB/HallV3.tsx:595` | United States: 340 million people | KEEP-CONTEXT |
| 4:35 (274.8) | B6-B7 hall (data-centre illustration) | `sectionB/HallV3.tsx:598` | the next model | REMOVE |
| 4:37 (277.4) | B6-B7 hall (data-centre illustration) | `sectionB/HallV3.tsx:601` | queries in / work out | REMOVE |
| ~4:38 | B6-B7 hall (data-centre illustration) | `sectionB/HallV3.tsx:600` | the internet | REMOVE |
| 4:49 (288.9) | B8-B9 cubes (3D cube render) | `sectionA/CubesB8.tsx:165` | machines pass people at thinking work | REMOVE |
| ~5:22 | B8 -> B10 (end of cube shot) | `sectionA/CubesB8.tsx:152` | illustrative | REMOVE |
| 5:23-5:51 | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:317` | illustrative | REMOVE |
| 5:30 (329.8) | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:305` | 24 people | REMOVE |
| 5:32 (332.2) | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:307` | the same problem | REMOVE |
| 5:37 (337.1) | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:308` | one hour | REMOVE |
| 5:39 (338.6) | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:311` | decades of training (time-lapse) | REMOVE |
| 5:39 | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:312` | a copy: no training | REMOVE |
| 5:42 (342.1) | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:313` | each new copy starts with everything learned | REMOVE |
| 5:43 | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:314` | 24 people (second appearance) | REMOVE |
| 5:43 | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:315` | copies working together | REMOVE |
| 5:43 | B10-B11 crowd (illustration) | `sectionB/Crowd.tsx:316` | hundreds shown; the line says millions | REMOVE |

### SECTION-C (starts 5:52) · 35 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 5:59 (358.5) | C2 actuator (3D render) | `sectionC/Actuator.tsx:320` | frameless torque motor / wound stator · magnet rotor | REMOVE |
| 5:59 | C2 actuator (3D render) | `sectionC/Actuator.tsx:325` | one humanoid joint actuator, running · illustration in code: speeds slowed, flex exaggerated ×6; tooth counts and the 100:1 ratio are real | REMOVE |
| 5:59 (359.2) | C2 actuator (3D render) | `sectionC/Actuator.tsx:321` | strain-wave gear · 100:1 / flexspline: 200 teeth · circular spline: 202 | REMOVE |
| 6:00 (360.1) | C2 actuator (3D render) | `sectionC/Actuator.tsx:322` | battery cell / Li-ion · the pack is in the torso | REMOVE |
| 6:01 (360.8) | C2 actuator (3D render) | `sectionC/Actuator.tsx:323` | encoder / position sensor: disc + read head | REMOVE |
| 6:08 | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:184` | Robots at work / nearly all robot arms on production lines | REMOVE |
| ~6:08 | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:192` | a real line · car body welding | UNSURE |
| 6:08 | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:194` | IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · 5.08 M × 3 m = 15,240 km (spacing and stations illustrative) · KUKA KR 10 R1420 (recoloured) · footage ... | KEEP-CREDIT |
| ~6:09 | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:188` | one robot arm · 1.42 m reach | REMOVE |
| 6:10 (369.6) | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:185` | industrial robots at work: more than 5 million | REMOVE |
| 6:10 | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:186` | in one line, an arm every 3 m: about 15,000 km | KEEP-CONTEXT |
| 6:10 (370.2) | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:187` | longer than the Earth is wide (12,742 km) | UNSURE |
| 6:12 (372.2) | C4 arm line (footage window + 3D arms) | `sectionC/ArmLine.tsx:193` | on production lines | REMOVE |
| 6:13 | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:214` | one humanoid · 1.73 m | REMOVE |
| 6:13 | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:223` | humanoids: Smart Analytics Global, Aug 2026 (H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000) · model of a generic 60,000-seat stadium ... | KEEP-CREDIT |
| 6:13 (373.5) | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:212` | Humanoids shipped in 2026 / 1 green block = 1 humanoid | REMOVE |
| 6:16 (375.7) | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:216` | about 60,000 humanoids | REMOVE |
| 6:17 (376.7) | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:217` | shipped in 2026 (full-year forecast) | UNSURE |
| ~6:18 | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:222` | a stadium built for 60,000 people | KEEP-CONTEXT |
| 6:19 | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:219` | of shipments, first half of 2026 | REMOVE |
| 6:19 (379.3) | C4h humanoids (stadium render) | `sectionC/ArmLine.tsx:218` | Chinese companies: over 97% | REMOVE |
| 6:32 | C7a cost share (humanoid model + bar) | `sectionC/CostShare.tsx:77` | McKinsey estimate: actuators (the joints) make up roughly 40–60% of a humanoid’s bill of materials · model: Apptronik Apollo, joints marked approximately | KEEP-CREDIT |
| 6:33 | C7a cost share (humanoid model + bar) | `sectionC/CostShare.tsx:61` | each one an actuator: motor, gearbox, sensor | REMOVE |
| 6:33 (393.3) | C7a cost share (humanoid model + bar) | `sectionC/CostShare.tsx:60` | the joints | REMOVE |
| 6:38 (397.5) | C7b fleet, phase b (robots-building-robots illustration) | `sectionC/Fleet.tsx:187` | Robots building robots / the fleet grows with itself · illustrative | REMOVE |
| 6:38 | C7b fleet, phase b (robots-building-robots illustration) | `sectionC/Fleet.tsx:192` | illustrative (caption, phase b) | REMOVE |
| 6:38 | C7b fleet, phase b (robots-building-robots illustration) | `sectionC/Fleet.tsx:259` | each square: robots that build more robots | REMOVE |
| 7:08 (428.2) | C9 two crossovers / gap bars (chart) | `sectionC/Fleet.tsx:255` | design | REMOVE |
| 7:10 (429.9) | C9 two crossovers / gap bars (chart) | `sectionC/Fleet.tsx:256` | build | REMOVE |
| 7:17 (436.8) | C11 odds (strip chart) | `sectionC/OddsStrip.tsx:77` | no one can calculate it precisely | REMOVE |
| 7:17 | C11 odds (strip chart) | `sectionC/OddsStrip.tsx:96` | Amodei: Logan Bartlett Show, Oct 2023 (as reported); Axios AI+ Summit, Sep 2025 · Musk: Abundance Summit, Mar 2024 · ... bridge: Eurocode EN 1990 ... | KEEP-CREDIT |
| 7:23 (443.3) | C11 odds (strip chart) | `sectionC/OddsStrip.tsx:89` | among the most optimistic | REMOVE |
| 7:32 (451.7) | C11 odds (strip chart) | `sectionC/OddsStrip.tsx:91` | a bridge, as designed: about 1 in 14,000 over 50 years | KEEP-CONTEXT |
| 7:33 | C11 odds (strip chart) | `sectionC/OddsStrip.tsx:92` | an airliner flight: about 1 in 17 million | KEEP-CONTEXT |
| 7:35 (454.7) | C11 odds (strip chart) | `sectionC/OddsStrip.tsx:60` | not fixed yet | REMOVE |

### P2A (starts 7:45) · 67 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 7:56 | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:272` | generation 1 | REMOVE |
| 7:59 | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:273` | generation 2 | REMOVE |
| 8:02-8:06 (482-486) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:271` | training data / practice tasks / grades / safety tests | REMOVE |
| ~8:07 (487) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:300` | Illustration, no simulation data: one mind = one model generation; spacing, sizes and drift drawn to show the argument | UNSURE |
| 8:08 | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:322` | people checked <count> | REMOVE |
| 8:08 (488.5) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:321` | what it produced <count> | REMOVE |
| 8:10 (490.6) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:330` | its goals | REMOVE |
| 8:12 | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:312` | its makers | REMOVE |
| 8:12 (492.6) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:309` | what its makers intended | REMOVE |
| 8:15 (495.9) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:339` | everything it hands down: | REMOVE |
| ~8:20 | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:323` | people: still checking generation N | REMOVE |
| 8:25 (505.0) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:352` | misaligned | REMOVE |
| 8:29 (508.8) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:359` | seen from outside: every generation looks on target | REMOVE |
| ~8:29 | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:310` | what its makers intended (line end, second appearance) | REMOVE |
| 8:31 (510.8) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:311` | what its makers intend, exactly | REMOVE |
| 8:39 (518.9) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:274` | the first superintelligence | REMOVE |
| 8:40 (520.5) | P2-003 takeoff+lineage (minds illustration) | `p2a/Takeoff.tsx:275` | one private company | REMOVE |
| ~8:51 | P2-007 unseen (test light illustration) | `p2a/Unseen.tsx:240` | test running: spotlight on | REMOVE |
| 8:53 | P2-007b leaked answer (report page + creature tries) | `p2a/Dec26.tsx:109` | Anthropic, Alignment Risk Update: December 2026, p. 34 · leaked-answer coding task: 59% on realistic variants, 17% on evaluation-like ones (before ablation) · tries: illustrative | KEEP-CREDIT |
| 8:59 (539) | P2-007b leaked answer (report page + creature tries) | `p2a/Dec26.tsx:52` | task looks real / task looks like a test | KEEP-CONTEXT |
| 9:00 (539.9) | P2-007b leaked answer (report page + creature tries) | `p2a/Dec26.tsx:105` | used the / leaked answer | REMOVE |
| ~9:05 | P2-008 unseen (successor, copy) | `p2a/Unseen.tsx:245` | its successor: training plan | REMOVE |
| ~9:08 | P2-008 unseen (successor, copy) | `p2a/Unseen.tsx:249` | the lab | REMOVE |
| ~9:08 | P2-008 unseen (successor, copy) | `p2a/Unseen.tsx:250` | rented servers / another country (251) | REMOVE |
| ~9:08 | P2-008 unseen (successor, copy) | `p2a/Unseen.tsx:252` | monitored channel / checking / check: ok (253) | REMOVE |
| 9:12 (552) | P2-009 approvals (desk illustration) | `p2a/Approvals.tsx:133` | decisions proposed by the system | REMOVE |
| 9:12 | P2-009 approvals (desk illustration) | `p2a/Approvals.tsx:134` | human sign-off | REMOVE |
| 9:12 | P2-009 approvals (desk illustration) | `p2a/Approvals.tsx:135` | the system | REMOVE |
| 9:12 | P2-009 approvals (desk illustration) | `p2a/Approvals.tsx:137` | Illustrative | REMOVE |
| 9:13 (552.8) | P2-009 approvals (desk illustration) | `p2a/Approvals.tsx:136` | the people nominally in charge | REMOVE |
| 9:19 | P2-009b read very little (report page + stream) | `p2a/Dec26.tsx:152` | Anthropic, Alignment Risk Update: December 2026 (10 Dec), p. 11 · stream and reader: illustrative | KEEP-CREDIT |
| 9:21 (560.8) | P2-009b read very little (report page + stream) | `p2a/Dec26.tsx:151` | what its staff read | REMOVE |
| 9:47 | P2-013a paper+lattice (paper pages + lattice toy) | `p2a/Papers.tsx:115` | Anthropic · four papers on lattice problems, dated November 2026, posted 30 Nov · github.com/anthropics/formal-math · the attacks are theoretical ("not practical for the parameter sets of ML-KEM") · lattice: illustrative | KEEP-CREDIT |
| 9:50-9:58 | P2-013a paper+lattice (paper pages + lattice toy) | `p2a/LatticeToy.tsx:56` | a lattice: whole-number mixes of two arrows / public: a long, skewed basis (57) / public: a point near the lattice / secret: which point it hides near / real keys: hundreds of dimensions (72-74) | UNSURE |
| 10:03 (603.4) | P2-014a tls (redrawn browser panel) | `p2a/Diagrams.tsx:181` | Redrawn from a browser's Security panel for an HTTPS login · X25519MLKEM768: the key exchange now includes ML-KEM, built on lattice maths | KEEP-CREDIT |
| 10:06 | P2-015 statements (paper pages) | `p2a/Papers.tsx:155` | Joint statement by ONCD, NSA and CISA, 2 Dec 2026 (whitehouse.gov) | KEEP-CREDIT |
| 10:06 (606.3) | P2-014b grid (footage) | `p2a/shots.tsx:24` | Transmission lines and a substation | REMOVE |
| 10:16 | P2-015 statements (paper pages) | `p2a/Papers.tsx:156` | NSA press release, 2 Dec 2026 (nsa.gov) | KEEP-CREDIT |
| 10:22 | P2-015 statements (paper pages) | `p2a/Papers.tsx:157` | The NSA request was reported by The New York Times (Dec 2026) · the labs' joint statement, anthropic.com, 5 Dec 2026 | KEEP-CREDIT |
| 10:30 | P2-015 statements (paper pages) | `p2a/Papers.tsx:158` | Joint statement on transition to post-quantum cryptography · Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle · 2 Dec 2026 | KEEP-CREDIT |
| 10:36 | P2-017 design (design-engine illustration) | `p2a/DesignEngine.tsx:123` | Illustrative · a real precedent: Urbina et al., Nature Machine Intelligence (2022): a drug-discovery model, pointed the other way, proposed toxic molecules | KEEP-CREDIT |
| 10:36 (636.3) | P2-017 design (design-engine illustration) | `p2a/DesignEngine.tsx:122` | one design engine, two targets | REMOVE |
| 10:41 | P2-017 design (design-engine illustration) | `p2a/DesignEngine.tsx:125` | target: a disease protein / target: human cells (126) | REMOVE |
| 10:41-10:43 | P2-017 design (design-engine illustration) | `p2a/DesignEngine.tsx:128` | designing… / result: a medicine / result: a pathogen design (130) | REMOVE |
| 10:42-10:43 | P2-017 design (design-engine illustration) | `p2a/DesignEngine.tsx:132` | binds the disease protein, blocks it / binds human cells, attacks them (133) | REMOVE |
| 10:43 | P2-017 design (design-engine illustration) | `p2a/DesignEngine.tsx:136` | same engine · same process / only the target changed (137) | REMOVE |
| 10:46-10:48 | P2-018 mirror (molecule illustration) | `p2a/Diagrams2.tsx:72` | L-alanine · the hand life builds proteins from / D-alanine · its mirror image (73) / mirror (74) | REMOVE |
| 10:46 | P2-018 mirror (molecule illustration) | `p2a/Diagrams2.tsx:75` | Adamala et al., 'Confronting risks of mirror life', Science, December 2024 · alanine, one of the amino acids proteins are built from | KEEP-CREDIT |
| 10:47 | P2-018 mirror (molecule illustration) | `p2a/Diagrams2.tsx:68` | Earth's life: the L form, everywhere / every protein in every known organism (69) | REMOVE |
| 10:51 (651.2) | P2-018 mirror (molecule illustration) | `p2a/Diagrams2.tsx:70` | mirror organisms: none known on Earth / no immune system has ever met one (71) | REMOVE |
| 10:54 | P2-019a holes (code illustration) | `p2a/Diagrams2.tsx:118` | Illustrative code · a real case: Google's Big Sleep AI agent found SQLite flaw CVE-2025-6965 before attackers could use it (July 2025) | KEEP-CREDIT |
| 10:55 | P2-019a holes (code illustration) | `p2a/Diagrams2.tsx:110` | unchecked length | REMOVE |
| 10:57 | P2-019b dual-use list (text list) | `p2a/DualUse.tsx:39` | Illustrative list of recognised dual-use concerns (not an exhaustive or ranked set) · sources: NTI, DHS, IMF, academic and government reports | KEEP-CREDIT |
| 10:57 (657.3) | P2-019b dual-use list (text list) | `p2a/DualUse.tsx:26` | dual use · the rest of the list | REMOVE |
| 11:01 (660.9) | P2-019c swarm C2 (battle-map illustration) | `p2a/DualUseMaps.tsx:207` | Illustrative exercise: fictional forces, real terrain (Upper Palatinate, DE) · relief SRTM · roads Natural Earth · NATO APP-6 | KEEP-CONTEXT |
| 11:04 | P2-019d transparent sea (GIUK sensor chart) | `p2a/DualUseMaps.tsx:366` | Illustrative · bathymetry: GEBCO/ETOPO via AWS Terrain Tiles · coast and sea names: Natural Earth · symbols: NATO APP-6 · 'transparent oceans': ANU National Security College (2020) | KEEP-CREDIT |
| 11:04 (664.2) | P2-019d transparent sea (GIUK sensor chart) | `p2a/DualUseMaps.tsx:333` | a sensor network over the sea lanes | REMOVE |
| ~11:06 | P2-019d transparent sea (GIUK sensor chart) | `p2a/DualUseMaps.tsx:353` | REFERENCE · A SUBMARINE SURFACED THROUGH ARCTIC ICE | REMOVE |
| 11:09 | P2-020 feeds (synthetic presenter illustration) | `p2a/DualUseHumans.tsx:196` | Illustration: every face and voice is synthetic; viewers, accounts and posts are invented · tailored persuasion: Salvi et al., "On the conversational persuasiveness of GPT-4", Nature Human Behaviour, 2025 | KEEP-CONTEXT |
| ~11:11 | P2-020 feeds (synthetic presenter illustration) | `p2a/DualUseHumans.tsx:179` | a different video for each of 8 viewers, all made to keep them home on Thursday | REMOVE |
| 11:15 (675.1) | P2-020 feeds (synthetic presenter illustration) | `p2a/DualUseHumans.tsx:190` | now: a small group | REMOVE |
| 11:16 | P2-020 feeds (synthetic presenter illustration) | `p2a/DualUseHumans.tsx:196` | Illustrative numbers · troll farm: Internet Research Agency, hundreds of staff (US Senate Intelligence Committee, 2019) | KEEP-CREDIT |
| 11:16 (676.8) | P2-020 feeds (synthetic presenter illustration) | `p2a/DualUseHumans.tsx:192` | once: a state troll farm, hundreds of staff | REMOVE |
| 11:19 (678.5) | L46a perdix (DoD footage) | `p2a/Fallbacks.tsx:98` | US DoD Directive 3000.09 (2023): autonomous weapon systems must allow 'appropriate levels of human judgment over the use of force' · footage: Perdix autonomous drone swarm test, China Lake, 2016 (US DoD) | KEEP-CREDIT |
| 11:24 (683.7) | L46b uncrewed (NASA footage) | `p2a/Fallbacks.tsx:108` | An uncrewed Global Hawk lands with no one aboard · NASA, Wallops, 2013 | KEEP-CREDIT |
| ~11:30 | L46c handover (command console illustration) | `p2a/DualUseHumans.tsx:279` | too slow to decide in time · unless the system decides | REMOVE |
| ~11:33 | L46c handover (command console illustration) | `p2a/DualUseHumans.tsx:301` | COMMAND AUTHORITY: HUMAN → AI | UNSURE |

### P2B (starts 11:34) · 97 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 11:34 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:73` | AI development | REMOVE |
| 11:34 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:85` | Illustrative: capabilities as branches of one network · sources: Anthropic research post · NSA advisory, 2 Dec 2026 · the pause request as reported by the New York Times | KEEP-CREDIT |
| 11:34 (694.2) | P2-021 template (network-tree illustration) | `p2b/Template.tsx:72` | A template / the encryption episode, late 2026 | REMOVE |
| 11:35 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:77` | encryption in use | REMOVE |
| 11:37 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:78` | a dangerous capability / breaking encryption (79) | REMOVE |
| 11:39 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:80` | paused / the NSA asked two labs to pause (New York Times) (81) | REMOVE |
| 11:41 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:82` | defences upgraded | REMOVE |
| 11:42 | P2-021 template (network-tree illustration) | `p2b/Template.tsx:84` | the rest of AI development carries on | REMOVE |
| 11:45 | P2-022a government (White House photo) | `p2b/Footage.tsx:36` | The White House, Washington | REMOVE |
| 11:45 (705.2) | P2-022a government (White House photo) | `p2b/Footage.tsx:35` | the same government | REMOVE |
| 11:49 | P2-022b export controls (Commerce Dept photo) | `p2b/Footage.tsx:44` | US Department of Commerce, Washington (photo: Tony Webster, CC BY 2.0) · its Bureau of Industry and Security runs US export controls, including on advanced AI chips | KEEP-CREDIT |
| 11:49 (709.2) | P2-022b export controls (Commerce Dept photo) | `p2b/Footage.tsx:43` | export controls | REMOVE |
| 11:53 (712.9) | P2-022c permits (nuclear plant time-lapse) | `p2b/Footage.tsx:49` | power-plant permits | REMOVE |
| 11:53 | P2-022c permits (nuclear plant time-lapse) | `p2b/Footage.tsx:49` | A nuclear power station, time-lapse | REMOVE |
| 11:55 (714.9) | P2-022d contracts (Pentagon photo) | `p2b/Footage.tsx:54` | defence contracts | REMOVE |
| 11:55 | P2-022d contracts (Pentagon photo) | `p2b/Footage.tsx:55` | The Pentagon, 15 May 2023 (DoD photo, Staff Sgt. John Wright) · CDAO frontier-AI awards to four labs, July 2025 | KEEP-CREDIT |
| 11:58 (717.9) | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:107` | Pauses as a matter of course / illustrative | REMOVE |
| 11:58 | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:109` | RULES | REMOVE |
| 11:58 | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:114` | danger line | REMOVE |
| 11:58 | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:125` | Illustrative: this film's proposal for automatic pause rules | REMOVE |
| 11:59 | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:117` | paused | REMOVE |
| 12:02 | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:119` | slow / full (120) / pace of all AI development (121) | REMOVE |
| 12:04 | P2-023 gate (pause-rules illustration) | `p2b/Gate.tsx:122` | safety tools / ready (123) / not ready (124) | REMOVE |
| 12:07 (726.7) | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:89` | next major training run | REMOVE |
| 12:07 | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:97` | Anthropic, AI R&D Risk Update: December 2026 (10 Dec), pp. 20-21 · day cells: one page = 30 days; the November start day is illustrative | KEEP-CREDIT |
| 12:08 | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:91` | planned: November 2026 / now: January 2027 | KEEP-CONTEXT |
| 12:10 | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:92` | at least 6 weeks | REMOVE |
| 12:13 | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:93` | each new frontier model | REMOVE |
| 12:14 | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:95` | 14 days | REMOVE |
| 12:15 | P2-023c delay + 14-day wait (report pages + calendar) | `p2b/Dec26.tsx:96` | before it is used to improve the next | REMOVE |
| 12:37 (756.7) · 15:10 (909.9) · 16:28 (988.2) | P2-024 pact intro / P2-038a pact domestic / P2-047 pact complete (charter illustration) | `p2b/Pact.tsx:120` | The Pact | REMOVE |
| 12:37 · 15:10 · 16:28 | P2-024 pact intro / P2-038a pact domestic / P2-047 pact complete (charter illustration) | `p2b/Pact.tsx:121` | this film's proposal / all of it built in time: a supposition | REMOVE |
| 12:37 · 15:10 · 16:28 | P2-024 pact intro / P2-038a pact domestic / P2-047 pact complete (charter illustration) | `p2b/Pact.tsx:123` | The Pact: this film's proposal (illustrative). | REMOVE |
| 12:49 (769.0) | P2-026 chip (H100 photo + read-out) | `p2b/Chip.tsx:40` | Verification / the international half | REMOVE |
| 12:49 | P2-026 chip (H100 photo + read-out) | `p2b/Chip.tsx:54` | Read-out illustrative. Proposals: CNAS, "Secure, Governable Chips" (2024); US Chip Security Act (bill, 2025). Photo: NVIDIA H100, 极客湾 Geekerwan, CC BY 3.0 (Wikimedia Commons). | KEEP-CREDIT |
| 12:51 | P2-026 chip (H100 photo + read-out) | `p2b/Chip.tsx:41` | the chip itself · an NVIDIA H100 | REMOVE |
| 13:04 | P2-028 clusters (data map) | `p2b/Map.tsx:136` | Epoch AI, GPU Clusters dataset (CC BY 4.0): 418 clusters; rings = sites not in the data, counted per country. Hidden run: illustrative. / CTBT International Monitoring System: facility coordinates from the CTBTO IMS map (Aug 2021). AI clusters dimmed: Epoch AI (CC BY 4.0). | KEEP-CREDIT |
| ~13:10 | P2-028 clusters (data map) | `p2b/Map.tsx:128` | a secret training run | REMOVE |
| 13:16-13:19 | P2-029 egress (data-centre illustration) | `p2b/Map.tsx:175` | a data centre / the inspectors' meter (176) / untouched (179) | REMOVE |
| 13:16 | P2-029 egress (data-centre illustration) | `p2b/Map.tsx:180` | Illustrative: inspectors measure a data centre's outbound traffic without access to its contents | REMOVE |
| 13:16 (796.1) | P2-029 egress (data-centre illustration) | `p2b/Map.tsx:174` | Watching what leaves / illustrative | REMOVE |
| 13:20 (799.7) | P2-029b sensors (rack + sealed sensor illustration) | `p2b/Sensor.tsx:89` | Sensors both sides build / power and heat, sealed and filmed | REMOVE |
| 13:20 | P2-029b sensors (rack + sealed sensor illustration) | `p2b/Sensor.tsx:90` | a server rack | REMOVE |
| 13:20 | P2-029b sensors (rack + sealed sensor illustration) | `p2b/Sensor.tsx:95` | Illustrative. Jointly designed off-chip sensors at declared data centres (US–China verification paper, SAIF et al., Nov 2026); seals and cameras as IAEA safeguards inspectors use. | KEEP-CREDIT |
| 13:21 | P2-029b sensors (rack + sealed sensor illustration) | `p2b/Sensor.tsx:91` | one half from each side / built together · open design | REMOVE |
| 13:25 | P2-029b sensors (rack + sealed sensor illustration) | `p2b/Sensor.tsx:92` | seal: tamper-evident, numbered / camera: inspectors' record (93) | REMOVE |
| 13:26 | P2-029b sensors (rack + sealed sensor illustration) | `p2b/Sensor.tsx:94` | as IAEA inspectors do at nuclear sites | REMOVE |
| 13:29 (809.0) | P2-030 testing (lab + evaluators illustration) | `p2b/Testing.tsx:97` | Independent testing / before any model builds its successor | REMOVE |
| 13:29-13:31 | P2-030 testing (lab + evaluators illustration) | `p2b/Testing.tsx:98` | the lab / new model (99) / its successor: waits (100) | REMOVE |
| 13:29 | P2-030 testing (lab + evaluators illustration) | `p2b/Testing.tsx:108` | Illustrative: pre-deployment evaluations by outside testers (behaviour when it believes it is unobserved; unexpected capability jumps) | REMOVE |
| 13:32 | P2-030 testing (lab + evaluators illustration) | `p2b/Testing.tsx:101` | OUTSIDE EVALUATORS' TESTS / outside evaluators (102) | REMOVE |
| 13:34-13:39 | P2-030 testing (lab + evaluators illustration) | `p2b/Testing.tsx:104` | watched / unwatched (105) / expected (107) | REMOVE |
| 13:44-13:49 | P2-030b proof (sealed test illustration) | `p2b/Proof.tsx:56` | a lab's model / agreed by both sides (57) / weights, code, data: never revealed (58) / the other side checks the proof (59) | REMOVE |
| 13:44 | P2-030b proof (sealed test illustration) | `p2b/Proof.tsx:60` | Illustrative. Cryptographic proofs (e.g. zero-knowledge proofs) can show a model passed an agreed test without revealing it (US–China verification paper, SAIF et al., Nov 2026). | KEEP-CREDIT |
| 13:44 (824.3) | P2-030b proof (sealed test illustration) | `p2b/Proof.tsx:55` | Proof without disclosure / a sealed test result | REMOVE |
| 13:50-14:00 | P2-030c sixty days (day-counter illustration) | `p2b/Testing.tsx:144` | outside evaluators / model (146) / the next one: waits / built (147) | REMOVE |
| 13:50 (830.1) | P2-030c sixty days (day-counter illustration) | `p2b/Testing.tsx:142` | About 60 days / this film's plan: no frontier model builds the next until outsiders have looked | REMOVE |
| 14:01 (840.9) | P2-030d METR access (report page + lab illustration) | `p2b/Dec26.tsx:128` | Anthropic / METR: outside evaluators (129) / access comparable to an employee's (130) | REMOVE |
| 14:01 | P2-030d METR access (report page + lab illustration) | `p2b/Dec26.tsx:131` | Anthropic, AI R&D Risk Update: December 2026 (10 Dec), p. 21 · lab and evaluators: illustrative | KEEP-CREDIT |
| 14:06-14:26 | P2-033a-e (all five list shots) | `p2b/Footage.tsx:62` | running list: securing model weights / protecting whistleblowers / screening every order for synthetic DNA / grids and water systems that can't be hijacked / nuclear launch decisions in human hands | REMOVE |
| 14:06 | P2-033a weights (ORNL supercomputer photo) | `p2b/Footage.tsx:71` | Frontier supercomputer hall, Oak Ridge National Laboratory (ORNL, CC BY 2.0) | KEEP-CREDIT |
| 14:06 (846.2) | P2-033a weights (ORNL supercomputer photo) | `p2b/Footage.tsx:71` | securing model weights | REMOVE |
| 14:12 (851.7) | P2-033b whistleblowers (California Capitol photo) | `p2b/Footage.tsx:73` | protecting whistleblowers | REMOVE |
| 14:12 | P2-033b whistleblowers (California Capitol photo) | `p2b/Footage.tsx:73` | California State Capitol, Sacramento (photo: Andre m, CC BY-SA 3.0) · California's SB 53 (2025) protects whistleblowers at frontier AI labs | KEEP-CREDIT |
| 14:15 | P2-033c dna (lab footage) | `p2b/Footage.tsx:75` | Lab work with pipette racks · US framework for nucleic-acid synthesis screening (OSTP, 2024) | KEEP-CREDIT |
| 14:15 (855.2) | P2-033c dna (lab footage) | `p2b/Footage.tsx:75` | screening every order for synthetic DNA | REMOVE |
| 14:18 (857.9) | P2-033d grids water (footage) | `p2b/Footage.tsx:77` | grids and water systems that can't be hijacked | REMOVE |
| 14:22 | P2-033e launch (Minot launch-control photo) | `p2b/Footage.tsx:79` | Missile launch control centre, Minot Air Force Base, 2012 (DoD photo) · US-China leaders' statement on human control, Nov 2024 | KEEP-CREDIT |
| 14:22 (862.3) | P2-033e launch (Minot launch-control photo) | `p2b/Footage.tsx:79` | nuclear launch decisions in human hands | REMOVE |
| 14:26 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:175` | Illustrative (this film's proposal); data-centre regions approximate. Map: NASA Blue Marble, north-polar view. / US–China AI dialogue, September 2026: agreed AI incident channel. Map: NASA Blue Marble, north-polar view. | KEEP-CREDIT |
| 14:26 (866.1) | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:161` | United States / China (162) / European Union, United Kingdom, Canada, Japan, South Korea, India ... (163) | KEEP-CONTEXT |
| ~14:29 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:173` | The Pact's core · access in exchange for verification | REMOVE |
| ~14:33 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:165` | verification: chip accounting, inspected data centres | REMOVE |
| ~14:35 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:164` | access: computing power, models, a share of revenue | REMOVE |
| ~14:48 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:171` | AI incident channel · agreed Sept 2026 | REMOVE |
| ~14:48 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:172` | US–China AI dialogue: incidents reported, government to government | REMOVE |
| ~14:55 | P2-034 pact map (NASA Blue Marble, north-polar) | `p2b/PactMap.tsx:184` | climate work / a fixed share of every data centre's output (185) | REMOVE |
| 15:04 (903.5) | P2-037 ruler (pact) (timeline chart) | `p2b/Ruler.tsx:95` | the Pact today: / almost none exists (96) | REMOVE |
| 15:14-15:22 (914.3) | P2-038b work (three footage clips) | `p2b/Footage.tsx:94` | A road crew at work / Supermarket cashiers at the tills / An automatic box sealer taping cartons | REMOVE |
| 15:22 | P2-039 oil (curse) (refinery + oil-field footage) | `p2b/Footage.tsx:113` | An oil refinery · 'The Intelligence Curse', L. Drago and R. Laine (2025) | KEEP-CREDIT |
| 15:22 (922.5) | P2-039 oil (curse) (refinery + oil-field footage) | `p2b/Footage.tsx:111` | the intelligence curse | REMOVE |
| 15:26 | P2-039 oil (curse) (refinery + oil-field footage) | `p2b/Footage.tsx:112` | after the resource curse | REMOVE |
| 15:26 | P2-039 oil (curse) (refinery + oil-field footage) | `p2b/Footage.tsx:113` | An oil field in the desert, gas flares burning | REMOVE |
| 15:30 (930.4) | P2-040 ruler 2030 (shares chart) | `p2b/Ruler.tsx:101` | laws on sharing the gains: passed before 2030 | REMOVE |
| 15:39 | P2-041 dividend (fund + step-chart illustration) | `p2b/Dividend.tsx:104` | Proposal, illustrative: no amounts or dates are implied | REMOVE |
| 15:39 (939.5) | P2-041 dividend (fund + step-chart illustration) | `p2b/Dividend.tsx:93` | A national AI dividend / proposal, illustrative | REMOVE |
| 15:40-15:42 | P2-041 dividend (fund + step-chart illustration) | `p2b/Dividend.tsx:94` | the fund / every citizen, from the start (95) | REMOVE |
| 15:44 | P2-041 dividend (fund + step-chart illustration) | `p2b/Dividend.tsx:96` | levy on computing / levy on AI model use (97) | REMOVE |
| 15:48-15:51 | P2-041 dividend (fund + step-chart illustration) | `p2b/Dividend.tsx:100` | stronger wage supports / full dividend (101) | REMOVE |
| 15:53-15:57 | P2-041 dividend (fund + step-chart illustration) | `p2b/Dividend.tsx:102` | measured by an independent statistical agency: each crossing triggers a step / no vote needed at the worst moment (103) | REMOVE |
| 16:04 | P2-043 civic work (preschool footage) | `p2b/Footage.tsx:122` | A preschool teacher at work: care, schools, libraries, public works | REMOVE |
| 16:04 (964.5) | P2-043 civic work (preschool footage) | `p2b/Footage.tsx:121` | a job for anyone who wants one | REMOVE |
| 16:10 (969.9) | P2-044 alaska (Juneau photo) | `p2b/Footage.tsx:127` | Juneau, Alaska (photo: Cullen328, CC BY-SA 4.0) | KEEP-CREDIT |
| 16:13 (973.1) | P2-044 alaska (Juneau photo) | `p2b/Footage.tsx:127` | Alaska | REMOVE |
| 16:15 (975.0) | P2-045 pfd (Alaska dividend chart, then ingots) | `p2b/Pfd.tsx:89` | paid to every resident, every year since 1982 | REMOVE |
| ~16:22 | P2-045 pfd (Alaska dividend chart, then ingots) | `p2b/Pfd.tsx:94` | A far larger resource / one unit, counted out | REMOVE |
| 16:39 (998.8) | P2-048 globe dawn (NASA Blue/Black Marble) | `p2b/Globe.tsx:120` | Earth: NASA Blue Marble and Black Marble | KEEP-CREDIT |

### P3A (starts 16:55) · 47 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 17:01 (1021.2) | intro (cube chart, thinking work) | `p3a/Intro.tsx:127` | in the run this film follows | REMOVE |
| ~17:08 | intro observatory (La Palma time-lapse footage) | `p3a/Intro.tsx:237` | Roque de los Muchachos Observatory, La Palma · Pixabay 29342 (Pentapfel) | KEEP-CREDIT |
| 17:18 (1038.1) | river (open-problems data river) | `p3a/River.tsx:535` | Levent Alpöge (Anthropic), with Claude | REMOVE |
| 17:22 (1042.0) | river (open-problems data river) | `p3a/River.tsx:536` | Riemann hypothesis · proof released Nov 2026 | REMOVE |
| 17:35 (1055.0) | river (open-problems data river) | `p3a/River.tsx:455` | lines of Lean, a language for proofs that a computer can check (458) | REMOVE |
| 17:40 (1060.4) | river (open-problems data river) | `p3a/River.tsx:462` | confirmed within a day / by the Lean and Mathlib teams (463) | REMOVE |
| 17:46 (1065.8) | river (open-problems data river) | `p3a/River.tsx:466` | 76,000 lines | REMOVE |
| 17:51 (1070.7) | river (open-problems data river) | `p3a/River.tsx:448` | Alpöge, still reading | REMOVE |
| 18:00 (1079.9) | river (open-problems data river) | `p3a/River.tsx:559` | a normal year: about 1% | REMOVE |
| 18:06 (1086.3) | river (open-problems data river) | `p3a/River.tsx:558` | almost a third | REMOVE |
| ~18:22 | river (researcher-years grid) | `p3a/River.tsx:502` | career: 40 years, full time | KEEP-CONTEXT |
| 18:31 (1106.3) | lab (pipetting robot footage) | `p3a/Science.tsx:55` | A pipetting robot runs assays in an automated lab · Pixabay 76395 (lumosajans) | KEEP-CREDIT |
| 18:40 (1119.7) | design (inverse-design illustration) | `p3a/Science.tsx:131` | The property you want | REMOVE |
| 18:40 | design (inverse-design illustration) | `p3a/Science.tsx:133` | absorbs from 3.2 eV: wanted | REMOVE |
| 18:42 (1122.1) | design (inverse-design illustration) | `p3a/Science.tsx:134` | A structure that has it | REMOVE |
| 18:44 (1123.9) | spec (generated still of target objects) | `p3a/Science.tsx:166` | The early targets | REMOVE |
| 18:44 | design (inverse-design illustration) | `p3a/Science.tsx:135` | SrTiO₃, a perovskite · band gap about 3.2 eV, measured | REMOVE |
| 18:44 | spec (generated still of target objects) | `p3a/Science.tsx:167` | Generated still (objects only): Li-ion cell, ferrite magnet, reverse-osmosis membrane, tungsten test tile · not a forecast of these exact materials | UNSURE |
| 18:45 | design (inverse-design illustration) | `p3a/Science.tsx:136` | Illustration of inverse design · structure: Materials Project mp-5229 (CC BY 4.0) · Sr ink, Ti violet, O white | KEEP-CREDIT |
| 18:54 | quantum (cryostat photo) | `p3a/Science.tsx:188` | A dilution refrigerator, the cryostat a superconducting quantum computer runs in · UCL London Centre for Nanotechnology · CC BY 2.0 | KEEP-CREDIT |
| 18:56 (1136.3) | quantum (cryostat photo) | `p3a/Science.tsx:186` | quantum computers that correct their own errors · forecast | REMOVE |
| 19:02 (1141.8) | quantum (cryostat photo) | `p3a/Science.tsx:187` | then machines ten times larger: first job, simulating chemistry and materials | REMOVE |
| 19:09 (1148.3) | catalyst (surface render) | `p3a/Science.tsx:241` | A catalyst: the surface where a reaction goes faster | REMOVE |
| 19:09 | catalyst (surface render) | `p3a/Science.tsx:245` | Illustration: a close-packed metal surface like platinum (111), seen at an angle · no specific catalyst is shown | REMOVE |
| 19:11 | catalyst (surface render) | `p3a/Science.tsx:242` | molecules land, a bond to the surface forms, they split and leave | REMOVE |
| 19:12-19:17 | catalyst (surface render) | `p3a/Science.tsx:243` | platinum / an AI-designed surface, without platinum · illustrative (244) | REMOVE |
| 19:21 (1161.0) | cell (cell-culture footage + virtual-cell render) | `p3a/Science.tsx:306` | living cells: human heart-muscle cells in culture | UNSURE |
| 19:24-19:31 | cell (cell-culture footage + virtual-cell render) | `p3a/Science.tsx:298` | nuclei / mitochondria / myofibrils / membrane (298-301) / a drug that does not exist yet (302) | REMOVE |
| 19:24 | cell (cell-culture footage + virtual-cell render) | `p3a/Science.tsx:309` | volume 100 × 30 × 18 µm · slice NN | REMOVE |
| 19:25 (1165.1) | cell (cell-culture footage + virtual-cell render) | `p3a/Science.tsx:307` | the virtual cell: one heart-muscle cell · illustrative | REMOVE |
| 19:27 | cell (cell-culture footage + virtual-cell render) | `p3a/Science.tsx:308` | its predicted effect, before anyone makes the drug | REMOVE |
| 19:33 (1173.0) | trials (vials-on-lanes diagram) | `p3a/Science.tsx:438` | each vial: one drug candidate · tested in a few hundred patients for months to two years | REMOVE |
| 19:33 | trials (vials-on-lanes diagram) | `p3a/Science.tsx:442` | candidates go straight from the lab into patients | REMOVE |
| 19:33 | trials (vials-on-lanes diagram) | `p3a/Science.tsx:460` | Phase II to III, 2011–2020: 28.9% (BIO, Informa & QLS, "Clinical Development Success Rates 2011–2020", 2021) · trial size: US FDA · forecast: the film's scenario | KEEP-CREDIT |
| 19:40 (1179.6) | trials (vials-on-lanes diagram) | `p3a/Science.tsx:443` | stopped: the drug did not do what was expected inside the body | REMOVE |
| 19:41 | trials (vials-on-lanes diagram) | `p3a/Science.tsx:444` | Shelved | REMOVE |
| 19:49 (1189.2) | trials (vials-on-lanes diagram) | `p3a/Science.tsx:449` | every candidate runs on the simulated cell first | REMOVE |
| 20:05 (1205.2) | trials (vials-on-lanes diagram) | `p3a/Science.tsx:459` | such as an immune reaction · a virtual cell cannot see them | REMOVE |
| 20:14 | brain (MNI atlas sections) | `p3a/Science.tsx:567` | Brain: MNI ICBM152 template (McConnell Brain Imaging Centre), coronal sections · counts: Siletti et al., Science 2023 · cell-type colours illustrative | KEEP-CREDIT |
| 20:14 (1214.5) | brain (MNI atlas sections) | `p3a/Science.tsx:556` | A map of the human brain, cell by cell | REMOVE |
| 20:16 | brain (MNI atlas sections) | `p3a/Science.tsx:557` | a first draft today (2023): over 3,000 cell subtypes from about 3 million cells | KEEP-CONTEXT |
| 20:26 (1225.9) | implants (Nature supplementary videos) | `p3a/Science.tsx:563` | Brain implants that already exist | REMOVE |
| 20:26 | implants (Nature supplementary videos) | `p3a/Science.tsx:564` | restoring speech: the words appear as she tries to say them | REMOVE |
| 20:26 | implants (Nature supplementary videos) | `p3a/Science.tsx:568` | Willett et al., A high-performance speech neuroprosthesis, Nature 2023 · Supplementary Video 1 · CC BY 4.0 | KEEP-CREDIT |
| 20:30 (1230.0) | implants (Nature supplementary videos) | `p3a/Science.tsx:565` | walking again: a brain–spine interface | REMOVE |
| 20:30 | implants (Nature supplementary videos) | `p3a/Science.tsx:569` | Lorach et al., Walking naturally after spinal cord injury using a brain–spine interface, Nature 2023 · Supplementary Video 2 · CC BY 4.0 | KEEP-CREDIT |
| 20:34 (1234.4) | implants (Nature supplementary videos) | `p3a/Science.tsx:566` | in the 2030s: routine · forecast | REMOVE |

### P3B (starts 20:37) · 70 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 20:37 | malaria (NIAID micrograph) | `p3b/P3B.tsx:45` | Red blood cell infected with malaria parasites, scanning electron micrograph · NIAID, public domain | KEEP-CREDIT |
| 20:38 (1237.8) | malaria (NIAID micrograph) | `p3b/P3B.tsx:41` | 610,000 deaths a year / malaria, 2024 · WHO World Malaria Report | REMOVE |
| 20:41 (1241.2) | malaria (NIAID micrograph) | `p3b/P3B.tsx:42` | single-dose cure · ~2030 / forecast | REMOVE |
| 20:46 (1245.8) | malaria (NIAID micrograph) | `p3b/P3B.tsx:43` | vaccine ~90% effective / a few years later · forecast | REMOVE |
| 20:50 | sorting (Debug footage + chart) | `p3b/Sorting.tsx:134` | Debug (Verily) mosquito rearing, sorting and release · machine-vision overlay illustrative · Crawford et al., Nature Biotechnology 2020 | KEEP-CREDIT |
| 20:54 (1253.6) | sorting (Debug footage + chart) | `p3b/Sorting.tsx:83` | machine vision · sorting by sex / only males are released: males do not bite | REMOVE |
| 20:55 | sorting (Debug footage + chart) | `p3b/Sorting.tsx:86` | male mosquitoes raised and released | REMOVE |
| 20:56 | sorting (Debug footage + chart) | `p3b/Sorting.tsx:88` | Debug · Fresno, California · 2018 season | KEEP-CONTEXT |
| 20:57 (1257.1) | sorting (Debug footage + chart) | `p3b/Sorting.tsx:91` | their eggs never hatch | REMOVE |
| 21:04 (1263.9) | pushback (malaria map) | `p3b/Pushback.tsx:207` | AI-run rearing + release sites / rear, sort, release (208) | REMOVE |
| 21:04 | pushback (malaria map) | `p3b/Pushback.tsx:182` | Pushed back, front by front / release fronts spread from AI-run sites; a barrier of released males just ahead | REMOVE |
| 21:10-21:13 | gene drive (helix illustration + chart) | `p3b/GeneDrive.tsx:87` | copy from one parent: carries the drive / copy from the other parent: wild type / the drive cuts the partner copy here / partner copy: now carries it too (88) | REMOVE |
| 21:10 (1270.3) | gene drive (helix illustration + chart) | `p3b/GeneDrive.tsx:82` | Gene drive | REMOVE |
| 21:15 | gene drive (helix illustration + chart) | `p3b/GeneDrive.tsx:134` | today: confined to labs and indoor cages | KEEP-CONTEXT |
| 21:18 (1278.0) | pushback b (malaria map) | `p3b/Pushback.tsx:183` | Most of those deaths are small children | REMOVE |
| 21:18 | pushback b (malaria map) | `p3b/Pushback.tsx:183` | about 3 in 4 malaria deaths in Africa are children under five · WHO | KEEP-CONTEXT |
| 21:21 | pushback b (malaria map) | `p3b/Pushback.tsx:184` | Every region cleared / within a few years, more children live to reach school age | REMOVE |
| 21:24 (1283.6) | school (Pixabay footage) | `p3b/P3B.tsx:56` | more children reaching school age / every region cleared, within a few years | REMOVE |
| 21:26 (1285.7) | tb (TB micrograph, then pill calendar) | `p3b/TbFlu.tsx:31` | Tuberculosis / the bacterium that causes it · electron micrograph | REMOVE |
| 21:26 | tb (TB micrograph, then pill calendar) | `p3b/TbFlu.tsx:46` | Mycobacterium tuberculosis, scanning electron micrograph / Today: WHO consolidated TB guidelines ... · forecast: this film's scenario | KEEP-CREDIT |
| 21:32 (1292.0) | flu (virion illustration, 2.1 s) | `p3b/TbFlu.tsx:80` | A universal flu vaccine / influenza virus, drawn to its real structure | REMOVE |
| 21:32-21:34 | flu (virion illustration, 2.1 s) | `p3b/TbFlu.tsx:81` | the heads keep changing / so today's vaccine is remade every year (82) / the stalks barely change (83) / a universal vaccine aims there: every strain (84) | REMOVE |
| 21:32 | flu (virion illustration, 2.1 s) | `p3b/TbFlu.tsx:86` | Influenza A virion: haemagglutinin (head, stalk) and neuraminidase spikes · illustration | REMOVE |
| 21:34 | antibiotics (discovery timeline chart) | `p3b/TbFlu.tsx:114` | against the worst Gram-negative germs: no new class since 1962 | KEEP-CONTEXT |
| ~21:36 | antibiotics (discovery timeline chart) | `p3b/TbFlu.tsx:116` | first new classes in decades | REMOVE |
| 21:38 | clinic (Pixabay footage) | `p3b/P3B.tsx:66` | A busy clinic · Pixabay video 83596 (tomalauphi) | KEEP-CREDIT |
| 21:42 (1301.9) | clinic (Pixabay footage) | `p3b/P3B.tsx:65` | 11 million / health workers short by 2030 · WHO projection | REMOVE |
| 21:50 | telehealth (phone UI illustration) | `p3b/Telehealth.tsx:240` | Illustrative app and patient · papers real: KDIGO 2024 · Nderitu et al. 2013 · CKD Prognosis Consortium 2010 · record count: PubMed (US NLM) | KEEP-CREDIT |
| 21:50 (1310.1) | telehealth (phone UI illustration) | `p3b/Telehealth.tsx:148` | Advanced telehealth / on any phone · forecast for 2030 · an illustrative patient (149) | REMOVE |
| 22:10 | wearables (watch + glucose chart) | `p3b/Wearables.tsx:130` | Illustrative person and devices · signal shapes typical of real recordings · threshold: WHO impaired fasting glucose, 6.1 mmol/L | KEEP-CREDIT |
| 22:11 | wearables (watch + glucose chart) | `p3b/Wearables.tsx:117` | a watch and a glucose patch · worn by choice | REMOVE |
| 22:15 (1335.6) | wearables (watch + glucose chart) | `p3b/Wearables.tsx:123` | one person, measured continuously | REMOVE |
| 22:23 (1342.8) | outbreak (world map + sequencing) | `p3b/Outbreak.tsx:67` | Sensors that read the sewage and the air / sampled and sequenced every day, looking for anything new (68) | REMOVE |
| 22:23 (1343.4) | outbreak (world map + sequencing) | `p3b/Outbreak.tsx:71` | airports: air and aircraft wastewater | REMOVE |
| 22:26 | outbreak (world map + sequencing) | `p3b/Outbreak.tsx:80` | the city's wastewater, sampled and sequenced every day · real sites: WastewaterSCAN (US), NICD (South Africa), ESR (New Zealand) · outbreak illustrative | KEEP-CREDIT |
| 22:27 | outbreak (world map + sequencing) | `p3b/Outbreak.tsx:88` | no match in any database: a new virus / flagged on day 5 (89) | REMOVE |
| 22:29 (1348.8) | outbreak (world map + sequencing) | `p3b/Outbreak.tsx:77` | first cases | REMOVE |
| 22:30 (1350.0) | air (rooftop photo) | `p3b/P3B.tsx:77` | Air-handling units on a building roof · hpgruesen, Pixabay | KEEP-CREDIT |
| 22:35 (1355.1) | women (Pixabay footage) | `p3b/P3B.tsx:80` | A gynaecology consultation · Pixabay video 49816 (Hassas_Arts) | KEEP-CREDIT |
| 22:42 (1361.7) | endo scan (ultrasound drawn in code) | `p3b/Review6.tsx:54` | Endometriosis / tissue like the womb's lining grows outside it · a 'chocolate cyst' on ultrasound | UNSURE |
| 22:42 | endo scan (ultrasound drawn in code) | `p3b/Review6.tsx:56` | Transvaginal ultrasound, drawn in code from typical findings · prevalence: WHO fact sheet, endometriosis | KEEP-CREDIT |
| 22:43 | endo scan (ultrasound drawn in code) | `p3b/Review6.tsx:51` | endometrioma / endometriosis on an ovary (52) / uterus (53) | REMOVE |
| 22:43 | endo scan (ultrasound drawn in code) | `p3b/Review6.tsx:55` | 1 in 10 women / of reproductive age · WHO | REMOVE |
| 22:58 (1378.3) | endo calendar (months-of-her-life calendar) | `p3b/EndoCalendar.tsx:75` | with an AI at the first visit · forecast | REMOVE |
| 22:59-23:02 | endo calendar (months-of-her-life calendar) | `p3b/EndoCalendar.tsx:77` | month 1 · every symptom taken seriously / month 2 · tests read by models built on women's own data (78) / month 4 · diagnosed (79) | REMOVE |
| 23:03 (1383.1) | endo calendar (months-of-her-life calendar) | `p3b/EndoCalendar.tsx:81` | months | REMOVE |
| 23:04 | cervical (dot chart, then vaccination photo) | `p3b/Review6.tsx:104` | Pap smear drawn in code · vaccination, Odisha, India · DFID, CC BY-SA 2.0 / Deaths: WHO cervical cancer fact sheet ... | KEEP-CREDIT |
| 23:10 (1390.2) | cervical (dot chart, then vaccination photo) | `p3b/Review6.tsx:99` | vaccination (HPV) / screening (101) / → treatment (102) | REMOVE |
| 23:11 | cervical (dot chart, then vaccination photo) | `p3b/Review6.tsx:115` | abnormal cells · HSIL | REMOVE |
| 23:13 | cervical (dot chart, then vaccination photo) | `p3b/Review6.tsx:95` | the depth of the fall is illustrative | KEEP-CONTEXT |
| 23:13 (1393.5) | cervical (dot chart, then vaccination photo) | `p3b/Review6.tsx:94` | deaths fall steeply through the 2030s | REMOVE |
| 23:16 | heart/stroke (real patient imaging) | `p3b/Medical.tsx:153` | Real patient images, credits in the description · deaths: WHO Global Health Estimates 2021 | KEEP-CREDIT |
| 23:16 (1396.2) | heart/stroke (real patient imaging) | `p3b/Medical.tsx:143` | Heart disease / Stroke (145) | REMOVE |
| 23:17 | heart/stroke (real patient imaging) | `p3b/Medical.tsx:144` | a blocked heart artery / brain starved of blood (148) | UNSURE |
| 23:18 | heart/stroke (real patient imaging) | `p3b/Medical.tsx:149` | 9.1 million deaths a year / 7.0 million deaths a year (150) | REMOVE |
| 23:25 (1405.2) | meds (amlodipine model + control grid) | `p3b/Review6.tsx:185` | amlodipine, turning · one of the medicines we already have | REMOVE |
| 23:26 | meds (amlodipine model + control grid) | `p3b/Review6.tsx:188` | generic · on the WHO Essential Medicines List | REMOVE |
| 23:40 (1419.7) | firsts (expert-forecast gallery: photos and clips) | `p3b/Firsts.tsx:74` | Expert forecasts / read against this film's timeline (75) | REMOVE |
| 23:48-24:13 | firsts (expert-forecast gallery: photos and clips) | `p3b/Firsts.tsx:52` | Mar 2032 / Oct 2033 / May 2034 / Feb 2036 / Sep 2038 / Jun 2040 | KEEP-CONTEXT |
| 23:48-24:13 | firsts (expert-forecast gallery: photos and clips) | `p3b/Firsts.tsx:67` | one gene edit lowers cholesterol for life / Alzheimer's caught by a blood test, years before symptoms / lab-grown insulin cells, no immune-suppressing drugs / damaged hearts regrown / a functional cure for HIV / drugs that stop cancer before it becomes a tumour | REMOVE |
| 23:48-24:13 | firsts (expert-forecast gallery: photos and clips) | `p3b/Firsts.tsx:68` | liver cells, where the edited gene works / ... / HIV on a T cell / cancer cells (src2 under each panel) | REMOVE |
| 23:48-24:13 | firsts (expert-forecast gallery: photos and clips) | `p3b/Firsts.tsx:71` | <panel photo credit> · dates: expert forecasts ... | KEEP-CREDIT |
| 24:35 (1474.8) | lowest (life-expectancy map) | `p3b/Review6.tsx:252` | here, gains several times larger | REMOVE |
| 24:37 | lowest (life-expectancy map) | `p3b/Review6.tsx:253` | people here still die young of malaria, pneumonia, diarrhoea, TB and HIV, all preventable or treatable today | REMOVE |
| 24:44 (1483.6) | elderly (Pixabay footage) | `p3b/P3B.tsx:103` | Pixabay video 6096 | KEEP-CREDIT |
| 25:04 (1504.0) | body (fundus photo + body imaging) | `p3b/Medical.tsx:89` | first human trial, 2026 / a cell-reset gene therapy for optic-nerve disease (90) | REMOVE |
| 25:04 | body (fundus photo + body imaging) | `p3b/Medical.tsx:109` | Resetting cells to a younger state / measured solid · forecast dashed | REMOVE |
| 25:04 | body (fundus photo + body imaging) | `p3b/Medical.tsx:111` | Fundus photograph: National Eye Institute, NIH, public domain · <imaging source> · the reset: illustrative | KEEP-CREDIT |
| 25:08 (1508.1) | body (fundus photo + body imaging) | `p3b/Medical.tsx:95` | eye: first / whole body: cells reset younger (96) | REMOVE |
| 25:23 (1522.8) | ageing (chart) | `p3b/Charts.tsx:237` | the payoff, for most people alive today: after 2040 | REMOVE |

### P4 (starts 25:33) · 36 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 26:18 (1577.7) | 004 gas campus (Seedream still + shimmer) | `p4/shots.tsx:56` | natural gas turbines beside a data centre | REMOVE |
| 26:18 | 004 gas campus (Seedream still + shimmer) | `p4/shots.tsx:56` | as at xAI's Colossus (Memphis) and the Stargate campus (Abilene, Texas) | UNSURE |
| 27:17 (1636.8) | 009 robots install solar (Kling clip) | `p4/shots.tsx:74` | robots install solar / the amount built each year: more than tenfold by 2040 | REMOVE |
| 27:24 (1644.1) | 010 solar field (Pixabay footage) | `p4/shots.tsx:78` | solar: the largest source of electricity / nearly half, by 2040 | REMOVE |
| 27:36 (1656.2) | 011 balancing the grid (Europe network map) | `p4/Grid.tsx:153` | equal, every second | REMOVE |
| 27:38 (1658.1) | 012 sodium batteries (Seedream still) | `p4/shots.tsx:83` | sodium-ion batteries / sodium: about 2.4% of Earth's crust, extracted from salt | REMOVE |
| 27:50 (1669.8) | 013t truck (Volvo photo, CC BY) | `p4/shots.tsx:88` | electric long-haul trucks | REMOVE |
| 27:50 | 013t truck (Volvo photo, CC BY) | `p4/shots.tsx:88` | today: a Volvo FH Electric on the A16, Rotterdam | KEEP-CONTEXT |
| 27:52 (1671.8) | 013r robots full shift (supplied humanoid clip) | `p4/shots.tsx:93` | and robots that work a full shift | REMOVE |
| 28:00 (1679.5) | 014 sunlight and people (data map) | `p4/SunPeople.tsx:26` | the sunniest land / where people live (28) | REMOVE |
| 28:15 | 016 route (SunZia terrain map) | `p4/Grid.tsx:268` | SunZia: proposed 2006, built from 2023 · 17 years | KEEP-CONTEXT |
| 28:22 (1701.7) | 016 route (SunZia terrain map) | `p4/Grid.tsx:285` | N routes over real terrain / 60 routes weighed · one chosen | REMOVE |
| 28:31 (1711.3) | 017 transformers (grey PLACEHOLDER frame) | `p4/shots.tsx:102` | large power transformers: years to deliver / each one custom-built | REMOVE |
| 28:36 (1715.5) | 018 solid-state transformers (grey PLACEHOLDER frame) | `p4/shots.tsx:105` | solid-state transformers / power electronics, made on ordinary assembly lines · from around 2030 | REMOVE |
| 28:41 (1720.7) | 019 robots string lines (grey PLACEHOLDER frame) | `p4/shots.tsx:108` | robots string the lines | REMOVE |
| 28:57 (1736.9) | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:448` | titles: 'Chips, designed with AI' / 'illustrative' and the later title states (462) | REMOVE |
| 28:57 | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:80` | blocks placed by AI / one chip, seen from above (81) | REMOVE |
| 29:00 (1739.5) | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:180` | copper through-silicon vias: wiring straight down the stack / 12 memory chips / each about 45 µm thick / logic chip / coolant channels / in development (180-187) | REMOVE |
| 29:04 (1743.9) | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:193` | 1 mm / up the stack (194) / 1 cm across a circuit board / ten times as far: along the board, / off the screen → (201-203) | REMOVE |
| 29:06 (1746.5) | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:265` | copper traces: dimmed / glass fibre ribbon, laser light / bends no tighter than the fibre allows / chip / chip / optical engine (265-269) | REMOVE |
| 29:08-29:12 | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:322` | light in glass / laser pulses: each one a bit / far less energy wasted / electrons in metal / copper: the push becomes heat (thermal image) (322-326) | REMOVE |
| 29:18 (1758.6) | 022 chip (3D chip illustration sequence) | `p4/Chip.tsx:427` | numbers in, as light / results out / grating couplers / interferometers · gold: heaters that set each one / rings · detectors / where two beams meet they interfere: a multiply and an add, done by the light itself (427-434) | REMOVE |
| 29:26 | 025 reversible computer (thermal illustration) | `p4/Compute.tsx:62` | Landauer's limit: erasing a bit costs at least kT·ln2 of heat; reversible logic avoids erasure (Landauer 1961; Bennett 1973) · drawing illustrative | KEEP-CREDIT |
| 29:26 (1766.4) | 025 reversible computer (thermal illustration) | `p4/Compute.tsx:61` | The reversible computer / after 2040 · speculative · illustrative · heat shown as a thermal image | REMOVE |
| 29:29 (1769.0) | 025 reversible computer (thermal illustration) | `p4/Compute.tsx:57` | today's chips: every erased bit leaves as heat / a reversible chip: computes without erasing / run backwards: the energy comes back (58) / cool: heat avoided, energy recovered (59) | REMOVE |
| 29:38 (1777.7) | 026a NIF (supplied footage) | `p4/shots.tsx:121` | fusion experiments today | REMOVE |
| 29:38 | 026a NIF (supplied footage) | `p4/shots.tsx:121` | the National Ignition Facility, Livermore, California | KEEP-CONTEXT |
| 29:42 (1782.3) | 027 lithium (photo) | `p4/shots.tsx:126` | lithium / a soft metal, kept under oil: it reacts with air and water | REMOVE |
| 29:47 | 028 hot (supplied tokamak plasma footage + temperature bar) | `p4/Fusion.tsx:42` | Plasma in a tokamak · Sun's core ≈ 15 million °C (NASA) · tokamak plasmas ≈ 150 million °C (ITER Organization) | KEEP-CREDIT |
| 29:49 (1789.4) | 028 hot (supplied tokamak plasma footage + temperature bar) | `p4/Fusion.tsx:37` | plasma in a tokamak: ~150 / the Sun's core: ~15 / ×10 (37-40) | KEEP-CONTEXT |
| 29:53 | 029 steer (tokamak cutaway illustration) | `p4/Fusion.tsx:146` | Degrave et al., Nature 602, 414–419 (2022): one learned controller (EPFL, DeepMind) held these plasma shapes on the TCV tokamak · drawing after ITER/JET-class machines | KEEP-CREDIT |
| 29:53 (1793.3) | 029 steer (tokamak cutaway illustration) | `p4/Fusion.tsx:144` | AI already steers plasma / a tokamak, cut away · the shapes held on TCV, Lausanne | REMOVE |
| 29:54 | 029 steer (tokamak cutaway illustration) | `p4/Fusion.tsx:134` | sensors in / coil currents out (134) / a learned controller (136) / sets the coil currents 10,000 times a second (137) / plasma shape: <name> (139) | REMOVE |
| 30:00 (1799.6) | 029 steer (tokamak cutaway illustration) | `p4/Fusion.tsx:140` | designs the magnets, / the wall materials / and the control systems (140-142) | REMOVE |
| 30:12 (1811.6) | 031 ITER pit (time-lapse footage) | `p4/shots.tsx:141` | first fusion power plants under construction by 2040 / feeding the grid in the 2040s | REMOVE |
| 30:12 | 031 ITER pit (time-lapse footage) | `p4/shots.tsx:142` | ITER, Saint-Paul-lès-Durance, France: a vacuum-vessel sector lowered into the tokamak pit · time-lapse | KEEP-CREDIT |

### P5 (starts 30:20) · 61 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| 30:27 | P5-002 tower going up (footage) | `p5/Review5.tsx:33` | physical work: still mostly people | REMOVE |
| 30:34 (1834.4) | P5-003 afternoon / five years (timeline illustration) | `p5/Code.tsx:72` | A better factory, designed / one afternoon, by a superintelligence | REMOVE |
| 30:46 | P5-004 Jebel Ali from the ISS (photo) | `p5/Review5.tsx:70` | Jebel Ali port / deepwater container terminals · Jebel Ali Free Zone, Dubai / factories and warehouses behind the port (71) | UNSURE |
| 30:47 | P5-004 Jebel Ali from the ISS (photo) | `p5/Review5.tsx:73` | special economic zones | REMOVE |
| 30:47 | P5-004 Jebel Ali from the ISS (photo) | `p5/Review5.tsx:73` | today: Jebel Ali, Dubai | KEEP-CONTEXT |
| 30:51-30:57 | P5-004b future zone (satellite mosaic of MJ still) | `p5/Review5.tsx:140` | rules settled in advance / approvals in weeks / its own power, each with "in this version" | REMOVE |
| 30:57-31:03 | P5-005a factory hall going up (footage) | `p5/Review5.tsx:147` | more factories / a factory cell makes a copy of itself · early 2030s, in this version | REMOVE |
| 31:05-31:09 | P5-005b machines installed (footage) | `p5/Review5.tsx:151` | it builds the machines / installs them / tests them / starts production | REMOVE |
| 31:09 (1869.3) | P5-006 technicians (photo) | `p5/Footage.tsx:19` | people set the goals and check the work | REMOVE |
| ~31:20 | P5-007 capacity (halls on the plot of people's work) | `p5/Review5.tsx:217` | roughly doubling every year (last state of the year/value label) | REMOVE |
| 31:23-31:31 | P5-008 production lines (illustration) | `p5/Review5.tsx:269` | 2031 · about 1 million a year / one robot off the line every N seconds ... (Steps) | REMOVE |
| 31:32 | P5-009 housing estate (footage) | `p5/Footage.tsx:29` | 30-50 %: this film's scenario (McKinsey 2019 puts modular savings at up to 20 % today) | KEEP-CREDIT |
| ~31:35 | P5-009 housing estate (footage) | `p5/Footage.tsx:27` | 30 to 50 % cheaper to build / mid-2030s, in this version | REMOVE |
| ~31:41 | P5-009 housing estate (footage) | `p5/Footage.tsx:28` | renting or owning | REMOVE |
| 31:53 (1912.7) | P5-011 office (footage) | `p5/Footage.tsx:35` | office work | REMOVE |
| 31:55 (1915.2) | P5-011b robot unloading (footage) | `p5/Footage.tsx:42` | robots are still few / a robot unloading a shipping container, today | REMOVE |
| ~32:02 | P5-012 courier (footage) | `p5/Footage.tsx:52` | wages under pressure | REMOVE |
| 32:05-32:13 | P5-013 carer (footage) | `p5/Review5.tsx:305` | the Pact at home, tested / the dividend and the job guarantee / growing as fast as the jobs disappear | REMOVE |
| 32:14 (1933.7) | P5-014a steelworks (footage) | `p5/Footage.tsx:58` | heavy industry | REMOVE |
| ~32:22 | P5-015 molten iron (photo) | `p5/Footage.tsx:64` | steel: 7 to 9 % of the world's CO₂ | REMOVE |
| ~32:26 | P5-015 molten iron (photo) | `p5/Footage.tsx:65` | coal strips the oxygen from iron ore | REMOVE |
| 32:29 (1948.7) | P5-016 molten oxide cell (cutaway illustration) | `p5/Code.tsx:155` | Molten oxide electrolysis / steel without coal · cutaway, not to scale | REMOVE |
| 32:29-32:35 | P5-016 molten oxide cell (cutaway illustration) | `p5/Code.tsx:147` | molten iron ore / iron oxide in an oxide electrolyte, ~1,600 °C · electricity in (148) · oxygen out (149) · liquid iron (150) | REMOVE |
| 32:29 | P5-016 molten oxide cell (cutaway illustration) | `p5/Code.tsx:156` | Molten oxide electrolysis: Allanore, Yin and Sadoway, Nature 497, 353-356 (2013); pilot cells by Boston Metal, Woburn, Massachusetts | KEEP-CREDIT |
| 32:36-32:40 | P5-016 molten oxide cell (cutaway illustration) | `p5/Code.tsx:151` | today: pilot cells only / mid-2030s, in this version: industrial scale (153) | REMOVE |
| 32:41 (1961.1) | P5-016b cement (photo) | `p5/Footage.tsx:70` | cement without fossil-fired kilns / in this version | REMOVE |
| ~33:01 | P5-018 mirror: modular chemical plant (MJ still) | `p5/Code.tsx:184` | standard units, built in a factory | REMOVE |
| ~33:06 | P5-018 mirror: modular chemical plant (MJ still) | `p5/Code.tsx:185` | reconfigured in days | REMOVE |
| 33:13 (1992.9) | P5-019 water (footage) | `p5/Footage.tsx:76` | about 2 billion people / without safely managed drinking water | REMOVE |
| 33:13 | P5-019 water (footage) | `p5/Footage.tsx:77` | 2.1 billion: WHO/UNICEF Joint Monitoring Programme, 2025 | KEEP-CREDIT |
| 33:37 | P5-021a Almería from the ISS (photo) | `p5/Footage.tsx:84` | 60 ¢: about €0.45-0.53/m³ (University of Almería; Carboneras plant) | KEEP-CREDIT |
| 33:37 (2017.2) | P5-021a Almería from the ISS (photo) | `p5/Footage.tsx:82` | southern Spain | REMOVE |
| ~33:40 | P5-021a Almería from the ISS (photo) | `p5/Footage.tsx:83` | about 60 ¢ a cubic metre / desalinated water for farms, Almería | REMOVE |
| ~33:47 | P5-021b Almería (Landsat hero) | `p5/Footage.tsx:87` | North Africa to the Gulf / bare sand today, in this version lined with greenhouses | REMOVE |
| 33:54 (2034.4) | P5-022a rail (supplied footage) | `p5/Footage.tsx:93` | high-speed rail / thousands of kilometres a year, laid by robots (in this version) | REMOVE |
| 33:59 (2038.5) | P5-022b shipyard (supplied footage) | `p5/Footage.tsx:97` | robotic shipyards | REMOVE |
| ~34:01 | P5-022b shipyard (supplied footage) | `p5/Footage.tsx:98` | cargo ships on small reactors / in this version | REMOVE |
| 34:04 (2043.2) | P5-023a recycling (e-waste footage) | `p5/Review5.tsx:311` | stripped down to their materials, by machines | REMOVE |
| ~34:15 | P5-024a lab (footage) | `p5/Footage.tsx:107` | precision fermentation / microbes make specific proteins and fats | REMOVE |
| 34:22 (2062.0) | P5-024b tanks (supplied footage) | `p5/Footage.tsx:111` | tanks like the ones that brew beer | REMOVE |
| ~34:27 | P5-024b tanks (supplied footage) | `p5/Footage.tsx:112` | dairy proteins, egg whites, fats / no animal involved | REMOVE |
| 34:31 (2071.1) | P5-025a cell culture (footage) | `p5/Footage.tsx:116` | meat grown from animal cells | REMOVE |
| 34:33 (2072.9) | P5-025a2 cultured meat (footage) | `p5/Footage.tsx:122` | the price of farmed meat / late 2030s, in this version | REMOVE |
| 34:36 (2076.0) | P5-025f feedlot (footage) | `p5/Footage.tsx:131` | factory farming / a cattle feedlot, Wakanui, New Zealand | REMOVE |
| 34:42 (2082.2) | P5-026 drip irrigation (photo) | `p5/Footage.tsx:137` | water for each plant | REMOVE |
| ~34:46 | P5-026 drip irrigation (photo) | `p5/Footage.tsx:138` | about 30 % less water / agriculture, in this version | REMOVE |
| 34:52 (2092.2) | P5-027a launch (NASA footage) | `p5/Footage.tsx:144` | Artemis II · April 2026 | REMOVE |
| 34:56 (2095.9) | P5-027b Orion and the Moon (NASA footage) | `p5/Footage.tsx:148` | four astronauts around the Moon / the first crewed flight there since 1972 (149) | REMOVE |
| 35:01 (2101.0) | P5-028 south pole (Moon render) | `p5/Code.tsx:201` | the south pole | REMOVE |
| 35:01 | P5-028 south pole (Moon render) | `p5/Code.tsx:205` | NASA Moon Base plans; CNSA statement on the ILRS | KEEP-CREDIT |
| ~35:03-35:07 | P5-028 south pole (Moon render) | `p5/Code.tsx:202` | NASA: a permanent base, 2036 / plan · near the pole · China, ILRS first version: 2035 / aim · near the pole (203) | REMOVE |
| 35:21 (2120.9) | P5-030a RASSOR (NASA footage) | `p5/Footage.tsx:153` | oxygen and iron from lunar soil | REMOVE |
| 35:24 (2124.1) | P5-030b mass driver (MJ still, 2.5D) | `p5/Code.tsx:218` | electromagnetic launcher / no rockets: the Moon has no air to slow a payload | REMOVE |
| ~35:29 | P5-030b mass driver (MJ still, 2.5D) | `p5/Code.tsx:219` | shielding, structure and fuel | REMOVE |
| 35:31 (2131.2) | P5-031 tug (PLACEHOLDER frame) | `p5/Code.tsx:270` | a tug refuels at a depot / cargo, orbit to orbit (271) | REMOVE |
| 35:37 (2136.6) | P5-032a debris (split illustration) | `p5/Debris.tsx:78` | robots capture the big pieces / a servicer grabs a spent rocket stage · drawn, illustrative (79) | REMOVE |
| 35:37 | P5-032a debris (split illustration) | `p5/Debris.tsx:84` | Ground-laser debris removal: NASA OTPS study (Colvin & Locke, 2024) | KEEP-CREDIT |
| 35:38 | P5-032a debris (split illustration) | `p5/Debris.tsx:80` | ground-based lasers nudge small ones down / to burn up in the atmosphere · NASA studied it in 2024 (81) | REMOVE |
| 35:40 | P5-032a debris (split illustration) | `p5/Debris.tsx:83` | decades of debris from earlier launches | REMOVE |
| 35:41 | P5-032 demonstration beam (orbit render) | `p5/Code.tsx:260` | Caltech's MAPLE beamed power in orbit and detected it on Earth in 2023 | KEEP-CREDIT |
| ~35:44 | P5-032 demonstration beam (orbit render) | `p5/Code.tsx:257` | demonstration satellite · 2040 / receiver on the ground (258) | REMOVE |

### P6 (starts 35:48) · 42 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| ~36:50 | P6-006 wet-bulb map (data map) | `p6/Heat.tsx:92` | India · Pakistan · Bangladesh | REMOVE |
| ~36:52 | P6-006 wet-bulb map (data map) | `p6/Heat.tsx:93` | 1.9 billion people (UN, 2024) | REMOVE |
| 37:03 (2223.3) | P6-008 ocean current (model animation) | `p6/Footage.tsx:23` | Surface currents from an ocean model · weakening: IPCC AR6, low confidence | KEEP-CREDIT |
| 37:05 | P6-008 ocean current (model animation) | `p6/Footage.tsx:21` | the Gulf Stream, carrying warm water north | REMOVE |
| 37:08 | P6-008 ocean current (model animation) | `p6/Footage.tsx:22` | may already be weakening: early, disputed evidence | REMOVE |
| 37:13 | P6-009 heat forecast city (NASA ECOSTRESS) | `p6/Footage.tsx:61` | NASA/JPL ECOSTRESS ground temperature, Delhi and towns to its north-west, night of 5 May 2022 (15–35 °C) · squares illustrative | KEEP-CREDIT |
| 37:14 (2233.1) | P6-009 heat forecast city (NASA ECOSTRESS) | `p6/Footage.tsx:52` | heat at the scale of a neighbourhood | REMOVE |
| 37:17 | P6-009 heat forecast city (NASA ECOSTRESS) | `p6/Footage.tsx:53` | cooling centres · illustrative | REMOVE |
| 37:21 | P6-009 heat forecast city (NASA ECOSTRESS) | `p6/Footage.tsx:54` | farmland: seasonal forecasts, months ahead | REMOVE |
| 37:25 (2244.9) | P6-010 alkalinity (OAE cross-section illustration) | `p6/Oae.tsx:79` | Alkalinity added at the coast | REMOVE |
| 37:25 | P6-010 alkalinity (OAE cross-section illustration) | `p6/Oae.tsx:79` | the 2030s, as first trialled in Halifax Harbour and the Gulf of Maine · illustrative | KEEP-CONTEXT |
| 37:26-37:33 | P6-010 alkalinity (OAE cross-section illustration) | `p6/Oae.tsx:80` | a mild mineral (magnesium hydroxide) through an existing outfall / every release tracked: tracer dye, sensors, models (81) / the water draws more CO₂ from the air (82) / pH at the reef, rising back (92) / shells and reefs build more easily (94) | REMOVE |
| 37:34 (2253.8) | P6-011 coral nursery (MJ clip) | `p6/Footage.tsx:150` | coral grown on nursery trees, then replanted on the reef | REMOVE |
| ~37:45 | P6-012 forestry (Pixabay clip) | `p6/Footage.tsx:79` | thinning a forest so it is less likely to burn | REMOVE |
| 37:49 (2269.1) | P6-013 787 contrails (supplied footage) | `p6/Footage.tsx:92` | Contrails are ice, not aerosol · jets: Duffey et al. 2025, Earth's Future (≈ 13 km near 60° N/S) | KEEP-CONTEXT |
| ~37:52 | P6-013 787 contrails (supplied footage) | `p6/Footage.tsx:91` | existing large jets could reach the lower stratosphere toward the poles | UNSURE |
| 37:57 (2277.3) | P6-013b limb (orbital photo) | `p6/Footage.tsx:97` | a little sunlight sent back to space | REMOVE |
| 38:01 (2280.6) | P6-014 Pinatubo eruption (photo) | `p6/Footage.tsx:109` | Mount Pinatubo, Philippines · 12 June 1991 | REMOVE |
| ~38:06 | P6-014 Pinatubo eruption (photo) | `p6/Footage.tsx:110` | about 15 million tonnes of sulfur dioxide, into the stratosphere | REMOVE |
| 38:10 (2289.8) | P6-015 Pinatubo haze (SAGE II map + cross-section) | `p6/Haze.tsx:90` | Aerosol: NASA SAGE II, 1020 nm optical depth (NASA Earth Observatory), redrawn · SO₂: Bluth et al. 1992 · cooling: Hansen et al. 1992; USGS Fact Sheet 113-97 | KEEP-CREDIT |
| 38:10 | P6-015 Pinatubo haze (SAGE II map + cross-section) | `p6/Haze.tsx:84` | the droplets send sunlight back / haze (85) / the ash fell out within days (86) | REMOVE |
| ~38:13 | P6-015 Pinatubo haze (SAGE II map + cross-section) | `p6/Haze.tsx:88` | about half a degree cooler / global average, 1992 (89) | REMOVE |
| ~38:25 | P6-016 held (temperature chart) | `p6/Code.tsx:131` | side effects mapped: rainfall · ozone layer | REMOVE |
| ~38:38 | P6-016 held (temperature chart) | `p6/Code.tsx:134` | later: scaled down step by step as CO₂ falls | REMOVE |
| 38:42 (2321.9) | P6-017 Pact (charter page) | `p6/Code.tsx:183` | no single country sets the temperature / or can switch it off (184) | REMOVE |
| 38:42 | P6-017 Pact (charter page) | `p6/Code.tsx:193` | The Pact / this film's proposal (194) | REMOVE |
| 39:01 (2340.6) | P6-019 fans (MJ clip) | `p6/Footage.tsx:162` | long walls of fans pulling CO₂ out of the air | REMOVE |
| 39:01 | P6-019 fans (MJ clip) | `p6/Footage.tsx:163` | Direct air capture: collector rows like those at Hellisheiði, Iceland | UNSURE |
| ~39:12 | P6-020b into the stone (thin section + drawn ions) | `p6/Weathering.tsx:98` | a thin slice under the microscope (crossed polarisers) | REMOVE |
| ~39:12 | P6-020b into the stone (thin section + drawn ions) | `p6/Weathering.tsx:103` | Water film and ions drawn in code | REMOVE |
| 39:23 (2362.8) | P6-022a boulder (photo) | `p6/Weathering.tsx:143` | a basalt boulder | REMOVE |
| 39:28 (2367.8) | P6-022b crusher (surface-area card) | `p6/Weathering.tsx:168` | the same 1 m³ of rock, crushed / <area> of surface for the rain (170) | KEEP-CONTEXT |
| 39:28 | P6-022b crusher (surface-area card) | `p6/Weathering.tsx:182` | Surface of 1 m³ cut into cubes of side d: 6 m² × (1 m ÷ d) · flour: grains of 0.1 mm, as assumed by Beerling et al. 2020 (Nature) | KEEP-CREDIT |
| ~39:31 | P6-023 spread -> field (NASA ISS photo) | `p6/Weathering.tsx:237` | the same boulder, ground and spread: 6 hectares | KEEP-CONTEXT |
| ~39:31 | P6-023 spread -> field (NASA ISS photo) | `p6/Weathering.tsx:238` | 245 m × 245 m, drawn to scale | REMOVE |
| 39:31 | P6-023 spread -> field (NASA ISS photo) | `p6/Weathering.tsx:241` | Farmland beside Calcite quarry, Rogers City, Michigan, from the ISS, May 2006 (NASA ISS013-E-14843) · square to scale, ≈ 6 m per pixel | KEEP-CREDIT |
| ~39:35 | P6-023 spread -> field (NASA ISS photo) | `p6/Weathering.tsx:233` | calcium / magnesium / potassium | REMOVE |
| 39:55 | P6-025 a year of rock (NASA Blue Marble globe) | `p6/Weathering.tsx:325` | NASA Blue Marble · 20 billion t ÷ 40 t/ha = 5 million km² (field brief central estimate) · world cropland 1,573 million ha (FAO) · years: the film's estimate, linear axis | KEEP-CREDIT |
| ~39:56 | P6-025 a year of rock (NASA Blue Marble globe) | `p6/Weathering.tsx:322` | one year's rock: 20 billion tonnes | KEEP-CONTEXT |
| ~39:57 | P6-025 a year of rock (NASA Blue Marble globe) | `p6/Weathering.tsx:323` | spread at 40 t per hectare, it covers 5 million km²: about a third of the world's cropland | UNSURE |
| ~40:00 | P6-025 a year of rock (NASA Blue Marble globe) | `p6/Weathering.tsx:324` | and again every year, for 100 to 250 years | REMOVE |
| 40:10 (2410.0) | P6-026b future operation (MJ quarry clip) | `p6/Weathering.tsx:399` | A depiction of this film's future: a basalt quarry, grinding mill and rail loop at the scale of mining | UNSURE |

### P7 (starts 40:16) · 72 rows

| Time | Shot | File:line | Text | Class |
|---|---|---|---|---|
| ~40:25 | P7-002 failures (runs chart) | `p7/Failures.tsx:183` | the slower failures / over years (185) | REMOVE |
| 40:30 (2429.8) | P7-003 gas (CC BY-SA photo) | `p7/Footage.tsx:15` | natural gas power plants built for the race keep running | REMOVE |
| 40:30 | P7-003 gas (CC BY-SA photo) | `p7/Footage.tsx:17` | A natural-gas combined-cycle power plant (Wikimedia Commons, 'A view from a natural gas combined cycle power plant', CC BY-SA 4.0) | KEEP-CREDIT |
| ~40:34 | P7-003 gas (CC BY-SA photo) | `p7/Footage.tsx:16` | the climate share of computing, never paid | REMOVE |
| 40:38 (2437.9) | P7-005a units (photo) | `p7/Footage.tsx:27` | a modular chemical plant makes the wrong thing | REMOVE |
| 40:38 | P7-005a units (photo) | `p7/Footage.tsx:28` | A process skid: pipework, flowmeters and pumps on one frame (Pixabay 2147446, Bru-nO) | KEEP-CREDIT |
| 40:41 | P7-005b ER-2 (NASA photo) | `p7/Footage.tsx:37` | NASA ER-2 high-altitude aircraft on the apron, NASA Armstrong, Palmdale (AFRC2023-13906, public domain) | KEEP-CREDIT |
| 40:41 (2441.4) | P7-005b ER-2 (NASA photo) | `p7/Footage.tsx:36` | the aerosol releases stop | REMOVE |
| 40:44 | P7-006 owners (zones map) | `p7/Code.tsx:217` | Illustrative: the failure runs' concentration of ownership; port and city locations real, owners and borders invented | KEEP-CONTEXT |
| 40:44 (2444.1) | P7-006 owners (zones map) | `p7/Code.tsx:206` | A few megacorporations / illustrative · three owners divide the build-out | REMOVE |
| ~40:48 | P7-006 owners (zones map) | `p7/Code.tsx:208` | the Moon | REMOVE |
| 40:52 | P7-006a record (city-tracks illustration) | `p7/Watch.tsx:92` | Illustrative: a city from above; every track and message kept by the systems that run it | REMOVE |
| ~40:54 | P7-006a record (city-tracks illustration) | `p7/Watch.tsx:87` | a record of what nearly everyone says, and where they go | REMOVE |
| 40:57 (2457.0) | P7-006b control room (Pixabay footage) | `p7/Watch.tsx:109` | seized by a government: a digital dictatorship | REMOVE |
| 40:57 | P7-006b control room (Pixabay footage) | `p7/Watch.tsx:110` | A surveillance control room (Pixabay 99048, JonnyWhatshisface) · on its monitors: the record, illustrative | KEEP-CREDIT |
| 41:02 (2462.3) | P7-007 market (Pixabay footage) | `p7/Footage.tsx:50` | A morning produce market, Vietnam (Pixabay 42932, MingMedia) | KEEP-CREDIT |
| ~41:04 | P7-007 market (Pixabay footage) | `p7/Footage.tsx:49` | the economy still runs on their work | REMOVE |
| 41:09 (2468.6) | P7-007a leverage (illustrative line on a time axis) | `p7/Code.tsx:289` | Illustrative: leverage shrinks from 2029, as machines take over much of the office work, and again as they pass people in physical work (around 2040) · 2030: the Pact's domestic laws | UNSURE |
| ~41:10 | P7-007a leverage (illustrative line on a time axis) | `p7/Code.tsx:287` | 2029: shrinks every year after | REMOVE |
| ~41:14 | P7-007a leverage (illustrative line on a time axis) | `p7/Code.tsx:288` | laws written before 2030 | REMOVE |
| 41:17 (2476.6) | P7-008i inform (representative-record card) | `p7/Act.tsx:78` | Your representative's record | REMOVE |
| 41:17 | P7-008i inform (representative-record card) | `p7/Act.tsx:80` | Illustrative: a representative's public record (no real person) | KEEP-CONTEXT |
| 41:20 (2480.3) | P7-009v ballot (ballot paper) | `p7/Act.tsx:159` | Illustrative ballot (no real candidates) | KEEP-CONTEXT |
| 41:22 (2482.4) | P7-009a treaty (chip-tray illustration) | `p7/Civic.tsx:74` | treaties that let rivals check each other's chips | REMOVE |
| 41:23 | P7-009a treaty (chip-tray illustration) | `p7/Civic.tsx:75` | lab A's chips / lab B's chips (76) / inspectors swap sides (77) | REMOVE |
| 41:23 | P7-009a treaty (chip-tray illustration) | `p7/Civic.tsx:78` | The Pact (Part Two): chips that prove where they are, checked by rivals · illustrative | REMOVE |
| 41:25 (2484.8) | P7-009b grid (DOE photo) | `p7/Footage.tsx:60` | A WAPA lineman restoring power lines in Puerto Rico after Hurricane Maria, 2017 (US Department of Energy, public domain) | KEEP-CREDIT |
| ~41:26 | P7-009b grid (DOE photo) | `p7/Footage.tsx:59` | permitting and grid reforms | REMOVE |
| 41:43 | P7-010 lab (whistleblower illustration) | `p7/Civic.tsx:160` | California SB 53 (2025) protects frontier-lab employees who report catastrophic risks · 'A Right to Warn about Advanced Artificial Intelligence', open letter by 13 current and former lab employees, June 2024 | KEEP-CREDIT |
| 41:43-41:53 (2503.3) | P7-010 lab (whistleblower illustration) | `p7/Civic.tsx:155` | a frontier lab / the authorities (156) / whistleblower protections (157) / racing past what it can make safe (158) / leave publicly, together (159) | REMOVE |
| 41:54 | P7-011 common ground (deliberation illustration) | `p7/Civic.tsx:283` | Tessler et al., "AI can help humans find common ground in democratic deliberation", Science (2024): groups of UK participants preferred the AI's statements to human mediators' 56% of the time ... | KEEP-CREDIT |
| 41:54-42:12 (2514.2) | P7-011 common ground (deliberation illustration) | `p7/Civic.tsx:279` | a divided group / statements, and the group's approval (280) / the group liked the AI's better (281) / millions of people, one by one (282) | REMOVE |
| 42:15 | P7-012 school (Pixabay footage) | `p7/Footage.tsx:71` | A courtyard school, Pakistan (Pixabay 243610, ammarvid) | KEEP-CREDIT |
| 42:15 (2535.3) | P7-012 school (Pixabay footage) | `p7/Footage.tsx:69` | a tutor for every child / translation in the conversation (70) | REMOVE |
| 42:24 (2543.7) | P7-013/014 languages (Glottolog map) | `p7/Languages.tsx:185` | more than 4 in 10 / more than 4 in 10 are endangered | REMOVE |
| ~42:30 | P7-013/014 languages (Glottolog map) | `p7/Languages.tsx:188` | New Guinea | KEEP-CONTEXT |
| ~42:30 | P7-013/014 languages (Glottolog map) | `p7/Languages.tsx:189` | Papua New Guinea · each dot one community's language / the island and its neighbours · every dot a language | REMOVE |
| ~42:33 | P7-013/014 languages (Glottolog map) | `p7/Languages.tsx:191` | their own tutors · their stories recorded | REMOVE |
| 42:37-42:43 (2556.8) | P7-015 whale (CC BY-SA footage) | `p7/Footage.tsx:105` | decoding the clicks of sperm whales / what another intelligent species has been saying (106) | REMOVE |
| 42:37 | P7-015 whale (CC BY-SA footage) | `p7/Footage.tsx:107` | A sperm whale, with its own sound: its clicks (David Trescot, Wikimedia Commons, CC BY-SA 3.0) · decoding: Project CETI (Sharma et al. 2024) | KEEP-CREDIT |
| ~42:38 | P7-015 whale (CC BY-SA footage) | `p7/Footage.tsx:104` | a coda: 1 + 1 + 3 clicks (schematic) | REMOVE |
| 42:47 (2566.8) | P7-016a far side (NASA DSCOVR EPIC) | `p7/Footage.tsx:119` | the Moon's far side | REMOVE |
| 42:47 | P7-016a far side (NASA DSCOVR EPIC) | `p7/Footage.tsx:120` | The far side of the Moon crossing the Earth, NASA/NOAA DSCOVR EPIC, 16 July 2015 (public domain) | KEEP-CREDIT |
| 42:49 (2568.6) | P7-016b/c LCRT (NASA/JPL concept animation) | `p7/Footage.tsx:131` | CONCEPT · Lunar Crater Radio Telescope (NASA/JPL) | KEEP-CREDIT |
| 42:49-42:53 | P7-016b/c LCRT (NASA/JPL concept animation) | `p7/Footage.tsx:137` | shielded from Earth's radio noise / set to listen for the era before the first stars (138) | REMOVE |
| 42:49 | P7-016b/c LCRT (NASA/JPL concept animation) | `p7/Footage.tsx:139` | Concept animation: NASA/JPL-Caltech · Lunar Crater Radio Telescope (LCRT), a NASA Innovative Advanced Concepts study; not yet built | KEEP-CREDIT |
| 42:55 | P7-017a Dextre (NASA ISS photo) | `p7/Footage.tsx:148` | Canadarm2 and Dextre, the station's robot arm and hand, above Cambodia at night, NASA ISS (iss073e0695937, 2025, public domain) | KEEP-CREDIT |
| 42:55 (2575.3) | P7-017a Dextre (NASA ISS photo) | `p7/Footage.tsx:147` | robots at work in orbit | REMOVE |
| 42:59 (2578.6) | P7-017b WASP-39b (JWST spectrum) | `p7/Footage.tsx:156` | the air of a planet around another star | REMOVE |
| 42:59 | P7-017b WASP-39b (JWST spectrum) | `p7/Footage.tsx:157` | JWST transmission spectrum of the exoplanet WASP-39b: water and carbon dioxide (NASA/ESA/CSA, STScI; Espinoza et al., Nature 2024; NASA SVS 14947) | KEEP-CREDIT |
| 43:04 (2583.7) | P7-018 Sun as a lens (to-scale diagram) | `p7/Space.tsx:82` | The Sun as a telescope / The Sun bends light | REMOVE |
| 43:04-43:07 | P7-018 Sun as a lens (to-scale diagram) | `p7/Space.tsx:84` | light from a distant star system, far behind the Sun / gravity bends the light that grazes the Sun (85) / the Sun (83) | REMOVE |
| 43:04 | P7-018 Sun as a lens (to-scale diagram) | `p7/Space.tsx:95` | Solar gravitational lens: focal line from ~547 AU (Turyshev & Toth, NASA NIAC) · distances to scale; bend angles exaggerated (the real bend at the Sun's edge is 1.75 arcseconds) · Voyager 1: NASA/JPL | KEEP-CREDIT |
| ~43:08 | P7-018 Sun as a lens (to-scale diagram) | `p7/Space.tsx:87` | Voyager 1 · ~170 AU, the farthest probe | KEEP-CONTEXT |
| ~43:09 | P7-018 Sun as a lens (to-scale diagram) | `p7/Space.tsx:88` | 550 times farther than Earth / focal line begins · ~550 AU (89) | REMOVE |
| ~43:13 | P7-018 Sun as a lens (to-scale diagram) | `p7/Space.tsx:90` | a spacecraft parked here | REMOVE |
| 43:16 (2596.0) | P7-019b ring to exoplanet (simulated reconstruction) | `p7/Space.tsx:141` | from 550 AU: one planet's light, bent into a ring round the Sun | UNSURE |
| 43:16 | P7-019b ring to exoplanet (simulated reconstruction) | `p7/Space.tsx:145` | Simulation, illustrative (after the NASA NIAC solar-gravitational-lens studies) · the planet: artist's concept of Kepler-186f ... (NASA Ames/SETI Institute/JPL-Caltech, T. Pyle ...) | KEEP-CREDIT |
| 43:18-43:23 | P7-019b ring to exoplanet (simulated reconstruction) | `p7/Space.tsx:142` | rebuilt: a planet around another star / continents, oceans, clouds (143) / reconstruction pass N of M (144) | REMOVE |
| 43:24 | P7-020 probes (solar-system diagram) | `p7/Space.tsx:218` | Europa Clipper (2030), JUICE (2031), Psyche (2029), Lucy, Dragonfly (Titan, 2034), Uranus Orbiter (planned), New Horizons · interstellar probes: JHU APL study for NASA ... | KEEP-CREDIT |
| 43:24 (2604.2) | P7-020 probes (solar-system diagram) | `p7/Space.tsx:210` | First test mission · late 2030s / By 2040 | REMOVE |
| 43:25-43:35 | P7-020 probes (solar-system diagram) | `p7/Space.tsx:213` | solar-lens test mission / probes to every corner of the solar system (214) / dozens more, bound for interstellar space (215) | REMOVE |
| ~43:33 | P7-020 probes (solar-system diagram) | `p7/Space.tsx:216` | <Voyager 1 / 2> · already there / heliopause · ~120 AU: interstellar space begins (217) | KEEP-CONTEXT |
| ~43:40 | P7-021 the gap closes (chart) | `p7/Space.tsx:289` | machines pass people | REMOVE |
| 43:49 (2629.2) | P7-023 another world (grey PLACEHOLDER frame) | `p7/Footage.tsx:177` | another world's oceans / a probe that goes there (178) | REMOVE |
| 43:56 (2635.7) | P7-024 dawn (NASA Blue/Black Marble) | `p7/Close.tsx:25` | NASA Blue Marble and Black Marble (city lights) · the dawn line computed for December | KEEP-CREDIT |
| 44:05 (2644.8) | P7-025 newborn (Pixabay footage) | `p7/Footage.tsx:188` | A newborn asleep (Pixabay 170134, fernando_Batista35) | KEEP-CREDIT |
| ~44:07 | P7-025 newborn (Pixabay footage) | `p7/Footage.tsx:187` | a far longer life than their parents | REMOVE |
| 44:12 (2652.2) | P7-026 shared meal (Pixabay footage) | `p7/Footage.tsx:199` | Three generations at one table (Pixabay 172667, Eaktas06) | KEEP-CREDIT |
| ~44:13 | P7-026 shared meal (Pixabay footage) | `p7/Footage.tsx:198` | sharing in what the machines produce | REMOVE |
| 44:17 (2656.8) | P7-027 the chamber votes (European Parliament photo) | `p7/Footage.tsx:207` | Members of the European Parliament voting, Strasbourg, September 2024 (European Parliament, Wikimedia Commons, CC BY 2.0) | KEEP-CREDIT |
| ~44:25 | P7-028 coin + title (NASA ISS plate) | `p7/Close.tsx:74` | NASA ISS photograph iss061e123823, orbital sunrise over the limb | KEEP-CREDIT |

### COIN-END (starts 44:32) · 0 rows

No explainer labels.
