# Geoff's 14 Dec notes, P4 to P7: where each one is, why, and a fix (read-only investigation)

Film = renders/FILM/Dawn_master_20261214_2000.mp4. Film time = section start + Part time. Part time = lines.json start + words.json word time. For P5, P6 and P7, cut numbers go through warp.json (lib/warp.ts).
Frames are in review/notes_1214/frames/, all named `p47_*` (1024 px). Word tables: scratchpad P4..P7_words.txt.

---
## 1. P4-009 "robots install solar": regenerate

| | |
|---|---|
| Shot | P4-009, `motion/src/p4/shots.tsx:73` (`B.sim` -> `B.forty`, defined at :38 and :39) |
| Narration | L95: "In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by twenty forty." |
| Film time | 27:15.38 to 27:22.92 (**7.54 s**). "robots" at 27:16.84, "forty." ends at 27:22.92 |
| On screen | A Kling 4 image-to-video clip. A tracked excavator-like machine with a vacuum-gripper arm places a panel on a tracker row in a desert at dawn. A cart beside it carries an "AUTONOMOUS ROBOT IN OPERATION" sign. Labels: "robots install solar / the amount built each year: more than tenfold by 2040" and a SIMULATION tag. Frames: p47_n01_p4009_a/b/c.jpg |
| Provenance | Midjourney V9 still `assets/mj_v9/solar_robots.png` -> fal `kling/v4/image-to-video`, 8 s 1080p, ~$1.26 (ledger/generations.csv:265, "y (frames 0-124 used)"). Prompt in gen/P4/robots_kling4/P4-009_kling4_8s_a.json. Only frames 0 to 124 are used (the base and cab morph after 5.2 s), slowed about 0.69x with minterpolate MCI and held 4 frames: tools/edit/supplied_14dec_media.py:73-76 -> motion/public/p4/robots_kling4.mp4 |
| Brief for a replacement | 7.5 s, one shot, cut at the end of "forty." into P4-010 (solar field). The label and SimTag stay. The real machines are pick-and-place robots that move modules from a pallet onto the tracker torque tube: AES Maximo is a tracked/wheeled carrier with an arm and vacuum end-effector plus a module feeder vehicle, run by a crew of 2; Luminous LUMI is a 4-wheel rover with a Stäubli arm; Sarcos O-AMPP has a Guardian XM arm on an autonomous vehicle; Terabase Terafab is an assembly gantry that feeds a track-mounted install vehicle. Crew stay outside the robot's work envelope, in hi-vis and hard hats. |
| Fix | Swap in real footage Geoff supplies (best), or a new still + video. **M** (media conform + credit, as in supplied_14dec_media.py) |

Real footage and photos of solar-installation robots in use (Geoff to source; fair use):
1. **AES Maximo** (successor to AES "Atlas", 2021). 100 MW installed at Bellefield, Kern County CA (Mar 2026); fleet of 4. Video is on https://www.aes.com/maximo and in the Amazon story https://aboutamazon.com/news/sustainability/ai-powered-robot-amazon-solar-farms. Coverage: https://www.solarpowerworldonline.com/2026/03/robots-install-100-mw-of-solar-panels-on-1-gw-aes-project/. Licence: corporate press material (fair use, or ask AES media).
2. **Terabase Terafab**, first commercial deployment, White Wing Ranch, Yuma AZ (2023, 17 MW of 225 MW). Video: https://go.terabase.energy/video-terafab-first-commercial-deployment; also https://www.pv-magazine.com/2023/11/17/watch-robots-install-solar-project-in-arizona-desert/. Licence: company video (fair use).
3. **Luminous Robotics LUMI**, Engie Goorambat East 250 MW (VIC, 2025) and Culcairn NSW, backed by ARENA. https://arena.gov.au/knowledge-bank/luminous-knowledge-share-public-report/ ; https://www.pv-magazine-australia.com/2025/10/02/autonomous-robot-module-installation-trial-fast-tracks-victorian-solar-farm/ ; MassRobotics post with a "Lumi 4 in operation" video. Licence: ARENA publications are often CC BY; check each page. Company footage is fair use.
- Runners-up: Built Robotics RPD 35 (autonomous pile driver; press kit https://www.builtrobotics.com/about/downloads); Sarcos O-AMPP at a Mortenson site (2023 video; https://www.therobotreport.com/sarcos-completes-solar-panel-installation-demonstration/); Charge Robotics "Sunrise" (MIT News, Mar 2025, photos only).
- electrek.co is blocked in this session's network, so I could not pull embed URLs from its articles.

---
## 2. "robots that last a full shift": show the time-lapse, not the robot standing with a tote

| | |
|---|---|
| Shot | P4-013r, `p4/shots.tsx:92` (`R5.robot` at :31 -> `B.l97`) |
| Narration | L95 "...enough for electric long-haul trucks **and robots that work a full shift.**" "and" at 27:51.81, "shift." at 27:53.25 |
| Film time | 27:51.88 to 27:54.71 (**2.83 s**) |
| On screen | p4/digit_shift.mp4. The first 6 frames are the tail of the source's wide time-lapse; then Agility Digit "21" stands holding a tote (p47_n02_013r_a.jpg, _b.jpg). Label "and robots that work a full shift" |
| Source | F38 `assets/broll/incoming_geoff_14dec/F38_humanoid_warehouse_tote.mp4` (GXO / Agility Digit, 1280x720, 30 fps, 27.4 s). Cut by tools/edit/supplied_14dec_b_media.py:23: frames 126 to 215 (4.20 to 7.17 s) played at 24 fps, cropping the left 16 % and bottom 16 % (corner logo) |
| Time-lapse | Scene cuts (ffmpeg scene > 0.12) at 1.067, 4.40, 9.5, 16.9 and 24.23 s. **1.07 to 4.40 s is the only time-lapse in F38**: a locked-off wide shot of the GXO hall, with Digit ghosting back and forth between the tote rack and the conveyor. Sheets: p47_n02_F38_sheet_2s.jpg (every 2 s, burned-in timecode), p47_n02_F38_1.5-4.5s.jpg (every 0.25 s; its timecode starts at 0 = source 1.5 s), p47_n02_F38_timelapse_in_out.jpg (frames 33/60/90/130). 0-1.07 s is the GXO title card; 4.4-9.5 is the standing robot now used. |
| **In/out** | **in 1.20 s (frame 36), out 4.37 s (frame 131)**. The first frames after the 1.067 s cut carry a transition smear. Played every frame at 24 fps, 68 frames (36 to 103, 1.20 to 3.43 s source) fill 2.83 s. Real speed (30 fps) uses 1.20 to 4.03 s. |
| Watch | A large red **GXO wall sign** sits at the top centre of the time-lapse (source y ~8-20 %), and the current crop keeps it (it is visible in the current first frames). Crop the top ~22 % as well, which zooms a 720p source to about 1.6x, or patch the sign. The corner logo bottom-left is already cropped. |
| Fix | In supplied_14dec_b_media.py:23 change `('F38...', 126, 90, crop)` to `('F38...', 36, 68, 'crop=iw*0.80:ih*0.62:iw*0.16:ih*0.22,')` or similar, then re-render P4. **S** |

---
## 3. Truck zoom too fast

| | |
|---|---|
| Shot | P4-013t, `p4/shots.tsx:87`: `<Push img="p4/r5_truck.jpg" k0={1.03} k1={1.09} x0={10} x1={-30} />` |
| Narration | "enough for electric long-haul trucks" (27:49.81 to 27:51.25) |
| Film time | 27:49.96 to 27:51.88 (**1.92 s**, 46 frames) |
| Code | `Push` in `p4/kit.tsx:86-91`: `u = easeInOut(useU())` over the shot's own Sequence (`useU`, kit.tsx:34). So a 5.8 % scale change plus a 40 px pan happen in 1.9 s; with ease-in-out the peak rate is about 1.5x the average, about 4.5 %/s. The house "slow camera" is about 1 %/s (P7 Units, for example, is 3 % over 3.35 s, linear). |
| Fix | `k0={1.03} k1={1.045} x0={0} x1={-8}`, with linear `u` (add a `linear` prop as p7 Push does) or `drift`. **S**. Side issue: the photo is a parked Dura Vermeer construction **tipper** (Frans Berkelaar, Flickr CC BY 2.0, a 1024 px source upscaled; tools/edit/p4_r5_media.py:3), not a long-haul tractor on a motorway, although the label says "on the A16" (also flagged in docs/review_art_20261212.md:202). |

---
## 4. Fusion fuel: seawater vs lithium (and "sodium?")

| | |
|---|---|
| Shots | P4-026 `p4/shots.tsx:123` `<Clip src="p4/sea.mp4">` (Pixabay 21175, ChristianBodhi, a golden-hour open sea; docs/sources_P4.md:54) and P4-027 `:125` `<Push img="p4/r6_lithium.jpg" k0 1.04 k1 1.12>` with label "lithium / a soft metal, kept under oil: it reacts with air and water" |
| Cuts | `B.sea = at('L101','seawater',1,-0.1)`, `B.li = at('L101','and',1,-0.05)`, `B.hard = at('L101','The',2,-0.12)` (shots.tsx:41) |
| Narration | L101 "Its fuel comes from **seawater** (29:41.47) **and** (29:42.11) **lithium,** (29:42.27) and it produces no carbon and very little long-lived waste." |
| Timing | **Seawater 29:41.38 to 29:42.04 = 0.67 s (16 frames). Lithium 29:42.04 to 29:46.75 = 4.71 s.** This confirms "skip the seawater, hang on the lithium". |
| Lithium image | It **is lithium, not sodium**: Wikimedia Commons "File:Lithium paraffin.jpg" (Tomihahndorf, 2006, PD-self; "lithium in paraffin oil"; metadata in assets/broll/P4r6/meta_Lithium_paraffin.jpg.json). It is a **600x333 source upscaled about 3.2x** (tools/edit/p4_r6_media.py:15-19) and reads as soft grey slabs in a jar, which looks like any alkali metal (sodium is also stored under oil). It is never captioned on screen as lithium except in the label. The only sodium in P4 is P4-012 (sodium-ion batteries, bess.jpg, 27:37.8). Frames: p47_n04_sea.jpg, p47_n04_lith.jpg |
| Fix | Split evenly: seawater plus lithium run 29:41.38 to 29:46.75 (5.37 s), so the cut goes at about 29:44.06, in "produces no carbon": `li: at('L101','no',1,-0.05)` gives 29:43.58 (2.2 s / 3.2 s), or a midpoint constant. sea.mp4 needs at least 2.7 s of usable source (check the trim). Use a sharper lithium image (an alternative already in metadata: Commons "Lithium element cropped.jpg", W. Oelen, CC BY-SA 3.0, but only 345x316; better to find a larger lithium-ingot photo) and slow the push (k1 1.06). **S** for the cut, **S-M** for the image. |

---
## 5. "Robots built a year": the marching robot reads as a human

| | |
|---|---|
| Shot | P5-008 `Lines`, `motion/src/p5/Review5.tsx:242-276`; figure drawn by `robot()` at **Review5.tsx:233-241**; list entry p5/shots.tsx (P5-008) |
| Narration | L107 "Humanoid robot production is about a million a year in twenty thirty-one. By twenty thirty-eight it reaches nearly five hundred million a year." (31:23.07 to 31:30.99) |
| Film time | 31:22.51 to 31:31.75 (9.24 s) |
| Root cause | `robot()` is a pedestrian stick figure: a round head (`arc`, r = 5k), a 9x19 rectangle torso, two line legs and one swinging line arm, all in one colour (COOL_E). Every robot uses the same drawing; the phase is `x*0.06+i` and the spacing a fixed 150 px, so every line looks identical and in lockstep. Frames: p47_n05_lines_a.jpg (a single figure), _b.jpg (15 identical rows) |
| Fix | Replace `robot()` with 3 to 5 humanoid-robot glyphs that read as machines: a visor or sensor head (rounded rect with a cool light bar), chest panel, segmented joints (knee/elbow discs), reverse-knee legs (Digit-like) vs straight legs (Optimus/Figure-like), forearm grippers, plus a battery pack or antenna. Pick per robot with `hash(i, n)`. Give each line its own speed, phase jitter, spacing (`spacing*(0.8+0.4*hash)`) and an occasional gap, so the lines run independently. Optionally draw the cell at x0 as a factory doorway. **M** |

---
## 6. Modular chemical plants: drop the mirror

| | |
|---|---|
| Shot | P5-018, `p5/shots.tsx:61` -> `Mirror` at **`p5/Code.tsx:171-190`** (the split at :174 on "Pact", halves :178, hairline :183) |
| Narration | L111 "**Chemical plants become modular too, built from standard units in a factory.** The Pact watches them closely, because a plant that can be reconfigured in days can make a nerve agent as easily as a fertiliser." (33:00.26 to 33:11.11) |
| Film time | 32:59.40 to 33:12.86 (13.46 s). The split starts about 33:04.7 |
| Now | p5/chem_mirror.mp4 (the HappyWan Prime take from Geoff's MJ still `assets/mj_v9/chem_modular.png`; gen/ambient/out/P5-018_hwprime_chem_0.mp4) then the held frame chem_mirror_hold.jpg mirrored. Frames p47_n06_mirror_a/b.jpg |
| Previous chem-plant images | (a) **`p5/units.jpg`**, a Seedream 5.5 still of skid-mounted units (gen/P5/P5-018_p5-018-units_0.jpg; ledger:191). It was P5-018 until c48967f (11 Dec) and was then reused as P7-005a (audit R10: docs/audit_reuse_network.md:22). (b) **`p7/skid.jpg`**, a real Pixabay 2147446 (Bru-nO) stainless process skid, the current **P7-005a** "a modular chemical plant makes the wrong thing" (`p7/Footage.tsx:21-30`, tools/edit/reuse_fix_media.py:26). Neither is a video clip; "the clip" may be the chem_mirror take itself. Side by side: p47_n06_prev_units_vs_skid.jpg |
| Fix | In Mirror, drop the split: play `chem_mirror.mp4` straight (or with a slow push), no halves and no hairline, and keep the labels ("standard units...", "reconfigured in days", "a nerve agent" / "a fertiliser" could stay as two plain labels). Or use units.jpg (2.5D) for P5-018, provided P7-005a keeps skid.jpg (no reuse). **S** |

---
## 7. "All the greenhouses lining the sea" (Almería)

| | |
|---|---|
| Shots | P5-021a `AlmeriaIss` (`p5/Footage.tsx:80-84`) 33:37.16 to 33:44.96; P5-021b `Almeria` hero (`:85-88`) 33:44.96 to 33:54.40 |
| Narration | L113 "Farmers in southern Spain already grow vegetables in greenhouses watered from the sea at about sixty cents a cubic metre. At the new price, coastlines from North Africa to the Gulf that are bare sand today can be **lined with greenhouses** growing food all year." (33:37.99 to 33:53.07) |
| Now | 021a: `p5/almeria_iss.jpg` = NASA ISS008-E-14686 (PD), held dead, label "southern Spain" then "about 60 ¢ a cubic metre". 021b: `p5/almeria_eo.jpg` = **NASA Earth Observatory Landsat 9 OLI-2, 24 May 2022 ("Almería's Sea of Greenhouses", image 150070, Lauren Dauphin, PD)**, cropped (tools/edit/p5_media.py:36-37), Still25 push 0.1, label "North Africa to the Gulf / bare sand today, in this version lined with greenhouses". So the "North Africa to the Gulf" sentence is shown with Almería again. Frames: p47_n07_almeria_iss.jpg, p47_n07_almeria_hero.jpg |
| Imagery available | **Already in the repo:** both of the above, plus depth maps. **Easily available:** NASA EO 4508 ISS photo, 7 Feb 2004 (https://earthobservatory.nasa.gov/images/4508/..., PD); NASA EO 150070 page https://earthobservatory.nasa.gov/images/150070/almerias-sea-of-greenhouses (PD; the large version is already used); NASA Worldview "Poniente Almeriense" (https://www.earthdata.nasa.gov/news/worldview-image-archive/poniente-almeriense-almeria-spain, PD); Copernicus Sentinel-2 "The sea of greenhouses, Almería", 27 Jun 2020 (https://eu-space.europa.eu/components/earth-observation-copernicus/image-of-day/sea-greenhouses-almeria; free with "contains modified Copernicus Sentinel data", ESA-processed images are CC BY-SA 3.0 IGO); a raw Landsat time series 1984 to 2024 from USGS EarthExplorer (PD) for a growth time-lapse. |
| Fix | For "lined with greenhouses": pull out from Almería along the real coast (Blue Marble or Sentinel mosaic) to North Africa and the Gulf, and draw greenhouse fill along today's bare coasts in code (illustrative, SimTag). Or a Landsat 1984 to 2024 growth time-lapse of Campo de Dalías for the "already" sentence. **M** |

---
## 8. "Crops bred for heat and drought": a hand planting a seedling

| | |
|---|---|
| Shot | P5-026 `Drip`, `p5/Footage.tsx:135-139` (Still25 held dead) |
| Narration | L117 "**Crops bred for heat and drought,** and irrigation that waters each plant individually, cut agriculture's water use by about thirty percent." ("Crops" 34:43.14 to "percent." 34:50.14) |
| Film time | 34:42.25 to 34:52.17 (**9.9 s**) |
| Now | `p5/drip.jpg` = Pixabay photo 2382186 (yassineexo), a hand setting a pepper seedling into mulch film over drip tape (tools/edit/p5_media.py:41). Labels "water for each plant", "about 30 % less water". Frame p47_n08_drip.jpg |
| Fix | Split it in two: heat and drought crops (~2.8 s, "Crops ... drought,") then drip (the current still or a drip clip) for the rest. **S-M** |

Candidates (PIXABAY_API_KEY is set; tools/source/pixabay.py). Only 3 small preview thumbnails were downloaded: p47_n08_pixabay_cands.jpg.

| # | Source | What | Licence |
|---|---|---|---|
| 1 | Pixabay video **263587** (TimePROTV, 4K, 14 s) https://pixabay.com/videos/id-263587/ | red sorghum panicles in a field, close | Pixabay CL (id > 200000: check it is not AI) |
| 2 | Pixabay video **33223** (tomalauphi, 1080p, 13 s) https://pixabay.com/videos/id-33223/ (also 99805, 33222) | sorghum seed head in sun, bokeh field | Pixabay CL |
| 3 | Pixabay video **370528** (Thomas-Ritter, 4K, 15 s) https://pixabay.com/videos/id-370528/ | aerial tractor tilling a dry, dusty field (tags: drought, arid, heat) | Pixabay CL (new id: check) |
| 4 | USDA ARS photo **D3453-1** https://www.ars.usda.gov/oc/images/photos/jul15/d3453-1/ (grain sorghum under deficit irrigation, Bushland TX) and **D1604-2** https://www.ars.usda.gov/oc/images/photos/aug09/d1604-2/ (sorghum varieties compared under water stress, Lubbock) | real drought-tolerance trials | ARS images are generally US-government public domain (confirm on the page) |
| 5 | Wikimedia Commons "File:Niger millet Koremairwa 1214.jpg" (Curt Reynolds, USDA FAS, 1600x1200) | harvested pearl millet, Niger (Sahel) | Public Domain Mark |

- **CIMMYT's Flickr is CC BY-NC-SA**, not CC BY (its profile https://www.flickr.com/people/44760652@N05/). The NC term is a risk on a monetised film. I found no confirmed ICRISAT Flickr CC BY page; check per photo.
- The Commons API was rate-limited in this session, so no Commons search beyond the web results above.

---
## 9. "Heat the body cannot sweat away": a static map

| | |
|---|---|
| Shot | P6-006 `Heat`, `motion/src/p6/Heat.tsx:28-101`; p6/shots.tsx ("P6-006 wet-bulb map") |
| Narration | L125 "...Across India, Pakistan and Bangladesh, home to nearly two billion people, heat waves are approaching the point where heat and humidity together stop the human body from cooling itself by sweating. Anyone without somewhere cool to go is then in danger within hours." (36:46.52 to 37:02.48) |
| Film time | 36:42.58 to 36:58.58 (16.0 s) |
| Data | Kong et al. 2026 (Zenodo 19898481): annual hours beyond the middle-aged survivability limit, mean of 15 CMIP6 models, at 1.5 and 2.0 °C. Layers in `public/p6/kong/`: `world_1p5/2p0.png` (**2880x1440, global, 0.125°/px**), `sasia_*.png` (1600x1440, 55-105E, 0-45N); classes 1-50/50-200/200-500/500+ (`kong.json`). Delhi daily series in p6/data/climate.json |
| Root cause | The camera starts already on South Asia: `k = 2.55*(1+0.06*...)` with a fixed centre `cx 2585, cy 665` (Heat.tsx:34-35). That is a 6 % push over 16 s. The file header still says "World -> a push into India...", but the world start was removed in v06 ("No world zoom"). Look: indigo land / slate sea / ember classes with glow. Frames p47_n09_heat_a/b.jpg; the global layer at 2 °C is p47_n09_kong_world_2p0.jpg (hot spots: the Gulf and Red Sea coasts, the Indus/Ganges plain, Bangladesh, the North China Plain, the US Gulf/Midwest, the Sahel, northern Australia, the Gran Chaco) |
| Fix | Keyframe the camera (as `at0(keys)` in p6/Footage City): the whole world (k about 0.53) at the start, a quick tour of 2 to 3 hotspots (the Persian Gulf, the Sahel or the North China Plain) during "Most of the danger falls on people who did little to cause it", then land on India/Pakistan/Bangladesh on "Across India". The data is already global, so no new data is needed. For the look: try a true equal-area or Robinson projection, a light paper ground (P4's DAY style), or the heat as a lit relief. **M** |

---
## 10. Heat forecasting "neighbourhood by neighbourhood": a zoom on a map of India

| | |
|---|---|
| Shot | P6-009 `City`, `motion/src/p6/Footage.tsx:34-62` (camera keys :37-38) |
| Narration | L127 "Superintelligence helps first with knowing what's coming. Heat forecasts go down to the neighbourhood, so cities know where to open cooling centres, and farmers get seasonal forecasts months ahead." (37:13.23 to 37:24.19) |
| Film time | 37:13.10 to 37:24.93 (**11.8 s**) |
| Now | `p6/ecostress.jpg` = NASA/JPL **PIA24987** ECOSTRESS night ground temperature, Delhi and towns to its north-west, 5 May 2022. It has NASA's baked-in labels ("Jind", "Rhotak" [sic], "Delhi"). A keyframed zoom from k 0.62 to 1.55 onto Delhi's hot blobs, 5 white "cooling centre" squares (illustrative), then back out for "farmers". Frames p47_n10_city_a/b.jpg |
| Issue | It is the **second India map in 30 s** (P6-006 ends 36:58.6, P6-009 starts 37:13.1), and it shows measured heat, not how a forecast is made. |
| Fix | A coded explainer, placed nowhere in particular: a coarse global model grid (~25 km cells over a globe) that refines to km-scale cells over a generic city block map, with a forecast clock stepping hours ahead and a heat field evolving; cooling centres pop on the hottest cells; then farmland fields with a months-ahead seasonal outlook band. Real references: ECMWF AIFS / IFS open charts (CC BY 4.0), NASA GEOS / SVS model-run visualisations (PD), GraphCast-style mesh. **M-L** |

---
## 11. Basalt thin section: bigger and constantly rotating

| | |
|---|---|
| Shot | P6-020b `IntoStone`, `motion/src/p6/Weathering.tsx:38-104` (loupe `LOUPE = {x 1350, y 500, d 540}` at :36; the push `zk` at :55; video at :81) |
| Narration | L131 "Rain absorbs carbon dioxide and turns slightly acidic, and when it falls on rocks like **basalt** (39:14.43) it slowly dissolves them." |
| Film time | Shot 39:09.48 to 39:16.77. The **loupe opens at 39:14.78 (basalt+0.35) and is fully open only at 39:15.48, so the thin section is on screen ~2.0 s (~1.3 s full size)** |
| Clip | Geoff's F04 `assets/broll/incoming_geoff_11dec/F04_basalt_crossed_polars.mp4` (488x488, 30 fps, 12 s; the circular field already shows the stage rotating, as in p47_n11_F04_sheet.jpg). Cut to `p6/xpl.mp4` (3.0 to 9.0 s, native size: tools/edit/p6_erw_media.py:18-19). Composited as a 540 px circular loupe (about 1.1 to 1.19x) over the James St. John olivine-basalt macro, with a code water film and ions on the crystal edge (`XEDGE`, clip px). Frames: p47_n11_loupe.jpg, p47_n11_intostone.jpg |
| Fix | Make the loupe about 860 to 900 px (centre x ~1180). That is about 1.8x of 488 px: soft, so apply mild sharpening or accept it. Add a continuous CSS `rotate(${t*8}deg)` on the clip container, open it earlier (on "rocks", 39:13.79) and/or extend the shot into "dissolves them." (the next cut is at 39:16.77). Rotate the XEDGE ion overlay with the same transform, or the ions drift off the crystal edge. Loop or ping-pong the 12 s source instead of the 6 s trim. **S-M** |

---
## 12. The "little dictatorship" clip looks X-Files / on the nose

| | |
|---|---|
| Shot | P7-006b `Control`, `motion/src/p7/Watch.tsx:96-111` (preceded by P7-006a `RecordMap`, a code city of tracks and "the record") |
| Narration | L135 "...Their systems would also hold a record of what nearly everyone has said and where they go, **and a government that seized that record would need little else to run a digital dictatorship.**" ("government" 40:57.31 to "dictatorship." 41:00.63) |
| Film time | 40:57.01 to 41:02.30 (5.3 s); RecordMap 40:51.92 to 40:57.01 |
| How it's made | Pixabay video 99048 (JonnyWhatshisface): men in white shirts and ties in a dark room in front of a video wall (`p7/control_room_s24.webm`, alpha). Its two green-screen monitors are keyed to show the code record (`drawRecord`) underneath; a slow 3 % push; label "seized by a government: a digital dictatorship". Frames p47_n12_control_a/b.jpg, p47_n12_record.jpg. Stock "surveillance room" cliché; the keyed monitors read as flat teal panels. |
| Fix | Drop the control room and let RecordMap carry the whole sentence: on "a government that seized that record" the record column gets one owner, and the city's tracks all route into it, or a single lock/seal closes over it (abstract, no men in a dark room). Or use a plain real image (e.g. a CCTV pole on an ordinary street, by day). **S-M** |

---
## 13. The Sun as a telescope, the de-pixelating planet, the probe trajectories (P7-018, 019b, 020)

Narration (L143, take M1): "Further out, the Sun itself becomes a telescope. Its gravity bends passing light, and about five hundred and fifty times farther from the Sun than Earth is, that light comes into focus. A spacecraft parked there could photograph a planet around another star clearly enough to make out its continents, oceans and clouds. In this version, the first test mission sets out in the late twenty thirties. By twenty forty, probes are heading to every corner of the solar system, and dozens more are bound for interstellar space." (43:03.78 to 43:35.68)

Geoff's paraphrases differ: the narration says "A spacecraft parked there could photograph", and "the first test mission sets out".

| Shot | Code | Film time |
|---|---|---|
| P7-018 `SolarLens` | `motion/src/p7/Space.tsx:23-102` | 43:03.66 to 43:16.00 (zoom 43:09.39 to 43:12.92) |
| P7-019b `RingExo` | `Space.tsx:104-146` | 43:16.00 to 43:24.25 |
| P7-020 `Probes` | `Space.tsx:148-218` | 43:24.25 to the start of L145 (~43:36) |
| Other probe shots | Only P7-023 (`p7/Footage.tsx:171-179`, a placeholder planet with the label "a probe that goes there"; no trajectory). No other Part has trajectories. | |

**Bugs and inaccuracies (exact lines):**
- **The focus depends on the zoom.** Space.tsx:53 `fx = SX + Math.min(547*b*b*s, F_END*b*b)` and :61/:80 `SX + Math.min(547*s, F_END)`. Because `s >= S1` always, the `min` always picks `F_END*b²` = **a fixed 1094·b² px on screen**. In the close-up (s = 15000 px/AU, scale bar 0.01 AU) the rays meet the axis ~0.073 AU (~16 solar radii) from the Sun (p47_n13_lens_close.jpg). After the zoom the same screen point is labelled "550 AU" (p47_n13_lens_d.jpg). That is the inconsistency Geoff saw. The craft at :72 (`Math.min(650*s, 650*S1)`) has the same fixed-screen trick.
- **Fix (accurate, almost no exaggeration needed):** draw the rays in world coordinates. Each ray is straight from the limb (impact b·R☉) to its true focus at `547·b²` AU on the axis (z ∝ b², as now), i.e. `fx = SX + 547*b*b*s`. Zoomed in, the rays then leave frame almost parallel, converging off-screen right (add a "→ meets ~550 AU away" arrow). During the pull-out the meeting point slides in from the right and lands at 550 AU. The bend angle at the limb is then the real 1.75″, because θ = R☉/(547 AU) ≈ 8.5e-6 rad. The only remaining exaggeration is the minimum ray offset `rDraw = max(R_SUN*s, 26)` at :51, so caption that alone. Also slow the zoom: 15000 → 2 px/AU (7500x) happens in 3.5 s (:35). Rays with b > 1 focus farther out (a focal *line*), which the current code shows correctly in principle.
- **The planet is not centred in the ring.** RingExo draws the whole 1280x720 NASA Kepler-186f artist's concept (`p7/exo_kepler186f.jpg`) as a 1120x630 rectangle centred on (960, 575) (:118, :127). The ring is centred on (960, 575) r 300 (:132-134). In the image the planet's centre is at about (0.76, 0.42) of the frame, its radius about 0.32 of the width, and it is cut by the image's right edge; the host star sits bottom-left. So the planet resolves ~+290 px right and ~50 px up of the ring centre, larger than the ring (r ~360 px), and the `k` push (:119, scale about 960) drifts it further. Grid: p47_n13_exo_grid.jpg; frames p47_n13_ring_a/b/c.jpg. **Fix:** crop the source to a square centred on the planet disc (or use a full-disc planet, e.g. a code-rendered sphere with a texture), scale so the disc radius is about 0.8 of the ring radius, draw it at (960, CY), and leave out the star (an SGL image is the planet only). Make the ring itself contract into the disc as passes sharpen.
- **The probes' trajectories are not orbital mechanics.** :186-193: each probe is a quadratic Bézier from Earth's fixed dot to its target planet's fixed dot, with an arbitrary control point (`Math.sin(a+1.2)*au*s*0.25`). All take the same 2.4 s regardless of distance; there are no gravity assists, the planets don't move, and the arcs aren't conics around the Sun. Planets are at fixed illustrative angles (:156).
- **The missions are mislabelled as departures "by 2040" (:159).** Psyche (launched 2023, arrives 2029), Europa Clipper (2024 → 2030), JUICE (2023 → 2031) and Lucy (2021) have already launched, and New Horizons (2006) is at ~62 AU, yet all are drawn leaving Earth now.
- **The SGL test mission is a straight line from Earth** (:196-198). Real concepts (Turyshev/JPL; Sun-diver sail) dive to a ~0.1 to 0.2 AU perihelion and leave at ~20 to 25 AU/yr.
- **The interstellar fleet is radial straight streaks from 2 AU** (:204). The JHU APL Interstellar Probe uses a Jupiter gravity assist or a solar Oberth burn.
- **Voyager directions are wrong (:164).** V1 is at −0.2 rad and V2 at 2.95 rad, about 180° apart. In ecliptic plan view the two head out only about 30 to 40° apart: V1 toward ecliptic longitude ~255 to 260° (north of the plane), V2 toward ~290° (south). Confirm with JPL Horizons.
- **Fix (L):** take real heliocentric positions (the `astronomy-engine` npm package, or JPL Horizons vectors baked to JSON) for the planets at each event date. Animate a date clock (2026 → 2040) with planets moving on their orbits. Draw each probe on Keplerian arcs (Lambert legs between real flyby dates) with visible kinks at the gravity assists:
  - Europa Clipper: Mars Mar 2025, Earth Dec 2026, Jupiter Apr 2030
  - JUICE: Earth/Moon Aug 2024, Venus Aug 2025, Earth Sep 2026, Earth Jan 2029, Jupiter Jul 2031
  - Psyche: Mars May 2026, Psyche Aug 2029
  - Dragonfly: launch Jul 2028, Titan 2034
  - Interstellar Probe: via Jupiter
  - SGL precursor: solar perihelion dive

  Missions launched before 2026 should be drawn as already en route (their trail before "today"). This should also feed P7-018's craft placement.

Frames: p47_n13_lens_sheet.jpg (close / mid / Neptune / 550 AU), p47_n13_ring_probes_sheet.jpg.

---
## 14. No NASA credit over the final closing shot

| | |
|---|---|
| Shot | P7-028 `CoinClose` (the last shot of P7, before COIN-END), `motion/src/p7/Close.tsx:56-76` |
| Narration | L147 "None of it is guaranteed, and the coin is still in the air. It lands well only if enough of us use our voice in time, starting with the people closest to us." (title lands on "people closest to us") |
| Film time | 44:21.64 to 44:31.58. The caption fades in at 44:28.93 (making + 0.6) and stays to the cut |
| Credit | **`Close.tsx:74`** `<Caption t="NASA ISS photograph iss061e123823, orbital sunrise over the limb" ... plate />` sits over the title card (p47_n14_close_b.jpg). (P7-024 Dawn, from 43:55.74, has its own NASA caption at Close.tsx:25; not the final shot.) |
| Fix | Delete Close.tsx:74 and add "Closing plate: NASA ISS photograph iss061e123823 (public domain)" to docs/description_credits.md. **It is not in the credits file now.** Re-render P7. **S** |

---
## 15. Remove the audio from the coin shot

| | |
|---|---|
| Where | `render_queue/done/9a0_COIN-END_v02.sh`, last ffmpeg step: the Remotion render is `--muted`, then 3 x `sfx/coin_ping_v1.mp3` at **0.888 s (0 dB), 1.312 s (−8 dB), 1.528 s (−14 dB)** are mixed over `anullsrc` (14.4 s). That makes COIN-END's whole audio track. In the film the pings are at **44:32.47, 44:32.90, 44:33.11** (COIN-END starts at 44:31.58). Frame p47_n15_coinend.jpg |
| Elsewhere | **None.** The film assembly (`render_queue/done/zz_FILM_v4.sh` → `tools/edit/assemble_film_v3.sh`) only concatenates each section's own audio (10 ms join fades, loudnorm) and adds no sound effects. The P7 v12 mix (`render_queue/done/9s0_P7_v12.sh`, cues from `motion/src/p7/data/sfx.json`) has one sound effect, the P7-015 sperm-whale clicks. P7-028's coin (`p7/coin_dawn.webm`) is muted (Remotion render `--muted`; `<Audio>` only in p7/P7.tsx for the voice-over and sfx.json). No score in P7. |
| Fix | Make COIN-END v03 with a silent track (`anullsrc ... atrim=0:14.4`, no pings) and re-run the assembly. Or simply keep the picture and give the assembly a silent input for COIN-END. **S**. (STATUS: Geoff's own coin audio is pending; the prompt is in review/coin/astra_coin_audio_prompt.md.) |
