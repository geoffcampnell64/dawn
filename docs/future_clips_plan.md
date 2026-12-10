# Future-technology and space clips: survey and plans (10 Dec 2026)

Geoff's brief (10 Dec): every moment where the film shows a technology that doesn't exist yet, or exists only at small scale and then scales up, must be a vivid, photorealistic glimpse of the future. No bland stock. The cultured meat must look like meat, and the bioreactors must be big. Every space clip matters.
**Status: plans only.** Nothing has been generated, rendered or edited. Every still below first needs Geoff's OK on its reality brief. Then: still, then STOP, and video only on his yes for that clip (CLAUDE.md protocol 7).

Sources for this survey: `script/parts/04–07`, `03_mind.txt`; `shots/film_shots.csv`; `motion/src/p4|p5|p6|p7/shots.tsx` (+ `Footage.tsx`, `Code.tsx`); `review/deck/slides.json` (slide index = "deck #"). For each shot, one frame was taken from the latest render (≤480 px: `renders/P4/_P4_v02_silent.mp4`, `P5/_P5_v03_silent.mp4`, `P6/_P6_v03_silent.mp4`, `P7/_P7_silent.mp4`, `P3/_P3A_v04_picture.mp4`). Times are Part seconds from `vo/<Part>/words.json` (VO v6).

Grade = how well the current picture delivers "a glimpse of the future": 1 = wrong or generic stock, 3 = real but today-only, or a diagram, 5 = strong.

---

## 1. Survey: every future or scaled-up technology and every space moment

| # | Line | Exact words (abridged) | Part · shot (csv / tsx / deck #) | On screen now | Grade | Action |
|---|---|---|---|---|---|---|
| FC01 | L95 | "once robots take over the installation" | P4 · P4-011 / 009 / 179 | Real Terabase install rover photo (DOE page, editorial) | 3 | Keep (a real prototype) |
| FC02 | L97 | "solid-state versions, built from power electronics" | P4 · P4-018 / 018 / 188 | Generated still of an SST cabinet assembly line | 3 | Keep |
| FC03 | L97 | "Robots string the lines" | P4 · P4-019 / 019 / 189 | Generated drone pulling a pilot line (real practice) | 3 | Keep |
| FC04 | L99 | "stacked into three-dimensional blocks… arithmetic with light" | P4 · P4-022 / 022 / 192-193 | Code: chip floorplan → 3D stack → photonic mesh | 3 | Keep code (approved L99 rewrite) |
| FC05 | L101 | "Fusion is the longer-term prize. Its fuel comes from seawater" | P4 · P4-025 / 026 / 195 | Pixabay sea at sunrise | 2 | Keep (literal for "seawater"); fusion picture comes at FC06 |
| **FC06** | L101 | "holding a plasma many times hotter than the Sun's core and building walls that survive it" (≈238.7-245.1) | P4 · P4-026 / 028 Hot / 197 | Code bar chart (15 M vs 150 M °C) | 3 | **New plasma glimpse** before the chart (real JET first) |
| **FC07** ★ | L101 | "In the early twenty thirties an experimental reactor releases more than ten times the power…" (255.12-262.51) | P4 · P4-027 / 030 Gain / 199 | Code bar chart only | 3 | **Real ITER tokamak** (clearance), then the chart |
| **FC08** ★ | L101 | "By twenty forty the first fusion power plants are under construction" (262.56-268.84) | P4 · P4-028 / 031 / 200 | Pixabay pylon at sunset + label | 1 | **Generated aerial** of a fusion plant under construction |
| **FC09** ★ | L105-107 | "special economic zones, usually at deepwater ports… What those zones build first is more factories" (24.97-39.14) | P5 · P5-004/005 / Port, CellCopy / 204-205 | Pixabay container terminal; NASA Michoud weld-tool time-lapse with a code outline | 3 / 2 | **Generated aerial of a zone**: port + new factory grid + own power |
| FC10 | L29-31, L107 | humanoid production, "factories that make them" | P1 Section C; P5-008 chart | Section C rebuild (real humanoid line, Geoff sourcing) | – | Covered by the Section C plan |
| **FC11** ★ | L111 | "A newer process runs electricity through molten ore… it reaches industrial scale by the mid-twenty thirties" (≈118.6-131.05) | P5 · P5-016 / Moe / 217 | Code cutaway (good), then 6 code boxes for "industrial scale" | 3 | Keep the cutaway to "pilot plants"; **generated MOE potline hall + 5 s video** on "industrial scale" |
| FC12 | L111 | "alongside cement made without fossil-fired kilns" (131.16-134.46) | P5 · P5-016b / Cement / 218 | Pixabay photo of a **conventional** cement works | 1 (wrong) | **Truth fix:** real electrochemical cement plant (ask) or a generated still |
| FC13 | L111 | "Chemical plants become modular too" | P5 · P5-018 / Mirror / 221-222 | Generated skid-mounted units, mirrored | 4 | Keep |
| **FC14** | L113 | "coastlines from North Africa to the Gulf… lined with greenhouses" (≈191.3-199.21) | P5 · P5-021 / Almeria / 227 | NASA Landsat of Almería (real, today) | 3 | Keep Almería on "southern Spain"; **generated future coast** on "At the new price…" |
| **FC15** | L115 | "Robots lay high-speed rail at thousands of kilometres a year" (199.86-≈203.6) | P5 · P5-022a / Rail / 228 | Pixabay train crossing farmland (no rail being laid) | 1 | **Real track-laying machine** (Commons CPG500, queued); generated only as a fallback |
| **FC16** | L115 | "robotic shipyards turn out cargo ships powered by small nuclear reactors" (≈203.6-208.30) | P5 · P5-022b / Shipyard / 229 | Pixabay: Harland & Wolff cranes over water, no ship | 2 | **Real yard aerial** first; else a generated dry dock with a new hull |
| FC17 | L115 | "stripped down to their materials by machines" | P5 · P5-023a / Scrap / 230 | Pixabay scrap yard from above | 3 | Keep |
| **FC18** ★ | L117 | "Precision fermentation… tanks like the ones that brew beer are producing real dairy proteins, egg whites and the fats…" (219.24-235.56) | P5 · P5-024a/b / Lab, Tanks / 232-233 | Pixabay woman at a lab bench; Pixabay brewery tanks still | 2 | **Real brewery tanks (CC0)** → **generated industrial PF plant** → **product still** |
| **FC19** ★ | L117 | "Meat grown from animal cells…" (235.88-≈238.3) | P5 · P5-025a / Petri / 234 | Pixabay petri dish under a microscope | 1 | **Generated cultivated-meat bioreactor hall** |
| **FC20** ★ | L117 | "…reaches the price of farmed meat in the late twenty thirties" (≈238.3-240.60, can hold into "and the end of factory farming") | P5 · new, inside P5-025a / 234-235 | Nothing (petri dish) | 1 | **Generated real-looking meat**: still + 5 s sizzle video |
| FC21 | L117 | "irrigation that waters each plant individually" | P5 · P5-026 / Drip / 236 | Pixabay drip line | 4 | Keep |
| FC22 | L119 | "Artemis II carried four astronauts around the Moon" | P5 · P5-027 / Launch, Orion / 237-238 | Real NASA launch (slow motion) + Orion camera | 5 | Keep |
| **FC23** ★ | L119 | "NASA plans a permanent base… In this version those bases start an industry" (262.7-≈276.5) | P5 · P5-028 / SouthPole / 239-240 | Real LRO mosaic + labels (static map) | 3 | Keep the map for the plans; **generated base at the pole** on "start an industry" |
| **FC24** | L119 | "Machines extract oxygen and iron from the lunar soil" (281.94-285.12) | P5 · P5-030a / Rassor / 241 | Real NASA RASSOR digging in a test bin (Earth) | 3 | **Generated lunar oxygen-and-iron plant** (or keep RASSOR) |
| **FC25** ★ | L119 | "electromagnetic launchers throw the material into space without rockets" (285.26-292.14) | P5 · P5-030b / MassDriver / 242 | Generated mass-driver still + code capsules | 3 | **Regenerate**, grounded in real designs; keep the code capsules |
| **FC26** ★ | L119 | "Reusable tugs, refuelled at depots in space, haul cargo from orbit to orbit" (292.42-297.58) | P5 · P5-031 / Tug / 243 | Generated still: a Dragon-like capsule, not a tug or a depot | 2 | **Regenerate + 5 s docking video** |
| **FC27** ★ | L119 | "robots clear away decades of debris from earlier launches" (297.66-301.02) | P5 · P5-032 / Orbit / 244 | Code: grey dots vanishing over the globe | 2 | **Generated capture of a derelict upper stage** (real ADRAS-J photo if permitted) |
| **FC28** ★ | L119 | "by twenty forty a demonstration satellite beams solar power to the ground" (≈301.1-305.74) | P5 · P5-032 / Orbit / 244 | Code: a white cross + a line to the globe | 2 | **Generated solar-power satellite**; keep the code beam |
| FC29 | L127 | "measured additions of alkaline minerals start reversing ocean acidification" | P6 · P6-010 / Coast / 254 | Pixabay fishing boat casting a net | 2 | Low priority; real ocean-alkalinity trial photo if one is found |
| FC30 | L127 | "Coral bred to survive hotter water is grown in nurseries" | P6 · P6-011 / Coral / 255 | Generated coral-tree nursery | 4 | Keep |
| FC31 | L127 | "Robotic forestry crews" | P6 · P6-012 / Forest / 256 | Pixabay forestry machine chipping | 3 | Keep |
| FC32 | L129 | "Stratospheric aerosol injection releases fine particles high in the atmosphere" | P6 · P6-013 / Er2 / 257-259 | Real NASA ER-2 climb + cockpit | 4 | Keep (a future lofter is optional: Geoff's call) |
| FC33 | L131 | "long walls of giant fans" | P6 · P6-019 / Dac / 266 | Generated DAC wall, after Climeworks | 3-4 | Optional regenerate after 1PointFive Stratos |
| FC34 | L131-133 | rock weathering, "grind… spread… mining" | P6 · P6-020…026 | Being designed by another agent | – | Listed only |
| FC35 | L143 | "On the far side of the Moon… a telescope is set to listen" | P7 · P7-016a/b / EpicMoon, Lusee / 293-294 | Real DSCOVR far side; generated LuSEE-Night-style antenna | 5 / 3-4 | Keep (optional regenerate from LuSEE-Night drawings) |
| **FC36** | L143 | "Robots assemble telescopes in orbit large enough to study the air of planets…" (140.92-≈144.0) | P7 · P7-017a / Dextre / 295 | Real Canadarm2 + Dextre on the ISS (today) | 4 (today) | **Generated robotic assembly of a segmented mirror**; Dextre can stay as "today" |
| FC37 | L143 | "the first probe designed for interstellar space is on its way" (167.68-175.48) | P7 · P7-020 / Probe / 298 | Generated probe (looks like Cassini) + code Sun | 3 | Regenerate from the APL Interstellar Probe design |
| FC38 | L143-145 | Einstein ring, 550 AU, "another world's oceans" | P7 · P7-018/019/023 | Hubble ring, code distance bar, generated exoplanet limb | 4 | Keep |
| FC39 | L69 | "laboratories where robots run experiments around the clock" | P3 · P3-010 / Science lab / 121 | Pixabay pipetting-robot close-up | 3 | Optional: a real autonomous-lab hall photo (Berkeley A-Lab) |
| FC40 | L69 | "quantum computers that correct their own errors" | P3 · P3-013 / quantum / 124 | Real dilution refrigerator (UCL, CC BY 2.0) | 4 | Keep |
| FC41 | L83 | gene edit, lab-grown insulin cells, regrown hearts | P3 · P3-036 / Firsts / 157-159 | Real micrographs on a year rail | 4 | Keep (medicine stays real) |
| FC42 | L87 | "a gene therapy that resets cells to a younger state" | P3 · P3-042/043 / 165-166 | Code chart (mice lifespan) | 3 | Keep |

**Not in the script:** hydrogen, SMR power stations, desalination plants as machines, and Mars. Fission appears only as "small nuclear reactors" on ships (FC16). L69 "membranes that filter water" and "alloys… inside a fusion reactor" are covered by the P3-012 specimen still.

★ = top 12 by impact (section 3).

---

## 2. Plans per clip

**Common rules for every plan below**
- **Route** (CLAUDE.md): real footage or photos first, then code, then a generated still + 2.5D (local depth, code-added dust, glints and haze), then a generated video (HappyWan i2v, 5 s at 720p, then RIFE 2× + SeedVR upscale + our grade).
- **Still:** Seedream 5.5 edit ($0.03, flat), with the named `refs/crops/` tiles as style refs. Then run `tools/gen/match_look.py` at strength 0.5 against the same crops. Max 2 retries; cap **$0.10 per still shot**.
- **Video:** HappyWan ~$0.13 + finishing ~$0.02 = **$0.15**. One Seedance Flash retake (~$0.10) is allowed within the **$0.25 cap**.
- **People:** no generated people (Geoff pattern 1). Scale comes from stairs, 1.1 m handrails, doors, vehicles and cranes. Real people appear only in real footage.
- **Captions:** every generated picture is captioned "illustration · in this version", plus the real project it is modelled on.
- **Spine:** the outdoor and space prompts end with the house spine: `cinematic still, deep blacks, single hard light source, strong shadow shapes, precise symmetrical composition, generous negative space, high dynamic range, fine film grain, 35mm anamorphic, no text, no logos`.
  Interiors use the **INTERIOR spine** (director notes: halls bright and clean, no fog indoors): `cinematic still, clean bright industrial interior, one hard key light from high clerestory windows, true black shadows, precise symmetrical one-point composition, high dynamic range, fine film grain, 35mm anamorphic, no people, no text, no logos, no fog`.

### FC19 ★ Cultivated-meat bioreactor hall. L117 "Meat grown from animal cells" (235.88 s →)
- **Reality brief.**
  1. Cell cultivation for food at production scale. Today's largest is Vow's 20,000 L "Andromeda" (Sydney; ~540 kg in one harvest, built for under $1 M). UPSIDE Foods EPIC (Emeryville) and Believer Meats (Wilson, NC) built production halls. Techno-economic studies (CE Delft 2021, GFI) assume halls of 10-200 m³ vessels.
  2. The equipment: vertical jacketed stainless bioreactors on legs, set into a steel mezzanine. Each has a top-mounted agitator drive, sight glasses, sterile steam-in-place valve clusters and insulated cladding. Hard-piped manifolds run to media-prep tanks and clean-in-place (CIP) skids.
  3. Operators work in white food-GMP gowning (coverall, hairnet, boots) on the mezzanine and sample through sterile ports. Nobody touches a vessel during steam sterilisation.
  4. Objects in shot: only vessels, piping, valves, grating, stairs and an epoxy floor. No robots, no screens.
  5. References: Vow press photos (reference only), crops I17 and I32 (stainless tanks and catwalk light).
- **Shot:** a wide one-point view down the central aisle, two rows of eight identical vessels, from 1.6 m height. Morning sun from the high windows on the right rakes across the domed tops. The scale cue is a straight staircase and a 2 m steel door at the far end. Slow push-in (2.5D). Look: cool steel (machine work).
- **Still prompt:** `a cultivated-meat production hall: two straight rows of eight identical vertical stainless-steel bioreactors, each about 20,000 litres and four metres tall above the floor grating, jacketed with brushed stainless cladding, domed tops each with a top-mounted agitator motor, round sight glasses and sterile valve clusters, set into a grey steel-grating mezzanine with 1.1-metre handrails and one straight steel staircase, hard-piped stainless manifolds along both walls, pale grey epoxy floor with drains, a plain steel door at the far end of the aisle, food-grade clean and empty, wide one-point perspective down the central aisle from 1.6 metres height,` + INTERIOR spine + `, no robots`. Refs: I17, I32.
- **Motion (only if Geoff wants video over 2.5D):** `slow push-in along the aisle, steady, no camera shake, reflections slide across the stainless, nothing else moves`.
- **Cost:** still $0.03 (≤ $0.09); optional video $0.15.
- **Risks:** vessel counts that drift or melt into each other; brewpub scale (too small); invented tubes and gauges with fake text; added people or robots; curved "sci-fi" halls. Check every vertical at full size.

### FC20 ★ Cultivated meat, shown as meat. L117 "…reaches the price of farmed meat in the late twenty thirties" (≈238.3-240.6, may hold to ~242.5)
- **Reality brief.**
  1. Sold today: GOOD Meat chicken (Singapore, since 2020), UPSIDE chicken (US 2023), Vow quail (Singapore, Australia), Mission Barns pork fat (US 2025), Aleph Farms thin beef steak (Israel 2024). Marbled whole cuts are the stated goal: Osaka University and Shimadzu printed a wagyu-style marbled cut in 2021. A thick marbled steak is therefore the late-2030s version, not today's product, and the caption says so.
  2. The equipment: a black cast-iron pan on a gas flame, butter, thyme.
  3. No people, no hands, no tongs.
  4. Objects: only the pan, the steak, butter, herbs and salt.
  5. Reference: food photography of searing steak (an Openverse CC content photo if one is good).
- **Shot:** a macro close-up at 45° in a dark kitchen with one warm hard key from the left. The steak is deep red with fine white marbling and a browned crust forming at the edge; butter foams. Warm look (food for people). Video, because the subject must really move.
- **Still prompt:** `a thick-cut beefsteak grown from animal cells, deep red meat with fine white intramuscular marbling and a ribbon of fat along one edge, its first side seared to a dark brown crust, lying in a black cast-iron pan, butter foaming and spitting around it with two sprigs of thyme, thin wisps of steam, glistening juices, a dark kitchen, macro close-up at 45 degrees, single hard warm key light from the left, appetising food photography realism, deep blacks, strong shadow shapes, generous negative space, high dynamic range, fine film grain, 35mm anamorphic, no hands, no utensils, no text, no logos`. Refs: none from the sheets fit food; use C5 (warm light) for the grade only, plus one Openverse steak photo as the content ref.
- **Motion:** `butter foams and sizzles around the steak, small fat bubbles burst at the edge, thin steam rises and drifts, the steak itself does not move, very slow push-in, steady, no camera shake, no hands or utensils enter the frame`.
- **Alternative still (FC20a, Geoff's pick):** the same cut raw on white butcher paper on a stainless prep table in the plant's quality lab, which ties the meat to the hall in FC19. 2.5D, no video.
- **Cost:** still $0.03 + video $0.15 (≤ $0.35 with caps); FC20a +$0.03.
- **Risks:** plastic or waxy meat; marbling as a repeating printed pattern; a T-bone or bone appearing; hands or tongs; oil splashes that defy gravity; steam as opaque smoke. Reject anything that does not look edible.

### FC18 ★ Precision fermentation at scale. L117 (219.24-235.56)
Three beats, cut on the words:
1. **"Food changes too. Precision fermentation uses microbes…"** (219.2-225.3): keep a microbe picture, but swap the generic Pixabay lab for a real micrograph of production yeast (*Pichia pastoris*/*Komagataella*) or *Trichoderma* (Commons/CDC; licence check).
2. **"By the early twenty thirties, tanks like the ones that brew beer"** (225.6-≈229.5): real brewery tanks first, via Commons "Dugges - Fermentation tanks.jpg" (CC0, queued). Then cut to **FC18a**, the industrial plant, on "are producing" (≈229.5).
3. **"real dairy proteins, egg whites and the fats… no animal involved"** (≈231-235.6): **FC18b**, the products.

**FC18a: precision-fermentation plant**
- **Reality brief.**
  1. Liberation Bioindustries, Richmond, Indiana: 600,000 L built from 150,000 L fermenters, the first plant dedicated to precision fermentation (start-up 2026). Industrial fermenters of 100-300 m³ run today in enzyme, citric-acid and ethanol plants (e.g. Novonesis, Kalundborg).
  2. The equipment: tall vertical stainless fermenters, 4-5 m in diameter and 15-20 m tall, insulated and clad, with top drives. Air compressors feed the sparging. Steel platform towers with stairs link the vessels, beside pipe racks. Downstream sit a centrifuge hall and a tall spray-dryer tower.
  3. Operators in hard hats, hi-vis and safety glasses work on the platforms (none shown).
  4. Objects: only vessels, platforms, pipe racks, the dryer tower and a cooling tower.
  5. References: crops I32 (stainless tank and platform in sun) and I8 (stainless and structure).
- **Shot:** a low-angle exterior wide at golden morning: a straight row of six identical fermenters stepping away to a vanishing point, platforms and stairs giving the scale, the spray-dryer tower behind. Look E without people. 2.5D; optional video (a sun glint travelling along the cladding).
- **Still prompt:** `an industrial precision-fermentation plant: a straight row of six identical vertical stainless-steel fermenters, each about 150,000 litres, five metres in diameter and eighteen metres tall, brushed insulated cladding, top-mounted agitator drives, galvanised steel platform towers with zig-zag stairs and handrails linking the vessel tops, a stainless pipe rack running along the row, a tall spray-dryer tower and a plain steel process building behind, concrete apron, empty of people, low angle wide one-point perspective,` + ` golden hour, low warm sun, long shadows, saturated but natural colour, documentary realism,` + spine. Refs: I32, I8.
- **Cost:** $0.03 (optional video $0.15).

**FC18b: the products**
- **Shot:** on a brushed stainless lab bench, under one hard window light: a glass of milk, a glass bowl of stiff white whipped egg-white foam, a pale block of fat, and a small heap of fine white protein powder. Code labels name them ("whey protein · ovalbumin · fat, made by microbes"). No people. 2.5D push.
- **Still prompt:** `on a brushed stainless-steel laboratory bench: a clear glass of fresh milk, a glass bowl of stiff glossy whipped egg-white foam, a pale cream-coloured block of fat on a small steel tray, and a neat small heap of fine white protein powder, arranged in a straight row with equal spacing, clean white laboratory wall behind, locked-off medium, single hard window light from the left, true black shadows,` + spine. Refs: TCR1 (white studio, glass) for light.
- **Cost:** $0.03.
- **Risks (FC18):** fermenters rendered as small brewery tanks; platforms that lead nowhere; fake labels on vessels; foam that looks like whipped cream from a can. The products must read as *real food*, not props.

### FC11 ★ Molten oxide electrolysis at industrial scale. L111 "…it reaches industrial scale by the mid-twenty thirties" (128.42-131.05; the shot can start ≈127.5)
- **Reality brief.**
  1. Boston Metal (Woburn, Massachusetts) commissioned its multi-anode industrial MOE cell in March 2025 and siphoned about a tonne of metal. Its demonstration plant (five larger cells, ~600 kA each, projected up to ~10 t of metal per cell per day) is due online late 2026 / 2027. Industrial scale means a potline: hundreds of identical cells in one long hall, as aluminium smelters do today (Alcoa Fjarðaál, Iceland; Hydro Karmøy, Norway).
  2. The equipment: rectangular steel-shell cells in two straight rows. Inert anodes hang from a steel superstructure, heavy aluminium busbars run between the cells, and pot-tending machines and bridge cranes ride overhead runways. Liquid iron is siphoned into a refractory ladle that the crane holds.
  3. Operators wear aluminised or flame-resistant gear and face shields. They tap from the side and never stand under the ladle (none shown).
  4. Objects: only cells, busbars, crane, ladle and the roof monitors.
  5. References: crop I16 (molten-metal light), `refs/real/steel_pour_pd.jpg`, and an Openverse CC photo of an aluminium potroom (query "aluminium smelter potroom / potline") as the content ref for the hall layout.
- **Shot:** a low wide one-point view down the potline. The cells recede to a vanishing point, a thin orange seam glows at each cell lid, and pale daylight falls from the roof monitors (cool machine). Mid-distance, the bridge crane holds a ladle while a bright stream of liquid iron pours into it (the only warm light). Video, because molten metal must move.
- **Still prompt:** `an industrial-scale molten oxide electrolysis potline that makes iron with electricity instead of coal: a very long straight hall with two rows of identical rectangular steel electrolysis cells receding to a vanishing point, heavy aluminium busbars along each row, rows of anode rods rising from each cell into a steel superstructure, a thin line of orange glow at the edge of every cell lid, in the middle distance an overhead bridge crane holds a refractory-lined ladle while a bright stream of liquid iron pours into it from a siphon pipe at one cell, a few sparse sparks, roof-monitor windows letting in pale daylight, clean concrete floor with painted walkway lines, empty of people, low angle wide one-point perspective, steel blue and graphite palette with the molten iron as the only warm light,` + spine + `, no smoke, no fog`. Refs: I16 + the potroom content photo.
- **Motion:** `the stream of liquid iron flows steadily into the ladle, faint heat shimmer above it, the orange seams on the cells flicker slightly, the crane and ladle stay perfectly still, very slow push-in down the hall, steady, no camera shake`.
- **Edit:** the code cutaway (P5-016) runs to "pilot plants" (~127.5 s), then this clip carries "industrial scale…", with a label "molten oxide electrolysis, industrial scale · in this version". The six code boxes are dropped.
- **Cost:** still $0.03 + video $0.15.
- **Risks:** the generator drifts into a blast furnace or a ladle pour from nowhere; a ladle hanging without hooks; smoke filling the hall (Geoff: no fog indoors); text on the cells. Check that the crane hook and ladle trunnions are physically connected.

### FC06 Plasma inside a tokamak. L101 "The hard parts are holding a plasma many times hotter than the Sun's core" (≈238.7-241.5, then the Hot chart)
- **Real first:**
  - Commons "Joint European Torus ICRF discharge and magnetic flux.jpg" (CC BY 3.0, EFDA-JET; queued since P4 sourcing, Commons returned 429).
  - The JET 100,000th-pulse video on gov.uk (UKAEA). Check whether the Open Government Licence covers the footage itself; EurekAlert copies say editorial-only.
  - If either clears, use it with 2.5D or as a clip. No generation.
- **Fallback, generated** (grounded in that JET photo + crop TCR9):
  - **Reality brief.**
    1. Real tokamak interiors: JET (Culham), WEST, KSTAR.
    2. The equipment: a D-shaped toroidal vacuum vessel lined with tungsten and beryllium tiles, with the divertor at the bottom.
    3. No people inside during plasma.
    4. Objects: only the tiles, diagnostic ports and divertor.
    5. Fast-camera frames show light only at the cool edge; the core is invisible.
  - **Prompt:** `the inside of a large tokamak fusion reactor during a plasma pulse: the toroidal vacuum vessel curving away left and right, walls lined with thousands of small grey tungsten tiles, the divertor slots along the floor, a faint translucent violet-pink glow only at the plasma's cool edge, the hot core invisible and dark, rectangular diagnostic ports, wide one-point perspective along the torus,` + Look B modifier `near monochrome, one cool accent` + spine.
  - **Motion:** `the faint violet edge glow flickers and pulses gently, the reactor walls do not move, very slow push-in, steady`.
- **Cost:** $0 if real; fallback $0.03 + $0.15.
- **Risks:** a "sun ball" or lightning inside the torus (physically wrong); invented machinery; walls warping in the video.

### FC07 ★ The experimental reactor. L101 "In the early twenty thirties an experimental reactor releases more than ten times…" (255.12-262.51)
- **Route: real.** ITER Organization photos or video of the tokamak pit and vacuum-vessel sector modules under assembly (Saint-Paul-lès-Durance, 2024-26). Q = 10 is ITER's design goal, so this is the true "kind of machine".
  - Licence: ITER images are free for educational and informational use with "© ITER Organization". Any other use needs clearance from the Communication Office, so we **ask by email** (free); iter.org is blocked from this sandbox.
  - 2.5D on the still (or the clip, if one is offered) for ~3.5 s, labelled "ITER, France, under assembly · design goal: 10× gain". Then the existing Gain chart builds on "more than ten times".
- **Fallback:** the generated FC06 interior, re-graded, with the chart.
- **Cost:** $0.
- **Risk:** the licence takes time, so ask now.

### FC08 ★ First fusion power plants under construction. L101 (262.56-268.84, + 2 s tail)
- **Reality brief.**
  1. STEP Fusion, West Burton, Nottinghamshire (UK Fusion Energy): a spherical tokamak about 10 m across, ~100 MW net. Construction starts ~2030, operation ~2040, on a former coal station site with its existing 400 kV grid connection. Also Helion Orion (Malaga, Washington; site work since July 2025) and CFS ARC (Chesterfield County, Virginia; early 2030s).
  2. The equipment: a massive reinforced-concrete reactor building (the bioshield) rising in formwork, the steel frame of a turbine hall, luffing tower cranes, laydown yards with precast segments, the existing substation and pylons.
  3. Crews in hi-vis are too small to see at this distance.
  4. Objects: no cooling towers (it would read as coal or fission) and no domes.
  5. References: UKFE concept renders (reference only), crops G7 (pylons in mist), DC2 (campus under construction), S1 (aerial with a tower).
- **Shot:** an extreme wide aerial at sunrise from ~300 m, layered mist in the Trent valley, the river glinting. The building is half-built with cranes still. Pylons lead away, which rhymes with P4-002. 2.5D slow aerial drift (mist layers in code); optional video.
- **Still prompt:** `a fusion power plant under construction on the cleared site of a demolished coal power station beside a wide river in flat English farmland: a large cylindrical reinforced-concrete reactor building about sixty metres across with its walls half-built, formwork and rebar at the top, the steel frame of a long turbine hall beside it, three tall luffing tower cranes, laydown yards with stacked steel and precast concrete segments, an existing high-voltage substation with transmission pylons leading away across the fields, no cooling towers, no domes, extreme wide aerial at sunrise from 300 metres, layered dawn mist lying in the valley,` + Look A modifier + ` with warm low sun on the concrete,` + spine. Refs: G7, DC2.
- **Motion (optional):** `very slow aerial drift to the right, mist moves slowly across the fields, the cranes stay still, steady, no camera shake`.
- **Cost:** $0.03 (optional video $0.15).
- **Risks:** fission-plant clichés (domes, cooling towers); malformed cranes; a stadium-like ring. The caption names the real model: "after STEP, West Burton (UK) · illustration".

### FC09 ★ A special economic zone at a deepwater port. L105-107 (≈29-39.1)
- **Reality brief.**
  1. Real zones: Tanger Med (Morocco: port plus industrial zones, a Renault plant), Lingang Special Area (Shanghai; Tesla Giga Shanghai built in under a year), Duqm SEZ (Oman), Jebel Ali Free Zone.
  2. The equipment: deepwater berths with ship-to-shore gantry cranes; a rectilinear grid of large identical portal-frame factory halls with white roofs and rooftop solar; the newest halls still bare steel frames with crawler cranes; a substation, a solar field with a battery yard, an HV line, truck yards.
  3. No people visible at this scale.
  4. Objects: only port, factory, power and road elements.
  5. References: Commons "PortofTangerMed1.jpg" (queued), crops DC3 (campus aerial) and G7 (light).
- **Shot:** an extreme wide aerial at golden morning from ~600 m. The quay with berthed ships sits in the foreground-left. Behind it a grid of ~20 white-roofed halls, the far rows still steel frames, then the solar field and substation, with the horizon in haze. This plays on "What those zones build first is more factories". The current port clip stays on "special economic zones…" if the timing needs it.
- **Still prompt:** `a special economic zone at a deepwater port seen from high above: a long straight quay with three berthed container ships and a row of ship-to-shore gantry cranes in the foreground left, behind it a precise rectilinear grid of about twenty large identical new factory halls with white roofs covered in solar panels, the farthest row still bare steel frames with crawler cranes beside them, wide straight roads and truck yards between the blocks, beyond them a large solar field, a battery yard and a high-voltage substation with a transmission line leaving toward the horizon, dry hills behind, extreme wide aerial at golden morning from 600 metres,` + Look E modifier (no people) + spine. Refs: DC3, G7.
- **Motion (optional video):** `very slow aerial push-in, steady, ships and cranes still, no camera shake`.
- **Cost:** $0.03 (optional video $0.15).
- **Risks:** a generic city skyline; irregular or curved buildings; ships at the wrong scale against the cranes; text on the roofs.

### FC23 ★ The south-pole base becomes an industry. L119 "In this version those bases start an industry" (273.46-≈276.5; the wells chart follows)
- **Reality brief.**
  1. NASA's Artemis Base Camp concept (2020): Shackleton crater rim and the connecting ridge. China's ILRS (2035).
  2. The equipment: rigid or inflatable habitat modules under regolith berms for radiation shielding; tall vertical solar array masts (NASA VSAT, Honeybee LUNARSABER, ~10-20 m) that catch the sun at ~1.5° elevation; a lander on a cleared pad behind a blast berm; a pressurised rover.
  3. No astronauts in the shot.
  4. Objects: only base hardware; no domes, no greenhouses.
  5. References: crop SAS6 (lunar terminator light), SAS4 (hardware), and an LRO NAC image of the Shackleton rim (PD) as the terrain content ref. The NASA "Moon Base" trailer in `assets/broll/P5/` has burned-in titles, so it is a reference only.
- **Shot:** low-angle wide from ~2 km. Horizontal sunlight; every boulder throws a shadow hundreds of metres long; the crater interior is pure black. Earth is a thin crescent low on the horizon (near side). Black sky, no stars. 2.5D lateral drift (boulders, base, far rim as layers), with code-added faint regolith glints.
- **Still prompt:** `the first permanent base on the rim of Shackleton crater at the Moon's south pole: two long cylindrical habitat modules half-buried under grey regolith berms, a line of tall vertical solar-array masts about twenty metres high catching horizontal sunlight, a tall lander on a flat cleared landing pad far behind a low regolith blast wall, a small pressurised rover with large wheels, the sun just above the horizon so every boulder throws a black shadow hundreds of metres long, the crater interior in total black shadow, pure black sky with no stars, the Earth low on the horizon as a thin bright crescent, low angle wide, hardware tiny against the terrain,` + Look A modifier + spine. Refs: SAS6, SAS4 + the LRO terrain photo.
- **Cost:** $0.03.
- **Risks:** stars in the sky; blue haze or atmosphere; Mars-red colours; sci-fi domes; overhead sun (wrong at the pole); an Earth that is too large or high in the sky.

### FC24 Oxygen and iron from lunar soil. L119 (281.94-285.12)
- **Reality brief.**
  1. ESA/Metalysis molten-salt electrolysis prototype at ESTEC (2020: oxygen plus a metal-alloy by-product from regolith simulant); Blue Origin's "Blue Alchemist" molten-regolith electrolysis (2023); NASA CaRD carbothermal demo (2024); excavation by NASA RASSOR counter-rotating bucket drums.
  2. A tracked or wheeled excavator tips regolith into the hopper of a box-shaped reactor module with white radiator panels. Spherical oxygen tanks sit in a row; dark iron-rich ingots are stacked on a pallet.
  3. Remote-operated, no people.
  4. Objects: only those units plus cables to the solar masts.
  5. References: the existing real RASSOR clip (shape of the drums), SAS6, and the ESA prototype photos (reference; licence to check).
- **Shot:** a medium-wide at ground level, the same light as FC23 (it reads as the same base). 2.5D with code dust falling from the bucket.
- **Still prompt:** `a lunar oxygen and iron plant at the Moon's south pole: a low wheeled excavator with two counter-rotating bucket drums tipping grey regolith into the hopper of a box-shaped reactor module with white radiator panels, a row of four spherical oxygen storage tanks beside it, a small stack of dark metal ingots on a pallet, power cables running back toward tall solar-array masts, horizontal sunlight, long black shadows, pure black sky, medium wide at ground level,` + Look A + spine. Refs: SAS6, SAS4.
- **Option:** keep the real RASSOR (honest "today, on Earth") if Geoff prefers real here.
- **Cost:** $0.03.
- **Risks:** ingots glowing like lava; the excavator turning into a Mars rover; text on the tanks.

### FC25 ★ Lunar mass driver. L119 (285.26-292.14)
- **Reality brief.**
  1. The mass driver: Mass Driver 1, a real prototype built by Kolm and O'Neill at MIT in 1977, and the NASA Ames 1975 summer-study designs. Lunar escape speed is 2.4 km/s; at ~1,000 g that needs a ~300 m acceleration section, and lower g needs a few km.
  2. A dead-straight guideway of drive coils on low pylons, fed by solar arrays and capacitor banks, with a loading station that fills the payload buckets.
  3. No people.
  4. Objects: only the track, the coils, the power plant and the loader.
  5. References: NASA Ames AC75-1086 art (Rick Guidice, PD), crops SAS6 and SAS4; the current `p5/massdriver.jpg` for the composition.
- **Shot:** a one-point view along the track to the vanishing point on a flat mare plain at the pole region. Low raking sun; Earth low on the horizon off the line of fire. The code capsules stay (payloads at 2.4 km/s would really be invisible; the code shows them as small streaks).
- **Still prompt:** `a lunar mass driver: a perfectly straight electromagnetic launch track several kilometres long running to the vanishing point across a flat grey lunar plain, a continuous guideway of ring-shaped drive coils mounted on low steel pylons, the track rising very slightly at its far end, a loading station with a regolith hopper at the near end, a field of solar panels and rows of capacitor housings beside the track, low raking sunlight, long black shadows, pure black sky without stars, the Earth small and low on the horizon to one side, wide one-point perspective from two metres above the regolith,` + Look A + spine. Refs: SAS6, SAS4 (+ the Ames PD art).
- **Cost:** $0.03. Update the `RAIL` pixel coordinates in P5 shots after regeneration.
- **Risks:** a curved track; coils of uneven size; a sci-fi city; atmosphere or haze.

### FC26 ★ An orbital tug at a propellant depot. L119 (292.42-297.58)
- **Reality brief.**
  1. Real tugs: Northrop Grumman MEV-1 (docked with Intelsat 901 in 2020), Impulse Space Mira, D-Orbit ION. Depots: ULA's ACES/CIS-Lunar concept, NASA cryogenic fluid management demos, Orbit Fab, and SpaceX's planned ship-to-ship propellant transfer for HLS.
  2. The depot is a long cylindrical cryogenic tank stack in white multi-layer insulation, with a sunshield, radiators and docking ports. The tug is a compact stage with one engine bell, two solar wings and a docking adapter.
  3. No crew.
  4. Objects: only those two craft.
  5. References: crops SAS7 and SAS4 (hard sun, black space), SAS1 (limb).
- **Shot:** medium-wide; hard sun from the left; Earth's limb across the lower third with its thin blue atmosphere. The depot lies on the diagonal and the tug is ~30 m away, closing on the docking port. Video: a slow approach, with Earth drifting beneath.
- **Still prompt:** `in low Earth orbit, a reusable orbital tug approaching a propellant depot: the depot a long cylindrical stack of cryogenic tanks wrapped in white multi-layer insulation with a flat sunshield, folded radiator panels and a docking port at one end, the tug a compact stage with a single engine bell, two rectangular solar wings and a docking adapter on its nose, thirty metres apart and aligned, hard sunlight from the left, the curved limb of the Earth with a thin blue atmosphere across the lower third, black space, medium wide,` + Look A + spine. Refs: SAS7, SAS4.
- **Motion:** `the small spacecraft moves slowly and steadily toward the docking port of the large depot, the Earth below drifts slowly from right to left, steady camera, no camera shake, no thruster flames, no sparks, no explosions, subtle natural motion only`.
- **Cost:** still $0.03 + video $0.15.
- **Risks:** a Dragon or shuttle look-alike (the current still); flames and lens flares; parts morphing in the video; the Earth at a wrong scale.

### FC27 ★ Robots clear debris. L119 (297.66-301.02)
- **Real first:**
  - Astroscale's ADRAS-J photo of the spent H-IIA upper stage (11 m × 4 m) taken in orbit in 2024 (Astroscale / JAXA). No licence is published, so **ask for permission**.
  - If granted: 1.5 s of the real photo ("today: inspection"), then the generated capture.
- **Generated still.**
  - **Reality brief.**
    1. Astroscale ELSA-d (2021 magnetic capture demo), ADRAS-J (2024 inspection), ADRAS-J2 (robotic-arm capture, planned ~2027); ClearSpace.
    2. A box-shaped servicer with solar wings extends a three-joint arm to grasp the engine-nozzle ring of a derelict upper stage.
    3. No crew.
    4. Objects: only the two objects.
    5. References: SAS4 and SAS7 crops, plus the ADRAS-J photo (reference).
  - **Prompt:** `in orbit above the daylit Earth, a servicing satellite captures a derelict rocket upper stage: the spent stage an eleven-metre white cylinder with faded, scuffed insulation and an engine nozzle at one end, slowly tumbling; the servicer a box-shaped spacecraft with two solar wings extending a three-jointed robotic arm whose gripper closes on the ring around the engine nozzle, hard sunlight, black space above the Earth's limb, medium wide,` + Look A + spine.
- **Cost:** $0.03 (real photo $0).
- **Risks:** arms with extra joints; grippers like hands; a junkyard cloud of debris (debris is sparse). Motion is 2.5D only, since the arm would deform in video.

### FC28 ★ The solar-power satellite. L119 (≈301.1-305.74)
- **Reality brief.**
  1. Caltech SSPD-1 / MAPLE (2023: beamed microwave power in orbit and detected it on Earth); JAXA OHISAMA (2025 demo); ESA SOLARIS study; Space Solar CASSIOPeiA; NASA OTPS study (2024).
  2. A flat demonstrator tens of metres across: a square array of tiles on deployable booms, solar cells on the sun side, a phased-array transmitter facing Earth.
  3. No crew.
  4. Objects: the array only. The microwave beam is invisible, so the code draws it as a faint labelled line, as now.
  5. References: crop SAS1 (solar arrays at the limb).
- **Shot:** from beside and below. The array catches hard sun; Earth's dawn terminator lies below. 2.5D; the existing code beam and receiver ring are kept.
- **Still prompt:** `a space solar power demonstration satellite in orbit: a flat square array about sixty metres across made of thousands of identical thin tiles held taut on four deployable booms, the sun-facing side dark blue solar cells catching hard sunlight, the Earth-facing side a grid of small transmitter antennas, below it the curve of the Earth at the dawn terminator with city lights on the night side, black space, wide,` + Look A + spine. Refs: SAS1.
- **Cost:** $0.03.
- **Risks:** a visible "death ray" beam (don't); the ISS look; tiles that don't tile.

### FC36 Robots assemble a telescope in orbit. L143 (140.92-≈144.0)
- **Reality brief.**
  1. NASA iSAT study (2019-21: robotic assembly of a 20 m segmented telescope); the Habitable Worlds Observatory (2040s; designed for robotic servicing; it is "the telescope to study the air of planets"); JWST's 18 hexagonal segments (1.32 m).
  2. A truss-mounted robot arm on a rail places a hexagonal segment onto a partly filled segmented primary.
  3. No crew.
  4. Objects: only mirror, truss and arm.
  5. References: TCR13 (arm form), SAS4 (truss in hard light).
- **Shot:** a wide of the mirror at ~70% filled, with one gap. The arm holds the next segment just above it. Hard sun from the side, black space. 2.5D, with a code glint crossing the segments. Dextre (real, "today") can stay before it if the timing allows (Geoff's call).
- **Still prompt:** `a large segmented space telescope being assembled in orbit by robots: a primary mirror of silver hexagonal segments about twenty metres across, roughly two thirds complete with a few gaps, mounted on a dark composite truss, a long white robotic arm riding a rail on the truss holds one more hexagonal mirror segment just above its gap, hard sunlight from the side, black space, wide,` + Look A + spine. Refs: SAS4, TCR13.
- **Cost:** $0.03.
- **Risks:** pentagon or round segments; the JWST sunshield copied; arms with hands.

### FC37 Interstellar probe. L143 (167.68-175.48)
- **Reality brief.**
  1. Johns Hopkins APL Interstellar Probe study (2021).
  2. A large high-gain dish, two RTGs on booms, a magnetometer boom; like New Horizons, but bigger.
  3. –
  4. The probe only.
  5. Reference: crop SAS4; the current `p7/probe` composition.
- **Prompt:** `a deep-space interstellar probe seen small in the frame: a large white high-gain dish antenna about five metres across, a compact body with gold foil, two cylindrical radioisotope generators on short booms and a long thin magnetometer boom, lit hard from behind by the distant Sun, a small brilliant point of light in black space, wide,` + Look A + spine.
- **Cost:** $0.03. **Risk:** it turns into Cassini or Voyager again; check the RTG count and boom.

### FC14 A future desert coast: desalination + greenhouses. L113 "At the new price, coastlines from North Africa to the Gulf…" (≈191.3-199.21)
- **Reality brief.**
  1. Taweelah RO plant (Abu Dhabi, ~900,000 m³/day, partly solar); Sorek 2 (Israel); Sundrop Farms (Port Augusta: greenhouses on desalinated seawater); Almería.
  2. Long low RO halls on the shore with an intake jetty and brine outfall, a PV field inland, and blocks of multi-span greenhouses.
  3. None in shot.
  4. –
  5. References: Commons "The sea of greenhouses, Almería.jpg" (queued), crops DC3 and C5.
- **Shot:** an extreme wide aerial at golden hour. A straight desert coastline: the desal plant on the shore, then the solar field, then greenhouse blocks spreading across bare sand, half the land still bare (the change is under way). Almería (real) moves to "Farmers in southern Spain…".
- **Prompt:** `a desert coastline in North Africa seen from high above at golden hour: on the shore a large reverse-osmosis desalination plant of long low white halls with a straight intake jetty into the sea, inland a large field of solar panels, and beyond it neat rectangular blocks of white multi-span greenhouses spreading across bare sand, half the coastal plain still empty desert, straight roads and water pipelines between them, extreme wide aerial,` + Look E (no people) + spine. Refs: DC3, C5.
- **Cost:** $0.03. **Risks:** a resort town; random lakes; greenhouses as solar panels.

### FC15 High-speed rail laid by machines. L115 (199.86-≈203.6)
- **Real first:**
  - Commons "Track-Laying machine CPG500.jpg" (China's high-speed track-layer; queued), or the SLJ900 bridge-girder launcher (Commons search).
  - 2.5D with the label "today: crewed · in this version: robotic, thousands of km a year". No generation.
- **Fallback prompt:** `a high-speed railway under construction across flat farmland at dawn: a long yellow track-laying train placing new rails on a straight concrete slab track that runs to the vanishing point on a low viaduct, overhead catenary masts already standing in a row, no people,` + Look E + spine. Refs: I6, I13.
- **Cost:** $0 (fallback $0.03).

### FC16 Robotic shipyard, nuclear cargo ships. L115 (≈203.6-208.30)
- **Real first:**
  - An aerial of a large dry dock (HD Hyundai Ulsan or Samsung Geoje; Commons search).
  - US Navy PD "Gerald R. Ford under construction" exists, but it is a warship: wrong for "cargo".
- **Generated, if no real fits.**
  - **Reality brief.**
    1. HD KSOE and Core Power's studies of a container ship with a small modular reactor (MSR); robotic welding lines in Korean yards.
    2. Dry dock, Goliath gantry crane, prefabricated hull blocks.
    3. Workers in hi-vis too small to see.
    4. –
    5. References: crops I9 and I5 (hull at golden hour), I1.
  - **Prompt:** `a giant shipyard dry dock seen from above at golden morning: a nearly complete 300-metre container ship hull in the flooded-ready dock, a huge red Goliath gantry crane spanning the dock lifting a prefabricated hull block, rows of prefabricated blocks on the quay, no people visible,` + Look E + spine.
- **Label:** "cargo ships on small reactors · in this version".
- **Cost:** $0.03. **Risk:** the crane spans and hook physics; text on the hull.

### FC12 Cement without fossil-fired kilns. L111 (131.16-134.46). Truth fix
- **Real first:** Sublime Systems' electrochemical cement plant (Holyoke, Massachusetts) or Brimstone (Oakland) press photos. Ask for permission; else Commons.
- **Fallback, generated:** an electrolyser hall making lime-free cement: rows of electrolyser stacks and a conveyor to a silo. (Prompt to be written once the real source is checked; reality brief needed.)
- **Interim:** do not keep the conventional kiln photo under that label. At minimum, change the caption to "today's kilns".

### FC33 (optional) DAC "long walls of giant fans" (167.51-171.67)
The current Climeworks-style still is acceptable. Optional regenerate after 1PointFive Stratos (Ector County, Texas; Carbon Engineering air contactors: long walls with a fan array along the top). $0.03.

### FC34 Rock weathering
Being designed by another agent. Listed only.

---

## 3. Top 12 by impact (where a viewer most wants the glimpse)
| Rank | Clip | Why | Route | Cost (expected) |
|---|---|---|---|---|
| 1 | FC20 meat as meat | The single most "future" object an audience can picture; Geoff asked for it | still + video | $0.18 |
| 2 | FC19 bioreactor hall | Scale: the factory that replaces the farm | still (+opt video) | $0.03 |
| 3 | FC18 precision fermentation (plant + products) | "Real dairy proteins… no animal" needs to be seen | real CC0 + 2 stills | $0.06 |
| 4 | FC11 MOE potline | Steel without coal, an industrial hero shot | still + video | $0.18 |
| 5 | FC08 fusion plant under construction | The film's energy payoff; currently a stock pylon | still (+opt video) | $0.03 |
| 6 | FC07 + FC06 experimental reactor and plasma | The Q > 10 moment | real ITER/JET (ask) | $0 (fallback $0.18) |
| 7 | FC23 south-pole base | The opening of space industry | still | $0.03 |
| 8 | FC25 mass driver | The iconic "no rockets" image | still (+code) | $0.03 |
| 9 | FC26 tug and depot | Orbital logistics; the current still is wrong | still + video | $0.18 |
| 10 | FC27 debris capture | Currently dots; a real precedent exists | still (+real photo, ask) | $0.03 |
| 11 | FC28 space solar power | Closes Part Five's space sentence | still (+code beam) | $0.03 |
| 12 | FC09 zone at a deepwater port | The engine of Part Five ("more factories") | still (+opt video) | $0.03 |
Next in line: FC36 orbital telescope assembly, FC14 future coast, FC24 lunar O₂ plant, FC15/16 rail and shipyard (real first), FC37 probe.

## 4. Cost
| Set | Stills | Videos | Expected | Worst case (caps) |
|---|---|---|---|---|
| Top 12 (13 stills incl. FC18b; videos FC20, FC11, FC26) | $0.39 | $0.45 | **≈ $0.85** | $1.30 + $0.75 = **$2.05** |
| + optional videos FC08, FC09, FC18a, FC19, FC06 fallback | – | $0.75 | +$0.75 | +$1.25 |
| + all others (FC12, FC14, FC15/16 fallbacks, FC24, FC33, FC36, FC37) | $0.27 | – | +$0.27 | +$0.90 |
| **Everything** | | | **≈ $1.9** | **≈ $4.2** |
Fal spend logged so far is about $4 of the $20 target, so everything fits. Run in batches of ≤5 (money rule), each after Geoff's OK on its reality briefs. Log every call in `ledger/generations.csv`.

## 5. Decisions needed from Geoff
1. **Meat form:** a thick marbled steak (the late-2030s goal; caption "illustration: whole cuts are the goal; today's products are mostly minced or thin") seared in a pan as a 5 s video (FC20), and/or the raw cut on the plant's QA bench (FC20a)?
2. **Clearances to request (free, by email):** ITER Communication Office (tokamak assembly footage/photos for a monetised YouTube film); Astroscale (ADRAS-J debris photo); UKAEA (JET 100,000th-pulse video; check OGL); Sublime Systems or Brimstone (cement plant photos). Who sends them: Geoff, or a drafted email?
3. **Video clips** (each still needs his yes first): FC20 sizzle, FC11 molten iron, FC26 docking (core); FC08, FC09, FC18a, FC19, FC06 (optional; 2.5D otherwise).
4. **No generated people anywhere** in these clips (scale from stairs, cranes, doors). Confirm.
5. **Timing changes** (later, in code): L119, where the base takes ~3 s from the wells chart; L113, where Almería moves earlier and the future coast follows; L111, where the six code cells are dropped for the potline; L117, which recuts to microbe → tanks → plant → products → hall → meat → animals.
6. **FC12 cement:** the current photo shows a conventional kiln works under "cement without fossil-fired kilns". Fix it now (caption) or wait for a real source?
7. **SAI aircraft (FC32):** keep the real ER-2 (recommended), or a generated future aerosol lofter?

Sources checked for this plan: Vow Andromeda (Wikipedia, AAP, FoodNavigator 2025); Liberation Labs/Bioindustries Richmond (Manufacturing Dive, Food Business News); Boston Metal industrial cell (MIT Technology Review, 12 Mar 2025); Helion Orion (World Nuclear News, 30 Jul 2025); STEP / UK Fusion Energy (gov.uk, Physics Today); ITER terms of use (iter.org/terms); EUROfusion/JET image terms (EurekAlert listings); ESA oxygen plant (esa.int, 2020); Astroscale ADRAS-J (astroscale.com, JAXA press 2024).
