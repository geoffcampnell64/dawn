# Art direction review: non-chart visuals (12 Dec 2026)

Reviewer: R4, art director. Material: film `renders/FILM/Dawn_20261212_0424_720p.mp4` (42:46), the 33 storyboard sheets in `review/storyboard_0424/`, about 60 single frames pulled at 800 px, `motion/src`, the look bible, decisions, shot guide (10), AI-tells research, and `script/parts`. This is read-only: no code was changed.

Charts are out of scope. Hybrid shots, such as a chart laid over a photo, are scored only on their picture. Placeholders are skipped apart from the 12 s static one (§6).

Section starts on the film clock: OPENING 0:00 · SECTION-A 0:43 · B 3:26 · C 6:10 · P2A 7:56 · P2B 11:38 · P3A 16:43 · P3B 20:12 · P4 24:46 · P5 29:18 · P6 34:28 · P7 38:44.

---

## 1. The family the film actually follows

The written rules (look bible v0, shot guide) and the cut have drifted apart. The film is consistent, but it is consistent with **its own** rules, which are listed below. All drift findings in this review are measured against these rules.

| # | Rule the film keeps | Where it is strongest |
|---|---|---|
| F1 | **True-black ground for code shots; photos and footage full-bleed.** The DOG11 Terra dust ground appears only on Part cards. | everywhere |
| F2 | **Type:** Archivo wide light for the title, top left, in sentence case. Under it, a small IBM Plex Mono source line. A `-- SIMULATION` tag sits top right. Labels on photos are set in Archivo over a soft bottom shade. | everywhere |
| F3 | **Ink logic:** ember/orange means people and human work. Mint/teal means machine work. Seven-ink neuron clusters mean AI minds. Cyan `#00D4FF` means drift. (This replaces the shot guide's "no colour means human or machine".) | cubes, Crowd, lineage, Gap Ruler |
| F4 | **People are red rounded pawns**, small, standing on a hairline floor. | 5:52, 8:20, 9:24, 11:20, 17:04, 39:56, 40:04, 40:20 |
| F5 | **Paper beat:** real document pages on a dark table, a slight 3D tilt, a yellow highlighter, and a slow push. | 0:20, 1:36–2:20, 3:04, 9:04, 9:56–10:43, 12:12, 14:00 |
| F6 | **Voxel cubes:** 1 cube = 1 trillion hours, orange for people and mint for machines, isometric on black. | 0:49–1:34, 5:12–5:42, 16:51, 30:06 |
| F7 | **Part cards:** a burning-limb Earth that rises Part by Part, with the Gap Ruler. | 0:40, 8:00, 16:44, 24:48, 29:20, 34:32, 38:44 |
| F8 | **The coin and the circle bursts** as bookends and Part closers. | 0:24, 0:28, 7:48, 16:36, 42:29–42:39 |
| F9 | **Hairline diagrams:** thin white or steel lines, flat fills, few marks, no glow. | Template 11:40, SolarLens 41:20, Route 27:20 |
| F10 | **Real evidence over illustration:** NASA plates, Commons, and real papers, each with a mono credit. | P5 space, P6, P7 science |
| F11 | **Approved sub-dialects:** (a) the P4 "daylight" paper style for maps and quantities (Review 5, G7/N44/N45, `p4/kit.tsx` DAY); (b) the "night map", a navy sea `#16283A` under pale land, hard-coded in 7 files (Pushback, Review6 Lowest, Outbreak, Plants, Map, Languages, Code Zones). | P4; P2B, P3B, P5, P7 maps |

**Superseded rules the cut no longer follows.** None of these needs reopening, but they should be marked superseded in `10_shot_guide.md` so later reviewers stop flagging them:
- The Terra surface for charts.
- "No colour means human or machine".
- "People seen at true scale, from behind".
- "One human-scale moment per Part held 14–18 s". Almost no person shot runs past 8 s.
- "Rhymes" A, B and C. A and B are not in the cut.

---

## 2. Inventory and scores

Score key (1–5): **a** family · **b** visual interest (colour, detail, depth, motion) · **c** faithful to the line and the facts · **d** marries the narration's timing and idea · **e** compensates where the script is weak. "–" means not applicable.

Type: **FOOT** real footage · **PHOTO** real still with 2.5D · **AI** generated still · **3D** Blender/three.js render · **CODE** code scene · **DIAG** diagram · **CARD** type card · **ABS** abstract · **PAPER** document beat · **MAP** map used as a scene.

**AI** in the tell column means a likely AI-made tell. Bold rows score 2 or less somewhere and get a fix in §3.

### Opening (`open/OpeningFull.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 0:00–0:11 | Wells over the dawn limb | type/WellsEarth | CARD+3D | 4 | 4 | 5 | 4 | 3 | Set in Inter Tight, not the Archive voice (Newsreader italic) that the I. J. Good material and `lib/fonts.ts` assign to real quotes |
| **0:11–0:13** | Open-plan office ("thinking work") | public/open/thinking_office.mp4 | FOOT | **2** | **2** | 3 | 4 | 3 | Flat fluorescent stock. The one shot in the opening that isn't composed or hard-lit |
| 0:13–0:17 | Port control room at dawn | open/P1-003_v02.mp4 | FOOT | 4 | 4 | 4 | 4 | 3 | Good: warm window light, small figure |
| 0:17–0:20 | Robotic flame-cutting | open/physical_flamecut.mp4 (SlowPush) | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 0:20–0:24 | 1,580-researcher survey page | open/PaperBeat | PAPER | 5 | 4 | 5 | 5 | 4 | |
| 0:24–0:28 | Coin flicked up | open/coin_cont.mp4 · coin/Coin | 3D | 5 | 5 | 5 | 5 | 5 | Hero asset |
| 0:28–0:31 | Flash-forward burst | open/OpenBurst Burst | ABS | 5 | 5 | 4 | 4 | 4 | |
| 0:31–0:40 | Title on the limb | OpenBurst TitleMove | CARD | 5 | 5 | 5 | 5 | – | |
| 0:40–0:43 | Part One card | type/HeatFrames | CARD | 5 | 5 | 5 | 5 | 4 | |

### Part One, Section A (`sectionA/SectionA.tsx`, timeline.json)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 0:43–0:49 | Teacher, line, welder | sectionA/a01v2_teacher, a01v2_line, a02_welder | FOOT | 3 | 3 | 4 | 4 | 3 | The teacher shot is flat classroom light. The welder is strong |
| 0:49–1:34 | Cube zone 1800→2026, thinking/physical split | sectionA/CubeZone (voxelWorld) | 3D | 5 | 4 | 5 | 5 | 5 | Sets the unit cleanly |
| 1:34–2:20 | METR, AECI, R&D Risk Update pages | sectionA/PaperPages (PaperA10, PaperA12) | PAPER | 5 | 4 | 5 | 5 | 5 | |
| **2:28–2:32** | Data campus aerial | sectionA/a14_campus.mp4 | AI | 3 | 4 | 3 | 3 | **2** | **AI:** identical repeated halls, a too-clean golden haze. The same design and light as P4's `gas_campus.jpg` (audit S2), and its gas stacks pre-empt Part Four |
| 2:32–2:34 | NASA Discover supercomputer | sectionA/Chips A14Chips | PHOTO | 4 | 3 | 4 | 4 | 3 | Only 2.1 s |
| 2:34–2:44 | One researcher, one week (dials) | sectionA/Charts ChartWeeks | DIAG | 3 | 3 | 5 | 4 | 4 | The ember-vs-cyan dial is the F3 code. Small text |
| **2:44–2:47** | Copies filling a chip grid | sectionA/Chips A16Copies | ABS | 4 | **2** | 3 | 3 | 3 | A few coloured squares in a dark grid. "As many copies as your chips can run" doesn't land |
| 2:48–3:22 | Feedback loop, generations, the ×1 million ceiling | sectionA/FeedbackLoop | ABS/DIAG | 5 | 5 | 5 | 5 | 5 | One of the best shots in the film |
| 3:04–3:12 | I. J. Good's paper, "intelligence explosion" highlighted | sectionA/GoodCard | PAPER | 5 | 4 | 5 | 5 | 5 | |
| **3:24–3:27** | Cooling towers, midday | sectionA clip (A20) | FOOT | **2** | 3 | 4 | 4 | 3 | Flat blue noon sky. Every other infrastructure plate is dusk or dawn |

### Part One, Section B (`sectionB/SectionB.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| **3:28–4:18** | "This film is a scenario", definitions, AI 2027 and survey bands | sectionB/Premise | CARD/DIAG | 4 | **2** | 4 | 4 | 4 | Opens on a centred title on black (tell #4). About 50 s of small grey text on black with little motion or colour |
| 4:48–4:55 | Data hall photo (Amodei line) | sectionB/Hall | PHOTO | 4 | 4 | 4 | 4 | 3 | |
| 4:56–5:10 | Network-filled halls, "the next model", the internet hex | sectionB/Hall | ABS/3D | 5 | 5 | 4 | 4 | 4 | Dense and good |
| 5:12–5:42 | Cubes 2028→2040, mint slab | sectionA/CubesB8 | 3D | 5 | 4 | 5 | 5 | 5 | |
| 5:44–6:10 | Network, then 24 copies vs 24 people | sectionB/Crowd | ABS/DIAG | 4 | 4 | 4 | 4 | 5 | Carries "an hour of hours" well |

### Part One, Section C (`sectionC/SectionC.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 6:12–6:19 | Steel hall; yellow arms assembling | sectionC/c01_hall, c01_build | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 6:19–6:23 | Exploded actuator, labelled | sectionC/Actuator | 3D/DIAG | 5 | 5 | 5 | 5 | 5 | Look B done right |
| 6:23–6:27 | Power plant silhouette at sunset | sectionC/c03_power | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 6:27–6:31 | Endless arm line + inset real clip | sectionC/ArmLine | 3D | 4 | 4 | 5 | 4 | 4 | |
| 6:31–6:39 | 60,000-seat voxel stadium | ArmLine HumanoidsH2 | 3D | 5 | 4 | 5 | 5 | 5 | |
| 6:39–6:47 | Unitree humanoids on a parts line | sectionC/c05_unitree | FOOT | 4 | 5 | 5 | 5 | 4 | |
| 6:47–6:51 | Container port aerial | sectionC/c06_port | FOOT | 4 | 4 | 3 | 4 | 3 | |
| 6:51–6:59 | What a humanoid costs (joints) | sectionC/CostShare | DIAG | 4 | 3 | 5 | 5 | 4 | |
| **6:59–7:03** | Robots building robots | sectionC/Fleet (stage a) | ABS | 3 | **2** | **2** | 4 | **2** | A field of multi-ink squares. Nothing reads as a robot or a factory, and the ink set means "AI minds" everywhere else (F3) |
| **7:20–7:27** | "In the gap: one year, 2035" | sectionC/Fleet | DIAG | 4 | **2** | 3 | 4 | **2** | The film's organising idea is shown as one small box beside a flat line, on an otherwise empty frame |
| **7:27–7:31** | Drone over a house foundation pour | sectionC/c10_site | FOOT | 3 | 3 | **2** | 3 | **2** | "Design far more than we can build" over one suburban foundation. The planned rhyme A (an empty deepwater port at dusk, P1-039) is missing |
| 7:47–7:56 | Coin | sectionC/c12_coin | 3D | 5 | 5 | 5 | 5 | 5 | |

### Part Two A (`p2a/shots.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 7:56–8:03 | Part Two card | p2a/Card | CARD | 5 | 5 | 5 | 5 | 4 | |
| **8:03–8:08** | "2027" stretch | p2a/Stretch | ABS | 4 | **1** | 3 | 3 | **2** | About 5 s of near-black with a tiny ruler, under "the most dangerous stretch comes first" |
| 8:08–8:55 | Takeoff, lineage, drift, "whose intentions" | p2a/Takeoff | ABS/DIAG | 5 | 5 | 5 | 5 | 5 | The best compensation for a hard abstract idea. The 2,935-paper pile is excellent |
| 8:55–9:03 | Test light: network with an eye and tentacles | p2a/Unseen (Creature) | ABS | 3 | 4 | 4 | 4 | 4 | A monster cliché (eye plus tentacles). It breaks "the machine has one body" |
| 9:03–9:15 | Leaked answer: p.34 page, 59% vs 17% | p2a/Dec26 Leaked | PAPER/DIAG | 5 | 4 | 5 | 5 | 5 | |
| 9:15–9:22 | Successor plan, slip-out | p2a/Unseen | ABS/DIAG | 4 | 4 | 4 | 4 | 4 | |
| 9:22–9:27 | Approvals desk | p2a/Approvals | DIAG | 4 | 4 | 5 | 5 | 4 | |
| 9:27–9:31 | "Read very little" page + agent stream | p2a/Dec26 ReadLittle | PAPER | 5 | 4 | 5 | 5 | 5 | |
| 9:31–9:43 | Mini burst of bad paths, glass over the Earth | p2a/Catastrophe | ABS/3D | 4 | 4 | 4 | 4 | 4 | The glass dome is a good, plain metaphor |
| **9:43–9:47** | City park, people on grass | public/p2a/park.mp4 · Park | FOOT | **2** | **2** | 3 | 3 | **2** | Overcast, flat, generic. "No longer decide anything that matters" needs the empty chamber (rhyme B), which is also what makes the 42:27 chamber pay off |
| 9:55–10:11 | Lattice paper + toy lattice | p2a/Papers PaperLattice | PAPER/DIAG | 5 | 4 | 5 | 5 | 5 | |
| 10:11–10:14 | Browser TLS panel | p2a/Diagrams Tls | CODE | 4 | 3 | 5 | 5 | 4 | Specific and real |
| 10:14–10:17 | Transmission lines | public/p2a/grid.mp4 | FOOT | 4 | 3 | 4 | 4 | 3 | |
| 10:17–10:43 | NSA/CISA/joint statements | p2a/Papers PaperStatements | PAPER | 5 | 4 | 5 | 5 | 4 | 26 s of pages: the longest paper run |
| 10:43–10:50 | One design engine, two targets | p2a/DesignEngine | DIAG | 4 | 3 | 4 | 5 | 4 | |
| 10:50–11:00 | L- vs D-alanine mirror | p2a/Diagrams2 Mirror | DIAG | 4 | 4 | 5 | 5 | 5 | |
| 11:00–11:04 | C code with an unchecked length | p2a/Diagrams2 Holes | CODE | 4 | 3 | 5 | 5 | 5 | |
| 11:04–11:07 | Dual-use list | p2a/DualUse | CARD | 4 | 3 | 4 | 4 | 3 | |
| **11:07–11:11** | C2 battlefield screen | p2a/DualUseMaps C2Battle | CODE/MAP | **2** | 4 | 4 | 4 | 4 | Navy HUD with red glyphs: the "navy-black dashboard" the shot guide bans |
| **11:11–11:16** | GIUK sensor chart | p2a/DualUseMaps SeaGiuk | CODE/MAP | **2** | 4 | 4 | 4 | 4 | Glowing cyan lines on navy, with bloom on the arrays |
| **11:16–11:24** | One synthetic presenter, eight tailored videos | p2a/DualUseHumans FeedsTailored | CODE | **1** | 3 | 4 | 4 | 4 | Toy 3D avatar heads (from faceMesh.json) in a 4×2 card grid with social UI. It reads as a different film, and the 3×N card grid is tell #4 |
| 11:24–11:32 | Perdix release; uncrewed aircraft | p2a/Fallbacks Autonomy, Uncrewed | FOOT | 4 | 4 | 5 | 4 | 4 | |
| **11:32–11:38** | Command console hand-off | p2a/DualUseHumans Handover | CODE | **2** | 3 | 4 | 4 | 4 | Navy dashboard with 14–17 px text. The idea (the decision window collapses) is strong |

### Part Two B (`p2b/shots.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 11:38–11:51 | Template tree: pause one branch | p2b/Template | DIAG | 5 | 4 | 5 | 5 | 5 | |
| **11:51–12:03** | White House, Commerce, plant, Pentagon | p2b/Footage WhiteHouse, Commerce, Plant, Pentagon | PHOTO | 3 | 3 | 4 | 4 | **2** | Literal keyword montage at 2–4 s each (tell #17). The plan's hairline "government node → lab node" (P2-022) was dropped |
| 12:03–12:12 | Rules, danger line, pace dial | p2b/Gate | DIAG | 4 | 3 | 5 | 5 | 4 | |
| 12:12–12:23 | Delay pages + calendar | p2b/Dec26 Delay | PAPER | 5 | 4 | 5 | 5 | 5 | |
| 12:40–12:52 | The Pact card, two halves | p2b/Pact (intro) | CARD | 4 | 3 | 5 | 5 | 5 | A strong recurring device |
| 12:52–13:04 | The chip and its passport | p2b/Chip | AI/3D + CODE | 4 | 4 | 5 | 5 | 4 | |
| 13:04–13:16 | Hard to hide: clusters map | p2b/Map Clusters | MAP | 3 | 3 | 4 | 4 | 4 | Night-map dialect |
| **13:16–13:20** | Watching what leaves | p2b/Map Egress | ABS | 3 | **2** | 3 | 4 | 3 | A grid of saturated random squares. Nothing tells you it is a data centre |
| 13:20–13:28 | Sensors both sides build | p2b/Sensor | DIAG | 4 | 3 | 4 | 5 | 4 | |
| **13:28–13:44** | Independent testing panels | p2b/Testing | DIAG | 3 | **2** | 4 | 4 | 4 | UI boxes with small text; nothing moves but the type |
| **13:44–13:48** | Proof without disclosure | p2b/Proof | DIAG | 3 | **2** | 3 | 4 | 3 | One locked box. The zero-knowledge idea doesn't come across |
| 13:48–14:00 | 60-day calendar | p2b/Testing SixtyDays | DIAG | 4 | 3 | 5 | 5 | 4 | |
| 14:00–14:04 | METR access page | p2b/Dec26 Metr | PAPER | 5 | 4 | 5 | 5 | 4 | |
| 14:04–14:22 | Longer list: Frontier, Capitol, DNA, water, launch | p2b/Footage Weights, Whistle, Dna, Water, Launch | PHOTO/FOOT | 3 | 4 | 3 | 4 | 3 | Frontier, a public DOE science machine, stands in for "securing model weights", which is off-fact. A literal montage |
| 14:22–14:58 | Pact map: US–China access loop, climate share | p2b/PactMap | MAP | 4 | 4 | 5 | 4 | 5 | |
| 15:04–15:08 | Pact, domestic half | p2b/Pact | CARD | 4 | 3 | 5 | 5 | 5 | |
| 15:08–15:23 | Road crew, rollers; refinery, oil field | p2b/Footage Work, Pumpjack | FOOT | 4 | 4 | 4 | 4 | 4 | |
| **15:31–15:59** | National AI dividend flow | p2b/Dividend | DIAG | 3 | **2** | 4 | 3 | 4 | The first ~6 s are near-black (dots arrive late and small). It sits under "a national AI dividend fund" |
| **15:59–16:04** | Preschool teacher with children | p2b/Footage Trail | FOOT | **1** | 3 | 4 | 4 | 3 | Commercial stock: bright, frontal, smiling. A different film's look |
| 16:04–16:08 | Juneau | p2b/Footage Juneau | FOOT | 4 | 4 | 5 | 5 | 3 | |
| 16:19–16:27 | Pact complete: US and China seals | p2b/Pact | CARD | 5 | 4 | 5 | 5 | 5 | |
| 16:27–16:43 | Dawn globe, coin edge | p2b/Globe DawnGlobe, Footage Coin | 3D | 5 | 5 | 5 | 5 | 4 | |

### Part Three A (`p3a/P3A.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 16:43–16:50 | Part Three card | p3a/PartCard | CARD | 5 | 5 | 5 | 5 | 4 | |
| 16:51–16:59 | 2030: people cube vs machine slab | p3a/Intro ThinkingWork | 3D | 5 | 4 | 5 | 5 | 5 | |
| 16:59–17:03 | La Palma observatory, golden light | p3a/Intro Observatory | PHOTO | 5 | 5 | 4 | 4 | 3 | Beautiful, but on screen too briefly |
| 17:03–17:39 | Riemann timeline; 17,000,000 lines of Lean | p3a/River | DIAG | 4 | 4 | 5 | 5 | 5 | A green code column with a mirror-floor reflection reads as "falling code" (tell #5). The rest is excellent |
| 18:10–18:19 | Lab robot pipetting | p3a/Science Lab | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 18:19–18:27 | Property curve → structure | p3a/Science Design | DIAG | 3 | 3 | 4 | 5 | 4 | |
| 18:27–18:35 | Early targets: cell, magnet, membrane, alloy | p3a/Science Specimens | AI | 4 | 4 | 4 | 5 | 4 | **AI:** a clean generated still. Acceptable; no text in the image |
| 18:35–18:51 | Dilution refrigerator | p3a/Science Quantum | PHOTO | 4 | 5 | 5 | 4 | 3 | |
| 18:51–19:03 | Catalyst surface, platinum → AI design | p3a/Science Catalyst | 3D | 4 | 3 | 4 | 4 | 4 | |
| 19:03–19:15 | Living cells + virtual cell | p3a/Science Cell | FOOT+3D | 4 | 4 | 4 | 4 | 4 | |
| 19:51–20:03 | Brain atlas sections | p3a/Science Brain | DIAG/3D | 3 | 4 | 5 | 4 | 4 | The atlas's purple/yellow/green is off-palette, though it is the real data's colour |
| 20:03–20:11 | Speech BCI; walking with a BCI | p3a/Science (Brain tail) | PHOTO | 4 | 4 | 5 | 5 | 4 | |

### Part Three B (`p3b/P3B.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 20:12–20:24 | Malaria SEM | p3b Still25 rbc_sem.jpg | PHOTO | 4 | 4 | 5 | 5 | 4 | |
| 20:24–20:34 | Larvae; machine-vision sorting | p3b/Sorting | FOOT+CODE | 4 | 4 | 5 | 5 | 4 | |
| **20:34–20:56** | Pushback map, front by front | p3b/Pushback | MAP | **2** | 3 | 5 | 5 | 4 | Night-map navy plus a saturated orange/cyan choropleth |
| 20:43–20:51 | Gene drive | p3b/GeneDrive | DIAG | 4 | 3 | 4 | 4 | 4 | |
| 20:56–20:58 | School children | p3b/school.mp4 | FOOT | 3 | 3 | 4 | 4 | 3 | 2 s |
| 20:58–21:06 | TB SEM + pill calendar; flu | p3b/TbFlu Tb, Flu | PHOTO+DIAG | 4 | 4 | 5 | 5 | 4 | |
| 21:10–21:22 | Busy clinic | p3b/clinic.mp4 | FOOT | 4 | 4 | 5 | 5 | 4 | |
| **21:22–21:34** | Telehealth phone, literature | p3b/Telehealth | CODE | **2** | 3 | 4 | 4 | 4 | A bright white app UI on a light-grey ground. Uses `linear-gradient(135deg…)` (tell #1) |
| 21:34–21:42 | 3 a.m.: phone, thermometer | p3b/Night | AI+CODE | 4 | 4 | 5 | 5 | 4 | **AI** plate, with the UI set in code as the protocol requires. The best "person moment" in Part Three |
| 21:42–21:50 | Wearable sensor | p3b/Wearables | CODE | 3 | 3 | 4 | 4 | 4 | |
| 21:50–22:00 | Outbreak map | p3b/Outbreak | MAP | 3 | 3 | 4 | 4 | 4 | |
| 22:00–22:03 | Rooftop air handlers | p3b Still25 air.jpg | PHOTO | 3 | 3 | 3 | 4 | 3 | |
| **22:03–22:10** | Gynaecology consultation | p3b/women.mp4 | FOOT | **1** | **2** | **2** | 4 | **2** | Glossy stock with a pregnant model, under "women were under-studied" before endometriosis, a condition tied to infertility. Wrong tone and wrong subject |
| 22:10–22:31 | Ultrasound; diagnosis calendar | p3b/Review6 EndoScan, EndoCalendar | PHOTO/DIAG | 4 | 4 | 5 | 5 | 5 | |
| 22:31–22:43 | Cervical: dots, HPV vaccination photo, cytology | p3b/Review6 Cervical | DIAG+PHOTO | 3 | 3 | 5 | 4 | 4 | |
| 22:43–23:07 | Angiogram, stroke CT, blood-pressure grid | p3b/Review6 HeartStroke, Meds | PHOTO/DIAG | 4 | 4 | 5 | 5 | 4 | |
| 23:07–23:39 | Firsts strip (micrographs on a dated line) | p3b/Firsts | PHOTO strip | 4 | 4 | 4 | 4 | 4 | |
| **23:59–24:07** | Where life expectancy is lowest | p3b/Review6 Lowest | MAP | **2** | 3 | 5 | 5 | 4 | Night-map navy |
| 24:07–24:19 | Elderly couple in an autumn park | p3b/elderly.mp4 | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 24:27–24:35 | Retina; rejuvenated body | p3b/Review6 Body, Retina | PHOTO+DIAG | 4 | 4 | 4 | 4 | 4 | |

### Part Four (`p4/shots.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 24:46–24:51 | Part Four card | p4/PartCard | CARD | 5 | 5 | 5 | 5 | 4 | |
| 24:51–24:55 | Lines and plants at sunset | public/p4/lines_plants.mp4 | FOOT | 5 | 4 | 4 | 4 | 3 | |
| 25:00–25:15 | Data centres map; a terawatt (China) | p4/Power | MAP | 3 | 3 | 4 | 4 | 4 | Daylight dialect (F11a) |
| 25:27–25:35 | Gas turbines beside a data centre | p4/Exhaust GasCampus | AI | 3 | 4 | 4 | 5 | 3 | **AI:** the same generated campus look as 2:28 |
| 25:55–26:03 | Solar panel against the sky | public/p4/r6_solar.mp4 | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 26:31–26:35 | Solar field aerial | public/p4/solar_field.mp4 | FOOT | 4 | 4 | 5 | 4 | 3 | |
| 26:35–26:43 | Balancing the grid, Europe | p4/Grid Forecast | MAP | 3 | 4 | 4 | 4 | 4 | |
| 26:43–26:51 | Battery yard at dusk | p4 Still25 bess.jpg | PHOTO/AI? | 4 | 4 | 3 | 4 | 3 | Generic containers labelled "sodium-ion". Check the provenance |
| 26:55–26:59 | Volvo tipper truck | p4 Push r5_truck.jpg | PHOTO | 3 | 4 | 3 | 4 | 3 | A branded construction tipper, not a long-haul tractor |
| 26:59–27:11 | Sunlight, and where people live | p4/SunPeople | MAP | 3 | 4 | 5 | 5 | 4 | |
| 27:11–27:19 | 80 million km of lines: Earth → Sun | p4/Charts Grid80 | DIAG | 3 | 4 | 5 | 5 | 5 | Navy gradient and a glowing Sun |
| 27:19–27:35 | A new power line: SunZia, day 7 | p4/Grid Route | MAP | 4 | 5 | 5 | 5 | 5 | A model shot for "AI goes after the slow parts" |
| 27:47–27:51 | Continental supergrids | p4/Grid Supergrid | MAP | 3 | 3 | 4 | 4 | 4 | |
| 27:51–27:59 | Wafer, 1× → 4,500× | p4/Chip Times | PHOTO+TYPE | 4 | 4 | 5 | 5 | 4 | |
| 27:59–28:23 | Chips designed, stacked, fibre between, optical | p4/Chip Chip | DIAG | 3 | 3 | 5 | 5 | 4 | Flat CAD blocks in mixed palettes (lime, a green board, a glowing yellow ribbon) |
| 28:27–28:39 | Reversible computer: heat as glow | p4/Compute Reversible | ABS | 4 | 4 | 4 | 4 | 4 | The glow means heat, so it is justified |
| 28:39–28:47 | NIF; seawater; lithium | p4 Clip F13_NIF, sea.mp4, r6_lithium.jpg | FOOT/PHOTO | 4 | 3 | 4 | 5 | 3 | |
| **28:47–28:51** | Tokamak interior, plasma ~150 M °C | p4/Fusion Hot | 3D | **2** | 4 | 4 | 4 | 4 | A neon magenta/cyan plasma ring and a pink gauge read as synthwave |
| 28:51–29:03 | AI steers plasma (TCV) | p4/Fusion Steer | DIAG | 3 | 4 | 5 | 5 | 5 | |
| 29:11–29:19 | ITER pit | p4 Clip F11_ITER_PIT | FOOT | 5 | 5 | 5 | 5 | 4 | |

### Part Five (`p5/shots.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 29:18–29:23 | Part Five card | p5/Code PartCard | CARD | 5 | 5 | 5 | 5 | 4 | |
| 29:23–29:35 | Tower going up, crew | p5/Review5 HighRise | FOOT | 4 | 4 | 5 | 5 | 4 | |
| **29:35–29:39** | "A better factory, designed" | p5/Code Afternoon | ABS | **2** | **2** | **2** | 4 | 3 | Neon outline rectangles and an acid-lime bar. Nothing reads as a factory |
| 29:43–29:47 | Jebel Ali from the ISS | p5/Review5 Zone | PHOTO | 5 | 4 | 5 | 5 | 4 | |
| 29:55–30:06 | Machine cell; technician | p5/Review5 Hall, Install; Footage Technicians | FOOT | 4 | 4 | 4 | 5 | 3 | |
| 30:06–30:19 | Capacity: voxel halls on the plot of people's work | p5/Review5 Capacity | 3D | 4 | 4 | 5 | 5 | 5 | |
| **30:19–30:27** | Humanoid robots built | p5/Review5 Lines | DIAG | 3 | **2** | 4 | 4 | 3 | One cyan stick figure, then a wall of blue bricks |
| 30:27–30:35 | Crane over a new tower | p5/Footage Site | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 30:35–30:44 | Crossing + Gap Ruler overlay | p5/Review5 Commuters | FOOT+CODE | 4 | 4 | 5 | 5 | 5 | A good fix for a soft passage |
| 30:44–31:06 | Office at night, courier, carer | p5/Footage Office, Courier; Review5 Care | FOOT | 3 | 3 | 4 | 4 | 3 | Stock-ish but in tone |
| 31:06–31:19 | Steelworks; furnace | p5/Footage SteelMill, Furnace | FOOT | 5 | 5 | 5 | 5 | 4 | |
| 31:19–31:31 | Molten oxide electrolysis cell | p5/Code Moe | DIAG | 4 | 3 | 5 | 5 | 4 | |
| 31:31–31:34 | Cement works | p5/Footage Cement | FOOT | 4 | 4 | 4 | 4 | 3 | |
| **31:35–31:50** | Steel and cement plants map | p5/Plants | MAP | **2** | 3 | 5 | 5 | 4 | Night-map navy |
| **31:50–32:03** | **PLACEHOLDER, static grey, 12 s:** modular chemical plant | p5/Code Mirror (P5-018) | – | – | **1** | – | – | **1** | **The 12 s static one.** It sits under the film's second dual-use warning ("a nerve agent as easily as a fertiliser") |
| 32:03–32:08 | Woman at a water pipe | p5/Footage Water | FOOT | 4 | 4 | 5 | 5 | 4 | |
| 32:22–32:39 | Almería from the ISS; Landsat | p5/Footage AlmeriaIss, Almeria | PHOTO | 5 | 5 | 5 | 5 | 5 | |
| 32:39–32:53 | Rail; shipyard; e-waste | p5/Footage Rail, Shipyard; Review5 EWaste | FOOT | 4 | 3 | 3 | 4 | 3 | The shipyard is old and manual, against the line's "robotic … small nuclear reactors" |
| 32:59–33:20 | Lab, tanks, petri dish | p5/Footage Lab, Tanks, Petri | FOOT | 3 | 3 | 4 | 4 | 3 | Generic blue-glove stock |
| 33:27–33:35 | Drip irrigation | p5/Footage Drip | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 33:35–33:54 | Artemis launch, Orion and the Moon, south pole | p5/Footage Launch, Orion; Code SouthPole | FOOT/PHOTO | 5 | 5 | 5 | 5 | 4 | |
| **33:54–34:03** | Lifting a tonne: gravity wells | p5/Charts Wells | DIAG | 4 | **2** | 4 | 4 | 4 | One thin white curve on black |
| 34:03–34:07 | RASSOR in a test bay | p5/Footage Rassor | FOOT | 4 | 3 | 4 | 4 | 3 | |
| 34:19–34:28 | Debris tug + laser; beamed-power demo | p5/Debris; Code Orbit | DIAG/PHOTO | 4 | 4 | 4 | 4 | 4 | |

### Part Six (`p6/shots.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 34:28–34:40 | Part Six card; measured planet | p6/Card | CARD/3D | 5 | 5 | 5 | 5 | 4 | |
| 35:21–35:36 | Wet-bulb heat map | p6/Heat | MAP | 3 | 4 | 5 | 5 | 5 | |
| 35:36–35:43 | Man working in the heat | p6/Footage Street | FOOT | 4 | 4 | 5 | 5 | 4 | |
| 35:43–35:51 | Gulf Stream (NASA) | p6/Footage Ocean | FOOT | 4 | 5 | 5 | 5 | 4 | |
| 35:51–36:03 | Neighbourhood heat forecast, Delhi | p6/Footage City | MAP | 3 | 4 | 4 | 4 | 4 | |
| 36:03–36:11 | Alkalinity cross-section | p6/Oae | DIAG | 3 | 3 | 5 | 5 | 4 | Flat-vector slate/teal "explainer" look |
| 36:16–36:24 | Forestry crew | p6/Footage Forest | FOOT | 4 | 4 | 4 | 4 | 3 | |
| 36:24–36:35 | 787 contrails; limb | p6/Footage Contrails, Limb | FOOT/PHOTO | 4 | 4 | 4 | 4 | 4 | |
| 36:35–36:51 | Pinatubo; SAGE haze | p6/Footage Pinatubo; Haze | PHOTO/MAP | 4 | 4 | 5 | 5 | 4 | |
| 37:16–37:23 | Pact: planetary cooling, run jointly | p6/Code PactCooling | CARD | 5 | 4 | 5 | 5 | 5 | |
| **37:30–37:34** | Walls of fans (DAC) | p6/Footage Dac | 3D | **2** | **2** | 4 | 3 | 3 | Untextured grey CG corridor that looks like a game greybox. The real Hellisheiði plant is photographable |
| 37:34–38:07 | Basalt falls, rain on stone, rock, delta, boulder, field | p6/Footage Basalt; Weathering IntoStone, DeltaIons, Boulder, SpreadField | FOOT/PHOTO | 5 | 4 | 4 | 4 | 4 | A lovely physical sequence |
| 38:24–38:32 | Hauler; a year of rock on the globe | p6/Weathering Crush, PullOut | FOOT/3D | 4 | 4 | 5 | 5 | 5 | |

### Ending (`p7/shots.tsx`)
| Time | Shot | File · component | Type | a | b | c | d | e | Tell / note |
|---|---|---|---|---|---|---|---|---|---|
| 38:44–38:51 | Ending card | p7/Card | CARD | 5 | 5 | 5 | 5 | 4 | |
| 38:59–39:10 | Gas plant; process skid | p7/Footage Gas, Units | PHOTO | 4 | 4 | 4 | 4 | 3 | |
| **39:10–39:18** | A few megacorporations | p7/Code Zones | MAP | **1** | 3 | 4 | 4 | 4 | Continents flood-filled in `#7A4DFF` violet, `#19E3A1` mint and `#FF3D7F` pink on navy: the loudest frame in the film, and the AI-default neon trio |
| **39:18–39:27** | A record of what everyone says | p7/Watch RecordMap | ABS | **2** | 4 | 4 | 4 | 4 | A navy HUD city grid |
| 39:27–39:31 | Control room, monitors | p7/Watch Control | FOOT+CODE | 3 | 4 | 4 | 4 | 3 | "Hackers in a dark room" cliché, though the monitors are set in code |
| 39:31–39:35 | Crowded market | p7/Footage Market | FOOT | 4 | 5 | 5 | 5 | 4 | |
| 39:43–40:03 | Representative card, treaty, lineman, letter | p7/Act, Civic Treaty, Footage Grid, Code Question | CARD/DIAG | 4 | 3 | 5 | 5 | 5 | |
| 40:03–40:31 | Frontier lab: leave together; common ground | p7/Civic Lab139, Common | DIAG | 4 | 4 | 5 | 5 | 5 | |
| 40:31–40:39 | Courtyard school, Pakistan | p7/Footage School | FOOT | 4 | 5 | 5 | 5 | 4 | |
| 40:39–40:47 | 7,000 languages as lights | p7/Languages | MAP | 4 | 4 | 5 | 5 | 4 | |
| **40:47–40:51** | New Guinea, light map | p7/Languages | MAP | **2** | 3 | 5 | 5 | 4 | A light grey-blue map with saturated pins: a third map dialect |
| 40:51–41:03 | Sperm whale eye; mother and calf; coda marks | p7/Footage Whale | FOOT/PHOTO | 4 | 5 | 5 | 5 | 5 | |
| 41:03–41:15 | LCRT concept; Dextre | p7/Footage Lcrt, Dextre | ILLUS/PHOTO | 4 | 4 | 5 | 5 | 4 | |
| **41:15–41:19** | WASP-39b spectrum (NASA graphic) | p7/Footage Wasp | ILLUS | **2** | 3 | 5 | 4 | 4 | A foreign graphic with its own fonts, white frame and "Evening/Morning" type |
| 41:19–41:51 | Sun as a lens; ring → exoplanet; probes | p7/Space SolarLens, RingExo, Probes | DIAG | 5 | 4 | 5 | 5 | 5 | |
| 42:07–42:15 | Dawn sweeps the night side (rhyme D) | p7/Close Dawn | 3D | 5 | 5 | 5 | 5 | 5 | |
| 42:15–42:23 | Newborn asleep | p7/Footage Baby | FOOT | 3 | 4 | 3 | 4 | 3 | A studio-white blanket, under "the poorest parts of the world" |
| **42:23–42:27** | Three generations at a garden table | p7/Footage Meal | FOOT | **1** | 3 | 3 | 3 | **2** | Saturated commercial stock: everyone smiling, frontal, flat noon. The film's warmest idea gets its least-crafted picture |
| 42:27–42:29 | Parliament voting, from behind | p7/Footage Chamber | FOOT | 4 | 4 | 5 | 5 | 4 | Good, but it rhymes with nothing (see 9:43) |
| 42:29–42:39 | Burst reversed; coin over the limb | p7/Close BurstRev, CoinClose | ABS/3D | 5 | 5 | 5 | 5 | 5 | The last fully lit face is the skull face. It reads as intended under "None of it is guaranteed"; keep it unless Geoff wants the hand face last |
| 42:39–42:46 | Title on the limb | p7/Close | CARD | 5 | 5 | 5 | 5 | – | The Haldane card is missing in this render (planned for v3) |

**Totals.** 191 inventory rows were scored; some rows group 2–6 shots, so this covers more than 220 visuals. 36 rows score 2 or less on at least one criterion, and 7 of them score a 1. Most low scores are on family (a) and visual interest (b); faithfulness (c) is the film's strongest column.

---

## 3. Fixes for every shot scoring 2 or less

All fixes stay inside F1–F11. "Reuse" names an existing component.

| Time | Component | Fix |
|---|---|---|
| 0:11 | open/OpeningFull (thinking_office.mp4) | Grade it down (−1 stop, crush the fluorescents, warm the windows) so it sits between the Wells card and the dawn port. Better: use a dusk or night office from high and wide with figures small, so it matches the port control room cut beside it. |
| 2:28 | sectionA timeline.json A14 (a14_campus.mp4) | Drop the generated campus. Hold `A14Chips` (the real NASA Discover photo) for the full 6.9 s with a motivated pan along the racks. This removes the AI tell and the duplicate of P4's gas campus. |
| 2:44 | sectionA/Chips A16Copies | Fill the grid faster and fully: each chip square lights with its own seven-ink cluster (Neural INKS, one seed each). End with the whole frame lit, so "as many copies as your chips can run" lands as a flood, not a sprinkle. |
| 3:24 | sectionA A20 clip (cooling towers) | Swap in a dusk or dawn cooling-tower plate, or regrade to the "pre-dawn blue" hour the shot guide gives Part One. |
| 3:28–4:18 | sectionB/Premise | Open with the title set top left (F2), not centred. Give the 50 s one moving element: let the AI 2027 and survey bands draw as heat ramps (`lib/thermal.ts`) along the year axis. Raise the definition text from ~22 px to 28 px. |
| 6:59 | sectionC/Fleet stage a | Replace the ink squares (which mean "AI minds") with the voxel language. Make each square a small mint voxel arm, as in `ArmLine`, and have each arm stamp out a copy beside it. That shows robots building robots. |
| 7:20 | sectionC/Fleet ("In the gap") | Give the core idea a picture. Use the CubesB8 world at 2035: a mint "design" tower (13,450 trillion hours) beside a "build" mat about 1 voxel high (0.11), pulled back until the tower leaves the frame. Reuse `cubeWorld.ts`. |
| 7:27 | sectionC C10 (c10_site.mp4) | Replace with rhyme A: an empty deepwater port zone at dusk, cranes idle, flat ground waiting (P1-039; it pays off at 29:43 Jebel Ali and the zones). Commons and NASA have port aerials. Keep the caption plain. |
| 8:03 | p2a/Stretch | Start `Takeoff`'s first mind seeding at 8:04 instead of 8:08, so the frame isn't empty. Alternatively, zoom the Gap Ruler from the card into 2027 and let the first cluster spark on "dangerous". |
| 9:43 | p2a/shots.tsx P2-010b Park | Use the empty parliament chamber (rhyme B, P2-010). A real empty chamber has one shaft of hard light, and EU and UK parliaments have public-domain photos. This also makes 42:27's full chamber the payoff. |
| 11:07 / 11:11 | p2a/DualUseMaps C2Battle, SeaGiuk (`ground: '#14181c'`, `'#0b1a26'`) | Keep the content (Geoff's batch-4 pick) but move the ground to true black or Terra dust `#1A1410`. Drop the cyan bloom on the arrays and draw them as crisp steel hairlines. Keep one ember for hostile tracks. The shot then belongs to F1/F9. |
| 11:16 | p2a/DualUseHumans FeedsTailored | Remove the 3D avatar heads. Use F4 pawns as the eight viewers. Each "video" tile becomes a flat ember waveform with its own caption line (the captions are good). The one "synthetic presenter" can be a mono-line face silhouette. This also respects "no generated faces in close-up". |
| 11:32 | p2a/DualUseHumans Handover | Same ground fix as C2Battle. Cut the panel count to two (the 4-stage authority strip and the clock), at ≥28 px type. The collapsing decision window is the idea, so make it the full width. |
| 11:51–12:03 | p2b/Footage WhiteHouse, Commerce, Plant, Pentagon | Keep the four photos, but run one hairline over them, from a "government" node to a "lab" node. Each lever (export controls, permits, contracts) draws as a labelled line on its photo. This is the plan's P2-022 and turns the keyword montage into an argument. |
| 13:16 | p2b/Map Egress | Draw a data-centre outline (the F9 hairline building from P2-029), with streams in steel. Only the outbound volume is in ember and passes the meter. Drop the random multi-colour squares. |
| 13:28–13:48 | p2b/Testing, Proof | Testing: animate one model box through a gate with the evaluator pawns (F4) actually checking it. Proof: show a sealed box that emits only a green "passed" stamp, while a hairline shows nothing else crossing. This visualises "prove a pass without revealing the model". |
| 15:31 | p2b/Dividend | Bring the fund, the levies and the citizen field in on "dividend fund", not after it. Double the citizen-dot size so the field reads at phone size. |
| 15:59 | p2b/Footage Trail | Replace with a civic-work wide in E light: a library or public-works crew at golden hour, people small and off-centre. If the clip stays, crop to the teacher's hands and blocks, and warm and darken the grade. |
| 20:34, 23:59, 31:35 | p3b/Pushback, p3b/Review6 Lowest, p5/Plants (`#16283A`) | Taste call for Geoff. Either confirm the night-map dialect (F11b) as house style, or swap the shared sea to black `#07080A` with dust land. Then extract one `MAP_SEA` constant, which today is hard-coded in 7 files. Either way, desaturate the choropleth's cyan class. |
| 21:22 | p3b/Telehealth | Put the UI on the dark Night plate's ground (warm lamp light, F1). Remove the 135° gradient. Keep the literature scroll as mono on black. |
| 22:03 | p3b/P3B.tsx (women.mp4) | Cut it, and give the 6.6 s to EndoScan with a slow push in. Or use a woman alone in a waiting room, from behind, at low light. The "under-studied" line can carry a paper beat (F5) of a real under-representation study instead. |
| 28:47 | p4/Fusion Hot | Regrade the plasma to the house heat ramp (white-hot core to ember, `HEAT`) with no magenta. Change the gauge from pink to ember. |
| 29:35 | p5/Code Afternoon | Draw a factory floor plan in F9 hairlines: bays, lines and robot cells in steel. Ember cells light as the "4 hours" bar fills. The bar should be in ember, not acid lime. |
| 30:19 | p5/Review5 Lines | Use voxel humanoids from HumanoidsH2 coming off a voxel line, in mint. Then pull back to the stadium language: "500 million a year" = N stadiums. |
| 31:50 | p5/Code Mirror (P5-018) | See §6. Build it now in code; don't wait for Midjourney. |
| 33:54 | p5/Charts Wells | Fill the two wells as F6 heat fields (`thermal.ts`). Drop a voxel "tonne" up each well, so the 2.8 vs 62.6 MJ difference shows as climb height. |
| 37:30 | p6/Footage Dac | Replace with a real Climeworks Hellisheiði plate (Orca or Mammoth; press and Commons photos exist) given a 2.5D push. Otherwise light the CG with a hard dusk key and grain. |
| 39:10 | p7/Code Zones (CORP inks) | Keep three owners, but draw the territories as ink hatching at ~30% over dust land, with crisp ink borders and the labels. No solid neon floods. |
| 39:18 | p7/Watch RecordMap | Ground to black, with tracks in steel hairlines and messages as small ember ticks. "The record" column should be a single bone-paper strip (the Print surface for the record). |
| 40:47 | p7/Languages (New Guinea inset) | Draw the inset on the same night ground as the 40:39 world map, with pins in ember. |
| 41:15 | p7/Footage Wasp | Redraw the spectrum in house style (F2 type, hairline, two lines labelled directly), citing NASA/JWST, rather than showing NASA's graphic. |
| 42:23 | p7/Footage Meal | Replace with an E-look wide: a long table outdoors at golden hour, figures small, seen from behind or in profile. Alternatively use the planned rhyme C, the P1 port shift change "in full morning sun", which ties "share in what the machines produce" back to the workers of Part One. |

---

## 4. Family drift: shots that look like another film

| Rule broken | Shots | Severity |
|---|---|---|
| **F1/F9: navy dashboards, glowing cyan HUD** (the shot guide also bans this) | C2Battle 11:07, SeaGiuk 11:11, Handover 11:32, RecordMap 39:18; milder in Steer 28:51 and Grid80 27:11 | A |
| **3D toy avatars** | FeedsTailored 11:16 | A |
| **Neon flood fills (violet, mint, pink)** | Zones 39:10, Egress 13:16, Afternoon 29:35 (acid-lime bar), Fleet 6:59 | A |
| **Commercial stock people** (bright, frontal, smiling) against F8 and the E look | preschool 15:59, consultation 22:03, meal 42:23; milder: office 0:11, teacher 0:43, newborn 42:15 | A (meal, consultation), B |
| **Generated campus reused** | a14_campus 2:28 ≈ gas_campus 25:27 | B |
| **Three map dialects** | night map (P2B/P3B/P5/P7), daylight (P4, approved), light inset (40:47), plus heat maps (P6). Only the light inset is unplanned | B |
| **Synthwave glow** | Hot 28:47 (magenta plasma), Lean wall 17:20 (mirror reflection) | B |
| **Flat-vector explainer style** | Oae 36:03, Dac 37:30 (greybox CG) | B |
| **Foreign graphic** | WASP-39b 41:15 | C |
| **Daylight ↔ black toggling inside Part Four** | 27:59 black → 28:23 paper → 28:27 black → 29:03 paper | C (taste) |
| **Quote voice** | Wells in Inter Tight, while `lib/fonts.ts` reserves Newsreader italic for real quotes | C |

---

## 5. AI-made tells (non-chart)

- **Generated stills:** a14_campus (2:28) and gas_campus (25:27) look the same, with repeated halls and the same haze. The Specimens still (18:28) and the Night plate (21:34) are clean, and their UI is set in code as required. The H100 chip (12:52) and BESS (26:43) need their provenance checked. No garbled text or impossible machines were found in any plate.
- **Synthetic faces:** the FeedsTailored avatars (11:16) are the only generated faces.
- **Uniform slow push on every photo and clip:** `Clip push` / `Still25 push` runs 0.03–0.09 on nearly all footage (tell #18). Hold the strongest plates dead (Almería 32:22, Pinatubo 36:35, ITER 29:11), and give the others a direction toward the detail the line names.
- **Literal keyword montages:** 11:51–12:03, 14:04–14:22 and 32:39–33:20 (tell #17).
- **Centred title on black:** "This film is a scenario", 3:28 (tell #4).
- **Card grid:** FeedsTailored, and the Testing panels (tell #4).
- **"Falling code":** the green Lean column with a floor reflection at 17:20 (tell #5). Remove the reflection and set the lines in mint at lower contrast, or steel.
- **Tiny mono labels** (14–20 px) in Handover, Testing, Premise and the source lines (tell #8). These are the text auditor's area; noted here for overlap.
- **Clear:** no purple-gradient titles, no glowing brains, no robot-hand-touches-human-hand image, no lens flares, and no `Math.random`.

---

## 6. The 12 s static placeholder, and the script's weak spots the picture must carry

**The 12 s static one (31:50–32:03, `p5/Code.tsx` Mirror, shot P5-018).** A grey card sits under "Chemical plants become modular too … a plant that can be reconfigured in days can make a nerve agent as easily as a fertiliser". That is the film's second dual-use warning and the only Pact moment in Part Five. It can be built now in code, in the P2-018 grammar:
- one hairline-drawn process skid, centred (the machine is symmetrical);
- a hairline mirror down the middle, with the same skid on both sides;
- on the left, an ember output labelled "fertiliser (ammonium nitrate)"; on the right, a steel output labelled "nerve agent", outlined only;
- a "reconfigured in days" mono counter.

It reuses `p2a/Diagrams2 Mirror` and needs no generated image. P7-005a's real skid photo (Units) can sit behind it at 20%.

**Where the script is weak and what the picture does now:**

| Weak spot | Current picture | Verdict |
|---|---|---|
| "The gap" (L33): the film's organising idea, stated in one sentence | A small bar box (7:20) and a house foundation (7:27) | **Not compensated.** Fix #4 in the ranking |
| Misalignment as an inherited drift (L39) | Takeoff lineage, papers pile, drift line | Fully compensated: the best passage in Part Two |
| "Takes control for our own good" (L41) | Glass over the Earth | Compensated |
| "No longer decide anything that matters" → "still the one deciding" (L41 → L147) | Park → parliament, with the rhyme broken | **Not compensated.** Fix #3 |
| Zero-knowledge proof / independent testing (L53) | Boxes and panels | Weak. Fix in §3 |
| Chemical-plant dual use (L111) | 12 s grey placeholder | **Not compensated.** Fix #1 |
| "Sharing the gains" (L147) | Stock garden meal | Weak. Fix #2 |
| The hard years between crossovers (L109) | Commuters + Gap Ruler overlay | Compensated: a model for the rest |
| Electricity as AI's limit (L91–99) | SunZia route, Earth→Sun lines | Compensated |

---

## 7. The 20 most valuable improvements, ranked by impact per effort

Effort: S = under 2 h of code or a swap · M = half a day · L = a day or more.

| # | Improvement | Where | Impact | Effort |
|---|---|---|---|---|
| 1 | Build the chemical-plant mirror in code to replace the 12 s static placeholder | p5/Code.tsx Mirror (reuse p2a/Diagrams2 Mirror) | High: 12 s dead on a key safety line | S–M |
| 2 | Replace the garden-meal stock with an E-look wide or the rhyme-C port in morning sun | p7/Footage Meal | High: the closing emotional beat | S |
| 3 | Empty parliament chamber at 9:43 (rhyme B), so the 42:27 chamber pays off | p2a/shots.tsx Park → new Chamber plate | High: restores the ending's rhyme | S |
| 4 | Show the gap: rhyme-A empty port at 7:27, plus a design tower vs build mat in cubes at 7:20 | sectionC C10, Fleet; sectionA/cubeWorld | High: the film's core idea | M |
| 5 | Remove the 3D avatar heads and use F4 pawns with waveform tiles | p2a/DualUseHumans FeedsTailored | High: the most off-family shot | M |
| 6 | Recolour the megacorporations map: hatching on dust, no neon floods | p7/Code Zones CORP | Med-high | S |
| 7 | Drop the generated campus at 2:28 and hold the real Discover photo | sectionA timeline.json A14/A14Chips | Med: removes the AI tell and the duplicate | S |
| 8 | Cut the pregnant-model consultation and give its time to EndoScan | p3b/P3B.tsx | Med: a fact and tone fix | S |
| 9 | Ground and glow fix on the three dual-use HUDs (black ground, crisp steel, one ember) | p2a/DualUseMaps, DualUseHumans Handover | Med-high: three shots | M |
| 10 | Fill the empty openings at 8:03 (Stretch) and 15:31 (Dividend) | p2a/Stretch, p2b/Dividend | Med | S |
| 11 | Replace the preschool stock with a civic-work wide | p2b/Footage Trail | Med | S |
| 12 | Redraw "A better factory, designed" as a hairline floor plan with an ember bar | p5/Code Afternoon | Med | S |
| 13 | Regrade the tokamak plasma to the heat ramp; ember gauge | p4/Fusion Hot | Med | S |
| 14 | Use a real DAC plant photo for the greybox fans | p6/Footage Dac | Med | S |
| 15 | Use voxel arms and humanoids for "robots building robots" (6:59) and "Humanoid robots built" (30:19) | sectionC/Fleet a; p5/Review5 Lines | Med | M |
| 16 | Run one government → lab hairline over the four-building montage | p2b/Footage (WhiteHouse…Pentagon) | Med: turns a montage into an argument | S–M |
| 17 | Put telehealth on the dark ground and drop the 135° gradient | p3b/Telehealth | Med | S |
| 18 | Make the record map black and steel, with a bone-paper "record" | p7/Watch RecordMap | Low-med | S |
| 19 | Remove the Lean wall's floor reflection; quieter code ink | p3a/River | Low-med | S |
| 20 | Remove the eye and tentacles from the test-light creature; clusters still under the light, re-forming when it lifts | p2a/Unseen / Creature | Med | M |

**Next tier, for after the top 20:**
- Hold three strongest plates dead (the push-tell).
- Get Geoff's call on the map dialect, then a single `MAP_SEA` constant.
- Set Wells in the Archive voice.
- Redraw WASP-39b in house style.
- Restyle Egress, Testing and Proof.
- Fill the gravity wells.
- Use a dusk cooling-tower plate.
- Add a Premise heat-band pass.
- Add the Haldane card (already planned for v3).
