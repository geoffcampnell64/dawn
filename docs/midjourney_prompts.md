# Midjourney V9 prompts for Geoff (11 Dec 2026, batch 3)

Geoff keeps only three Seedream stills: the two data-centre aerials (Section A A14 `sectionA/a14_campus.mp4`, Part Four P4-004
`p4/gas_campus.jpg`) and the sodium-battery yard (P4-012 `p4/bess.jpg`). Every other generated still, plus the new placeholder
shots, is listed below in film order, each with its reality brief (CLAUDE.md rules), the prompt, and where it plays.

**How to run them**
- Parameters used: `--ar 16:9 --style raw --s 50` only. Assumptions: V9 keeps `--ar`, `--style raw` and `--s` (stylize) as in V6/V7;
  low stylize keeps it documentary. If V9 is the default model no `--v` is needed. I left out `--no`, `--chaos`, `--q` and any
  reference flags because I can't confirm them for V9; the "Avoid" line under each prompt is what `--no` would carry if V9 has it.
- Where a real reference photo is named, drop it in as an image prompt if V9 accepts one (assumption) at a low image weight, for
  layout and scale only.
- Upscale the pick to at least 2912 x 1632 (so a slow 2.5D push stays sharp). I add labels, screens, numbers and motion in code;
  never let the model draw text.
- Many of these have a real photo that might beat a generation (noted as **Real first**). Worth five minutes before running MJ.
- Times: film time from the newest renders (opening 0, Section A 42.8, B 188.5, C 329.9, P2A 435.9, P2B 639.9, P3A 925.9,
  P3B 1127.6, P4 1388.7, P5 1659.5, P6 1968.7, P7 2208.2 s). Queued re-cuts can move them a few seconds.

**Inventory (generated stills/plates in the film, 11 Dec)**

| Shot | File | Status |
|---|---|---|
| Section A A14 campus aerial | `sectionA/a14_campus.mp4` (Seedream + HappyWan) | KEEP |
| P4-004 gas turbines beside a data centre (aerial) | `p4/gas_campus.jpg` | KEEP |
| P4-012 sodium-ion battery yard | `p4/bess.jpg` | KEEP |
| Opening port control room P1-003 | `open/P1-003_v02.mp4` (Seedream + HappyWan) | replace (§1) |
| Opening burst, 7 of 23 circles (also P7-027a burst reversed) | `burst/x_tokamak, x_quantum, x_steel_ladle, x_solar, x_tower, x_actuator, x_fibre.jpg` | replace (§2). The other burst circles are real photos, only outpainted at the edge (Bria expand), outside the circle |
| Section B B6-B7 hall photo | `sectionB/b07_hall.jpg` (Seedream) | replace (§3) |
| P3A L65 blackboard plate (also P3A wall `p3a/hero_board.jpg`, `sectionA/blackboard_clean.png`) | Seedream | replace (§4) |
| P3-012 four early targets | `p3a/specimens.jpg` | replace (§5) |
| P3-029 3 a.m. bedside | `p3b/night.png` | replace (§6; Geoff: "OK for now") |
| P4-009 robots install solar | (now a Terabase press photo; Geoff: placeholder) | new (§7) |
| P4-017 transformer delivery | `p4/transformer.jpg` (Seedream, truck backwards) | replace (§8) |
| P4-018 solid-state transformer factory | (now a stock PCB clip) | new (§9) |
| P4-019 robots string the lines | (now the WAPA helicopter photo) | new (§10) |
| P4-021 wafer under the 4,500x count | `p4/wafer.jpg` (Seedream wafer macro, was also Section A's A14 wafer) | replace (§11) |
| P5-004b future special economic zone | placeholder | new (§12) |
| P5-018 modular chemical units | `p5/units.jpg` -> placeholder | replace (§13) |
| P5-030b lunar mass driver | `p5/massdriver.jpg` -> placeholder | replace (§14) |
| P5-031 tug at a depot | `p5/tug.jpg` -> placeholder | replace (§15) |
| P6-011 coral nursery | `p6/coral.jpg` (P6 agent placing the placeholder) | replace (§16) |
| P6-026b the future rock-weathering operation | placeholder | new (§17) |
| P6-019 wall of fans (DAC) | code build since v06 (Seedream gone) | optional (§18) |
| P7-020 interstellar probe | `p7/probe.jpg` -> placeholder | replace (§19) |
| P7-023 another world's oceans | `p7/exolimb.jpg` -> placeholder | replace (§20) |
| The coin faces (P1-004 relief) | Seedream design turned into a Blender relief | not touched: "the coin is one asset, never regenerated"; flag only |
| Unused, not in any cut | `sectionB/b06_corridor.jpg`, `gen/P7/P7-016b_p7_lusee`, `open/P1-003a_v02.mp4`, `sectionA/a16_hall.mp4`, `sectionA/a14_wafer.mp4` | nothing to do |

---

## 1. P1-003 · the port control room (cold open)
- **Time:** film 13.0-16.7 s (opening, L1 +4.00 to +7.71 s).
- **Narration:** "...than every person on Earth combined. A decade or so after that," (the second thinking-work shot, after the office).
- **Reality brief**
  1. Operation/place: the remote crane-operation room of an automated container terminal, APM Terminals Maasvlakte II, Rotterdam
     (also Qingdao Qianwan, Long Beach Container Terminal). Operators supervise ship-to-shore cranes from desks, not from the crane cab.
  2. Equipment: rows of straight office desks, each a remote-operation station: a padded chair with two joystick consoles on the
     armrests, three to four monitors showing the crane's own camera views (spreader, container, quay), a terminal-operating-system
     screen; wall of large displays at the end; windows onto the lit quay and the cranes at night.
  3. People: 4-6 operators seated, headsets, ordinary work clothes (no PPE indoors), one supervisor standing behind a desk.
  4. Only: desks, chairs, monitors, joysticks, phones, cable trays; no holograms, no curved desks, no robots.
  5. Reference: APM Terminals Maasvlakte II and LBCT press photos of their remote operation rooms (search "remote crane operator
     station"); real-first alternative in the shopping list.
- **Prompt:** `documentary photograph, night, the remote crane control room of an automated container terminal in Rotterdam, a row of straight desks each with a padded operator chair with joystick consoles on both armrests and four monitors showing live crane camera views looking down at containers, four operators in ordinary work clothes and headsets concentrating, a supervisor standing behind them, large windows behind showing ship-to-shore cranes lit on the quay and a container ship, cool monitor light mixed with warm ceiling light, 35mm lens at eye level, natural colour, slight film grain --ar 16:9 --style raw --s 50`
- **Avoid:** text on screens (screens are filled in code), curved desks, holograms, robots, lens flare.

## 2. Opening burst (P1-001a), 7 circles · also P7-027a burst reversed
- **Time:** film 28.4-33.1 s (opening; each image 2-7 frames inside a 720 px circle); reversed in Part Seven at L147 "Humanity".
- **Narration:** "This film is about the version that goes well, and what it would take to get there." (burst starts on "well").
- **Reality brief (all seven):** (1) each is a real place or object named below; (2) real hardware only, shot as press/scientific
  photography; (3) no people (they are 2-7-frame flashes); (4) one subject filling the centre of the frame (it is cropped to a
  circle), nothing important in the corners; (5) **Real first:** most have free photos (Commons/NASA/ITER/UKAEA, see shopping list).
- **Prompts** (all end `--ar 16:9 --style raw --s 50`; centre-weighted):
  - tokamak: `documentary photograph inside the vacuum vessel of the JET tokamak at Culham, England, looking along the torus, rows of grey beryllium and tungsten wall tiles, the D-shaped chamber curving away, bright work lights, wide angle`
  - quantum: `documentary photograph of a superconducting quantum computer's dilution refrigerator with its outer cans removed, gold-plated copper stages stacked in tiers, coaxial cables coiling between them, dark laboratory background, macro, sharp focus`
  - steel_ladle: `documentary photograph looking down into a steelworks ladle of molten steel being poured, white-orange liquid metal, sparks, the refractory rim, dark melt shop around it`
  - solar: `documentary photograph of a concentrated solar power tower, the receiver at the top glowing white, thousands of heliostat mirrors in rings across the desert, like Crescent Dunes, Nevada, midday`
  - tower: `documentary photograph of a hyperbolic concrete cooling tower of a power station from below, white vapour plume rising against blue sky`
  - actuator: `documentary product photograph of a humanoid robot's rotary joint actuator cut in half on a dark background, frameless motor windings, a strain-wave gear and a bearing, machined aluminium, studio light`
  - fibre: `macro photograph of the cut ends of a bundle of optical fibres glowing blue-white with laser light, black background, shallow depth of field`
- **Avoid:** text, logos, people, sci-fi glow added to real hardware.

## 3. Section B B6-B7 · the data hall ("a country of geniuses in a data centre")
- **Time:** film about 250-265 s (Section B, the opening photo of the Hall shot at L23).
- **Narration:** "Dario Amodei, who runs Anthropic, describes where this leads as a country of geniuses in a data centre."
- **Reality brief**
  1. Operation/place: an AI training hall in a hyperscale data centre (e.g. xAI Colossus, Memphis; Microsoft Fairwater, Wisconsin).
  2. Equipment: long straight rows of black 52U racks of liquid-cooled GPU servers, hot-aisle containment doors, coolant
     distribution units at row ends, overhead yellow fibre trays and busways, sealed concrete floor (no raised floor), LED ceiling.
  3. People: none, or one technician in a hi-vis vest far down an aisle for scale.
  4. Only racks, cable trays, busway, CDUs, fire-suppression pipes, signage-free.
  5. Reference: LLNL El Capitan and NERSC Perlmutter photos (DOE, free), Microsoft Fairwater press photos.
- **Prompt:** `documentary photograph of a vast AI training hall inside a hyperscale data centre, seen from a mezzanine, dozens of long straight rows of black liquid-cooled server racks with hot-aisle containment, yellow overhead fibre trays and silver power busways running the length of the hall, coolant pipes at the row ends, polished grey concrete floor, even white LED ceiling light, one technician in a hi-vis vest far down an aisle for scale, deep perspective, 24mm lens, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** glass cubes or islands of racks, glowing blue fog, curved rows, screens with text.

## 4. P3A L65 · the blackboard plate (Riemann board, then the wall of 300 slates)
- **Time:** film about 931-960 s (P3A from L65, 5.8 s in).
- **Narration:** "It has already started in mathematics, where a proof can be checked without a laboratory. In November 2026 Levent Alpöge..."
- **Reality brief**
  1. Place: a mathematics seminar room with a wall of sliding blackboards (as at the Institute for Advanced Study, Princeton, or
     the Isaac Newton Institute, Cambridge).
  2. Equipment: a real slate/green-black chalkboard, aluminium chalk ledge, chalk and a felt eraser on the ledge, wiped clean
     with faint old chalk haze.
  3. People: none.
  4. Only board, ledge, chalk, eraser, wall, a window's sunlight falling across the board; nothing written (maths is drawn in code).
  5. Reference: IAS Princeton Simonyi Hall blackboards; the current plate's framing (board corners must match `sectionA/Blackboard.tsx` QUAD, so ask me to refit after).
- **Prompt:** `documentary photograph of a clean wiped blackboard in a quiet mathematics seminar room, three-quarter view from the left, the dark slate surface with faint chalk haze from old erasing, an aluminium chalk ledge with a few sticks of white chalk and a felt eraser, a shaft of afternoon sunlight from a window falling diagonally across the board with dust in the air, nothing written on it, natural colour, 35mm lens --ar 16:9 --style raw --s 50`
- **Avoid:** any writing or equations, people, classroom posters.

## 5. P3-012 · the four early targets (materials designed backwards)
- **Time:** film about 1026-1037 s (P3A, L69 +18.4 to +29.0 s).
- **Narration:** "The early targets include batteries that store more energy, magnets without rare earths, membranes that filter water cheaply and alloys that keep their strength inside a fusion reactor."
- **Reality brief**
  1. Place: a materials-science lab bench (e.g. the A-Lab at Lawrence Berkeley National Laboratory).
  2. Objects: a cylindrical lithium-ion cell (21700) cut open showing its jelly roll; a grey ferrite (iron-nitride stand-in) magnet
     block; a spiral-wound reverse-osmosis membrane element cut open; a tungsten armour tile from a fusion divertor.
  3. People: none.
  4. Only the four specimens on an anti-static mat with sample labels left blank; nothing else.
  5. Reference: LBNL A-Lab photos; ITER divertor tungsten monoblock photos (ITER Organization).
- **Prompt:** `documentary photograph of four materials-science specimens laid in a row on a grey anti-static lab mat: a cut-open cylindrical lithium-ion battery cell showing its rolled electrode layers, a dark grey ferrite magnet block, a cut-open spiral-wound reverse-osmosis water membrane element, and a small tungsten plasma-facing tile with a machined surface, soft overhead laboratory light, top-down three-quarter view, macro detail, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** glowing materials, holograms, text on labels.

## 6. P3-029 · three in the morning (telehealth)
- **Time:** film 1210.6-1215.5 s (P3B 83.0-87.9). Geoff: OK for now; lowest priority.
- **Narration:** "They're also there at three in the morning, in any language, when a child's fever won't come down."
- **Reality brief**
  1. Place: a child's bedroom at night, an ordinary flat.
  2. Objects: a bedside table, a digital ear thermometer, a glass of water, a children's paracetamol bottle (no brand), a phone face up (its screen is drawn in code, so plain dark glass).
  3. People: none visible (a corner of a sleeping child's blanket at most).
  4. Only ordinary bedroom objects; a night light.
  5. Reference: the current still's framing (phone screen corners are fitted in code; ask me to refit).
- **Prompt:** `documentary photograph of a bedside table in a child's bedroom at three in the morning, a smartphone lying face up with a dark blank screen, a digital ear thermometer, a glass of water and a small medicine bottle with no label, the corner of a blanket on the bed, lit only by a warm dim night light, quiet and close, 50mm lens, natural colour, slight grain --ar 16:9 --style raw --s 50`
- **Avoid:** text, brands, faces, lit phone screen.

## 7. P4-009 · robots install solar
- **Time:** film 1484.9-1492.4 s (P4 96.20-103.69).
- **Narration:** "In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by 2040."
- **Reality brief**
  1. Operation/place: utility-scale solar built with installation robots, as AES's Maximo robot did at the Bellefield project, Kern County, California (2024-25), and Terabase's on-site Terafab line in Arizona.
  2. Equipment: a tracked carrier vehicle with an industrial robot arm and a vacuum gripper lifting one panel at a time onto a single-axis tracker torque tube; a second vehicle carrying stacks of panels follows; long rows already finished.
  3. People: two installers in hard hats, hi-vis and gloves supervising from beside the row, outside the arm's reach; nobody under a lifted panel.
  4. Only tracker rows, panels, the robot vehicles, a pickup truck, dust; no humanoids.
  5. Reference: AES Maximo press photos and video (aes.com newsroom), Terabase Terafab photos (terabase.energy).
- **Prompt:** `documentary photograph of a solar installation robot at work on a utility-scale solar farm in the California desert, a tracked vehicle with an industrial robot arm and a vacuum gripper placing a large solar panel onto a single-axis tracker row, a second tracked vehicle beside it carrying stacked panels, long finished rows of panels stretching to the mountains, two workers in hard hats and hi-vis vests watching from a safe distance, low morning sun, dust, 50mm lens, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** humanoid robots, drones, people under the panel, logos.

## 8. P4-017 · a giant transformer on its way (years to arrive)
- **Time:** film 1554.5-1559.6 s (P4 165.73-170.88).
- **Narration:** "From around 2030, the giant custom-built transformers that take years to arrive"
- **Reality brief**
  1. Operation/place: a superload delivery of a large power transformer (300-400 t) to a 400 kV substation, by road at night with a rolling road closure (e.g. National Grid deliveries in England, by Collett or ALE).
  2. Equipment: the transformer tank without its bushings and radiators, sealed and gas-filled, carried on a multi-axle hydraulic platform trailer (Goldhofer THP/Scheuerle) or a girder-frame trailer; a heavy-haul tractor PULLING at the front (driving forward), a second tractor PUSHING at the rear; the load chained and blocked.
  3. People: escort crew in hi-vis walking beside, police escort vehicles with lights; nobody under or touching the load.
  4. Only the road, trailer, tractors, escort vans, roadside; no text on the tank.
  5. Reference: Commons category "Transport of transformers" and National Grid / Collett heavy-haul press photos.
- **Prompt:** `documentary photograph at night of a superload convoy carrying a huge power transformer along a closed country road in England, the grey steel transformer tank without bushings sitting on a long multi-axle hydraulic platform trailer, a heavy-haul tractor unit at the front pulling forward and a second tractor pushing at the rear, amber beacons, police escort cars with blue lights ahead, escort crew in hi-vis vests walking beside at a distance, wet tarmac reflecting the lights, wide view from the verge, 35mm lens, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** cab facing backwards, people under the load, text or logos on the tank.

## 9. P4-018 · solid-state transformers on ordinary assembly lines
- **Time:** film 1559.6-1564.7 s (P4 170.88-175.98).
- **Narration:** "...are replaced by solid-state versions, built from power electronics on ordinary assembly lines."
- **Reality brief**
  1. Operation/place: power-electronics assembly, as in a utility inverter factory (SMA, Niestetal, Germany) and early solid-state-transformer makers (Amperesand, Singapore; DG Matrix and Heron Power, USA).
  2. Equipment: a motorised roller conveyor carrying open steel cabinets; at each station a worker fits silicon-carbide power modules, busbars, heatsinks and liquid-cooling manifolds; torque tools on balancers; an end-of-line test bay with a caged high-voltage test area.
  3. People: technicians in ESD smocks, safety shoes and safety glasses at the stations; nobody inside the test cage during a test.
  4. Only conveyors, cabinets, workbenches, tool balancers, parts racks, floor markings; no pallets on the line, no robots on carts.
  5. Reference: SMA Solar Technology factory photos (sma.de press), Hitachi Energy power-electronics production photos.
- **Prompt:** `documentary photograph of a power electronics factory floor, a straight motorised roller conveyor carrying open grey steel electrical cabinets, at each station a technician in an ESD smock and safety glasses fitting power modules, copper busbars and liquid-cooling pipes into a cabinet, torque tools hanging from balancers, parts racks with heatsinks, yellow floor markings, a caged high-voltage test bay at the end of the line, bright even factory light, 35mm lens at eye level, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** pallets on the conveyor, glowing parts, text on screens.

## 10. P4-019 · robots string the lines (heavy helicopter and crane scale)
- **Time:** film 1564.7-1567.5 s (P4 175.98-178.78).
- **Narration:** "Robots string the lines,"
- **Reality brief**
  1. Operation/place: building a 400-500 kV transmission line in rough country: heavy-lift helicopters set lattice tower sections and pull the pilot line through stringing blocks (e.g. Erickson S-64 Air-Crane on BPA and Hydro-Québec lines; tensioner/puller at the pull site).
  2. Equipment: a Sikorsky S-64 Air-Crane hovering, a lattice steel tower top section hanging on a long line under it; a half-built lattice tower; stringing blocks (travellers) at the cross-arms; a crawler crane at the next tower; tensioner trailer and conductor drums at the pull site.
  3. People: two lineworkers in harnesses on the tower guiding the section with taglines from the side, everyone else outside the drop zone; nobody under the suspended load.
  4. Only towers, helicopter, crane, drums, puller, access road; no drones.
  5. Reference: Erickson Air-Crane transmission-tower photos; WAPA/BPA Flickr (CC BY / PD) line-construction photos.
- **Prompt:** `documentary photograph of transmission line construction in hilly country, a heavy-lift Sikorsky S-64 Air-Crane helicopter hovering above a half-built steel lattice transmission tower, lowering the tower's top section on a long line, two lineworkers in harnesses on the tower guiding it with taglines from the side, a crawler crane erecting the next tower along the line, cable drums and a tensioner trailer on the access road below, clear morning light, telephoto from a distance, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** drones, people under the load, sci-fi robots.

## 11. P4-021 · the wafer under "four and a half thousand times as much computing power"
- **Time:** film 1572.7-1580 s (P4 183.98 on).
- **Narration:** "By the end of 2040 there's roughly four and a half thousand times as much computing power in the world as there is today."
- **Reality brief:** (1) a finished 300 mm logic wafer in a fab or test lab (TSMC/Intel); (2) the wafer on a black chuck or in a gloved hand, die grid catching light in rainbow diffraction; (3) no people (or a cleanroom glove only); (4) wafer, chuck, tweezers; (5) **Real first:** Commons has CC BY 300 mm wafer photos (category "Silicon wafers").
- **Prompt:** `macro photograph of a finished 300 millimetre silicon wafer covered in a precise grid of identical processor dies, lying on a black vacuum chuck, raking light making rainbow diffraction across the die pattern, shallow depth of field, cleanroom yellow light at the edge, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** text, glowing circuits, a hand with wrong fingers.

## 12. P5-004b · the future special economic zone (satellite view), after the real Jebel Ali "today"
- **Time:** film 1689.6-1695.5 s (P5 30.10-36.00; Jebel Ali ISS photo plays 24.80-30.10 as "today").
- **Narration:** "...where the rules are settled in advance, approvals take weeks and the zone brings its own power."
- **Reality brief** (docs/plan_sez_satellite.md)
  1. A port-side free zone built in a few years, on the model of Jebel Ali (Dubai), Tanger Med (Morocco) and Lingang (Shanghai).
  2. Deepwater berths with ship-to-shore gantry cranes; a rectilinear grid of identical portal-frame halls, white or solar roofs; the newest row bare steel frames with crawler cranes; substation, solar field, battery yard, an HV line leaving.
  3. No people visible at satellite scale.
  4. Port, factory, power, road, rail only; no skyline, curved buildings or roof text.
  5. Reference: the Jebel Ali ISS photo we use (NASA iss073e0247372) for colour, haze and how halls read from orbit.
- **Prompt:** `satellite image looking straight down at a vast new special economic zone beside a deepwater port in the desert, about 8 km across: along the coast a long straight quay with berthed container ships and rows of ship-to-shore gantry cranes, dark blue harbour basins; inland a precise rectilinear grid of hundreds of large identical factory halls with white and solar-panelled roofs, wide straight roads and truck yards, the outermost blocks still bare steel frames on cleared sand; at the edge a large solar field, a battery yard and a high-voltage substation with a transmission line leaving across the desert; morning light from the east, short shadows, true colour, slight atmospheric haze, like a Sentinel-2 true-colour scene --ar 16:9 --style raw --s 50`
- **Avoid:** skyline, high-rises, tilt-shift, ships out of scale with cranes, text or logos on roofs.

## 13. P5-018 · chemical plants built from standard units
- **Time:** film 1808.4-1820.6 s (P5 148.85-161.04).
- **Narration:** "Chemical plants become modular too, built from standard units in a factory. The Pact watches them closely, because a plant that can be reconfigured in days can make a nerve agent as easily as a fertiliser."
- **Reality brief**
  1. Operation/place: modular process plants fabricated as skids in a shop and assembled on site (Koch Modular Process Systems; the EU F3 Factory / INVITE container plants, Leverkusen).
  2. Equipment: shipping-container-sized steel skids, each with a stainless reactor or column, pumps, heat exchanger and insulated piping in a steel frame; skids bolted side by side under a pipe rack; standard flange connections between them.
  3. People: one process engineer in coveralls, hard hat and glasses checking a valve, for scale.
  4. Only skids, pipe racks, cable trays, valves, ladders, gratings; no robots.
  5. Reference: INVITE Leverkusen container-plant photos (Bayer/TU Dortmund), Koch Modular press photos.
- **Prompt:** `documentary photograph of a modular chemical plant assembled from standard process skids, a row of identical shipping-container-sized steel frames each holding a stainless steel reactor vessel, pumps, a heat exchanger and insulated pipework, connected to each other by flanged pipes under a steel pipe rack, grated walkways and ladders, one engineer in coveralls and a hard hat checking a valve, overcast daylight in an industrial park, symmetric composition seen square-on, natural colour --ar 16:9 --style raw --s 50`
- **Avoid:** glowing liquids, hazard symbols, text. (The shot mirrors the frame down the middle in code, so a square-on, symmetric view works best.)

## 14. P5-030b · the lunar electromagnetic launcher
- **Time:** film 1945.0-1952.0 s (P5 285.49-292.53).
- **Narration:** "...and electromagnetic launchers throw the material into space without rockets, where it becomes shielding, structure and fuel."
- **Reality brief**
  1. Concept: a lunar mass driver near the south pole (O'Neill/Princeton mass-driver studies; NASA NIAC lunar launch studies).
  2. Equipment: a long straight rail of coil segments on a low embankment of compacted regolith, a power line and solar array beside it, a small capsule bucket at the loading end; the rail rises very slightly toward its end.
  3. People: none (robots and a rover only).
  4. Only regolith, rail, solar arrays, rover; black sky, no air glow, hard shadows, low sun near the pole.
  5. Reference: NASA south-pole LRO imagery (the P5-028 photo), docs/future_refs_space.md §5.
- **Prompt:** `photograph on the Moon near the south pole, a long straight electromagnetic launch rail made of repeated coil segments running across grey regolith on a low compacted embankment toward the horizon, a solar array field and a cable line beside it, a small rover at the loading end, the Sun very low on the horizon casting extremely long hard shadows, pitch black sky with no stars visible, harsh contrast, no atmosphere, documentary NASA photo look, 35mm lens --ar 16:9 --style raw --s 50`
- **Avoid:** blue sky, air glow, flames, astronauts, stars in a sunlit frame.

## 15. P5-031 · a reusable tug at a propellant depot
- **Time:** film 1952.0-1957.5 s (P5 292.53-297.95).
- **Narration:** "Reusable tugs, refuelled at depots in space, haul cargo from orbit to orbit,"
- **Reality brief**
  1. Concept: in-space refuelling (ULA cislunar depot studies, NASA CFM demonstrations, Northrop Grumman MRV servicing).
  2. Equipment: a cylindrical propellant depot with multilayer-insulation-wrapped tanks and sunshield, a docking port; a tug with its own tanks, an engine bell and a grapple arm, docked nose to the depot; solar arrays.
  3. People: none.
  4. Only spacecraft, Earth below, black space; correct lighting from one sun.
  5. Reference: NASA MEV-1 / Intelsat 901 docking photos (real), ULA depot concept art (docs/future_refs_space.md §6).
- **Prompt:** `photograph in low Earth orbit of a reusable orbital tug docked nose to nose with a cylindrical propellant depot, the depot's tanks wrapped in gold and silver multilayer insulation under a sunshield, both craft with flat solar array wings, a short robotic arm on the tug, Earth's blue curve and clouds below, black space, hard single-source sunlight, like the real photos of the MEV-1 servicing spacecraft docking with Intelsat 901 --ar 16:9 --style raw --s 50`
- **Avoid:** engine flames while docked, stars, lens flare, text or flags.

## 16. P6-011 · coral grown in nurseries and replanted
- **Time:** film 2069.5-2074.8 s (P6 100.74-106.09). (The P6 agent places the placeholder.)
- **Narration:** "Coral bred to survive hotter water is grown in nurseries and replanted on damaged reefs."
- **Reality brief**
  1. Operation/place: an offshore coral tree nursery, Coral Restoration Foundation, Key Largo, Florida (NOAA Mission: Iconic Reefs).
  2. Equipment: PVC "coral trees" tethered to the seabed with a buoy, staghorn coral fragments hanging from monofilament on the branches; out-planted colonies epoxied to the reef nearby.
  3. People: one diver with scuba and a mesh bag, working beside a tree.
  4. Only trees, coral, divers, sand, reef; clear blue water.
  5. **Real first:** NOAA and CRF nursery photos (NOAA = public domain).
- **Prompt:** `underwater documentary photograph of an offshore coral tree nursery in the Florida Keys, several white PVC coral trees tethered to the sandy seabed, branches hung with fragments of staghorn coral on fishing line, a scuba diver tending one tree, sunlight rays in clear blue water, healthy fish, natural colour, wide-angle underwater lens --ar 16:9 --style raw --s 50`
- **Avoid:** neon coral colours, mermaid-like divers, text.

## 17. P6-026b · the future rock-weathering operation
- **Time:** film 2200.7-2208.2 s (P6 232.0-239.5).
- **Narration:** "That is an industry comparable in size to all the mining humanity does today, and a civilisation with superintelligence and robot-built industry is the first one able to attempt it."
- **Reality brief** (docs/field_design.md §3b)
  1. Operation/place: a basalt quarry and crushing plant feeding enhanced rock weathering, at the scale of today's largest open pits (e.g. Rio Tinto Pilbara autonomous operations).
  2. Equipment: driverless haul trucks (Komatsu 930E AHS, no cab occupants) on benches; a grinding mill building, silos and a rail loop loading a unit train of hopper wagons.
  3. People: none visible (autonomous site).
  4. Only quarry, mill, silos, rail loop, farmland beyond with dark strips of spread rock dust.
  5. Reference: Rio Tinto/ Komatsu AHS photos; Sentinel quarry + rail imagery (docs/footage_requests_p6.md).
- **Prompt:** `documentary aerial-view photograph at golden hour of a huge basalt quarry with terraced benches, several driverless yellow haul trucks on the haul road, beyond it a rock grinding mill building with tall silos and a rail loop where a long unit train of hopper wagons is loading, and beyond that farmland stretching to the horizon with dark grey strips of spread rock dust across the fields, long shadows, natural colour, telephoto compression --ar 16:9 --style raw --s 50`
- **Avoid:** people, cab-less trucks shown as robots with faces, text. (Geoff: almost no drones; this is a still from a high vantage, not a drone move.)

## 18. P6-019 · "long walls of giant fans" (optional; now a code build)
- **Time:** film 2151.1-2154.7 s (P6 182.36-186.02). Only if Geoff prefers a photo to the code build.
- **Narration (L131):** "Some is pulled straight out of the air by long walls of giant fans,"
- **Reality brief:** (1) direct air capture plant, Climeworks Mammoth, Hellisheiði, Iceland / 1PointFive Stratos, Texas; (2) stacked collector containers, each a wall of fans, rows of them; (3) one technician in hi-vis for scale; (4) collectors, pipe racks, geothermal steam in the background; (5) **Real first:** Climeworks press photos.
- **Prompt:** `documentary photograph of a direct air capture plant in Iceland, long rows of stacked grey collector containers each faced with a wall of large black fans, pipe racks between the rows, a geothermal power plant steaming in the background, mossy lava field, overcast light, one technician in a hi-vis jacket for scale, natural colour, 35mm lens --ar 16:9 --style raw --s 50`

## 19. P7-020 · the first interstellar probe
- **Time:** film 2377.0-2386.7 s (P7 168.75-178.45).
- **Narration:** "In the simulation, the first test mission sets out in the late 2030s, and before 2040 the first probe designed for interstellar space is on its way."
- **Reality brief**
  1. Concept: Johns Hopkins APL Interstellar Probe study (2021).
  2. Hardware: a 1-tonne-class spacecraft dominated by a large white high-gain dish antenna, an RTG power source on a boom, a magnetometer boom, a small instrument deck; no solar panels.
  3. People: none.
  4. Only the spacecraft, black space, the Sun as a bright point far behind (a star among stars, not a disc).
  5. Reference: APL Interstellar Probe concept images (interstellarprobe.jhuapl.edu), Voyager/New Horizons photos for build quality.
- **Prompt:** `photograph of a deep-space probe far beyond Pluto, a compact spacecraft with a large white high-gain dish antenna facing back toward a tiny bright Sun that is only a star among stars, a radioisotope power generator on a short boom, a long thin magnetometer boom, gold thermal blanket on the body, faint light on the dish, black space, sharp engineering detail like NASA spacecraft photography --ar 16:9 --style raw --s 50`
- **Avoid:** solar panels, flames, nebula backgrounds, text.

## 20. P7-023 · another world's oceans
- **Time:** film 2397.4-2404.1 s (P7 189.15-195.85).
- **Narration:** "...and a telescope that first shows us another world's oceans can one day be followed by a probe that goes there."
- **Reality brief**
  1. Concept: an Earth-like exoplanet as a future direct image would show it (Habitable Worlds Observatory science case).
  2. Look: the planet's limb from orbit, ocean with sunglint, thin blue atmosphere, clouds, a red-dwarf or Sun-like star low; no continents shaped like Earth's.
  3. People: none.
  4. Only planet, atmosphere, star, black space.
  5. Reference: astronaut photos of Earth's limb and sunglint (NASA ISS photos) for realism.
- **Prompt:** `photograph from orbit of an ocean planet around another star, a curved limb filling the lower half of the frame, deep blue ocean with a bright sunglint, scattered white clouds, a thin blue atmosphere glowing at the edge, a slightly orange star low near the limb, black space above, realism like an astronaut's photograph of Earth from the space station, unfamiliar coastlines --ar 16:9 --style raw --s 50`
- **Avoid:** Earth's continents, rings, multiple moons, text.
