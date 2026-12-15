# Stock-feel survey, film v6 (Dawn_20261215_1229, 43:34)

This is a list only. No code or media was changed and nothing was generated. It answers Geoff's v8 note 1.
- **Method:** I ran scene detection over the whole film (243 shots) and made one thumbnail per shot. I cross-checked those against the `broll` rows in `sfx/light/spotting_*.csv` and each Part's `shots.tsx`/`Footage.tsx`. I then judged every B-roll shot from one or two frames at 480 px.
- **Times:** section-local times are converted with `renders/FILM/manifest_20261215_1229.txt`.
- **Narration:** taken from `vo/<Part>/lines.json` + `words.json`.
- **Sources:** taken from `docs/description_credits.md`, `docs/sources_*.md` and code comments.
- **Contact sheet:** `docs/v8/stock_feel_sheet.jpg`. The tile numbers there match the # in the table below.
- **Severity:** 3 = a viewer will clock it as stock. 2 = a clear stock look, weaker than 3. 1 = a mild stock cliché, fix if convenient.

**22 shots flagged:** 5 at severity 3, 7 at 2 and 10 at 1. About 14 of them are Pixabay.

## Flagged, worst first

| # | Film | Section @ local | Narration over it | File · source | What reads as stock | Sev | Documentary replacement · where to look |
|---|---|---|---|---|---|---|---|
| 1 | 43:01-43:05 | P7 @ 229.5-233.9 (P7-026) | L147 "The people whose work the machines take over share in what the machines produce." | `p7/meal_s24.mp4` · Pixabay 172667 (Eaktas06) | Posed three-generation family around a garden table. Model smiles and a grandmother serving. Perfect even light, a styled table and a lifestyle-ad colour palette. sources_P7.md already calls it a "staged family scene". | 3 | A real shared meal at true scale with people absorbed, not posing: a langar or community kitchen serving hundreds, a street-food night market, a village feast. Look on **Commons** (Category: Langar at Harmandir Sahib, community meals, public iftar; CC BY/BY-SA) and **Pixabay video** ("night market", "street food crowd", "village festival"), wide and locked off. Fallback: a **Midjourney still** of a wide town square or market at dusk with people small and nobody facing the lens (the original P7-026 plan), with 2.5D push in code. |
| 2 | 22:04-22:08 | P3B @ 115.4-118.7 | L79 "Women were under-studied for most of modern medicine's history," | `p3b/women_s24.mp4` · Pixabay 49816 (Hassas_Arts) | Two models: a pregnant "patient" and a doctor in a pristine white lab coat writing on a clipboard. White sterile set, flat even light, staged consultation. Also a weak fit for the line (it is about research, not pregnancy). | 3 | Real clinical research with women in it, or the history itself: a real NIH Clinical Center or clinic photo, or the archival document (the 1977 FDA guidance barring women of childbearing potential from early trials) as a code card. Look at **agency archives**: NIH Clinical Center / NIH image gallery, CDC PHIL (public domain), NCI Visuals Online, USAID Flickr via Commons. |
| 3 | 15:45-15:50 | P2B @ 263.5-268.7 | L59 "Anyone who wants a job is guaranteed one, because work gives people more than an income." | `p2b/civic_care_s24.mp4` · Pixabay 185023 (u_1hbl77nf3n) | A diverse-kids-around-the-teacher composition. Spotless white set-dressed playroom, catalogue wardrobe, soft even light, models acting "play". | 3 | Real public or civic work in a real place, people absorbed: a trail crew, tree planting, a community kitchen, a library or care volunteer. Look at **agency archives**: NPS and US Forest Service Flickr (public domain; held as a plain still, no 2.5D, since the earlier trail-crew parallax failed), AmeriCorps photos on **Commons**, and **Pixabay video** "volunteers planting trees" or "community garden". |
| 4 | 22:08-22:11 | P3B @ 118.7-122.0 | L79 "and the conditions that mainly affect them were under-funded." | `p3b/women2_s24.mp4` · Pixabay 94427 (faizanhanif1414) | The same staged white-coat-and-tablet consultation: models, a sterile white room, posed concern. | 3 | Same fix as #2. Ideally both halves become one real image (a research lab or clinic) or a document card, so the line does not sit on a consult cliché. |
| 5 | 31:13-31:22 | P5 @ 101.3-109.7 (P5-013) | L109 "...because the dividend and the job guarantee have to grow as fast as the jobs disappear." | `p5/care.mp4` · Pixabay 229071 (Amorn_mimi) | A white-coat "carer" lifting a wheelchair user's leg. Shallow-focus lifestyle look, faces cropped, pastel even light, an obviously acted physio moment. 8.5 s, so it is held long. | 3 | Real care work in a real home or care ward, in available light with people absorbed. Look at **agency archives**: US Veterans Affairs and DVIDS (public domain) nursing and home-care photos, and Commons Category: Caregivers / Nursing homes. **Pixabay video** "nursing home" only if it is candid and wide. |
| 6 | 0:10-0:13 | OPENING @ 10.5-12.9 | L1 "...will likely be doing more of the world's thinking work" | `open/office_f35_s24.mp4` · F35, Geoff's supplied clip (source TBC) | A bright white sterile open-plan office with extras performing "collaboration" (a smile across a desk, a man leaning in). The generic-office tell, and it is the film's second shot. | 2 | A real room where thinking work happens with context: NASA Mission Control (the shot F35 replaced), a NOAA forecast operations floor, a real newsroom or trading floor. Look at **NASA** JSC (images.nasa.gov), the **NOAA** Photo Library and Commons. Geoff picked F35 on 14 Dec, so this is his call. |
| 7 | 0:13-0:17 | OPENING @ 12.9-16.7 | L1 "...thinking work than every person on Earth combined. A decade or so" | `open/P1-003_v02.mp4` · generated (the P1-003 fal test: still + video) | A lone hi-vis worker at a picture window at golden hour, perfectly composed. Monitors with model-made UI, a showroom-clean desk. It reads as a product ad. | 2 | A real vessel-traffic or port operations centre: USCG Vessel Traffic Service watchstanders on **DVIDS** (public domain), or Commons port control rooms. If it has to stay generated, Geoff runs a **Midjourney still** grounded in the reality brief, with the screens rendered in code (house rule 4). |
| 8 | 30:16-30:20 | P5 @ 44.2-48.3 (P5-005b) | L107 "It builds the machines, installs them, tests them and starts production," | `p5/install_r6_s24.mp4` · Pixabay 159674 (CreativeCommonsCentral) | A model-like technician in a clean hard hat and orange vest posed at a tidy cabinet, with crisp commercial lighting. It reads as an electrician-services advert. | 2 | Real installation work at scale. **NASA** Michoud (MAF) technicians at the ring-weld tooling or a dome lift (already sourced in sources_P5.md rows 006 / 006 alt, public domain), or Commons factory commissioning photos. |
| 9 | 42:54-43:01 | P7 @ 222.7-229.5 (P7-025) | L147 "a child born in twenty twenty-six in the poorest parts of the world can expect a far longer life than their parents." | `p7/baby_s24.mp4` · Pixabay 170134 (fernando_Batista35) | A studio-style macro newborn on a white faux-fur blanket. Soft-box light, a nursery-advert look, and nothing places it in the poorest parts of the world (sources_P7.md notes this too). | 2 | A newborn with its mother in a real maternity ward or rural health post, in window light. Look on **Commons**: UK DFID Flickr (CC BY 2.0) maternity photos from Sierra Leone, Malawi and elsewhere, and USAID Flickr (public domain / CC). Fallback: a **Midjourney still** of a mother and newborn in a rural clinic, window light, no eye contact. |
| 10 | 41:08-41:16 | P7 @ 116.5-124.5 (P7-012) | L141 "Every child can have a tutor that knows exactly what they understand ... and translation disappears into the conversation." | `p7/school.mp4` · Pixabay 243610 (ammarvid) | A heavy-bokeh portrait of one girl (shallow-focus lifestyle look) with a posed downward gaze. The class is reduced to blur. | 2 | A real classroom with a child absorbed in a laptop or tablet, deep focus, context visible. **Commons**: One Laptop per Child Flickr (CC BY 2.0), with real schools in Peru, Rwanda and Nepal. |
| 11 | 33:35-33:37 | P5 @ 243.4-245.0 (P5-025a) | L117 "Meat grown from animal cells" | `p5/petri.mp4` · Pixabay 262188 (per tools/edit/p5_media.py; missing from description_credits.md) | Blue nitrile gloves, a glossy microscope and a petri dish in shallow focus, cool backlight. A science-stock cliché. | 2 | A real cultivated-meat lab or bioreactor room. Look on **Commons** (Category: Cultured meat / Cell culture) and in company press kits (Mosa Meat, UPSIDE Foods; editorial use, credit in the description). |
| 12 | 13:58-14:01 | P2B @ 156.8-159.4 | L53 "on to screening every order for synthetic DNA," | `p2b/lab.mp4` · Pixabay 76396 (lumosajans) | A gloved hand over neon blue and yellow pipette racks. Glossy macro with a shallow-focus "biotech" stock look. | 2 | A real DNA-synthesis or sequencing lab with people at work. **Agency archives**: NHGRI (genome.gov) image gallery and NIST photos (public domain); Commons "oligonucleotide synthesizer". |
| 13 | 23:09-23:17 | P3B @ ~180-188 (Firsts panel 2) | L83 "...Alzheimer's is caught by a blood test years before the first symptom" | `p3b/f_blood_s24.mp4` · Pixabay 143379 (Amorn_mimi) | A gloved hand and tubes in a bright white "clinic". A stock lab look, softened because it sits small inside a panel. | 1 | A real phlebotomy or biobank shot. **Agency archives**: NCI Visuals Online, NIH/NIA image gallery, CDC PHIL (public domain). |
| 14 | 22:54-22:57 | P3B @ 165.1-167.9 | L81 "...medicines we already have could control it." | `p3b/bp_s24.mp4` · Pixabay 49815 (Hassas_Arts, the same set as #2) | A white-coat blood-pressure check in soft window light. Mostly covered by the code molecule overlay. | 1 | A real BP check in a field or community clinic. Look at **DVIDS** medical outreach (public domain), CDC PHIL, and Commons "blood pressure measurement". |
| 15 | 35:59-36:03 | P6 @ 68.5-72.8 (P6-007) | L125 "Anyone without somewhere cool to go is then in danger within hours." | `p6/street.mp4` · Pixabay 243809 (ammarvid) | A real labourer, but shot as a shallow-focus golden portrait (lifestyle grade). Little context. | 1 | Keep the subject but use a wider, deep-focus shot showing the heat and the street. Or the already-vetted alternative, Pixabay 47023 (an auto-rickshaw driver resting in shade, sources_P6.md). Or Commons heat-wave photos from India or Pakistan. |
| 16 | 20:55-20:57 | P3B @ 45.8-48.1 | L75 "...as more children reaching school age." | `p3b/school.mp4` · Pixabay 292155 (seyhmuskino) | A real school, but the kids walk arm-in-arm toward the lens, laughing and performing for camera. | 1 | Children arriving at or sitting in a real school, not playing to camera. Look on **Commons**: DFID and USAID Flickr school photos. |
| 17 | 26:05-26:10 | P4 @ 71.6-76.5 | L95 "In this version the clean build-out comes fast, and solar leads it." | `p4/r6_solar_s24.mp4` · Pixabay 156444 (adege) | A panel against a moving cloudy sky: the generic "renewables" stock shot, with no place and no scale. | 1 | A real utility-scale build-out with crews small in frame. **Agency archives**: DOE / NREL image gallery (public domain), **NASA** Landsat or ISS views of large solar farms, Commons. |
| 18 | 33:37-33:40 | P5 @ 245.0-248.2 | L117 "...reaches the price of farmed meat in the late twenty thirties," | `p5/meat_pan.mp4` · F37, Geoff's supplied clip (company promo, brand cropped) | A glossy food-commercial close-up of a patty in a pan. Product-film styling. | 1 | A real tasting or serving of cultivated meat. **Commons** (Category: Cultured meat, e.g. the 2013 cultured-burger presentation), or press-kit stills (editorial). |
| 19 | 36:34-36:40 | P6 @ 103.5-109.0 (P6-011) | L127 "Coral bred to survive hotter water is grown in nurseries and replanted on damaged reefs." | `p6/mj_coral.mp4` · Midjourney V9 still + HappyWan take | Generated and too perfect: postcard light rays, idealised tree frames, a hero diver. The credits already mark it "to be replaced under G6". | 1 | Real nursery footage or photos. **NOAA** (Mission: Iconic Reefs, NOAA Fisheries and Sanctuaries Flickr, public domain) and Coral Restoration Foundation (credit in the description). |
| 20 | 38:24-38:26 | P6 @ 213.9-215.0 | L131 "...as fine as flour and" | `p6/erw_soil_s24.mp4` · F02 supplied ERW footage (source TBC) | The "hands cupping soil" cliché in orange gloves. Real, but it is the most product-film moment of the ERW run. Only 1 s, under a code overlay. | 1 | Low priority. If changed: rock dust on a real field from the same supplied F02 reel, or Commons enhanced-weathering trial photos. |
| 21 | 24:59-25:03 | P4 @ 5.0-9.6 | L91 "Through the twenty thirties, the limit on AI is electricity," | `p4/lines_plants.mp4` · Pixabay 2151 (FindingFootage) | Pylons and stacks silhouetted against a fiery sunset. A generic energy-stock cliché. | 1 | A real, specific grid place in available light: a substation or a transmission corridor with context. Look at **agency archives** (DOE, BPA), Commons, or **NASA** Black Marble for the scale cut. |
| 22 | 5:55-5:59 | SECTION-C @ 11.2-15.6 | L29 "...and the power those factories run on." | `sectionC/c03_power.mp4` · Pixabay 121849 (BC_121849, docs/sources_C.md) | Smokestacks silhouetted against a pink sunset sun. The same cliché as #21. | 1 | A named real power station in daylight with its context. Look on **Commons** (e.g. Bełchatów, Drax, Ratcliffe) or Pixabay aerials. |

Notes:
- The two P3B consultation clips (#2, #4) and the BP cuff (#14) are all from Pixabay creator sets that look like one staged shoot. Replacing all three together will give the most improvement.
- #11's source (Pixabay 262188) is missing from `docs/description_credits.md`.

## Checked and fine (real places, real work, available light)

| Film | Shot |
|---|---|
| 0:17 | robotic flame-cutting (FERROFLEX, Commons) |
| 0:49 | teacher at the board, real classroom |
| 0:51 | textile machinist |
| 0:53 | welder |
| 2:35 | data campus aerial (generated, Geoff kept it; no people) |
| 2:39 | Quincy server aisle (F32) |
| 3:33 | cooling towers |
| 4:17 | data-centre hall still |
| 5:45 | steel hall |
| 5:48 | yellow robot arms factory |
| 5:59 | car body shop |
| 6:14 | Unitree humanoids (F23) |
| 6:23 | container port aerial |
| 7:05 | foundation pour drone |
| 9:13 | opening and P2A photo bursts (tiny circles, reused images) |
| 9:24 | park |
| 9:54 | grid |
| 10:51 | USS Toledo inset (F34) |
| 11:07 | Perdix (DoD) |
| 11:12 | Global Hawk (NASA) |
| 11:34-11:43 | White House, Commerce, power plant, Pentagon |
| 13:51-14:06 | Frontier hall, Capitol, water, launch control |
| 14:56 | road crew |
| 14:58 | supermarket cashiers |
| 15:01 | box sealer |
| 15:04-15:08 | refinery and oil field |
| 15:52 | Juneau |
| 16:47 | La Palma observatory |
| 18:05 | pipetting robot |
| 18:24 | specimens still (generated, no people) |
| 18:36 | dilution fridge |
| 19:59 | Willett implant |
| 20:05 | Lorach walking implant |
| 20:15 | RBC SEM |
| 20:22-20:28 | Debug mosquito factory and release (F09) |
| 21:12 | vaccination clinic |
| 21:37 | bedside still (generated, no people) |
| 22:01 | air handlers |
| 22:14 | histology |
| 22:36-22:47 | angiogram and CT |
| 24:08 | elderly in the park |
| 25:37 | gas-campus still |
| 25:43 | PBS thermal stack |
| 26:33 | LUMI |
| 26:43 | solar field |
| 26:56 | BESS |
| 27:05 | e-truck |
| 27:08 | GXO humanoid |
| 27:44-27:55 | convoy, SST line and stringing helicopter (generated, plausible; the SST line's worker is a little glossy) |
| 28:5x | wafer, NIF, sea, lithium |
| 29:27 | ITER pit |
| 29:39 | tower facade crew |
| 29:59-30:05 | Jebel Ali ISS and mosaic |
| 30:12 | machining centre |
| 30:21 | technicians still |
| 30:46 | housing site |
| 30:56 | commuters |
| 31:02 | real open-plan office (Pixabay 27091; generic but candid) |
| 31:05 | container unloader (F36) |
| 31:08 | courier |
| 31:24 | steelworks |
| 31:32 | molten iron |
| 31:50 | cement works |
| 32:12 | chemical plant |
| 32:21 | woman at the water pipe |
| 32:45-32:54 | Almeria |
| 33:00 | rail laying (F16) |
| 33:04 | shipyard (F17) |
| 33:10 | e-waste |
| 33:22 | real lab technician |
| 33:31 | fermentation tanks (F18) |
| 33:42 | feedlot |
| 33:47 | sorghum |
| 33:52 | drip lettuce |
| 33:57-34:36 | launch, Orion, south pole, RASSOR, mass driver, tug |
| 36:08 | ocean current |
| 36:44 | forestry crew |
| 36:53 | 787 contrails |
| 36:59 | limb |
| 37:05 | Pinatubo |
| 37:58 | DAC fans still |
| 38:02-38:31 | basalt, boulder, crusher, field, grass (ERW) |
| 38:51 | hauler |
| 39:08 | future quarry |
| 39:29 | gas plant still |
| 39:34 | skid |
| 39:37 | ER-2 |
| 39:58 | Vietnam market |
| 40:21 | lineman |
| 41:33 | sperm whales |
| 41:39 | EPIC Moon |
| 41:43 | LCRT |
| 41:48 | Dextre |
| 42:42 | exoplanet |
| 43:06 | European Parliament vote |
