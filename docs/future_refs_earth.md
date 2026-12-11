# Earth-side future clips: reference packs (11 Dec 2026)

Companion to `docs/future_clips_plan.md` (clip IDs FCxx are the same). **Research only.** Nothing has been generated, rendered or edited, and nothing in `motion/` or `script/` was touched. Every still still needs Geoff's OK on its reality brief, then still → STOP → video only on his yes (CLAUDE.md protocol 7).

**How this was researched.** Web search for facts (white papers, official pages, trade press). This sandbox can only download from Wikimedia Commons (heavily rate-limited), arXiv, NASA and energy.gov, so company sites, iter.org, gov.uk, Dezeen, GeekWire, GFI etc. are **cited, not downloaded**. Saved files sit in `refs/future/<clip>/` with a `SOURCES.txt` in each (title, author, licence, page). Downloads are reference data only; nothing in them was executed.

**Licence key.** `ON-SCREEN OK` = CC0 / PD / CC BY / CC BY-SA (credit in the end card). `ASK` = press-kit or "editorial / educational use" terms: a monetised YouTube film needs written clearance. `REF ONLY` = all rights reserved, NC or ND, or unknown: inspiration, never in the film.

**Common generation rules** (from the plan, unchanged): Seedream 5.5 edit at $0.03 with 1–2 `refs/crops/` tiles as style refs, then `tools/gen/match_look.py` at strength 0.5 against the same crops; max 2 retries, so ≤ $0.09 against the **$0.10 per still shot** cap. Video = HappyWan i2v 5 s 720p (~$0.13) + RIFE/upscale/grade (~$0.02) = $0.15, one retake allowed inside the **$0.25 per video shot** cap. No generated people (scale from stairs, 1.1 m handrails, doors, vehicles, cranes). Caption every generated picture "illustration · in this version", plus the real project it is modelled on.
- **SPINE** (outdoor): `cinematic still, deep blacks, single hard light source, strong shadow shapes, precise symmetrical composition, generous negative space, high dynamic range, fine film grain, 35mm anamorphic, no text, no logos`
- **INTERIOR spine**: `cinematic still, clean bright industrial interior, one hard key light from high clerestory windows, true black shadows, precise symmetrical one-point composition, high dynamic range, fine film grain, 35mm anamorphic, no people, no text, no logos, no fog`
- Look modifiers per `docs/05_prompt_templates.md` (A, B, E; E is used **without** its "people in hi-vis" clause).

---

## 0. Summary: what real material could replace generation

| Clip | Line · time (Part s) | Strongest real source found | Licence | Replace generation? |
|---|---|---|---|---|
| FC07 experimental reactor | L101 · 255.1–262.5 | ITER construction photos on Commons by Oak Ridge National Laboratory (US ITER): tokamak & plant systems 2016, construction 2018, aerial 2017 | **CC BY 2.0 (confirmed)** | **Yes: real ITER on screen, no clearance needed** (credit ORNL / US ITER) |
| FC06 plasma | L101 · 238.7–241.5 | JET ICRF discharge (Commons, **CC BY 3.0 confirmed**); W7-X torus hall and vessel segment (Commons, **CC BY-SA 3.0/4.0 confirmed**) | ON-SCREEN OK | **Yes** |
| FC15 rail | L115 · 199.9–203.6 | Commons "Track-Laying machine CPG500.jpg" (Dwifa Bagaskoro S A) | **CC BY-SA 4.0 confirmed** | **Yes** (today's machine, labelled) |
| FC19/FC20 cultivated meat | L117 · 235.9–240.6 | GFI Cultivated Meat Image Library (CC BY 4.0, company-contributed) | ON-SCREEN OK per image | Partly: a real "today" product or vessel shot; the scaled hall still needs generation |
| FC33 DAC | L131 · 167.5–171.7 | Climeworks Mammoth / 1PointFive Stratos press images | ASK | Optional; current still is acceptable |
| FC32 SAI lofter (new) | L129 · 108.8–116.9 (P6) | NASA ER-2 PD photos (saved) + Smith & Wagner 2018 SAIL figure (CC BY) | ON-SCREEN OK | No: Geoff wants a generated future lofter; the real ER-2 and the CC BY SAIL drawing are refs (or a 1.5 s "today" insert) |
| FC16 shipyard | L115 · 203.6–208.3 | Commons "Hyundai Heavy Industries Ulsan Shipyard from Jujeon Beacon Mound - 2023-07-24.jpg" (Wvdp) | **CC0 confirmed** | Maybe: real Ulsan yard as "today", then the generated dock if Geoff wants the nuclear ship |
| FC11 MOE, FC12 cement, FC18 PF plant, FC08 fusion plant, FC09 SEZ, FC14 coast | — | Only press images (Boston Metal, Sublime, Liberation, STEP/AL_A, Tanger Med) | ASK / REF ONLY | **No**: these are "in this version" scale-ups; generate |

Cost if every Earth still below is generated once (expected) and at the caps (worst): see §15.

---

## 1. FC19 ★ Cultivated-meat bioreactor hall
L117 "Meat grown from animal cells…" (235.88 s →). Folder: `refs/future/fc19_bioreactor_hall/`

### 1.1 White papers, technical reports, design studies
| Title | Org · year | URL | Visual facts we can use |
|---|---|---|---|
| TEA of Cultivated Meat (Report 190254, + Nov 2021 corrigendum) | CE Delft for GFI · 2021 | https://gfieurope.org/wp-content/uploads/2022/04/CE_Delft_190254_TEA_of_Cultivated_Meat_FINAL_corrigendum.pdf | Hypothetical commercial plant: **10,000 t of ground meat a year** (2030 basis). GFI's follow-up: each production line = one **10,000 L stirred tank + four 2,000 L perfusion bioreactors**; a factory hosts **~2.3 million L** of culture volume → a hall of many identical lines, not one giant tank. |
| Cultured meat LCA/TEA technical summary | GFI · 2021 | https://gfi.org/wp-content/uploads/2021/03/cultured-meat-LCA-TEA-technical.pdf | Same model; notes it excludes purpose-built cultivators and media recycling (future plants look less like pharma). |
| Scale-up economics for cultured meat (Humbird) | Biotechnol. Bioeng. · 2021 | https://pubmed.ncbi.nlm.nih.gov/34101164/ | Shear, oxygen transfer and growth rate cap practical vessel size: supports "many identical mid-size vessels" over one monster tank. |
| Risner et al., preliminary TEA (seed train + **20,000 L** continuous stirred bioreactors) | Foods (open access) · 2021 | https://pmc.ncbi.nlm.nih.gov/articles/PMC7821941 | Flowsheet: seed train of smaller vessels feeding a row of 20,000 L production vessels. |
| Cell growth modelling review for cultivated meat | GFI · Nov 2025 | https://gfi.org/resource/cell-growth-modeling-review-for-cultivated-meat-production/ | Context only (no layout). |
| Real plants: GOOD Meat × ABEC (10 × **250,000 L** vessels planned, "about four storeys tall", 2022; status unknown) | FoodDive · 2022 | https://www.fooddive.com/news/eat-just-cell-based-cultivated-meat-commercial-scale-facility-bioreactor/624315/ | The "big" end of the scale; renderings show vessels four storeys tall. |
| Vow Factory (Sydney) and "Andromeda" | AgFunderNews · 2023–25 | https://agfundernews.com/vow-unveils-southern-hemispheres-largest-cultivated-meat-facility-plans-singapore-launch | A ~**15,000 L, "30-foot-tall" tank**; vessels named after characters; Factory 2 = 100× Factory 1. |
| UPSIDE Foods EPIC, Emeryville | FoodProcessing / Stantec · 2021 | https://www.stantec.com/en/projects/united-states-projects/u/upside-foods-engineering-production-innovation-center.html | 53,000 sq ft; cultivation rooms **visible through glass from an amphitheatre**; "looks similar to a beer brewery lined with bioreactors". Justifies a glazed side wall as our light source. |
| Believer Meats, Wilson NC | NCBiotech · 2025 | https://www.ncbiotech.org/news/believer-meats-completes-wilson-manufacturing-facility-receives-fda-no-questions-letter | 200,000 sq ft; bioreactors by GEA (stainless, food/pharma style). |
| Pharma analogue: Samsung Biologics Plant 3 | Samsung · 2018 | https://samsungbiologics.com/about/bio-campus1 | **12 × 15,000 L stainless** vessels in one hall (180 kL): the best real picture of "a row of identical big stainless bioreactors". |

**Visual facts for the prompt.** Vertical jacketed stainless vessels, 15,000–20,000 L (≈9 m overall), passing up through a steel-grating mezzanine with the domed heads and top-drive agitator motors above it; steam-in-place valve clusters at the bottom outlets; hard-piped stainless manifolds; white sandwich-panel walls, pale epoxy floor with drains. People: white food-GMP gowning (coverall, hood, boots), sampling at sterile ports; nobody near a vessel during sterilisation. Big vessels are seen from the mezzanine, so the hero angle is **at mezzanine level, looking along the domed tops**.

### 1.2 Official renders, diagrams, photos
| Item | URL | Licence | Use |
|---|---|---|---|
| **GFI Cultivated Meat Image Library** (contributed by companies; credit format "Photo by Ivy Farm, GFI's Cultivated Meat Image Library, CC BY 4.0") | https://gfi.org/media/cultivated-meat-media-kit/ · https://gfi.org/blog/cultivated-meat-photos | **CC BY 4.0** per image (check each) | ON-SCREEN OK. Not downloadable from here (gfi.org blocked). **Best lead of this pack:** may hold real vessel and product photos. |
| Commons Category:Cultured meat | https://commons.wikimedia.org/wiki/Category:Cultured_meat | per file | Search pending (see `SOURCES.txt`). |
| GOOD Meat/ABEC 250,000 L rendering | FoodDive link above | all rights reserved | REF ONLY (scale). |
| Samsung Biologics Plant 3 hall photos | samsungbiologics.com media | all rights reserved | REF ONLY (layout). |

### 1.3 Inspo frames (look: scale, light, lens)
1. Samsung Biologics Plant 3 production hall (row of 15 kL stainless vessels through a mezzanine): https://samsungbiologics.com/about/bio-campus1
2. UPSIDE EPIC cultivation room seen through the viewing glass (Stantec project page): link above.
3. Crop **I17 / I18** (stainless process plant, mezzanines and pipe runs in hard daylight) and **I32** (sunlit stainless tank and ladder): our own look.
4. Vow tank ("30-foot") at AgFunderNews: link above.

### 1.4 Generation breakdown (not executed)
**Reality brief (5 lines)**
1. Cultivated-meat production at scale: lines of identical stirred-tank bioreactors (CE Delft/GFI model: 10,000 L + perfusion vessels per line, ~2.3 M L per plant); real halls at Vow (Sydney), UPSIDE EPIC (Emeryville), Believer (Wilson NC).
2. Vertical jacketed stainless vessels on legs set through a steel-grating mezzanine; top-drive agitators on the domed heads; sterile valve clusters below; hard-piped manifolds to media-prep and CIP skids.
3. Operators in white food-GMP gowning sample at sterile ports from the mezzanine; nobody touches a vessel during steam sterilisation (none shown).
4. Only vessels, grating, handrails, stairs, piping, a glazed viewing wall, epoxy floor. No robots, no screens, no lab benches.
5. Refs: Samsung Plant 3 and UPSIDE EPIC photos (reference only); GFI library (CC BY) if a vessel photo exists; crops I17, I32.

**Still prompt (exact).**
`a cultivated-meat production hall seen from the steel-grating mezzanine: two straight rows of eight identical vertical stainless-steel bioreactors, each about 20,000 litres, rising up through the mezzanine so that their domed tops stand about three metres above the grating, each dome with one top-mounted agitator motor, a round sight glass and a small sterile valve cluster, brushed stainless cladding, a straight central walkway of grating with 1.1-metre handrails running between the rows to a plain steel door at the far end, hard-piped stainless manifolds along both side walls, white sandwich-panel walls, one long glazed viewing wall on the right letting in low morning sun that rakes across the domes, food-grade clean and empty, wide one-point perspective down the walkway from 1.6 metres height,` + INTERIOR spine + `, no robots, no screens`
- Style refs: crops **I17** (process mezzanine) + **I32** (sunlit stainless). Content ref (optional, needs licence check first): one GFI CC BY vessel photo.
- Motion (only if Geoff picks video over 2.5D): `very slow push-in along the mezzanine walkway, steady, no camera shake, sunlight reflections slide slowly across the stainless domes, nothing else moves, no people, no steam`
- **Negative cues / what generators get wrong:** vessel counts drift (7 vs 8) and neighbouring tanks melt together; brewpub scale (copper, small); hospital-lab benches and microscopes; glowing pink liquid in glass tanks (sci-fi cliché: real vessels are opaque stainless); invented gauges with fake text; curved sci-fi halls; added people or robots. Check every vertical and the handrail height against the door.
- **Cost:** still $0.03 (cap $0.10); optional video $0.15 (cap $0.25).

---

## 2. FC20 ★ Cultivated meat shown as meat
L117 "…reaches the price of farmed meat in the late twenty thirties" (≈238.3–240.6, may hold to ~242.5). Folder: `refs/future/fc20_meat/`

### 2.1 Papers and facts
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| Kang et al., "Engineered whole cut meat-like tissue by the assembly of cell fibers using tendon-gel integrated bioprinting" | Nature Communications (open access, CC BY) · 2021 | https://doi.org/10.1038/s41467-021-25236-9 · press: https://resou.osaka-u.ac.jp/en/research/2021/20210824_4 | Wagyu-style marbling built from **muscle, fat and blood-vessel fibres** arranged like real wagyu histology; the 2021 piece was only **5 mm × 10 mm**. So a thick marbled steak is honestly "the late-2030s goal", which the caption must say. Paper figures are CC BY (could appear on screen as a "today" insert). |
| Shimadzu "Cultivating gourmet meat in the lab" | Shimadzu · 2023 | https://www.shimadzu.com/stories-of-excellence/culturedmeat.html | Osaka U + Shimadzu + SIGMAXYZ consortium; the target is wagyu. |
| Products sold or cleared 2023–25 | GFI / AgFunder | https://agfundernews.com/mission-barns-secures-usda-green-light-for-cultivated-fat-plans-q3-launches | Mission Barns pork fat (meatballs in a US grocery, Nov 2025); Wildtype salmon (restaurants 2025); Aleph Farms **thin-cut steak**, a hybrid with plant protein (Israel 2024, Singapore). Today's products are minced, thin or hybrid: the caption on a thick steak is mandatory. |

### 2.2 Renders / photos
| Item | URL | Licence | Use |
|---|---|---|---|
| GFI Cultivated Meat Image Library (products) | https://gfi.org/blog/cultivated-meat-photos | CC BY 4.0 | ON-SCREEN OK: a real cultivated product as a 1.5 s "today" beat before the steak, if Geoff wants it. |
| Osaka/Nat. Commun. 2021 figure (printed wagyu cylinder) | DOI above | CC BY 4.0 | ON-SCREEN OK (tiny, lab, "today"). |
| Food-photo content ref (seared steak in cast iron) | Commons search pending → `refs/future/fc20_meat/` | per file | Content ref for Seedream only. |

### 2.3 Inspo frames
1. Classic dark-kitchen steak photography: one warm hard key from the side, black background, butter foam (content photo to be picked from the Commons/Openverse search; see `SOURCES.txt`).
2. Crop **C5** (warm sunset light) for the grade only.
3. The Osaka wagyu fibre cross-section (marbling pattern = fine white flecks and ribbons, never a printed repeat).

### 2.4 Generation breakdown
**Reality brief:** (1) Cultivated meat sold today: GOOD Meat, UPSIDE, Vow, Mission Barns, Wildtype, Aleph thin-cut; marbled whole cuts are the stated goal (Osaka 2021). (2) Equipment: a black cast-iron pan on a gas flame, butter, thyme. (3) No people, no hands, no tongs. (4) Only pan, steak, butter, herbs, salt. (5) Ref: CC content photo of searing steak; Nat. Commun. 2021 figure for marbling.

**Still prompt (exact; unchanged from the plan, one fact added):**
`a thick-cut beefsteak grown from animal cells, deep red meat with fine white intramuscular marbling in thin irregular flecks and ribbons and a ribbon of fat along one edge, its first side seared to a dark brown crust, lying in a black cast-iron pan, butter foaming and spitting around it with two sprigs of thyme, thin wisps of steam, glistening juices, a dark kitchen, macro close-up at 45 degrees, single hard warm key light from the left, appetising food photography realism, deep blacks, strong shadow shapes, generous negative space, high dynamic range, fine film grain, 35mm anamorphic, no hands, no utensils, no bone, no text, no logos`
- Style ref: **C5** (warm grade). Content ref: one CC seared-steak photo.
- Motion: `butter foams and sizzles around the steak, small fat bubbles burst at the edge, thin steam rises and drifts, the steak itself does not move, very slow push-in, steady, no camera shake, no hands or utensils enter the frame`
- Alternative FC20a (raw cut on white butcher paper on a stainless QA bench, ties to FC19): same subject words + `on white butcher paper on a brushed stainless prep table, cool window light from the left` + SPINE. 2.5D only.
- **Negative cues:** waxy or plastic meat; marbling as a repeating printed pattern (the generator "copies" the bioprinting idea); a bone or T-bone; pink "lab" glow; petri dishes in frame; hands or tongs; oil splashes that defy gravity; steam as opaque smoke. Reject anything that does not look edible.
- **Cost:** still $0.03 + video $0.15 (caps $0.10 + $0.25); FC20a +$0.03.

---

## 3. FC18 ★ Precision fermentation: plant (FC18a) and products (FC18b)
L117 "tanks like the ones that brew beer are producing real dairy proteins, egg whites and the fats…" (225.6–235.56). Folder: `refs/future/fc18_precision_fermentation/`

### 3.1 Reports and facts
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| Liberation Labs breaks ground; plant specs | Manufacturing Dive / AgFunder · 2023–26 | https://www.manufacturingdive.com/news/liberation-labs-breaks-ground-richmond-indiana-precision-fermentation-plant/685644/ · https://agfundernews.com/?p=34848 | Richmond, Indiana, 36-acre lot in Midwest Industrial Park; **600,000 L total built from 150,000 L fermenters**, sized "large enough for efficiencies, small enough to be fabricated off site" (so road/rail-shippable shells, ≈4.5–5 m diameter); a dedicated downstream (DSP) line. Nearing completion Jan 2026; first product Vivici's **beta-lactoglobulin** (whey protein). |
| Onego Bio (ovalbumin, "Bioalbumen", *Trichoderma reesei*) | EIT / TechCrunch · 2024–25 | https://www.eit.europa.eu/news-events/success-stories/onego-bio-hatching-new-future-egg-industry | A single full-scale unit of **2 million litres** planned on a 25-acre Wisconsin campus: the "early 2030s" scale. FDA GRAS no-questions. |
| GFI techno-economic meta-analysis of fermentation-derived ingredients | GFI · 2025 | https://gfi.org/fd-tea-pdf | Cost drivers: feedstock, facility capex, titre/rate/yield; downstream can exceed half the cost → the downstream hall (centrifuges, ultrafiltration, **spray dryer**) is part of the honest picture. |
| CSIRO precision-fermentation capability (equipment chain) | CSIRO · 2025 | https://www.csiro.au/-/media/Missions/Drought-Resilience/Precision-fermentation/25-00028_AF_INFOGRAPHIC_PrecisionFermentationCapability_TEXT_250221.txt | Chain: fermenter → centrifugation → cell lysis → microfiltration → ultrafiltration → spray/freeze drying. |
| Industrial analogue: enzyme fermentation at Kalundborg (Novonesis) | — | (Commons search pending) | Outdoor rows of tall clad fermenters with platform towers and pipe racks: what 100–300 m³ fermentation really looks like. |

### 3.2 Renders / photos
| Item | URL | Licence | Use |
|---|---|---|---|
| Commons "Dugges - Fermentation tanks.jpg" (Ojan, 3648×2736) | Commons | **CC0 (confirmed)** | ON-SCREEN OK (beat 2, "tanks like the ones that brew beer") |
| Liberation Labs site and rendering images | pharmaceutical-technology.com project page | press (credit Liberation Labs) | ASK / REF ONLY |
| Onego Bio Bioalbumen powder photo | TechCrunch 2024 | press | REF ONLY (what the powder looks like: fine off-white) |
| Commons industrial fermenters / spray dryer tower | search pending → folder | per file | content ref |

### 3.3 Inspo frames
1. Crop **I32** (sunlit stainless tank with ladder and platform): exactly the light we want on the exterior.
2. Crop **I21** (looking up a clad silo and its stair tower): the low-angle scale cue.
3. Crop **I23** (sphere tank with stair, hard sun): stairs as the scale ruler.
4. Real brewery tanks (Dugges, CC0) as the cut-in before the plant.

### 3.4 Generation breakdown
**FC18a reality brief:** (1) Precision fermentation at industrial scale: Liberation Bioindustries, Richmond IN (150,000 L fermenters, 600,000 L); Onego Bio's planned 2 M L unit; enzyme plants at Kalundborg. (2) Tall vertical stainless fermenters, insulated and clad, top-drive agitators, air compressors for sparging, galvanised platform towers with stairs, pipe racks; downstream: centrifuge/UF building and a tall spray-dryer tower. (3) Operators in hard hats, hi-vis, safety glasses on the platforms (none shown). (4) Only vessels, platforms, pipe racks, dryer tower, a cooling tower, plain process buildings. (5) Refs: crops I32, I21; Liberation images (reference only).

**FC18a still prompt (exact):**
`an industrial precision-fermentation plant: a straight row of six identical vertical stainless-steel fermenters, each about 150,000 litres, five metres in diameter and eighteen metres tall, brushed insulated cladding with horizontal seams, one agitator drive on each domed top, galvanised steel platform towers with zig-zag stairs and 1.1-metre handrails linking the vessel tops, a stainless pipe rack running along the row at mid-height, behind them a tall cylindrical spray-dryer tower and a plain grey steel process building, concrete apron with painted lines, empty of people, low angle wide one-point perspective, golden hour, low warm sun, long shadows, saturated but natural colour, documentary realism,` + SPINE
- Style refs: **I32** + **I21**. Optional video: `a sun glint travels slowly along the stainless cladding, very slow push-in, steady, no camera shake, nothing else moves`.

**FC18b reality brief:** (1) Products already made by microbes: whey beta-lactoglobulin (Perfect Day, Vivici), ovalbumin (Onego, The EVERY Co.), fats in development. (2) Lab QA bench. (3) None. (4) Only glass of milk, bowl of whipped egg-white foam, block of fat, small heap of protein powder. (5) Ref: Onego powder photo (reference).

**FC18b still prompt (exact; unchanged):** `on a brushed stainless-steel laboratory bench: a clear glass of fresh milk, a glass bowl of stiff glossy whipped egg-white foam, a pale cream-coloured block of fat on a small steel tray, and a neat small heap of fine off-white protein powder, arranged in a straight row with equal spacing, clean white laboratory wall behind, locked-off medium, single hard window light from the left, true black shadows,` + SPINE. Style ref: **TCR1** (white, glass). Code labels added after ("whey protein · egg-white protein · fat, made by microbes").
- **Negative cues:** fermenters drawn as small brewpub copper tanks; platforms that lead nowhere or stairs that end in mid-air; labels or logos on vessels; foam looking like canned cream; powder looking like cocaine-style lines (keep it a single heap in a steel scoop or tray).
- **Cost:** FC18a $0.03 (+ optional video $0.15), FC18b $0.03.

---

## 4. FC11 ★ Molten oxide electrolysis (Boston Metal) at industrial scale
L111 "…it reaches industrial scale by the mid-twenty thirties" (128.42–131.05). Folder: `refs/future/fc11_moe_steel/`

### 4.1 Reports and facts
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| Boston Metal commissions industrial-scale cell | Boston Metal / GlobeNewswire · 12 Mar 2025 | https://www.globenewswire.com/news-release/2025/03/12/3041404/0/en/Boston-Metal-Commissions-Industrial-Scale-Cell-in-Crucial-Green-Steel-Milestone.html | Multi-inert-anode MOE cell at Woburn, MA; "tonnage steel flowing" (July 2025). Photo of the cell in the release (press). |
| "This startup just hit a big milestone for green steel" | MIT Technology Review · 2025 | https://www.technologyreview.com/2025/03/12/1113130/green-steel-boston-metal | Cells are **modular, about the size of a school bus**; at ~**600,000 A** a cell could make up to **10 t of metal a day**. |
| Making steel with electricity | MIT Climate / MRL | https://climate.mit.edu/posts/making-steel-electricity | Inert **anode at the top**, molten metal is the cathode at the bottom; ore split at **~1,600 °C**; liquid metal collects at the bottom and is **tapped**; impurities stay in the electrolyte (oxide melt). |
| Carbon Free Iron for a Sustainable Future (Lambotte) | DOE IEDO peer review · 2023 | https://www1.eere.energy.gov/iedo/downloads/2023/peer_review/Boston%20Metal_Lambotte_IEDO_Iron-and-Steel_Carbon%20Free%20Iron%20for%20a%20Sustainable%20Future.pdf | "Continuous process with recurrent metal tapping" (host blocked here; slides likely hold the cell diagram). |
| Boston Metal Brazil (high-value metals from mining waste) | Diário do Comércio / BusinessWire · 2024–26 | https://diariodocomercio.com.br/economia/boston-metal-inicia-producao-escala-industrial-minas-gerais/ | First commercial MOE deployment, Coronel Xavier Chaves, Minas Gerais (~10,000 t/yr metals). |
| Potline analogue: Alcoa Fjarðaál, Iceland | ICSOBA 2024 paper · Verkís | https://verkis.com/projects/industry/fjardaal-aluminum-smelter/ | One potline of **336 cells** (AP30, ~380 kA), hydro-powered. Potrooms hold **100–400 cells in series, side by side**, in two very long halls: our "industrial scale" layout. |

**Visual facts.** Rectangular steel-shell cells in long rows; anode superstructure on top; heavy aluminium busbars at floor level linking cells in series; overhead pot-tending machines and bridge cranes on runways; tapping by vacuum siphon/crucible into a refractory ladle carried by the crane; operators in aluminised/FR clothing and face shields, never under the ladle; roof-ridge ventilators ("monitors") letting daylight in. MOE gives off **oxygen**, not smoke: the hall should look clean.

### 4.2 Renders / photos
| Item | URL | Licence | Use |
|---|---|---|---|
| Boston Metal industrial cell + "MOE Cell Tap, Feb 2025" photos | bostonmetal.com, GlobeNewswire | press | ASK (a 1.5 s "today: one cell" beat would be ideal) / REF ONLY |
| Aluminium potroom photos (Commons search pending) | → folder | per file | content ref for layout |
| `refs/real/steel_pour_pd.jpg` (1928 pour, PD) | existing | PD | light ref for the pour |

### 4.3 Inspo frames
1. A potroom shot down the line (Commons search pending; Hydro/Alcoa press photos as reference).
2. Crop **I16** (hot orange light under a dark hull): the single warm source.
3. `refs/real/steel_pour_pd.jpg`: stream and spark behaviour.
4. Boston Metal tap photo (reference): the real scale of one cell.

### 4.4 Generation breakdown
**Reality brief:** (1) MOE iron/steel: Boston Metal's industrial cell at Woburn MA (2025), demo plant next; industrial scale = a potline of hundreds of identical cells like Alcoa Fjarðaál (336 cells). (2) School-bus-size rectangular steel cells, inert anodes hanging from a superstructure, aluminium busbars, overhead bridge crane carrying a refractory ladle on its hook by the trunnions; liquid iron tapped by siphon. (3) Operators in aluminised gear and face shields tap from the side, never under the ladle (none shown). (4) Only cells, busbars, crane, ladle, roof monitors, painted walkways. (5) Refs: Boston Metal photos (reference), potroom content photo (CC), crop I16, steel_pour_pd.

**Still prompt (exact):**
`an industrial-scale molten oxide electrolysis potline that makes iron with electricity instead of coal: a very long straight hall with two rows of identical rectangular steel electrolysis cells, each the size of a bus, receding to a vanishing point, heavy aluminium busbars along each row at floor level, rows of anode rods rising from each cell into a steel superstructure, a thin line of orange glow at the edge of every cell lid, in the middle distance an overhead bridge crane holds a refractory-lined ladle by its two trunnions while a bright stream of liquid iron pours into it from a siphon pipe at one cell, a few sparse sparks, roof-monitor windows letting in pale daylight, clean concrete floor with painted yellow walkway lines, empty of people, low angle wide one-point perspective, steel blue and graphite palette with the molten iron as the only warm light,` + SPINE + `, no smoke, no fog`
- Style refs: **I16** + the CC potroom content photo (layout).
- Motion: `the stream of liquid iron flows steadily into the ladle, faint heat shimmer above it, the orange seams on the cells flicker slightly, the crane and ladle stay perfectly still, very slow push-in down the hall, steady, no camera shake`
- **Negative cues:** blast furnace or BOF converter look (tilting vessel, flames, smoke plumes); a ladle floating without hooks; pour from nowhere; smoke filling the hall; text on the cells; workers under the ladle.
- **Cost:** still $0.03 + video $0.15.

---

## 5. FC12 Cement without fossil-fired kilns (truth fix)
L111 "…alongside cement made without fossil-fired kilns" (131.16–134.46). Folder: `refs/future/fc12_cement/`

### 5.1 Reports and facts
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| "With sustainable cement, startup aims to eliminate gigatons of CO₂" | MIT News · Aug 2024 | https://news.mit.edu/2024/sustainable-cement-startup-sublime-eliminates-co2-gigatons-0809 | Sublime splits **calcium silicate rock at ambient temperature by electrochemistry**: no kiln, no limestone. |
| Sublime selected for up to $87 M (OCED Industrial Demonstrations) | BusinessWire · Mar 2024 | https://www.businesswire.com/news/home/20240325443080/en | Holyoke, MA: **30,000 t/yr**, 16-acre former paper-mill site on the Connecticut River (Water St, the Flats), hydro power; "a **module we can repeat** to get to a million-ton-per-year plant". |
| Sublime pauses Holyoke plant after DOE grant cancelled | S&P Global / WBUR · Dec 2025 | https://www.wbur.org/news/2025/12/08/massachusetts-low-carbon-cement | Grant cancelled May 2025; construction **paused** Dec 2025; Microsoft offtake (up to 622,500 t) signed. Pilot plant (Somerville) >100 t/yr. |
| Brimstone: "one-stop process for cleaner cement and critical minerals" | MIT Tech Review 10 to Watch · Oct 2026 | https://technologyreview.com/2026/10/06/1145172/2026-climate-tech-companies-to-watch-brimstone-one-stop-process-making-cleaner-cement-critical-minerals | Silicate rock instead of limestone (no process CO₂); co-products alumina etc.; **still uses heat** (only ~20% of it above 500 °C, details undisclosed); Reno demo lost its $189 M grant. → Brimstone fits "without *fossil-fired* kilns" only with electric heat. |
| Rondo Heat Battery at SCG Saraburi cement plant | Rondo / S&P · Nov 2025 | https://www.rondo.com/industry/cement | Real, operating: brick heat battery (RHB300 module **10 × 30 × 10 m**) charged from grid + floating solar, 2.3 MWth steam. Electrified heat, but the kiln stays. |

**Takeaway for the picture.** Sublime is the honest model. Its equipment is not public, so the reality brief must use the nearest real industry with the same machines: **electrolyser cell rooms** (chlor-alkali / alkaline electrolysis: long rows of identical filter-press electrolysers with busbars), dissolution and precipitation tanks, filter presses, and conveyors to silos. Do not invent a "cement electrolyser" shape.

### 5.2 Renders / photos
| Item | URL | Licence | Use |
|---|---|---|---|
| Sublime pilot / Holyoke rendering | sublime-systems.com, Gazette/Recorder photo stories | press | **ASK** (planned in the plan's clearance emails) |
| Chlor-alkali / electrolyser hall photos (Commons search pending) | → folder | per file | content ref for the generated hall |
| Rondo SCG installation | rondo.com | press | REF ONLY |

### 5.3 Inspo frames
1. Electrolyser cell room (chlor-alkali or green-hydrogen hall, rows to a vanishing point).
2. Crop **I17/I18** (process interior), **I21** (silo + stair).
3. Holyoke's red-brick paper-mill canals (local press) for an exterior variant: new plant on an old industrial river site.

### 5.4 Generation breakdown
**Reality brief:** (1) Kiln-free cement by electrochemistry: Sublime Systems (pilot Somerville MA; Holyoke 30,000 t/yr module, paused 2025). (2) Rows of identical electrolyser stacks in steel frames with copper/aluminium busbars from rectifiers; tanks where crushed silicate rock dissolves; filter presses; a belt conveyor carrying white powder to cement silos. (3) Operators in hard hats, safety glasses and chemical-resistant gloves (acid/base); walkways only (none shown). (4) Only electrolysers, busbars, tanks, filter press, conveyor, silos. No kiln, no flame, no chimney. (5) Refs: electrolyser-hall photo (CC, pending), crops I17, I21; Sublime images if cleared.

**Still prompt (exact):**
`a cement plant that works without a kiln: a long clean industrial hall with two straight rows of identical rectangular electrolyser stacks in grey steel frames, thick copper busbars running along each row at waist height, beyond them a row of round stainless dissolution tanks with stairs and handrails, and at the far end a belt conveyor carrying pale grey cement powder up through the wall toward three tall white silos visible through a large open door, pale concrete floor with painted walkway lines, empty of people, no flame, no chimney, wide one-point perspective from 1.6 metres height,` + INTERIOR spine
- Style refs: **I17** + the CC electrolyser-hall photo.
- Motion: none (2.5D push).
- **Negative cues:** a rotary kiln or preheater tower (the generator's default "cement" image); smoke, flames, dust clouds; glowing sci-fi cells; text on the stacks.
- **Cost:** $0.03. Interim (no money): change the caption on the current kiln photo to "today's kilns".

---

## 6. FC06 / FC07 / FC08 Fusion (ITER, CFS SPARC/ARC, Helion, STEP, W7-X)
L101: FC06 "holding a plasma many times hotter than the Sun's core" (≈238.7–241.5); FC07 "In the early twenty thirties an experimental reactor releases more than ten times the power…" (255.12–262.51); FC08 "By twenty forty the first fusion power plants are under construction" (262.56–268.84). Folder: `refs/future/fc06_08_fusion/`

### 6.1 Reports, design studies and facts
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| ITER baseline and sector-module installation | ITER / WNN · 2025–26 | https://world-nuclear-news.org/articles/in-pictures-iter-tokamak-core-assembly-progressing · https://iter.org/sites/default/files/media/2025-04/sm7_press_release_en.pdf | First sector module (#7, ~**1,350 t**) lowered into the pit Apr 2025; **7 of 9** modules installed by late 2026; last two by Q2 2027. The pit is a circular concrete well ringed by port cells; modules are lifted by the twin overhead cranes of the assembly hall. **Note:** ITER's 2024 baseline puts research operation in **2034** and D-T in the late 2030s, so the "early 2030s, Q > 10" machine of the script is closer to SPARC (below). |
| Creely et al., "Overview of the SPARC tokamak" | J. Plasma Phys. (open access, CC BY 4.0) · 2020 | https://doi.org/10.1017/S0022377820001257 | Compact high-field tokamak: R ≈ **1.85 m**, B ≈ **12.2 T**, **18 HTS toroidal-field coils**, design gain **Q ≈ 11**: "more than ten times" is SPARC's design point. Figures (cutaway) are CC BY → could appear on screen. |
| CFS SPARC assembly updates | CFS blog / NEI · 2025–26 | https://blog.cfs.energy/?p=567 · https://www.neimagazine.com/news/assembly-of-sparc-tokamak-underway/ | Devens, MA "Tokamak Hall": cryostat base **24 ft across, 75 t**, rolled in on tracks and craned in (Mar 2025); machine ~1,000 t; both vacuum-vessel halves and first D-shaped TF magnets in the hall by 2026; ~75% built; first plasma targeted 2027. |
| Sorbom et al., "ARC: a compact, high-field fusion nuclear science facility and demonstration power plant with demountable magnets" | MIT PSFC, arXiv:1409.3540 · 2015 | https://arxiv.org/abs/1409.3540 (saved) | ~**200–250 MWe**, R = 3.3 m, B = 9.2 T, **demountable REBCO TF coils** so the vacuum vessel lifts out; immersed in a tank of **FLiBe molten-salt blanket**; Q ≈ 13.6. |
| CFS ARC in Chesterfield County, VA | MIT News / Utility Dive · Dec 2024 | https://news.mit.edu/2024/commonwealth-fusion-systems-unveils-worlds-first-fusion-power-plant-1217 | **400 MW**, early 2030s, James River Industrial Center on land leased from Dominion Energy. |
| Helion Polaris and Orion | GeekWire / Helion / WNN · 2025–26 | https://www.geekwire.com/2025/helion-gives-behind-the-scenes-tour-of-secretive-60-foot-fusion-prototype-as-it-races-to-deployment/ · https://www.helionenergy.com/blog/starting-to-build-the-worlds-first-fusion-power-plant-in-malaga-wa | Polaris: a **~60 ft (18 m) linear machine** in a vault of concrete blocks **up to 5 ft thick** plus plastic shielding, inside a windowless building ("Ursa", Everett); fed by stacked pallets of capacitor power units. Orion: Malaga, WA, on Chelan PUD land, ground broken Jul 2025, generator building under way; ~**2,500 capacitor units** made at the 166,000 sq ft "Omega" factory; ≥50 MWe to Microsoft, target 2028–29. |
| STEP: theme issue "Delivering Fusion Energy – the Spherical Tokamak for Energy Production" | Phil. Trans. R. Soc. A 382 (2280) · Aug 2024 | https://doi.org/10.1098/rsta.2023.0416 | 15 papers: plant concept, maintenance, magnets, remountable joints, tritium breeding. Design moved to **preliminary design** in 2025/26. |
| UK Fusion Energy strategy / STEP West Burton | UKFE / gov.uk · 2026 | https://www.gov.uk/government/publications/uk-fusion-energy-ltd-ukfe-strategy/uk-fusion-energy-ltd-strategy-accessible-version | Site: former **West Burton A** coal station (closed 2023, to be demolished), Nottinghamshire, by the River Trent; first operations **early 2040s**. |
| AL_A architecture for STEP | Dezeen · 18 Mar 2026 | https://www.dezeen.com/2026/03/18/ala-fusion-power-plant-nottinghamshire/ | Architectural design by AL_A; ILIOS consortium as construction partner (renders not viewable from here: read before prompting FC08). |
| Wendelstein 7-X | IPP · ongoing | https://www.ipp.mpg.de/w7x | Stellarator in Greifswald: ring of **50 non-planar superconducting coils** in a cryostat, ~16 m across, in a torus hall; interior of twisted vessel lined with graphite tiles. |

### 6.2 Renders / photos
| Item | URL | Licence | Use |
|---|---|---|---|
| Commons: "ITER Tokamak and Plant Systems (2016)" (3000×1468, cutaway illustration), "ITER construction in 2018" (3000×1931), "ITER central building construction" (1024×679), "Iter aerial 2017 Halfway to first plasma" (1875×1242); all by Oak Ridge National Laboratory (US ITER) via Flickr | Commons file pages (see `SOURCES.txt`) | **CC BY 2.0 (confirmed)** | **ON-SCREEN OK** for FC07: the honest "under construction" ITER, plus a CC BY cutaway of the whole machine. Note these date from 2016–18 (pre-sector-module); caption with the year. |
| ITER image galleries | https://iter.org/iter-image-galleries/construction | ITER terms: free for "educational and informational use", other use needs clearance from the Communication Office (one gallery page also shows CC BY-NC-ND 3.0) | **ASK** (monetised YouTube) |
| W7-X interior (Jan Hosan / IPP) on EurekAlert | https://www.eurekalert.org/multimedia/570339 (and /1127847, /1075475) | listed **CC BY** on at least one item (check each) | ON-SCREEN OK for FC06 |
| Commons W7-X: "Experimental hall … IPP Greifswald 01/03" and "A segment of the Wendelstein 7-X vacuum vessel" (Siarhei Besarab, **CC BY-SA 4.0**), "Wendelstein7-X Torushall-2011" (IPP / Tino Schulz, **CC BY-SA 3.0**), "W7-X torus-hall 2020-01 3" (I2ho7p, **CC BY-SA 4.0**), "Wendelstein 7-X.jpg" (SimonWaldherr, **CC BY 4.0**) | Commons | confirmed | **ON-SCREEN OK** (share-alike applies to the image itself; credit in the end card) |
| "Joint European Torus ICRF discharge and magnetic flux.jpg" (Litaudon et al., EUROfusion/JET) | Commons | **CC BY 3.0 (confirmed)** | ON-SCREEN OK for FC06 (real plasma light, no generation) |
| SPARC overview figures | DOI above | CC BY 4.0 | ON-SCREEN OK (diagram) |
| CFS, Helion, STEP/AL_A, ITER press photos | as above | press | ASK / REF ONLY |
| `refs/real/st40_tokamak_energy_REFONLY.jpg` | existing | © Tokamak Energy | REF ONLY |

### 6.3 Inspo frames
1. ITER assembly hall with a sector module hanging from the twin cranes (WNN "In pictures"): the scale image for FC07.
2. W7-X torus hall (Commons/IPP): dense engineered ring, cool hall light.
3. SPARC Tokamak Hall with the cryostat base (CFS blog): compact machine in a big clean hall.
4. Crop **TCR9** (tokamak interior, black and cool): FC06 fallback look.
5. Crops **G7** (pylons in mist) and **DC2** (campus under construction, aerial): FC08.

### 6.4 Generation breakdown
**FC06, FC07: real first** (no generation) — JET or W7-X interior for FC06; ITER Commons photos by ORNL/US ITER (**CC BY 2.0, confirmed**: "ITER construction in 2018" for the site, "ITER Tokamak and Plant Systems (2016)" cutaway for the machine) for FC07, so no clearance is needed; ITER/CFS emails only if Geoff wants the newer 2025–26 sector-module photos. Caption suggestion for FC07: "ITER (France), under assembly · SPARC (US) is designed for 11× gain". The FC06 generated fallback in the plan stays as written (refs TCR9 + the JET photo), cost $0.03 + $0.15 if ever needed.

**FC08 reality brief:** (1) First fusion power plants under construction: STEP at West Burton (UK, ops early 2040s), CFS ARC in Chesterfield County VA (400 MW, early 2030s), Helion Orion at Malaga WA. (2) A reinforced-concrete reactor building (bioshield) in formwork, steel frame of the turbine hall, luffing tower cranes, laydown yards, the old coal site's 400 kV substation and pylons. (3) Crews in hi-vis too small to see. (4) No cooling towers, no domes. (5) Refs: AL_A STEP renders (reference; read them first), UKFE strategy images, crops G7, DC2.

**FC08 still prompt (exact; plan version, one fact added):**
`a fusion power plant under construction on the cleared site of a demolished coal power station beside a wide river in flat English farmland: a large cylindrical reinforced-concrete reactor building about sixty metres across with its walls half-built, formwork and rebar at the top, the steel frame of a long turbine hall beside it, three tall luffing tower cranes, laydown yards with stacked steel and precast concrete segments, an existing high-voltage substation with transmission pylons leading away across the fields, the flattened footprints of the old coal station's cooling towers as pale concrete circles, no cooling towers, no domes, extreme wide aerial at sunrise from 300 metres, layered dawn mist lying in the valley, steel blue and graphite palette, hard raking sunlight, crisp atmosphere, engineered hardware, sense of immense scale, with warm low sun on the concrete,` + SPINE
- Style refs: **G7** + **DC2**. Motion (optional): `very slow aerial drift to the right, mist moves slowly across the fields, the cranes stay still, steady, no camera shake`.
- **Negative cues:** fission clichés (domes, hyperbolic cooling towers, steam plumes); a glowing ring or "sun" on site; stadium-like round buildings; malformed tower cranes (jibs with no counter-jib); text.
- **Cost:** $0.03 (+ optional video $0.15). FC06/FC07 $0 if real.

---

## 7. FC09 ★ Special economic zone factories at a deepwater port
L105–107 "special economic zones, usually at deepwater ports… What those zones build first is more factories" (≈29–39.1). Folder: `refs/future/fc09_sez_port/`

### 7.1 Facts
| Source | Org · year | URL | Visual facts |
|---|---|---|---|
| Tanger Med industrial clusters | Tanger Med · 2025 | https://www.tangermed.ma/en/industrial-clusters/ | Port + **four free zones** (Tangier Free Zone, Renault Melloussa, Tanger Automotive City **720 ha**, Fnideq). Renault plant is **~30 km** inland from the terminals: real zones sit a few km behind the port, linked by motorway and rail. |
| Tesla Giga Shanghai (Lingang) | Bloomberg / Xinhua · 2019 | https://prod.cm.bloomberg.com/news/articles/2019-10-23/elon-musk-opened-tesla-s-shanghai-gigafactory-in-just-168-days | Ground broken Jan 2019; **168 working days** from permits to power; trial production Oct 2019; builder China Construction Third Engineering Bureau. The model for "approvals take weeks". |
| Jebel Ali Free Zone / Duqm SEZ | — | (no fetch) | Zones directly beside the port: justifies quay + factory grid in one frame. |

### 7.2 Photos
Commons "PortofTangerMed1.jpg" (Adam Cli, 5472×2730, **CC BY-SA 4.0 confirmed**): ON-SCREEN OK for "special economic zones, usually at deepwater ports" and a content ref for the generated zone. Tanger Med and Tesla press aerials: REF ONLY.

### 7.3 Inspo frames
1. Crop **DC2** (campus of identical halls under construction, aerial) — the "factories building factories" image.
2. Crop **DC3** (campus aerial, clean white roofs).
3. Crop **I6** (container cranes at golden hour, one-point).
4. Giga Shanghai 2019 construction aerials (press, reference).

### 7.4 Generation breakdown
**Reality brief:** (1) Port-side zones: Tanger Med (Morocco), Lingang (Shanghai, Giga Shanghai built in under a year), Jebel Ali, Duqm. (2) Deepwater berths with ship-to-shore gantry cranes; a rectilinear grid of identical portal-frame halls with white roofs and rooftop solar; the newest halls bare steel frames with crawler cranes; substation, solar field, battery yard, HV line, truck yards. (3) No people visible at this scale. (4) Only port, factory, power and road elements. (5) Refs: PortofTangerMed1.jpg (CC, queued), DC2, DC3, G7.

**Still prompt (exact; plan version):** `a special economic zone at a deepwater port seen from high above: a long straight quay with three berthed container ships and a row of ship-to-shore gantry cranes in the foreground left, behind it a precise rectilinear grid of about twenty large identical new factory halls with white roofs covered in solar panels, the farthest row still bare steel frames with crawler cranes beside them, wide straight roads and truck yards between the blocks, beyond them a large solar field, a battery yard and a high-voltage substation with a transmission line leaving toward the horizon, dry hills behind, extreme wide aerial at golden morning from 600 metres, golden hour, low warm sun, long shadows, wide low angle, saturated but natural colour, documentary realism,` + SPINE
- Style refs: **DC2** + **DC3**.
- **Negative cues:** a city skyline; irregular or curved buildings; ships out of scale with the cranes (a 300 m ship is ~4 crane spacings); text on roofs; tiny toy-like depth of field.
- **Cost:** $0.03 (+ optional video $0.15).

---

## 8. FC15 Robots lay high-speed rail (track-laying machines)
L115 "Robots lay high-speed rail at thousands of kilometres a year" (199.86–≈203.6). Folder: `refs/future/fc15_rail/`

### 8.1 Facts
| Source | Org · year | URL | Visual facts |
|---|---|---|---|
| CPG500 high-speed track-laying unit datasheet | CRRC · 2018 | https://www.crrcgc.cc/Portals/48/AttachUpload/doc/20180419131837/CPG500(en).doc | Rated **2 km per 12 h**; lays **12–16 sleepers/min**; works at **0–0.6 km/h**; 60 kg/m rail; ballasted or ballastless beds. A long yellow train: sleeper cars, a gantry that runs over them, the laying unit at the front on crawler tracks, long welded rails fed from behind. Used on Malaysia's ECRL and Jakarta–Bandung (~1.5–2 km/day). |
| Plasser & Theurer SMD 80 / AssemblyLiner | Plasser · current | https://www.plassertheurer.com/en/machine/assembly-line-method/smd-80 | Continuous track renewal train that converts to **new-track laying**; high-speed lines among its uses. |
| Track renewal train (overview) | Wikipedia | https://en.wikipedia.org/wiki/Track_renewal_train | A work train of many units: rail threading, sleeper placing, ballast. |

**Scale note:** "thousands of km a year" = several CPG500-class spreads working in parallel (one does ~500 km a year at 2 km/day over a season). The honest image is **one long machine on a long straight line**, not a robot swarm.

### 8.2 Photos
| Item | Licence | Use |
|---|---|---|
| Commons "Track-Laying machine CPG500.jpg" (Dwifa Bagaskoro S A, 4112×3083) | **CC BY-SA 4.0 (confirmed)** | **ON-SCREEN OK → real shot, no generation** |
| Commons "Gleisbauarbeiten Stuttgart21.jpg" (SPORTHEFT.DE / Marco Cinquemani, portrait 6144×8160) | **CC BY 4.0 (confirmed)** | alternative (portrait; crop) / ref |
| CRRC datasheet photos | press | REF ONLY |

### 8.3 Inspo frames
1. CPG500 on Commons (the real machine).
2. Crop **I13** (track workers seen from above, rails in hard light).
3. Crop **I6** (rails to a vanishing point at golden hour).

### 8.4 Generation breakdown (fallback only)
**Reality brief:** (1) New high-speed line built with a CPG500-type track-laying train (China, Malaysia ECRL, Indonesia). (2) A long self-propelled train: sleeper wagons, an overhead gantry carrying sleepers forward, crawler-mounted laying unit placing sleepers and threading long welded rails. (3) Crews in orange hi-vis walk beside, never in front of the laying unit (none shown). (4) Only the train, rails, sleepers, ballast or slab, catenary masts. (5) Ref: Commons CPG500 photo, crops I13, I6.
**Prompt:** `a new high-speed railway under construction across flat farmland at dawn: a long yellow track-laying train standing on the new line, its front laying unit on crawler tracks placing concrete sleepers in a perfectly even row and threading two long continuous rails onto them, a gantry above the sleeper wagons behind it, the finished track running straight to the vanishing point on a low viaduct, overhead catenary masts already standing in a row, no people, golden hour, low warm sun, long shadows, wide low angle, saturated but natural colour, documentary realism,` + SPINE. Refs: **I6**, **I13**.
- **Negative cues:** humanoid robots on the track; rails curving or diverging; uneven sleeper spacing; a passenger train on unfinished track.
- **Cost:** $0 real; fallback $0.03.

---

## 9. FC16 Robotic shipyards, cargo ships on small reactors
L115 "robotic shipyards turn out cargo ships powered by small nuclear reactors" (≈203.6–208.30). Folder: `refs/future/fc16_shipyard/`

### 9.1 Reports and facts
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| HD KSOE 15,000 TEU SMR container ship, DNV AiP | DNV · 2025 | https://www.dnv.com/news/2025/hd-ksoe-awarded-dnv-aip-for-smr-powered-container-vessel-design/ | A conventional-looking **15,000 TEU** box ship, **24 knots**, SMR-powered (concept). |
| KRISO/KAERI 15,000 TEU with **two molten-salt reactors**, ABS AiP | ABS / gCaptain · Jul 2026 | https://gcaptain.com/abs-grants-aip-for-nuclear-powered-15000-teu-containership-concept/ | Design-stage only; gCaptain: "nowhere near a port" yet. |
| LR–Core Power next-generation nuclear container ship regulatory study | Lloyd's Register · 2024 | https://www.lr.org/en/knowledge/press-room/press-listing/press-release/2024/lr-and-core-power-to-conduct-next-generation-nuclear-container-ship-regulatory-study/ | Regulatory, not a hull design. LR also gave AiP (Jun 2026) to an MSR **car carrier** with HD KSOE. |
| "Momentum builds behind nuclear shipping" | LR Horizons · Jul 2026 | https://www.lr.org/en/knowledge/horizons/july-2026/momentum-builds-behind-nuclear-shipping/ | Overview of all approvals. |
| HD Hyundai Ulsan shipyard | ship-technology / Asiae field report · 2026 | https://www.ship-technology.com/projects/hyundai-heavy-industries-ulsan-korea/ · https://view.asiae.co.kr/en/article/2026110915501747031 | **10 dry docks, 9 Goliath cranes**; Dock 3 **672 × 92 m** with two Goliaths; H-Dock 490 × 115 m. Welding automation ~15% of exterior work, target **>65%**; a dozen **crane-type (gantry) welding robots** in Panel Shop No. 1, one worker supervising four. |

**Visual consequence.** A nuclear cargo ship looks like a normal container ship (the reactor is inside the hull, there is no funnel smoke; the deckhouse may lack a big exhaust stack). "Robotic" in a real yard = gantry welding robots in block shops and automated panel lines, not humanoids on the hull.

### 9.2 Photos
Commons "Hyundai Heavy Industries Ulsan Shipyard from Jujeon Beacon Mound - 2023-07-24.jpg" (Wvdp, 4032×2268, **CC0 confirmed**): a real Ulsan yard view, **ON-SCREEN OK**. Further dry-dock searches: see `SOURCES.txt`. US Navy PD Ford-class build photos exist but show a warship (wrong for "cargo").

### 9.3 Inspo frames
1. **Edward Burtynsky, "Shipyard #11, Qili Port, Zhejiang Province, China" (2005)** — hulls in rows to the horizon, flat light, immense scale: https://www.edwardburtynsky.com/projects/photographs/china (REF ONLY).
2. Crop **I9** (gantry crane over a yard, golden light), **I5** (hull bow at golden hour), **I1** (travel lift yard).
3. Ulsan aerials (press, reference).

### 9.4 Generation breakdown (if no real aerial clears)
**Reality brief:** (1) Ulsan-type yard (HD Hyundai) building a 15,000 TEU container ship of the HD KSOE SMR design (concept, DNV AiP 2025). (2) Dry dock, a Goliath gantry crane spanning it lifting a prefabricated hull block by spreader beams, blocks on the quay; inside the block shop, gantry welding robots. (3) Workers in hi-vis too small to see; never under the suspended block. (4) Only dock, crane, blocks, hull, quay. (5) Refs: Commons yard aerial (pending), crops I9, I5; Burtynsky (reference).
**Prompt (exact):** `a giant shipyard dry dock seen from above at golden morning: a nearly complete 360-metre container ship hull in the dock, its deckhouse already in place with no funnel, a huge red Goliath gantry crane spanning the whole dock lowering a prefabricated hull block on spreader beams, rows of identical prefabricated blocks waiting on the quay, a second hull on the next dock, the sea beyond, no people visible, extreme wide aerial, golden hour, low warm sun, long shadows, saturated but natural colour, documentary realism,` + SPINE. Refs: **I9** + **I5**.
- **Negative cues:** crane spans that do not reach both dock walls; hook loads without slings; text or logos on the hull; humanoid robots; a warship.
- **Cost:** $0.03 (real $0).

---

## 10. FC13 Modular chemical plants (keep current still; pack for reference)
L111 "Chemical plants become modular too, built from standard units in a factory" . Folder: `refs/future/fc13_modular_chem/`
- **RAPID Manufacturing Institute** (AIChE + DOE): modular chemical process intensification, pre-assembled modules shipped to site. Annual reports: https://www.aiche.org/sites/default/files/media/document/6610_21_rapid_ar2021.pdf
- **AMPD project, CEP Nov 2024** (Teich): standard skid **6 ft long × 3 ft deep × 8 ft tall** with common utility headers that interconnect: https://aiche.org/sites/default/files/cep/20241126.pdf
- **PNNL CRADA 387** (2023) modular solar-thermochemical platform: https://www.pnnl.gov/publications/manufacturing-supply-chain-development-modular-solar-thermochemical-conversion
- Visual facts: identical steel skid frames, each holding vessels, pumps, piping and an instrument panel, set side by side on a concrete pad with pipe connections at standard heights. The current generated still (grade 4) already shows this; **no new generation planned**. If ever regenerated: refs **I17** + **I8**, $0.03.

---

## 11. FC14 Desalination at scale + desert greenhouse coast
L113 "By the mid-2030s, AI-designed membranes and cheap solar power bring that down… coastlines from North Africa to the Gulf… lined with greenhouses" (≈191.3–199.21). Folder: `refs/future/fc14_desal/`

### 11.1 Facts
| Source | Org · year | URL | Visual facts |
|---|---|---|---|
| Taweelah RO IWP | ACWA Power / EWEC · 2022–24 | https://acwapower.com/en/what-we-do/projects/taweelah-ro-desalination-iwp/ | **909,201 m³/day** (200 MIGD), world's largest RO; partly solar-powered; Toray membranes; EPC SEPCOIII + Abengoa. |
| "Sorek stands tall" | WaterWorld · 2013 | https://www.waterworld.com/international/potable-water/article/16201752/sorek-stands-tall | **16-inch membrane elements in vertical pressure vessels** (footprint about half of horizontal racks): a distinctive real interior. Sorek 2 (2025) now Israel's largest. |
| Sundrop Farms, Port Augusta | — | (plan) | Greenhouses watered by desalinated seawater, solar-thermal tower. |

### 11.2 Photos / inspo
Commons "The sea of greenhouses, Almería.jpg" (Copernicus Sentinel-2 / EU, **attribution licence, confirmed**; ON-SCREEN OK), Commons desal searches (pending). Crops **DC3**, **S1/S3** (solar field aerials), **C5** (warm light).

### 11.3 Generation breakdown
Reality brief and prompt as in the plan (FC14), with one added fact: `on the shore a large reverse-osmosis desalination plant of long low white halls and rows of round pre-treatment filter tanks with a straight intake jetty into the sea` (Taweelah/Sorek layout). Refs **DC3** + **S3**. Negative cues: a resort town; random lakes; greenhouses drawn as solar panels; brine as coloured water. **Cost $0.03.**

---

## 12. FC33 Direct air capture: "long walls of giant fans" (optional regenerate)
L131 (167.51–171.67). Folder: `refs/future/fc33_dac/`

### 12.1 Facts
| Source | Org · year | URL | Visual facts |
|---|---|---|---|
| Keith, Holmes, St. Angelo, Heidel, "A Process for Capturing CO₂ from the Atmosphere" | Joule (CC BY-NC-ND) · 2018 | https://doi.org/10.1016/j.joule.2018.05.006 | The Carbon Engineering design behind Stratos: ~1 Mt/yr plant; **cross-flow air contactor adapted from cooling-tower technology** (fans push air horizontally through packing wetted by KOH solution); pellet reactor, calciner, slaker. Figures REF ONLY (NC-ND). |
| STRATOS project | 1PointFive · 2025–26 | https://www.1pointfive.com/projects/stratos · https://www.1pointfive.com/blog/building-a-direct-air-capture-facility-lessons-from-stratos | Ector County, TX, ~14 mi from Odessa, former ranch land; design **500,000 t/yr**; Phase 1 start-up 2026 (contactors performed as expected; pellet reactors/calciner commissioning). Fans reported **~8.5 m** in diameter. Flat Permian scrub, pumpjacks around. |
| Climeworks Mammoth | Climeworks / IEEE Spectrum / Science Focus · 2023–24 | https://climeworks.com/plant-mammoth · https://spectrum.ieee.org/carbon-capture-climeworks | **72 collector containers**, three stacked per foundation in racks jutting from the main building; "like giant window blinds" from the front; container fronts show **banks of fans** (Science Focus: two banks of 12); Hellisheiði, Iceland (lava field, steam from the geothermal plant). |

### 12.2 Photos / inspo
Climeworks and 1PointFive media images: ASK / REF ONLY. Commons "Orca direct air capture" / "Climeworks" (pending). Crops **S1** (field + tower in hard light), **DC4** (campus aerial).

### 12.3 Generation breakdown (optional)
**Reality brief:** (1) Stratos, Ector County TX (Carbon Engineering liquid-sorbent design). (2) Long low cross-flow air contactors, a continuous wall with a row of large fans along the top, packing faces on both sides; central processing plant with pellet reactors and calciner behind. (3) Operators in FR clothing, hard hats (none shown). (4) Only contactors, process plant, pipe racks, scrub. (5) Refs: 1PointFive aerial (reference), Keith 2018 figures (reference), crop S1.
**Prompt (exact):** `a direct air capture plant in the flat West Texas scrubland: several very long straight walls of air contactors, each a low grey structure about ten metres high with a continuous row of large circular fans along its top, the walls set in parallel lines running toward the horizon, a compact process plant with tall cylindrical reactors and pipe racks behind them, dirt service roads, low dry scrub, wide low angle at golden hour,` + Look E modifier (no people) + SPINE. Refs: **S1** + **DC4**. Motion: 2.5D; optional `the fans turn slowly, nothing else moves, very slow lateral drift` ($0.15).
- **Negative cues:** smoking chimneys; fans the size of wind turbines; desert dunes; walls that curve. Fan count per wall must be regular.
- **Cost:** $0.03 (optional video $0.15).

---

## 12b. FC32 ★ Stratospheric aerosol injection: a generated future lofter aircraft (added scope, Geoff)
L129, P6-013 (replaces the real ER-2 clip). Narration (VO v6, Part 6 seconds): "The[108.78] hardest decision is whether to cool the planet directly.[111.38] Stratospheric[112.38] aerosol injection releases fine particles high in the atmosphere[115.98] to reflect[116.94] a small fraction of sunlight back into space.[119.26]" The lofter carries 108.8 → ~116.9 (the Limb still keeps "reflect…"). A second chance at "In[126.22] this version it's used at full scale,[127.90] enough to stop the rise in temperature while emissions come down.[131.62]" is currently the Termination code panel (from 126.18), so only if Geoff wants the fleet there. Folder: `refs/future/fc32_sai_lofter/`

### 12b.1 White papers and design studies
| Title | Org · year | URL | Visual / operational facts |
|---|---|---|---|
| Smith & Wagner, "Stratospheric aerosol injection tactics and costs in the first 15 years of deployment" | Environ. Res. Lett. 13 124001 (open access, **CC BY 3.0**) · 2018 | https://doi.org/10.1088/1748-9326/aae98d · PDF: https://salatainstitute.harvard.edu/wp-content/uploads/2024/06/Smith_2018_Environ._Res._Lett._13_124001.pdf | Release altitude **~20 km**. **No existing aircraft**, even heavily modified, can do it → a purpose-built **SAI Lofter (SAIL)**. Harvard SEAS summary: SAIL "looks similar to a narrow-body passenger aircraft but with a **stubby, narrow fuselage**", **double the wing area** to hold 20 km, and **four engines instead of two**. ~**4,000 sorties in year 1, rising by ~4,000 a year** (a regional-airline-sized operation); ~$1,500/t, ~$2.25 B/yr average. Figures are CC BY → a SAIL drawing could appear on screen with credit. |
| SEAS news: "Calculating solar geoengineering's technical costs" | Harvard SEAS · Nov 2018 | https://seas.harvard.edu/news/2018/11/calculating-solar-geoengineerings-technical-costs | Plain-language SAIL description (above). |
| Bingaman, Rice, Smith, Vogel, "A Stratospheric Aerosol Injection Lofter Aircraft Concept: Brimstone Angel" (SAIL-01) | AIAA SciTech 2020-0618 · 2020 | https://doi.org/10.2514/6.2020-0618 · HKS page: https://www.hks.harvard.edu/centers/mrcbg/programs/growthpolicy/stratospheric-aerosol-injection-lofter-aircraft-concept | Conceptual design with aerodynamics, propulsion, structure, subsystems, programme plan and cost: **up to 15 t of sulfate or calcite aerosol per sortie at ~20 km (65,000 ft)**. The paper's three-view drawings are the content ref to fetch (AIAA copyright: REF ONLY). |
| Smith, Bhattarai, Bingaman, Mace, Rice, "Review of possible very high-altitude platforms for stratospheric aerosol injection" | HKS / Environ. Res. Commun. · 2022 | https://www.hks.harvard.edu/centers/mrcbg/programs/growthpolicy/review-possible-very-high-altitude-platforms-stratospheric | Five concepts for 25 km all multiply cost and risk vs 20 km → keep the film's aircraft at **~20 km**, a conventional-looking airframe. |
| Bingaman et al., SAIR-01 research aircraft + SARA-01 airship | AIAA SciTech 2021 · HKS | https://www.hks.harvard.edu/centers/mrcbg/programs/growthpolicy/stratospheric-aerosol-research-experiments-and-aircraft-solar | Smaller research aircraft and a super-pressure airship: a possible "monitoring" companion (script: "every release is monitored"). |
| Janssens, de Vries, Hulshoff, "A specialised delivery system for stratospheric sulphate aerosols: design and operation" | Climatic Change 162 · 2020 (TU Delft; likely open access) | https://doi.org/10.1007/s10584-020-02740-3 · https://repository.tudelft.nl/record/uuid:4b1516b7-184a-4854-95fe-12bf052d4402 | **Uncrewed**, **large slender strut-braced wing**, **four custom turbofans**; carries hot H₂SO₄ and evaporates it into **one outboard engine plume** during injection. The strongest "future-looking yet real" silhouette. Check the article licence before any on-screen use. |
| McClellan, Keith, Apt, "Cost analysis of stratospheric albedo modification delivery systems" (from the 2010–11 Aurora Flight Sciences study) | Environ. Res. Lett. 7 034019 (open access) · 2012 | https://doi.org/10.1088/1748-9326/7/3/034019 | Compared existing, modified and **new aircraft** (plus airships, rockets, guns and hoses); a new specialised aircraft came out cheapest; ~100 aircraft ≈ a small regional airline. |
| NASA ER-2 / WB-57 (today's 20 km aircraft) | NASA Armstrong / JSC | https://images.nasa.gov | Real look of the stratosphere at 20 km: sky deep blue to blue-black overhead, cloud deck far below, faint horizon curvature; ER-2 pilots in full pressure suits (why the future lofter is uncrewed). |

### 12b.2 Neal Stephenson, *Termination Shock* (William Morrow, 2021): the fiction reference
- **Delivery avenue in the book:** Texas oil billionaire T.R. Schmidt builds the world's biggest gun, **underground in the West Texas desert**, named **"Pina2"** (a nod to Pinatubo). It fires projectiles straight up **every 7–8 minutes** (reviews differ); **once aloft each projectile lights an engine that burns molten sulfur**, so its exhaust is the SO₂ that makes the sulfate veil; when the sulfur is spent the projectile **glides back to be reused**. Sources: Wikipedia https://en.wikipedia.org/wiki/Termination_Shock_(novel) · Chicago Review of Books https://chireviewofbooks.com/2021/11/17/termination-shock/ · complete-review https://www.complete-review.com/reviews/stephenn/termination.htm · The Bulwark https://www.thebulwark.com/p/climate-complexity-and-a-really-big-gun
- **Other delivery methods in the book:** none found in the reviews checked (the plot's other threads are political: who may switch it off). Not verified against the text.
- **Published art:** US trade jacket shows **ocean waves** (no gun); the Subterranean Press limited edition has **dust jacket and interior illustrations by Patrick Arrasmith** (https://subterraneanpress.com/stephenson-ts/); German Goldmann edition cover by agency UNO. **No official or fan concept art of the gun was found.** All **REF ONLY** (all rights reserved).
- **Real-science footing for a gun:** McClellan et al. 2012 costed guns and rockets too and found aircraft far cheaper; the film's script says "releases fine particles", and the Pact framing argues for an accountable fleet, so the **aircraft is the honest choice**. The book is useful for one idea only: the delivery vehicle **is reusable and returns to base** (true of the lofter too).

### 12b.3 Renders / photos saved
| File | Source | Licence | Use |
|---|---|---|---|
| `nasa_ED08-0053-07.jpg` | NASA ER-2 in flight over snow-covered mountains (Armstrong, ED08-0053-07) | **PD (NASA)** | content ref: true high-altitude light, wing planform at altitude |
| `nasa_AFRC2026-0012-420.jpg` | NASA ER-2 at night, one hard light (AFRC2026-0012-420) | **PD (NASA)** | look ref (single hard source, black) |
| Smith & Wagner 2018 SAIL figure | ERL (PDF host blocked here) | CC BY 3.0 | ON-SCREEN OK (diagram insert, credited) |
| Bingaman 2020 SAIL-01 three-view | AIAA | © AIAA | REF ONLY |
| Janssens 2020 strut-braced UAV renders | Climatic Change | check licence | REF ONLY until checked |

### 12b.4 Inspo frames
1. NASA ER-2 over the Sierra (`nasa_ED08-0053-07.jpg`, PD): the altitude look.
2. Crop **SAS1** (limb, thin blue atmosphere): the top-of-frame gradient.
3. Crop **G7** (layered mist, cool steel) for the cloud sea below.
4. NASA ER-2 night ramp (`nasa_AFRC2026-0012-420.jpg`, PD): hard single light, for an optional "fleet at dawn on the apron" still.

### 12b.5 Generation breakdown (not executed)
**Reality brief (5 lines)**
1. SAI by purpose-built high-altitude lofters releasing aerosol at ~20 km, flown from low-latitude bases: Smith & Wagner 2018 (SAIL), Bingaman et al. 2020 (SAIL-01, 15 t per sortie), Janssens et al. 2020 (uncrewed strut-braced design). Today's nearest real aircraft: NASA ER-2 and WB-57.
2. Airframe: short narrow fuselage carrying a payload tank, very long slender high-aspect-ratio wings (about double the wing area of an airliner of that size; strut-braced in the Delft design), four turbofans; release through a nozzle at the engine exhaust/trailing edge; the plume is **near-invisible** (fine particles, very dry air: no contrail stripe).
3. Uncrewed (the Delft design) or a two-pilot crew in pressure suits; nobody visible in the shot. On the ground: refuelling and payload loading on an apron with exclusion zones (only for the optional base still).
4. Only the aircraft, the cloud deck far below, the sky gradient and the sun. No other aircraft close by, no visible spray, no "chemtrail" stripes.
5. Refs: NASA ER-2 PD photos (saved), Smith & Wagner 2018 figure (CC BY), Bingaman 2020 three-view (reference), crops SAS1, G7.

**Still prompt (exact)**
`a purpose-built stratospheric aerosol lofter aircraft flying level at twenty kilometres altitude: a short narrow white fuselage, very long slender high-aspect-ratio wings braced by thin struts, four turbofan engines under the wings, no windows along the fuselage, no markings, seen from slightly above and to the side, far below a flat sea of white cloud and the faint curve of the horizon, the sky a deep indigo blue darkening to near black at the top of the frame, the sun low and hard from the left catching the leading edges, no contrail, no visible spray or smoke, wide, steel blue and graphite palette, hard raking sunlight, crisp atmosphere, engineered hardware, sense of immense scale,` + SPINE
- Style refs: **SAS1** (limb, gradient) + **G7** (cloud layers, cool). Content ref: `refs/future/fc32_sai_lofter/nasa_ED08-0053-07.jpg` (PD; altitude light and wing proportion).
- **Motion** (generated video only if Geoff wants the aircraft to really move; else 2.5D with the cloud sea as a separate drifting layer): `the aircraft flies steadily from left to right at constant speed, the cloud sea far below drifts slowly in the opposite direction, the camera tracks alongside at the same speed, steady, no camera shake, no contrail, no smoke, no lens flare, subtle natural motion only`
- **Optional FC32b** (fleet, "used at full scale", 126.2–131.6, Geoff's call): `a row of six identical stratospheric lofter aircraft parked nose-in on a long concrete apron at a tropical airbase at first light, very long slender strut-braced wings nearly touching tip to tip, four engines each, a white payload tanker truck beside the nearest aircraft inside a painted exclusion zone, flat coastal plain and sea beyond, no people,` + Look E modifier (no people) + SPINE. Refs **I6** + `nasa_AFRC2026-0012-420.jpg`.
- **Negative cues / what generators get wrong:** "chemtrail" stripes or spraying booms (conspiracy imagery: never); fighter or bomber shapes; a passenger airliner with windows and livery; the B-52 or U-2 copied exactly; wings that change span left vs right; engine count drifting (must be four); strut attachment points floating; a black space sky with stars (wrong at 20 km: still blue-black, no stars in daylight); Earth curvature exaggerated as if from orbit; a giant gun or rocket (fiction).
- **Cost:** still $0.03 (cap $0.10); optional video $0.15 (cap $0.25); optional FC32b +$0.03.

---

## 13. Other Earth clips in the plan (brief)
| Clip | Status | Pack note |
|---|---|---|
| FC01 robot solar install, FC02 SST line, FC03 drone stringing, FC17 scrap, FC21 drip, FC31 forestry, FC32 ER-2 | Keep (plan) | No research needed. |
| FC29 ocean alkalinity | Low priority | Real trial photo if found (e.g. Planetary / Vesta field trials, press: ASK). |
| FC34 rock weathering | Another agent | Listed only. |
| FC39 autonomous lab | Optional | Berkeley Lab A-Lab photos (press, ASK) as a real "robots run experiments" hall. |

---

## 14. Saved reference files
Each `refs/future/<clip>/SOURCES.txt` lists file, title, author, licence and page. Binaries are git-ignored (`/refs/future/**/*.jpg|png|webp|pdf`).
- **Saved:** `fc32_sai_lofter/nasa_ED08-0053-07.jpg`, `fc32_sai_lofter/nasa_AFRC2026-0012-420.jpg` (NASA, PD); `fc06_08_fusion/arxiv_1409.3540_ARC_sorbom2015.pdf` (arXiv, REF ONLY).
- **Licence confirmed, download blocked** (upload.wikimedia.org answered 429 for 20+ min; thumbnails host not allowed): 17 Commons files, listed with licences in the SOURCES files and as a ready queue in `refs/future/commons_queue_earth.txt` (format `dest_dir|File:Title`, the same as `tools/source/commons_fetch.sh`). Run it from Geoff's PC: `bash tools/source/commons_fetch.sh refs/future/commons_queue_earth.txt` (the script `cd`s to the repo; it sleeps 25 s between files).
  - fc06_08_fusion: 4 × ITER by ORNL (CC BY 2.0), 6 × W7-X (CC BY / BY-SA), JET ICRF discharge (CC BY 3.0)
  - fc15_rail: CPG500 (CC BY-SA 4.0), Stuttgart 21 track works (CC BY 4.0)
  - fc16_shipyard: HHI Ulsan from Jujeon (CC0)
  - fc18_precision_fermentation: Dugges fermentation tanks (CC0)
  - fc09_sez_port: PortofTangerMed1 (CC BY-SA 4.0)
  - fc14_desal: Sea of greenhouses, Almería (Copernicus, attribution)
- **Searches not completed** (Commons API throttled): potroom, chlor-alkali cell room, industrial fermenters, Orca/Mammoth, RO desal halls, seared-steak photo, Category:Cultured meat, dry-dock aerials. Run `python3 -I tools/source/openverse.py . FC11 "aluminium smelter potroom"` (etc.) when Openverse is not throttling.

## 15. Cost vs caps (if everything above is generated; nothing run)
| Clip | Stills (exp.) | Video (exp.) | Expected | Caps (worst) |
|---|---|---|---|---|
| FC19 hall | $0.03 | opt $0.15 | $0.03–0.18 | $0.10 + $0.25 |
| FC20 meat (+FC20a) | $0.03 (+$0.03) | $0.15 | $0.18–0.21 | $0.20 + $0.25 |
| FC18a + FC18b | $0.06 | opt $0.15 | $0.06–0.21 | $0.20 + $0.25 |
| FC11 MOE | $0.03 | $0.15 | $0.18 | $0.10 + $0.25 |
| FC12 cement | $0.03 | – | $0.03 | $0.10 |
| FC06/FC07 fusion | $0 (real) | – | $0 | fallback $0.10 + $0.25 |
| FC08 fusion plant | $0.03 | opt $0.15 | $0.03–0.18 | $0.10 + $0.25 |
| FC09 SEZ | $0.03 | opt $0.15 | $0.03–0.18 | $0.10 + $0.25 |
| FC15 rail | $0 (real) | – | $0 | fallback $0.10 |
| FC16 shipyard | $0.03 | – | $0.03 | $0.10 |
| FC14 coast | $0.03 | – | $0.03 | $0.10 |
| FC33 DAC (optional) | $0.03 | opt $0.15 | $0.03–0.18 | $0.10 + $0.25 |
| FC32 SAI lofter (+ FC32b fleet) | $0.03 (+$0.03) | opt $0.15 | $0.03–0.21 | $0.20 + $0.25 |
| **Total Earth set** | **$0.39–0.42** | **$0.30 core (FC20, FC11) + up to $0.90 optional** | **≈ $0.70 – $1.60** | **≈ $3.25** |
Run in batches of ≤ 5 after Geoff's OK on each reality brief; log every call in `ledger/generations.csv`.

## 16. Blocked hosts (to allow if Geoff wants the press images fetched)
iter.org, gfi.org, helionenergy.com, cfs.energy, stepfusion.com, bostonmetal.com, climeworks.com, 1pointfive.com, gov.uk, dezeen.com, geekwire.com, www1.eere.energy.gov, flickr.com (static images return 429). Wikimedia Commons works but rate-limits hard (~1 request a minute).
