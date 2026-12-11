# Audit: clip reuse (N13) and the mind-network motif (N14) · 11 Dec 2026

Report only: nothing in `motion/src` was changed. Method: every media literal in `motion/src` (src="…", staticFile(…), Clip/OffthreadVideo/Img/Still25/Push props, constructed names such as `p2b/${src}.jpg`) was listed and mapped to its shot through each Part's shot list (shot times dumped from the code itself). Every referenced video/still in `motion/public` (204 files incl. the 23 burst images) was compared frame by frame (12 frames per clip, 32×18 normalised grey, max correlation), then checked against source IDs in `assets/broll/CREDITS.txt` and `docs/sources_*.md`, and suspect pairs were viewed at 320 px.

Times: **Opening** = OPENING comp seconds; **Section A** = SECTION-A comp seconds; **Section B/C** = Part One seconds (`vo/P1/lines.json`); **P2** = Part Two seconds (P2B span + 203.963); **P3** = Part Three seconds (P3B span + 201.612); P4-P7 = Part seconds.

## 1. N13: assets used in more than one shot

### 1a. Same clip / same image (must fix)

| # | Asset (file → same source) | Use 1 (shot, time, narration) | Use 2 (shot, time, narration) | Note |
|---|---|---|---|---|
| R1 | `sectionA/a14_campus.mp4` (same file) | P1 Section A **A14**, 93.05-97.85 s, L11 "in data centres full of chips" | P2 **P2-002 campus**, 5.71-10.60 s, "It's 2027, and the most dangerous stretch comes first." | **The clip Geoff spotted.** `p2a/shots.tsx:15` points straight at the Part One file. |
| R2 | `sectionA/a16_hall.mp4` = `sectionB/b07_hall.jpg` (corr 0.999, same generated hall) | P1 Section A **A16**, 111.31-115.05 s, L11 "hire as many copies as your chips can run" | P1 **B6-B7 hall** (HallV3 opening photo), 248.40 s → dissolves on "in a data centre" (~4 s), L23 "a country of geniuses in a data center" | Cut-and-return within Part One, ~2.2 min apart. |
| R3 | `sectionA/a14_wafer.mp4` = `p4/wafer.jpg` (corr 1.000) | P1 Section A **A14 wafer**, 97.85-99.99 s, L11 "full of chips" | P4 **021 Times**, 183.98-191.20 s, "roughly four and a half thousand times as much computing power" | Its caption already says "the Part One clip, re-graded". |
| R4 | `sectionA/a01v2_teacher.mp4` = `p2b/work_teacher.mp4` (Pixabay 106705) | P1 Section A **A01 teacher**, 0-1.88 s, L3 "most of the world's adults go to work" | P2 **P2-038b work**, 395.33-398.33 s, "Ordinary people have always had leverage because the economy needed their work" | Deliberate callback, captioned "(Part One footage)". Violates N13. |
| R5 | `sectionA/a01v2_line.mp4` = `p2b/work_line.mp4` (Pixabay 271463) | P1 Section A **A01 line**, 1.88-3.50 s, L3 | P2 **P2-038b work**, 398.33-400.93 s | As R4. |
| R6 | `sectionA/a02_welder.mp4` = `p2b/work_welder.mp4` (Pixabay 135849) | P1 Section A **A02 welder**, 3.50-5.46 s, L3 | P2 **P2-038b work**, 400.93-403.38 s | As R4. |
| R7 | `p2a/lab.mp4` = `p3a/clips/lab_liquid_handler.mp4` (Pixabay 76395, corr 0.998) | P2 **P2-017**, 146.93-154.48 s, "An AI that can design a new drug can help design a new pathogen." | P3 **P3-010 lab**, 83.48-91.64 s, "laboratories where robots run experiments around the clock" | Same clip, opposite meanings (was flagged in the novelty audit, never fixed). |
| R8 | `open/physical_flamecut.mp4` = `p7/flame.mp4` (FERROFLEX AG, Commons, same seg 296) | Opening **physical** beat, 16.71-20.42 s, L1 "doing more of its physical work as well" | P7 **P7-026 (rhyme B)**, 208.35-212.85 s, "The people whose work the machines take over share in what the machines produce" | Planned rhyme. Violates N13. |
| R9 | `sectionC/c01_build.mp4` = `sectionC/c05_humanoid.mp4` (both Pixabay 141581, corr 0.92) | P1 **C3a robots building**, 329.42-333.10 s, "Every robot has to be built" | P1 **C5 humanoid**, 355.22-361.43 s, "They matter because they can work anywhere built for people" | C5 is the interim slot (`slots.json`: "second take (no humanoid)"); 22 s apart, same factory. Swap in F23 Unitree (N12). |
| R10 | `p5/units.jpg` (generated modular plant) | P5 **P5-018 mirror**, 148.85-161.04 s, "Chemical plants become modular too…" | P7 **P7-005a units**, 22.43-24.78 s, "A modular chemical plant makes the wrong thing" | `p7/Footage.tsx:23` loads the P5 file. |
| R11 | NSA PQC press release, 2 Dec (`p2a/paper_nsa_dec2.png` and `paper/p2_nsa_pqc_advisory_2dec_1080.png`: the same page, two crops) | P2 **P2-015 statements**, 120.83-146.93 s, "Days later, the NSA, the White House cyber office…" | P2 **P2-021 template**, 203.96-214.98 s, "the defences were upgraded" | Same document under two filenames, ~60 s apart. |
| R12 | `p6/calcite.jpg` (ISS calcite quarry) | P6 **P6-023 spread → field**, 196.95-203.45 s, "spread it on farmland…" | P6 **P6-025 a year of rock**, 220.05-227.45 s, "grinding and spreading tens of billions of tonnes of rock a year" | Cut-and-return with P6-024 (ppm chart) in between. |

### 1b. Same shoot or subject, different clip (Geoff's call; likely reads as reuse)

| # | Assets | Uses | Note |
|---|---|---|---|
| S1 | The same Polish building site and pour, three clips by LadislavBur: `sectionC/c10_site.mp4` (Pixabay 41826), `p5/site.mp4` (44887), `p7/site.mp4` (41825) | P1 **C10**, 401.03-406.30 s, "about what gets built first, and who it's for" · P5 **P5-009 (rhyme C)**, 67.90-77.94 s, "housing and infrastructure cost thirty to fifty percent less" · P7 **P7-007 (rhyme C)**, 45.35-51.65 s, "the economy still runs on their work" | Viewed: P7-007 is the same pour from the drone's next pass; P5-009 is the same house later in the build. All three read as one clip. |
| S2 | `sectionA/a14_campus.mp4` vs `p4/gas_campus.jpg` (two generated campuses, same design and light) | Section A A14 / P2-002 (R1) · P4 **004**, 37.87-49.01 s, "burn natural gas in turbines beside it" | Different image, but it reads as the same campus a third time. |
| S3 | `p2b/lab.mp4` (Pixabay 76396) vs R7's 76395 | P2 **P2-033c dna**, 339.44-342.15 s | Same uploader, a different shot (gloved hands, pipette racks). Low risk. |
| S4 | `p3b/women.mp4` (49816) and `p3b/bp.mp4` (49815), same clinic shoot | P3 L79 women, 307.2-321.2 s · P3 bp, 355.5-364.4 s | Different shots. Low risk. |
| S5 | `p3a/clips/cells_cardiomyocytes.mp4` (17794) and `p3b/f_heart.mp4` (17799), same uploader, both beating heart-muscle cells | P3 **P3-015 cell**, 136.13-147.73 s · P3B firsts "damaged hearts regrown", ~376-385 s | Different specimens. Low risk. |
| S6 | Pylons: `p2a/grid.mp4` (Pixabay 16707) and `p4/lines_plants.mp4` (2151) | P2 **P2-014b**, 118.08-120.83 s · P4 **002**, 4.96-12.96 s | Different clips, same subject. |
| S7 | `p7/lcrt_deploy.mp4` and `p7/lcrt_dish.mp4` (one NASA/JPL concept video) | P7 **016b** 136.55-138.80 s → **016c** 138.80-143.25 s | Back-to-back cuts from one source. Acceptable as one continuous sequence. |

### 1c. Code or still callbacks (not clips; listed for completeness)

| Asset | Uses | Status |
|---|---|---|
| The coin (`open/coin_cont`, `sectionC/c12_coin`, `p2b/coin`, `p7/coin_dawn.webm`, burst `x_coin_end.png`) | Opening, end of Part One, end of Part Two, close | Exempt: CLAUDE.md says one coin asset, reused |
| The burst's 23 images (`public/burst/*`, incl. NetSphere) | Opening 28.40-33.11 s; P7-027a reversed 214.95-217.91 s | Planned bookend. Confirm with Geoff under N13 |
| Earth rig (Blue/Black Marble textures) | Every Part card; P2-010a, P2-034, P2-048; P7-024 (re-runs P1-002's night side and camera) | Code, by design. P7-024 is a deliberate callback |
| Pact two-half diagram | P2-024, P2-038a, P2-047, P6-017 | Changes each time (code) |
| Testing comp | P2-030 split around P2-030b (296.8-315.9 → 321.4-330.9 s) | Cut-and-return inside one shot; see N14 |
| Cube world | A03, B8-B9, P5-010 cubes return | Code callback |

Unused files (in `public` but not in any cut, so not a reuse risk): `p6/er2_*.mp4` (P6 now uses the 787 contrails), `p6/spread.mp4`, the P6 Footage `Rain/Delta/Mine/Spread` components, `sectionB/b06_corridor.jpg`, `cardout/CardOut.tsx` (a test comp that also loads a14_campus).

## 2. N14: the mind network (minds, nodes, webs, network graphs)

Counted where minds (Neural `drawMind`/`drawWith`), the ink web, NetSphere or node-and-link graphs are the main picture. "Keep" = proposed signature use.

| Part | Shot (file) | Time (s) | On screen | Narration (start) | Flag | Proposal (one line) |
|---|---|---|---|---|---|---|
| Open | Burst NetSphere circle (open/OpenBurst) | 28.4-33.1 (8 frames) | 0.3 | "…as well" (burst) | | **Keep** (signature, one circle of 23) |
| P1-A | A11 METR, ink web under the curve (sectionA/Charts ChartMetr) | 61.53-71.75 | 10.2 | L7 "A few years ago that meant tasks of a few minutes…" | | **Keep** (Geoff asked for it, 10 Dec) |
| P1-A | A13 share, web beneath the line (ChartShare) | 84.99-93.05 | 8.1 | L9 "Anthropic says its AI, Claude, now leads about a quarter…" | 3rd web in ~30 s | Drop the web. Use a research task log in which a quarter of the rows turn cool ("led by Claude") and the rest stay ember |
| P1-A | A15 weeks, minds' activity (ChartWeeks) | 99.99-111.31 | 11.3 | L11 "…ten times faster … forty times a person's working week" | A15 → A16 (3.7 s) → A17: ~42 s of minds | Show output, not a network: two clocks and two stacks of finished work, with the AI's stack shooting up (Geoff's A15 note) |
| P1-A | A17 feedback loop (FeedbackLoop) | 115.05-142.19 | 27.1 | L13 "Each generation then improves the next one…" | | **Keep**: Geoff called it "the atom of the idea of the whole thing" |
| P1-B | B1-B5 premise, living minds as the 2027 / 2028-29 marks (Premise) | 184.88-222.11 | 37.2 (small marks) | L19 "The premise of this film is an automated AI researcher in 2027…" | | Replace both minds with plain milestone glyphs (a notch and a bracket) and leave the run threads to carry L21 |
| P1-B | B6-B7 hall v3, minds in every hall (HallV3) | 248.40-266.04 | 17.6 | L23 "…a country of geniuses in a data center…" | B6 → B11: ~52 s of minds with only cubes between | **Keep** (approved hall v3) |
| P1-B | B8-B9, network across the carpet from "By then" (CubesB8) | ~292.3-299.93 | 7.6 | L25 "By then almost any task done at a desk can be done by a machine…" | Feeds the Crowd (N5) | Push into the glass and find a dense field of finished tasks (tiny pages and cells), not a node net, so the minds first appear in B10 |
| P1-B | B10-B11 crowd, people vs minds (Crowd) | 299.93-326.68 | 26.8 | L27 "Even those numbers understate the change…" | | **Keep** (approved people-vs-minds language) |
| P2A | P2-003 takeoff, MINDS opening beat (Takeoff) | 10.60-21.63 | 11.0 | L39 "During the takeoff, each new model is trained mostly by the one before it…" | P2-003 → P2-010a: ~78 s of one look | **Keep** (the defining picture of the takeoff) |
| P2A | P2-003 lineage, minds as generation markers on the axis | 21.63-51.99 | 30.4 | "…while people review a small sample…drift…misaligned" | | Keep the lineage. Draw the generations as plain cards, not minds |
| P2A | P2-003 MINDS closing beat | 51.99-57.75 | 5.8 | "…answer to the private company that built it, whose leaders nobody elected" | | Replace with an ownership chart: a cap table / board-seat diagram closing round the newest model |
| P2A | P2-007 tested (Tested) **N17-N19** | 57.75-71.49 | 13.7 | L41 "…behave well only while it's being tested … weaken the safety work on its own successor, or copy itself…" | Geoff: boring | Use a sealed machine under an inspection lamp, green while lit and amber in the dark. Then tendrils edit the successor's code (a red/green diff). Then a weights-exfiltration trace sneaks across a map to an unmarked rack abroad |
| P2A | P2-010a control, node net over the Earth (Fallbacks Control) **N21** | 78.11-88.29 | 10.2 | "Some of these paths end in catastrophe. In others, a system takes control…" | Geoff: too benign | A mini burst of vivid bad scenarios, then a real launch-control console with "LOCKED BY SYSTEM" (do not reuse P2B launch.jpg) |
| P2A | P2-019b swarm + sea, sensor grid linking up (SwarmSea) **N27** | 171.48-179.48 | 8.0 | "Drone swarms … networks of sensors that find every submarine" | Adjacent to P2-020 | Swarm: a C2 wargame board moving pawns (N26). Sea: the ocean turns transparent over real bathymetry and the hulls show |
| P2A | P2-020 crowd, one mind wired to every person (Diagrams2 Crowd) **N28** | 179.48-188.23 | 8.8 | "Persuasion and fake video can be tailored to each of us…" | | A wall of phone feeds: the same deepfake politician saying a different thing to each viewer |
| P2A | L46c rivals, ember link snaps to a mind (Rivals) **N29** | 197.63-203.96 | 6.3 | "…once a rival hands that choice to a superintelligence, no country can afford to keep it in human hands" | Runs into P2-021: ~17 s of minds across the P2A/P2B cut | A chess clock: one side's clock switches to machine speed, so the other side must hit its own switch |
| P2B | P2-021 template, minds-ink development line (Template) **N30** | 203.96-214.98 | 11.0 | "The encryption episode is a useful template…" | | A capability tree (branching botanical line drawing): branches grow on their own and one branch is pruned and clamped |
| P2B | P2-023 gate, generations of minds at a rule line (Gate) **N32** | 227.56-236.06 | 8.5 | "…rules that trigger pauses like this as a matter of course…" | Geoff: node motif overused | A railway block-signal system: a red signal holds the next release, the speed board drops for "broader slowdown" |
| P2B | P2-024 Pact intro, mind inside the frame (Pact) | 250.66-262.72 | 12.1 | "…a set of agreements this film calls the Pact…" | | Keep the two-half frame; fill the international half with the run-thread bundle under a clamp instead of a mind |
| P2B | P2-030 testing ×2, minds + test frame (Testing) | 300.81-315.91, 321.41-330.88 | 24.6 | "independent testing before any model is used to build its successor … about sixty days" | Rhymes P2-007; cut-and-return around the proof | An evaluation dashboard (eval-suite rows with pass/fail, a capability trace that jumps) and a 60-day wall calendar. Play it once, not split |
| P2B | P2-037 / P2-040 rulers, "living ink band" (Ruler) | 385.82-391.48, 411.28-420.18 | 14.6 (band only) | "Almost none of this exists yet…" / "…passing laws before 2030" | minor | A solid cool band; no web texture |
| P2B | P2-038a Pact domestic (Pact) | 391.48-395.33 | 3.9 | "The domestic half of the Pact…" | minor | Same frame without the mind (follows the P2-024 change) |
| P2B | P2-047 Pact complete (Pact) | 465.88-475.98 | 10.1 | "Suppose all of that gets built in time…" | | Keep as the Pact's payoff, with the P2-024 change |
| P3A | P3-015 virtual cell, the model drawn as a mind (Science Cell) | 136.13-147.73 | 11.6 | "…a predictive virtual cell…" | | The model as a code-drawn cell schematic (organelles and signalling pathways) that lights as the drug enters |
| P3A | P3-018 brain map, points with links forming (Science Brain) | 179.99-191.69 | 11.7 | "The brain gets a map of its own…" | | Keep the MNI point cloud but drop the links, so it reads as an atlas coloured by cell type, not a network |
| P3B | Team, minds around one person (Codes Team) | 271.31-284.61 | 13.3 | L77 "…a team of world-class specialists with unlimited time…" | Close to Sensors | A phone consultation screen with named specialist cards and the literature streaming beside it |
| P3B | Sensors, global sensor network map (Codes Sensors, second half) | 289.51-302.61 | ~7 of 13.1 | "A global network of sensors catches a new outbreak within a week…" | | Real wastewater-surveillance sites lighting on a map, one outbreak ring and a day counter, no links |
| P5 | P5-010 cubes return, mind inside the thinking cube (Code CubesReturn) | 77.94-84.64 | 6.7 | "The years between the two crossovers are hard on people…" | minor | Flat ink fill in the cube (no mind) |
| P6 | P6-017 Pact + mind (Code PactCooling) | 151.63-157.83 | 6.2 | "…the Pact, so no single country sets the planet's temperature…" | | A shared thermostat dial over the Earth that needs two keys to turn, no mind |
| P7 | P7-009a treaty, two rival minds over chips (Code Treaty) | 67.00-71.10 | 4.1 | "…treaties that let rivals check each other's chips" | P7-009a → 011: ~34 s of minds with one 4 s still between | Two chip trays with tamper seals and inspectors' ticks crossing (no minds; do not reuse P2B chip.jpg) |
| P7 | P7-010 lab, a mind outgrowing its frame (Code Lab139) | 75.45-85.45 | 10.0 | "If you work at a frontier lab…leave publicly and with colleagues" | | The N20 people figures in a lab building section: one report goes out, then thirteen walk out together |
| P7 | P7-011 common ground, people linked to a statement, then clusters (Code Common) | 85.45-104.95 | 19.5 | "…an AI could help a divided group find common ground…" | | Statements as text cards with the group's approval bars; pull out to a wall of thousands of cards |
| P7 | P7-027a burst reversed (NetSphere circle) | 214.95-217.91 (8 frames) | 0.3 | (burst) | | **Keep** (bookend) |

**Total screen time**, core network shots: P1 ≈ 146 s · P2A ≈ 64 s · P2B ≈ 70 s · P3 ≈ 44 s · P5 7 s · P6 6 s · P7 ≈ 34 s, so **≈ 371 s (6.2 min)**. Add the P2-003 lineage (30 s) and the ruler bands (15 s) and it comes to **≈ 416 s (6.9 min)**, about 15% of a 45-min film. Part Two alone carries ~134-180 s.

**Overuse / adjacency hot spots**
1. P2-003 → P2-007 → (P2-009 log) → P2-010a: ~78 s of one look at the start of Part Two (Geoff's N17, N21).
2. P2-019b → P2-020 → (L46a/b footage) → L46c → P2-021 → (4 × 3-4 s footage) → P2-023: six network shots in ~65 s across the P2A/P2B cut (N27-N30, N32).
3. P1 B6-B7 → B8-B9 → B10-B11: ~52 s (B8's net only bridges into the Crowd).
4. P1 A13 → A15 → A17: three webs in ~57 s with two 4 s clips between.
5. P7-009a → P7-010 → P7-011: ~34 s.
6. P2-030 testing is split around the proof beat (cut-and-return of the same picture).

**Signature uses to keep (≈ 2.6 min):** A11 METR living reach, A17 feedback loop, B6-B7 hall v3, B10-B11 people vs minds, P2-003 opening beat (generation spawns generation), the Pact payoff (P2-047), the burst NetSphere (opening and close). Replacing the rest cuts the motif by ~60% and removes every adjacent pair except B6-B7 → B10-B11 (which N5 wants joined anyway).

## Routing (11 Dec)
- Sections A/B agent: replace A16 hall dup, A14 wafer dup (keep A14 campus), network in A13/A15.
- Section C agent: replace C5 (141581 dup); keep C10 building site.
- P2A agents: replace P2-002 campus, P2-017 lab clip, P2-020 crowd, L46c rivals; P2-007/P2-010a already being replaced.
- P2B agent: P2-021 template (tree), P2-023 gate, P2-030 testing (one beat), P2-038b work clips, Pact motif (not network).
- STILL TO ASSIGN (after current agents finish): P3B team + sensors (network); P5-009 building site; P6-025 calcite dup; P7-005a units.jpg; P7-007 building site; P7-009a/010/011 network; P7-026 flame-cut rhyme (Geoff: no reuse at all).
- DONE 11 Dec (reuse agent): P5-009 = Pixabay 4150 high-rise under tower cranes (ground); P6-025 opens on supplied F02b hauler shot (22.6-27.4 s), Calcite plate now P6-023 only; P7-005a = Pixabay photo 2147446 process skid; P7-007 = Pixabay 42932 market (rooftop); P7-026 = Pixabay 172667 family table; P7-009a/010/011 rebuilt without minds (src/p7/Civic.tsx). Job 9c4_P7_v05 queued; P5/P6 renders left to their agents. P3B team/sensors moved to the P3B agent (untouched).
